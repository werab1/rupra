import { clamp, damp, sat, smooth, wrap } from '../core/math';
import { B } from '../geo/bones';
import type { CharGeo } from '../geo/figure_build';
import { clip, type ClipId } from './clips';
import { clipWeight, sample } from './clip';
import { cadence, gait, STANCE, type GaitOpt, type Hold } from './gait';
import { aux, CH, NCH, REST, Solver, type Aux, type Pose } from './pose';

/** Co animace potřebuje vědět o postavě. Simulace tohle rozhraní naplní. */
export interface AnimIn {
  x: number; y: number; z: number; yaw: number; pitch: number; vx: number; vz: number; hold: Hold; mode: 'n' | 'r' | 'a' | 'b'; crouch: number; air: number;
  act: ClipId | ''; actT: number; actD: number; loop: ClipId | ''; limpL: number; limpR: number; tired: number; float: number; sway: number; stiff: number;
  gaze: readonly [number, number, number] | null; talk: number; brow: number; recoil: number; grip: Aux['grip']; blind: boolean; scale: number; drunk: number;
}
const FULL = /^(f[av]_|h[av]_|dodge|vault|getup|land|climb|hang|stagger|slam|crawl|downed|beg|kneel|tied|cower|float|crush|sleep|lie|sit|drive|g_dance|g_cheer|pose|flex|f_kick)/; const LEG0 = CH.HX, LEG1 = CH.HR, FT0 = CH.AX, FT1 = CH.CK;
/** Sestavuje výslednou pózu postavy z postoje, chůze, klipů a pohledu. */
export class Animator {
  readonly sol: Solver; readonly p: Pose = Float32Array.from(REST); private base: Pose = Float32Array.from(REST); private snap: Pose = Float32Array.from(REST); private snapW = 0; private ph: number; private mv = 0; private lastAct = ''; private lastT = 0; private loops: { id: ClipId; w: number; t: number }[] = []; readonly ax: Aux = aux(); private hy = 0; private hp = 0; private yaw0 = 0; private cr = 0; private fl = 0; private t: number; private bl = 0; private blT = 1; private lvx = 0; private lvz = 0; private capeV = 0; private rec = 0; private first = true; private smv = 0; private yr = 0; private eyT = 0; private ey = 0; private ep = 0;
  constructor(readonly g: CharGeo, seed = 0) { this.sol = new Solver(g); this.ph = (seed * 0.37) % 1; this.t = seed * 1.7; this.ax.grip = null; }
  /** Zlomí návaznost (střih): bez prolnutí. */
  reset(): void { this.first = true; this.loops.length = 0; this.snapW = 0; }
  update(a: AnimIn, dt: number, row: Float32Array): void {
    this.t += dt; const { p, ax, g } = this; const s = g.s * a.scale; const c = Math.cos(a.yaw), n = Math.sin(a.yaw); const vx = (a.vx * c - a.vz * n) / s, vz = (a.vx * n + a.vz * c) / s; const v = Math.hypot(vx, vz); if (this.first) { this.yaw0 = a.yaw; this.lvx = vx; this.lvz = vz; }
    const yr = wrap(a.yaw - this.yaw0) / Math.max(dt, 1e-3); this.yaw0 = a.yaw; this.yr = damp(this.yr, clamp(yr, -8, 8), 10, dt); const tv = v < 0.15 ? Math.min(0.9, Math.abs(this.yr) * 0.28) : 0; this.mv = damp(this.mv, a.air > 0.5 ? 0 : sat(Math.max(v, tv) / 0.5), 12, dt); this.smv = damp(this.smv, Math.max(v, tv), 10, dt); this.ph = (this.ph + cadence(this.smv) * dt * (this.mv > 0.05 ? 1 : 0)) % 1; this.cr = damp(this.cr, a.crouch, 12, dt); this.fl = damp(this.fl, a.float, 6, dt);
    const b = STANCE[a.hold][a.mode], k = this.first ? 1e3 : a.mode === 'a' ? 22 : 13; for (let i = 0; i < NCH; i++) this.base[i] = damp(this.base[i]!, b[i]!, k, dt); if (a.act !== this.lastAct || a.actT < this.lastT - 0.02) { this.snap.set(p); this.snapW = this.first ? 0 : 1; this.lastAct = a.act; } this.lastT = a.actT; p.set(this.base);
    const go: GaitOpt = { crouch: this.cr, limpL: a.limpL, limpR: a.limpR, sway: a.sway, stiff: a.stiff, tired: a.tired, float: this.fl, arms: a.mode === 'n' && (a.hold === 'none' || a.hold === 'one' || a.hold === 'fist' || a.hold === 'chain') ? 0 : 1 }; gait(p, this.ph, tv > 0 ? this.yr * 0.05 : vx, tv > 0 ? 0.35 : vz, this.mv, go);
    const t = this.t, br = 1 + a.tired * 1.6; const bs = Math.sin(t * 1.7 * br); p[CH.SP]! += bs * 0.012 * br + a.tired * 0.12; p[CH.SH]! += bs * 0.06 * br; p[CH.LY]! += bs * 0.004 * br; p[CH.RY]! += bs * 0.004 * br; p[CH.HX]! += Math.sin(t * 0.43) * 0.012 * (1 - this.mv); p[CH.HR]! += Math.sin(t * 0.43) * 0.012 * (1 - this.mv); p[CH.NW]! += Math.sin(t * 0.31) * 0.03; if (a.drunk > 0) { p[CH.BR]! += Math.sin(t * 1.3) * 0.12 * a.drunk; p[CH.SP]! += Math.sin(t * 0.9) * 0.1 * a.drunk; p[CH.NR]! += Math.sin(t * 1.1) * 0.2 * a.drunk; }
    // náklon ze zrychlení
    const axx = clamp((vx - this.lvx) / Math.max(dt, 1e-3), -14, 14), azz = clamp((vz - this.lvz) / Math.max(dt, 1e-3), -14, 14); this.lvx = damp(this.lvx, vx, 14, dt); this.lvz = damp(this.lvz, vz, 14, dt); p[CH.BP]! += clamp(azz * 0.016, -0.16, 0.16) * (1 - this.fl); p[CH.BR]! -= clamp(axx * 0.014, -0.14, 0.14) + clamp(this.yr * vz * 0.012, -0.16, 0.16);
    if (a.air > 0) { p[CH.AY]! += 0.16 * a.air; p[CH.CY]! += 0.06 * a.air; p[CH.AZ]! += 0.14 * a.air; p[CH.CZ]! -= 0.12 * a.air; p[CH.AP]! += 0.3 * a.air; p[CH.CP]! += 0.6 * a.air; p[CH.LY]! += 0.16 * a.air; p[CH.RY]! += 0.16 * a.air; p[CH.LX]! += 0.1 * a.air; p[CH.RX]! -= 0.1 * a.air; }
    // smyčky (postoje, činnosti)
    const top = this.loops[this.loops.length - 1]; if (a.loop && (!top || top.id !== a.loop)) this.loops.push({ id: a.loop, w: this.first ? 1 : 0, t: (this.t * 0.37) % 1 }); for (let i = this.loops.length - 1; i >= 0; i--) { const l = this.loops[i]!; const cl = clip(l.id); const act = a.loop === l.id && i === this.loops.length - 1; l.w = clamp(l.w + (dt / Math.max(0.05, cl.in)) * (act ? 1 : -1), 0, 1); l.t += dt / cl.d; if (!act && l.w <= 0) this.loops.splice(i, 1); } for (const l of this.loops) this.mixClip(l.id, l.t, smooth(l.w));
    if (a.act) { const cl = clip(a.act); const d = a.actD || cl.d; this.mixClip(a.act, a.actT / d, smooth(sat(clipWeight(cl, a.actT, d)))); }
    if (this.snapW > 0) { this.snapW = Math.max(0, this.snapW - dt / 0.1); const w = smooth(this.snapW); for (let i = 0; i < NCH; i++) p[i] = p[i]! + (this.snap[i]! - p[i]!) * w; if (this.snapW > 0.5 && Math.abs(p[CH.BP]!) > 3) this.snapW = 0; }
    // míření
    const am = a.mode === 'a' && !a.act ? 1 : 0; ax.aimW = damp(ax.aimW, am && (a.hold === 'pistol' || a.hold === 'rifle') ? 1 : 0, 16, dt); ax.aimP = a.pitch; ax.aimY = 0; if (a.mode !== 'n') { p[CH.SP]! -= a.pitch * 0.5; p[CH.NP]! -= a.pitch * 0.35; if (a.hold === 'pistol' || a.hold === 'rifle') { const y = a.pitch * 0.32; p[CH.RY]! += y * 0.5; } }
    this.rec = Math.max(this.rec * Math.exp(-dt * 11), a.recoil); if (this.rec > 0.005) { const r = this.rec; p[CH.RZ]! -= 0.06 * r; p[CH.RY]! += 0.03 * r; p[CH.RP]! -= 0.32 * r; ax.aimP += 0.16 * r; p[CH.SP]! -= 0.07 * r; p[CH.HZ]! -= 0.02 * r; p[CH.NP]! += 0.05 * r; }
    // pohled
    let ty = 0, tp = 0; if (a.gaze) { const dx = a.gaze[0] - a.x, dy = a.gaze[1] - (a.y + 1.55 * s), dz = a.gaze[2] - a.z; ty = wrap(Math.atan2(dx, dz) - a.yaw); tp = -Math.atan2(dy, Math.hypot(dx, dz)); if (Math.abs(ty) > 2.1) { ty = 0; tp = 0; } } this.hy = damp(this.hy, clamp(ty, -1.25, 1.25), 7, dt); this.hp = damp(this.hp, clamp(tp, -0.7, 0.7), 7, dt); const hk = this.loops.some((l) => /^(sleep|lie|crawl)/.test(l.id)) ? 0 : 1; p[CH.NW]! += this.hy * 0.72 * hk; p[CH.NP]! += this.hp * 0.8 * hk; p[CH.SW]! += this.hy * 0.16 * hk;
    this.eyT -= dt; if (this.eyT < 0) { this.eyT = 0.4 + ((t * 7.3) % 1) * 1.9; this.ey = (((t * 13.7) % 1) - 0.5) * 0.22; this.ep = (((t * 5.9) % 1) - 0.5) * 0.1; } ax.eyeYaw = damp(ax.eyeYaw, clamp(ty - this.hy * 0.72, -0.5, 0.5) + this.ey, 24, dt); ax.eyePitch = damp(ax.eyePitch, clamp(tp - this.hp * 0.8, -0.3, 0.3) + this.ep, 24, dt);
    this.blT -= dt; if (this.blT < 0) { this.bl = 1; this.blT = 1.6 + ((t * 3.1) % 1) * 3.6; } this.bl = Math.max(0, this.bl - dt * 7); const blk = this.bl > 0.5 ? (1 - this.bl) * 2 : this.bl * 2; p[CH.BLINK] = Math.max(p[CH.BLINK]!, blk, a.blind ? 1 : 0, a.tired * 0.25); if (a.talk > 0) { p[CH.JAW] = Math.max(p[CH.JAW]!, a.talk); p[CH.NP]! += Math.sin(t * 5.3) * 0.035 * a.talk; p[CH.NR]! += Math.sin(t * 2.9) * 0.05 * a.talk; } p[CH.BROW]! += a.brow;
    // plášť, vlasy, sukně
    const tc = clamp(vz * 0.17 + Math.max(0, p[CH.BP]!) * 0.6, -0.25, 1.15) + Math.sin(t * 7 + v) * 0.05 * sat(v * 0.4) + a.air * 0.5; this.capeV += (tc - ax.cape) * 60 * dt; this.capeV *= Math.exp(-dt * 9); ax.cape += this.capeV * dt; ax.capeS = damp(ax.capeS, clamp(vx * 0.12, -0.4, 0.4), 6, dt); ax.capeR = damp(ax.capeR, clamp(-this.yr * 0.08, -0.4, 0.4), 6, dt); ax.tail = damp(ax.tail, clamp(vz * 0.12, -0.1, 0.8) + Math.sin(this.ph * 12.56) * 0.12 * sat(v * 0.4), 9, dt); ax.tailS = damp(ax.tailS, clamp(-this.yr * 0.12 + vx * 0.1, -0.7, 0.7), 7, dt);
    ax.grip = a.act && (clip(a.act).free || /^fv_|^hv_/.test(a.act)) ? null : a.act && /^(reload|hit|stagger|throw|use|pickup|bandage|inject|vault|getup|dodge|g_|lever|shove|burn|choke|f_)/.test(a.act) ? null : this.loops.some((l) => l.w > 0.5 && !/^(carry|crushed)$/.test(l.id)) ? null : a.grip; this.sol.solve(p, a.x, a.y, a.z, a.yaw, ax, row); if (a.scale !== 1) this.rescale(a, row); this.first = false;
  }
  private mixClip(id: ClipId, u: number, w: number): void { const c = clip(id); const lw = FULL.test(id) ? 1 : 1 - this.mv * 0.9; if (lw > 0.99) { sample(c, u, this.p, w); return; } const keep: number[] = []; for (let i = LEG0; i <= LEG1; i++) keep.push(this.p[i]!); const f: number[] = []; for (let i = FT0; i <= FT1; i++) f.push(this.p[i]!); sample(c, u, this.p, w); for (let i = LEG0; i <= LEG1; i++) this.p[i] = keep[i - LEG0]! + (this.p[i]! - keep[i - LEG0]!) * lw; for (let i = FT0; i <= FT1; i++) this.p[i] = f[i - FT0]! + (this.p[i]! - f[i - FT0]!) * lw; }
  /** Zvětší celou postavu kolem chodidel (obři, dron). */
  private rescale(a: AnimIn, row: Float32Array): void { const k = a.scale; for (let b = 0; b < 32; b++) { const o = b * 12; for (let r = 0; r < 3; r++) { for (let q = 0; q < 3; q++) row[o + r * 4 + q]! *= k; const org = r === 0 ? a.x : r === 1 ? a.y : a.z; row[o + r * 4 + 3] = org + (row[o + r * 4 + 3]! - org) * k; } const P = this.sol.P[b]!; P[0] = a.x + (P[0]! - a.x) * k; P[1] = a.y + (P[1]! - a.y) * k; P[2] = a.z + (P[2]! - a.z) * k; } }
  /** Poloha kosti ve světě. */
  bone(b: number): number[] { return this.sol.P[b]!; }
  headPos(): number[] { return this.sol.P[B.head]!; }
}
