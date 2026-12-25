import { noise3 } from '../core/rng';
import type { Style } from './styles';

/** Tvary, ze kterých se modelují postavy. Hladká sjednocení dávají organický povrch. */
export type P3 = readonly [number, number, number];
export interface Prim {
  op: 'add' | 'sub' | 'paint'; sh: 'cap' | 'ell' | 'box' | 'tor';
  a: P3; b: P3; /** poloměry: cap [r0, r1, zploštění z], ell/box [rx, ry, rz], tor [R, r, výška] */ r: P3;
  /** natočení kolem y, x, z */ rot: P3; k: number; bone: number; st: Style;
  /** záhyby: amplituda, frekvence, natažení podél y */ wr: P3 | null; round: number; /** přednost při barvení (svrchní vrstva oblečení) */ pri?: number;
}
export interface SkinMesh { pos: Float32Array; nor: Float32Array; col: Uint8Array; mat: Uint8Array; idx: Uint32Array; bone: Uint8Array; prim: Uint16Array; n: number }

interface Pre { lo: P3; hi: P3; m: number[] | null }
function prep(p: Prim, pad: number): Pre {
  const m = p.rot[0] || p.rot[1] || p.rot[2] ? rotInv(p.rot) : null; let e: number[]; let lo: number[], hi: number[];
  if (p.sh === 'cap') { const r = Math.max(p.r[0], p.r[1]); lo = [0, 1, 2].map((i) => Math.min(p.a[i]!, p.b[i]!) - r - pad); hi = [0, 1, 2].map((i) => Math.max(p.a[i]!, p.b[i]!) + r + pad); }
  else { const q = p.sh === 'tor' ? [p.r[0] + p.r[1], p.r[1] + p.r[2], p.r[0] + p.r[1]] : [p.r[0], p.r[1], p.r[2]]; if (m) { const R = Math.hypot(q[0]!, q[1]!, q[2]!); e = [R, R, R]; } else e = q as number[]; lo = [0, 1, 2].map((i) => p.a[i]! - e[i]! - pad); hi = [0, 1, 2].map((i) => p.a[i]! + e[i]! + pad); }
  return { lo: lo as unknown as P3, hi: hi as unknown as P3, m };
}
function rotInv(r: P3): number[] {
  const cy = Math.cos(r[0]), sy = Math.sin(r[0]), cx = Math.cos(r[1]), sx = Math.sin(r[1]), cz = Math.cos(r[2]), sz = Math.sin(r[2]);
  // R = Ry*Rx*Rz, vrací R^T
  return [cy * cz + sy * sx * sz, cx * sz, -sy * cz + cy * sx * sz, -cy * sz + sy * sx * cz, cx * cz, sy * sz + cy * sx * cz, sy * cx, -sx, cy * cx];
}
/** Vzdálenost bodu od tvaru. */
export function primDist(p: Prim, m: number[] | null, x: number, y: number, z: number): number {
  let d: number;
  if (p.sh === 'cap') {
    const f = p.r[2] || 1; const ax = p.a[0], ay = p.a[1], az = p.a[2], bx = p.b[0] - ax, by = p.b[1] - ay, bz = p.b[2] - az; const px = x - ax, py = y - ay, pz = z - az; const l2 = bx * bx + by * by + bz * bz;
    let t = l2 > 0 ? (px * bx + py * by + pz * bz) / l2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; const qx = px - bx * t, qy = py - by * t, qz = (pz - bz * t) / f; d = (Math.sqrt(qx * qx + qy * qy + qz * qz) - (p.r[0] + (p.r[1] - p.r[0]) * t)) * Math.min(1, f);
  } else {
    let px = x - p.a[0], py = y - p.a[1], pz = z - p.a[2]; if (m) { const qx = m[0]! * px + m[1]! * py + m[2]! * pz, qy = m[3]! * px + m[4]! * py + m[5]! * pz, qz = m[6]! * px + m[7]! * py + m[8]! * pz; px = qx; py = qy; pz = qz; }
    if (p.sh === 'ell') { const k0 = Math.sqrt((px / p.r[0]) ** 2 + (py / p.r[1]) ** 2 + (pz / p.r[2]) ** 2); const k1 = Math.sqrt((px / p.r[0] ** 2) ** 2 + (py / p.r[1] ** 2) ** 2 + (pz / p.r[2] ** 2) ** 2); d = k1 > 1e-9 ? (k0 * (k0 - 1)) / k1 : -Math.min(p.r[0], p.r[1], p.r[2]); }
    else if (p.sh === 'box') { const r = p.round; const qx = Math.abs(px) - p.r[0] + r, qy = Math.abs(py) - p.r[1] + r, qz = Math.abs(pz) - p.r[2] + r; d = Math.sqrt(Math.max(qx, 0) ** 2 + Math.max(qy, 0) ** 2 + Math.max(qz, 0) ** 2) + Math.min(Math.max(qx, qy, qz), 0) - r; }
    else { const q = Math.sqrt(px * px + pz * pz) - p.r[0]; const h = Math.max(0, Math.abs(py) - p.r[2]); d = Math.sqrt(q * q + h * h) - p.r[1]; }
  }
  if (p.wr) { const f = p.wr[1], g = p.wr[2]; d += (noise3(x * f + 7.3, y * f * g + 3.1, z * f + 1.7) - 0.5) * 2 * p.wr[0]; }
  return d;
}
const smin = (a: number, b: number, k: number): number => { if (k <= 0) return Math.min(a, b); const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };

