import { B, BONES } from '../geo/bones';
import type { CharGeo } from '../geo/figure_build';

/** Kanály pózy. Délky v metrech postavy 1,78 m, úhly v radiánech. Ruce jsou v soustavě hrudníku (počátek mezi rameny), nohy vůči zemi. */
export const CH = {
  BX: 0, BY: 1, BZ: 2, BP: 3, BW: 4, BR: 5, // celé tělo: posun, náklon vpřed, otočení, převrácení (kolem pánve)
  HX: 6, HY: 7, HZ: 8, HP: 9, HW: 10, HR: 11, // pánev
  SP: 12, SW: 13, SR: 14, NP: 15, NW: 16, NR: 17, // páteř, hlava
  LX: 18, LY: 19, LZ: 20, LP: 21, LW: 22, LR: 23, LE: 24, // levá ruka a loket
  RX: 25, RY: 26, RZ: 27, RP: 28, RW: 29, RR: 30, RE: 31,
  AX: 32, AY: 33, AZ: 34, AP: 35, AW: 36, AK: 37, // levé chodidlo a koleno
  CX: 38, CY: 39, CZ: 40, CP: 41, CW: 42, CK: 43, // pravé chodidlo
  JAW: 44, BLINK: 45, BROW: 46, SH: 47,
} as const;
export const NCH = 48;
export type Pose = Float32Array;
export type Six = readonly [number, number, number, number, number, number];
/** Zápis pózy po skupinách: B tělo, H pánev, S páteř, N hlava, L/R ruce [x,y,z,předklon,otočení,náklon,loket], F/G levá a pravá noha [x,y,z,špička,vytočení,koleno]. */
export interface Key { B?: readonly number[]; H?: readonly number[]; S?: readonly number[]; N?: readonly number[]; L?: readonly number[]; R?: readonly number[]; F?: readonly number[]; G?: readonly number[]; jaw?: number; blink?: number; brow?: number; sh?: number }
const GRP: [keyof Key, number, number][] = [['B', CH.BX, 6], ['H', CH.HX, 6], ['S', CH.SP, 3], ['N', CH.NP, 3], ['L', CH.LX, 7], ['R', CH.RX, 7], ['F', CH.AX, 6], ['G', CH.CX, 6]];
export function setKey(p: Pose, k: Key): Pose { for (const [g, o, n] of GRP) { const a = k[g] as readonly number[] | undefined; if (a) for (let i = 0; i < Math.min(n, a.length); i++) p[o + i] = a[i]!; } if (k.jaw !== undefined) p[CH.JAW] = k.jaw; if (k.blink !== undefined) p[CH.BLINK] = k.blink; if (k.brow !== undefined) p[CH.BROW] = k.brow; if (k.sh !== undefined) p[CH.SH] = k.sh; return p; }
/** Které kanály klíč určuje. */
export function keyMask(k: Key): number[] { const o: number[] = []; for (const [g, s, n] of GRP) { const a = k[g] as readonly number[] | undefined; if (a) for (let i = 0; i < Math.min(n, a.length); i++) o.push(s + i); } if (k.jaw !== undefined) o.push(CH.JAW); if (k.blink !== undefined) o.push(CH.BLINK); if (k.brow !== undefined) o.push(CH.BROW); if (k.sh !== undefined) o.push(CH.SH); return o; }
/** Klidný postoj. */
export const REST: Pose = setKey(new Float32Array(NCH), { L: [0.235, -0.515, 0.02, 1.5, 0, 0, 0], R: [-0.235, -0.515, 0.02, 1.5, 0, 0, 0], F: [0.11, 0, 0.02, 0, 0.14, 0], G: [-0.11, 0, -0.02, 0, -0.14, 0] });
export const pose = (k: Key, from: Pose = REST): Pose => setKey(Float32Array.from(from), k);
export function mix(out: Pose, a: Pose, b: Pose, t: number): Pose { for (let i = 0; i < NCH; i++) out[i] = a[i]! + (b[i]! - a[i]!) * t; return out; }

