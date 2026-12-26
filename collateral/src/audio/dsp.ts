import type { Rng } from '../core/rng';

/** Základ zvukové syntézy: čisté výpočty nad poli, běží i v Node. */
export const SR = 32000; export const TAU = Math.PI * 2;
export type Buf = Float32Array;
export const make = (sec: number): Buf => new Float32Array(Math.max(8, Math.round(sec * SR)));
export type FK = 'lp' | 'hp' | 'bp' | 'pk';
/** Dvoupólový filtr. */
export class Filt {
  private a1 = 0; private a2 = 0; private b0 = 1; private b1 = 0; private b2 = 0; private x1 = 0; private x2 = 0; private y1 = 0; private y2 = 0;
  constructor(private k: FK, f: number, q = 0.7, private db = 0) { this.set(f, q); }
  set(f: number, q = 0.7): this { const w = (TAU * Math.min(SR * 0.48, Math.max(12, f))) / SR, c = Math.cos(w), al = Math.sin(w) / (2 * q); let a0 = 1 + al; if (this.k === 'lp') { this.b1 = 1 - c; this.b0 = this.b2 = this.b1 / 2; } else if (this.k === 'hp') { this.b1 = -(1 + c); this.b0 = this.b2 = -this.b1 / 2; } else if (this.k === 'bp') { this.b0 = al; this.b1 = 0; this.b2 = -al; } else { const A = 10 ** (this.db / 40); this.b0 = 1 + al * A; this.b1 = -2 * c; this.b2 = 1 - al * A; a0 = 1 + al / A; this.a1 = (-2 * c) / a0; this.a2 = (1 - al / A) / a0; this.b0 /= a0; this.b1 /= a0; this.b2 /= a0; return this; } this.b0 /= a0; this.b1 /= a0; this.b2 /= a0; this.a1 = (-2 * c) / a0; this.a2 = (1 - al) / a0; return this; }
  run(x: number): number { const y = this.b0 * x + this.b1 * this.x1 + this.b2 * this.x2 - this.a1 * this.y1 - this.a2 * this.y2; this.x2 = this.x1; this.x1 = x; this.y2 = this.y1; this.y1 = y; return y; }
}
/** Rychlý šum. */
export function noiser(r: Rng): () => number { let s = (r.int(1, 0x7ffffffe) | 1) >>> 0; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 2147483648 - 1; }; }
export const softclip = (x: number): number => (x > 3 ? 1 : x < -3 ? -1 : (x * (27 + x * x)) / (27 + 9 * x * x));
export function drive(b: Buf, k: number, mix = 1): Buf { for (let i = 0; i < b.length; i++) { const x = b[i]!; b[i] = x + (softclip(x * k) - x) * mix; } return b; }
export function filter(b: Buf, k: FK, f: number, q = 0.7, db = 0): Buf { const F = new Filt(k, f, q, db); for (let i = 0; i < b.length; i++) b[i] = F.run(b[i]!); return b; }
export function mix(d: Buf, s: Buf, at: number, g = 1): Buf { const o = Math.round(at * SR); const n = Math.min(s.length, d.length - o); for (let i = Math.max(0, -o); i < n; i++) d[i + o] = d[i + o]! + s[i]! * g; return d; }
/** Přimíchá do smyčky tak, že konec přeteče na začátek. */
export function wrapMix(d: Buf, s: Buf, at: number, g = 1): Buf { const o = Math.round(at * SR); const L = d.length; for (let i = 0; i < s.length; i++) { const k = (((i + o) % L) + L) % L; d[k] = d[k]! + s[i]! * g; } return d; }
export function norm(b: Buf, p = 0.9): Buf { let m = 0; for (let i = 0; i < b.length; i++) m = Math.max(m, Math.abs(b[i]!)); if (m > 1e-5) { const k = p / m; for (let i = 0; i < b.length; i++) b[i] = b[i]! * k; } return b; }
export function fade(b: Buf, a = 0.002, z = 0.02): Buf { const A = Math.min(b.length, a * SR), Z = Math.min(b.length, z * SR); for (let i = 0; i < A; i++) b[i] = b[i]! * (i / A); for (let i = 0; i < Z; i++) b[b.length - 1 - i] = b[b.length - 1 - i]! * (i / Z); return b; }
/** Hladká smyčka: konec se prolne se začátkem. */
export function loopify(b: Buf, x = 0.4): Buf { const X = Math.min(Math.floor(x * SR), Math.floor(b.length / 3)); const n = b.length - X; const o = b.slice(0, n); for (let i = 0; i < X; i++) { const t = i / X; o[i] = b[i]! * Math.sqrt(t) + b[n + i]! * Math.sqrt(1 - t); } return o; }

