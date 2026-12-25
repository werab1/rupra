import { smooth } from '../core/math';
import { AUTO, B, BONES, LIMB, LIMB_OF } from './bones';
import { Geo } from './builder';
import type { Figure } from './figure';
import { polygonize, type SkinMesh } from './sdf';

/** Hotová postava připravená pro vykreslení i testy. */
export interface CharGeo { pos: Float32Array; nor: Float32Array; col: Uint8Array; mat: Uint8Array; idx: Uint32Array; ski: Uint8Array; skw: Uint8Array; /** část těla a poloha podél ní (0..255) */ limb: Uint8Array; joints: Float32Array; s: number; h: number; n: number; stance: string; hasCape: boolean; armLen: [number, number]; armLenR: [number, number]; legLen: [number, number]; head: number }

export function buildFigure(g: Figure, q: 0 | 1 | 2 = 0): CharGeo {
  const s = g.s, mul = [0.78, 1.45, 2.5][q]!; const parts: { m: SkinMesh; codes: number[] }[] = []; const body = [...g.prims.outer, ...g.prims.body];
  if (body.length) parts.push({ m: polygonize(body, 0.0128 * Math.max(0.75, Math.min(1.25, s)) * mul), codes: body.map((p) => p.bone) }); if (g.prims.head.length) parts.push({ m: polygonize(g.prims.head, 0.0058 * Math.max(0.8, g.e) * [0.78, 1.5, 2.8][q]!), codes: g.prims.head.map((p) => p.bone) });
  if (g.prims.hand.length) for (const L of [1, -1]) { const hp = g.prims.hand.filter((p) => Math.sign(p.a[0]) === L); if (hp.length) parts.push({ m: polygonize(hp, 0.0062 * [0.9, 1.5, 2.4][q]! * Math.max(0.8, g.p.ha * s)), codes: hp.map((p) => p.bone) }); }
  const hard = g.hards.map((h) => { const G = new Geo(); h.f(G); return { bone: h.bone, r: G.build() }; });
  const N = parts.reduce((a, p) => a + p.m.n, 0) + hard.reduce((a, h) => a + h.r.pos.length / 3, 0), NI = parts.reduce((a, p) => a + p.m.idx.length, 0) + hard.reduce((a, h) => a + h.r.idx.length, 0);
  const o = { pos: new Float32Array(N * 3), nor: new Float32Array(N * 3), col: new Uint8Array(N * 4), mat: new Uint8Array(N * 4), idx: new Uint32Array(NI), ski: new Uint8Array(N * 4), skw: new Uint8Array(N * 4), limb: new Uint8Array(N * 2) }; let v = 0, ii = 0; const W = weigher(g); const w = new Float32Array(BONES);
  for (const { m, codes } of parts) {
    o.pos.set(m.pos, v * 3); o.nor.set(m.nor, v * 3); o.col.set(m.col, v * 4); o.mat.set(m.mat, v * 4); for (let i = 0; i < m.idx.length; i++) o.idx[ii++] = m.idx[i]! + v;
    for (let i = 0; i < m.n; i++) { w.fill(0); const x = m.pos[i * 3]!, y = m.pos[i * 3 + 1]!, z = m.pos[i * 3 + 2]!; W.f(codes[m.prim[i]!]!, x, y, z, w); W.put(w, o.ski, o.skw, v + i); W.limb(codes[m.prim[i]!]!, x, y, z, o.limb, v + i); } v += m.n;
  }
  for (const { bone, r } of hard) { const n = r.pos.length / 3; o.pos.set(r.pos, v * 3); o.nor.set(r.nor, v * 3); o.col.set(r.col, v * 4); o.mat.set(r.mat, v * 4); for (let i = 0; i < r.idx.length; i++) o.idx[ii++] = r.idx[i]! + v; for (let i = 0; i < n; i++) { o.ski[(v + i) * 4] = bone; o.skw[(v + i) * 4] = 255; W.limb(bone, r.pos[i * 3]!, r.pos[i * 3 + 1]!, r.pos[i * 3 + 2]!, o.limb, v + i); } v += n; }
  const J = new Float32Array(BONES * 3); for (let i = 0; i < BONES; i++) { const j = g.J[i] ?? [0, 0, 0]; J[i * 3] = j[0]!; J[i * 3 + 1] = j[1]!; J[i * 3 + 2] = j[2]!; } const L = (a: number, b: number) => Math.hypot(J[a * 3]! - J[b * 3]!, J[a * 3 + 1]! - J[b * 3 + 1]!, J[a * 3 + 2]! - J[b * 3 + 2]!);
  return { ...o, n: N, joints: J, s, h: g.p.h, stance: g.stance, hasCape: g.hasCape, armLen: [L(B.uaL, B.faL), L(B.faL, B.haL)], armLenR: [L(B.uaR, B.faR), L(B.faR, B.haR)], legLen: [L(B.thL, B.shL), L(B.shL, B.ftL)], head: g.p.hd * s };
}
const c01 = (x: number): number => (x < 0 ? 0 : x > 1 ? 1 : x);
function weigher(g: Figure) {
  const J = g.J, s = g.s, hc = g.hc, e = g.e; const sx = Math.sin(g.A), cx = Math.cos(g.A); const yS = J[B.spine]![1]!, yC = J[B.chest]![1]!, yH = J[B.hips]![1]!, yN = J[B.neck]![1]!, yHd = J[B.head]![1]!;
  const jw = (a: number[], dx: number, dy: number, R: number, x: number, y: number) => c01(0.5 * (1 + ((x - a[0]!) * dx + (y - a[1]!) * dy) / R));
  const torso = (x: number, y: number, z: number, w: Float32Array, legs = true) => {
    const h = 1 - smooth((y - (yS - 0.09 * s)) / (0.14 * s)), c = smooth((y - (yC - 0.1 * s)) / (0.16 * s)); w[B.hips]! += h; w[B.chest]! += c; w[B.spine]! += Math.max(0, 1 - h - c);
    for (const [L, b] of [[1, B.uaL], [-1, B.uaR]] as const) { const a = J[b]!; const px = x - a[0]!, py = y - a[1]!; const al = px * L * sx - py * cx; const rx = px - L * sx * al, ry = py + cx * al, rz = z - a[2]!; const rad = Math.hypot(rx, ry, rz); const k = c01(0.5 * (1 + al / (0.065 * s))) * (1 - smooth((rad - 0.055 * s * g.p.arm) / (0.05 * s))); if (k > 0) { for (const q of [B.hips, B.spine, B.chest]) w[q]! *= 1 - k; w[b]! += k; } }
    if (legs) { const a = J[B.thL]![1]!; const k = c01(0.5 * (1 + (a - y) / (0.11 * s))); if (k > 0) { const l = smooth(x / (0.05 * s) * 0.5 + 0.5); w[B.hips]! *= 1 - k; w[B.thL]! += k * l * h; w[B.thR]! += k * (1 - l) * h; } }
  };
  return {
    f(b: number, x: number, y: number, z: number, w: Float32Array): void {
      if (b === AUTO.torso) return torso(x, y, z, w);
      if (b === AUTO.tail) { const k = smooth((yH - y) / (0.22 * s)); torso(x, y, z, w, false); for (let i = 0; i < BONES; i++) w[i]! *= 1 - k; const l = smooth((x / (0.07 * s)) * 0.5 + 0.5), f = smooth((z / (0.07 * s)) * 0.5 + 0.5); w[B.tfL]! += k * l * f; w[B.tfR]! += k * (1 - l) * f; w[B.tlL]! += k * l * (1 - f); w[B.tlR]! += k * (1 - l) * (1 - f); return; }
      if (b === AUTO.cape) { const t = (yN - y) / s; const a = smooth((t - 0.02) / 0.16), c = smooth((t - 0.38) / 0.35); w[B.chest]! += 1 - a; w[B.c1]! += a * (1 - c); w[B.c2]! += a * c; return; }
      if (b === B.uaL || b === B.uaR || b === B.faL || b === B.faR || b === B.haL || b === B.haR) {
        const L = b <= B.haL ? 1 : -1, u = L > 0 ? B.uaL : B.uaR; const r = g.p.arm; const a = b === u ? jw(J[u]!, L * sx, -cx, 0.065 * s, x, y) : 1, el = b === u + 2 ? 1 : jw(J[u + 1]!, L * sx, -cx, 0.042 * s * r, x, y), wr = b === u ? 0 : jw(J[u + 2]!, L * sx, -cx, 0.022 * s, x, y); w[B.chest]! += 1 - a; w[u]! += a * (1 - el); w[u + 1]! += a * el * (1 - wr); w[u + 2]! += a * el * wr; return;
      }
      if (b >= B.thL && b <= B.ftR) { const u = b < B.thR ? B.thL : B.thR; const h = b === u ? jw(J[u]!, 0, -1, 0.1 * s, x, y) : 1, kn = b === u + 2 ? 1 : jw(J[u + 1]!, 0, -1, 0.05 * s * g.p.leg, x, y), an = b === u ? 0 : jw([0, J[u + 2]![1]! - 0.005 * s, 0], 0, -1, 0.03 * s, x, y); w[B.hips]! += 1 - h; w[u]! += h * (1 - kn); w[u + 1]! += h * kn * (1 - an); w[u + 2]! += h * kn * an; return; }
      if (b === B.neck) { const a = smooth((y - (yN - 0.045 * s)) / (0.05 * s)), c = smooth((y - (yHd - 0.045 * s)) / (0.07 * s)); w[B.chest]! += 1 - a; w[B.neck]! += a * (1 - c); w[B.head]! += a * c; return; }
      if (b === B.jaw || b === B.head) { const X = Math.abs(x - hc[0]!) / e, Y = (y - hc[1]!) / (e * g.f.long), Zz = (z - hc[2]!) / e; const wd = 0.0016 + Math.max(0, X - 0.019) * 0.9; let k = smooth((-0.0645 - Y) / wd * 0.5 + 0.5) * smooth(Zz / 0.055); if (Y < -0.112) k *= 1 - smooth((-0.112 - Y) / 0.03) * (b === B.jaw ? 0.35 : 1); w[B.jaw]! += k; w[B.head]! += 1 - k; return; }
      w[b]! += 1;
    },
    put(w: Float32Array, si: Uint8Array, sw: Uint8Array, n: number): void { let tot = 0; const id = [0, 0, 0, 0], v = [0, 0, 0, 0]; for (let i = 0; i < BONES; i++) { const x = w[i]!; if (x <= 0.004) continue; for (let k = 0; k < 4; k++) if (x > v[k]!) { for (let m = 3; m > k; m--) { v[m] = v[m - 1]!; id[m] = id[m - 1]!; } v[k] = x; id[k] = i; break; } } for (const x of v) tot += x; let left = 255; for (let k = 3; k > 0; k--) { const q = Math.round((v[k]! / tot) * 255); sw[n * 4 + k] = q; si[n * 4 + k] = id[k]!; left -= q; } sw[n * 4] = left; si[n * 4] = id[0]!; },
    limb(b: number, x: number, y: number, z: number, out: Uint8Array, n: number): void {
      let l = b >= 200 ? 0 : LIMB_OF[b]!; let t = 0; if (l === LIMB.torso) t = c01((y - (yH - 0.15 * s)) / (0.65 * s)); else if (l === LIMB.head) t = c01((y - yN) / (hc[1]! + 0.14 * e - yN)); else if (l === LIMB.armL || l === LIMB.armR) { const L = l === LIMB.armL ? 1 : -1, a = J[L > 0 ? B.uaL : B.uaR]!, w = J[L > 0 ? B.haL : B.haR]!; const len = Math.hypot(w[0]! - a[0]!, w[1]! - a[1]!); t = c01((((x - a[0]!) * L * sx - (y - a[1]!) * cx) / len) * 0.85); } else { const a = J[l === LIMB.legL ? B.thL : B.thR]![1]!; t = c01((a - y) / a); } void z; if (b === AUTO.tail && y < yH - 0.1 * s) l = LIMB.torso; out[n * 2] = l; out[n * 2 + 1] = t * 255;
    },
  };
}
