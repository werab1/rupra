import type { Actor } from '../sim/actor';
import type { HeroId, KitId } from '../data/kits';
import { GraftMini } from './minis/graft';
import type { FoeId } from '../data/foes';
import type { Gen, Mission, Spot } from '../sim/mission';
import { wake } from '../sim/spawn';
import { hyp, sat } from '../core/math';
import { revive, type Use } from '../sim/uses';

/** Skupina obyčejných lidí. Vzhledů je málo, ať se rychle načtou; rozestavení určují body nebo zóna. */
export function crowd(m: Mission, tag: string, kind: string, n: number, where: readonly Spot[] | string, o: { mode?: 'stand' | 'wander' | 'cower' | 'flee'; loop?: Actor['loop']; variety?: number; yaw?: number; first?: number; look?: Spot } = {}): Actor[] {
  const out: Actor[] = []; const v = o.variety ?? 5; for (let i = 0; i < n; i++) { let p: Spot; if (typeof where === 'string') { const z = m.level.zones[where]; if (!z) throw new Error(`${m.level.id}: chybí zóna ${where}`); let x = 0, y = 0; for (let k = 0; k < 14; k++) { x = m.rng.range(z.x0, z.x1); y = m.rng.range(z.z0, z.z1); if (out.every((a) => hyp(a.x - x, a.z - y) > 0.75) && m.w.site.sp.free(x, y, Math.max(0, z.y0 + 1), 0.35)) break; } p = { x, z: y, y: Math.max(0, z.y0 + 1), yaw: o.yaw ?? m.rng.range(-3, 3) }; } else { const q = m.at(where[i % where.length]!); p = { ...q, yaw: o.yaw ?? q.yaw }; }
    const a = m.npc(`${tag}${i}`, `${kind}_${(o.first ?? 1) + (i % v)}`, p, { mode: o.mode, loop: o.loop }); if (o.look) m.lookAt(a, o.look); out.push(a); } return out;
}
export interface Way { id: string; gen: () => Gen }
/** Velký cíl má několik postupů. Stačí splnit need z nich, pak je hrdina zranitelný. */
export function* ways(m: Mission, a: Actor, l: readonly Way[], need = l.length): Gen<string[]> {
  const done: string[] = []; const steps = l.map((w) => ({ text: m.t9('way.' + w.id), on: false })); m.boss = { a, steps }; const dm = a.dmgMul; a.dmgMul = dm * 0.35; const th = l.map((w, i) => m.fork((function* (): Gen { yield* w.gen(); steps[i]!.on = true; done.push(w.id); m.vars['way_' + w.id] = true; m.sfx('taskdone'); })(), 'way')); yield () => done.length >= need; for (const t of th) if (!t.end) { t.end = true; t.g.return(undefined); } for (const t of m.tasks) if (!t.done && l.some((w) => t.id.startsWith('w_' + w.id))) m.end(t); a.dmgMul = dm * 0.6; a.exposed = true; m.toast('hero_open'); m.sfx('crack', a); return done;
}
/** Boj s hrdinou, který už jde zranit. Skončí, když klesne na kolena. */
export function* beat(m: Mission, a: Actor, o: { id?: string; at?: number; phases?: [number, () => Gen | void][] } = {}): Gen {
  if (!m.boss || m.boss.a !== a) m.boss = { a, steps: m.boss?.steps ?? [] }; a.exposed = true; a.essential = true; wake(m.w, a); const t = m.task(o.id ?? 't_beat', 'kill', { a, mark: true }); const ph = [...(o.phases ?? [])]; const lim = o.at ?? 0.08;
  while (a.hp > a.maxHp * lim && a.st === 'ok') { const p = ph[0]; if (p && a.hp <= a.maxHp * p[0]) { ph.shift(); const g = p[1](); if (g) yield* g; } yield 0.05; }
  for (const p of ph) { const g = p[1](); if (g) yield* g; } m.end(t); kneel(m, a);
}
/** Hrdina je dobojovaný: klečí, nebojuje a čeká, co bude. */
export function kneel(m: Mission, a: Actor): void { a.noHurt = true; a.essential = true; a.hp = Math.max(1, a.maxHp * 0.05); if (a.brain) a.brain = null; a.st = 'ok'; a.guard = false; a.it.mx = a.it.mz = 0; a.it.attack = a.it.heavy = false; a.vx = a.vz = 0; a.float = 0; a.team = 'none'; a.loop = 'kneel_hands'; a.still = true; m.boss = null; m.sfx('exhale', a);
}
/** Nechá nepřátele jít domů: odejdou a zmizí. */
export function dismiss(m: Mission, tag: string): void { for (const a of m.w.group(tag)) if (a.alive) m.w.remove(a); }
/** Možnost u postavy: drží se jí, dokud žije. */
export function offer(m: Mission, id: string, a: Actor, label: string, on: (by: Actor) => void, o: Partial<Use> = {}): Use { return m.thing(id, { x: a.x, z: a.z, y: a.y }, label, on, { r: 1.8, at: a, ...o }); }
/** Ohně v cestě. S hasičákem (m.vars.ext = počet náplní) jdou uhasit. Vrací počet zbývajících. */
export function fires(m: Mission, l: readonly (readonly [number, number, number?, number?])[], str = 1): () => number {
  const hs = l.map(([x, z, y, r]) => m.w.hazard('fire', x, y ?? 0, z, r ?? 1.1, 999, null, str)); hs.forEach((h, i) => { const id = `fire${h.id}_${i}`; m.thing(id, { x: h.x, z: h.z, y: h.y }, 'use.ext', () => { const k = Number(m.vars.ext) || 0; if (k <= 0) { m.toast('ext_empty'); m.sfx('dry'); return; } m.vars.ext = k - 1; h.t = Math.min(h.t, 0.5); m.sfx('gas', h, 0.9); m.w.hazard('smoke', h.x, h.y, h.z, h.r * 1.4, 4, null, 1); m.toast('ext_left', { n: k - 1 }); }, { r: h.r + 1.5, hold: 0.7, clip: 'spray', obj: true, show: () => (Number(m.vars.ext) || 0) > 0 }); }); return () => hs.filter((h) => h.t > 1).length;
}
/** Kouř: dokud hráč stojí v zóně, ubývá dech. Přikrčením se šetří. */
export function* air(m: Mission, zones: readonly string[], sec: number, label = 'g_air'): Gen {
  let v = 1; const g = { text: m.t9(label), v, lo: 0.25, hi: 1 }; m.gauge = g; for (;;) { const a = m.lead; const on = zones.some((z) => m.w.site.inZone(z, a.x, a.y + 0.2, a.z)); if (!m.bars) v = sat(v + (on ? -(a.crouch > 0.5 ? 0.25 : 1) / sec : 0.22) * 0.1); g.v = v; if (v <= 0.02 && !m.bars) { m.w.damage(a, { amt: 5, type: 'drown', src: null, force: 0, part: 0, x: a.x, y: a.y + 1.4, z: a.z, dx: 0, dy: 0, dz: 0 }); if (m.rng.chance(0.3)) m.sfx('choke', a); yield 0.4; } yield 0.1; }
}
/** Vlny z několika míst, další přijde, když jich zbývá málo. */
export function* waves(m: Mission, id: string, l: readonly (readonly FoeId[])[], from: readonly Spot[], o: { left?: number; gap?: number; onWave?: (i: number) => void } = {}): Gen {
  const all = l.reduce((n, q) => n + q.length, 0); let born = 0; const tag = id + '_w'; const live = () => m.w.actors.filter((a) => a.tag === tag && a.alive && a.st !== 'wounded').length; const t = m.task(id, 'survive', { of: all, mark: false }); t.kind = 'free';
  for (let i = 0; i < l.length; i++) { o.onWave?.(i); for (let k = 0; k < l[i]!.length; k++) { const p = m.at(from[(k + i) % from.length]!); m.foe(l[i]![k]!, { ...p, x: p.x + m.rng.range(-0.7, 0.7), z: p.z + m.rng.range(-0.7, 0.7) }, { tag, alert: true }); born++; yield o.gap ?? 0.5; } const left = i === l.length - 1 ? 0 : (o.left ?? 1); yield () => { const n = live(); t.n = born - n; return n <= left; }; } m.end(t);
}
/** Počká, až hráč dojde do zóny. */
export const inside = (m: Mission, z: string, who?: Actor): (() => boolean) => () => { const a = who ?? m.lead; return m.w.site.inZone(z, a.x, a.y + 0.2, a.z); };
/** Rozhovor v klidu: postavy se otočí k sobě, kamera střihá. */
export function face2(m: Mission, a: Actor, b: Actor): void { m.lookAt(a, b); m.lookAt(b, a); }
/** Květiny od Sovereigna: zůstanou na místě, mluví za něj. */
export function* flowers(m: Mission, talk: string): Gen { m.sfx('hum2'); yield 0.4; yield* m.say(talk); }
/** Podrží hráče v krátkém záběru. */
export function* shot(m: Mission, sec: number, p: [number, number, number], l: [number, number, number], fov = 45, o: Parameters<Mission['cut']>[3] = {}): Gen { const was = m.bars; m.bars = true; m.cut(p, l, fov, o); yield sec; m.uncut(); m.bars = was; }
/** Hráč drží E a něco se děje; vrací false, když nestihne. */
export function* mash(m: Mission, id: string, at: Spot, hold: number, limit = 0): Gen<boolean> { const t0 = m.t; let ok = false; const g = m.fork((function* (): Gen { yield* m.use(id, at, { hold }); ok = true; })(), 'mash'); yield () => ok || (limit > 0 && m.t - t0 > limit); if (!g.end) { g.end = true; g.g.return(undefined); m.w.dropUse(id); for (const t of m.tasks) if (t.id === id) m.end(t); } return ok; }
/** Nastaví hrdinu do scény: nehýbe se a nedá se zranit. */
export function prop(a: Actor, loop: Actor['loop'] = ''): Actor { a.loop = loop; a.still = true; a.ignore = true; a.noHurt = true; return a; }
export const isHero = (id: string): id is KitId => id.length > 0;