export type M = Float64Array; const m3 = (): M => new Float64Array(9);
export function eul(o: M, yaw: number, pitch: number, roll: number): M { const cy = Math.cos(yaw), sy = Math.sin(yaw), cx = Math.cos(pitch), sx = Math.sin(pitch), cz = Math.cos(roll), sz = Math.sin(roll); o[0] = cy * cz + sy * sx * sz; o[1] = -cy * sz + sy * sx * cz; o[2] = sy * cx; o[3] = cx * sz; o[4] = cx * cz; o[5] = -sx; o[6] = -sy * cz + cy * sx * sz; o[7] = sy * sz + cy * sx * cz; o[8] = cy * cx; return o; }
export function mul(o: M, a: M, b: M): M { for (let i = 0; i < 3; i++) { const x = a[i * 3]!, y = a[i * 3 + 1]!, z = a[i * 3 + 2]!; o[i * 3] = x * b[0]! + y * b[3]! + z * b[6]!; o[i * 3 + 1] = x * b[1]! + y * b[4]! + z * b[7]!; o[i * 3 + 2] = x * b[2]! + y * b[5]! + z * b[8]!; } return o; }
const T0 = m3(), T1 = m3(), T2 = m3();
/** Matice, která převede dvojici os (d0,p0) na (d1,p1). Obě dvojice jsou ortonormální. */
export function frame(o: M, d0: number[], p0: number[], d1: number[], p1: number[]): M { const c0 = cr(d0, p0), c1 = cr(d1, p1); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = d1[i]! * d0[j]! + p1[i]! * p0[j]! + c1[i]! * c0[j]!; return o; }
export const cr = (a: number[], b: number[]): number[] => [a[1]! * b[2]! - a[2]! * b[1]!, a[2]! * b[0]! - a[0]! * b[2]!, a[0]! * b[1]! - a[1]! * b[0]!];
/** Srovná dlaň tak, aby hlaveň mířila přesně zadaným směrem. */
function blendAim(m: M, ax: Aux): void { const a = eul(new Float64Array(9), ax.aimY, -ax.aimP, 0), w = ax.aimW; for (let i = 0; i < 9; i++) m[i] = m[i]! + (a[i]! - m[i]!) * w; const z = nz([m[2]!, m[5]!, m[8]!]); const y = orth([m[1]!, m[4]!, m[7]!], z, [0, 1, 0]); const x = cr(y, z); for (let i = 0; i < 3; i++) { m[i * 3] = x[i]!; m[i * 3 + 1] = y[i]!; m[i * 3 + 2] = z[i]!; } }
export const nz = (v: number[]): number[] => { const l = Math.hypot(v[0]!, v[1]!, v[2]!) || 1; return [v[0]! / l, v[1]! / l, v[2]! / l]; };
export const dt = (a: number[], b: number[]): number => a[0]! * b[0]! + a[1]! * b[1]! + a[2]! * b[2]!;
export const orth = (v: number[], d: number[], fb: number[]): number[] => { const k = dt(v, d); let r = [v[0]! - d[0]! * k, v[1]! - d[1]! * k, v[2]! - d[2]! * k]; if (Math.hypot(r[0]!, r[1]!, r[2]!) < 1e-4) { const q = dt(fb, d); r = [fb[0]! - d[0]! * q, fb[1]! - d[1]! * q, fb[2]! - d[2]! * q]; } return nz(r); };
export const ap = (m: M, v: number[]): number[] => [m[0]! * v[0]! + m[1]! * v[1]! + m[2]! * v[2]!, m[3]! * v[0]! + m[4]! * v[1]! + m[5]! * v[2]!, m[6]! * v[0]! + m[7]! * v[1]! + m[8]! * v[2]!];
const rotV = (v: number[], k: number[], a: number): number[] => { const c = Math.cos(a), s = Math.sin(a), d = dt(v, k), x = cr(k, v); return [v[0]! * c + x[0]! * s + k[0]! * d * (1 - c), v[1]! * c + x[1]! * s + k[1]! * d * (1 - c), v[2]! * c + x[2]! * s + k[2]! * d * (1 - c)]; };

