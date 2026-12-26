import type { ClipId } from '../anim/clips';
import type { AnimIn } from '../anim/animator';
import type { Move } from '../data/moves';
import { MAIN_WEAPONS, UPGRADES, weapon, type GunDef, type MainWeapon, type Weapon, type WeaponId } from '../data/weapons';
import type { SkillDef } from '../data/ops';
import { Body, LEGL, LEGR, type ArmorId } from './body';

export type Team = 'crew' | 'halcyon' | 'law' | 'hunter' | 'remainder' | 'mob' | 'civ' | 'hero' | 'gang' | 'dead' | 'none';
/** Co chce postava dělat. Stejné pro hráče, AI i testovacího bota. */
export interface Intent { mx: number; mz: number; run: boolean; crouch: boolean; yaw: number; pitch: number; aim: boolean; attack: boolean; heavy: boolean; block: boolean; dodge: boolean; reload: boolean; use: boolean; grab: boolean; sk1: boolean; sk2: boolean; ult: boolean; heal: boolean; cmd: boolean; swap: number }
export const noIntent = (): Intent => ({ mx: 0, mz: 0, run: false, crouch: false, yaw: 0, pitch: 0, aim: false, attack: false, heavy: false, block: false, dodge: false, reload: false, use: false, grab: false, sk1: false, sk2: false, ult: false, heal: false, cmd: false, swap: -1 });
export interface Slot { id: WeaponId; w: Weapon; g: GunDef | null; ammo: number; res: number; up: [boolean, boolean]; wear: number; mul: { dmg: number; force: number; reach: number; stun: number; pull: number; boom: number } }
export type ActKind = 'atk' | 'dodge' | 'reload' | 'hit' | 'stagger' | 'use' | 'throw' | 'vault' | 'getup' | 'fin' | 'finv' | 'skill' | 'cine' | 'land' | 'heal';
export interface Act { id: ClipId | ''; k: ActKind; t: number; d: number; done: boolean; mv: Move | null; tgt: Actor | null; /** řízený posun za sekundu */ vx: number; vz: number; /** od jakého podílu jde přerušit */ cancel: number; heavy: boolean; tick: ((a: Actor, u: number, dt: number) => void) | null; end: (() => void) | null }

export function slot(id: WeaponId, res = 0, up: [boolean, boolean] = [false, false]): Slot {
  const w = weapon(id); const mul = { dmg: 1, force: 1, reach: 0, stun: 1, pull: 1, boom: 1 }; let g: GunDef | null = w.gun ? { ...w.gun } : null;
  if ((MAIN_WEAPONS as readonly string[]).includes(id)) UPGRADES[id as MainWeapon].forEach((u, i) => { if (!up[i as 0 | 1]) return; mul.dmg *= u.mdmg ?? 1; mul.force *= u.mforce ?? 1; mul.reach += u.reach ?? 0; mul.stun *= u.mstun ?? 1; mul.pull *= u.mpull ?? 1; mul.boom *= u.boomR ?? 1; if (g) { const { mdmg, mforce, reach, mstun, mpull, boomR, ...rest } = u; void mdmg; void mforce; void reach; void mstun; void mpull; void boomR; g = { ...g, ...rest }; } });
  return { id, w, g, ammo: g?.mag ?? 0, res, up, wear: w.wear ?? 0, mul };
}
export interface ActorSpec { look: string; name?: string; kind?: string; team?: Team; x: number; y?: number; z: number; yaw?: number; hp?: number; armor?: ArmorId; h?: number; weapons?: (WeaponId | Slot)[]; poise?: number; walk?: number; run?: number; hero?: boolean; dog?: boolean; drone?: boolean; scale?: number; r?: number; tag?: string }