// ── stavební vrstvy ──
export const env = (t: number, a: number, d: number): number => (t < 0 ? 0 : t < a ? t / a : Math.exp(-(t - a) / d));
/** Hluboký úder: sinus, který klesne. */
export function thump(b: Buf, at: number, f0: number, f1: number, d: number, g: number, sw = 0.03): void { let ph = 0; const o = Math.round(at * SR), n = Math.min(b.length - o, Math.round(d * 6 * SR)); for (let i = 0; i < n; i++) { const t = i / SR; ph += (TAU * (f1 + (f0 - f1) * Math.exp(-t / sw))) / SR; b[i + o] = b[i + o]! + Math.sin(ph) * env(t, 0.001, d) * g; } }
/** Filtrovaný šum s obálkou a posunem kmitočtu. */
export function burst(b: Buf, r: Rng, at: number, k: FK, f: number, q: number, a: number, d: number, g: number, f2 = f): void { const N = noiser(r), F = new Filt(k, f, q); const o = Math.round(at * SR), n = Math.min(b.length - o, Math.round((a + d * 6) * SR)); for (let i = 0; i < n; i++) { const t = i / SR; if (f2 !== f && (i & 31) === 0) F.set(f2 + (f - f2) * Math.exp(-t / Math.max(0.004, d)), q); b[i + o] = b[i + o]! + F.run(N()) * env(t, a, d) * g; } }
/** Drobná křupnutí v náhodných chvílích: kost, sklo, třísky. */
export function grains(b: Buf, r: Rng, at: number, dur: number, n: number, f0: number, f1: number, q: number, d: number, g: number, pow = 1.6): void { for (let i = 0; i < n; i++) { const t = at + dur * r.next() ** pow; burst(b, r, t, 'bp', r.range(f0, f1), q, 0.0004, d * r.range(0.5, 1.5), g * r.range(0.35, 1)); } }
/** Zvonivé tělo: součet tlumených sinů. */
export function modes(b: Buf, at: number, fs: readonly number[], d: number, g: number, r?: Rng): void { const o = Math.round(at * SR); fs.forEach((f, k) => { const dk = d / (1 + k * 0.45), n = Math.min(b.length - o, Math.round(dk * 6 * SR)); const w = (TAU * f) / SR, p = r ? r.next() * TAU : 0, a = g / (1 + k * 0.5); for (let i = 0; i < n; i++) b[i + o] = b[i + o]! + Math.sin(w * i + p) * Math.exp(-i / SR / dk) * a; }); }
/** Mokrý zvuk: šum, jehož barva i síla neklidně skáčou, a bublinky. */
export function wet(b: Buf, r: Rng, at: number, dur: number, g: number, lo = 260, hi = 1700): void { const N = noiser(r), F = new Filt('bp', lo, 2.2); const o = Math.round(at * SR), n = Math.min(b.length - o, Math.round(dur * SR)); let f = r.range(lo, hi), tf = f, a = 0, ta = 1; for (let i = 0; i < n; i++) { if (i % 420 === 0) { tf = r.range(lo, hi); ta = r.next() < 0.3 ? 0.1 : r.range(0.4, 1); } f += (tf - f) * 0.004; a += (ta - a) * 0.006; if ((i & 31) === 0) F.set(f, 2.4); const t = i / n; b[i + o] = b[i + o]! + F.run(N()) * a * g * 1.9 * Math.sin(Math.PI * Math.min(1, t * 1.2 + 0.08)) ** 0.7; } const m = Math.round(dur * 16); for (let k = 0; k < m; k++) { const t = at + r.next() * dur; const f0 = r.range(300, 900); chirp(b, t, 0.03, f0, f0 * r.range(1.5, 2.6), g * 0.3); } }
export function chirp(b: Buf, at: number, d: number, f0: number, f1: number, g: number, wave: 'sin' | 'saw' | 'sq' | 'tri' = 'sin'): void { const o = Math.round(at * SR), n = Math.min(b.length - o, Math.round(d * SR)); let ph = 0; for (let i = 0; i < n; i++) { const t = i / n; ph += (f0 * (f1 / f0) ** t) / SR; const p = ph % 1; const v = wave === 'sin' ? Math.sin(TAU * p) : wave === 'saw' ? 2 * p - 1 : wave === 'sq' ? (p < 0.5 ? 1 : -1) : 4 * Math.abs(p - 0.5) - 1; b[i + o] = b[i + o]! + v * Math.sin(Math.PI * t) ** 0.6 * g; } }
/** Jednoduchá ozvěna prostoru zapečená do zvuku. */
export function room(b: Buf, sec: number, g: number, lp = 3500): Buf { const o = new Float32Array(b.length + Math.round(sec * SR)); o.set(b); const T = [1117, 1361, 1613, 1867].map((x) => Math.round((x * SR) / 32000)); for (const [k, d] of T.entries()) { const fb = 10 ** ((-3 * d) / SR / sec); const line = new Float32Array(d); let p = 0; let z = 0; const c = Math.exp((-TAU * lp) / SR); for (let i = 0; i < o.length; i++) { const x = i < b.length ? b[i]! : 0; const y = line[p]!; z = y * (1 - c) + z * c; line[p] = x + z * fb; p = (p + 1) % d; o[i] = o[i]! + y * g * (k % 2 ? 0.5 : -0.5); } } return o; }
/** Karplus-Strong: struna. */
export function pluck(f: number, sec: number, r: Rng, bright = 0.5, damp = 0.996): Buf { const b = make(sec); const N = Math.max(2, Math.round(SR / f)); const l = new Float32Array(N); const n = noiser(r); let z = 0; for (let i = 0; i < N; i++) { z += (n() - z) * (0.2 + bright * 0.8); l[i] = z; } let p = 0; for (let i = 0; i < b.length; i++) { const a = l[p]!, c = l[(p + 1) % N]!; b[i] = a; l[p] = (a * 0.5 + c * 0.5) * damp; p = (p + 1) % N; } return b; }
