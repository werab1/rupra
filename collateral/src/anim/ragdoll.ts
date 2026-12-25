import { B, BONES } from '../geo/bones';
import type { CharGeo } from '../geo/figure_build';
import { ap, cr, dt, mul, nz, orth, putBone, type M, type Solver } from './pose';

/** Prostředí pro hadrové tělo: výška země a vytlačení ze stěn. */
export interface RagWorld { ground(x: number, z: number, y: number): number; push(x: number, z: number, y: number, r: number): [number, number] }
const N = 15; const PEL = 0, CHE = 1, HEA = 2, SL = 3, EL = 4, HL = 5, SR = 6, ER = 7, HR = 8, PL = 9, KL = 10, FL = 11, PR = 12, KR = 13, FR = 14;
const BONE_AT = [B.hips, B.neck, B.head, B.uaL, B.faL, B.haL, B.uaR, B.faR, B.haR, B.thL, B.shL, B.ftL, B.thR, B.shR, B.ftR] as const;
const RAD = [0.12, 0.1, 0.1, 0.085, 0.05, 0.045, 0.085, 0.05, 0.045, 0.1, 0.065, 0.06, 0.1, 0.065, 0.06];
/** Pevné vzdálenosti a měkké minimální vzdálenosti (skládání kloubů). */
const LINKS: [number, number][] = [[PEL, CHE], [SL, SR], [PL, PR], [SL, PL], [SR, PR], [SL, PR], [SR, PL], [CHE, SL], [CHE, SR], [PEL, PL], [PEL, PR], [CHE, HEA], [SL, EL], [EL, HL], [SR, ER], [ER, HR], [PL, KL], [KL, FL], [PR, KR], [KR, FR]];
const MINS: [number, number, number][] = [[PL, FL, 0.42], [PR, FR, 0.42], [SL, HL, 0.34], [SR, HR, 0.34], [HEA, SL, 0.8], [HEA, SR, 0.8], [HEA, PEL, 0.93], [KL, SL, 0.42], [KR, SR, 0.42], [KL, KR, 0.5], [FL, FR, 0.5]];
/** Body, které patří části těla (0 trup .. 5 pravá noha). */
const PARTS: number[][] = [[...Array(N).keys()], [CHE, HEA], [SL, EL, HL], [SR, ER, HR], [PL, KL, FL], [PR, KR, FR]];
const LIMBS: [number, number, number][] = [[B.uaL, SL, EL], [B.faL, EL, HL], [B.uaR, SR, ER], [B.faR, ER, HR], [B.thL, PL, KL], [B.shL, KL, FL], [B.thR, PR, KR], [B.shR, KR, FR]];
const rotBetween = (o: M, a: number[], b: number[]): M => { const v = cr(a, b), c = dt(a, b); if (c < -0.9999) { o.set([-1, 0, 0, 0, 1, 0, 0, 0, -1]); return o; } const k = 1 / (1 + c); const [x, y, z] = v as [number, number, number]; o[0] = c + x * x * k; o[1] = x * y * k - z; o[2] = x * z * k + y; o[3] = x * y * k + z; o[4] = c + y * y * k; o[5] = y * z * k - x; o[6] = x * z * k - y; o[7] = y * z * k + x; o[8] = c + z * z * k; return o; };

