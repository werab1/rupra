import { Rng } from '../core/rng';
import type { Geo } from '../geo/builder';
import { S, sty, type StyleRef } from '../geo/styles';
import type { PropOpts } from '../data/propdef';
import type { PropId } from '../data/props';
import { BM } from './space';
import type { DecalDef, DoorDef, LevelData, LightDef, Mark, Mood, SignDef, SignStyle } from './leveldata';
import { solvePlan, type OpenDef, type Piece, type RoomDef } from './plan';
import { facade, type FacadeOpts } from './facade';
import { tidy, type Clear } from './tidy';

type PropArgs = Partial<PropOpts> & { y?: number; tag?: string; s?: number; noCol?: boolean };
export interface PlanOpts { rooms: RoomDef[]; open?: OpenDef[]; h?: number; y?: number; t?: number; ext?: StyleRef; trim?: StyleRef; frame?: StyleRef }

/** Popisuje úroveň: kolize, rekvizity, světla a (odloženě) viditelnou geometrii. */
export class LevelBuilder {
  readonly d: LevelData; readonly rng: Rng;
  /** výška podlaží, na které se právě kladou rekvizity, světla a cedule */ lift = 0;
  constructor(id: string, bounds: [number, number, number, number], mood: Mood) {
    this.d = { id, bounds, mood, floors: [], cols: [], props: [], lights: [], signs: [], doors: [], glass: [], decals: [], marks: {}, zones: {}, vis: [], ceils: [] };
    this.rng = new Rng('lvl:' + id);
  }
  vis(x: number, z: number, f: (g: Geo) => void): this { this.d.vis.push({ x, z, f }); return this; }
  mark(n: string, x: number, z: number, yaw = 0, y = 0): this { this.d.marks[n] = { x, y, z, yaw }; return this; }
  marks(m: Record<string, [number, number, number?, number?]>): this { for (const [n, [x, z, yaw, y]] of Object.entries(m)) this.mark(n, x, z, yaw ?? 0, y ?? 0); return this; }
  zone(n: string, x0: number, z0: number, x1: number, z1: number, y0 = -1, y1 = 6): this { this.d.zones[n] = { x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1), y0, y1 }; return this; }
  col(x: number, z: number, w: number, d: number, y0: number, y1: number, f: number = BM.ALL, yaw = 0): this { this.d.cols.push({ x, z, w, d, y0, y1, f, yaw }); return this; }

  /** Plný kvádr s kolizí. */
  solid(x: number, z: number, w: number, d: number, y0: number, y1: number, s: StyleRef, o: { yaw?: number; bevel?: number; f?: number; top?: boolean; skip?: string } = {}): this {
    this.col(x, z, w, d, y0, y1, (o.f ?? BM.ALL) | (o.top ? BM.TOP : 0), o.yaw ?? 0);
    return this.vis(x, z, (g) => g.box(x, (y0 + y1) / 2, z, w, y1 - y0, d, s, { yaw: o.yaw, bevel: o.bevel, skip: o.skip ?? (y0 <= 0.01 ? '-y' : undefined) }));
  }
  floor(x0: number, z0: number, x1: number, z1: number, s: StyleRef | null, y = 0, mat?: string): this {
    const l = s ? sty(s).l : 'concrete'; this.d.floors.push({ x0, z0, x1, z1, y, y1: y, axis: null, mat: mat ?? l });
    if (s) this.vis((x0 + x1) / 2, (z0 + z1) / 2, (g) => g.quad([[x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]], s));
    return this;
  }
  ceil(x0: number, z0: number, x1: number, z1: number, s: StyleRef, y: number): this { this.d.ceils.push([x0, z0, x1, z1, y]); return this.vis((x0 + x1) / 2, (z0 + z1) / 2, (g) => g.quad([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], s)); }
  /** Schody / rampa: výška roste od y0 (na začátku osy) do y1. */
  stairs(x0: number, z0: number, x1: number, z1: number, y0: number, y1: number, axis: 'x' | 'z', s: StyleRef, ramp = false): this {
    this.d.floors.push({ x0, z0, x1, z1, y: y0, y1, axis, mat: sty(s).l });
    const L = axis === 'x' ? x1 - x0 : z1 - z0, W = axis === 'x' ? z1 - z0 : x1 - x0; const n = ramp ? 1 : Math.max(2, Math.round(Math.abs(y1 - y0) / 0.18));
    return this.vis((x0 + x1) / 2, (z0 + z1) / 2, (g) => {
      if (ramp) { const lo = Math.min(y0, y1); void lo; if (axis === 'x') g.quad([[x0, y0, z1], [x1, y1, z1], [x1, y1, z0], [x0, y0, z0]], s); else g.quad([[x0, y1, z1], [x1, y1, z1], [x1, y0, z0], [x0, y0, z0]], s); return; }
      for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; const top = y0 + ((y1 - y0) * (y1 > y0 ? i + 1 : i)) / n; const bot = Math.min(y0, y1) - 0.02; const p = (axis === 'x' ? x0 : z0) + L * t; if (axis === 'x') g.box(p, (top + bot) / 2, (z0 + z1) / 2, L / n, top - bot, W, s); else g.box((x0 + x1) / 2, (top + bot) / 2, p, W, top - bot, L / n, s); }
    });
  }
  /** Místnosti s automatickými stěnami, rámy, lištami, podlahami a stropy. */
  private clear: Clear[] = []; removed: string[] = []; /** co se odklidilo ode dveří, podle úrovní */ static readonly cleaned = new Map<string, string[]>();
  plan(o: PlanOpts): this {
    const h = o.h ?? 3, y = o.y ?? 0, t = o.t ?? 0.2, trim = o.trim ?? 'plasticGrey', frame = o.frame ?? 'woodDark';
    for (const r of o.rooms) {
      const [x0, z0, x1, z1] = r.r; if (r.f !== null) this.floor(x0, z0, x1, z1, r.f ?? 'linoleum', y); if (r.c !== null && r.c !== undefined) this.ceil(x0, z0, x1, z1, r.c, y + (r.h ?? h)); this.zone(r.n, x0, z0, x1, z1, y - 0.5, y + (r.h ?? h));
    }
    const { pieces, openings } = solvePlan(o.rooms, o.open ?? [], h, o.ext ?? 'plaster');
    for (const p of pieces) this.piece(p, y, t, trim);
    for (const q of openings) {
      const X = q.axis === 'x' ? q.m : q.c, Z = q.axis === 'x' ? q.c : q.m, yaw = q.axis === 'x' ? 0 : Math.PI / 2, k = q.o.k, tag = q.o.tag ?? ''; const y0 = y + q.y0, hh = q.y1 - q.y0;
      if (k !== 'win' && k !== 'pane' && k !== 'slit' && k !== 'bars') this.clear.push({ x: X, y, z: Z, yaw, w: q.w });
      if (k === 'door' || k === 'dbl' || k === 'steel' || k === 'slide' || k === 'roll') this.door(X, Z, yaw, { w: q.w, h: hh, kind: k === 'door' ? 'swing' : k, locked: !!q.o.locked, s: q.o.s ?? (k === 'steel' || k === 'roll' ? 'steelDark' : k === 'slide' ? 'glassDark' : 'woodMid'), tag, y });
      if (k === 'win' || k === 'pane') this.d.glass.push({ x: X, z: Z, y0, w: q.w, h: hh, yaw, hp: q.o.hp ?? 1, tag, tint: 0x9fc4c8 });
      if (k === 'bars') { this.col(X, Z, q.w, 0.08, y0, y0 + hh, BM.MOVE, yaw); this.vis(X, Z, (g) => g.at(X, y0, Z, yaw, (e) => { for (let i = 0; i <= q.w / 0.13; i++) e.cyl(-q.w / 2 + i * 0.13, 0, 0, 0.014, 0.014, hh, 'iron', 5, { caps: false }); e.box(0, hh - 0.04, 0, q.w, 0.06, 0.05, 'iron'); e.box(0, 0.9, 0, q.w, 0.05, 0.04, 'iron'); })); }
      if (k !== 'gap' && k !== 'arch' && k !== 'bars') this.vis(X, Z, (g) => g.at(X, y0, Z, yaw, (e) => {
        const fw = k === 'pane' ? 0.05 : 0.08, fd = t + 0.05, s = q.o.s && k !== 'door' ? q.o.s : frame; e.box(-q.w / 2 + fw / 2 - 0.02, hh / 2, 0, fw, hh, fd, s); e.box(q.w / 2 - fw / 2 + 0.02, hh / 2, 0, fw, hh, fd, s); e.box(0, hh - fw / 2 + 0.02, 0, q.w, fw, fd, s);
        if (k === 'win') { e.box(0, -0.02, 0, q.w + 0.12, 0.05, t + 0.16, s); if (q.w > 1.1) e.box(0, hh / 2, 0, 0.04, hh, 0.05, s); } if (k === 'pane' && q.w > 2) for (let i = 1; i < Math.round(q.w / 1.5); i++) e.box(-q.w / 2 + (q.w * i) / Math.round(q.w / 1.5), hh / 2, 0, 0.04, hh, 0.06, s);
      }));
    }
    return this;
  }
  private piece(p: Piece, y: number, t: number, trim: StyleRef): void {
    const a = p.a - (p.endA ? t / 2 : 0), b = p.b + (p.endB ? t / 2 : 0), m = (a + b) / 2, w = b - a, h = p.y1 - p.y0, x = p.axis === 'x' ? m : p.c, z = p.axis === 'x' ? p.c : m;
    this.col(x, z, p.axis === 'x' ? w : t, p.axis === 'x' ? t : w, y + p.y0, y + p.y1);
    this.vis(x, z, (g) => {
      const yy = y + (p.y0 + p.y1) / 2; const X = p.axis === 'x', o = t / 2; const ends = p.negIn ? p.neg : p.pos;
      // strana + a strana -, čela
      if (X) { g.box(x, yy, z, w, h, t, p.pos, { skip: '-z+x-x+y-y' }); g.box(x, yy, z, w, h, t, p.neg, { skip: '+z+x-x+y-y' }); g.box(x, yy, z, w, h, t, ends, { skip: '+z-z' }); }
      else { g.box(x, yy, z, t, h, w, p.pos, { skip: '-x+z-z+y-y' }); g.box(x, yy, z, t, h, w, p.neg, { skip: '+x+z-z+y-y' }); g.box(x, yy, z, t, h, w, ends, { skip: '+x-x' }); }
      if (p.y0 < 0.01 && p.y1 > 0.3) for (const [s, inn, bs] of [[1, p.posIn, p.base[1]], [-1, p.negIn, p.base[0]]] as const) if (inn) { const st = bs ?? trim; if (X) g.box(x, y + 0.05, z + s * (o + 0.008), w, 0.1, 0.016, st, { skip: '-y' }); else g.box(x + s * (o + 0.008), y + 0.05, z, 0.016, 0.1, w, st, { skip: '-y' }); }
    });
  }
  /** Volně stojící stěna mezi dvěma body. */
  wall(ax: number, az: number, bx: number, bz: number, h: number, s: StyleRef, t = 0.2, y = 0, f: number = BM.ALL): this {
    const x = (ax + bx) / 2, z = (az + bz) / 2, L = Math.hypot(bx - ax, bz - az), yaw = Math.atan2(-(bz - az), bx - ax); this.col(x, z, L, t, y, y + h, f, yaw); return this.vis(x, z, (g) => g.box(x, y + h / 2, z, L, h, t, s, { yaw, skip: '-y' }));
  }
  door(x: number, z: number, yaw: number, o: Partial<DoorDef> = {}): this { this.d.doors.push({ x, y: 0, z, yaw, w: 1, h: 2.1, kind: 'swing', locked: false, s: 'woodMid', tag: '', ...o }); return this; }
  pane(x: number, z: number, w: number, h: number, yaw: number, y0 = 0, tag = '', hp = 1): this { this.d.glass.push({ x, z, y0, w, h, yaw, hp, tag, tint: 0x9fc4c8 }); return this; }
  prop(def: PropId, x: number, z: number, yaw = 0, o: PropArgs = {}): this {
    const { y, tag, s, noCol, ...rest } = o; this.d.props.push({ def, x, y: (y ?? 0) + this.lift, z, yaw, tag: tag ?? '', s: s ?? 1, noCol: noCol ?? false, o: { seed: this.rng.int(0, 1e6), ...rest } }); return this;
  }
  /** Řada rekvizit od bodu k bodu. */
  row(def: PropId, n: number, ax: number, az: number, bx: number, bz: number, yaw = 0, o: PropArgs = {}): this { for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : 0; this.prop(def, ax + (bx - ax) * t, az + (bz - az) * t, yaw, o); } return this; }
  /** Rozhází drobnosti do obdélníku. */
  scatter(def: PropId, n: number, x0: number, z0: number, x1: number, z1: number, o: PropArgs = {}): this { for (let i = 0; i < n; i++) this.prop(def, this.rng.range(x0, x1), this.rng.range(z0, z1), this.rng.range(-3.1, 3.1), o); return this; }
  light(x: number, y: number, z: number, c: number, i: number, r: number, o: Partial<LightDef> = {}): this { this.d.lights.push({ x, y: y + this.lift, z, c, i, r, flick: 0, tag: '', ...o }); return this; }
  sign(text: string, x: number, y: number, z: number, yaw: number, w: number, h: number, st: SignStyle, o: Partial<SignDef> = {}): this { this.d.signs.push({ x, y: y + this.lift, z, yaw, w, h, text, st, c: 0xffffff, bg: 0x101214, glow: st === 'neon' || st === 'screen' || st === 'marquee' ? 2.2 : 0, tag: '', pitch: 0, ...o }); return this; }
  decal(kind: DecalDef['kind'], x: number, z: number, w: number, h = w, o: Partial<DecalDef> = {}): this { this.d.decals.push({ x, y: 0.01 + this.lift, z, yaw: this.rng.range(-3, 3), w, h, kind, floor: true, c: 0, ...o }); return this; }
  stains(n: number, x0: number, z0: number, x1: number, z1: number, kinds: DecalDef['kind'][] = ['stain', 'oil', 'crack'], y = 0.01): this { for (let i = 0; i < n; i++) { const s = this.rng.range(0.5, 2.2); this.decal(this.rng.pick(kinds), this.rng.range(x0, x1), this.rng.range(z0, z1), s, s * this.rng.range(0.7, 1.3), { y }); } return this; }

  /** Ulice podél osy: vozovka, obrubníky, chodníky, čáry. (x0,z0)-(x1,z1) je celá šířka včetně chodníků. */
  street(x0: number, z0: number, x1: number, z1: number, o: { dir?: 'x' | 'z'; walk?: number; line?: 'yellow' | 'white' | 'none'; road?: StyleRef; side?: StyleRef; sides?: 'both' | 'lo' | 'hi' | 'none' } = {}): this {
    const dir = o.dir ?? 'x', w = o.walk ?? 2.4, side = o.side ?? 'sidewalk', sides = o.sides ?? 'both', H = 0.13; this.floor(x0, z0, x1, z1, o.road ?? 'asphalt', 0, 'asphalt');
    const walk = (a0: number, b0: number, a1: number, b1: number) => { this.d.floors.push({ x0: a0, z0: b0, x1: a1, z1: b1, y: H, y1: H, axis: null, mat: 'concrete' }); this.vis((a0 + a1) / 2, (b0 + b1) / 2, (g) => { g.slab((a0 + a1) / 2, 0, (b0 + b1) / 2, a1 - a0, H, b1 - b0, side, { skip: '-y' }); }); };
    const curb = (a0: number, b0: number, a1: number, b1: number) => this.vis((a0 + a1) / 2, (b0 + b1) / 2, (g) => g.box((a0 + a1) / 2, H / 2 + 0.004, (b0 + b1) / 2, Math.max(0.16, a1 - a0), H + 0.008, Math.max(0.16, b1 - b0), 'curb', { bevel: 0.02, skip: '-y' }));
    if (dir === 'x') { if (sides !== 'hi' && sides !== 'none') { walk(x0, z0, x1, z0 + w); curb(x0, z0 + w, x1, z0 + w); } if (sides !== 'lo' && sides !== 'none') { walk(x0, z1 - w, x1, z1); curb(x0, z1 - w, x1, z1 - w); } }
    else { if (sides !== 'hi' && sides !== 'none') { walk(x0, z0, x0 + w, z1); curb(x0 + w, z0, x0 + w, z1); } if (sides !== 'lo' && sides !== 'none') { walk(x1 - w, z0, x1, z1); curb(x1 - w, z0, x1 - w, z1); } }
    if (o.line !== 'none') { const s = o.line === 'white' ? 'linePaint' : 'lineYellow'; this.vis((x0 + x1) / 2, (z0 + z1) / 2, (g) => { const L = dir === 'x' ? x1 - x0 : z1 - z0; const c = dir === 'x' ? (z0 + z1) / 2 : (x0 + x1) / 2; for (let p = 1; p < L - 1; p += 4.5) { if (dir === 'x') g.quad([[x0 + p, 0.006, c + 0.07], [x0 + p + 2.2, 0.006, c + 0.07], [x0 + p + 2.2, 0.006, c - 0.07], [x0 + p, 0.006, c - 0.07]], s); else g.quad([[c - 0.07, 0.006, z0 + p + 2.2], [c + 0.07, 0.006, z0 + p + 2.2], [c + 0.07, 0.006, z0 + p], [c - 0.07, 0.006, z0 + p]], s); } }); }
    return this;
  }
  crosswalk(x: number, z: number, w: number, len: number, dir: 'x' | 'z'): this { return this.vis(x, z, (g) => { const n = Math.floor(w / 0.9); for (let i = 0; i < n; i++) { const p = -w / 2 + (i + 0.5) * (w / n); if (dir === 'x') g.quad([[x - len / 2, 0.007, z + p + 0.2], [x + len / 2, 0.007, z + p + 0.2], [x + len / 2, 0.007, z + p - 0.2], [x - len / 2, 0.007, z + p - 0.2]], 'linePaint'); else g.quad([[x + p - 0.2, 0.007, z + len / 2], [x + p + 0.2, 0.007, z + len / 2], [x + p + 0.2, 0.007, z - len / 2], [x + p - 0.2, 0.007, z - len / 2]], 'linePaint'); } }); }
  /** Dům jako kulisa s kolizí. Předek míří na +z (yaw 0). */
  building(x: number, z: number, w: number, d: number, h: number, o: FacadeOpts = {}): this { this.col(x, z, w, d, 0, h, BM.ALL, o.yaw ?? 0); const seed = this.rng.int(0, 1e6); return this.vis(x, z, (g) => facade(g, x, z, w, d, h, { ...o, seed })); }
  /** Sodíková lampa se světlem a kuželem. */
  lamp(x: number, z: number, yaw = 0, o: { c?: number; i?: number; r?: number; flick?: number; h?: number; tag?: string } = {}): this {
    const h = o.h ?? 5.6; this.prop('streetlamp', x, z, yaw, { h, on: (o.i ?? 1) > 0, c: o.c ?? 0xffa53a }); const ax = x + Math.sin(yaw) * 1.5, az = z + Math.cos(yaw) * 1.5;
    return this.light(ax, h - 0.35, az, o.c ?? 0xffa53a, o.i ?? 26, o.r ?? 15, { flick: o.flick ?? 0, tag: o.tag ?? '', cone: [0, -1, 0, 0.35], shaft: true });
  }
  /** Stropní zářivka. */
  tube(x: number, z: number, y: number, yaw = 0, o: { c?: number; i?: number; r?: number; flick?: number; tag?: string; len?: number } = {}): this { this.prop('tubelight', x, z, yaw, { y, c: o.c ?? 0xd8ecff, len: o.len ?? 1.3, noCol: true, tag: o.tag }); return this.light(x, y - 0.15, z, o.c ?? 0xd8ecff, o.i ?? 7, o.r ?? 8, { flick: o.flick ?? 0, tag: o.tag ?? '' }); }
  bulb(x: number, z: number, y: number, o: { c?: number; i?: number; r?: number; flick?: number; tag?: string } = {}): this { this.prop('bulb', x, z, 0, { y, c: o.c ?? 0xffc27a, noCol: true, tag: o.tag }); return this.light(x, y - 0.35, z, o.c ?? 0xffc27a, o.i ?? 6, o.r ?? 7, { flick: o.flick ?? 0, tag: o.tag ?? '' }); }
  fence(ax: number, az: number, bx: number, bz: number, h = 2, k: 'chain' | 'wood' | 'iron' | 'rail' = 'chain'): this {
    const L = Math.hypot(bx - ax, bz - az), x = (ax + bx) / 2, z = (az + bz) / 2, yaw = Math.atan2(-(bz - az), bx - ax); this.col(x, z, L, 0.12, 0, h, k === 'wood' ? BM.ALL : BM.MOVE, yaw);
    return this.vis(x, z, (g) => g.at(x, 0, z, yaw, (e) => { const n = Math.max(1, Math.round(L / 2.4)); for (let i = 0; i <= n; i++) e.cyl(-L / 2 + (L * i) / n, 0, 0, 0.035, 0.035, h, k === 'wood' ? 'woodOld' : 'steelDark', 6); if (k === 'chain') { for (let p = -L / 2; p < L / 2; p += 0.22) { e.rod(p, 0.05, 0, Math.min(L / 2, p + h * 0.5), h, 0, 0.006, 'steel', 3); e.rod(p, h, 0.005, Math.min(L / 2, p + h * 0.5), 0.05, 0.005, 0.006, 'steel', 3); } e.rod(-L / 2, h, 0, L / 2, h, 0, 0.025, 'steelDark', 6); } else if (k === 'wood') { const m = Math.round(L / 0.16); for (let i = 0; i < m; i++) e.box(-L / 2 + (i + 0.5) * (L / m), h / 2 + (i % 3) * 0.02, 0.02, L / m - 0.012, h, 0.02, S.woodOld); } else if (k === 'iron') { for (let p = -L / 2; p <= L / 2; p += 0.16) e.cyl(p, 0, 0, 0.012, 0.012, h, 'iron', 5); e.box(0, h - 0.15, 0, L, 0.05, 0.03, 'iron'); e.box(0, 0.15, 0, L, 0.05, 0.03, 'iron'); } else { e.box(0, h - 0.03, 0, L, 0.06, 0.08, 'steel'); e.box(0, h / 2, 0, L, 0.05, 0.05, 'steel'); } }));
  }
  at(n: string): Mark { const m = this.d.marks[n]; if (!m) throw new Error(`Úroveň ${this.d.id}: chybí značka ${n}`); return m; }
  done(): LevelData { this.removed = tidy(this.d, this.clear); LevelBuilder.cleaned.set(this.d.id, this.removed); return this.d; }
}
