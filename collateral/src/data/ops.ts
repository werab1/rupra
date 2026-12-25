import type { ClipId } from '../anim/clips';
import type { HazKind } from '../sim/hazards';
import type { DmgType } from './weapons';

/** Kam schopnost dopadne: na sebe, před sebe, na cíl, kam míří pohled. */
export type Where = 'self' | 'front' | 'target' | 'aim';
interface At { /** sekunda od začátku */ at: number; /** obrazový a zvukový efekt */ fx: string }
/** Stavební kameny schopností. Sdílí je bossové, Prime Time, parta i ukradené Grafty. */
export type Op =
  | (At & { k: 'aoe'; where?: Where; d?: number; r: number; dmg: number; force?: number; type?: DmgType; up?: number; push?: number; stun?: number; slow?: number; /** varování před dopadem */ wait?: number; haz?: readonly [HazKind, number, number, number] })
  | (At & { k: 'cone'; r: number; arc: number; dmg: number; force?: number; type?: DmgType; push?: number; up?: number; stun?: number; slow?: number })
  | (At & { k: 'beam'; dur: number; len: number; w: number; dps: number; type?: DmgType; push?: number })
  | (At & { k: 'proj'; n: number; gap: number; spread: number; v: number; dmg: number; what: 'knife' | 'orb' | 'spike' | 'coin' | 'card' | 'debris' | 'vial'; home?: boolean; big?: boolean; grav?: number; boom?: number; prop?: string })
  | (At & { k: 'field'; where?: Where; haz: HazKind; r: number; t: number; str: number })
  | (At & { k: 'dash'; d: number; v: number; w: number; dmg: number; force?: number; type?: DmgType; fire?: boolean })
  | (At & { k: 'tele'; d: number; behind?: boolean })
  | (At & { k: 'buff'; t: number; dmg?: number; inv?: boolean; hide?: boolean; fast?: boolean; numb?: boolean })
  | (At & { k: 'stop'; t: number })
  | (At & { k: 'mark'; r: number; t: number; /** po uplynutí zasáhne */ dmg?: number })
  | (At & { k: 'heal'; r: number; hp: number; eat?: boolean; drain?: boolean })
  | (At & { k: 'lift'; where?: Where; r: number; t: number; drop?: number })
  | (At & { k: 'pull'; r: number; f: number; arc?: number })
  | (At & { k: 'grab'; r: number; then: 'throw' | 'slam' | 'crush'; dmg: number })
  | (At & { k: 'summon'; n: number; who: string; t: number })
  | (At & { k: 'mind'; r: number; t: number; mode: 'rage' | 'sleep' | 'flee' | 'blind' | 'freeze'; arc?: number })
  | (At & { k: 'decoy'; n: number; t: number })
  | (At & { k: 'toss'; n: number; gap: number; r: number; dmg: number })
  | (At & { k: 'random'; n: number; gap: number; from: readonly string[] })
  | (At & { k: 'echo'; n: number; gap: number });
export interface SkillDef { id: string; cd: number; clip: ClipId; /** délka gesta */ d: number; ops: readonly Op[]; /** dosah pro AI [od, do] a váha výběru */ ai?: readonly [number, number, number]; /** cena v životech */ cost?: number; /** kolikrát za misi */ uses?: number; air?: boolean }
export const sk = (id: string, cd: number, clip: ClipId, d: number, ops: readonly Op[], ai?: readonly [number, number, number], o: Partial<SkillDef> = {}): SkillDef => ({ id, cd, clip, d, ops, ai, ...o });
