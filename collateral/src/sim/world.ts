import { hyp } from '../core/math';
import { Rng } from '../core/rng';
import type { ClipId } from '../anim/clips';
import type { WeaponId } from '../data/weapons';
import { PROPS } from '../data/props';
import { Actor, slot, type ActorSpec, type Slot, type Team } from './actor';
import { damage, dmg, blast, fall } from './damage';
import type { Dmg, Ev } from './events';
import { hazardStep, type Hazard, type HazKind } from './hazards';
import type { LevelData } from './leveldata';
import { tick, separate } from './motion';
import { Site } from './site';
import { stepThrown, type Drop, type Thrown } from './things';
import { useTick, usesStep, type Prompt, type Use } from './uses';

export interface Diff { /** násobek utrženého a rozdaného poškození */ in: number; out: number; acc: number; /** kolik nepřátel útočí naráz */ tokens: number; bleedout: number; assist: number; timing: number; permadeath: boolean }
export const DIFFS: Record<'story' | 'pro' | 'final', Diff> = { story: { in: 0.36, out: 1.35, acc: 0.6, tokens: 2, bleedout: 60, assist: 1, timing: 1.4, permadeath: false }, pro: { in: 0.62, out: 1.1, acc: 0.8, tokens: 2, bleedout: 40, assist: 0.6, timing: 1, permadeath: true }, final: { in: 1.1, out: 0.95, acc: 1.05, tokens: 4, bleedout: 25, assist: 0.25, timing: 0.8, permadeath: true } };
export interface WorldStats { kills: number; civ: number; sever: number; fins: number; dealt: number; shots: number; env: number; downs: number; stealth: number; heroKills: number }
export interface Hooks { damage: ((t: Actor, d: Dmg) => Dmg | null | void)[]; death: ((t: Actor, d: Dmg | null) => void)[]; down: ((t: Actor) => void)[]; step: ((dt: number) => void)[]; crewDeath: ((t: Actor, d: Dmg) => boolean) | null; heroHit: ((h: Actor, src: Actor, d: Dmg) => boolean) | null; skill?: (a: Actor, i: number) => void }

