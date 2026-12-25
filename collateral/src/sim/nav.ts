import type { Rng } from '../core/rng';
import { BM, NO_GROUND, type Space } from './space';

const RES = 0.5, LAY = 2, RAD = 0.3;

/** Navigační mřížka se dvěma vrstvami (např. ochoz nad sálem) a hledáním cest A*. */
export class Nav {
  readonly w: number; readonly h: number; private H: Float32Array; private near: Uint8Array;
  private g: Float32Array; private from: Int32Array; private mark: Uint32Array; private closed: Uint32Array; private gen = 1;
  private heap: number[] = []; private hv: number[] = [];
  constructor(private sp: Space) {
    this.w = Math.ceil((sp.x1 - sp.x0) / RES); this.h = Math.ceil((sp.z1 - sp.z0) / RES);
    const n = this.w * this.h * LAY; this.H = new Float32Array(n).fill(NaN); this.near = new Uint8Array(n);
    this.g = new Float32Array(n); this.from = new Int32Array(n); this.mark = new Uint32Array(n); this.closed = new Uint32Array(n);
    this.rebuild(0, 0, this.w - 1, this.h - 1);
  }
  private X(i: number): number { return this.sp.x0 + (i + 0.5) * RES; }
  private Z(j: number): number { return this.sp.z0 + (j + 0.5) * RES; }
  /** Přepočítá výřez (po zničení překážky, otevření průchodu). */
  rebuildRect(x0: number, z0: number, x1: number, z1: number): void {
    const c = (v: number, m: number) => Math.max(0, Math.min(m - 1, v));
    this.rebuild(c(Math.floor((x0 - this.sp.x0) / RES) - 1, this.w), c(Math.floor((z0 - this.sp.z0) / RES) - 1, this.h), c(Math.ceil((x1 - this.sp.x0) / RES) + 1, this.w), c(Math.ceil((z1 - this.sp.z0) / RES) + 1, this.h));
  }
  private rebuild(i0: number, j0: number, i1: number, j1: number): void {
    const sp = this.sp; const hs: number[] = [];
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const x = this.X(i), z = this.Z(j); hs.length = 0;
      for (const f of sp.floors) if (x >= f.x0 && x <= f.x1 && z >= f.z0 && z <= f.z1) hs.push(f.axis === 'x' ? f.y + ((f.y1 - f.y) * (x - f.x0)) / (f.x1 - f.x0) : f.axis === 'z' ? f.y + ((f.y1 - f.y) * (z - f.z0)) / (f.z1 - f.z0) : f.y);
      sp.near(x, z, 0.01, (c) => { if (c.f & BM.TOP) { const dx = x - c.x, dz = z - c.z; if (Math.abs(dx * c.c - dz * c.s) <= c.hx && Math.abs(dx * c.s + dz * c.c) <= c.hz) hs.push(c.y1); } });
      hs.sort((a, b) => b - a); const base = (j * this.w + i) * LAY; let l = 0;
      for (let k = 0; k < hs.length && l < LAY; k++) {
        const y = hs[k]!; if (k > 0 && hs[k - 1]! - y < 1.7) continue;
        let ok = true;
        sp.near(x, z, RAD, (c) => {
          if (!ok || !(c.f & BM.MOVE) || c.f & BM.DOOR || c.y1 <= y + 0.42 || c.y0 >= y + 1.6) return;
          const dx = x - c.x, dz = z - c.z; const lx = Math.max(0, Math.abs(dx * c.c - dz * c.s) - c.hx), lz = Math.max(0, Math.abs(dx * c.s + dz * c.c) - c.hz); if (lx * lx + lz * lz < RAD * RAD) ok = false;
        });
        if (ok) this.H[base + l++] = y;
      }
      for (; l < LAY; l++) this.H[base + l] = NaN;
    }
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) for (let l = 0; l < LAY; l++) { const n = (j * this.w + i) * LAY + l; if (Number.isNaN(this.H[n]!)) continue; let c = 0; for (let d = 0; d < 8; d++) if (this.step(i, j, this.H[n]!, d) < 0) c++; this.near[n] = c; }
  }
  private static DX = [1, -1, 0, 0, 1, 1, -1, -1]; private static DZ = [0, 0, 1, -1, 1, -1, 1, -1];
  private step(i: number, j: number, y: number, d: number): number {
    const a = i + Nav.DX[d]!, b = j + Nav.DZ[d]!; if (a < 0 || b < 0 || a >= this.w || b >= this.h) return -1;
    const n = (b * this.w + a) * LAY; for (let l = 0; l < LAY; l++) if (Math.abs(this.H[n + l]! - y) <= 0.5) return n + l; return -1;
  }
  /** Nejbližší průchozí uzel. */
  node(x: number, y: number, z: number, maxR = 3): number {
    const ci = Math.floor((x - this.sp.x0) / RES), cj = Math.floor((z - this.sp.z0) / RES); let best = -1, bd = 1e9; const R = Math.ceil(maxR / RES);
    for (let r = 0; r <= R; r++) {
      for (let j = cj - r; j <= cj + r; j++) for (let i = ci - r; i <= ci + r; i++) {
        if (Math.max(Math.abs(i - ci), Math.abs(j - cj)) !== r || i < 0 || j < 0 || i >= this.w || j >= this.h) continue; const n = (j * this.w + i) * LAY;
        for (let l = 0; l < LAY; l++) { const h = this.H[n + l]!; if (Number.isNaN(h)) continue; const d = Math.hypot(this.X(i) - x, (h - y) * 2, this.Z(j) - z); if (d < bd) { bd = d; best = n + l; } }
      }
      if (best >= 0 && r * RES > bd) break;
    }
    return best;
  }
  pos(n: number): [number, number, number] { const c = Math.floor(n / LAY); return [this.X(c % this.w), this.H[n]!, this.Z(Math.floor(c / this.w))]; }
  walkable(x: number, y: number, z: number): boolean { const i = Math.floor((x - this.sp.x0) / RES), j = Math.floor((z - this.sp.z0) / RES); if (i < 0 || j < 0 || i >= this.w || j >= this.h) return false; const n = (j * this.w + i) * LAY; for (let l = 0; l < LAY; l++) if (Math.abs(this.H[n + l]! - y) <= 0.6) return true; return false; }
  /** Přímá schůdnost úsečky. */
  line(ax: number, ay: number, az: number, bx: number, bz: number): boolean {
    const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / 0.25); let y = ay;
    for (let k = 1; k <= n; k++) { const x = ax + ((bx - ax) * k) / n, z = az + ((bz - az) * k) / n; const i = Math.floor((x - this.sp.x0) / RES), j = Math.floor((z - this.sp.z0) / RES); if (i < 0 || j < 0 || i >= this.w || j >= this.h) return false; const m = (j * this.w + i) * LAY; let ok = false; for (let l = 0; l < LAY; l++) if (Math.abs(this.H[m + l]! - y) <= 0.5) { y = this.H[m + l]!; ok = true; break; } if (!ok) return false; }
    return true;
  }
  /** Cesta jako plochý seznam x,y,z. null = nedosažitelné. */
  path(ax: number, ay: number, az: number, bx: number, by: number, bz: number, maxNodes = 30000): number[] | null {
    const s = this.node(ax, ay, az), e = this.node(bx, by, bz, 5); if (s < 0 || e < 0) return null;
    const gen = ++this.gen; const [ex, ey, ez] = this.pos(e); this.heap.length = 0; this.hv.length = 0; this.g[s] = 0; this.from[s] = -1; this.mark[s] = gen; this.pushH(s, 0); let cnt = 0; let bestN = s, bestD = 1e9;
    while (this.heap.length && cnt++ < maxNodes) {
      const n = this.popH(); if (this.closed[n] === gen) continue; this.closed[n] = gen; if (n === e) { bestN = e; bestD = 0; break; }
      const c = Math.floor(n / LAY), i = c % this.w, j = Math.floor(c / this.w), y = this.H[n]!;
      for (let d = 0; d < 8; d++) {
        const m = this.step(i, j, y, d); if (m < 0 || this.closed[m] === gen) continue;
        if (d > 3 && (this.step(i, j, y, Nav.DX[d]! > 0 ? 0 : 1) < 0 || this.step(i, j, y, Nav.DZ[d]! > 0 ? 2 : 3) < 0)) continue;
        const g = this.g[n]! + (d > 3 ? 1.414 : 1) + this.near[m]! * 0.12 + Math.abs(this.H[m]! - y); if (this.mark[m] === gen && g >= this.g[m]!) continue;
        this.mark[m] = gen; this.g[m] = g; this.from[m] = n; const p = this.pos(m); const h = Math.hypot(p[0] - ex, p[2] - ez) / RES + Math.abs(p[1] - ey) * 2; if (h < bestD) { bestD = h; bestN = m; } this.pushH(m, g + h);
      }
    }
    if (bestN !== e) return null;
    const raw: number[] = []; for (let n = e; n >= 0; n = this.from[n]!) { const p = this.pos(n); raw.push(n); void p; } raw.reverse();
    // vyhlazení: přeskoč body, které jdou spojit přímo
    const out: number[] = []; let k = 0; let [cx, cy, cz] = this.pos(raw[0]!);
    while (k < raw.length - 1) { let m = Math.min(raw.length - 1, k + 40); for (; m > k + 1; m--) { const q = this.pos(raw[m]!); if (this.line(cx, cy, cz, q[0], q[2])) break; } k = m; [cx, cy, cz] = this.pos(raw[k]!); out.push(cx, cy, cz); }
    if (Math.hypot(bx - ex, bz - ez) < 0.6 && this.walkable(bx, by, bz)) { out.push(bx, by, bz); } if (!out.length) out.push(ex, ey, ez);
    return out;
  }
  /** Náhodný dosažitelný bod v okolí. */
  random(rng: Rng, x: number, y: number, z: number, r0: number, r1: number): [number, number, number] | null {
    for (let k = 0; k < 24; k++) { const a = rng.next() * Math.PI * 2, r = rng.range(r0, r1); const n = this.node(x + Math.sin(a) * r, y, z + Math.cos(a) * r, 0.8); if (n >= 0) return this.pos(n); } return null;
  }
  get cells(): number { let c = 0; for (const v of this.H) if (!Number.isNaN(v)) c++; return c; }
  static readonly NONE = NO_GROUND;
  private pushH(n: number, v: number): void { const h = this.heap, q = this.hv; let i = h.length; h.push(n); q.push(v); while (i > 0) { const p = (i - 1) >> 1; if (q[p]! <= v) break; h[i] = h[p]!; q[i] = q[p]!; i = p; } h[i] = n; q[i] = v; }
  private popH(): number { const h = this.heap, q = this.hv; const r = h[0]!; const n = h.pop()!, v = q.pop()!; const L = h.length; if (L) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= L) break; if (c + 1 < L && q[c + 1]! < q[c]!) c++; if (q[c]! >= v) break; h[i] = h[c]!; q[i] = q[c]!; i = c; } h[i] = n; q[i] = v; } return r; }
}