/** Zapíše kost do řádku: rotace R, poloha kloubu w, klidový kloub J. */
export function putBone(row: Float32Array, b: number, q: ArrayLike<number>, w: readonly number[], J: Float32Array): void { const jx = J[b * 3]!, jy = J[b * 3 + 1]!, jz = J[b * 3 + 2]!; const o = b * 12; row[o] = q[0]!; row[o + 1] = q[1]!; row[o + 2] = q[2]!; row[o + 3] = w[0]! - (q[0]! * jx + q[1]! * jy + q[2]! * jz); row[o + 4] = q[3]!; row[o + 5] = q[4]!; row[o + 6] = q[5]!; row[o + 7] = w[1]! - (q[3]! * jx + q[4]! * jy + q[5]! * jz); row[o + 8] = q[6]!; row[o + 9] = q[7]!; row[o + 10] = q[8]!; row[o + 11] = w[2]! - (q[6]! * jx + q[7]! * jy + q[8]! * jz); }

/** Doplňkové vstupy: oči, sekundární pohyb pláště a vlasů, přepis cíle levé ruky. */
export interface Aux { eyeYaw: number; eyePitch: number; cape: number; capeS: number; capeR: number; tail: number; tailS: number; /** levá ruka drží zbraň: bod a osy v soustavě pravé ruky */ grip: { x: number; y: number; z: number; pitch: number; yaw: number; roll: number } | null; crush: number; stretch: number; /** cíle rukou v soustavě těla [x,y,z] nebo null */ wl: number[] | null; wr: number[] | null; /** přesné míření: váha, náklon, otočení vůči tělu */ aimW: number; aimP: number; aimY: number }
export const aux = (): Aux => ({ eyeYaw: 0, eyePitch: 0, cape: 0, capeS: 0, capeR: 0, tail: 0, tailS: 0, grip: null, crush: 0, stretch: 1, wl: null, wr: null, aimW: 0, aimP: 0, aimY: 0 });
export interface Solved { /** rotace a polohy kostí v prostoru světa */ R: Float64Array[]; P: number[][] }
/** Řešič: z pózy spočítá matice kostí a zapíše je (3 × 4 čísla na kost) do řádku. */
export class Solver {
  readonly R: Float64Array[] = Array.from({ length: BONES }, m3); readonly P: number[][] = Array.from({ length: BONES }, () => [0, 0, 0]); private root = m3(); private body = m3();
  constructor(readonly g: CharGeo) {}
  private j(b: number): number[] { const J = this.g.joints; return [J[b * 3]!, J[b * 3 + 1]!, J[b * 3 + 2]!]; }
  private child(b: number, p: number): void { const J = this.g.joints; const v = ap(this.R[p]!, [J[b * 3]! - J[p * 3]!, J[b * 3 + 1]! - J[p * 3 + 1]!, J[b * 3 + 2]! - J[p * 3 + 2]!]); const o = this.P[p]!; this.P[b] = [o[0]! + v[0]!, o[1]! + v[1]!, o[2]! + v[2]!]; }
  solve(p: Pose, x: number, y: number, z: number, yaw: number, ax: Aux, row: Float32Array): void {
    const g = this.g, s = g.s, R = this.R, P = this.P, J = g.joints; const e = (b: number, par: number, w: number, pi: number, r: number) => { eul(T0, w, pi, r); mul(R[b]!, R[par]!, T0); };
    eul(R[0]!, p[CH.HW]!, p[CH.HP]!, p[CH.HR]!); P[0] = [J[0]! + p[CH.HX]! * s, J[1]! + p[CH.HY]! * s, J[2]! + p[CH.HZ]! * s];
    this.child(B.spine, 0); e(B.spine, 0, p[CH.SW]! * 0.4, p[CH.SP]! * 0.45, p[CH.SR]! * 0.45); this.child(B.chest, B.spine); e(B.chest, B.spine, p[CH.SW]! * 0.6, p[CH.SP]! * 0.55, p[CH.SR]! * 0.55);
    this.child(B.neck, B.chest); e(B.neck, B.chest, p[CH.NW]! * 0.4, p[CH.NP]! * 0.45, p[CH.NR]! * 0.4); this.child(B.head, B.neck); e(B.head, B.neck, p[CH.NW]! * 0.6, p[CH.NP]! * 0.55, p[CH.NR]! * 0.6);
    this.child(B.jaw, B.head); e(B.jaw, B.head, 0, p[CH.JAW]! * 0.34, 0); for (const b of [B.eyL, B.eyR, B.ldL, B.ldR, B.brL, B.brR, B.x2]) this.child(b, B.head); for (const b of [B.eyL, B.eyR]) e(b, B.head, ax.eyeYaw, ax.eyePitch, 0); for (const b of [B.ldL, B.ldR]) e(b, B.head, 0, Math.max(-0.12, p[CH.BLINK]! * 1.12 + ax.eyePitch * 0.55), 0);
    for (const [b, L] of [[B.brL, 1], [B.brR, -1]] as const) { e(b, B.head, 0, 0, L * p[CH.BROW]! * 0.45); const u = ap(R[B.head]!, [0, -Math.abs(Math.min(0, p[CH.BROW]!)) * 0.004 * s + Math.max(0, p[CH.BROW]!) * 0.005 * s, 0]); const q = P[b]!; P[b] = [q[0]! + u[0]!, q[1]! + u[1]!, q[2]! + u[2]!]; } e(B.x2, B.head, 0, ax.tail, ax.tailS);
    // paže
    const Rc = R[B.chest]!; const Cz = J[B.uaL * 3 + 2]!, Cy = J[B.uaL * 3 + 1]!, cc = this.j(B.chest); const oC = ap(Rc, [-cc[0]!, Cy - cc[1]!, Cz - cc[2]!]); const C = [P[B.chest]![0]! + oC[0]!, P[B.chest]![1]! + oC[1]!, P[B.chest]![2]! + oC[2]!];
    const arm = (L: 1 | -1, o: number, wt: number[] | null, hr: M | null) => {
      const u = L > 0 ? B.uaL : B.uaR; this.child(u, B.chest); const sh = ap(Rc, [0, p[CH.SH]! * 0.05 * s, 0]); const S = P[u]!; S[0]! += sh[0]!; S[1]! += sh[1]!; S[2]! += sh[2]!; let T: number[]; if (wt) T = wt; else { const v = ap(Rc, [p[o]! * s, p[o + 1]! * s, p[o + 2]! * s]); T = [C[0]! + v[0]!, C[1]! + v[1]!, C[2]! + v[2]!]; }
      const [a, b] = L > 0 ? g.armLen : g.armLenR; const D = [T[0]! - S[0]!, T[1]! - S[1]!, T[2]! - S[2]!]; const dl = Math.hypot(D[0]!, D[1]!, D[2]!) || 1e-5; const d = Math.min(Math.max(dl, Math.abs(a - b) + 0.02 * s), (a + b) * 0.998) * ax.stretch; const dir = nz(D); const loc = [L * 0.45, -0.75, -0.62]; let pole = orth(ap(Rc, loc), dir, ap(Rc, [L, 0, -0.3])); if (p[o + 6]) pole = rotV(pole, dir, -L * p[o + 6]!);
      const ca = Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d))), sa = Math.sqrt(1 - ca * ca); const E = [S[0]! + (dir[0]! * ca + pole[0]! * sa) * a, S[1]! + (dir[1]! * ca + pole[1]! * sa) * a, S[2]! + (dir[2]! * ca + pole[2]! * sa) * a]; const H = [S[0]! + dir[0]! * d, S[1]! + dir[1]! * d, S[2]! + dir[2]! * d]; P[u + 1] = E; P[u + 2] = H;
      const ju = this.j(u), je = this.j(u + 1), jh = this.j(u + 2); const d0 = nz([je[0]! - ju[0]!, je[1]! - ju[1]!, je[2]! - ju[2]!]), bp = orth([0, 0, -1], d0, [1, 0, 0]); const d1 = nz([E[0]! - S[0]!, E[1]! - S[1]!, E[2]! - S[2]!]), p1 = orth(pole, d1, ap(Rc, [L, 0, 0])); frame(R[u]!, d0, bp, d1, p1);
      const f0 = nz([jh[0]! - je[0]!, jh[1]! - je[1]!, jh[2]! - je[2]!]), q0 = orth([0, 0, -1], f0, [1, 0, 0]), f1 = nz([H[0]! - E[0]!, H[1]! - E[1]!, H[2]! - E[2]!]); let q1 = orth(pole, f1, d1.map((v) => -v)); eul(T1, p[o + 4]!, p[o + 3]!, p[o + 5]!); if (hr) T2.set(hr); else { mul(T2, Rc, T1); if (L < 0 && ax.aimW > 0.01) blendAim(T2, ax); } const hd = [T2[2]!, T2[5]!, T2[8]!], ht = [T2[1]!, T2[4]!, T2[7]!];
      const tp = orth(ht, f1, q1); const mt = [-q1[0]!, -q1[1]!, -q1[2]!]; const an = Math.atan2(dt(cr(mt, tp), f1), dt(mt, tp)); q1 = rotV(q1, f1, an * 0.55); frame(R[u + 1]!, f0, q0, f1, q1); const A = 40 * (Math.PI / 180); const h0 = [L * Math.sin(A), -Math.cos(A), 0]; frame(R[u + 2]!, h0, [0, 0, 1], hd, ht);
    };
    arm(-1, CH.RX, ax.wr, null);
    if (ax.grip) { const G = ax.grip; const H = P[B.haR]!; const HR = this.handFrame(-1); const v = ap(HR, [G.x * s, G.y * s, G.z * s]); eul(T1, G.yaw, G.pitch, G.roll); const q = m3(); mul(q, HR, T1); arm(1, CH.LX, [H[0]! + v[0]!, H[1]! + v[1]!, H[2]! + v[2]!], q); } else arm(1, CH.LX, ax.wl, null);
    // nohy
    for (const [L, o, th] of [[1, CH.AX, B.thL], [-1, CH.CX, B.thR]] as const) {
      this.child(th, 0); const S = P[th]!; const jt = this.j(th), jk = this.j(th + 1), ja = this.j(th + 2); const T = [p[o]! * s, p[o + 1]! * s + ja[1]!, p[o + 2]! * s + ja[2]! * 0.5]; const fy = p[o + 4]!; eul(R[th + 2]!, fy, p[o + 3]!, 0); if (p[o + 3]! > 0) { const lift = Math.sin(p[o + 3]!) * 0.13 * s; T[1]! += lift; T[2]! += (1 - Math.cos(p[o + 3]!)) * 0.1 * s; } else if (p[o + 3]! < 0) T[1]! += Math.sin(-p[o + 3]!) * 0.045 * s; const [a, b] = g.legLen; const D = [T[0]! - S[0]!, T[1]! - S[1]!, T[2]! - S[2]!]; const dl = Math.hypot(D[0]!, D[1]!, D[2]!) || 1e-5; const d = Math.min(Math.max(dl, 0.12 * s), (a + b) * 0.9985); const dir = nz(D); const ky = fy * 0.6 + p[CH.HW]! * 0.4 + p[o + 5]! * L; const fw = [Math.sin(ky), 0.12, Math.cos(ky)]; const up = [R[0]![1]!, R[0]![4]!, R[0]![7]!]; const pole = orth(fw, dir, up);
      const ca = Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d))), sa = Math.sqrt(1 - ca * ca); const K = [S[0]! + (dir[0]! * ca + pole[0]! * sa) * a, S[1]! + (dir[1]! * ca + pole[1]! * sa) * a, S[2]! + (dir[2]! * ca + pole[2]! * sa) * a]; P[th + 1] = K; const F = [S[0]! + dir[0]! * d, S[1]! + dir[1]! * d, S[2]! + dir[2]! * d]; P[th + 2] = F;
      const d0 = nz([jk[0]! - jt[0]!, jk[1]! - jt[1]!, jk[2]! - jt[2]!]), d1 = nz([K[0]! - S[0]!, K[1]! - S[1]!, K[2]! - S[2]!]); frame(R[th]!, d0, orth([0, 0, 1], d0, [1, 0, 0]), d1, orth(pole, d1, up)); const f0 = nz([ja[0]! - jk[0]!, ja[1]! - jk[1]!, ja[2]! - jk[2]!]), f1 = nz([F[0]! - K[0]!, F[1]! - K[1]!, F[2]! - K[2]!]); frame(R[th + 1]!, f0, orth([0, 0, 1], f0, [1, 0, 0]), f1, orth(pole, f1, d1));
      const h = R[0]!; const t = [h[0]! * d1[0]! + h[3]! * d1[1]! + h[6]! * d1[2]!, h[1]! * d1[0]! + h[4]! * d1[1]! + h[7]! * d1[2]!, h[2]! * d1[0]! + h[5]! * d1[1]! + h[8]! * d1[2]!]; const fl = Math.atan2(t[2]!, -t[1]!); const ab = Math.atan2(t[0]! * L, -t[1]!); const tf = L > 0 ? B.tfL : B.tfR, tl = L > 0 ? B.tlL : B.tlR; this.child(tf, 0); this.child(tl, 0); e(tf, 0, 0, -Math.max(fl * 0.95, -0.12) - ax.cape * 0.15, L * Math.max(0, ab) * 0.7); e(tl, 0, 0, -Math.min(fl * 0.8, 0.1) + ax.cape * 0.7, L * Math.max(0, ab) * 0.5 + ax.capeS * 0.4);
    }
    this.child(B.c1, B.chest); e(B.c1, B.chest, ax.capeS * 0.3, 0.03 + ax.cape * 0.75 - p[CH.SP]! * 0.5, ax.capeR); this.child(B.c2, B.c1); e(B.c2, B.c1, 0, ax.cape * 0.55, ax.capeR * 0.7); this.child(B.x1, B.chest); R[B.x1]!.set(R[B.chest]!);
    // celé tělo a umístění ve světě
    eul(this.root, yaw, 0, 0); eul(T0, p[CH.BW]!, p[CH.BP]!, p[CH.BR]!); mul(this.body, this.root, T0); const py = J[1]!; const off = ap(this.root, [p[CH.BX]! * s, p[CH.BY]! * s, p[CH.BZ]! * s]); const q = m3(); const cy = 1 - ax.crush; const kx = 1 + ax.crush * 0.7;
    for (let b = 0; b < BONES; b++) {
      const v = ap(this.body, [P[b]![0]!, P[b]![1]! - py, P[b]![2]!]); const w = [x + off[0]! + v[0]! * kx, y + off[1]! + (py + v[1]!) * cy, z + off[2]! + v[2]! * kx]; mul(q, this.body, R[b]!); if (ax.crush > 0) { for (let i = 0; i < 3; i++) { q[i] = q[i]! * kx; q[3 + i] = q[3 + i]! * cy; q[6 + i] = q[6 + i]! * kx; } } R[b]!.set(q); P[b] = w; putBone(row, b, q, w, J);
    }
  }
  /** Osy dlaně: sloupce = (do strany, palec, prsty). Zbraň hlavní míří po prstech, tyč po palci. */
  handFrame(L: 1 | -1): Float64Array { const A = 40 * (Math.PI / 180); const o = m3(); const r = this.R[L > 0 ? B.haL : B.haR]!; const d = ap(r, [L * Math.sin(A), -Math.cos(A), 0]), t = ap(r, [0, 0, 1]), x = cr(t, d); for (let i = 0; i < 3; i++) { o[i * 3] = x[i]!; o[i * 3 + 1] = t[i]!; o[i * 3 + 2] = d[i]!; } return o; }
}