/** Jedna postava ve světě. Data simulace, bez grafiky. */
export class Actor implements AnimIn {
  /** pořadí ve světě, přiděluje World.add */ id = 0; look: string; name: string; kind: string; team: Team; tag: string; x: number; y: number; z: number; vx = 0; vy = 0; vz = 0; yaw: number; pitch = 0; r: number; h: number; scaleK: number;
  hp: number; maxHp: number; body: Body; bleed = 0; poise: number; maxPoise: number; stam = 100; st: 'ok' | 'wounded' | 'down' | 'dead' = 'ok'; walk: number; run: number; gone = false;
  slots: Slot[]; cur = 0; /** schopnosti Q, F, T */ skills: (SkillDef | null)[] = [null, null, null]; basic: SkillDef | null = null; it: Intent = noIntent(); private pb = 0; act: AnimIn['act'] = ''; a: Act | null = null; ctl = -1; brain: Brain | null = null; combo = 0; comboT = 0; fireT = 0; reloadT = 0;
  // stavy
  burn = 0; acid = 0; shock = 0; dizzy = 0; slow = 0; blindT = 0; asleep = false; inv = 0; parry = 0; guard = false; hero = false; exposed = false; dog: boolean; drone: boolean; ghost = false; still = false; noHurt = false; essential = false; grav = 1; floatH = 0; adren = 0; numb = 0; bank = 0; hidden = 0; marked = 0; weak = 0; held: Actor | null = null; heldBy: Actor | null = null; /** koho nese (v náručí, na rameni) a kdo nese jeho */ load: Actor | null = null; rides: Actor | null = null; rideK: 0 | 1 = 0; downT = 0; revive = 0; bandages = 0; healT = 0; sk1T = 0; sk2T = 0; ultT = 0; ultUses = 0; fallY = 0; grounded = true; gy = 0; stepT = 0; dirt = 0; bloodOn = 0; wantFin: Actor | null = null; carryProp = -1; data: Record<string, number> = {}; lastHurt = -99; lastBy: Actor | null = null; killer = ''; speakT = 0; dmgMul = 1; ignore = false; seat = false; gait = 1;
  // animace
  hold: AnimIn['hold'] = 'none'; mode: AnimIn['mode'] = 'n'; crouch = 0; air = 0; actT = 0; actD = 0; loop: AnimIn['loop'] = ''; limpL = 0; limpR = 0; tired = 0; float = 0; sway = 0; stiff = 0; lookAt: [number, number, number] | null = null; lookA: Actor | null = null; gaze: [number, number, number] | null = null; talk = 0; brow = 0; recoil = 0; grip: AnimIn['grip'] = null; blind = false; scale = 1; drunk = 0;
  constructor(s: ActorSpec) {
    this.look = s.look; this.name = s.name ?? s.look; this.kind = s.kind ?? s.look; this.team = s.team ?? 'none'; this.tag = s.tag ?? ''; this.x = s.x; this.y = s.y ?? 0; this.gy = this.y; this.z = s.z; this.yaw = s.yaw ?? 0; this.it.yaw = this.yaw; this.r = s.r ?? (s.dog ? 0.28 : 0.31); this.h = s.h ?? 1.78; this.scale = s.scale ?? 1; this.scaleK = (this.h / 1.78) * this.scale; this.hp = this.maxHp = s.hp ?? 100; this.body = new Body(s.armor ?? 'cloth', Math.max(1, this.maxHp / 100)); this.poise = this.maxPoise = s.poise ?? 50; this.walk = s.walk ?? 1.6; this.run = s.run ?? 5.4; this.hero = !!s.hero; this.dog = !!s.dog; this.drone = !!s.drone; this.slots = (s.weapons ?? ['fists']).map((q) => (typeof q === 'string' ? slot(q, 999) : q)); if (!this.slots.length) this.slots.push(slot('fists')); this.syncHold();
  }
  aimGaze(): void { this.gaze = this.lookA && !this.lookA.gone ? [this.lookA.x, this.lookA.eye(), this.lookA.z] : this.lookAt; }
  get slot(): Slot { return this.slots[this.cur] ?? this.slots[0]!; }
  get wpn(): Weapon { return this.slot.w; }
  get alive(): boolean { return this.st !== 'dead' && !this.gone; }
  get able(): boolean { return (this.st === 'ok' || this.st === 'wounded') && !this.gone && !this.asleep && !this.heldBy && !this.rides; }
  get busy(): boolean { return this.a !== null && this.a.t < this.a.d * this.a.cancel; }
  get stunned(): boolean { return this.shock > 0 || this.dizzy > 0; }
  eye(): number { return this.drone ? this.y : this.y + (this.dog ? 0.62 : (1.62 - this.crouch * 0.42) * this.scaleK) * (this.st === 'down' ? 0.6 : 1); }
  gunY(): number { return this.drone ? this.y : this.y + (1.42 - this.crouch * 0.4) * this.scaleK; }
  dist(o: { x: number; z: number }): number { return Math.hypot(o.x - this.x, o.z - this.z); }
  /** Hrana tlačítka: true jen v kroku stisknutí. */
  pressed(bit: number, now: boolean): boolean { const was = (this.pb & (1 << bit)) !== 0; if (now) this.pb |= 1 << bit; else this.pb &= ~(1 << bit); return now && !was; }
  setAct(id: ClipId | '', k: ActKind, d: number, o: Partial<Act> = {}): Act { this.a?.end?.(); const a: Act = { id, k, t: 0, d, done: false, mv: null, tgt: null, vx: 0, vz: 0, cancel: 1, heavy: false, tick: null, end: null, ...o }; this.a = a; this.act = id; this.actT = 0; this.actD = d; return a; }
  clearAct(): void { const a = this.a; this.a = null; this.act = ''; this.actT = 0; this.actD = 0; a?.end?.(); }
  equip(i: number): boolean { if (i < 0 || i >= this.slots.length || i === this.cur) return false; this.cur = i; this.fireT = 0.25; this.syncHold(); return true; }
  give(s: Slot): void { const i = this.slots.findIndex((q) => q.id === s.id); if (i >= 0) { const q = this.slots[i]!; q.res += s.ammo + s.res; q.wear = Math.max(q.wear, s.wear); this.cur = i; } else { this.slots.push(s); this.cur = this.slots.length - 1; } this.syncHold(); }
  drop(i = this.cur): Slot | null { if (this.slots.length <= 1 && this.slot.id === 'fists') return null; const [s] = this.slots.splice(i, 1); if (!this.slots.length) this.slots.push(slot('fists')); this.cur = Math.min(this.cur, this.slots.length - 1); this.syncHold(); return s ?? null; }
  has(id: WeaponId): Slot | undefined { return this.slots.find((s) => s.id === id); }
  syncHold(): void { const w = this.wpn; this.hold = w.hold; this.grip = w.grip ?? null; if (!this.body.canHold && w.id !== 'fists') { this.hold = 'none'; this.grip = null; } }
  syncLimp(): void { this.limpL = this.body.limp(LEGL); this.limpR = this.body.limp(LEGR); }
  speedMul(): number { const l = Math.max(this.limpL, this.limpR); return (1 - 0.55 * l) * (this.slow > 0 ? 0.5 : 1) * (this.adren > 0 ? 1.12 : 1) * (this.held ? 0.55 : 1) * (this.wpn.speed ? (1 + this.wpn.speed) / 2 : 1); }
}
/** Mozek postavy: každý krok naplní záměr. */
export interface Brain { think(a: Actor, dt: number): void; alert?(a: Actor, src: Actor | null, x: number, z: number, k: number): void }
