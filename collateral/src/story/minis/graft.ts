import { clamp, hyp } from '../../core/math';
import { Rng } from '../../core/rng';
import type { HeroId } from '../../data/kits';
import type { Mini, MiniIn } from '../../sim/mission';
import { noMini } from '../../sim/mission';
import { MODS, type GraftMod } from './graft_mods';

export type Phase = 'cut' | 'clamp' | 'snip' | 'pull' | 'end';
export interface Vessel { x: number; y: number; a: number; open: number; done: boolean; lost: boolean }
export interface Root { x: number; y: number; a: number; l: number; ph: number; sp: number; done: boolean; grow: number; tag: number }
export interface Drop { x: number; y: number; r: number; vx: number; vy: number; t: number; s: boolean }
export interface GraftView { kind: 'graft'; g: GraftMini }
export const GW = 1600, GH = 900, CX = 800, CY = 455;
/** Vyjmutí Graftu. Čtyři kroky: řez, svorky, kořeny, tah. Pacient u toho žije. */
export class GraftMini implements Mini {
  readonly id = 'graft'; done = false; ok = false; phase: Phase = 'cut'; t = 0; pt = 0; trauma = 0; x = 480; y = 250; px = 480; py = 250; pain = 0; shake = 0; readonly rng: Rng; readonly mod: GraftMod;
  /** řez */ path: [number, number][] = []; prog = 0; cuts: number[] = []; ci = 0; paths: [number, number][][] = []; open = 0;
  vessels: Vessel[] = []; roots: Root[] = []; pulse = 0; bpm: number; lift = 0; tension = 0.3; zone = 0.5; slip = 0; pulled = 0; drops: Drop[] = []; pools: { x: number; y: number; r: number }[] = []; msg = ''; msgT = 0; hold = false; beat = 0; tool = 'scalpel'; endT = 0; score = 0; ev: string[] = []; m: Record<string, number> = {}; dark = 0; hint = 'g_cut'; fails = 0; heldT = 0; private autoT = 0;
  constructor(readonly hero: HeroId, seed: number, readonly k = 1, readonly last = false) { this.rng = new Rng(seed); this.mod = MODS[hero] ?? {}; this.bpm = this.mod.bpm ?? 78; this.setCut(); this.mod.init?.(this); }
  private setCut(): void { const n = this.mod.cuts ?? 2; for (let c = 0; c < n; c++) { const p: [number, number][] = []; const s = c % 2 ? -1 : 1; const x0 = CX - 250 + c * 20, x1 = CX + 250 - c * 20, yy = CY + (c - (n - 1) / 2) * 190; const amp = 26 + c * 12; for (let i = 0; i <= 40; i++) { const u = i / 40; p.push([x0 + (x1 - x0) * (s > 0 ? u : 1 - u), yy + Math.sin(u * Math.PI * (1.6 + c * 0.7) + c) * amp + (this.mod.straight ? 0 : Math.sin(u * 23 + c) * 4)]); } if (this.mod.straight) for (const q of p) q[1] = yy; this.paths.push(p); } this.path = this.paths[0]!; }
  say(k: string): void { this.ev.push(k); }
  hurt(v: number, why = ''): void { this.trauma = clamp(this.trauma + v * (this.mod.frail ?? 1) * 0.85, 0, 1); this.pain = 1; this.shake = Math.min(1, this.shake + v * 5); this.fails++; this.say('hurt'); if (why) { this.msg = why; this.msgT = 1.5; } this.bleed(this.x, this.y, 10 + v * 60, 1); }
  bleed(x: number, y: number, n: number, f = 1): void { for (let i = 0; i < n && this.drops.length < 260; i++) { const a = this.rng.range(0, 6.283), v = this.rng.range(40, 460) * f; this.drops.push({ x, y, r: this.rng.range(1.5, 7), vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, t: this.rng.range(0.25, 0.8), s: false }); } }
  next(p: Phase, h: string, tool: string): void { this.phase = p; this.pt = 0; this.hint = h; this.tool = tool; this.say('phase'); this.mod.phase?.(this, p); }
  /** Je srdce mezi údery? Tehdy jde bezpečně stříhat. */
  get calm(): boolean { return this.pulse > 0.34 && this.pulse < 0.9; }
  step(dt: number, i: MiniIn): void {
    if (this.done) return; this.t += dt; this.pt += dt; this.msgT -= dt; this.pain = Math.max(0, this.pain - dt * 1.6); this.shake = Math.max(0, this.shake - dt * 2.4); const pb = this.pulse; this.pulse = (this.pulse + (dt * this.bpm) / 60) % 1; if (this.pulse < pb) { this.beat = 1; this.say('beat'); } this.beat = Math.max(0, this.beat - dt * 4); this.px = this.x; this.py = this.y; const sp = 620 * dt; this.x = clamp(this.x + i.dx * 1.15 + i.x * sp, 40, GW - 40); this.y = clamp(this.y + i.dy * 1.15 - i.y * sp, 40, GH - 40); this.hold = i.a; this.heldT = i.a ? this.heldT + dt : 0;
    this.physics(dt); this.mod.step?.(this, dt, i); if (this.phase === 'cut') this.cut(dt, i); else if (this.phase === 'clamp') this.clamp(dt, i); else if (this.phase === 'snip') this.snip(dt, i); else if (this.phase === 'pull') this.pull(dt, i); else { this.endT += dt; if (this.endT > 1.5) this.done = true; } if (this.trauma >= 1 && this.phase !== 'end') this.finish(false);
  }
  finish(ok: boolean): void { this.ok = ok; this.next('end', ok ? 'g_out' : 'g_dead', 'none'); this.say(ok ? 'out' : 'flat'); this.bleed(CX, CY, ok ? 40 : 120, 1.3); }
  private physics(dt: number): void { const up = this.mod.grav ?? 1; for (const d of this.drops) { if (d.s) continue; d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 900 * dt * up; d.vx *= 1 - dt * 1.4; d.t -= dt; if (d.t <= 0) { d.s = true; if (up > 0.2) { this.pools.push({ x: d.x, y: d.y, r: d.r * 1.5 }); } } } if (this.pools.length > 420) this.pools.splice(0, this.pools.length - 420); this.drops = this.drops.filter((d) => !d.s || (up <= 0.2 && ((d.s = false), (d.t = 1), d.y > -40))); }
  private cut(dt: number, i: MiniIn): void {
    const p = this.path; const n = p.length - 1; const k = Math.min(n, Math.floor(this.prog * n)); const q = p[k]!; if (!i.a) { this.say(''); return; } const dead = this.mod.blind?.(this) ?? 1; let near = 1e9; for (let j = Math.max(0, k - 2); j <= Math.min(n, k + 5); j++) near = Math.min(near, hyp(p[j]![0] - this.x, p[j]![1] - this.y)); if (this.prog === 0 && hyp(q[0] - this.x, q[1] - this.y) > 60) return; const tol = 30 * this.k;
    if (near < tol * dead + 6) { let j = k; while (j < n && hyp(p[j + 1]![0] - this.x, p[j + 1]![1] - this.y) < hyp(p[j]![0] - this.x, p[j]![1] - this.y) + 4 && j < k + 3) j++; if (j > k) { this.prog = j / n; if (this.rng.chance(0.4)) this.bleed(this.x, this.y, 2, 0.35); this.say('slice'); } } else { this.hurt(dt * 0.32); }
    if (this.prog >= 0.999) { this.cuts[this.ci] = 1; this.ci++; this.prog = 0; const o = this.paths[this.ci]; if (o) this.path = o; else { this.open = 0.01; this.say('open'); this.bleed(CX, CY, 40, 0.8); this.setVessels(); this.next('clamp', 'g_clamp', 'clamp'); } }
  }
  private setVessels(): void { const n = this.mod.vessels ?? 4; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + this.rng.range(-0.3, 0.3) + 0.4; this.vessels.push({ x: CX + Math.cos(a) * this.rng.range(185, 235), y: CY + Math.sin(a) * this.rng.range(115, 150), a, open: 0, done: false, lost: false }); } }
  private clamp(dt: number, i: MiniIn): void {
    this.open = Math.min(1, this.open + dt * 1.7); if (this.open < 0.9) return; let left = 0; for (const [n, v] of this.vessels.entries()) { if (v.done || v.lost) continue; left++; if (this.pt < 0.7 + n * 0.75) continue; v.open += (dt / (4.6 * this.k)) * (this.mod.fast ?? 1); if (this.rng.chance(dt * 34)) { const s = 260 + 240 * this.beat; this.drops.push({ x: v.x, y: v.y, r: this.rng.range(2, 6), vx: Math.cos(v.a) * s + this.rng.range(-50, 50), vy: Math.sin(v.a) * s - 160, t: this.rng.range(0.4, 0.9), s: false }); } if (v.open >= 1) { v.lost = true; this.hurt(0.17, 'g_lost'); } }
    if (i.aP) { const v = this.vessels.find((q) => !q.done && !q.lost && q.open > 0 && hyp(q.x - this.x, q.y - this.y) < 46 * this.k); if (v) { v.done = true; this.score++; this.say('clampit'); } else if (this.vessels.some((q) => !q.done && !q.lost && q.open > 0)) { this.hurt(0.035); } } if (!left) { this.setRoots(); this.next('snip', this.mod.snipHint ?? 'g_snip', 'shears'); }
  }
  setRoots(): void { const n = this.mod.roots ?? 6; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + 0.25; const l = this.rng.range(150, 205); this.roots.push({ x: CX + Math.cos(a) * l * 0.93, y: CY + Math.sin(a) * l * 0.62, a, l, ph: this.rng.next() * 6, sp: this.rng.range(0.8, 1.5), done: false, grow: 1, tag: 0 }); } this.mod.roots2?.(this); }
  private snip(dt: number, i: MiniIn): void {
    for (const r of this.roots) { r.ph += dt * r.sp; if (r.done && this.mod.regrow) { r.grow = Math.min(1, r.grow + dt * this.mod.regrow); if (r.grow >= 1) { r.done = false; this.say('grow'); } } } if (i.aP) { const [ox, oy] = this.mod.aim?.(this) ?? [0, 0]; const r = this.roots.find((q) => !q.done && hyp(q.x - this.x - ox, q.y - this.y - oy) < 50 * this.k); if (r) { const v = this.mod.snip?.(this, r); if (v === false) return; const safe = v === true || this.calm; r.done = true; r.grow = 0; this.say('snip'); this.bleed(r.x, r.y, safe ? 7 : 26, safe ? 0.5 : 1); if (safe) this.score++; else this.hurt(0.11, 'g_beat'); } } if (this.roots.every((r) => r.done)) { this.lift = 0; this.tension = 0.35; this.next('pull', this.mod.pullHint ?? 'g_pull', 'pliers'); }
  }
  /** Tah: držet a vést nahoru tak, aby napětí zůstalo v poli. */
  private pull(dt: number, i: MiniIn): void {
    const up = clamp(-i.dy * 0.011 + i.y * 1.0 * dt * 60 * 0.012, -0.4, 0.4); this.zone = 0.52 + Math.sin(this.pt * 0.9) * 0.16 * (this.mod.wob ?? 1); if (i.a) this.tension = clamp(this.tension + up * 0.62 - dt * 0.2 + this.beat * dt * 0.4, 0, 1); else this.tension = Math.max(0, this.tension - dt * 0.9); const w = 0.15 * this.k; const off = this.tension - this.zone; if (Math.abs(off) < w && i.a) { this.lift = Math.min(1, this.lift + dt * (this.mod.pull ?? 0.24)); this.score += dt; if (this.rng.chance(dt * 6)) { this.bleed(CX + this.rng.range(-90, 90), CY + this.rng.range(-50, 50), 3, 0.4); this.say('creak'); } } else if (off > w) { this.slip += dt; if (this.slip > 0.35) { this.slip = 0; this.hurt(0.075, 'g_tear'); this.tension -= 0.16; } } else this.lift = Math.max(0, this.lift - dt * 0.05); if (this.lift >= 1) this.finish(true);
  }
  /** Bot: umí hrát jako trpělivý člověk. */
  auto(): MiniIn {
    const q = noMini(); this.autoT++; const go = (x: number, y: number, s = 14): number => { const dx = x - this.x, dy = y - this.y, d = hyp(dx, dy) || 1; const v = Math.min(s, d); q.dx = (dx / d) * v / 1.15; q.dy = (dy / d) * v / 1.15; return d; };
    if (this.phase === 'cut') { const n = this.path.length - 1; const k = Math.min(n, Math.floor(this.prog * n) + (this.hold || this.prog > 0 ? 1 : 0)); const p = this.path[k]!; const d = go(p[0], p[1], this.prog > 0 ? 9 : 26); q.a = this.prog > 0 || d < 20; } else if (this.phase === 'clamp') { const v = this.vessels.filter((o) => !o.done && !o.lost && o.open > 0).sort((a, b) => b.open - a.open)[0]; if (v && go(v.x, v.y, 26) < 18) q.aP = this.autoT % 5 === 0; } else if (this.phase === 'snip') { const [ox, oy] = this.mod.aim?.(this) ?? [0, 0]; const r = this.roots.find((o) => !o.done && (this.mod.want?.(this, o) ?? true)); if (r && go(r.x - ox, r.y - oy, 24) < 20 && this.calm && (this.mod.ready?.(this) ?? true)) q.aP = this.autoT % 4 === 0; } else if (this.phase === 'pull') { q.a = true; q.dy = -clamp((this.zone - this.tension) * 40 + 0.9, -8, 8); } this.mod.auto?.(this, q); return q;
  }
  view(): GraftView { return { kind: 'graft', g: this }; }
}
