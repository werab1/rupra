import { AUTO, B } from './bones';
import type { Geo } from './builder';
import type { P3, Prim } from './sdf';
import { S, st, sty, tint, type Style, type StyleRef } from './styles';

export interface BodyP {
  /** výška v metrech */ h: number; /** ramena, hrudník, hloubka hrudi, pas, břicho dopředu, boky, poprsí */ sh: number; ch: number; cd: number; wa: number; be: number; hi: number; bu: number;
  /** tloušťka paží, nohou, krku, velikost hlavy a rukou */ arm: number; leg: number; nk: number; hd: number; ha: number;
  /** nesouměrnost */ armLk: number; armRk: number; armLl: number; armRl: number; /** délka nohou vůči tělu */ ll: number; /** svaly 0..1 */ mu: number;
}
export interface FaceP { jaw: number; chin: number; nose: number; noseW: number; hook: number; brow: number; cheek: number; lips: number; eye: number; space: number; ear: number; long: number; fat: number; age: number; iris: number; lip?: number; brows?: number; browC?: number; lid?: number; eyeW?: number; glowEyes?: number; /** klidová poloha horního víčka (menší = unavenější) */ lidR?: number }
export const BODY: BodyP = { h: 1.78, sh: 0.19, ch: 0.152, cd: 0.112, wa: 0.128, be: 0, hi: 0.142, bu: 0, arm: 1, leg: 1, nk: 1, hd: 1, ha: 1, armLk: 1, armRk: 1, armLl: 1, armRl: 1, ll: 1, mu: 0.3 };
export const FEM: Partial<BodyP> = { h: 1.67, sh: 0.166, ch: 0.134, cd: 0.1, wa: 0.108, hi: 0.15, bu: 0.55, arm: 0.84, leg: 0.95, nk: 0.8, hd: 0.97, ha: 0.88, mu: 0.05 };
export const FACE: FaceP = { jaw: 1, chin: 1, nose: 1, noseW: 1, hook: 0, brow: 1, cheek: 0.5, lips: 0.5, eye: 1, space: 1, ear: 1, long: 1, fat: 0, age: 0.2, iris: 0x5a4632 };

export interface Hard { bone: number; f: (g: Geo) => void }
export type Chunk = 'body' | 'head' | 'hand' | 'outer';
interface Opt { k?: number; op?: Prim['op']; wr?: P3 | null; rot?: P3; round?: number; z?: number }
const Z: P3 = [0, 0, 0];

