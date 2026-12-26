import { hyp } from '../core/math';
import { PROPS } from '../data/props';
import type { PropDef } from '../data/propdef';
import { Nav } from './nav';
import { BM, Space, type Col } from './space';
import type { DoorDef, GlassDef, LevelData, PropPlace } from './leveldata';

export interface Door { i: number; d: DoorDef; open: number; to: number; dir: number; locked: boolean; broken: boolean; hp: number; col: Col }
export interface Glass { i: number; d: GlassDef; hp: number; broken: boolean; /** 0 čisté .. 1 zašpiněné */ dirt: number; col: Col }
export interface Mover { x: number; y: number; z: number; yaw: number; pitch: number; roll: number; off: boolean }
export interface PropState { i: number; p: PropPlace; def: PropDef; hp: number; broken: boolean; gone: boolean; cols: Col[] }
export interface Cover { x: number; y: number; z: number; /** směr od krytu ven */ nx: number; nz: number; low: boolean }
export interface SiteEv { k: 'door' | 'glass' | 'prop'; i: number; x: number; y: number; z: number; dx: number; dz: number; what: string }

/** Živý stav úrovně: kolize, dveře, skla, rekvizity, světla, krytí. */
export class Site {
  readonly sp: Space; readonly nav: Nav; readonly doors: Door[] = []; readonly glass: Glass[] = []; readonly props: PropState[] = []; readonly covers: Cover[] = []; readonly light = new Map<string, number>(); onEv: (e: SiteEv) => void = () => undefined;
  constructor(readonly d: LevelData) {
    const [x0, z0, x1, z1] = d.bounds; const sp = (this.sp = new Space(x0, z0, x1, z1)); sp.floors = [...d.floors]; for (const c of d.cols) sp.add(c.x, c.z, c.w, c.d, c.y0, c.y1, c.f, c.yaw);
    const T = 0.3; sp.add((x0 + x1) / 2, z0 - T, x1 - x0 + 2, 0.6, -5, 40, BM.MOVE); sp.add((x0 + x1) / 2, z1 + T, x1 - x0 + 2, 0.6, -5, 40, BM.MOVE); sp.add(x0 - T, (z0 + z1) / 2, 0.6, z1 - z0 + 2, -5, 40, BM.MOVE); sp.add(x1 + T, (z0 + z1) / 2, 0.6, z1 - z0 + 2, -5, 40, BM.MOVE);
    d.props.forEach((p, i) => { const def: PropDef = PROPS[p.def]; const s: PropState = { i, p, def, hp: def.hp ?? Infinity, broken: false, gone: false, cols: [] }; this.props.push(s); this.addCols(s); });
    d.glass.forEach((g, i) => { const col = sp.add(g.x, g.z, g.w, 0.08, g.y0, g.y0 + g.h, BM.MOVE | BM.SHOT | BM.GLASS, g.yaw, 'glass', i); this.glass.push({ i, d: g, hp: g.hp, broken: false, dirt: 0, col }); });
    d.doors.forEach((g, i) => { const col = sp.add(g.x, g.z, g.w, 0.1, g.y, g.y + g.h, BM.ALL | (g.locked ? 0 : BM.DOOR), g.yaw, 'door', i); this.doors.push({ i, d: g, open: 0, to: 0, dir: 1, locked: g.locked, broken: false, hp: g.kind === 'steel' ? 400 : g.kind === 'roll' ? 300 : 60, col }); });
    this.nav = new Nav(sp); this.findCovers();
  }
  private addCols(s: PropState): void {
    const { p, def, i } = s; if (p.noCol || def.solid === false) return; const c = Math.cos(p.yaw), n = Math.sin(p.yaw); const list = def.cols ?? ([[0, 0, 0, def.size[0], def.size[1], def.size[2]]] as const);
    for (const [x, y0, z, w, h, d] of list) { const o = p.o; const ww = (o.w && !def.cols ? o.w : w) * p.s, hh = (o.h && !def.cols ? o.h : h) * p.s, dd = (o.d && !def.cols ? o.d : d) * p.s; if (hh < 0.22 && !def.top) continue; let f: number = BM.MOVE | BM.SHOT; if (hh + y0 > 1.45 && !def.see) f |= BM.SIGHT; if (def.top) f |= BM.TOP; s.cols.push(this.sp.add(p.x + (x * c + z * n) * p.s, p.z + (-x * n + z * c) * p.s, ww, dd, p.y + y0 * p.s, p.y + y0 * p.s + hh, f, p.yaw, 'prop', i)); }
  }
  private findCovers(): void {
    const sp = this.sp; for (const c of sp.cols) {
      if (!(c.f & BM.MOVE) || !(c.f & BM.SHOT) || c.kind === 'glass' || c.kind === 'door') continue; const h = c.y1 - c.y0; if (h < 0.75 || c.y0 > 3) continue; const low = h < 1.5; const wide = Math.max(c.hx, c.hz); if (wide < 0.3) continue;
      const put = (lx: number, lz: number, nx: number, nz: number) => { const x = c.x + lx * c.c + lz * c.s, z = c.z - lx * c.s + lz * c.c; if (sp.free(x, z, c.y0, 0.3)) { const y = sp.ground(x, z, c.y0 + 0.3); if (Math.abs(y - c.y0) < 0.4) this.covers.push({ x, y, z, nx: nx * c.c + nz * c.s, nz: -nx * c.s + nz * c.c, low }); } };
      const o = 0.46; if (low) { const n = Math.max(1, Math.round(c.hx / 0.9)), m = Math.max(1, Math.round(c.hz / 0.9)); if (c.hx < 9 && c.hz < 9) { for (let i = 0; i < n; i++) { const u = n > 1 ? -c.hx + ((i + 0.5) * 2 * c.hx) / n : 0; put(u, c.hz + o, 0, 1); put(u, -c.hz - o, 0, -1); } for (let i = 0; i < m; i++) { const u = m > 1 ? -c.hz + ((i + 0.5) * 2 * c.hz) / m : 0; put(c.hx + o, u, 1, 0); put(-c.hx - o, u, -1, 0); } } }
      else if (c.hx < 12 && c.hz < 12) for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const) { put(sx * (c.hx - 0.15), sz * (c.hz + o), 0, sz); put(sx * (c.hx + o), sz * (c.hz - 0.15), sx, 0); }
    }
  }
  /** Otevře nebo zavře dveře. from = odkud se otevírá (kvůli směru křídla). */
  door(i: number, open: boolean, fx = 0, fz = 0): boolean { const q = this.doors[i]!; if (q.broken || (open && q.locked)) return false; if (open && q.to === 0) { const d = q.d; q.dir = (fx - d.x) * Math.sin(d.yaw) + (fz - d.z) * Math.cos(d.yaw) > 0 ? -1 : 1; } const n = open ? 1 : 0; if (q.to === n) return false; q.to = n; this.onEv({ k: 'door', i, x: q.d.x, y: q.d.y + 1, z: q.d.z, dx: 0, dz: 0, what: open ? 'open' : 'close' }); return true; }
  unlock(tag: string | number): void { for (const q of this.doors) if (q.i === tag || (typeof tag === 'string' && tag && q.d.tag === tag)) { if (!q.locked) continue; q.locked = false; q.col.f |= BM.DOOR; this.renav(q.col); this.onEv({ k: 'door', i: q.i, x: q.d.x, y: q.d.y + 1, z: q.d.z, dx: 0, dz: 0, what: 'unlock' }); } }
  lock(tag: string | number): void { for (const q of this.doors) if (q.i === tag || (typeof tag === 'string' && tag && q.d.tag === tag)) { if (q.broken) continue; q.locked = true; q.to = 0; q.open = 0; q.col.on = true; q.col.f &= ~BM.DOOR; this.renav(q.col); this.onEv({ k: 'door', i: q.i, x: q.d.x, y: q.d.y + 1, z: q.d.z, dx: 0, dz: 0, what: 'lock' }); } }
  breakDoor(i: number, dx = 0, dz = 1): void { const q = this.doors[i]!; if (q.broken) return; q.broken = true; q.locked = false; q.col.on = false; this.renav(q.col); this.onEv({ k: 'door', i, x: q.d.x, y: q.d.y + 1, z: q.d.z, dx, dz, what: 'break' }); }
  doorByTag(tag: string): Door | undefined { return this.doors.find((q) => q.d.tag === tag); }
  propsBy(tag: string): PropState[] { return this.props.filter((q) => q.p.tag === tag && !q.gone); }
  breakGlass(i: number, dx = 0, dz = 1): void { const g = this.glass[i]!; if (g.broken) return; g.broken = true; g.col.on = false; if (g.d.y0 < 0.45) this.renav(g.col); this.onEv({ k: 'glass', i, x: g.d.x, y: g.d.y0 + g.d.h / 2, z: g.d.z, dx, dz, what: 'break' }); }
  breakProp(i: number, dx = 0, dz = 1): void { const s = this.props[i]!; if (s.broken || s.gone) return; s.broken = true; for (const c of s.cols) c.on = false; for (const c of s.cols) this.renav(c); this.onEv({ k: 'prop', i, x: s.p.x, y: s.p.y + s.def.size[1] / 2, z: s.p.z, dx, dz, what: 'break' }); }
  /** Odstraní rekvizitu beze zbytku (sebrání, posun). */
  /** pohyblivé rekvizity: tramvaj, plošina, lustr */ readonly mov = new Map<number, Mover>();
  /** Udělá z označené rekvizity věc, kterou hýbe skript. Kolize zůstává jen tam, kde stála. */
  mover(tag: string): Mover { const i = this.props.findIndex((s) => s.p.tag === tag && !s.gone); if (i < 0) throw new Error(`${this.d.id}: chybí rekvizita ${tag}`); let q = this.mov.get(i); if (!q) { const p = this.props[i]!.p; q = { x: p.x, y: p.y, z: p.z, yaw: p.yaw, pitch: 0, roll: 0, off: false }; this.mov.set(i, q); } return q; }
  removeProp(i: number): void { const s = this.props[i]!; if (s.gone) return; s.gone = true; for (const c of s.cols) { c.on = false; this.renav(c); } this.onEv({ k: 'prop', i, x: s.p.x, y: s.p.y, z: s.p.z, dx: 0, dz: 0, what: 'remove' }); }
  /** Poškodí to, do čeho se trefila rána. Vrací materiál dopadu. */
  hitCol(c: Col, dmg: number, dx: number, dz: number): string {
    if (c.kind === 'glass') { const g = this.glass[c.ref]!; g.hp -= dmg; if (g.hp <= 0) this.breakGlass(c.ref, dx, dz); return 'glass'; }
    if (c.kind === 'door') { const q = this.doors[c.ref]!; q.hp -= dmg; if (q.hp <= 0) this.breakDoor(c.ref, dx, dz); return q.d.kind === 'steel' || q.d.kind === 'roll' ? 'metal' : 'wood'; }
    if (c.kind === 'prop') { const s = this.props[c.ref]!; if (Number.isFinite(s.hp)) { s.hp -= dmg; if (s.hp <= 0) this.breakProp(c.ref, dx, dz); } return s.def.mat; }
    return 'stone';
  }
  setLight(tag: string, k: number): void { this.light.set(tag, k); }
  renav(c: Col): void { const ex = Math.abs(c.c) * c.hx + Math.abs(c.s) * c.hz, ez = Math.abs(c.s) * c.hx + Math.abs(c.c) * c.hz; this.nav?.rebuildRect(c.x - ex - 0.4, c.z - ez - 0.4, c.x + ex + 0.4, c.z + ez + 0.4); }
  step(dt: number): void { for (const q of this.doors) { if (q.broken || q.open === q.to) continue; const v = q.d.kind === 'roll' ? 0.8 : 3.4; q.open = q.to > q.open ? Math.min(q.to, q.open + dt * v) : Math.max(q.to, q.open - dt * v); q.col.on = q.open < 0.45; } }
  /** Světlost místa pro plížení: 0 tma .. 1 plné světlo. */
  lum(x: number, y: number, z: number): number { let s = 0.12 + this.d.mood.amb[1] * 0.35 + (this.d.mood.sun ? 0.5 : 0); for (const l of this.d.lights) { const k = this.light.get(l.tag) ?? 1; if (k <= 0) continue; const d = Math.sqrt((l.x - x) ** 2 + (l.y - y - 1) ** 2 + (l.z - z) ** 2); if (d < l.r) s += ((l.i * k) / 26) * (1 - d / l.r) ** 2 * 1.6; } return Math.min(1, s); }
  inZone(n: string, x: number, y: number, z: number, m = 0): boolean { const q = this.d.zones[n]; return !!q && x >= q.x0 - m && x <= q.x1 + m && z >= q.z0 - m && z <= q.z1 + m && y >= q.y0 - 0.6 && y <= q.y1; }
  dist(ax: number, az: number, bx: number, bz: number): number { return hyp(ax - bx, az - bz); }
}
