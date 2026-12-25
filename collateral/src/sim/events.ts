import type { DmgType, WeaponId } from '../data/weapons';
import type { Actor } from './actor';
import type { PartId } from './body';

export interface Dmg { src: Actor | null; amt: number; force: number; type: DmgType; part: PartId; x: number; y: number; z: number; dx: number; dy: number; dz: number; wpn: WeaponId | ''; stun?: number; crit?: boolean; noBlock?: boolean; fin?: boolean; /** střela přišpendlí */ pin?: boolean; fire?: boolean }
/** Události simulace pro obraz, zvuk a rozhraní. */
export type Ev =
  | { k: 'hurt'; a: Actor; d: Dmg; depth: number; armor: boolean; hp: number }
  | { k: 'sever'; a: Actor; part: PartId; d: Dmg }
  | { k: 'die'; a: Actor; d: Dmg | null; quiet?: boolean } | { k: 'down'; a: Actor } | { k: 'revive'; a: Actor }
  | { k: 'knock'; a: Actor; dx: number; dy: number; dz: number } | { k: 'rise'; a: Actor }
  | { k: 'swing'; a: Actor; w: WeaponId; heavy: boolean } | { k: 'blocked'; a: Actor; by: Actor; parry: boolean; x: number; y: number; z: number }
  | { k: 'shot'; a: Actor; w: WeaponId; x: number; y: number; z: number; tx: number; ty: number; tz: number; hit: boolean; n: number } | { k: 'dry'; a: Actor } | { k: 'reload'; a: Actor; w: WeaponId }
  | { k: 'impact'; x: number; y: number; z: number; nx: number; ny: number; nz: number; mat: string; w: WeaponId | ''; force: number }
  | { k: 'boom'; x: number; y: number; z: number; r: number; kind: 'fire' | 'gas' | 'power' | 'flash' }
  | { k: 'site'; what: 'door' | 'glass' | 'prop'; i: number; x: number; y: number; z: number; dx: number; dz: number; s: string }
  | { k: 'step'; a: Actor; mat: string; v: number } | { k: 'land'; a: Actor; v: number } | { k: 'dodge'; a: Actor } | { k: 'vault'; a: Actor }
  | { k: 'fin'; a: Actor; b: Actor; id: string } | { k: 'finev'; a: Actor; b: Actor; id: string; what: string; arg: number }
  | { k: 'bark'; a: Actor; id: string } | { k: 'sfx'; id: string; x: number; y: number; z: number; v?: number } | { k: 'fx'; id: string; x: number; y: number; z: number; dx?: number; dy?: number; dz?: number; r?: number; c?: number; t?: number; a?: Actor; b?: Actor }
  | { k: 'shake'; v: number; x?: number; z?: number } | { k: 'spot'; a: Actor; b: Actor } | { k: 'pickup'; a: Actor; id: string; n: number } | { k: 'heal'; a: Actor } | { k: 'skill'; a: Actor; id: string }
  | { k: 'hero'; hero: Actor; victim: Actor; id: string } | { k: 'power'; a: Actor; id: string; x: number; y: number; z: number; r: number; t: number } | { k: 'swap'; from: Actor; to: Actor } | { k: 'remove'; a: Actor } | { k: 'text'; s: string; x: number; y: number; z: number; c: number };
