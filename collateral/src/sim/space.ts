import { hyp } from '../core/math';

/** Příznaky kolizních těles. */
export const BM = { MOVE: 1, SIGHT: 2, SHOT: 4, TOP: 8, GLASS: 16, DOOR: 32, ALL: 7 } as const;

export interface Col {
  id: number; x: number; z: number; hx: number; hz: number; yaw: number; c: number; s: number;
  y0: number; y1: number; f: number; on: boolean; /** odkaz na rekvizitu, dveře nebo sklo */ ref: number; kind: 'wall' | 'prop' | 'door' | 'glass' | 'temp'; stamp: number;
}
export interface Floor { x0: number; z0: number; x1: number; z1: number; y: number; y1: number; axis: 'x' | 'z' | null; mat: string }
export interface RayHit { t: number; x: number; y: number; z: number; nx: number; ny: number; nz: number; col: Col | null }

const CELL = 4;
export const NO_GROUND = -1e9;

/** Statická i dynamická kolizní geometrie úrovně. Tělesa jsou kvádry otočené kolem svislé osy. */
export class Space {
  cols: Col[] = []; floors: Floor[] = [];
  private grid: Col[][] = []; private gw = 0; private gh = 0; private stamp = 1; private nextId = 1;
  constructor(readonly x0: number, readonly z0: number, readonly x1: number, readonly z1: number) {
    this.gw = Math.max(1, Math.ceil((x1 - x0) / CELL) + 2); this.gh = Math.max(1, Math.ceil((z1 - z0) / CELL) + 2);
    for (let i = 0; i < this.gw * this.gh; i++) this.grid.push([]);
  }
  private cx(x: number): number { return Math.max(0, Math.min(this.gw - 1, Math.floor((x - this.x0) / CELL) + 1)); }
  private cz(z: number): number { return Math.max(0, Math.min(this.gh - 1, Math.floor((z - this.z0) / CELL) + 1)); }
  private cells(c: Col, f: (l: Col[]) => void): void {
    const ex = Math.abs(c.c) * c.hx + Math.abs(c.s) * c.hz, ez = Math.abs(c.s) * c.hx + Math.abs(c.c) * c.hz;
    for (let j = this.cz(c.z - ez); j <= this.cz(c.z + ez); j++) for (let i = this.cx(c.x - ex); i <= this.cx(c.x + ex); i++) f(this.grid[j * this.gw + i]!);
  }
  add(x: number, z: number, w: number, d: number, y0: number, y1: number, f: number, yaw = 0, kind: Col['kind'] = 'wall', ref = -1): Col {
    const c: Col = { id: this.nextId++, x, z, hx: w / 2, hz: d / 2, yaw, c: Math.cos(yaw), s: Math.sin(yaw), y0, y1, f, on: true, ref, kind, stamp: 0 };
    this.cols.push(c); this.cells(c, (l) => l.push(c)); return c;
  }
  remove(c: Col): void { c.on = false; const i = this.cols.indexOf(c); if (i >= 0) this.cols.splice(i, 1); this.cells(c, (l) => { const k = l.indexOf(c); if (k >= 0) l.splice(k, 1); }); }
  /** Přesun dynamického tělesa (dveře, vozidlo). */
  place(c: Col, x: number, z: number, yaw: number, y0 = c.y0, y1 = c.y1): void {
    this.cells(c, (l) => { const k = l.indexOf(c); if (k >= 0) l.splice(k, 1); });
    c.x = x; c.z = z; c.yaw = yaw; c.c = Math.cos(yaw); c.s = Math.sin(yaw); c.y0 = y0; c.y1 = y1;
    this.cells(c, (l) => l.push(c));
  }
  near(x: number, z: number, r: number, f: (c: Col) => void): void {
    const st = ++this.stamp;
    for (let j = this.cz(z - r); j <= this.cz(z + r); j++) for (let i = this.cx(x - r); i <= this.cx(x + r); i++) for (const c of this.grid[j * this.gw + i]!) if (c.stamp !== st) { c.stamp = st; if (c.on) f(c); }
  }
  /** Výška podlahy pod bodem, nejvýš step nad y. */
  ground(x: number, z: number, y: number, step = 0.5): number {
    let best = NO_GROUND; const lim = y + step;
    for (const f of this.floors) {
      if (x < f.x0 || x > f.x1 || z < f.z0 || z > f.z1) continue;
      const h = f.axis === 'x' ? f.y + ((f.y1 - f.y) * (x - f.x0)) / (f.x1 - f.x0) : f.axis === 'z' ? f.y + ((f.y1 - f.y) * (z - f.z0)) / (f.z1 - f.z0) : f.y;
      if (h <= lim && h > best) best = h;
    }
    const st = ++this.stamp;
    for (const c of this.grid[this.cz(z) * this.gw + this.cx(x)]!) {
      if (!c.on || !(c.f & BM.TOP) || c.stamp === st || c.y1 > lim || c.y1 <= best) continue; c.stamp = st;
      const dx = x - c.x, dz = z - c.z; const lx = dx * c.c - dz * c.s, lz = dx * c.s + dz * c.c;
      if (Math.abs(lx) <= c.hx && Math.abs(lz) <= c.hz) best = c.y1;
    }
    return best;
  }
  floorMat(x: number, z: number, y: number): string {
    let best = NO_GROUND, m = 'concrete';
    for (const f of this.floors) { if (x < f.x0 || x > f.x1 || z < f.z0 || z > f.z1) continue; const h = Math.max(f.y, f.y1); if (f.y <= y + 0.5 && h > best) { best = h; m = f.mat; } }
    return m;
  }
  /** Posune kruh a vytlačí ho ze stěn. Vrací novou pozici a zda narazil. */
  slide(x: number, z: number, y: number, r: number, h: number, mask: number = BM.MOVE, step = 0.42, skip?: (c: Col) => boolean): { x: number; z: number; hit: Col | null } {
    let hit: Col | null = null;
    for (let it = 0; it < 3; it++) {
      let moved = false;
      this.near(x, z, r + 0.05, (c) => {
        if (!(c.f & mask) || c.y1 <= y + step || c.y0 >= y + h || (skip && skip(c))) return;
        const dx = x - c.x, dz = z - c.z; const lx = dx * c.c - dz * c.s, lz = dx * c.s + dz * c.c;
        const qx = Math.max(-c.hx, Math.min(c.hx, lx)), qz = Math.max(-c.hz, Math.min(c.hz, lz));
        let ex = lx - qx, ez = lz - qz; const d = hyp(ex, ez);
        if (d >= r) return;
        if (d > 1e-5) { const k = (r - d) / d; ex *= k; ez *= k; }
        else { const px = c.hx - Math.abs(lx), pz = c.hz - Math.abs(lz); if (px < pz) { ex = (lx < 0 ? -1 : 1) * (px + r); ez = 0; } else { ez = (lz < 0 ? -1 : 1) * (pz + r); ex = 0; } }
        x += ex * c.c + ez * c.s; z += -ex * c.s + ez * c.c; hit = c; moved = true;
      });
      if (!moved) break;
    }
    return { x, z, hit };
  }
  /** Je kruh volný? */
  free(x: number, z: number, y: number, r: number, h = 1.6, step = 0.42): boolean {
    let ok = true;
    this.near(x, z, r, (c) => {
      if (!ok || !(c.f & BM.MOVE) || c.y1 <= y + step || c.y0 >= y + h) return;
      const dx = x - c.x, dz = z - c.z; const lx = Math.abs(dx * c.c - dz * c.s) - c.hx, lz = Math.abs(dx * c.s + dz * c.c) - c.hz;
      if (hyp(Math.max(0, lx), Math.max(0, lz)) < r && (lx < 0 || lz < 0 || hyp(lx, lz) < r)) ok = false;
    });
    return ok;
  }
  /** Paprsek proti tělesům s danou maskou a proti podlaze. */
  ray(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, max: number, mask: number, skip?: (c: Col) => boolean): RayHit | null {
    let best = max, bc: Col | null = null, nx = 0, ny = 0, nz = 0, found = false;
    const st = ++this.stamp;
    const test = (c: Col) => {
      if (c.stamp === st || !c.on || !(c.f & mask)) return; c.stamp = st; if (skip && skip(c)) return;
      const rx = ox - c.x, rz = oz - c.z; const px = rx * c.c - rz * c.s, pz = rx * c.s + rz * c.c; const vx = dx * c.c - dz * c.s, vz = dx * c.s + dz * c.c;
      let t0 = 0, t1 = best, ax = -1, sg = 0;
      const slab = (p: number, v: number, a: number, b: number, i: number): boolean => {
        if (Math.abs(v) < 1e-9) return p >= a && p <= b;
        let u0 = (a - p) / v, u1 = (b - p) / v, s = -1; if (u0 > u1) { const q = u0; u0 = u1; u1 = q; s = 1; }
        if (u0 > t0) { t0 = u0; ax = i; sg = s; } if (u1 < t1) t1 = u1; return t0 <= t1;
      };
      if (!slab(px, vx, -c.hx, c.hx, 0) || !slab(oy, dy, c.y0, c.y1, 1) || !slab(pz, vz, -c.hz, c.hz, 2) || ax < 0) return;
      if (t0 < best) { best = t0; bc = c; found = true; if (ax === 0) { nx = sg * c.c; ny = 0; nz = -sg * c.s; } else if (ax === 1) { nx = 0; ny = sg; nz = 0; } else { nx = sg * c.s; ny = 0; nz = sg * c.c; } }
    };
    // průchod mřížkou
    const l = hyp(dx, dz);
    let i = this.cx(ox), j = this.cz(oz);
    if (l < 1e-6) for (const c of this.grid[j * this.gw + i]!) test(c);
    else {
      const si = dx > 0 ? 1 : -1, sj = dz > 0 ? 1 : -1; const bx = this.x0 + (i - 1 + (si > 0 ? 1 : 0)) * CELL, bz = this.z0 + (j - 1 + (sj > 0 ? 1 : 0)) * CELL;
      let tx = Math.abs(dx) < 1e-9 ? Infinity : (bx - ox) / dx, tz = Math.abs(dz) < 1e-9 ? Infinity : (bz - oz) / dz; const ux = Math.abs(CELL / dx), uz = Math.abs(CELL / dz); let t = 0;
      for (let k = 0; k < 400 && t <= best; k++) {
        for (const c of this.grid[j * this.gw + i]!) test(c);
        if (tx < tz) { t = tx; tx += ux; i += si; } else { t = tz; tz += uz; j += sj; }
        if (i < 0 || j < 0 || i >= this.gw || j >= this.gh) break;
      }
    }
    if (dy < -1e-6) for (const f of this.floors) {
      let t: number;
      if (!f.axis) t = (f.y - oy) / dy;
      else { const s = f.axis === 'x' ? (f.y1 - f.y) / (f.x1 - f.x0) : (f.y1 - f.y) / (f.z1 - f.z0); const o = f.axis === 'x' ? ox - f.x0 : oz - f.z0, d = f.axis === 'x' ? dx : dz; const den = dy - s * d; if (Math.abs(den) < 1e-6) continue; t = (f.y + s * o - oy) / den; }
      if (t <= 0 || t >= best) continue; const x = ox + dx * t, z = oz + dz * t;
      if (x >= f.x0 && x <= f.x1 && z >= f.z0 && z <= f.z1) { best = t; bc = null; found = true; nx = 0; ny = 1; nz = 0; }
    }
    return found ? { t: best, x: ox + dx * best, y: oy + dy * best, z: oz + dz * best, nx, ny, nz, col: bc } : null;
  }
  /** Volný výhled mezi body? */
  los(ax: number, ay: number, az: number, bx: number, by: number, bz: number, mask: number = BM.SIGHT, skip?: (c: Col) => boolean): boolean {
    const dx = bx - ax, dy = by - ay, dz = bz - az, l = Math.sqrt(dx * dx + dy * dy + dz * dz); if (l < 1e-4) return true;
    const h = this.ray(ax, ay, az, dx / l, dy / l, dz / l, l - 0.02, mask, skip); return !h || h.col === null;
  }
}
