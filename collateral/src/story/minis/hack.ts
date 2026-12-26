import { clamp } from '../../core/math';
import { Rng } from '../../core/rng';
import { noMini, type Mini, type MiniIn } from '../../sim/mission';

/** Obvod: natoč spoje tak, aby proud došel ze zdroje do cíle. bity: 1 nahoru, 2 doprava, 4 dolů, 8 doleva. */
export interface HackView { kind: 'hack'; g: HackMini }
const rot = (b: number): number => ((b << 1) & 15) | (b >> 3);
export class HackMini implements Mini {
  readonly id = 'hack'; done = false; ok = false; t = 0; left: number; cells: number[] = []; sol: number[] = []; lit: boolean[] = []; sel = 0; mx = 0; my = 0; ev: string[] = []; endT = 0; private rep = 0; private at = 0; readonly sy: number; ey = 0;
  constructor(seed: number, readonly w = 6, readonly h = 4, time = 40, readonly label = 'hack') {
    this.left = time; const r = new Rng(seed); this.sy = r.int(0, h - 1); const c = new Array<number>(w * h).fill(0); let x = 0, y = this.sy, from = 8; const seen = new Set<number>(); for (let g = 0; g < 200; g++) { const i = y * w + x; seen.add(i); const o: [number, number, number][] = []; if (x < w - 1) { o.push([2, x + 1, y], [2, x + 1, y]); } else o.push([2, w, y]); if (y > 0 && !seen.has(i - w) && x < w - 1) o.push([1, x, y - 1]); if (y < h - 1 && !seen.has(i + w) && x < w - 1) o.push([4, x, y + 1]); const [d, nx, ny] = r.pick(o); c[i]! |= from | d; if (nx >= w) { this.ey = y; break; } from = d === 1 ? 4 : d === 2 ? 8 : 1; x = nx; y = ny; }
    for (let i = 0; i < c.length; i++) if (!c[i]) c[i] = r.pick([3, 5, 6, 7, 10, 12, 14, 9]); this.sol = [...c]; this.cells = c.map((b) => { const n = r.int(0, 3); let q = b; for (let k = 0; k < n; k++) q = rot(q); return q; }); this.flow(); if (this.linked) { this.cells[this.sy * w] = rot(this.cells[this.sy * w]!); this.flow(); }
  }
  linked = false;
  private flow(): void { const { w, h } = this; this.lit = new Array<boolean>(w * h).fill(false); this.linked = false; const st: [number, number, number][] = [[0, this.sy, 8]]; while (st.length) { const [x, y, f] = st.pop()!; if (x < 0 || y < 0 || y >= h || x >= w) { if (x === w && y === this.ey) this.linked = true; continue; } const i = y * w + x; const b = this.cells[i]!; if (!(b & f) || this.lit[i]) continue; this.lit[i] = true; if (b & 1) st.push([x, y - 1, 4]); if (b & 2) st.push([x + 1, y, 8]); if (b & 4) st.push([x, y + 1, 1]); if (b & 8 && x > 0) st.push([x - 1, y, 2]); } }
  step(dt: number, i: MiniIn): void {
    if (this.done) return; this.t += dt; if (this.endT > 0) { this.endT -= dt; if (this.endT <= 0) this.done = true; return; } this.left -= dt; if (this.left <= 0) { this.ok = false; this.endT = 0.9; this.ev.push('bad'); return; } this.mx += i.dx; this.my += i.dy; this.rep -= dt; let sx = 0, sy = 0; if (Math.abs(this.mx) > 46) { sx = Math.sign(this.mx); this.mx = 0; } if (Math.abs(this.my) > 46) { sy = Math.sign(this.my); this.my = 0; } if (this.rep <= 0 && Math.abs(i.x) + Math.abs(i.y) > 0.5) { if (Math.abs(i.x) > Math.abs(i.y)) sx = Math.sign(i.x); else sy = -Math.sign(i.y); this.rep = 0.17; } if (Math.abs(i.x) + Math.abs(i.y) < 0.3) this.rep = Math.min(this.rep, 0);
    if (sx || sy) { const x = clamp((this.sel % this.w) + sx, 0, this.w - 1), y = clamp(Math.floor(this.sel / this.w) + sy, 0, this.h - 1); this.sel = y * this.w + x; this.ev.push('move'); } if (i.aP) { this.cells[this.sel] = rot(this.cells[this.sel]!); this.ev.push('turn'); this.flow(); if (this.linked) { this.ok = true; this.endT = 0.8; this.ev.push('good'); } }
  }
  auto(): MiniIn { const q = noMini(); this.at++; if (this.at % 6) return q; const b = this.cells.findIndex((c, i) => c !== this.sol[i] && this.need(i)); if (b < 0) { q.aP = true; return q; } if (b !== this.sel) { const dx = (b % this.w) - (this.sel % this.w), dy = Math.floor(b / this.w) - Math.floor(this.sel / this.w); if (dx) q.dx = Math.sign(dx) * 60; else q.dy = Math.sign(dy) * 60; } else q.aP = true; return q; }
  /** Leží políčko na skutečné cestě? Ostatní nech být. */
  private need(i: number): boolean { let x = 0, y = this.sy, f = 8; for (let k = 0; k < this.w * this.h; k++) { const j = y * this.w + x; if (j === i) return true; const o = this.sol[j]! & ~f; if (o & 1 && f !== 1) { y--; f = 4; } else if (o & 4 && f !== 4) { y++; f = 1; } else { x++; f = 8; } if (x >= this.w) return false; } return false; }
  view(): HackView { return { kind: 'hack', g: this }; }
}
/** Čaj pro nejsilnějšího člověka světa. Gravitace v místnosti se hýbe podle jeho nálady. */
export interface TeaView { kind: 'tea'; g: TeaMini }
export class TeaMini implements Mini {
  readonly id = 'tea'; done = false; ok = false; t = 0; x = 0; gx = 0; fill = 0; spill = 0; mood = 0.3; pour = 0; drops: { x: number; y: number; vx: number; vy: number }[] = []; ev: string[] = []; endT = 0; private tgt = 0; private tt = 0; readonly rng: Rng; constructor(seed: number, readonly cups = 1, readonly k = 1) { this.rng = new Rng(seed); }
  cup = 0;
  step(dt: number, i: MiniIn): void {
    if (this.done) return; this.t += dt; if (this.endT > 0) { this.endT -= dt; if (this.endT <= 0) this.done = true; return; } this.tt -= dt; if (this.tt <= 0) { this.tt = this.rng.range(1.4, 2.8); this.tgt = this.rng.range(-1, 1) * (0.45 + this.mood); this.ev.push('hum'); } this.gx += clamp(this.tgt - this.gx, -dt * 0.9, dt * 0.9); this.x = clamp(this.x + i.dx * 0.0042 + i.x * dt * 1.3, -1.4, 1.4); this.pour += clamp((i.a ? 1 : 0) - this.pour, -dt * 5, dt * 3); if (this.pour > 0.2) { const land = this.x + this.gx * 0.75; const off = Math.abs(land); if (off < 0.27 * this.k) this.fill += dt * 0.16 * this.pour; else { this.spill += dt * 0.15 * this.pour; if (this.rng.chance(dt * 5)) this.ev.push('spill'); } if (this.rng.chance(dt * 40)) this.drops.push({ x: this.x, y: 0, vx: 0, vy: 0.4 }); }
    for (const d of this.drops) { d.vx += this.gx * 2.6 * dt; d.vy += 3.4 * dt; d.x += d.vx * dt; d.y += d.vy * dt; } this.drops = this.drops.filter((d) => d.y < 1.4); if (this.fill >= 1) { this.fill = 0; this.cup++; this.mood += 0.22; this.ev.push('good'); if (this.cup >= this.cups) { this.ok = true; this.endT = 0.9; } } if (this.spill >= 1) { this.ok = false; this.endT = 0.9; this.ev.push('bad'); }
  }
  auto(): MiniIn { const q = noMini(); q.a = Math.abs(this.x + this.gx * 0.75) < 0.2; q.dx = clamp((-this.gx * 0.75 - this.x) * 60, -12, 12); return q; }
  view(): TeaView { return { kind: 'tea', g: this }; }
}
