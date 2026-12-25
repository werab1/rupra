import { clamp } from '../core/math';
import { PROPS } from '../data/props';
import type { LevelData, LightDef } from '../sim/leveldata';
import { BM } from '../sim/space';

/** Trojrozměrná mřížka světla. Každá buňka nese barvu a převažující směr (4 čísla na barevný kanál). */
export interface VolLight { x: number; y: number; z: number; c: number; i: number; r: number; tag: string; cone?: [number, number, number, number] }
interface Contrib { tag: string; idx: Int32Array; val: Float32Array; rgb: [number, number, number] }

const OCC = 0.25;
export class LightVolume {
  readonly nx: number; readonly ny: number; readonly nz: number; readonly n: number; readonly cell: number;
  readonly min: [number, number, number]; readonly size: [number, number, number];
  /** kanál po kanálu: r, g, b × (úroveň, x, y, z) */ readonly out: [Float32Array, Float32Array, Float32Array];
  /** nejvyšší překážka nad bodem: déšť, sníh, mokro */ readonly roof: Float32Array; readonly rw: number; readonly rh: number;
  private occ: Uint8Array; private ox: number; private oy: number; private oz: number; private solid: Uint8Array; private sky: Float32Array;
  private contribs: Contrib[] = []; private levels = new Map<string, number>();

