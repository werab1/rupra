import { sat, smooth } from '../core/math';
import { keyMask, NCH, REST, setKey, type Key, type Pose } from './pose';

/** Průběh mezi klíči: s hladce, l rovnoměrně, i zrychluje (úder), o zpomaluje (dojezd). */
export type Ease = 's' | 'l' | 'i' | 'o';
export type KF = readonly [t: number, k: Key, e?: Ease];
export interface ClipDef { /** délka v sekundách */ d: number; loop?: boolean; k: readonly KF[]; /** náběh a doběh prolnutí */ in?: number; out?: number; /** levá ruka nedrží zbraň */ free?: boolean }
export interface Clip { d: number; loop: boolean; in: number; out: number; free: boolean; mask: Uint8Array; tr: { c: number; t: Float32Array; v: Float32Array; e: Uint8Array }[] }
const EASES: Ease[] = ['s', 'l', 'i', 'o'];
/** Přeloží klíče na stopy po kanálech. */
export function compile(def: ClipDef): Clip {
  const mask = new Uint8Array(NCH); const tr = new Map<number, [number, number, number][]>(); const tmp = new Float32Array(NCH); for (const [t, k, e] of def.k) { tmp.set(REST); setKey(tmp, k); for (const c of keyMask(k)) { mask[c] = 1; const l = tr.get(c) ?? []; l.push([t, tmp[c]!, EASES.indexOf(e ?? 's')]); tr.set(c, l); } }
  return { d: def.d, loop: !!def.loop, in: def.in ?? 0.09, out: def.out ?? 0.16, free: !!def.free, mask, tr: [...tr].map(([c, l]) => ({ c, t: Float32Array.from(l, (x) => x[0]), v: Float32Array.from(l, (x) => x[1]), e: Uint8Array.from(l, (x) => x[2]) })) };
}
/** Přimíchá klip v čase t (0..1 délky) s vahou w. */
export function sample(c: Clip, u: number, out: Pose, w: number): void {
  if (w <= 0) return; if (c.loop) u -= Math.floor(u); else u = sat(u); for (const q of c.tr) { const n = q.t.length; let v: number; if (u <= q.t[0]!) v = c.loop && n > 1 && q.t[0]! > 0 ? q.v[n - 1]! + (q.v[0]! - q.v[n - 1]!) * smooth((u + 1 - q.t[n - 1]!) / (1 - q.t[n - 1]! + q.t[0]!)) : q.v[0]!; else if (u >= q.t[n - 1]!) v = c.loop && n > 1 && q.t[n - 1]! < 1 ? q.v[n - 1]! + (q.v[0]! - q.v[n - 1]!) * smooth((u - q.t[n - 1]!) / (1 - q.t[n - 1]! + q.t[0]!)) : q.v[n - 1]!; else { let i = 1; while (q.t[i]! < u) i++; let k = (u - q.t[i - 1]!) / (q.t[i]! - q.t[i - 1]!); const e = q.e[i]!; k = e === 0 ? smooth(k) : e === 1 ? k : e === 2 ? k * k * k : 1 - (1 - k) ** 3; v = q.v[i - 1]! + (q.v[i]! - q.v[i - 1]!) * k; } out[q.c] = out[q.c]! + (v - out[q.c]!) * w; }
}
/** Váha klipu podle náběhu a doběhu. */
export const clipWeight = (c: Clip, t: number, d: number): number => Math.min(1, c.in > 0 ? t / c.in : 1, c.loop || c.out <= 0 ? 1 : (d - t) / c.out);
