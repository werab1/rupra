import * as THREE from 'three';
import { hyp } from '../core/math';
import type { Actor } from '../sim/actor';
import type { Dmg } from '../sim/events';
import type { Site } from '../sim/site';
import type { Debris } from './debris';
import { CELL, DecalPool } from './decals';
import type { Particles } from './particles';

export interface GoreOpt { /** 0 omezená, 1 plná */ blood: 0 | 1; dismember: boolean }
/** Trvalá stopa pro návrat na místo činu. */
export interface Mark { x: number; y: number; z: number; n: 0 | 1; rx: number; rz: number; rot: number; w: number; h: number; cell: number }
const RED = 0x6a0705, DARK = 0x4a0605; const R = Math.random;
/** Krev podle fyziky: směr cákanců, stékání, kaluže, otisky a stopy po vlečení. */
export class Gore {
  readonly blood: DecalPool; readonly marks: DecalPool; opt: GoreOpt = { blood: 1, dismember: true }; site: Site | null = null; t = 0; private wet = new Map<number, { x: number; y: number; z: number; r: number; t: number }[]>(); private log: Mark[] = []; private feet = new WeakMap<Actor, { n: number; side: number }>(); private drag = new WeakMap<Actor, { x: number; z: number }>(); private drip = new WeakMap<Actor, number>(); private jets: { f: () => { p: number[]; d: number[] } | null; t: number; d: number; v: number; ph: number }[] = [];
  constructor(atlas: THREE.Texture, private pt: Particles, private deb: Debris) {
    this.blood = new DecalPool(atlas, 1100, 3); this.marks = new DecalPool(atlas, 420, 2); pt.onLand = (p) => { if (p.tag === 1) this.land(p); }; deb.onBounce = (x, y, z, vx, vz, _k, bl, v) => { if (bl > 0.05 && v > 0.8) this.floor(x, z, y, 0.08 + 0.22 * bl * R(), vx, vz, 0.4); };
  }
  private key(x: number, z: number): number { return Math.floor(x) * 4099 + Math.floor(z); }
  private wetAdd(x: number, y: number, z: number, r: number): void { const k = this.key(x, z); let l = this.wet.get(k); if (!l) this.wet.set(k, (l = [])); if (l.length < 8) l.push({ x, y, z, r, t: this.t }); else l[Math.floor(R() * 8)] = { x, y, z, r, t: this.t }; }
  private isWet(x: number, y: number, z: number): boolean { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const l = this.wet.get(this.key(x + i, z + j)); if (l) for (const q of l) if (Math.abs(q.y - y) < 0.4 && hyp(q.x - x, q.z - z) < q.r && this.t - q.t < 55) return true; } return false; }
  private put(d: { x: number; y: number; z: number; nx: number; ny: number; nz: number; rot: number; w: number; h: number; cell: number; grow?: number; c?: number }, big = false): void { this.blood.add({ ...d, kind: 1, c: d.c ?? RED }, this.t); if (big && this.log.length < 90) this.log.push({ x: d.x, y: d.y, z: d.z, n: d.ny > 0.7 ? 0 : 1, rx: d.nx, rz: d.nz, rot: d.rot, w: d.w, h: d.h, cell: d.cell }); }
  /** Skvrna na zemi protažená podle směru dopadu. */
  floor(x: number, z: number, y: number, s: number, vx = 0, vz = 0, str = 0, grow = 0): void { const v = hyp(vx, vz); const rot = v > 0.4 ? Math.atan2(-vx, -vz) : R() * 6.28; const el = 1 + Math.min(1.6, v * 0.18) * (0.5 + str); this.put({ x, y: y + 0.004 + R() * 0.004, z, nx: 0, ny: 1, nz: 0, rot, w: s, h: s * el, cell: CELL.splat + Math.floor(R() * 8), grow }, s > 0.5); if (s > 0.12) this.wetAdd(x, y, z, s * 0.45); }
  private land(p: { x: number; y: number; z: number; vx: number; vy: number; vz: number; nx: number; ny: number; nz: number; s: number }): void { const s = p.s * (3 + R() * 5); if (p.ny > 0.6) this.floor(p.x, p.z, p.y, s, p.vx, p.vz, 0.6); else if (Math.abs(p.ny) < 0.5) this.wall(p.x, p.y, p.z, p.nx, p.nz, s, p.vx, p.vy, p.vz); }
  wall(x: number, y: number, z: number, nx: number, nz: number, s: number, vx: number, vy: number, vz: number, streak = false): void {
    const l = hyp(nx, nz) || 1; nx /= l; nz /= l; const side = vx * nz - vz * nx; const rot = Math.atan2(-side, vy + 0.001); const cell = streak ? CELL.streak + Math.floor(R() * 8) : CELL.splat + Math.floor(R() * 8); this.put({ x: x + nx * 0.006, y, z: z + nz * 0.006, nx, ny: 0, nz, rot: streak ? rot : R() * 6.28, w: s, h: s * (streak ? 1.5 : 1), cell }, s > 0.5); if (s > 0.2) this.put({ x: x + nx * 0.007, y: y - s * 0.55, z: z + nz * 0.007, nx, ny: 0, nz, rot: 0, w: s * 0.8, h: s * (0.8 + R() * 0.9), cell: CELL.drip + Math.floor(R() * 8), grow: 5 + R() * 6 });
  }
  /** Krev, která proletí za tělo: hledá stěnu a zem ve směru zásahu. */
  private through(x: number, y: number, z: number, dx: number, dy: number, dz: number, k: number): void {
    const sp = this.site?.sp; if (!sp) return; const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l; const n = Math.round(1 + k * 3); for (let i = 0; i < n; i++) { const a = dx + (R() - 0.5) * 0.5, b = dy + (R() - 0.5) * 0.4, c = dz + (R() - 0.5) * 0.5; const q = Math.hypot(a, b, c); const h = sp.ray(x, y, z, a / q, b / q, c / q, 3.4, 4); if (h && Math.abs(h.ny) < 0.5) this.wall(h.x, h.y, h.z, h.nx, h.nz, (0.35 + 0.8 * k) * (1 - h.t * 0.2) * (0.5 + R() * 0.7), a, b, c, i === 0); else { const d = 0.5 + R() * 2.2 * k; const px = x + (a / q) * d, pz = z + (c / q) * d; const g = sp.ground(px, pz, y, 0.1); if (g > y - 2.6) this.floor(px, pz, g, (0.2 + 0.55 * k) * (0.5 + R() * 0.8), a * 5, c * 5, 1); } }
  }
  /** Zásah těla. depth 1 kůže, 2 sval, 3 kost. */
  hit(a: Actor, d: Dmg, depth: number, armor: boolean): void {
    if (a.drone || d.type === 'shock' || d.type === 'drown') return; const f = this.opt.blood; const L = Math.hypot(d.dx, d.dy, d.dz) || 1; const dx = d.dx / L, dy = d.dy / L, dz = d.dz / L; const { x, y, z } = d;
    if (d.type === 'acid') { this.pt.burst(8, { k: 'puff', x, y, z, life: 1.1, s: 0.1, s1: 0.5, c: 0xb8c890, a: 0.35, vy: 0.6, d: 1.5 }, 0.2, [0.1, 0.5]); if (depth > 1) this.drops(x, y, z, 0, 0, 0, 3, 1, 0.5); return; } if (d.type === 'burn') { this.pt.burst(4, { k: 'puff', x, y, z, life: 1, s: 0.12, s1: 0.5, c: 0x1c1a18, a: 0.4, vy: 0.9, d: 1 }, 0.2, [0.1, 0.4]); return; }
    if (depth <= 0 || armor) { this.pt.burst(4, { k: 'puff', x, y, z, life: 0.5, s: 0.08, s1: 0.3, c: 0x9a948a, a: 0.4, d: 3 }, 0.05, [0.3, 1.2], [-dx, 0.2, -dz], 0.8); if (armor) this.pt.burst(5, { k: 'spark', x, y, z, life: 0.25, s: 0.018, c: 0xffc070, i: 5, add: 1, g: 9 }, 0.02, [2, 6], [-dx, 0.3, -dz], 0.8); if (depth <= 0) return; }
    const k = Math.min(1, (depth / 3) * 0.7 + d.force * 0.004) * (f ? 1 : 0.35); const sharp = d.type === 'cut' || d.type === 'shot' || d.type === 'pierce' || d.type === 'crush'; this.pt.burst(3 + k * 7, { k: 'mist', x, y, z, life: 0.45, s: 0.12, s1: 0.55 + k * 0.5, c: 0x8a0a08, a: 0.5, d: 5, g: 1.5 }, 0.05, [0.6, 2.6 * (0.4 + k)], [dx, dy + 0.15, dz], 0.55);
    if (d.type === 'shot') this.pt.burst(2 + k * 3, { k: 'mist', x, y, z, life: 0.3, s: 0.07, s1: 0.3, c: 0x8a0a08, a: 0.55, d: 6 }, 0.03, [1, 2.5], [-dx, 0.1, -dz], 0.4); this.drops(x, y, z, dx, dy, dz, (sharp ? 5 : 2) + k * 10, 2.2 + k * 4, 0.5 + k * 0.5); if (f && (sharp || depth > 2) && depth > 1) this.through(x, y, z, dx, dy - 0.12, dz, k);
    if (f && depth > 2 && (d.type === 'shot' || d.type === 'crush' || d.type === 'boom')) { this.deb.burst('flesh', 1 + Math.floor(k * 3), x, y, z, [dx, 0.35, dz], 3.5, 0.035, { bl: 0.6 }); if (R() < 0.6) this.deb.burst('bone', 1, x, y, z, [dx, 0.4, dz], 3, 0.04, { bl: 0.3 }); } if (d.part === 1 && d.type === 'blunt' && depth > 1 && R() < 0.5) this.deb.burst('tooth', 1 + Math.floor(R() * 2), x, y, z, [dx, 0.4, dz], 3, 0.014, { bl: 0.2 });
  }
  drops(x: number, y: number, z: number, dx: number, dy: number, dz: number, n: number, v: number, sz = 1): void { this.pt.burst(n * (this.opt.blood ? 1 : 0.4), { k: 'drop', x, y, z, life: 1.4, s: 0.022 * sz + 0.008, c: 0x7a0706, g: 9.8, hit: 2, tag: 1, i: 1.1 }, 0.05, [v * 0.25, v], [dx, dy + 0.3, dz], 0.65); }
  /** Pulzující výtrysk z pahýlu nebo krku. f vrací místo a směr. */
  jet(f: () => { p: number[]; d: number[] } | null, dur: number, v = 3.2): void { if (this.opt.blood) this.jets.push({ f, t: 0, d: dur, v, ph: R() }); }
  burst(x: number, y: number, z: number, dx: number, dz: number, k = 1): void { const f = this.opt.blood; this.pt.burst(18 * k, { k: 'mist', x, y, z, life: 0.7, s: 0.25, s1: 1.1, c: 0x800907, a: 0.6, d: 4, g: 1.5 }, 0.15, [0.8, 4], [dx, 0.5, dz], 1); this.drops(x, y, z, dx, 0.6, dz, 34 * k, 6.5, 1.3); if (!f) return; this.deb.burst('flesh', Math.round(9 * k), x, y, z, [dx * 0.7, 0.6, dz * 0.7], 4.5, 0.05, { bl: 1, cone: 1 }); this.deb.burst('bone', Math.round(5 * k), x, y, z, [dx * 0.7, 0.7, dz * 0.7], 5, 0.04, { bl: 0.6, cone: 1 }); this.deb.burst('tooth', Math.round(5 * k), x, y, z, [dx * 0.8, 0.5, dz * 0.8], 4, 0.013, { bl: 0.2, cone: 1 }); for (let i = 0; i < 5; i++) this.through(x, y, z, dx + (R() - 0.5) * 1.6, (R() - 0.35) * 0.9, dz + (R() - 0.5) * 1.6, 0.9 * k); }
  pool(x: number, y: number, z: number, s: number, grow = 9): void { const q = this.opt.blood ? s : s * 0.45; this.put({ x, y: y + 0.006, z, nx: 0, ny: 1, nz: 0, rot: R() * 6.28, w: q, h: q * (0.75 + R() * 0.4), cell: CELL.pool + Math.floor(R() * 2), grow, c: DARK }, true); this.wetAdd(x, y, z, q * 0.45); }
  /** Krok: otisk krvavé boty. */
  step(a: Actor, foot: number[], shoe: 'shoe' | 'boot' | 'bare' | 'heel' | 'paw'): void { const f = this.feet.get(a) ?? { n: 0, side: 1 }; this.feet.set(a, f); f.side = -f.side; if (this.isWet(foot[0]!, a.y, foot[2]!)) f.n = 9; if (f.n <= 0) return; f.n--; const k = f.n / 9; const s = shoe === 'paw' ? 0.11 : 0.34; const c = new THREE.Color(RED).lerp(new THREE.Color(0x3a1512), 1 - k); this.blood.add({ x: foot[0]!, y: a.y + 0.006, z: foot[2]!, nx: 0, ny: 1, nz: 0, rot: a.yaw + Math.PI, w: s * f.side * (0.75 + 0.25 * k), h: s * (0.75 + 0.25 * k), cell: CELL[shoe], c: c.getHex(), kind: 1 }, this.t); }
  /** Průběžně: kapání a stopy po vlečení. */
  trail(a: Actor, p: number[], onGround: boolean, dt: number): void {
    if (a.bleed > 0.7 && !a.drone && a.st !== 'dead') { const w = (this.drip.get(a) ?? 0) - dt; if (w <= 0) { this.drip.set(a, 0.9 / Math.min(6, a.bleed) + R() * 0.2); this.pt.add({ k: 'drop', x: p[0]! + (R() - 0.5) * 0.2, y: p[1]!, z: p[2]! + (R() - 0.5) * 0.2, vy: -0.2, life: 1.4, s: 0.018, c: 0x7a0706, g: 9.8, hit: 2, tag: 1 }); } else this.drip.set(a, w); }
    if (onGround && (a.bleed > 1.2 || a.st === 'dead' || a.bloodOn > 0.3)) { const l = this.drag.get(a); if (!l) this.drag.set(a, { x: p[0]!, z: p[2]! }); else { const dx = p[0]! - l.x, dz = p[2]! - l.z, d = hyp(dx, dz); if (d > 0.32) { l.x = p[0]!; l.z = p[2]!; if (d < 1.4) { this.put({ x: p[0]! - dx / 2, y: a.y + 0.005, z: p[2]! - dz / 2, nx: 0, ny: 1, nz: 0, rot: Math.atan2(-dx, -dz), w: 0.38, h: d * 1.9, cell: CELL.smear }); this.wetAdd(p[0]!, a.y, p[2]!, 0.15); } } } } else this.drag.delete(a);
  }
  /** Průstřel, šmouha nebo prasklina na povrchu. */
  impact(x: number, y: number, z: number, nx: number, ny: number, nz: number, cell: number, s: number, c = 0x101010, kind: 2 | 3 | 4 = 2): void { this.marks.add({ x: x + nx * 0.004, y: y + ny * 0.004, z: z + nz * 0.004, nx, ny, nz, rot: R() * 6.28, w: s, h: s, cell, c, kind }, this.t); }
  update(dt: number): void { this.t += dt; this.jets = this.jets.filter((j) => { j.t += dt; if (j.t > j.d) return false; const q = j.f(); if (!q) return false; const pr = Math.pow(1 - j.t / j.d, 1.3) * (0.35 + 0.65 * Math.max(0, Math.sin((j.t * 1.7 + j.ph) * 6.28))); if (R() < pr * dt * 95) { const v = j.v * (0.4 + pr * 0.7); for (let i = 0; i < 2; i++) this.pt.add({ k: 'drop', x: q.p[0]!, y: q.p[1]!, z: q.p[2]!, vx: q.d[0]! * v + (R() - 0.5) * 0.8, vy: q.d[1]! * v + (R() - 0.2) * 0.9, vz: q.d[2]! * v + (R() - 0.5) * 0.8, life: 1.6, s: 0.024 + R() * 0.02, c: 0x7a0706, g: 9.8, hit: 2, tag: 1 }); if (R() < 0.12) this.pt.add({ k: 'mist', x: q.p[0]!, y: q.p[1]!, z: q.p[2]!, life: 0.4, s: 0.08, s1: 0.3, c: 0x7a0706, a: 0.4 }); } return true; }); }
  flush(): void { this.blood.flush(); this.marks.flush(); }
  scene(): Mark[] { return this.log.map((m) => ({ ...m, x: +m.x.toFixed(2), y: +m.y.toFixed(2), z: +m.z.toFixed(2), rot: +m.rot.toFixed(2), w: +m.w.toFixed(2), h: +m.h.toFixed(2), rx: +m.rx.toFixed(2), rz: +m.rz.toFixed(2) })); }
  /** Zaschlé stopy z minulé návštěvy. */
  restore(l: readonly Mark[]): void { for (const m of l) this.marks.add({ x: m.x, y: m.y, z: m.z, nx: m.n ? m.rx : 0, ny: m.n ? 0 : 1, nz: m.n ? m.rz : 0, rot: m.rot, w: m.w, h: m.h, cell: m.cell, c: 0x240b08, kind: 2 }, -500); }
  clear(): void { this.blood.clear(); this.marks.clear(); this.wet.clear(); this.log.length = 0; this.jets.length = 0; }
  dispose(): void { this.blood.dispose(); this.marks.dispose(); }
}
