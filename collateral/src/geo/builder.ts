import { LAYER_SIZE, layerIndex, sty, type Style, type StyleRef } from './styles';

/** Surová geometrie: Three.js o ní neví, dá se vyrobit i v Node. */
export interface RawGeo {
  pos: Float32Array; nor: Float32Array; uv: Float32Array;
  /** rgba 0..255, alfa = zastínění koutů */
  col: Uint8Array;
  /** vrstva textury, drsnost, kovovost, vyzařování */
  mat: Uint8Array; idx: Uint32Array;
}
/** Vyzařování se ukládá do bajtu jako e/8. */
export const EMIS_MAX = 8;

class F32 { a = new Float32Array(1024); n = 0; push(...v: number[]): void { if (this.n + v.length > this.a.length) { const b = new Float32Array(Math.max(this.a.length * 2, this.n + v.length)); b.set(this.a); this.a = b; } for (const x of v) this.a[this.n++] = x; } }
class U8 { a = new Uint8Array(1024); n = 0; push(...v: number[]): void { if (this.n + v.length > this.a.length) { const b = new Uint8Array(Math.max(this.a.length * 2, this.n + v.length)); b.set(this.a); this.a = b; } for (const x of v) this.a[this.n++] = x; } }
class U32 { a = new Uint32Array(1024); n = 0; push(...v: number[]): void { if (this.n + v.length > this.a.length) { const b = new Uint32Array(Math.max(this.a.length * 2, this.n + v.length)); b.set(this.a); this.a = b; } for (const x of v) this.a[this.n++] = x; } }

type M = [number, number, number, number, number, number, number, number, number, number, number, number]; // 3x4 řádkově
const ID: M = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
function mul(a: M, b: M): M {
  const r = new Array(12) as M;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) {
    r[i * 4 + j] = a[i * 4]! * b[j]! + a[i * 4 + 1]! * b[4 + j]! + a[i * 4 + 2]! * b[8 + j]! + (j === 3 ? a[i * 4 + 3]! : 0);
  }
  return r;
}
function trs(x: number, y: number, z: number, yaw: number, pitch: number, roll: number, s: number): M {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cx = Math.cos(pitch), sx = Math.sin(pitch), cz = Math.cos(roll), sz = Math.sin(roll);
  // R = Ry * Rx * Rz
  return [
    (cy * cz + sy * sx * sz) * s, (-cy * sz + sy * sx * cz) * s, sy * cx * s, x,
    cx * sz * s, cx * cz * s, -sx * s, y,
    (-sy * cz + cy * sx * sz) * s, (sy * sz + cy * sx * cz) * s, cy * cx * s, z,
  ];
}
export interface BoxOpts { yaw?: number; pitch?: number; roll?: number; bevel?: number; /** které stěny vynechat: +x -x +y -y +z -z */ skip?: string; ao?: number }

/** Skládá geometrii z jednoduchých tvarů. Rozměry v metrech, y nahoru, předek +z. */
export class Geo {
  private p = new F32(); private n = new F32(); private t = new F32(); private c = new U8(); private m = new U8(); private i = new U32();
  private stack: M[] = []; private cur: M = ID;
  count = 0;
  /** Zastínění použité pro další vrcholy (1 = plně osvětlené). */
  ao = 1;

  push(x: number, y: number, z: number, yaw = 0, pitch = 0, roll = 0, s = 1): this { this.stack.push(this.cur); this.cur = mul(this.cur, trs(x, y, z, yaw, pitch, roll, s)); return this; }
  pop(): this { this.cur = this.stack.pop() ?? ID; return this; }
  at(x: number, y: number, z: number, yaw: number, f: (g: this) => void, pitch = 0, roll = 0, s = 1): this { this.push(x, y, z, yaw, pitch, roll, s); f(this); return this.pop(); }