/** Svět jedné mise. Pevný krok 60 Hz, žádná grafika, žádný DOM. */
export class World {
  readonly site: Site; readonly rng: Rng; t = 0; n = 0; actors: Actor[] = []; crew: Actor[] = []; ev: Ev[] = []; thrown: Thrown[] = []; drops: Drop[] = []; hazards: Hazard[] = []; uses: Use[] = []; readonly on: Hooks = { damage: [], death: [], down: [], step: [], crewDeath: null, heroHit: null }; readonly st: WorldStats = { kills: 0, civ: 0, sever: 0, fins: 0, dealt: 0, shots: 0, env: 0, downs: 0, stealth: 0, heroKills: 0 };
  /** postavy řízené hráči */ players: Actor[] = []; /** co nabízí klávesa E každému hráči */ prompts: (Prompt | null)[] = []; private wars = new Set<string>(); private peace = new Set<string>(); private timers: { t: number; f: () => void }[] = []; combat = 0; tokens = 0; shooters = 0; frozen = false; private aid = 0; /** zastavený čas: hýbou se jen vybraní */ stopFor: ReadonlySet<Actor> | null = null; quiet = 0; dark = new Map<string, number>(); cine = false; /** poslední použité schopnosti, čte je Encore */ lastOps: { t: number; o: import('../data/ops').Op; a: Actor }[] = []; onSummon: ((a: Actor, who: string, n: number, t: number, fx: string) => void) | null = null; order: { k: 'follow' | 'hold' | 'attack' | 'use'; a?: Actor; u?: Use; x: number; z: number; t: number } = { k: 'follow', x: 0, z: 0, t: 0 }; lastNoise = { x: 0, z: 0, r: 0, t: -99 };
  constructor(readonly level: LevelData, readonly diff: Diff, seed: number | string = 1) { this.site = new Site(level); this.rng = new Rng(seed); this.site.onEv = (e) => { this.emit({ k: 'site', what: e.k, i: e.i, x: e.x, y: e.y, z: e.z, dx: e.dx, dz: e.dz, s: e.what }); if (e.k === 'glass') this.noise(e.x, e.z, 16, null); if (e.k === 'prop' && e.what === 'break') this.onBreak(e.i); }; }
  emit(e: Ev): void { this.ev.push(e); }
  add(s: ActorSpec): Actor { const a = new Actor(s); a.id = ++this.aid; a.y = a.gy = this.site.sp.ground(a.x, a.z, a.y + 0.6, 0.6) > -1e8 ? this.site.sp.ground(a.x, a.z, a.y + 0.6, 0.6) : a.y; if (a.drone) a.y += 2.2; this.actors.push(a); return a; }
  remove(a: Actor): void { if (a.gone) return; this.release(a); if (a.heldBy) this.release(a.heldBy); a.gone = true; this.emit({ k: 'remove', a }); const i = this.actors.indexOf(a); if (i >= 0) this.actors.splice(i, 1); const c = this.crew.indexOf(a); if (c >= 0) this.crew.splice(c, 1); }
  get lead(): Actor { return this.players[0] ?? this.crew[0]!; }
  war(a: Team, b: Team): void { this.wars.add(a + '|' + b); this.wars.add(b + '|' + a); this.peace.delete(a + '|' + b); this.peace.delete(b + '|' + a); }
  truce(a: Team, b: Team): void { this.peace.add(a + '|' + b); this.peace.add(b + '|' + a); this.wars.delete(a + '|' + b); this.wars.delete(b + '|' + a); }
  hostile(a: Actor, b: Actor): boolean { if (a.team === b.team || a.ignore || b.ignore) return false; const k = a.team + '|' + b.team; if (this.peace.has(k)) return false; if (this.wars.has(k)) return true; if (a.team === 'civ' || b.team === 'civ' || a.team === 'none' || b.team === 'none') return false; return a.team === 'crew' || b.team === 'crew' || a.team === 'dead' || b.team === 'dead'; }
  /** Může tahle rána někoho trefit? Parta sebe ne, civilisty ano. */
  canHurt(a: Actor, b: Actor): boolean { if (a === b || b.ignore) return false; if (a.team === b.team) return a.team === 'dead' ? false : b.st === 'dead' && a.team === 'crew'; if (this.hostile(a, b)) return true; return a.team === 'crew' ? b.team === 'civ' : b.team === 'civ' && this.rng.chance(0.3); }
  aware(a: Actor): number { return a.data.aw ?? (a.brain ? 0 : 1); }
  accuracy(a: Actor): number { if (a.team === 'crew') return 0.85; const t = a.a?.tgt; const mv = t ? hyp(t.vx, t.vz) : 0; return (a.data.acc ?? 0.5) * this.diff.acc * (1 - Math.min(0.45, mv * 0.07)) * (a.blindT > 0 ? 0.2 : 1) * (a.st === 'wounded' ? 0.6 : 1); }
  later(t: number, f: () => void): void { this.timers.push({ t: this.t + t, f }); }
  noise(x: number, z: number, r: number, src: Actor | null): void { if (r <= 0.5) return; r *= 1 - this.quiet; if (src?.team === 'crew' && r > 6) this.lastNoise = { x, z, r, t: this.t }; for (const a of this.actors) { if (!a.brain?.alert || !a.able || a.team === src?.team) continue; const d = hyp(a.x - x, a.z - z); if (d < r) a.brain.alert(a, null, x, z, (1 - d / r) * (r > 20 ? 1 : 0.7)); } }
  alertDeath(t: Actor): void { for (const a of this.actors) if (a !== t && a.able && a.brain?.alert && a.team === t.team && hyp(a.x - t.x, a.z - t.z) < 12 && this.sees(a, t, 12)) a.brain.alert(a, t.lastBy, t.x, t.z, 0.8); }
  /** Vidí a na b? Bere v úvahu zorné pole, světlo a překážky. */
  sees(a: Actor, b: Actor, range = 30, fov = -0.1): boolean { const dx = b.x - a.x, dz = b.z - a.z, d = hyp(dx, dz); if (d > range || a.blindT > 0.5) return false; if (d > 1.2 && (dx * Math.sin(a.yaw) + dz * Math.cos(a.yaw)) / d < fov) return false; const sm = this.hazards.some((h) => h.k === 'smoke' && segNear(a.x, a.z, b.x, b.z, h.x, h.z) < h.r * 0.8); if (sm && d > 1.6) return false; return this.site.sp.los(a.x, a.eye(), a.z, b.x, b.y + (b.crouch > 0.5 || b.st === 'down' ? 0.75 : 1.45) * b.scaleK, b.z, 2); }
  damage(t: Actor, d: Partial<Dmg> & { amt: number; type: Dmg['type'] }): boolean { return damage(this, t, dmg({ x: t.x, y: t.y + 1.1, z: t.z, ...d })); }
  kill(t: Actor, d: Partial<Dmg> = {}): void { t.essential = false; t.noHurt = false; damage(this, t, dmg({ amt: 9999, type: 'power', force: 40, x: t.x, y: t.y + 1.1, z: t.z, noBlock: true, fin: true, ...d })); }
  boom(x: number, y: number, z: number, r: number, p: number, src: Actor | null = null, kind: 'fire' | 'gas' | 'power' | 'flash' = 'fire'): void { blast(this, x, y, z, r, p, src, kind); }
  down(t: Actor): void { fall(this, t); }
  hazard(k: HazKind, x: number, y: number, z: number, r: number, t: number, src: Actor | null = null, str = 1): Hazard { const near = this.hazards.find((h) => h.k === k && hyp(h.x - x, h.z - z) < r * 0.5 && Math.abs(h.y - y) < 1); if (near && t < 900) { near.t = Math.max(near.t, t); near.r = Math.max(near.r, r); return near; } const h: Hazard = { id: ++this.n, k, x, y, z, r, t, T: t, src, str, tick: 0 }; this.hazards.push(h); return h; }
  throwIt(o: Omit<Thrown, 'id' | 'spin' | 'dead'>): Thrown { const t: Thrown = { ...o, id: ++this.n, spin: 0, dead: false }; this.thrown.push(t); return t; }
  dropWeapon(s: Slot, x: number, y: number, z: number): void { if (s.id === 'fists' || s.id === 'claws' || s.id === 'teeth' || s.id === 'bone' || s.id === 'fistsBig') return; const a = this.rng.next() * 6.28; this.drops.push({ id: ++this.n, k: 'weapon', s: { ...s, res: Math.min(s.res, (s.g?.mag ?? 0) * 1) }, x: x + Math.sin(a) * 0.4, y, z: z + Math.cos(a) * 0.4, yaw: a, n: 1, t: this.t }); }
  drop(k: Drop['k'], x: number, z: number, n = 1, y = 0): Drop { const d: Drop = { id: ++this.n, k, s: null, x, y, z, yaw: this.rng.next() * 6, n, t: this.t }; this.drops.push(d); return d; }
  addUse(o: Partial<Use> & { id: string; x: number; z: number; label: string; on: (a: Actor) => void }): Use { const u: Use = { y: 0, r: 1.5, hold: 0, who: null, show: null, once: true, clip: 'use', prog: 0, off: false, env: false, obj: false, by: null, ...o }; this.uses = this.uses.filter((q) => q.id !== u.id); this.uses.push(u); return u; }
  dropUse(id: string): void { this.uses = this.uses.filter((u) => u.id !== id); }
  release(a: Actor): void { const h = a.held; if (h) { a.held = null; h.heldBy = null; h.loop = ''; if (h.st !== 'dead' && h.alive) h.setAct('hit_b', 'hit', 0.4); } }
  bark(a: Actor, id: string): void { if (a.speakT > 0 || !a.alive) return; a.speakT = 2.2; this.emit({ k: 'bark', a, id }); }
  wetAt(x: number, z: number): boolean { return (this.level.mood.wet ?? 0) > 0.6 && this.site.sp.floorMat(x, z, 0) === 'asphalt' || this.hazards.some((h) => (h.k === 'water' || h.k === 'electric') && hyp(h.x - x, h.z - z) < h.r); }
  slickAt(x: number, y: number, z: number): number { let k = 0; for (const h of this.hazards) if (h.k === 'slick' && Math.abs(h.y - y) < 1 && hyp(h.x - x, h.z - z) < h.r) k = Math.max(k, h.str); return k; }
  /** Nejbližší živý nepřítel. */
  foe(a: Actor, range = 40, see = false): Actor | null { let b: Actor | null = null, bd = range; for (const t of this.actors) { if (t === a || !t.alive || t.ghost || !this.hostile(a, t) || t.st === 'down') continue; const d = a.dist(t) + Math.abs(t.y - a.y) * 2 + (t.st === 'wounded' ? 6 : 0); if (d < bd && (!see || this.sees(a, t, range, -1))) { bd = d; b = t; } } return b; }
  foesOfCrew(a: Actor): boolean { const c = this.crew[0]; return !!c && this.hostile(a, c); }
  foes(): Actor[] { const c = this.crew[0]; return c ? this.actors.filter((a) => a.alive && this.hostile(c, a)) : []; }
  by(tag: string): Actor | undefined { return this.actors.find((a) => a.tag === tag); }
  group(tag: string): Actor[] { return this.actors.filter((a) => a.tag === tag && a.alive); }
  give(a: Actor, id: WeaponId, res = 0): void { a.give(slot(id, res)); }
  act(a: Actor, id: ClipId, d: number): void { a.setAct(id, 'cine', d); }
  /** Zásah nezranitelného hrdiny: okamžitá odveta. */
  heroHit(h: Actor, src: Actor, d: Dmg): void { if (this.on.heroHit && this.on.heroHit(h, src, d)) return; this.emit({ k: 'hero', hero: h, victim: src, id: h.kind }); }
  private onBreak(i: number): void { const s = this.site.props[i]!; const def = PROPS[s.p.def] as import('../data/propdef').PropDef; const { x, y, z } = s.p; if (def.boom) this.later(0.06, () => this.boom(x, y + 0.6, z, def.boom!.r, def.boom!.p)); if (def.spill === 'fire') this.hazard('fire', x, y, z, 1.7, 14); else if (def.spill === 'acid') this.hazard('acid', x, y, z, 2, 16); else if (def.spill === 'steam') this.hazard('steam', x, y, z, 1.8, 7); else if (def.spill === 'water') this.hazard('water', x, y, z, 2.6, 60); else if (def.spill === 'oil') this.hazard('slick', x, y, z, 2.2, 60, null, 0.85); this.noise(x, z, 14, null); }
  step(dt: number): void {
    this.t += dt; if (this.frozen) return; this.site.step(dt); for (let i = this.timers.length - 1; i >= 0; i--) if (this.timers[i]!.t <= this.t) { const [q] = this.timers.splice(i, 1); q!.f(); } this.tokens = 0; this.shooters = 0; for (const a of this.actors) if (a.team !== 'crew' && a.a?.k === 'atk') this.tokens++;
    const list = [...this.actors]; const stop = this.stopFor; for (const a of list) if (!a.gone && (!stop || stop.has(a)) && a.brain && a.ctl < 0) a.brain.think(a, dt); for (const a of list) if (!a.gone && (!stop || stop.has(a))) tick(this, a, dt); for (let i = 0; i < this.players.length; i++) { const a = this.players[i]; this.prompts[i] = a && !a.gone && a.ctl >= 0 && !this.cine ? useTick(this, a) : null; } separate(this); if (!stop) { stepThrown(this, dt); hazardStep(this, dt); } usesStep(this, dt); for (const f of this.on.step) f(dt); this.combat = Math.max(0, this.combat - dt); if (this.level.mood.rain) for (const a of this.actors) if (a.bloodOn > 0.05 && this.level.mood.room === 'street') a.bloodOn = Math.max(0.05, a.bloodOn - dt * 0.004 * this.level.mood.rain);
  }
}
const segNear = (ax: number, az: number, bx: number, bz: number, px: number, pz: number): number => { const dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz; const t = l > 0 ? Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / l)) : 0; return hyp(px - ax - dx * t, pz - az - dz * t); };
export { slot };
