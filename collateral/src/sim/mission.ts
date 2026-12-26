import { angDiff, clamp, hyp, yawOf } from '../core/math';
import { Rng } from '../core/rng';
import type { ClipId } from '../anim/clips';
import { FOES, type FoeId } from '../data/foes';
import { KITS, MEMBERS, type HeroId, type KitId, type MemberId } from '../data/kits';
import type { WeaponId } from '../data/weapons';
import { alive, killMember, pick, type GuestId, type StoryState } from '../story/state';
import { FEMF, personName, STRANGERS } from '../story/people';
import { speaker, test, type Ctx, type Line, type Script } from '../story/talk';
import type { Actor, Slot } from './actor';
import type { Dmg } from './events';
import { knock } from './damage';
import { heroKill } from './herokill';
import type { LevelData, Mark } from './leveldata';
import { Civ, Mate } from './mate';
import { civ, foe, hero, member, wake, wireSummons, type FoeOpt } from './spawn';
import { revive, type Use } from './uses';
import { DIFFS, slot, World } from './world';

export type Wait = number | (() => boolean) | undefined | void;
export type Gen<T = void> = Generator<Wait, T, unknown>;
export type Spot = string | readonly [number, number] | { x: number; z: number; y?: number; yaw?: number };
export interface Task { id: string; text: string; kind: 'go' | 'use' | 'kill' | 'survive' | 'free' | 'protect' | 'mini' | 'carry'; x: number; y: number; z: number; r: number; a: Actor | null; list: (() => Actor[]) | null; u: Use | null; n: number; of: number; t: number; done: boolean; opt: boolean; mark: boolean }
export interface Speech { who: string; name: string; a: Actor | null; to: Actor | null; text: string; t: number; d: number; mood: Line['mood']; radio: boolean; id: string }
export interface Picks { opts: { text: string; key: string }[]; t: number; time: number; sel: number }
export interface Shot { p: readonly [number, number, number]; l: readonly [number, number, number]; fov: number; t: number; p2?: readonly [number, number, number]; l2?: readonly [number, number, number]; fov2?: number; hand?: number; follow?: Actor }
/** Minihra: vlastní stav, vstup a kreslení. Bot ji umí dohrát sám. */
export interface Mini { id: string; done: boolean; ok: boolean; step(dt: number, i: MiniIn): void; auto(): MiniIn; /** data pro obrazovku */ view(): unknown }
export interface MiniIn { x: number; y: number; /** pohyb myši */ dx: number; dy: number; a: boolean; b: boolean; aP: boolean; bP: boolean; q: boolean; e: boolean }
export const noMini = (): MiniIn => ({ x: 0, y: 0, dx: 0, dy: 0, a: false, b: false, aP: false, bP: false, q: false, e: false });
export type MsgKind = 'title' | 'hint' | 'toast' | 'debt' | 'cut' | 'fail' | 'save' | 'graft' | 'card';
export interface Msg { k: MsgKind; text: string; sub?: string; t?: number; data?: Record<string, string | number> }
export interface StageDef { id: string; level: () => LevelData; run: (m: Mission) => Gen; /** hudební téma */ music?: string; room?: string }
/** Jedno měřidlo pro libovolný stav scény. Od lo do hi je v pořádku. */
export interface Gauge { text: string; v: number; lo: number; hi: number; bad?: boolean }
/** Kam má bot jít a jestli tam držet E. */
export interface BotAim { x: number; z: number; y?: number; near?: number; use?: boolean; crouch?: boolean; walk?: boolean }
interface Thread { g: Gen; w: Wait; t: number; end: boolean; name: string }

