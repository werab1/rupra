import { FOES, isFoe, type FoeDef, type FoeId } from '../data/foes';
import { KITS, MEMBERS, type KitId } from '../data/kits';
import type { WeaponId } from '../data/weapons';
import { Foe } from './ai';
import { slot, type Actor, type ActorSpec, type Slot, type Team } from './actor';
import { Civ, Mate } from './mate';
import type { World } from './world';

const isKit = (id: string): id is KitId => Object.prototype.hasOwnProperty.call(KITS, id);
/** Nastaví postavě schopnosti hrdiny nebo člena party. */
export function equipKit(a: Actor, id: KitId): void { const k = KITS[id]; a.skills = [k.sk[0] ?? null, k.sk[1] ?? null, k.sk[2] ?? null]; a.basic = k.basic ?? null; a.float = k.float ?? 0; }
export interface FoeOpt { yaw?: number; tag?: string; y?: number; route?: readonly (readonly [number, number])[]; hold?: boolean; calm?: boolean; alert?: boolean; team?: Team; weapons?: WeaponId[]; look?: string; hp?: number; vision?: number; leash?: number; name?: string; loop?: Actor['loop'] }
/** Přidá nepřítele podle archetypu. */
export function foe(w: World, id: FoeId, x: number, z: number, o: FoeOpt = {}): Actor {
  const d: FoeDef = FOES[id]; const s: ActorSpec = { look: o.look ?? d.look[Math.floor(w.rng.next() * d.look.length)]!, kind: id, name: o.name ?? id, team: o.team ?? d.team, x, z, y: o.y ?? 0, yaw: o.yaw ?? 0, hp: o.hp ?? d.hp, poise: d.poise, armor: d.armor, weapons: [...(o.weapons ?? d.weapons)], tag: o.tag ?? '', h: d.h ?? 1.74 + (w.rng.next() - 0.4) * 0.12, scale: d.scale ?? 1, run: d.run ?? 5, dog: d.dog, drone: d.drone }; const a = w.add(s); a.float = d.float ?? 0; const b = new Foe(w, a, d); b.route = o.route ?? null; b.hold = !!o.hold; b.calm = !!o.calm; if (o.vision) b.vision = o.vision; b.leash = o.leash ?? 0; a.brain = b; if (o.loop) { a.loop = o.loop; a.still = true; } if (id.startsWith('cape_')) capeKit(a, id); if (o.alert) wake(w, a); return a;
}
function capeKit(a: Actor, id: string): void { const m: Record<string, [string, string]> = { cape_spark: ['mis_fine', 'mis_rule'], cape_brick: ['her_smash', 'sir_ram'], cape_wind: ['rus_doors', 'app_rise'] }; const l = m[id]; if (l) a.skills = [SK.get(l[0]) ?? null, SK.get(l[1]) ?? null, null]; }
import { SKILLS as SK } from '../data/kits';
/** Hrdina jako nepřítel. exposed = jde zranit. */
export function hero(w: World, id: KitId, x: number, z: number, o: FoeOpt & { exposed?: boolean; boss?: boolean } = {}): Actor { const k = KITS[id]; const d: FoeDef = { look: [o.look ?? id], team: 'hero', hp: k.hp, poise: k.poise, armor: k.armor, weapons: [k.weapon], style: 'boss', acc: 0.7, voice: id, grit: true }; const a = w.add({ look: o.look ?? id, kind: id, name: id, team: o.team ?? 'hero', x, z, y: o.y ?? 0, yaw: o.yaw ?? 0, hp: o.hp ?? k.hp, poise: k.poise, armor: k.armor, weapons: [k.weapon], tag: o.tag ?? id, h: k.h, scale: k.scale ?? 1, run: k.run, hero: k.tier === 1 }); a.exposed = o.exposed ?? k.tier !== 1; equipKit(a, id); const b = new Foe(w, a, d); b.calm = !!o.calm; b.hold = !!o.hold; b.route = o.route ?? null; b.vision = o.vision ?? 30; b.leash = o.leash ?? 0; a.brain = b; if (o.loop) { a.loop = o.loop; a.still = true; } if (o.alert) wake(w, a); return a; }
/** Okamžitě pustí nepřítele do boje. */
export function wake(w: World, a: Actor, t?: Actor): void { if (a.brain instanceof Foe) { a.brain.calm = false; a.still = false; if (a.loop && !a.data.keepf) a.loop = ''; const q = t ?? w.foe(a, 80) ?? w.lead; if (q) a.brain.alert(a, q, q.x, q.z, 1); } }
export interface MemberOpt { x: number; z: number; y?: number; yaw?: number; weapons?: (WeaponId | Slot)[]; hp?: number; bandages?: number; look?: string; ctl?: number }
/** Přidá člena party nebo hranou postavu. */
export function member(w: World, id: string, o: MemberOpt): Actor { const k = isKit(id) ? KITS[id] : KITS.theo; const a = w.add({ look: o.look ?? id, kind: id, name: id, team: 'crew', x: o.x, z: o.z, y: o.y ?? 0, yaw: o.yaw ?? 0, hp: k.hp, armor: k.armor, poise: k.poise, h: k.h, scale: k.scale ?? 1, run: k.run, weapons: o.weapons ?? [slot(k.weapon, 60)], dog: id === 'clause', tag: id }); if (o.hp !== undefined) a.hp = Math.max(20, a.maxHp * o.hp); a.bandages = o.bandages ?? 1; if (isKit(id)) equipKit(a, id); w.crew.push(a); if (o.ctl !== undefined && o.ctl >= 0) { a.ctl = o.ctl; w.players[o.ctl] = a; } a.brain = new Mate(w, w.crew.length); return a; }
/** Obyčejný člověk. */
export function civ(w: World, look: string, x: number, z: number, o: { yaw?: number; y?: number; tag?: string; loop?: Actor['loop']; mode?: Civ['mode']; name?: string; hp?: number; h?: number; brave?: boolean; still?: boolean; team?: Team; essential?: boolean } = {}): Actor { const a = w.add({ look, kind: o.tag ?? look, name: o.name ?? o.tag ?? look, team: o.team ?? 'civ', x, z, y: o.y ?? 0, yaw: o.yaw ?? 0, hp: o.hp ?? 60, armor: 'none', poise: 30, h: o.h ?? 1.68 + w.rng.next() * 0.14, run: 4.8, weapons: ['fists'], tag: o.tag ?? '' }); const b = new Civ(w, a); if (o.loop) { b.pose = o.loop; a.loop = o.loop; } if (o.mode) b.mode = o.mode; b.brave = !!o.brave; a.still = !!o.still; a.essential = !!o.essential; a.brain = b; return a; }
/** Zapojí přivolávání: drony, mrtvé, kopie, příznivce. */
export function wireSummons(w: World): void {
  w.onSummon = (a, who, n, t, fx) => {
    for (let i = 0; i < n; i++) { const an = w.rng.next() * 6.28; let x = a.x + Math.sin(an) * 1.8, z = a.z + Math.cos(an) * 1.8; const q = w.site.nav.node(x, a.y, z, 3); if (q >= 0) { const p = w.site.nav.pos(q); x = p[0]!; z = p[2]!; }
      if (who === 'risen') { const c = w.actors.filter((o) => o.st === 'dead' && !o.gone && !o.data.risen && !o.dog && !o.drone && !o.body.p[1]!.gone && o.dist(a) < 20)[0]; if (c) { raise(w, c, a.team === 'crew' ? 'crew' : 'dead', t); continue; } }
      if (who === 'dronepal') { const d = foe(w, 'drone', x, z, { team: a.team, y: a.y }); d.hp = d.maxHp = 45; d.data.owner = a.id; d.name = 'dronepal'; d.look = 'dronepal'; wake(w, d); if (t) w.later(t, () => { if (d.alive) { w.emit({ k: 'fx', id: 'spark', x: d.x, y: d.y, z: d.z }); w.remove(d); } }); continue; }
      const id = isFoe(who) ? who : 'follower'; const e = foe(w, id, x, z, { team: a.team === 'crew' ? 'crew' : FOES[id].team === 'halcyon' ? a.team : a.team === 'hero' ? 'hero' : a.team, y: a.y, look: who === 'decoy' ? a.look : undefined }); e.data.owner = a.id; e.data.sum = 1; w.emit({ k: 'power', a, id: fx, x: e.x, y: e.y, z: e.z, r: 1, t: 0.5 }); wake(w, e); if (t) w.later(t, () => { if (e.alive) { w.emit({ k: 'fx', id: 'vanish', x: e.x, y: e.y + 1, z: e.z, a: e }); w.remove(e); } }); }
  };
}
/** Vzkřísí tělo i se všemi ranami. */
export function raise(w: World, c: Actor, team: Team, t = 40): void { c.data.risen = 1; c.st = 'ok'; c.hp = c.maxHp = 70; c.bleed = 0; c.burn = 0; c.team = team; c.loop = ''; c.stiff = 0.7; c.sway = 0.8; c.data.wm = 0; c.data.kd = 0; c.noHurt = false; for (const i of [4, 5] as const) if (!c.body.p[i]!.gone) c.body.p[i]!.bone = Math.max(c.body.p[i]!.bone, 20); c.syncLimp(); c.slots.length = 0; c.give(slot('claws')); const b = new Foe(w, c, FOES.risen); c.brain = b; c.setAct('getup_f', 'getup', 1.6, { cancel: 1 }); if (!c.body.canStand) c.loop = 'crawl'; w.emit({ k: 'fx', id: 'raise', x: c.x, y: c.y, z: c.z, a: c }); w.later(1.7, () => { if (c.alive) wake(w, c); }); if (t < 900) w.later(t, () => { if (c.alive) w.kill(c, { type: 'power' }); }); }
export { MEMBERS };