  vert(x: number, y: number, z: number, nx: number, ny: number, nz: number, u: number, v: number, s: Style, ao = 1): number {
    const m = this.cur;
    this.p.push(m[0] * x + m[1] * y + m[2] * z + m[3], m[4] * x + m[5] * y + m[6] * z + m[7], m[8] * x + m[9] * y + m[10] * z + m[11]);
    let a = m[0] * nx + m[1] * ny + m[2] * nz, b = m[4] * nx + m[5] * ny + m[6] * nz, c = m[8] * nx + m[9] * ny + m[10] * nz;
    const l = Math.hypot(a, b, c) || 1; a /= l; b /= l; c /= l;
    this.n.push(a, b, c);
    const k = 1 / (LAYER_SIZE[s.l] * s.s);
    this.t.push(u * k, v * k);
    this.c.push((s.c >> 16) & 255, (s.c >> 8) & 255, s.c & 255, Math.round(255 * Math.min(1, ao * this.ao)));
    this.m.push(layerIndex(s.l), Math.round(s.r * 255), Math.round(s.m * 255), Math.round(Math.min(1, s.e / EMIS_MAX) * 255));
    return this.count++;
  }
  tri(a: number, b: number, c: number): void { this.i.push(a, b, c); }

  /** Čtyřúhelník z rohů proti směru hodinových ručiček při pohledu zepředu. */
  quad(p: number[][], s: StyleRef, uv?: number[][], ao?: number[]): this {
    const stl = sty(s);
    const [a, b, c] = p as [number[], number[], number[]];
    const ux = b[0]! - a[0]!, uy = b[1]! - a[1]!, uz = b[2]! - a[2]!, vx = c[0]! - a[0]!, vy = c[1]! - a[1]!, vz = c[2]! - a[2]!;
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const ids = p.map((q, k) => {
      const [u, v] = uv ? uv[k]! : proj(q[0]!, q[1]!, q[2]!, nx, ny, nz);
      return this.vert(q[0]!, q[1]!, q[2]!, nx, ny, nz, u!, v!, stl, ao ? ao[k] : 1);
    });
    this.tri(ids[0]!, ids[1]!, ids[2]!); if (ids.length > 3) this.tri(ids[0]!, ids[2]!, ids[3]!);
    return this;
  }
  /** Kvádr se středem v (x,y,z). */
  box(x: number, y: number, z: number, w: number, h: number, d: number, s: StyleRef, o: BoxOpts = {}): this {
    const rot = !!(o.yaw || o.pitch || o.roll);
    this.push(x, y, z, o.yaw ?? 0, o.pitch ?? 0, o.roll ?? 0);
    const a = w / 2, b = h / 2, c = d / 2, sk = o.skip ?? '';
    const bv = Math.min(o.bevel ?? 0, a * 0.95, b * 0.95, c * 0.95);
    const ox = rot ? 0 : x, oy = rot ? 0 : y, oz = rot ? 0 : z; // textura navazuje mezi rovnoběžnými kvádry
    const st0 = sty(s);
    const face = (pts: number[][], nx: number, ny: number, nz: number) => {
      const ids = pts.map((q) => { const [u, v] = proj(q[0]! + ox, q[1]! + oy, q[2]! + oz, nx, ny, nz); return this.vert(q[0]!, q[1]!, q[2]!, nx, ny, nz, u!, v!, st0, o.ao ?? 1); });
      this.tri(ids[0]!, ids[1]!, ids[2]!); if (ids[3] !== undefined) this.tri(ids[0]!, ids[2]!, ids[3]);
    };
    const A = a - bv, B = b - bv, C = c - bv;
    if (!sk.includes('+x')) face([[a, -B, C], [a, -B, -C], [a, B, -C], [a, B, C]], 1, 0, 0);
    if (!sk.includes('-x')) face([[-a, -B, -C], [-a, -B, C], [-a, B, C], [-a, B, -C]], -1, 0, 0);
    if (!sk.includes('+y')) face([[-A, b, C], [A, b, C], [A, b, -C], [-A, b, -C]], 0, 1, 0);
    if (!sk.includes('-y')) face([[-A, -b, -C], [A, -b, -C], [A, -b, C], [-A, -b, C]], 0, -1, 0);
    if (!sk.includes('+z')) face([[-A, -B, c], [A, -B, c], [A, B, c], [-A, B, c]], 0, 0, 1);
    if (!sk.includes('-z')) face([[A, -B, -c], [-A, -B, -c], [-A, B, -c], [A, B, -c]], 0, 0, -1);
    if (bv > 0) {
      const q = Math.SQRT1_2, t = 0.577;
      for (const sx of [1, -1]) for (const sy of [1, -1]) { const p = [[sx * a, sy * B, -C], [sx * a, sy * B, C], [sx * A, sy * b, C], [sx * A, sy * b, -C]]; face(sx * sy > 0 ? p.reverse() : p, sx * q, sy * q, 0); }
      for (const sx of [1, -1]) for (const sz of [1, -1]) { const p = [[sx * a, -B, sz * C], [sx * a, B, sz * C], [sx * A, B, sz * c], [sx * A, -B, sz * c]]; face(sx * sz > 0 ? p : p.reverse(), sx * q, 0, sz * q); }
      for (const sy of [1, -1]) for (const sz of [1, -1]) { const p = [[-A, sy * b, sz * C], [A, sy * b, sz * C], [A, sy * B, sz * c], [-A, sy * B, sz * c]]; face(sy * sz > 0 ? p.reverse() : p, 0, sy * q, sz * q); }
      for (const sx of [1, -1]) for (const sy of [1, -1]) for (const sz of [1, -1]) { const p = [[sx * a, sy * B, sz * C], [sx * A, sy * b, sz * C], [sx * A, sy * B, sz * c]]; face(sx * sy * sz > 0 ? p : p.reverse(), sx * t, sy * t, sz * t); }
    }
    return this.pop();
  }
  /** Kvádr zadaný podstavou: stojí na y0. */
  slab(x: number, y0: number, z: number, w: number, h: number, d: number, s: StyleRef, o: BoxOpts = {}): this { return this.box(x, y0 + h / 2, z, w, h, d, s, o); }
  /** Válec nebo kužel stojící na y0 podél osy y. */
  cyl(x: number, y0: number, z: number, r0: number, r1: number, h: number, s: StyleRef, seg = 12, o: { caps?: boolean; yaw?: number; pitch?: number; roll?: number; arc?: number; smooth?: boolean } = {}): this {
    const stl = sty(s); const arc = o.arc ?? Math.PI * 2; const caps = o.caps ?? true;
    this.push(x, y0, z, o.yaw ?? 0, o.pitch ?? 0, o.roll ?? 0);
    const sl = (r0 - r1) / h; const nl = Math.hypot(1, sl);
    const ring = (r: number, y: number): number[] => {
      const a: number[] = [];
      for (let k = 0; k <= seg; k++) { const t = (k / seg) * arc; const sx = Math.sin(t), cz = Math.cos(t); a.push(this.vert(sx * r, y, cz * r, sx / nl, sl / nl, cz / nl, t * Math.max(r0, r1), y, stl)); }
      return a;
    };
    const A = ring(r0, 0), B = ring(r1, h);
    for (let k = 0; k < seg; k++) { this.tri(A[k]!, A[k + 1]!, B[k + 1]!); this.tri(A[k]!, B[k + 1]!, B[k]!); }
    if (caps) for (const [r, y, ny] of [[r0, 0, -1], [r1, h, 1]] as const) {
      if (r < 1e-4) continue;
      const c = this.vert(0, y, 0, 0, ny, 0, 0, 0, stl);
      const v: number[] = [];
      for (let k = 0; k <= seg; k++) { const t = (k / seg) * arc; const sx = Math.sin(t) * r, cz = Math.cos(t) * r; v.push(this.vert(sx, y, cz, 0, ny, 0, sx, cz, stl)); }
      for (let k = 0; k < seg; k++) ny > 0 ? this.tri(c, v[k]!, v[k + 1]!) : this.tri(c, v[k + 1]!, v[k]!);
    }
    return this.pop();
  }
  /** Válec mezi dvěma body. */
  rod(ax: number, ay: number, az: number, bx: number, by: number, bz: number, r: number, s: StyleRef, seg = 8, r1 = r): this {
    const dx = bx - ax, dy = by - ay, dz = bz - az, l = Math.hypot(dx, dy, dz) || 1e-4;
    const yaw = Math.atan2(dx, dz), pitch = Math.acos(Math.max(-1, Math.min(1, dy / l)));
    this.push(ax, ay, az, yaw, pitch, 0); this.cyl(0, 0, 0, r, r1, l, s, seg); return this.pop();
  }
  /** Rotační těleso z profilu [poloměr, výška]. */
  lathe(x: number, y: number, z: number, prof: readonly (readonly [number, number])[], s: StyleRef, seg = 16): this {
    const stl = sty(s); this.push(x, y, z);
    let len = 0; const rows: number[][] = [];
    for (let j = 0; j < prof.length; j++) {
      const [r, h] = prof[j]!; const p0 = prof[Math.max(0, j - 1)]!, p1 = prof[Math.min(prof.length - 1, j + 1)]!;
      const tr = p1[0] - p0[0], th = p1[1] - p0[1]; const l = Math.hypot(tr, th) || 1; const nr = th / l, ny = -tr / l;
      if (j > 0) len += Math.hypot(r - prof[j - 1]![0], h - prof[j - 1]![1]);
      const row: number[] = [];
      for (let k = 0; k <= seg; k++) { const t = (k / seg) * Math.PI * 2; const sx = Math.sin(t), cz = Math.cos(t); row.push(this.vert(sx * r, h, cz * r, sx * nr, ny, cz * nr, t * Math.max(0.05, r), len, stl)); }
      rows.push(row);
    }
    for (let j = 0; j < rows.length - 1; j++) for (let k = 0; k < seg; k++) { const a = rows[j]!, b = rows[j + 1]!; this.tri(a[k]!, a[k + 1]!, b[k + 1]!); this.tri(a[k]!, b[k + 1]!, b[k]!); }
    return this.pop();
  }
  ball(x: number, y: number, z: number, rx: number, ry: number, rz: number, s: StyleRef, seg = 12, rough = 0): this {
    const stl = sty(s); this.push(x, y, z); const rows: number[][] = []; const h = Math.max(4, Math.round(seg * 0.6));
    for (let j = 0; j <= h; j++) {
      const v = (j / h) * Math.PI; const row: number[] = [];
      for (let k = 0; k <= seg; k++) {
        const u = (k / seg) * Math.PI * 2; const sx = Math.sin(v) * Math.sin(u), sy = -Math.cos(v), sz = Math.sin(v) * Math.cos(u);
        const q = rough ? 1 + rough * (hash(Math.round(sx * 97), Math.round(sy * 97), Math.round(sz * 97)) - 0.5) * 2 : 1;
        row.push(this.vert(sx * rx * q, sy * ry * q, sz * rz * q, sx / rx, sy / ry, sz / rz, u * Math.max(rx, rz), v * ry, stl));
      }
      rows.push(row);
    }
    for (let j = 0; j < h; j++) for (let k = 0; k < seg; k++) { const a = rows[j]!, b = rows[j + 1]!; this.tri(a[k]!, a[k + 1]!, b[k + 1]!); this.tri(a[k]!, b[k + 1]!, b[k]!); }
    return this.pop();
  }
  torus(x: number, y: number, z: number, R: number, r: number, s: StyleRef, seg = 16, o: { yaw?: number; pitch?: number; roll?: number; arc?: number } = {}): this {
    const stl = sty(s); this.push(x, y, z, o.yaw ?? 0, o.pitch ?? 0, o.roll ?? 0); const q = 8, arc = o.arc ?? Math.PI * 2; const rows: number[][] = [];
    for (let j = 0; j <= seg; j++) { const a = (j / seg) * arc; const row: number[] = []; for (let k = 0; k <= q; k++) { const b = (k / q) * Math.PI * 2; const cr = Math.cos(b), sr = Math.sin(b); row.push(this.vert(Math.sin(a) * (R + cr * r), sr * r, Math.cos(a) * (R + cr * r), Math.sin(a) * cr, sr, Math.cos(a) * cr, a * R, b * r, stl)); } rows.push(row); }
    for (let j = 0; j < seg; j++) for (let k = 0; k < q; k++) { const a = rows[j]!, b = rows[j + 1]!; this.tri(a[k]!, b[k]!, b[k + 1]!); this.tri(a[k]!, b[k + 1]!, a[k + 1]!); }
    return this.pop();
  }
  /** Hadice podél bodů s proměnným poloměrem. */
  tube(pts: readonly (readonly [number, number, number])[], r: number | ((t: number) => number), s: StyleRef, seg = 7): this {
    const stl = sty(s); const n = pts.length; const rows: number[][] = []; let len = 0; let px = 0, py = 1, pz = 0;
    for (let j = 0; j < n; j++) {
      const a = pts[Math.max(0, j - 1)]!, b = pts[Math.min(n - 1, j + 1)]!, p = pts[j]!;
      let dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2]; const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
      if (j === 0) { if (Math.abs(dy) > 0.9) { px = 1; py = 0; pz = 0; } }
      const k = px * dx + py * dy + pz * dz; let ux = px - dx * k, uy = py - dy * k, uz = pz - dz * k; const ul = Math.hypot(ux, uy, uz) || 1; ux /= ul; uy /= ul; uz /= ul; px = ux; py = uy; pz = uz;
      const vx = dy * uz - dz * uy, vy = dz * ux - dx * uz, vz = dx * uy - dy * ux;
      if (j > 0) { const q = pts[j - 1]!; len += Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); }
      const R = typeof r === 'number' ? r : r(j / (n - 1)); const row: number[] = [];
      for (let i = 0; i <= seg; i++) { const t = (i / seg) * Math.PI * 2, c = Math.cos(t), w = Math.sin(t); const nx = ux * c + vx * w, ny = uy * c + vy * w, nz = uz * c + vz * w; row.push(this.vert(p[0] + nx * R, p[1] + ny * R, p[2] + nz * R, nx, ny, nz, t * R, len, stl)); }
      rows.push(row);
    }
    for (let j = 0; j < n - 1; j++) for (let i = 0; i < seg; i++) { const a = rows[j]!, b = rows[j + 1]!; this.tri(a[i]!, a[i + 1]!, b[i + 1]!); this.tri(a[i]!, b[i + 1]!, b[i]!); }
    return this;
  }
  /** Výšková mřížka v rovině XZ, f vrací výšku. */
  field(x0: number, z0: number, x1: number, z1: number, nx: number, nz: number, f: (x: number, z: number) => number, s: StyleRef): this {
    const stl = sty(s); const ids: number[] = []; const e = 0.05;
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = x0 + ((x1 - x0) * i) / nx, z = z0 + ((z1 - z0) * j) / nz; const h = f(x, z); ids.push(this.vert(x, h, z, -(f(x + e, z) - f(x - e, z)) / (2 * e), 1, -(f(x, z + e) - f(x, z - e)) / (2 * e), x, z, stl)); }
    const w = nx + 1; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = ids[j * w + i]!, b = ids[j * w + i + 1]!, c = ids[(j + 1) * w + i + 1]!, d = ids[(j + 1) * w + i]!; this.tri(a, d, c); this.tri(a, c, b); }
    return this;
  }
  /** Připojí hotovou geometrii (např. rekvizitu) v aktuální transformaci. */
  add(g: RawGeo): this {
    const m = this.cur, base = this.count, n = g.pos.length / 3;
    for (let k = 0; k < n; k++) {
      const x = g.pos[k * 3]!, y = g.pos[k * 3 + 1]!, z = g.pos[k * 3 + 2]!; this.p.push(m[0] * x + m[1] * y + m[2] * z + m[3], m[4] * x + m[5] * y + m[6] * z + m[7], m[8] * x + m[9] * y + m[10] * z + m[11]);
      const a = g.nor[k * 3]!, b = g.nor[k * 3 + 1]!, c = g.nor[k * 3 + 2]!; const nx = m[0] * a + m[1] * b + m[2] * c, ny = m[4] * a + m[5] * b + m[6] * c, nz = m[8] * a + m[9] * b + m[10] * c; const l = Math.hypot(nx, ny, nz) || 1; this.n.push(nx / l, ny / l, nz / l);
      this.t.push(g.uv[k * 2]!, g.uv[k * 2 + 1]!); this.c.push(g.col[k * 4]!, g.col[k * 4 + 1]!, g.col[k * 4 + 2]!, g.col[k * 4 + 3]!); this.m.push(g.mat[k * 4]!, g.mat[k * 4 + 1]!, g.mat[k * 4 + 2]!, g.mat[k * 4 + 3]!);
    }
    this.count += n; for (let k = 0; k < g.idx.length; k++) this.i.push(g.idx[k]! + base);
    return this;
  }
  build(): RawGeo {
    return { pos: this.p.a.slice(0, this.p.n), nor: this.n.a.slice(0, this.n.n), uv: this.t.a.slice(0, this.t.n), col: this.c.a.slice(0, this.c.n), mat: this.m.a.slice(0, this.m.n), idx: this.i.a.slice(0, this.i.n) };
  }
}
function proj(x: number, y: number, z: number, nx: number, ny: number, nz: number): [number, number] {
  const ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz);
  if (ay >= ax && ay >= az) return [x, z];
  return ax > az ? [z, y] : [x, y];
}
function hash(x: number, y: number, z: number): number { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
