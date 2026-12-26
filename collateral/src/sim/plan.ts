import type { StyleRef } from '../geo/styles';

export interface RoomDef {
  n: string; r: readonly [number, number, number, number]; /** stěna, podlaha, strop */ w?: StyleRef; f?: StyleRef | null; c?: StyleRef | null;
  h?: number; /** strany bez stěny: n s e w */ skip?: string; /** soklová lišta */ base?: StyleRef | null;
}
export type OpenKind = 'door' | 'dbl' | 'steel' | 'slide' | 'roll' | 'gap' | 'arch' | 'win' | 'pane' | 'slit' | 'bars';
export interface OpenDef { k: OpenKind; x: number; z: number; w?: number; h?: number; y?: number; locked?: boolean; tag?: string; s?: StyleRef; hp?: number }
export interface Piece { axis: 'x' | 'z'; c: number; a: number; b: number; y0: number; y1: number; neg: StyleRef; pos: StyleRef; endA: boolean; endB: boolean; full: boolean; negIn: boolean; posIn: boolean; base: [StyleRef | null, StyleRef | null] }
export interface Opening { o: OpenDef; axis: 'x' | 'z'; c: number; m: number; w: number; y0: number; y1: number }

export const OPEN_DIM: Record<OpenKind, { w: number; h: number; y: number }> = {
  door: { w: 1, h: 2.1, y: 0 }, dbl: { w: 1.9, h: 2.25, y: 0 }, steel: { w: 1.1, h: 2.15, y: 0 }, slide: { w: 1.6, h: 2.3, y: 0 }, roll: { w: 3.4, h: 2.8, y: 0 },
  gap: { w: 1.6, h: 2.4, y: 0 }, arch: { w: 2.2, h: 2.7, y: 0 }, win: { w: 1.6, h: 1.25, y: 0.95 }, pane: { w: 3, h: 2.7, y: 0 }, slit: { w: 1.2, h: 0.5, y: 1.3 }, bars: { w: 2, h: 2.4, y: 0 },
};

/** Úzké průchody se zarovnají na střed buňky navigační mřížky (0,5 m), jinak by jimi postavy neprošly. */
const snap = (m: number, a: number, b: number): number => { const q = Math.floor(m * 2) / 2 + 0.25; return q >= a && q <= b ? q : Math.abs(q - 0.5 - m) < Math.abs(q + 0.5 - m) && q - 0.5 >= a ? q - 0.5 : q + 0.5 <= b ? q + 0.5 : m; };
/** Z obdélníkových místností a seznamu otvorů spočítá stěny. Sdílené stěny vzniknou jen jednou a z každé strany mají styl své místnosti. */
export function solvePlan(rooms: readonly RoomDef[], opens: readonly OpenDef[], h: number, ext: StyleRef): { pieces: Piece[]; openings: Opening[] } {
  interface Side { a: number; b: number; room: RoomDef; plus: boolean; skip: boolean }
  const lines = new Map<string, { axis: 'x' | 'z'; c: number; sides: Side[] }>();
  const put = (axis: 'x' | 'z', c: number, a: number, b: number, room: RoomDef, plus: boolean, skip: boolean) => {
    const k = `${axis}${Math.round(c * 100)}`; let l = lines.get(k); if (!l) lines.set(k, (l = { axis, c, sides: [] })); l.sides.push({ a, b, room, plus, skip });
  };
  for (const r of rooms) {
    const [x0, z0, x1, z1] = r.r, s = r.skip ?? '';
    put('x', z1, x0, x1, r, false, s.includes('n')); put('x', z0, x0, x1, r, true, s.includes('s'));
    put('z', x1, z0, z1, r, false, s.includes('e')); put('z', x0, z0, z1, r, true, s.includes('w'));
  }
  const pieces: Piece[] = [], openings: Opening[] = []; const left = new Set(opens);
  for (const l of lines.values()) {
    const pts = [...new Set(l.sides.flatMap((s) => [s.a, s.b]))].sort((p, q) => p - q);
    interface Seg { a: number; b: number; neg: StyleRef; pos: StyleRef; h: number; ni: boolean; pi: boolean; bn: StyleRef | null; bp: StyleRef | null }
    const segs: Seg[] = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i]!, b = pts[i + 1]!, m = (a + b) / 2; if (b - a < 0.01) continue; const cov = l.sides.filter((s) => s.a < m && s.b > m); if (!cov.length || cov.some((s) => s.skip)) continue;
      const mi = cov.find((s) => !s.plus)?.room, pl = cov.find((s) => s.plus)?.room; const H = Math.max(mi?.h ?? 0, pl?.h ?? 0) || h;
      const g: Seg = { a, b, neg: mi?.w ?? ext, pos: pl?.w ?? ext, h: Math.max(H, mi && !mi.h ? h : 0, pl && !pl.h ? h : 0), ni: !!mi, pi: !!pl, bn: mi ? (mi.base ?? null) : null, bp: pl ? (pl.base ?? null) : null };
      const p = segs[segs.length - 1]; if (p && Math.abs(p.b - a) < 0.01 && p.neg === g.neg && p.pos === g.pos && p.h === g.h && p.ni === g.ni && p.pi === g.pi && p.bn === g.bn && p.bp === g.bp) p.b = b; else segs.push(g);
    }
    for (let si = 0; si < segs.length; si++) {
      const s = segs[si]!; const hs: Opening[] = [];
      for (const o of left) {
        const along = l.axis === 'x' ? o.x : o.z, off = l.axis === 'x' ? o.z : o.x; if (Math.abs(off - l.c) > 0.35 || along < s.a || along > s.b) continue;
        const d = OPEN_DIM[o.k]; const w = Math.min(o.w ?? d.w, s.b - s.a - 0.02), y0 = o.y ?? d.y, y1 = Math.min(s.h - 0.02, y0 + (o.h ?? d.h)); let m = Math.max(s.a + w / 2 + 0.01, Math.min(s.b - w / 2 - 0.01, along)); if (w < 1.45 && y0 < 0.3) m = snap(m, s.a + w / 2, s.b - w / 2); hs.push({ o, axis: l.axis, c: l.c, m, w, y0, y1 }); left.delete(o);
      }
      hs.sort((p, q) => p.m - q.m); openings.push(...hs);
      const mk = (a: number, b: number, y0: number, y1: number, eA: boolean, eB: boolean, full: boolean) => { if (b - a > 0.005 && y1 - y0 > 0.005) pieces.push({ axis: l.axis, c: l.c, a, b, y0, y1, neg: s.neg, pos: s.pos, endA: eA, endB: eB, full, negIn: s.ni, posIn: s.pi, base: [s.bn, s.bp] }); };
      let cur = s.a; const contA = si > 0 && Math.abs(segs[si - 1]!.b - s.a) < 0.01, contB = si < segs.length - 1 && Math.abs(segs[si + 1]!.a - s.b) < 0.01; let first = !contA;
      for (const o of hs) { mk(cur, o.m - o.w / 2, 0, s.h, first, false, true); first = false; if (o.y0 > 0.01) mk(o.m - o.w / 2, o.m + o.w / 2, 0, o.y0, false, false, false); mk(o.m - o.w / 2, o.m + o.w / 2, o.y1, s.h, false, false, false); cur = o.m + o.w / 2; }
      mk(cur, s.b, 0, s.h, first, !contB, true);
    }
  }
  if (left.size) throw new Error(`Otvor mimo stěnu: ${[...left].map((o) => `${o.k}@${o.x},${o.z}`).join(' ')}`);
  return { pieces, openings };
}