/** Převede tvary na trojúhelníkovou síť (surface nets) se zastíněním koutů a barvou nejbližšího tvaru. */
export function polygonize(prims: readonly Prim[], vox: number): SkinMesh {
  const solid = prims.filter((p) => p.op !== 'paint'); const adds = prims.filter((p) => p.op === 'add');
  let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; const pad = vox * 2.5;
  for (const p of adds) { const b = prep(p, 0); for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i]!, b.lo[i]!); hi[i] = Math.max(hi[i]!, b.hi[i]!); } }
  lo = lo.map((v) => v - pad); hi = hi.map((v) => v + pad); const nx = Math.ceil((hi[0]! - lo[0]!) / vox) + 1, ny = Math.ceil((hi[1]! - lo[1]!) / vox) + 1, nz = Math.ceil((hi[2]! - lo[2]!) / vox) + 1;
  const D = new Float32Array(nx * ny * nz).fill(1); const nxy = nx * ny; const [x0, y0, z0] = lo as [number, number, number];
  // výpočet po blocích: bloky daleko od povrchu se přeskočí
  const BL = 5; const bx = Math.ceil(nx / BL), by = Math.ceil(ny / BL), bz = Math.ceil(nz / BL); const pq = solid.map((p) => prep(p, p.k + vox * 2 + (p.wr ? p.wr[0] : 0))); const R = BL * vox * 0.87; const loc: number[] = [];
  const sdf = (x: number, y: number, z: number): number => { let d = 1; for (const q of loc) { const p = solid[q]!; const e = primDist(p, pq[q]!.m, x, y, z); d = p.op === 'add' ? smin(d, e, p.k) : -smin(-d, e, p.k); } return d; };
  for (let c = 0; c < bz; c++) for (let b = 0; b < by; b++) for (let a = 0; a < bx; a++) {
    const X = x0 + a * BL * vox, Y = y0 + b * BL * vox, Z = z0 + c * BL * vox, E = BL * vox; loc.length = 0; let any = false; for (let q = 0; q < solid.length; q++) { const l = pq[q]!.lo, h = pq[q]!.hi; if (X > h[0] || X + E < l[0] || Y > h[1] || Y + E < l[1] || Z > h[2] || Z + E < l[2]) continue; loc.push(q); if (solid[q]!.op === 'add') any = true; } if (!any) continue;
    const m = sdf(X + E / 2, Y + E / 2, Z + E / 2); const far = Math.abs(m) > R * 1.9 + 0.012; for (let k = c * BL; k < Math.min(nz, (c + 1) * BL); k++) for (let j = b * BL; j < Math.min(ny, (b + 1) * BL); j++) for (let i = a * BL; i < Math.min(nx, (a + 1) * BL); i++) D[k * nxy + j * nx + i] = far ? m : sdf(x0 + i * vox, y0 + j * vox, z0 + k * vox);
  }
  const vid = new Int32Array(nx * ny * nz).fill(-1); const P: number[] = [];
  const E = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]] as const; const off = [0, 1, nx, nx + 1, nxy, nxy + 1, nxy + nx, nxy + nx + 1]; const v = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const n = k * nxy + j * nx + i; let s = 0; for (let c = 0; c < 8; c++) { v[c] = D[n + off[c]!]!; if (v[c]! < 0) s |= 1 << c; } if (s === 0 || s === 255) continue;
    let cx = 0, cy = 0, cz = 0, m = 0; for (const [a, b] of E) { const va = v[a]!, vb = v[b]!; if (va < 0 === vb < 0) continue; const t = va / (va - vb); const ax = a & 1, ay = (a >> 1) & 1, az = a >> 2; cx += ax + ((b & 1) - ax) * t; cy += ay + (((b >> 1) & 1) - ay) * t; cz += az + ((b >> 2) - az) * t; m++; }
    vid[n] = P.length / 3; P.push(x0 + (i + cx / m) * vox, y0 + (j + cy / m) * vox, z0 + (k + cz / m) * vox);
  }
  const I: number[] = [];
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const n = k * nxy + j * nx + i; const a = D[n]! < 0;
    const quad = (m: number, p: number, q: number, fl: boolean) => { if (a === (D[m]! < 0)) return; const A = vid[n]!, B = vid[n - p]!, C = vid[n - p - q]!, E2 = vid[n - q]!; if (A < 0 || B < 0 || C < 0 || E2 < 0) return; if (a !== fl) I.push(A, B, C, A, C, E2); else I.push(A, C, B, A, E2, C); };
    quad(n + 1, nx, nxy, false); quad(n + nx, nxy, 1, false); quad(n + nxy, 1, nx, false);
  }
  const N = P.length / 3; const nor = new Float32Array(N * 3), col = new Uint8Array(N * 4), mat = new Uint8Array(N * 4), bone = new Uint8Array(N), prim = new Uint16Array(N);
  const S = (x: number, y: number, z: number): number => { const fx = Math.max(0, Math.min(nx - 1.001, (x - x0) / vox)), fy = Math.max(0, Math.min(ny - 1.001, (y - y0) / vox)), fz = Math.max(0, Math.min(nz - 1.001, (z - z0) / vox)); const i = fx | 0, j = fy | 0, k = fz | 0, u = fx - i, w = fy - j, t = fz - k; const n = k * nxy + j * nx + i; const l = (a: number, b: number, q: number) => a + (b - a) * q; return l(l(l(D[n]!, D[n + 1]!, u), l(D[n + nx]!, D[n + nx + 1]!, u), w), l(l(D[n + nxy]!, D[n + nxy + 1]!, u), l(D[n + nxy + nx]!, D[n + nxy + nx + 1]!, u), w), t); };
  const pre = prims.map((p) => prep(p, 0.02 + (p.wr ? p.wr[0] : 0)));
  for (let n = 0; n < N; n++) {
    const x = P[n * 3]!, y = P[n * 3 + 1]!, z = P[n * 3 + 2]!; const e = vox * 0.9; let gx = S(x + e, y, z) - S(x - e, y, z), gy = S(x, y + e, z) - S(x, y - e, z), gz = S(x, y, z + e) - S(x, y, z - e); const gl = Math.hypot(gx, gy, gz) || 1; gx /= gl; gy /= gl; gz /= gl; nor[n * 3] = gx; nor[n * 3 + 1] = gy; nor[n * 3 + 2] = gz;
    let occ = 0; for (let h = 1; h <= 4; h++) { const q = h * 0.02; occ += Math.max(0, q - S(x + gx * q, y + gy * q, z + gz * q)) / q / (h * 0.7 + 0.6); } const ao = Math.max(0.28, 1 - occ * 0.42);
    // barva a kost podle nejbližších tvarů
    let best = 1e9, bi = 0; const cand: [number, number][] = [];
    for (let q = 0; q < prims.length; q++) { const p = prims[q]!; if (p.op === 'paint') continue; const b = pre[q]!; if (x < b.lo[0] || x > b.hi[0] || y < b.lo[1] || y > b.hi[1] || z < b.lo[2] || z > b.hi[2]) continue; const d = primDist(p, b.m, x, y, z); if (p.op === 'sub') { for (const c of cand) c[0] = Math.max(c[0], -d); continue; } cand.push([d - (p.pri ?? 0), q]); } for (const c of cand) if (c[0] < best) { best = c[0]; bi = c[1]; }
    let r = 0, g = 0, b2 = 0, w = 0, ro = 0, me = 0, em = 0; for (const [d, q] of cand) { const k = Math.exp(-(d - best) / 0.0016); if (k < 0.02) continue; const s = prims[q]!.st; r += ((s.c >> 16) & 255) * k; g += ((s.c >> 8) & 255) * k; b2 += (s.c & 255) * k; ro += s.r * k; me += s.m * k; em += s.e * k; w += k; }
    let layer = prims[bi]!.st; if (!w) { r = (layer.c >> 16) & 255; g = (layer.c >> 8) & 255; b2 = layer.c & 255; ro = layer.r; me = layer.m; em = layer.e; w = 1; }
    r /= w; g /= w; b2 /= w; ro /= w; me /= w; em /= w;
    for (let q = 0; q < prims.length; q++) { const p = prims[q]!; if (p.op !== 'paint') continue; const b = pre[q]!; if (x < b.lo[0] || x > b.hi[0] || y < b.lo[1] || y > b.hi[1] || z < b.lo[2] || z > b.hi[2]) continue; const d = primDist(p, b.m, x, y, z); const t = Math.max(0, Math.min(1, 0.5 - d / Math.max(0.002, p.k))) * (p.round || 1); if (t <= 0) continue; const s = p.st; r += (((s.c >> 16) & 255) - r) * t; g += (((s.c >> 8) & 255) - g) * t; b2 += ((s.c & 255) - b2) * t; ro += (s.r - ro) * t; me += (s.m - me) * t; em += (s.e - em) * t; if (t > 0.5) layer = s; }
    col[n * 4] = r; col[n * 4 + 1] = g; col[n * 4 + 2] = b2; col[n * 4 + 3] = ao * 255; mat[n * 4] = LAYER.indexOf(layer.l); mat[n * 4 + 1] = ro * 255; mat[n * 4 + 2] = me * 255; mat[n * 4 + 3] = Math.min(1, em / 8) * 255; bone[n] = prims[bi]!.bone; prim[n] = bi;
  }
  return { pos: new Float32Array(P), nor, col, mat, idx: new Uint32Array(I), bone, prim, n: N };
}
import { LAYERS } from './styles';
const LAYER: readonly string[] = LAYERS;