  constructor(private d: LevelData, height = 0) {
    const [x0, z0, x1, z1] = d.bounds; const top = clamp(height || autoTop(d), 5, 30); const W = x1 - x0, D = z1 - z0, H = top + 1;
    let c = 0.7; while ((W / c) * (D / c) * (H / c) > 300000) c *= 1.12; this.cell = c;
    this.nx = Math.ceil(W / c) + 1; this.ny = Math.ceil(H / c) + 1; this.nz = Math.ceil(D / c) + 1; this.n = this.nx * this.ny * this.nz; this.min = [x0, -0.5, z0]; this.size = [this.nx * c, this.ny * c, this.nz * c];
    this.out = [new Float32Array(this.n * 4), new Float32Array(this.n * 4), new Float32Array(this.n * 4)];
    this.ox = Math.ceil(W / OCC) + 2; this.oy = Math.ceil(H / OCC) + 2; this.oz = Math.ceil(D / OCC) + 2; this.occ = new Uint8Array(this.ox * this.oy * this.oz); this.solid = new Uint8Array(this.n); this.sky = new Float32Array(this.n * 4);
    this.rw = Math.ceil(W / 0.5); this.rh = Math.ceil(D / 0.5); this.roof = new Float32Array(this.rw * this.rh).fill(-50);
    this.raster();
  }
  private raster(): void {
    const d = this.d; const box = (x: number, z: number, hx: number, hz: number, y0: number, y1: number, yaw: number) => {
      const s = Math.sin(yaw), c = Math.cos(yaw), ex = Math.abs(c) * hx + Math.abs(s) * hz, ez = Math.abs(s) * hx + Math.abs(c) * hz;
      const i0 = Math.max(0, Math.floor((x - ex - this.min[0]) / OCC)), i1 = Math.min(this.ox - 1, Math.floor((x + ex - this.min[0]) / OCC)), k0 = Math.max(0, Math.floor((z - ez - this.min[2]) / OCC)), k1 = Math.min(this.oz - 1, Math.floor((z + ez - this.min[2]) / OCC));
      const j0 = Math.max(0, Math.round((y0 - this.min[1]) / OCC)), j1 = Math.min(this.oy - 1, Math.round((y1 - this.min[1]) / OCC) - 1);
      for (let k = k0; k <= k1; k++) for (let i = i0; i <= i1; i++) {
        const px = this.min[0] + (i + 0.5) * OCC - x, pz = this.min[2] + (k + 0.5) * OCC - z; if (Math.abs(px * c - pz * s) > hx + OCC * 0.5 || Math.abs(px * s + pz * c) > hz + OCC * 0.5) continue;
        for (let j = j0; j <= Math.max(j0, j1); j++) this.occ[(k * this.oy + j) * this.ox + i] = 1;
      }
      const a0 = Math.max(0, Math.floor((x - ex - this.min[0]) / 0.5)), a1 = Math.min(this.rw - 1, Math.floor((x + ex - this.min[0]) / 0.5)), b0 = Math.max(0, Math.floor((z - ez - this.min[2]) / 0.5)), b1 = Math.min(this.rh - 1, Math.floor((z + ez - this.min[2]) / 0.5));
      if (y1 - y0 > 0.3 || y0 > 1.9) for (let b = b0; b <= b1; b++) for (let a = a0; a <= a1; a++) { const px = this.min[0] + (a + 0.5) * 0.5 - x, pz = this.min[2] + (b + 0.5) * 0.5 - z; if (Math.abs(px * c - pz * s) > hx || Math.abs(px * s + pz * c) > hz) continue; const n = b * this.rw + a; if (y1 > this.roof[n]!) this.roof[n] = y1; }
    };
    for (const c of d.cols) if (c.f & BM.SIGHT) box(c.x, c.z, c.w / 2, c.d / 2, c.y0, c.y1, c.yaw);
    for (const p of d.props) { const q = PROPS[p.def]; if (p.noCol || q.solid === false || q.see || q.mat === 'glass' || q.light) continue; const s = p.s; if (q.cols) for (const [cx, y0, cz, w, h, dd] of q.cols) { const cs = Math.cos(p.yaw), sn = Math.sin(p.yaw); box(p.x + (cx * cs + cz * sn) * s, p.z + (-cx * sn + cz * cs) * s, (w * s) / 2, (dd * s) / 2, p.y + y0 * s, p.y + (y0 + h) * s, p.yaw); } else if (q.size[1] > 0.45) box(p.x, p.z, (q.size[0] * s) / 2 - 0.08, (q.size[2] * s) / 2 - 0.08, p.y, p.y + q.size[1] * s, p.yaw); }
    // stropy a patra
    for (const r of ceilings(d)) { const j = Math.round((r[4] - this.min[1]) / OCC); if (j < 0 || j >= this.oy) continue; for (let k = Math.max(0, Math.floor((r[1] - this.min[2]) / OCC)); k < Math.min(this.oz, (r[3] - this.min[2]) / OCC); k++) for (let i = Math.max(0, Math.floor((r[0] - this.min[0]) / OCC)); i < Math.min(this.ox, (r[2] - this.min[0]) / OCC); i++) this.occ[(k * this.oy + j) * this.ox + i] = 1; for (let b = Math.max(0, Math.floor((r[1] - this.min[2]) / 0.5)); b < Math.min(this.rh, (r[3] - this.min[2]) / 0.5); b++) for (let a = Math.max(0, Math.floor((r[0] - this.min[0]) / 0.5)); a < Math.min(this.rw, (r[2] - this.min[0]) / 0.5); a++) { const n = b * this.rw + a; if (r[4] > this.roof[n]!) this.roof[n] = r[4]; } }
    for (let k = 0, n = 0; k < this.nz; k++) for (let j = 0; j < this.ny; j++) for (let i = 0; i < this.nx; i++, n++) this.solid[n] = this.hit(this.min[0] + (i + 0.5) * this.cell, this.min[1] + (j + 0.5) * this.cell, this.min[2] + (k + 0.5) * this.cell) || this.min[1] + (j + 0.5) * this.cell < -0.02 ? 1 : 0;
  }
  private hit(x: number, y: number, z: number): boolean { const i = Math.floor((x - this.min[0]) / OCC), j = Math.floor((y - this.min[1]) / OCC), k = Math.floor((z - this.min[2]) / OCC); return i >= 0 && j >= 0 && k >= 0 && i < this.ox && j < this.oy && k < this.oz && this.occ[(k * this.oy + j) * this.ox + i] === 1; }
  /** Volná dráha mezi body; posledních `skip` metrů se nepočítá. */
  private clear(ax: number, ay: number, az: number, bx: number, by: number, bz: number, skip: number): boolean {
    const dx = bx - ax, dy = by - ay, dz = bz - az, l = Math.sqrt(dx * dx + dy * dy + dz * dz) - skip; if (l <= 0) return true; const m = l + skip, ux = dx / m, uy = dy / m, uz = dz / m; const s = OCC * 0.8; for (let t = OCC * 0.9; t < l; t += s) if (this.hit(ax + ux * t, ay + uy * t, az + uz * t)) return false; return true;
  }
  /** Spočítá příspěvek jednoho světla. */
  addLight(L: VolLight): void {
    const c = this.cell, [mx, my, mz] = this.min; const i0 = Math.max(0, Math.floor((L.x - L.r - mx) / c)), i1 = Math.min(this.nx - 1, Math.floor((L.x + L.r - mx) / c)), j0 = Math.max(0, Math.floor((L.y - L.r - my) / c)), j1 = Math.min(this.ny - 1, Math.floor((L.y + L.r - my) / c)), k0 = Math.max(0, Math.floor((L.z - L.r - mz) / c)), k1 = Math.min(this.nz - 1, Math.floor((L.z + L.r - mz) / c));
    const idx: number[] = [], val: number[] = [];
    for (let k = k0; k <= k1; k++) for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const n = (k * this.ny + j) * this.nx + i; if (this.solid[n]) continue; const x = mx + (i + 0.5) * c, y = my + (j + 0.5) * c, z = mz + (k + 0.5) * c; const dx = L.x - x, dy = L.y - y, dz = L.z - z, d2 = dx * dx + dy * dy + dz * dz, d = Math.sqrt(d2); if (d >= L.r) continue;
      let a = (L.i * (1 - (d / L.r) ** 4) ** 2) / (d2 + 1); if (L.cone) { const q = -(dx * L.cone[0] + dy * L.cone[1] + dz * L.cone[2]) / Math.max(0.01, d); const w = (q - L.cone[3]) / Math.max(0.05, (1 - L.cone[3]) * 0.7); if (w <= 0) { a *= 0.05; } else a *= 0.05 + 0.95 * Math.min(1, w) ** 1.3; } if (a < 0.004) continue;
      if (!this.clear(x, y, z, L.x, L.y, L.z, 0.45)) continue; const q = a / Math.max(0.4, d); idx.push(n); val.push(a, dx * q, dy * q, dz * q);
    }
    this.contribs.push({ tag: L.tag, idx: Int32Array.from(idx), val: Float32Array.from(val), rgb: lin(L.c) });
  }
  /** Světlo oblohy: kolik jí je z buňky vidět. */
  bakeSky(): void {
    const dirs: [number, number, number][] = [[0, 1, 0]]; for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; dirs.push([Math.sin(a) * 0.72, 0.69, Math.cos(a) * 0.72]); } for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.5; dirs.push([Math.sin(a) * 0.95, 0.3, Math.cos(a) * 0.95]); }
    const c = this.cell; const R = 14; for (let k = 0, n = 0; k < this.nz; k++) for (let j = 0; j < this.ny; j++) for (let i = 0; i < this.nx; i++, n++) { if (this.solid[n]) continue; const x = this.min[0] + (i + 0.5) * c, y = this.min[1] + (j + 0.5) * c, z = this.min[2] + (k + 0.5) * c; let a = 0, sx = 0, sy = 0, sz = 0; for (const [u, v, w] of dirs) if (this.clear(x, y, z, x + u * R, y + v * R, z + w * R, 0)) { a++; sx += u; sy += v; sz += w; } const q = 1 / dirs.length; this.sky[n * 4] = a * q; this.sky[n * 4 + 1] = sx * q; this.sky[n * 4 + 2] = sy * q; this.sky[n * 4 + 3] = sz * q; }
  }
  setLevel(tag: string, k: number): void { this.levels.set(tag, k); }
  level(tag: string): number { return this.levels.get(tag) ?? 1; }
  /** Složí příspěvky, přidá odražené světlo a zaplní buňky uvnitř zdí. */
  compose(sky: [number, number, number], base: [number, number, number], bounce = 0.5): void {
    for (let q = 0; q < 3; q++) { const o = this.out[q]!; const s = sky[q]!, b = base[q]!; for (let n = 0; n < this.n; n++) { o[n * 4] = this.sky[n * 4]! * s + b; o[n * 4 + 1] = this.sky[n * 4 + 1]! * s; o[n * 4 + 2] = this.sky[n * 4 + 2]! * s; o[n * 4 + 3] = this.sky[n * 4 + 3]! * s; } }
    for (const c of this.contribs) { const l = this.levels.get(c.tag) ?? 1; if (l <= 0) continue; for (let q = 0; q < 3; q++) { const o = this.out[q]!, w = c.rgb[q]! * l; if (w <= 0) continue; for (let m = 0; m < c.idx.length; m++) { const n = c.idx[m]! * 4, v = m * 4; o[n] = o[n]! + c.val[v]! * w; o[n + 1] = o[n + 1]! + c.val[v + 1]! * w; o[n + 2] = o[n + 2]! + c.val[v + 2]! * w; o[n + 3] = o[n + 3]! + c.val[v + 3]! * w; } } }
    const { nx, ny, nz } = this; const st = [1, -1, nx, -nx, nx * ny, -nx * ny]; let cur = new Float32Array(this.n), nxt = new Float32Array(this.n);
    for (let q = 0; q < 3; q++) {
      const o = this.out[q]!; for (let n = 0; n < this.n; n++) cur[n] = this.solid[n] ? 0 : o[n * 4]!; const acc = new Float32Array(this.n);
      for (let it = 0; it < 5; it++) { for (let k = 0, n = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++, n++) { if (this.solid[n]) { nxt[n] = 0; continue; } let s = cur[n]!, w = 1; if (i < nx - 1 && !this.solid[n + 1]) { s += cur[n + 1]!; w++; } if (i > 0 && !this.solid[n - 1]) { s += cur[n - 1]!; w++; } if (j < ny - 1 && !this.solid[n + nx]) { s += cur[n + nx]!; w++; } if (j > 0 && !this.solid[n - nx]) { s += cur[n - nx]!; w++; } const zz = nx * ny; if (k < nz - 1 && !this.solid[n + zz]) { s += cur[n + zz]!; w++; } if (k > 0 && !this.solid[n - zz]) { s += cur[n - zz]!; w++; } nxt[n] = s / w; } const t = cur; cur = nxt; nxt = t; for (let n = 0; n < this.n; n++) acc[n] = acc[n]! + cur[n]! * 0.2; }
      for (let n = 0; n < this.n; n++) o[n * 4] = o[n * 4]! + acc[n]! * bounce;
      for (let it = 0; it < 2; it++) { const fill: number[] = []; for (let n = 0; n < this.n; n++) { if (this.solid[n] !== 1) continue; let a = 0, b = 0, c = 0, d = 0, w = 0; for (const s of st) { const m = n + s; if (m < 0 || m >= this.n || this.solid[m] === 1) continue; a += o[m * 4]!; b += o[m * 4 + 1]!; c += o[m * 4 + 2]!; d += o[m * 4 + 3]!; w++; } if (w) fill.push(n, a / w, b / w, c / w, d / w); } for (let m = 0; m < fill.length; m += 5) { const n = fill[m]!; o[n * 4] = fill[m + 1]!; o[n * 4 + 1] = fill[m + 2]!; o[n * 4 + 2] = fill[m + 3]!; o[n * 4 + 3] = fill[m + 4]!; if (it === 0) this.solid[n] = 2; } if (it === 1) for (let n = 0; n < this.n; n++) if (this.solid[n] === 2) this.solid[n] = 1; }
    }
  }
  /** Jas a směr světla v bodě (pro stíny postav, plížení a testy). */
  sample(x: number, y: number, z: number): { l: number; x: number; y: number; z: number } {
    const c = this.cell; const i = clamp(Math.floor((x - this.min[0]) / c), 0, this.nx - 1), j = clamp(Math.floor((y - this.min[1]) / c), 0, this.ny - 1), k = clamp(Math.floor((z - this.min[2]) / c), 0, this.nz - 1), n = ((k * this.ny + j) * this.nx + i) * 4; const [r, g, b] = this.out; const w = (q: number) => r[n + q]! * 0.3 + g[n + q]! * 0.59 + b[n + q]! * 0.11; return { l: w(0), x: w(1), y: w(2), z: w(3) };
  }
}
export const lin = (c: number): [number, number, number] => { const f = (v: number) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return [f((c >> 16) & 255), f((c >> 8) & 255), f(c & 255)]; };
function autoTop(d: LevelData): number { let t = 5; for (const l of d.lights) t = Math.max(t, l.y + 1.2); for (const z of Object.values(d.zones)) t = Math.max(t, Math.min(14, z.y1 + 0.5)); for (const f of d.floors) t = Math.max(t, Math.max(f.y, f.y1) + 3.4); return Math.min(t, 26); }
/** Vodorovné desky (stropy místností a horní patra): x0,z0,x1,z1,y */
function ceilings(d: LevelData): [number, number, number, number, number][] { const o: [number, number, number, number, number][] = []; for (const f of d.floors) if (!f.axis && f.y > 1.5) o.push([f.x0, f.z0, f.x1, f.z1, f.y - 0.15]); for (const c of d.ceils) o.push(c); return o; }
/** Všechna statická světla úrovně včetně rekvizit a svítících nápisů. */
export function levelLights(d: LevelData): { baked: VolLight[]; flick: LightDef[] } {
  const baked: VolLight[] = [], flick: LightDef[] = [];
  for (const l of d.lights) if (l.flick > 0 || l.dyn) flick.push(l); else baked.push(l);
  for (const p of d.props) { const q = PROPS[p.def].light; if (!q || p.o.on === false) continue; const s = Math.sin(p.yaw), c = Math.cos(p.yaw), lx = (q.x ?? 0) * p.s, lz = (q.z ?? 0) * p.s; const L: LightDef = { x: p.x + lx * c + lz * s, y: p.y + q.y * p.s, z: p.z - lx * s + lz * c, c: p.o.c && PROPS[p.def].light ? q.c : q.c, i: q.i, r: q.r, flick: q.flick ?? 0, tag: p.tag }; if (L.flick) flick.push(L); else baked.push(L); }
  for (const s of d.signs) if (s.glow > 0.4) { const k = Math.min(2.2, Math.sqrt(s.w * s.h)); baked.push({ x: s.x + Math.sin(s.yaw) * 0.5, y: s.y, z: s.z + Math.cos(s.yaw) * 0.5, c: s.c, i: s.glow * 0.75 * k, r: 3 + k * 2.2, tag: s.tag }); }
  return { baked, flick };
}