/** Postava: kostra v klidové póze (paže šikmo dolů) a seznam tvarů, ze kterých se vymodeluje. */
export class Figure {
  readonly p: BodyP; readonly f: FaceP; readonly s: number; skin: Style; readonly J: number[][] = [];
  prims: Record<Chunk, Prim[]> = { body: [], head: [], hand: [], outer: [] }; hards: Hard[] = [];
  /** styl oblečení po oblastech */ top: Style; topInf = 0.004; topWr: P3 | null = null; sleeve = 0; bottom: Style; botInf = 0.004; botWr: P3 | null = null; botLen = 0; shoe: Style; shoeKind: 'bare' | 'shoe' | 'boot' | 'heel' | 'sneaker' | 'slipper' = 'bare'; sole: Style = S.rubber; bootH = 0.2; flare = 0; gloveL: Style | null = null; gloveR: Style | null = null;
  /** chování a doplňky pro animaci */ hasTail = false; hasCape = false; stance = 'normal'; grime = 0; noHead = false; noLegs = false; /** kam až sahá mezera mezi nohama (sukně ji zakryje) */ split = 0.815;
  readonly A = 40 * (Math.PI / 180);
  constructor(p: Partial<BodyP> = {}, f: Partial<FaceP> = {}, skin = 0xc69a7a) {
    this.p = { ...BODY, ...p }; this.f = { ...FACE, ...f }; this.s = this.p.h / 1.78; this.skin = tint(S.skin, skin); this.top = this.bottom = this.shoe = this.skin; this.joints();
  }
  private joints(): void {
    const s = this.s, p = this.p, J = this.J; const dl = (p.ll - 1) * 0.5; const Y = (y: number) => (y <= 0.955 ? y * (1 + dl) : y + 0.955 * dl) * s; const sx = Math.sin(this.A), cx = Math.cos(this.A);
    J[B.hips] = [0, Y(0.955), 0]; J[B.spine] = [0, Y(1.08), -0.01 * s]; J[B.chest] = [0, Y(1.235), -0.015 * s]; J[B.neck] = [0, Y(1.475), -0.02 * s]; J[B.head] = [0, Y(1.562), 0]; J[B.jaw] = [0, Y(1.592), 0.012 * s];
    for (const [L, ua, k, l] of [[1, B.uaL, p.armLk, p.armLl], [-1, B.uaR, p.armRk, p.armRl]] as const) {
      const sh = [L * p.sh * s, Y(1.425), -0.015 * s]; const u = 0.285 * s * l, f = 0.25 * s * l; void k; J[ua] = sh; J[ua + 1] = [sh[0]! + L * sx * u, sh[1]! - cx * u, sh[2]!]; J[ua + 2] = [sh[0]! + L * sx * (u + f), sh[1]! - cx * (u + f), sh[2]! + 0.012 * s];
    }
    for (const [L, th] of [[1, B.thL], [-1, B.thR]] as const) { J[th] = [L * 0.086 * s * (p.hi / 0.142), Y(0.915), 0]; J[th + 1] = [L * 0.098 * s, Y(0.5), 0.012 * s]; J[th + 2] = [L * 0.106 * s, 0.09 * s, -0.018 * s]; }
    const hc = this.hc; const e = p.hd * s; for (const [i, L] of [[0, 1], [1, -1]] as const) { const E = [hc[0]! + L * 0.0315 * this.f.space * e, hc[1]! - 0.002 * e, hc[2]! + 0.0735 * e]; J[B.eyL + i] = E; J[B.ldL + i] = E; J[B.brL + i] = [E[0]!, E[1]! + 0.02 * e, E[2]! + 0.012 * e]; }
    J[B.tlL] = [0.07 * s, Y(0.94), -0.08 * s]; J[B.tlR] = [-0.07 * s, Y(0.94), -0.08 * s]; J[B.tfL] = [0.08 * s, Y(0.94), 0.08 * s]; J[B.tfR] = [-0.08 * s, Y(0.94), 0.08 * s]; J[B.c1] = [0, Y(1.44), -0.09 * s]; J[B.c2] = [0, Y(0.95), -0.14 * s]; J[B.x1] = [0, Y(1.3), -0.12 * s]; J[B.x2] = [0, this.hc[1]! + 0.09 * e, 0];
  }
  /** střed hlavy */
  get hc(): number[] { const j = this.J[B.head]!; return [0, j[1]! + 0.098 * this.s * (0.6 + 0.4 * this.p.hd), 0.012 * this.s]; }
  y(b: number): number { return this.J[b]![1]!; }
  add(ch: Chunk, sh: Prim['sh'], a: P3, b: P3, r: P3, s: StyleRef, bone: number, o: Opt = {}): this { this.prims[ch].push({ op: o.op ?? 'add', sh, a, b, r, rot: o.rot ?? Z, k: o.k ?? 0.02, bone, st: sty(s), wr: o.wr ?? null, round: o.round ?? 0, pri: ch === 'outer' ? 0.02 : 0 }); return this; }
  cap(ch: Chunk, a: P3, b: P3, r0: number, r1: number, s: StyleRef, bone: number, o: Opt = {}): this { return this.add(ch, 'cap', a, b, [r0, r1, o.z ?? 1], s, bone, o); }
  ell(ch: Chunk, a: P3, r: P3, s: StyleRef, bone: number, o: Opt = {}): this { return this.add(ch, 'ell', a, a, r, s, bone, o); }
  box(ch: Chunk, a: P3, r: P3, s: StyleRef, bone: number, o: Opt = {}): this { return this.add(ch, 'box', a, a, r, s, bone, { round: 0.008, ...o }); }
  /** Zrcadlově pro levou (+1) a pravou (-1) stranu. */
  pair(f: (L: 1 | -1) => void): this { f(1); f(-1); return this; }
  hard(bone: number, f: (g: Geo) => void): this { this.hards.push({ bone, f }); return this; }
  /** Bod v soustavě hlavy (metry při velikosti 1). */
  H(x: number, y: number, z: number): P3 { const e = this.p.hd * this.s, c = this.hc; return [c[0]! + x * e, c[1]! + y * this.f.long * e, c[2]! + z * e]; }
  get e(): number { return this.p.hd * this.s; }
  /** Bod na trupu: x v poměru k šířce hrudi, y absolutně ve výšce postavy 1,78 m. */
  T(x: number, y: number, z: number): P3 { const s = this.s; const j = this.J[B.hips]![1]! / s; return [x * s, (y - 0.955 + j) * s, z * s]; }
  /** Bod podél paže: t 0 rameno, 1 loket, 2 zápěstí; n směrem k tělu, z dopředu. */
  arm(L: 1 | -1, t: number, n = 0, z = 0): P3 { const b = L > 0 ? B.uaL : B.uaR; const i = t < 1 ? 0 : 1, u = t - i; const a = this.J[b + i]!, c = this.J[b + i + 1]!; const s = this.s; return [a[0]! + (c[0]! - a[0]!) * u - L * Math.cos(this.A) * n * s, a[1]! + (c[1]! - a[1]!) * u - Math.sin(this.A) * n * s, a[2]! + (c[2]! - a[2]!) * u + z * s]; }
  leg(L: 1 | -1, t: number, x = 0, z = 0): P3 { const b = L > 0 ? B.thL : B.thR; const i = t < 1 ? 0 : 1, u = t - i; const a = this.J[b + i]!, c = this.J[b + i + 1]!; const s = this.s; return [a[0]! + (c[0]! - a[0]!) * u + L * x * s, a[1]! + (c[1]! - a[1]!) * u, a[2]! + (c[2]! - a[2]!) * u + z * s]; }

