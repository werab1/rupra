import { B } from '../bones';
import type { Geo } from '../builder';
import { FEM, Figure, type BodyP, type FaceP } from '../figure';
import { S, type Style, type StyleRef, sty } from '../styles';

/** Zkratky pro zápis vzhledu postav. */
export type LookFn = () => Figure;
export const SK = { pale: 0xdcb39a, fair: 0xcfa084, tan: 0xb98663, olive: 0xa87a58, brown: 0x7d5238, dark: 0x57372a, deep: 0x3d2620, grey: 0xa79a90, sick: 0xb9ab8c } as const;
export interface Wear { top?: StyleRef; ti?: number; sleeve?: 0 | 0.5 | 1; bot?: StyleRef; bi?: number; len?: 0 | 0.5 | 1; shoe?: Figure['shoeKind']; shoeS?: StyleRef; gl?: StyleRef | null; gr?: StyleRef | null; glove?: StyleRef; sole?: StyleRef; flare?: number; bootH?: number; wr?: number; bwr?: number }
export function fig(p: Partial<BodyP>, f: Partial<FaceP>, skin: number, w: Wear = {}): Figure {
  const g = new Figure(p, f, skin); if (w.top) { g.top = sty(w.top); g.sleeve = w.sleeve ?? 1; g.topInf = w.ti ?? 0.006; g.topWr = w.wr === 0 ? null : [w.wr ?? (g.topInf > 0.003 ? 0.0035 : 0.0012), 13, 0.55]; } else g.topInf = 0; if (w.bot) { g.bottom = sty(w.bot); g.botLen = w.len ?? 1; g.botInf = w.bi ?? 0.008; g.botWr = w.bwr === 0 ? null : [w.bwr ?? 0.0035, 12, 0.5]; } else g.botInf = 0; if (w.shoe) { g.shoeKind = w.shoe; g.shoe = sty(w.shoeS ?? 'leatherBlack'); } if (w.sole) g.sole = sty(w.sole); g.flare = w.flare ?? 0; if (w.bootH) g.bootH = w.bootH; const gl = w.gl ?? w.glove, gr = w.gr ?? w.glove; g.gloveL = gl ? sty(gl) : null; g.gloveR = gr ? sty(gr) : null; return g;
}
export const fem = (p: Partial<BodyP> = {}): Partial<BodyP> => ({ ...FEM, ...p });
/** Doplněk na kosti v souřadnicích postavy. */
export const on = (g: Figure, bone: keyof typeof B, f: (G: Geo, k: number) => void): Figure => g.hard(B[bone], (G) => f(G, g.s));
export const paint = (g: Figure, ch: 'body' | 'head', at: readonly [number, number, number], r: readonly [number, number, number], s: StyleRef, soft = 0.006, amt = 0, sh: 'ell' | 'box' = 'ell'): Figure => g.add(ch, sh, at, at, r, s, 0, { op: 'paint', k: soft, round: amt });
export const mixS = (s: Style, o: Partial<Style>): Style => ({ ...s, ...o });
export { S };
import { beard, faceGear, hair, hat, head, type HairKind, type HatKind } from '../figure_head';
import { belt } from '../figure_wear';
export interface Fin { belt?: readonly [StyleRef, StyleRef | null, number?]; hair?: readonly [HairKind, number, number?, number?]; stub?: number; beard?: readonly [Parameters<typeof beard>[1], number]; hat?: readonly [HatKind, StyleRef, StyleRef?]; gear?: readonly (readonly [Parameters<typeof faceGear>[1], StyleRef, StyleRef?])[]; ears?: boolean; neck?: Style; st?: string }
/** Dokončí postavu ve správném pořadí: tělo, malování, ruce, hlava, vlasy, vousy, klobouk, brýle. */
export function fin(g: Figure, o: Fin = {}, mid?: (g: Figure) => void): Figure {
  g.body(); mid?.(g); if (o.belt) belt(g, o.belt[0], o.belt[1], o.belt[2]); g.hands(); head(g, { stubble: o.stub ?? 0, ears: o.ears, neck: o.neck }); if (o.hair) hair(g, o.hair[0], o.hair[1], { len: o.hair[2], c2: o.hair[3] }); if (o.beard) beard(g, o.beard[0], o.beard[1]); if (o.hat) hat(g, o.hat[0], o.hat[1], o.hat[2]); for (const q of o.gear ?? []) faceGear(g, q[0], q[1], q[2]); if (o.st) g.stance = o.st; return g;
}
import { apron, jacket, skirt, type JacketO, type SkirtO } from '../figure_wear';
/** Úsporný zápis vzhledu: tělo, tvář, kůže, oblečení, vrstvy a dokončení. */
export interface Spec { fem?: boolean; b?: Partial<BodyP>; h?: Partial<FaceP>; sk: number; w: Wear; j?: readonly [StyleRef, JacketO?]; s?: readonly [StyleRef, SkirtO?]; a?: readonly [StyleRef, { hem?: number; bib?: boolean }?]; o?: Fin; m?: (g: Figure) => void; x?: (g: Figure) => void }
export const mk = (q: Spec): LookFn => () => { const g = fig(q.fem ? fem(q.b) : (q.b ?? {}), q.h ?? {}, q.sk, q.w); if (q.j) jacket(g, q.j[0], q.j[1]); if (q.s) skirt(g, q.s[0], q.s[1]); if (q.a) apron(g, q.a[0], q.a[1]); fin(g, q.o, q.m); q.x?.(g); return g; };