/** Běh jedné etapy dílu: skript, úkoly, rozhovory, kamera. */
export class Mission {
  readonly w: World; readonly rng: Rng; readonly tasks: Task[] = []; line: Speech | null = null; picks: Picks | null = null; shot: Shot | null = null; bars = false; mini: Mini | null = null; mus = { id: '', lv: 0 }; msgs: Msg[] = []; failed = ''; done = false; next = false; auto = false; choose: ((o: { text: string; key: string }[]) => number) | null = null; readonly vars: Record<string, number | boolean> = {}; private threads: Thread[] = []; private cur: Thread | null = null; readonly npcs = new Map<string, Actor>(); fade = 0; fadeTo = 0; black = false; miniIn: MiniIn = noMini(); t = 0; private barkT = 0; private lastPick = ''; noFail = false; spotted = false; slowmo = 1; free = true; onlyLead = false; talkCam: { a: Actor; b: Actor | null; k: number } | null = null; /** souboj v rozhraní */ boss: { a: Actor; steps: { text: string; on: boolean }[] } | null = null; /** žádost o obrazovku: základna, volby */ panel: { id: string; data?: unknown; res: string | null } | null = null; skipGraft = false; seenStr = new Set<string>(); dead = false; /** běží střih na cizího člověka */ cutting = false; /** náklon kamery: předozadní, stranový */ sway: [number, number] = [0, 0]; /** násobek vzdálenosti kamery */ camK = 1; /** měřidlo v rozhraní */ gauge: Gauge | null = null; /** nápověda botovi, když nestačí seznam úkolů */ bot: (() => BotAim | null) | null = null;
  constructor(readonly s: StoryState, readonly level: LevelData, readonly script: Script, readonly strs: (k: string) => string, seed: number) {
    this.rng = new Rng(seed); this.w = new World(level, DIFFS[s.diff], seed ^ 0x5bd1); wireSummons(this.w); const w = this.w; w.on.heroHit = (h, src, d) => (src.team !== 'crew' || this.noFail ? false : (this.touch(h, src, d.type), true)); w.on.down.push((a) => this.fell(a)); w.on.death.push((a, d) => this.bookKill(a, d)); w.on.skill = (a, i) => { if (i === 2 && a.data.graft && a.team === 'crew') this.payGraft(a); };
  }
  t9(k: string, v?: Record<string, string | number>): string { this.seenStr.add(k); let q = this.script.str.get(k) ?? this.strs(k); if (v) for (const [a, b] of Object.entries(v)) q = q.replaceAll('{' + a + '}', String(b)); return q; }
  /** Zapíše každého, koho zabila parta, se jménem. */
  private bookKill(a: Actor, d: Dmg | null): void { if (a.drone || a.dog || a.team === 'crew' || a.hero || !d?.src || (d.src.team !== 'crew' && d.src.ctl < 0) || a.data.unnamed) return; const civ = a.team === 'civ'; const name = a.name && !a.name.startsWith('name.') ? a.name : personName(this.rng, /_(2|4|6|8|10|12)$/.test(a.look) || FEMF.has(a.kind)); this.s.ledger.push({ name, ep: this.s.ep, how: civ ? this.t9('hand.civ') : this.t9(d.fin ? 'hand.fin' : 'hand.' + d.type), via: 'hand' }); if (civ) { this.s.cruelty += 0.34; this.heat(0.25); } }
  /** Ukradený Graft: bere život nositeli a hned i někomu cizímu. */
  private payGraft(a: Actor): void { const g = this.s.graft; a.hp = Math.max(8, a.hp - a.maxHp * 0.2); a.data.graftHurt = this.t; this.w.emit({ k: 'fx', id: 'graftpay', x: a.x, y: a.y + 1.2, z: a.z, a }); const n = 1 + (this.rng.chance(0.4) ? 1 : 0); for (let i = 0; i < n; i++) this.debt(personName(this.rng), this.t9('str.' + this.rng.int(0, STRANGERS - 1)), 'offset'); const q = this.s.grafts.find((x) => x.id === g); if (q) { q.uses--; if (q.uses <= 0) { this.s.graft = null; a.data.graft = 0; a.skills[2] = null; this.toast('graft_dead'); } } }
  // ── běh skriptu ──
  start(run: (m: Mission) => Gen): void { this.threads.push({ g: run(this), w: 0, t: 0, end: false, name: 'main' }); }
  /** Spustí souběžnou větev. */
  fork(g: Gen, name = 'fork'): Thread { const t: Thread = { g, w: 0, t: 0, end: false, name }; this.threads.push(t); return t; }
  *join(...l: Thread[]): Gen { yield () => l.every((t) => t.end); }
  /** Počká na všechny větve. */
  *all(...g: Gen[]): Gen { const l = g.map((x) => this.fork(x)); yield () => l.every((t) => t.end); }
  /** Počká na první větev, ostatní zahodí. Vrací pořadí. */
  *race(...g: Gen[]): Gen<number> { const l = g.map((x) => this.fork(x)); yield () => l.some((t) => t.end); const i = l.findIndex((t) => t.end); for (const t of l) if (!t.end) { t.end = true; t.g.return(undefined); } return i; }
  step(dt: number): void {
    if (this.done || this.failed) { if (this.failed && !this.dead) { this.w.step(dt); } return; } this.t += dt; this.fade += clamp(this.fadeTo - this.fade, -dt * 1.8, dt * 1.8); this.barkT -= dt; if (this.line) { this.line.t += dt; const a = this.line.a; if (a) a.talk = this.line.t < this.line.d - 0.35 ? 0.35 + 0.55 * Math.abs(Math.sin(this.line.t * 13.7) * Math.sin(this.line.t * 7.1 + 1)) : 0; }
    if (this.mini) { const i = this.auto ? this.mini.auto() : this.miniIn; this.mini.step(dt, i); } this.w.cine = this.bars || !!this.mini || !this.free; this.w.step(dt); this.bleedouts(); if (this.failed) return; for (const t of this.tasks) this.track(t, dt);
    for (const t of [...this.threads]) { if (t.end) continue; t.t += dt; let guard = 0; for (;;) { const q = t.w; if (typeof q === 'number' ? t.t < q : typeof q === 'function' ? !q() : false) break; this.cur = t; const r = t.g.next(); t.t = 0; if (r.done) { t.end = true; break; } t.w = r.value; if (this.failed || this.done) return; if (typeof t.w !== 'number' && typeof t.w !== 'function') break; if (++guard > 200) throw new Error('smyčka bez čekání ve skriptu'); } } this.threads = this.threads.filter((t) => !t.end); this.next = false; if (this.threads.every((t) => t.name !== 'main')) this.done = true;
  }
  private track(t: Task, dt: number): void { if (t.done) return; t.t += dt; if (t.a) { t.x = t.a.x; t.y = t.a.y; t.z = t.a.z; } if (t.list) { const l = t.list().filter((a) => a.alive); t.n = t.of - l.length; if (l.length) { const c = this.lead; const q = l.reduce((b, a) => (a.dist(c) < b.dist(c) ? a : b)); t.x = q.x; t.y = q.y; t.z = q.z; } } }
  // ── postavy ──
  get lead(): Actor { return this.w.lead; }
  get ctx(): Ctx { return { s: this.s, here: new Set([...this.w.crew.filter((c) => c.alive).map((c) => c.kind), ...[...this.npcs].filter(([, a]) => a.alive).map(([k]) => k)]), lead: this.lead?.kind ?? 'maggie', vars: this.vars }; }
  at(p: Spot): Mark { if (typeof p === 'string') { const m = this.level.marks[p]; if (!m) throw new Error(`${this.level.id}: chybí značka ${p}`); return m; } if (Array.isArray(p)) return { x: p[0] as number, z: p[1] as number, y: 0, yaw: 0 }; const q = p as { x: number; z: number; y?: number; yaw?: number }; return { x: q.x, z: q.z, y: q.y ?? 0, yaw: q.yaw ?? 0 }; }
  /** Nasadí partu. Bez jmen vezme zvolenou dvojici. */
  crew(at: Spot, ids?: readonly string[], o: { weapons?: Partial<Record<string, (WeaponId | Slot)[]>>; hp?: Record<string, number> } = {}): Actor[] { const p = this.at(at); const list = ids ?? this.s.pair.filter((i) => alive(this.s, i)); const c = Math.cos(p.yaw), n = Math.sin(p.yaw); return list.map((id, i) => { const x = p.x + (i ? c * 0.9 * (i % 2 ? 1 : -1) - n * 0.7 : 0), z = p.z + (i ? -n * 0.9 * (i % 2 ? 1 : -1) - c * 0.7 : 0); const m = this.s.party[id as MemberId] as StoryState['party'][MemberId] | undefined; const ws = o.weapons?.[id] ?? this.arms(id); const a = member(this.w, id, { x, z, y: p.y, yaw: p.yaw, weapons: ws, hp: o.hp?.[id] ?? (m ? clamp(m.hp - m.injury * 0.12, 0.35, 1) : 1), bandages: 2 + (this.s.diff === 'story' ? 1 : 0), ctl: i === 0 ? 0 : -1 }); if (m) { a.dirt = m.grime; if (m.injury >= 2) { a.body.p[4]!.bone *= 0.6; a.syncLimp(); } } if (this.s.graft && i === 0 && id !== 'clause' && KITS[this.s.graft]) { const k = KITS[this.s.graft]; a.skills[2] = { ...(k.sk[2] ?? k.sk[1]!), cd: 26 }; a.data.graft = 1; } this.npcs.set(id, a); return a; }); }
  /** Výzbroj člena: hlavní zbraň a něco navíc. */
  arms(id: string): Slot[] { const m = this.s.party[id as MemberId]; const l: Slot[] = []; const add = (w: WeaponId, res: number) => l.push(slot(w, res, (this.s.up as Record<string, [boolean, boolean]>)[w] ?? [false, false])); if (id === 'clause') return [slot('teeth')]; if (m?.weapon) add(m.weapon, 90); const own = this.s.owned; if (id === 'maggie' && own.includes('shotgun') && m?.weapon !== 'shotgun') add('shotgun', 18); if (id === 'theo' && m?.weapon !== 'crowbar' && own.includes('crowbar')) add('crowbar', 0); if (id === 'ruth') add('knife', 0); if (id === 'jo' && m?.weapon !== 'nailgun') add('pistol', 24); if (id === 'danny' && own.includes('explosives')) add('explosives', 2); if (id === 'bishop' && own.includes('hook') && m?.weapon !== 'hook') add('hook', 0); if (!l.length) l.push(slot('fists')); return l; }
  npc(tag: string, look: string, at: Spot, o: Parameters<typeof civ>[4] = {}): Actor { const p = this.at(at); const a = civ(this.w, look, p.x, p.z, { yaw: p.yaw, y: p.y, tag, ...o }); this.npcs.set(tag, a); return a; }
  foe(id: FoeId, at: Spot, o: FoeOpt = {}): Actor { const p = this.at(at); return foe(this.w, id, p.x, p.z, { yaw: p.yaw, y: p.y, ...o }); }
  /** Víc nepřátel najednou: [druh, místo], … */
  foes(tag: string, list: readonly (readonly [FoeId, Spot, FoeOpt?])[], o: FoeOpt = {}): Actor[] { return list.map(([id, at, q]) => this.foe(id, at, { tag, ...o, ...q })); }
  /** Vlna: nepřátelé přijdou po jednom z daných míst. */
  *wave(tag: string, list: readonly FoeId[], from: readonly Spot[], gap = 0.6): Gen { for (let i = 0; i < list.length; i++) { const p = this.at(from[i % from.length]!); this.foe(list[i]!, { ...p, x: p.x + this.rng.range(-0.6, 0.6), z: p.z + this.rng.range(-0.6, 0.6) }, { tag, alert: true }); yield gap; } }
  hero(id: KitId, at: Spot, o: Parameters<typeof hero>[4] = {}): Actor { const p = this.at(at); const a = hero(this.w, id, p.x, p.z, { yaw: p.yaw, y: p.y, ...o }); this.npcs.set(o.tag ?? id, a); return a; }
  who(tag: string): Actor { const a = this.npcs.get(tag) ?? this.w.by(tag); if (!a) throw new Error('nikdo: ' + tag); return a; }
  has(tag: string): boolean { return !!this.npcs.get(tag)?.alive; }
  /** První žijící člen podle pořadníku. */
  pick(...ids: MemberId[]): MemberId { return pick(this.s, ...ids); }
  tele(a: Actor, at: Spot, yaw?: number): void { const p = this.at(at); a.x = p.x; a.z = p.z; a.y = a.gy = p.y; a.yaw = a.it.yaw = yaw ?? p.yaw; a.vx = a.vz = 0; if (a.brain instanceof Civ) a.brain.home(a); if (a.brain instanceof Mate) a.brain.goal = null; this.w.emit({ k: 'fx', id: 'tele', x: a.x, y: a.y, z: a.z, a }); }
  /** Pošle postavu na místo. Skript čeká jen s yield*. */
  send(a: Actor, at: Spot, o: { run?: boolean; near?: number; face?: number } = {}): { done: boolean } { const p = this.at(at); const st = { done: false }; const fin = () => { st.done = true; if (o.face !== undefined || typeof at === 'string') a.it.yaw = o.face ?? p.yaw; }; a.still = false; if (a.brain instanceof Civ) { a.brain.mode = 'go'; a.brain.to = { x: p.x, y: p.y, z: p.z, run: !!o.run, near: o.near ?? 0.5, face: o.face ?? (typeof at === 'string' ? p.yaw : undefined), done: fin }; } else if (a.brain instanceof Mate) a.brain.goal = { x: p.x, y: p.y, z: p.z, run: !!o.run, near: o.near ?? 0.5, done: fin }; else st.done = true; return st; }
  /** Vezme někoho do náruče (0) nebo přes rameno (1); bez druhého ho položí na místo. */
  bear(a: Actor, b: Actor | null, k: 0 | 1 = 0, down?: Spot): void { const l = a.load; if (l) { a.load = null; l.rides = null; a.loop = ''; const p = down ? this.at(down) : { x: a.x + Math.sin(a.yaw) * 0.7, y: a.gy, z: a.z + Math.cos(a.yaw) * 0.7, yaw: a.yaw + Math.PI / 2 }; l.x = p.x; l.z = p.z; l.y = l.gy = p.y; l.yaw = l.it.yaw = p.yaw; this.pose(l, 'lie'); this.w.emit({ k: 'fx', id: 'tele', x: l.x, y: l.y, z: l.z, a: l }); } if (b) { a.load = b; b.rides = a; b.rideK = k; b.still = true; b.clearAct(); a.loop = k ? 'carry' : 'carry2'; } }
  /** Položí (posadí) postavu přesně do dané výšky, třeba na lůžko; platí, dokud stojí na místě. */
  lay(a: Actor, at: Spot, l: Actor['loop'] = 'lie', y?: number): void { this.tele(a, at); this.pose(a, l); a.data.perch = y ?? a.y; a.y = a.gy = a.data.perch; }
  *walk(a: Actor, at: Spot, o: { run?: boolean; near?: number; face?: number; max?: number } = {}): Gen { const st = this.send(a, at, o); const t0 = this.t; const max = o.max ?? 14; yield () => st.done || !a.alive || this.t - t0 > max; if (!st.done && a.alive) this.tele(a, at, o.face); }
  follow(a: Actor, on: Actor | null = this.lead): void { if (a.brain instanceof Civ) { a.brain.mode = on ? 'follow' : 'stand'; a.brain.whom = on; a.still = false; a.loop = ''; a.brain.pose = ''; if (!on) a.brain.home(a); } }
  pose(a: Actor, l: Actor['loop'], still = true): void { a.loop = l; a.still = still; if (a.brain instanceof Civ) { a.brain.pose = l; if (still) a.brain.mode = 'fixed'; else if (a.brain.mode === 'fixed') a.brain.mode = 'stand'; a.brain.home(a); } }
  flee(a: Actor, out?: Spot): void { if (a.brain instanceof Civ) { a.still = false; a.loop = ''; a.brain.pose = ''; a.brain.mode = 'flee'; a.brain.out = out ? this.at(out) : null; } }
  play(a: Actor, id: ClipId, d: number): void { a.setAct(id, 'cine', d); }
  lookAt(a: Actor, b: Actor | Spot | null): void { if (!b) { a.lookA = null; a.lookAt = null; } else if (typeof b === 'object' && 'hp' in b) { a.lookA = b; a.it.yaw = yawOf(b.x - a.x, b.z - a.z); } else { const p = this.at(b as Spot); a.lookA = null; a.lookAt = [p.x, p.y + 1.4, p.z]; a.it.yaw = yawOf(p.x - a.x, p.z - a.z); } }
  wake(tag: string): void { for (const a of this.w.group(tag)) wake(this.w, a); }
  // ── úkoly ──
  task(id: string, kind: Task['kind'], o: Partial<Task> & { v?: Record<string, string | number> } = {}): Task { const t: Task = { id, text: this.t9(id, o.v), kind, x: 0, y: 0, z: 0, r: 2, a: null, list: null, u: null, n: 0, of: 0, t: 0, done: false, opt: false, mark: true, ...o }; this.tasks.push(t); this.w.emit({ k: 'sfx', id: 'task', x: 0, y: 0, z: 0 }); return t; }
  end(t: Task): void { if (!t.done) { t.done = true; this.w.emit({ k: 'sfx', id: 'taskdone', x: 0, y: 0, z: 0 }); setTimeoutTask(this, t); } }
  *goto(id: string, at: Spot, o: { r?: number; all?: boolean; opt?: boolean; v?: Record<string, string | number> } = {}): Gen { const p = this.at(at); const r = o.r ?? 2; const t = this.task(id, 'go', { x: p.x, y: p.y, z: p.z, r, opt: o.opt, v: o.v }); yield () => { const near = (a: Actor) => hyp(a.x - p.x, a.z - p.z) < r && Math.abs(a.y - p.y) < 2.2; return o.all ? this.w.crew.every((c) => !c.alive || c.st === 'down' || near(c)) : near(this.lead); }; this.end(t); }
  /** Úkol u věci: podržet nebo stisknout E. */
  *use(id: string, at: Spot, o: { on?: Actor; r?: number; hold?: number; clip?: ClipId; label?: string; who?: (a: Actor) => boolean; y?: number; opt?: boolean } = {}): Gen<Actor> { const p = this.at(at); let by: Actor | null = null; const u = this.w.addUse({ id, x: p.x, y: p.y + (o.y ?? 0), z: p.z, r: o.r ?? 1.5, hold: o.hold ?? 0, clip: o.clip ?? 'use', label: this.t9(o.label ?? 'use_generic'), who: o.who ?? null, obj: true, at: o.on ?? null, on: (a) => { by = a; } }); const t = this.task(id, 'use', { x: p.x, y: p.y, z: p.z, r: u.r, u, opt: o.opt, a: o.on ?? null }); yield () => by !== null; this.end(t); this.w.dropUse(id); return by!; }
  /** Volitelná věc, neblokuje. */
  thing(id: string, at: Spot, label: string, on: (a: Actor) => void, o: Partial<Use> = {}): Use { const p = this.at(at); return this.w.addUse({ id, x: p.x, z: p.z, label: this.t9(label), on, ...o, y: p.y + (o.y ?? 0) }); }
  *kill(id: string, who: string | (() => Actor[]), o: { left?: number; opt?: boolean } = {}): Gen { const f = typeof who === 'string' ? () => this.w.actors.filter((a) => a.tag === who) : who; const n = f().length; const t = this.task(id, 'kill', { list: f, of: n, opt: o.opt }); const left = o.left ?? 0; yield () => f().filter((a) => a.alive && a.st !== 'wounded').length <= left; this.end(t); }
  *survive(id: string, sec: number, stop?: () => boolean): Gen { const t = this.task(id, 'survive', { of: sec, mark: false }); yield () => { t.n = Math.floor(t.t); return t.t >= sec || !!stop?.(); }; this.end(t); }
  *play1(mini: Mini, id = ''): Gen<boolean> { const t = id ? this.task(id, 'mini', { mark: false }) : null; this.mini = mini; for (const a of this.w.crew) { a.it.mx = a.it.mz = 0; } yield () => mini.done; this.mini = null; if (t) this.end(t); return mini.ok; }
  // ── rozhovory ──
  /** Rozhovor. cam 'auto' = střih mezi mluvčími, 'free' = hráč se dál hýbe. Vrací klíč poslední volby. */
  *say(id: string, o: { cam?: 'auto' | 'keep' | 'free'; to?: string } = {}): Gen<string> {
    const nodes = this.script.talk.get(id); if (!nodes) throw new Error('chybí rozhovor ' + id); const cam = o.cam ?? 'auto'; const was = this.bars; if (cam !== 'free') { this.bars = true; for (const c of this.w.crew) { c.it.mx = c.it.mz = 0; c.guard = false; } } let last = ''; let prev: Actor | null = null;
    for (const n of nodes) {
      const c = this.ctx; if (n.k === 'jump') { if (test(n.if, c)) { last = (yield* this.say(n.to, o)) || last; break; } continue; } if (n.k === 'note') { if (test(n.if, c)) this.msgs.push({ k: 'toast', text: n.text }); continue; }
      if (n.k === 'pick') { const opts = n.opts.filter((q) => test(q.if, c)); if (!opts.length) continue; const p: Picks = { opts: opts.map((q) => ({ text: q.text, key: q.key })), t: 0, time: n.time, sel: -1 }; this.picks = p; if (this.auto) { yield 0.05; p.sel = this.choose ? clamp(this.choose(p.opts), 0, opts.length - 1) : 0; } yield () => { p.t += 1 / 60; if (p.time && p.t > p.time) p.sel = opts.length - 1; return p.sel >= 0; }; this.picks = null; last = opts[p.sel]!.key; this.lastPick = last; const sub = id + '/' + last; if (this.script.talk.has(sub)) last = (yield* this.say(sub, o)) || last; continue; }
      if (!test(n.if, c)) continue; const w = speaker(n, c); if (!w) continue; const a = this.npcs.get(w) ?? this.w.by(w) ?? null; if (this.line && cam === 'free') yield () => !this.line; this.speak(w, a, n, id, prev, cam === 'auto'); const l = this.line!; if (this.auto) { yield 0.02; } else yield () => l.t >= l.d || this.line !== l || (this.next && l.t > 0.18 && cam !== 'free'); if (a) a.talk = 0; if (this.line === l) this.line = null; if (a) prev = a;
    }
    if (cam !== 'free') { this.bars = was; if (!was) this.talkCam = null; } return last;
  }
  private speak(w: string, a: Actor | null, n: Line, id: string, prev: Actor | null, cut: boolean): void { const len = n.text.length; const d = clamp(0.75 + len * 0.056, 1.2, 12); let to = prev && prev !== a ? prev : null; if (!to && a) { let bd = 9; for (const q of this.npcs.values()) if (q !== a && q.alive && q.dist(a) < bd) { bd = q.dist(a); to = q; } } this.line = { who: w, name: this.t9('name.' + w), a, to, text: n.text, t: 0, d, mood: n.mood, radio: n.radio, id }; if (!a || n.radio) { /* vysílačka: kamera zůstává u toho, kdo poslouchá */ if (cut && !this.shot && this.lead && this.talkCam?.a !== this.lead) this.talkCam = { a: this.lead, b: null, k: (this.talkCam?.k ?? 0) + 1 }; } else { if (n.g) { const loop = !n.g.startsWith('g_') || /clap|cheer|dance|cry|pray/.test(n.g); if (!loop) a.setAct(n.g, 'cine', Math.min(d, 1.6)); else a.setAct(n.g, 'cine', Math.min(d, 2.4)); } if (to && cut) { a.lookA = to; to.lookA = a; if (!a.still && a.loop === '') a.it.yaw = yawOf(to.x - a.x, to.z - a.z); if (!to.still && to.loop === '') to.it.yaw = yawOf(a.x - to.x, a.z - to.z); } if (cut && !this.shot) this.talkCam = { a, b: to, k: (this.talkCam?.k ?? 0) + 1 }; } }
  /** Rozhovor za chůze, hra běží dál. */
  chat(id: string): Thread { return this.fork(this.chatG(id), 'chat'); }
  private *chatG(id: string): Gen { yield () => !this.line && !this.bars; yield* this.say(id, { cam: 'free' }); }
  /** Jedna věta z rozhovoru náhodně (výkřiky). */
  shout(id: string, who?: string): void { if (this.barkT > 0 || this.line) return; const l = (this.script.talk.get(id) ?? []).filter((n): n is Line => n.k === 'say' && test(n.if, this.ctx) && (!who || n.who.includes(who)) && !!speaker(n, this.ctx)); if (!l.length) return; this.barkT = 4; const n = this.rng.pick(l); this.fork(this.one(n, id), 'shout'); }
  private *one(n: Line, id: string): Gen { if (this.line) return; const w = speaker(n, this.ctx); const a = this.npcs.get(w) ?? null; this.speak(w, a, n, id, null, false); const l = this.line!; yield () => l.t >= l.d || this.line !== l; if (this.line === l) this.line = null; if (a) a.talk = 0; }
  // ── kamera, hudba, zprávy ──
  cut(p: Shot['p'], l: Shot['l'], fov = 45, o: Partial<Shot> = {}): void { this.shot = { p, l, fov, t: 0, ...o }; }
  uncut(): void { this.shot = null; this.talkCam = null; }
  cine(on: boolean): void { this.bars = on; if (!on) this.uncut(); }
  music(id: string, lv = 1): void { this.mus = { id, lv }; }
  hint(k: string, t = 6): void { this.msgs.push({ k: 'hint', text: this.t9(k), t }); }
  toast(k: string, v?: Record<string, string | number>): void { this.msgs.push({ k: 'toast', text: this.t9(k, v) }); }
  title(k: string, sub = ''): void { this.msgs.push({ k: 'title', text: this.t9(k), sub: sub ? this.t9(sub) : '' }); }
  *dark(on: boolean, sec = 0.6): Gen { this.fadeTo = on ? 1 : 0; yield sec; }
  sfx(id: string, at?: Spot | Actor, v = 1): void { const p = at ? (typeof at === 'object' && 'hp' in at ? at : this.at(at as Spot)) : this.lead; this.w.emit({ k: 'sfx', id, x: p.x, y: p.y + 1, z: p.z, v }); }
  fx(id: string, at: Spot, r = 1, t = 1, y = 0): void { const p = this.at(at); this.w.emit({ k: 'power', a: this.lead, id, x: p.x, y: p.y + y, z: p.z, r, t }); }
  /** Otevře obrazovku nad hrou a počká na odpověď. Bot dostane výchozí. */
  *open(id: string, data?: unknown, def = 'ok'): Gen<string> { if (this.auto) { yield 0.02; return def; } const p = (this.panel = { id, data, res: null as string | null }); yield () => p.res !== null; this.panel = null; return p.res ?? def; }
  // ── následky ──
  flag(k: string, v = 1): void { this.s.flags[k] = v; } get(k: string): number { return this.s.flags[k] ?? 0; }
  coh(d: number): void { this.s.coh = clamp(this.s.coh + d, 0, 100); if (Math.abs(d) >= 3) this.msgs.push({ k: 'toast', text: this.t9(d > 0 ? 'coh_up' : 'coh_down') }); }
  cruel(d = 1): void { this.s.cruelty += d; } heat(d: number): void { this.s.heat = clamp(this.s.heat + d, 0, 5); }
  guest(id: GuestId, saved: boolean): void { this.s.guests[id] = saved ? 'saved' : 'dead'; this.msgs.push({ k: 'toast', text: this.t9(saved ? 'guest_saved' : 'guest_dead', { n: this.t9('name.' + id) }) }); if (!saved) this.debt(this.t9('name.' + id), this.t9('how.' + id), 'hand'); }
  fate(id: HeroId, f: 'dead' | 'spared' | 'free' | 'gone'): void { this.s.heroes[id] = f; }
  /** Zápis do účtu mrtvých. */
  debt(name: string, how: string, via: 'hand' | 'offset'): void { this.s.ledger.push({ name, ep: this.s.ep, how, via }); if (via === 'offset') this.msgs.push({ k: 'debt', text: name, sub: how }); }
  /** Střih na cizího člověka, na kterého dopadl následek. */
  *offset(k: string, o: { look?: string; snd?: string; pose?: ClipId; prop?: string } = {}): Gen { const name = this.t9(k + '.n'), how = this.t9(k + '.t'); this.s.ledger.push({ name, ep: this.s.ep, how, via: 'offset' }); const was = this.bars; this.bars = true; this.msgs.push({ k: 'cut', text: name, sub: how, t: 5.2, data: { look: o.look ?? 'civ1', snd: o.snd ?? 'thud', pose: o.pose ?? '', prop: o.prop ?? '' } }); if (this.auto) yield 0.05; else { this.cutting = true; const t0 = this.t; yield () => !this.cutting || this.t - t0 > 6; this.cutting = false; } this.bars = was; }
  fail(k: string): void { if (this.failed || this.done || this.noFail) return; this.failed = k; this.s.stats.deaths++; }
  private fell(a: Actor): void { if (a.team !== 'crew') return; this.w.st.downs++; a.data.downs = (a.data.downs ?? 0) + 1; if (a.ctl >= 0) this.handOver(a); if (this.w.crew.every((c) => c.st === 'down' || !c.alive)) this.w.later(1.6, () => { if (this.w.crew.every((c) => c.st === 'down' || !c.alive)) this.fail('fail_party'); }); }
  /** Předá řízení stojícímu parťákovi. */
  handOver(a: Actor): boolean { const o = this.w.crew.find((c) => c !== a && c.able && c.ctl < 0); if (!o || this.onlyLead) return false; const i = a.ctl; a.ctl = -1; o.ctl = i; o.it = { ...o.it, mx: 0, mz: 0 }; this.w.players[i] = o; this.w.order.k = 'follow'; this.w.emit({ k: 'swap', from: a, to: o }); return true; }
  /** Vykrvácení: do 16. dílu konec etapy, potom trvalá smrt. */
  bleedouts(): void { for (const c of this.w.crew) if (c.data.gone === 1 && c.st === 'down') { const id = c.kind as MemberId; const perma = this.w.diff.permadeath && this.s.ep >= 17 && id !== 'maggie' && MEMBERS.includes(id) && this.w.crew.some((o) => o !== c && o.able); if (perma || (this.s.mode === 'final' && MEMBERS.includes(id))) { if (id === 'maggie' && this.s.mode === 'final') { killMember(this.s, id, this.t9('how_bled')); this.fail('fail_final'); return; } killMember(this.s, id, this.t9('how_bled')); c.data.gone = 2; c.st = 'dead'; c.loop = 'lie'; this.msgs.push({ k: 'card', text: this.t9('name.' + id), sub: this.t9('member_dead') }); this.debt(this.t9('name.' + id), this.t9('how_bled'), 'hand'); this.w.crew.splice(this.w.crew.indexOf(c), 1); if (this.w.players[0] === c) this.w.players[0] = this.w.crew[0]!; } else if (this.s.diff === 'story') { c.data.gone = 0; revive(this.w, c); } else this.fail('fail_bled'); } }
  /** Přímý útok na hlavního hrdinu: okamžitá, pokaždé jiná smrt. */
  /** Rána do hrdiny, kterého ještě nejde zranit. Zbloudilé rány a výbuchy nic, první mířená je varování, další je konec. */
  private touch(h: Actor, src: Actor, type: string): void {
    if (src.ctl < 0 || type === 'boom' || type === 'burn' || Math.abs(angDiff(src.it.yaw, yawOf(h.x - src.x, h.z - src.z))) > 0.7) return; const last = h.data.warn ?? -99; if (this.t - last < 1.4) return; if (last >= 0) { this.direct(h, src); return; }
    h.data.warn = this.t; this.toast('hero_shut'); this.w.emit({ k: 'fx', id: 'press', x: h.x, y: h.y + 1.2, z: h.z, r: 1.4 }); this.sfx('clang', h); src.hp = Math.max(6, src.hp - src.maxHp * 0.12); knock(this.w, src, src.x - h.x, 1.4, src.z - h.z);
  }
  direct(h: Actor, src: Actor): void { if (this.failed || h.data.killing) return; h.data.killing = 1; const n = this.s.deathN[h.kind] ?? 0; this.s.deathN[h.kind] = n + 1; const d = heroKill(this.w, h, src, n); this.vars.herodeath = n; this.w.later(d + 0.6, () => { this.failed = ''; this.fail('fail_hero'); }); }
}
/** Hotový úkol po chvíli zmizí ze seznamu. */
function setTimeoutTask(m: Mission, t: Task): void { m.w.later(2.6, () => { const i = m.tasks.indexOf(t); if (i >= 0) m.tasks.splice(i, 1); }); }
export { FOES };