/** Hadrové tělo na částicích (Verlet). Jen vzhled: simulace zná jen místo dopadu. */
export class Ragdoll {
  readonly p = new Float64Array(N * 3); private q = new Float64Array(N * 3); private len: number[]; private min: number[]; private R: M[]; private dir: number[][] = []; private rel = new Map<number, M>(); private fp0: M; private fc0: M; private R0: M[]; asleep = false; age = 0; private still = 0; /** bod držený rukou nebo hákem */ pin: { i: number; x: number; y: number; z: number }[] = []; grav = 1; private on: boolean[]; readonly part: number; /** body, které v tomto kroku narazily (pro otisky krve) */ hits: { i: number; v: number }[] = [];
  constructor(sol: Solver, private g: CharGeo, vx: number, vy: number, vz: number, dtm: number, o: { part?: number; spin?: [number, number, number]; hit?: { i: number; x: number; y: number; z: number } } = {}) {
    this.part = o.part ?? 0; const act = PARTS[this.part]!; this.on = Array.from({ length: N }, (_, i) => act.includes(i)); const cx = sol.P[BONE_AT[act[0]!]!]!;
    for (let i = 0; i < N; i++) { const w = sol.P[BONE_AT[i]!]!; let e = [0, 0, 0]; if (i === HEA) e = ap(sol.R[B.head]!, [0, 0.13 * g.s, 0.01]); for (let k = 0; k < 3; k++) this.p[i * 3 + k] = w[k]! + e[k]!; const s = o.spin; const r = [this.p[i * 3]! - cx[0]!, this.p[i * 3 + 1]! - cx[1]!, this.p[i * 3 + 2]! - cx[2]!]; const sv = s ? cr(s, r) : [0, 0, 0]; this.q[i * 3] = this.p[i * 3]! - (vx + sv[0]!) * dtm; this.q[i * 3 + 1] = this.p[i * 3 + 1]! - (vy + sv[1]!) * dtm; this.q[i * 3 + 2] = this.p[i * 3 + 2]! - (vz + sv[2]!) * dtm; }
    if (o.hit) { const h = o.hit; this.q[h.i * 3]! -= h.x * dtm; this.q[h.i * 3 + 1]! -= h.y * dtm; this.q[h.i * 3 + 2]! -= h.z * dtm; }
    this.len = LINKS.map(([a, b]) => this.d(a, b)); const F = (a: number, b: number, c: number) => this.d(a, b) + this.d(b, c); const L: Record<string, number> = { leg: F(PL, KL, FL), arm: F(SL, EL, HL), nk: this.d(CHE, HEA), tor: this.d(PEL, CHE) + this.d(CHE, HEA), hip: this.d(PL, PR) }; this.min = MINS.map(([a, b, k]) => k * (b === FL && a === PL ? L.leg! : b === FR && a === PR ? L.leg! : b === HL || b === HR ? L.arm! : a === HEA && b === PEL ? L.tor! : a === HEA ? L.nk! : b === KR || b === FR ? L.hip! : 0.6 * L.tor!));
    this.R = sol.R.map((r) => Float64Array.from(r)); this.R0 = sol.R.map((r) => Float64Array.from(r)); for (const [b, i, j] of LIMBS) { void b; this.dir.push(this.v(i, j)); } this.fp0 = this.frame(PL, PR); this.fc0 = this.frame(SL, SR);
    for (const [c, par] of [[B.haL, B.faL], [B.haR, B.faR], [B.ftL, B.shL], [B.ftR, B.shR]] as const) this.rel.set(c, mul(new Float64Array(9), tr(this.R0[par]!), this.R0[c]!));
  }
  private d(a: number, b: number): number { const p = this.p; return Math.hypot(p[a * 3]! - p[b * 3]!, p[a * 3 + 1]! - p[b * 3 + 1]!, p[a * 3 + 2]! - p[b * 3 + 2]!); }
  private v(a: number, b: number): number[] { const p = this.p; return nz([p[b * 3]! - p[a * 3]!, p[b * 3 + 1]! - p[a * 3 + 1]!, p[b * 3 + 2]! - p[a * 3 + 2]!]); }
  private frame(l: number, r: number): M { const y = this.v(PEL, CHE), x = orth(this.v(r, l), y, [1, 0, 0]), z = cr(x, y); return new Float64Array([x[0]!, y[0]!, z[0]!, x[1]!, y[1]!, z[1]!, x[2]!, y[2]!, z[2]!]); }
  /** Přidá rychlost bodům do poloměru od místa. */
  impulse(x: number, y: number, z: number, r: number, vx: number, vy: number, vz: number, dtm: number): void { this.asleep = false; this.still = 0; for (let i = 0; i < N; i++) { const k = 1 - Math.hypot(this.p[i * 3]! - x, this.p[i * 3 + 1]! - y, this.p[i * 3 + 2]! - z) / r; if (k <= 0) continue; this.q[i * 3]! -= vx * k * dtm; this.q[i * 3 + 1]! -= vy * k * dtm; this.q[i * 3 + 2]! -= vz * k * dtm; } }
  step(w: RagWorld, dtm: number): void {
    if (this.asleep) return; this.age += dtm; this.hits.length = 0; const { p, q, on, g } = this; let mv = 0; const s = g.s; const G = -9.8 * this.grav * dtm * dtm;
    for (let i = 0; i < N; i++) { if (!on[i]) continue; for (let k = 0; k < 3; k++) { const j = i * 3 + k; const v = Math.max(-0.4, Math.min(0.4, (p[j]! - q[j]!) * 0.992)); q[j] = p[j]!; p[j] = p[j]! + v + (k === 1 ? G : 0); mv = Math.max(mv, Math.abs(v)); } }
    for (let it = 0; it < 9; it++) {
      LINKS.forEach(([a, b], n) => { if (on[a] && on[b]) this.solve(a, b, this.len[n]!, 1, 0); }); MINS.forEach(([a, b], n) => { if (on[a] && on[b]) this.solve(a, b, this.min[n]!, 0.6, 1); });
      if (this.part === 0) for (const [h, k, f] of [[PL, KL, FL], [PR, KR, FR]] as const) { const y = this.v(PEL, CHE), x = orth(this.v(PR, PL), y, [1, 0, 0]), z = cr(x, y); const m = [(p[h * 3]! + p[f * 3]!) / 2, (p[h * 3 + 1]! + p[f * 3 + 1]!) / 2, (p[h * 3 + 2]! + p[f * 3 + 2]!) / 2]; const e = [p[k * 3]! - m[0]!, p[k * 3 + 1]! - m[1]!, p[k * 3 + 2]! - m[2]!]; const c = dt(e, z); if (c < 0.005) for (let q2 = 0; q2 < 3; q2++) p[k * 3 + q2]! += z[q2]! * (0.005 - c) * 0.4; }
      for (const c of this.pin) { p[c.i * 3] = c.x; p[c.i * 3 + 1] = c.y; p[c.i * 3 + 2] = c.z; }
      for (let i = 0; i < N; i++) { if (!on[i]) continue; const r = RAD[i]! * s; const gy = w.ground(p[i * 3]!, p[i * 3 + 2]!, p[i * 3 + 1]!); if (p[i * 3 + 1]! < gy + r) { if (it === 0) { const vy = q[i * 3 + 1]! - p[i * 3 + 1]!; if (vy > 0.02) this.hits.push({ i, v: vy / dtm }); } p[i * 3 + 1] = gy + r; const fr = 0.35; q[i * 3] = q[i * 3]! + (p[i * 3]! - q[i * 3]!) * fr; q[i * 3 + 2] = q[i * 3 + 2]! + (p[i * 3 + 2]! - q[i * 3 + 2]!) * fr; if (q[i * 3 + 1]! > p[i * 3 + 1]!) q[i * 3 + 1] = p[i * 3 + 1]! + 0; } }
    }
    for (let i = 0; i < N; i++) if (on[i]) { const [nx, nzz] = w.push(p[i * 3]!, p[i * 3 + 2]!, p[i * 3 + 1]!, RAD[i]! * s); if (nx !== p[i * 3] || nzz !== p[i * 3 + 2]) { p[i * 3] = nx; p[i * 3 + 2] = nzz; } }
    if (mv < 0.0022) { if (++this.still > 40 && this.grav > 0) this.asleep = true; } else this.still = 0; if (this.age > 14 && this.grav > 0) this.asleep = true;
  }
  private solve(a: number, b: number, L: number, k: number, onlyMin: number): void { const p = this.p; const dx = p[b * 3]! - p[a * 3]!, dy = p[b * 3 + 1]! - p[a * 3 + 1]!, dz = p[b * 3 + 2]! - p[a * 3 + 2]!; const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6; if (onlyMin && d >= L) return; const f = ((d - L) / d) * 0.5 * k; p[a * 3]! += dx * f; p[a * 3 + 1]! += dy * f; p[a * 3 + 2]! += dz * f; p[b * 3]! -= dx * f; p[b * 3 + 1]! -= dy * f; p[b * 3 + 2]! -= dz * f; }
  /** Zapíše kosti do řádku postavy. */
  write(row: Float32Array, out?: Solver): void {
    const { R, R0, p, g } = this, J = g.joints; const T = new Float64Array(9), D = new Float64Array(9); const at = (i: number) => [p[i * 3]!, p[i * 3 + 1]!, p[i * 3 + 2]!]; const P: number[][] = Array.from({ length: BONES }, () => [0, 0, 0]);
    LIMBS.forEach(([b, i, j], n) => { const d = this.v(i, j); rotBetween(T, this.dir[n]!, d); this.dir[n] = d; R[b]!.set(mul(D, T, R[b]!)); P[b] = at(i); });
    const jd = (c: number, par: number) => ap(R[par]!, [J[c * 3]! - J[par * 3]!, J[c * 3 + 1]! - J[par * 3 + 1]!, J[c * 3 + 2]! - J[par * 3 + 2]!]); const from = (c: number, par: number) => { const v = jd(c, par), o = P[par]!; P[c] = [o[0]! + v[0]!, o[1]! + v[1]!, o[2]! + v[2]!]; };
    for (const [c, par] of [[B.haL, B.faL], [B.haR, B.faR], [B.ftL, B.shL], [B.ftR, B.shR]] as const) { mul(R[c]!, R[par]!, this.rel.get(c)!); from(c, par); }
    if (this.part <= 1) {
      const fp = this.frame(PL, PR), fc = this.frame(SL, SR); const dp = mul(new Float64Array(9), fp, tr(this.fp0)), dc = mul(new Float64Array(9), fc, tr(this.fc0)); for (const b of [B.hips, B.tfL, B.tfR, B.tlL, B.tlR]) mul(R[b]!, dp, R0[b]!); for (const b of [B.chest, B.spine, B.c1, B.c2, B.x1]) mul(R[b]!, dc, R0[b]!); P[B.hips] = at(PEL); from(B.spine, B.hips); for (const b of [B.tfL, B.tfR, B.tlL, B.tlR]) from(b, B.hips);
      P[B.neck] = at(CHE); const v = jd(B.neck, B.chest); P[B.chest] = [P[B.neck]![0]! - v[0]!, P[B.neck]![1]! - v[1]!, P[B.neck]![2]! - v[2]!]; from(B.c1, B.chest); from(B.c2, B.c1); from(B.x1, B.chest);
      const up = this.v(CHE, HEA); const h0 = mul(new Float64Array(9), dc, R0[B.head]!); const cu = [h0[1]!, h0[4]!, h0[7]!]; rotBetween(T, cu, up); mul(R[B.head]!, T, h0); mul(R[B.neck]!, T, mul(new Float64Array(9), dc, R0[B.neck]!)); from(B.head, B.neck); for (const b of [B.jaw, B.eyL, B.eyR, B.ldL, B.ldR, B.brL, B.brR, B.x2]) { const rel = mul(new Float64Array(9), tr(R0[B.head]!), R0[b]!); mul(R[b]!, R[B.head]!, rel); from(b, B.head); }
    }
    for (let b = 0; b < BONES; b++) { putBone(row, b, R[b]!, P[b]!, J); if (out) { out.R[b]!.set(R[b]!); out.P[b] = P[b]!; } }
  }
  center(): [number, number, number] { const i = PARTS[this.part]![0]!; return [this.p[i * 3]!, this.p[i * 3 + 1]!, this.p[i * 3 + 2]!]; }
}
const tr = (m: ArrayLike<number>): M => new Float64Array([m[0]!, m[3]!, m[6]!, m[1]!, m[4]!, m[7]!, m[2]!, m[5]!, m[8]!]);
export const RAG = { PEL, CHE, HEA, SL, EL, HL, SR, ER, HR, PL, KL, FL, PR, KR, FR } as const;