  /** Tělo podle parametrů a oblečení. Volá se až po nastavení šatů. */
  body(): this {
    const p = this.p, s = this.s, T = this.top, Q = this.bottom, ti = this.topInf, qi = this.botInf, tw = this.topWr, qw = this.botWr; const to = AUTO.torso; const m = p.mu;
    const t = (x: number, y: number, z: number) => this.T(x, y, z), r = (a: number, b: number, c: number, i: number): P3 => [(a + i) * s, (b + i) * s, (c + i) * s];
    if (!this.noLegs) this.ell('body', t(0, 0.945, 0), r(p.hi, 0.1, 0.105 + p.be * 0.15, qi), Q, to, { k: 0.03, wr: qw });
    this.pair((L) => { if (this.noLegs) return; this.ell('body', t(L * 0.07 * (p.hi / 0.142), 0.905, -0.045 - (p.hi - 0.142) * 0.3), r(0.086 + (p.hi - 0.142) * 0.4, 0.09, 0.08, qi), Q, to, { k: 0.05, wr: qw }); });
    this.ell('body', t(0, 1.08, 0.004 + p.be * 0.45), r(p.wa + p.be * 0.25, 0.135 + p.be * 0.25, 0.092 + p.be * 0.75, ti), T, to, { k: 0.06, wr: tw });
    this.ell('body', t(0, 1.265, -0.008), r(p.ch, 0.18, p.cd, ti), T, to, { k: 0.06, wr: tw }); this.ell('body', t(0, 1.355, 0), r(p.ch * 1.04, 0.09, p.cd * 0.92, ti), T, to, { k: 0.05, wr: tw });
    this.cap('body', t(-p.sh * 0.7, 1.418, -0.018), t(p.sh * 0.7, 1.418, -0.018), (0.056 + ti + m * 0.012) * s, (0.056 + ti + m * 0.012) * s, T, to, { k: 0.05, wr: tw });
    this.pair((L) => {
      this.cap('body', t(L * 0.04, 1.475, -0.028), t(L * p.sh * 0.62, 1.432, -0.022), (0.036 + ti + m * 0.01) * s, (0.03 + ti + m * 0.012) * s, T, to, { k: 0.04 });
      if (p.bu > 0.02) this.ell('body', t(L * 0.066, 1.3, 0.058 + p.bu * 0.028), r(0.06 + p.bu * 0.012, 0.058 + p.bu * 0.012, 0.034 + p.bu * 0.036, ti), T, to, { k: 0.035 }); else this.ell('body', t(L * 0.072, 1.325, 0.062 + m * 0.012), r(0.074, 0.052, 0.03 + m * 0.022, ti), T, to, { k: 0.045 });
      const ua = L > 0 ? B.uaL : B.uaR, k = p.arm * (L > 0 ? p.armLk : p.armRk); const U = this.sleeve >= 0.4 ? T : this.skin, F = this.sleeve >= 0.9 ? T : this.skin, ui = this.sleeve >= 0.4 ? ti : 0, fi = this.sleeve >= 0.9 ? ti : 0, uw = this.sleeve >= 0.4 ? tw : null, fw = this.sleeve >= 0.9 ? tw : null; const D = this.top === this.skin || this.sleeve > 0 ? U : this.skin;
      this.ell('body', this.arm(L, 0.1), r((0.058 + m * 0.014) * k, (0.062 + m * 0.014) * k, (0.06 + m * 0.014) * k, ui), D, ua, { k: 0.05, wr: uw }); this.cap('body', this.arm(L, 0.1), this.arm(L, 1), (0.048 * k + ui) * s, (0.04 * k + ui) * s, U, ua, { k: 0.03, wr: uw });
      if (m > 0.1) { this.ell('body', this.arm(L, 0.5, 0, 0.016 * k), r(0.042 * k + m * 0.01, 0.07, 0.04 * k + m * 0.014, ui), U, ua, { k: 0.04 }); this.ell('body', this.arm(L, 0.45, 0, -0.018 * k), r(0.04 * k, 0.07, 0.036 * k + m * 0.012, ui), U, ua, { k: 0.04 }); }
      this.cap('body', this.arm(L, 1), this.arm(L, 1.97), (0.0395 * k + fi) * s, (0.0265 * Math.sqrt(k) + fi) * s, F, ua + 1, { k: 0.02, wr: fw }); this.ell('body', this.arm(L, 1.25, 0, 0.004), r(0.042 * k + m * 0.006, 0.062, 0.043 * k + m * 0.006, fi), F, ua + 1, { k: 0.04 });
      if (this.sleeve >= 0.9 && ti > 0.006) this.cap('body', this.arm(L, 1.86), this.arm(L, 1.99), (0.034 * Math.sqrt(k) + ti * 0.8) * s, (0.0345 * Math.sqrt(k) + ti * 0.8) * s, T, ua + 1, { k: 0.008 });
      if (this.sleeve >= 0.4 && this.sleeve < 0.9) this.cap('body', this.arm(L, this.sleeve - 0.06), this.arm(L, this.sleeve), (0.05 * k + ti + 0.004) * s, (0.051 * k + ti + 0.005) * s, T, ua, { k: 0.01 });
      if (this.noLegs) return; const th = L > 0 ? B.thL : B.thR, g = p.leg; const a = this.botLen >= 0.35 ? Q : this.skin, ai = this.botLen >= 0.35 ? qi : 0, b = this.botLen >= 0.9 ? Q : this.skin, bi = this.botLen >= 0.9 ? qi : 0;
      this.cap('body', this.leg(L, 0, -0.004), this.leg(L, 1), (0.084 * g + ai) * s, (0.054 * g + ai) * s, a, th, { k: 0.04, wr: this.botLen >= 0.35 ? qw : null }); this.ell('body', this.leg(L, 0.4, 0.004, 0.02), r(0.07 * g + m * 0.006, 0.15, 0.062 * g + m * 0.008, ai), a, th, { k: 0.05 });
      this.cap('body', this.leg(L, 1), this.leg(L, 1.9), (0.05 * g + bi) * s, ((0.034 + this.flare * 0.05) * Math.sqrt(g) + bi) * s, b, th + 1, { k: 0.03, wr: this.botLen >= 0.9 ? qw : null }); this.ell('body', this.leg(L, 1.3, 0.004, -0.022), r(0.046 * g, 0.095, 0.05 * g, bi), b, th + 1, { k: 0.04 });
      if (this.botLen >= 0.9 && qi > 0.006) this.cap('body', this.leg(L, 1.72), this.leg(L, 1.98), (0.044 + this.flare * 0.05 + qi) * s, (0.047 + this.flare * 0.07 + qi) * s, Q, th + 1, { k: 0.012, wr: qw });
      if (this.botLen > 0.3 && this.botLen < 0.9) this.cap('body', this.leg(L, this.botLen - 0.06), this.leg(L, this.botLen), (0.074 * g + qi) * s, (0.077 * g + qi) * s, Q, th, { k: 0.012 });
      this.foot(L);
    });
    if (!this.noLegs && !this.hasTail) this.box('body', t(0, this.split / 2 + 0.0025, 0), [0.0055 * s, Math.max(0.01, this.split / 2 - 0.0025) * s, 0.2 * s], Q, to, { op: 'sub', k: 0.02 });
    return this;
  }
  private foot(L: 1 | -1): void {
    const s = this.s, ft = L > 0 ? B.ftL : B.ftR, j = this.J[ft]!, x = j[0]!, z = j[2]!; const sh = this.shoe, kd = this.shoeKind; const P = (dx: number, y: number, dz: number): P3 => [x + L * dx * s, y * s, z + dz * s];
    if (kd === 'bare') { this.ell('body', P(0, 0.045, -0.02), [0.032 * s, 0.044 * s, 0.036 * s], sh, ft, { k: 0.02 }); this.cap('body', P(0.002, 0.05, 0.01), P(0.01, 0.024, 0.13), 0.034 * s, 0.022 * s, sh, ft, { k: 0.02 }); for (let i = 0; i < 5; i++) this.ell('body', P(-0.022 + i * 0.013, 0.014, 0.162 - i * 0.007 - (i === 0 ? -0.004 : 0)), [(i === 0 ? 0.011 : 0.0078) * s, 0.011 * s, 0.016 * s], sh, ft, { k: 0.008 }); return; }
    const heel = kd === 'heel' ? 0.05 : 0; const so = this.sole;
    this.ell('body', P(0, 0.052 + heel, -0.025), [0.04 * s, 0.048 * s, 0.045 * s], sh, ft, { k: 0.02 }); this.cap('body', P(0, 0.062 + heel, 0.0), P(0.006, 0.04, 0.115), 0.042 * s, 0.037 * s, sh, ft, { k: 0.03 }); this.ell('body', P(0.006, 0.036, 0.135), [0.042 * s, kd === 'boot' ? 0.036 * s : 0.029 * s, 0.05 * s], sh, ft, { k: 0.02 });
    if (kd === 'heel') { this.cap('body', P(0, 0.05, -0.05), P(0, 0.006, -0.055), 0.013 * s, 0.009 * s, so, ft, { k: 0.01 }); this.box('body', P(0.005, 0.008, 0.12), [0.038 * s, 0.007 * s, 0.06 * s], so, ft, { k: 0.006 }); } else this.box('body', P(0.003, 0.012, 0.05), [(kd === 'sneaker' ? 0.049 : 0.046) * s, 0.013 * s, 0.128 * s], so, ft, { k: 0.004, round: 0.01 });
    if (kd === 'boot') { this.cap('body', [x, 0.09 * s, z], [x - L * 0.002, (0.09 + this.bootH) * s, z + 0.012 * s], 0.047 * s, 0.056 * s, sh, ft - 1, { k: 0.015, wr: [0.004, 18, 1] }); }
    if (kd === 'sneaker') this.box('body', P(0.004, 0.034, 0.05), [0.05 * s, 0.006 * s, 0.12 * s], S.plasticWhite, ft, { k: 0.003, round: 0.005 });
  }
  /** Ruce v uvolněném úchopu. */
  hands(): this {
    return this.pair((L) => {
      const g = L > 0 ? this.gloveL : this.gloveR; const m = g ?? this.skin; const k = this.p.ha * (L > 0 ? this.p.armLk ** 0.7 : this.p.armRk ** 0.7), s = this.s * k, ha = L > 0 ? B.haL : B.haR; const W = this.J[ha]!, sx = Math.sin(this.A) * L, cx = Math.cos(this.A); const inf = g ? 0.002 : 0;
      const Q = (d: number, n: number, z: number): P3 => [W[0]! + (sx * d - L * Math.cos(this.A) * n) * s, W[1]! + (-cx * d - Math.sin(this.A) * n) * s, W[2]! + z * s];
      this.cap('hand', this.arm(L, 1.9), Q(0.012, 0, 0), 0.0255 * s + inf * s, 0.0245 * s + inf * s, m, ha - 1, { k: 0.02, z: 1.15 }); this.box('hand', Q(0.05, 0.004, 0.002), [(0.0125 + inf) * s, 0.044 * s, (0.038 + inf) * s], m, ha, { k: 0.02, rot: [0, 0, L * this.A], round: 0.012 * s }); this.ell('hand', Q(0.03, 0.012, 0.022), [0.017 * s, 0.026 * s, 0.018 * s], m, ha, { k: 0.015 });
      for (let i = 0; i < 4; i++) { const z = 0.031 - i * 0.0195, l = [0.92, 1.05, 1, 0.8][i]!; const a = Q(0.09, 0.004, z), b = Q(0.09 + 0.032 * l, 0.017, z * 0.97), c = Q(0.09 + 0.034 * l, 0.043 * l, z * 0.93), d = Q(0.09 + 0.012 * l, 0.055 * l, z * 0.9); const r = 0.0094 * s + inf * s; this.cap('hand', a, b, r * 1.08, r, m, ha, { k: 0.007 }); this.cap('hand', b, c, r, r * 0.95, m, ha, { k: 0.006 }); this.cap('hand', c, d, r * 0.95, r * 0.85, m, ha, { k: 0.006 }); }
      const t0 = Q(0.022, 0.012, 0.032), t1 = Q(0.06, 0.028, 0.052), t2 = Q(0.09, 0.044, 0.04); this.cap('hand', t0, t1, 0.0135 * s, 0.0115 * s, m, ha, { k: 0.012 }); this.cap('hand', t1, t2, 0.0112 * s, 0.009 * s, m, ha, { k: 0.006 });
      if (g) this.cap('hand', this.arm(L, 1.84), this.arm(L, 1.96), 0.036 * s, 0.034 * s, m, ha - 1, { k: 0.008 });
    });
  }
  static readonly st = st;
}