/** Odebrání Graftu: rozhovor nad stolem, operace, volba. Texty: <talk>, <talk>.op při práci, <talk>.end s volbou spare/kill, <talk>.spare, <talk>.kill, <talk>.dead. */
export function* removal(m: Mission, id: HeroId, a: Actor, o: { talk: string; label?: string; last?: boolean; noChoice?: 'spared' | 'dead'; lie?: boolean } = { talk: 'graft' }): Gen<'dead' | 'spared'> {
  const T = m.script.talk; a.essential = true; a.noHurt = true; const by = yield* m.use('t_graft', { x: a.x, y: a.y, z: a.z }, { r: 1.9, hold: 0.5, clip: 'plant', label: o.label ?? 'use.graft' }); if (o.lie !== false) { a.loop = 'lie'; a.still = true; } const sg = m.w.crew.find((c) => c.kind === 'maggie' && c.able) ?? by; m.tele(sg, beside(m, a, 0.85, sg)); sg.it.yaw = yawTo(sg, a); sg.loop = 'plant'; if (T.has(o.talk)) yield* m.say(o.talk);
  let ok = true; if (!m.skipGraft) { const g = new GraftMini(id, m.rng.int(1, 9999), m.w.diff.timing > 1.2 ? 1.35 : 1); if (T.has(o.talk + '.op')) m.fork((function* (): Gen { yield 1.2; yield* m.say(o.talk + '.op', { cam: 'free' }); })(), 'op'); m.sfx('equip', a); ok = yield* m.play1(g); while (m.line) { m.line = null; yield 0; } }
  let f: 'dead' | 'spared' = ok ? (o.noChoice ?? 'spared') : 'dead'; m.w.emit({ k: 'fx', id: 'graftout', x: a.x, y: a.y + 0.5, z: a.z, a }); m.sfx('squelch', a); if (ok && !o.noChoice && T.has(o.talk + '.end')) f = (yield* m.say(o.talk + '.end')) === 'kill' ? 'dead' : 'spared';
  sg.loop = ''; m.fate(id, f); if (!m.s.grafts.some((q) => q.id === id)) m.s.grafts.push({ id, uses: 3 }); m.toast('graft_got', { n: m.t9('name.' + id) }); const after = !ok ? '.dead' : f === 'dead' ? '.kill' : '.spare'; if (f === 'dead') { m.w.kill(a, { type: ok ? 'cut' : 'bleed', src: null, force: 6, x: a.x, y: a.y + 0.4, z: a.z }); m.debt(m.t9('name.' + id), m.t9(ok ? 'how.graft' : 'how.table'), 'hand'); if (ok) m.cruel(0.5); } else { a.team = 'none'; a.essential = true; } if (T.has(o.talk + after)) yield* m.say(o.talk + after); return f;
}
const yawTo = (a: Actor, b: Actor): number => Math.atan2(b.x - a.x, b.z - a.z);

