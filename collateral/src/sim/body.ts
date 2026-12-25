import { sat } from '../core/math';
import { LIMB } from '../geo/bones';
import type { DmgType } from '../data/weapons';

/** Část těla: látka/zbroj, kůže, sval, kost. */
export interface Part { cloth: number; skin: number; muscle: number; bone: number; gone: boolean }
export const HEAD = LIMB.head, TORSO = LIMB.torso, ARML = LIMB.armL, ARMR = LIMB.armR, LEGL = LIMB.legL, LEGR = LIMB.legR;
export type PartId = 0 | 1 | 2 | 3 | 4 | 5;
const BONE = [90, 42, 30, 30, 46, 46] as const, MUSC = [60, 22, 26, 26, 38, 38] as const;
/** Síla potřebná k oddělení části těla. Trup oddělit nejde. */
export const SEVER = [1e9, 78, 54, 54, 72, 72] as const;
export const PART_MUL = [1, 2.3, 0.62, 0.62, 0.7, 0.7] as const;
/** Kolik poškození pustí jednotlivé vrstvy: látka, kůže, sval, kost. */
const LAY: Record<DmgType, readonly [number, number, number, number]> = { blunt: [0.3, 0.3, 0.65, 1.15], cut: [1, 1.25, 0.85, 0.6], pierce: [0.5, 0.7, 0.75, 0.45], shot: [0.8, 0.55, 0.85, 0.75], burn: [1, 1.5, 0.3, 0], acid: [2.6, 1.3, 0.75, 0.2], shock: [0, 0.2, 0.3, 0], boom: [1, 1, 1, 1], fall: [0, 0.3, 0.7, 1.3], crush: [0.4, 0.8, 1.1, 1.7], power: [0.4, 0.6, 1, 1.2], drown: [0, 0, 0, 0], bleed: [0, 0, 0, 0] };
/** Kolik krvácení způsobí rána. */
export const BLEED: Record<DmgType, number> = { blunt: 0.12, cut: 0.75, pierce: 0.6, shot: 0.6, burn: 0, acid: 0.2, shock: 0, boom: 0.6, fall: 0.05, crush: 0.5, power: 0.3, drown: 0, bleed: 0 };
export interface Armor { /** zbroj trupu, hlavy, končetin */ t: number; h: number; l: number }
export const ARMOR = { none: { t: 4, h: 0, l: 3 }, cloth: { t: 10, h: 0, l: 8 }, leather: { t: 24, h: 0, l: 16 }, vest: { t: 70, h: 0, l: 10 }, guard: { t: 60, h: 34, l: 14 }, riot: { t: 95, h: 70, l: 45 }, plate: { t: 170, h: 130, l: 90 } } as const satisfies Record<string, Armor>;
export type ArmorId = keyof typeof ARMOR;

export class Body {
  readonly p: Part[];
  constructor(armor: ArmorId = 'cloth', public k = 1) { const a = ARMOR[armor]; this.p = [0, 1, 2, 3, 4, 5].map((i) => ({ cloth: i === 0 ? a.t : i === 1 ? a.h : a.l, skin: 12 * k, muscle: MUSC[i]! * k, bone: BONE[i]! * k, gone: false })); }
  /** Projde vrstvami. Vrátí skutečný zásah do zdraví a hloubku rány 0..3. */
  hit(part: PartId, amt: number, type: DmgType): { hp: number; depth: number; armor: boolean } {
    const q = this.p[part]!; const [kc, ks, km, kb] = LAY[type]; let armor = false; if (q.cloth > 0 && kc > 0) { const soak = Math.min(q.cloth, amt * kc); const hard = q.cloth > 20 ? 0.72 : 0.25; q.cloth -= soak; amt -= Math.min(amt * hard, soak * hard); armor = hard > 0.5; }
    q.skin -= amt * ks; const under = q.skin <= 0; q.muscle -= amt * km * (under ? 1 : 0.35); q.bone -= amt * kb * (q.muscle <= 0 ? 1 : 0.55); return { hp: amt * PART_MUL[part]!, depth: q.bone <= 0 ? 3 : q.muscle <= 0 ? 2 : under ? 1 : 0, armor };
  }
  /** Odletí část těla touto silou? */
  severs(part: PartId, force: number, type: DmgType): boolean { const q = this.p[part]!; if (part === TORSO || q.gone) return false; if (type === 'blunt' || type === 'fall' || type === 'burn' || type === 'shock' || type === 'drown' || type === 'bleed') return false; if (q.bone > 0) return false; return force >= SEVER[part]! * this.k; }
  /** Zranění nohou: 0 zdravá .. 1 nepoužitelná. */
  limp(part: PartId): number { const q = this.p[part]!; return q.gone ? 1 : sat(1 - Math.max(0, q.bone) / (BONE[part]! * this.k)) * 0.8 + (q.muscle <= 0 ? 0.2 : 0); }
  get canStand(): boolean { return !(this.p[LEGL]!.gone || this.p[LEGR]!.gone || (this.p[LEGL]!.bone <= 0 && this.p[LEGR]!.bone <= 0)); }
  get canHold(): boolean { return !this.p[ARMR]!.gone; }
  /** Ošetření: zavře kůži a svaly, kost jen zčásti. */
  mend(k: number): void { this.p.forEach((q, i) => { if (q.gone) return; q.skin = Math.max(q.skin, 12 * k); q.muscle = Math.max(q.muscle, MUSC[i]! * k); q.bone = Math.max(q.bone, BONE[i]! * k * 0.7); }); }
}