/** Volné místo vedle postavy (kde se dá stát), nejdřív z té strany, kde je teď b. */
export function beside(m: Mission, a: Actor, r = 0.9, b: Actor | null = null): { x: number; z: number; y: number; yaw: number } { const k0 = b ? Math.atan2(b.x - a.x, b.z - a.z) : a.yaw + 1.2; const sp = m.w.site.sp; let o = { x: a.x + Math.sin(k0) * r, z: a.z + Math.cos(k0) * r, y: a.y, yaw: k0 + Math.PI }; for (const q of [0, 0.6, -0.6, 1.2, -1.2, 1.9, -1.9, 2.6, -2.6, 3.14]) { const k = k0 + q, x = a.x + Math.sin(k) * r, z = a.z + Math.cos(k) * r; if (sp.free(x, z, a.y + 0.1, 0.3) && sp.los(a.x, a.y + 0.6, a.z, x, a.y + 0.6, z, 1)) { o = { x, z, y: a.y, yaw: k + Math.PI }; break; } } return o; }

/** Odnese živý náklad na místo. Kdo nese, nebojuje; útokem ho položí a jde ho zvednout znovu. */
export function* haul(m: Mission, id: string, a: Actor, to: Spot, o: { k?: 0 | 1; r?: number; label?: string; opt?: boolean; done?: () => boolean; onLift?: (by: Actor) => void } = {}): Gen {
  const w = m.w, p = m.at(to), R = o.r ?? 2.4; const t = m.task(id, 'go', { a, r: 1.8, opt: !!o.opt }); let n = 0; const u = 'h_' + id; const lift = (): void => { offer(m, u, a, o.label ?? 'use.carry', (by) => { m.bear(by, a, o.k ?? 1); w.dropUse(u); t.a = null; t.x = p.x; t.y = p.y; t.z = p.z; t.r = R; if (!n++) o.onLift?.(by); }, { r: 1.9 }); }; lift(); const was = m.bot;
  m.bot = () => { const l = m.lead, c = a.rides; if (c) return c === l ? { x: p.x, z: p.z, y: p.y, near: R * 0.6, walk: !w.actors.some((q) => q.alive && w.hostile(l, q) && !q.ignore && w.aware(q) >= 1 && q.st !== 'wounded' && q.dist(l) < 15 && w.site.sp.los(l.x, l.y + 1.3, l.z, q.x, q.y + 1.3, q.z, 4)) } : null; return { x: a.x, z: a.z, y: a.y, use: true, near: 1.1 }; };
  for (;;) { const c = a.rides; if (c && hyp(c.x - p.x, c.z - p.z) < R && Math.abs(c.y - p.y) < 1.5) { m.end(t); w.dropUse(u); m.bot = was; return; } if (o.done?.()) { m.end(t); w.dropUse(u); m.bot = was; return; } if (!c && !w.uses.some((q) => q.id === u && !q.off)) { w.dropUse(u); t.a = a; lift(); } yield 0.05; }
}
/** Oddech mezi střety: všichni vstanou a ošetří se. */
export function rest(m: Mission, k = 0.85): void { for (const c of m.w.crew) { if (c.gone || c.st === 'dead') continue; if (c.st === 'down') revive(m.w, c); c.hp = Math.max(c.hp, c.maxHp * k); c.bleed = 0; c.burn = 0; c.body.mend(0.6); c.syncLimp(); c.bandages = Math.max(c.bandages, 2); } }
/** Kolik jich ze skupiny ještě stojí. */
export const left = (m: Mission, tag: string): number => m.w.actors.filter((a) => a.tag === tag && a.alive && a.st !== 'wounded').length;
