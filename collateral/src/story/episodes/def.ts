import type { GuestId, StoryState } from '../state';
import type { KitId, MemberId } from '../../data/kits';
import type { StageDef } from '../../sim/mission';

/** Jeden díl. Texty má v lang/cs/epNN.txt. */
export interface EpisodeDef {
  n: number; title: string; /** jednodílná postava */ guest: GuestId; /** hrdinové, kteří se v dílu opravdu objeví */ heroes: readonly KitId[]; stages: readonly StageDef[];
  /** kdo jde: pevně, nebo null = vybírá hráč v základně */ crew?: (s: StoryState) => readonly MemberId[] | null;
  /** co ještě načíst předem */ looks?: readonly string[]; text: string; /** základna se před dílem přeskočí */ noBase?: boolean; /** hudba */ music?: string; /** lidé ze střihů Offsetu: vzhled a póza */ cuts?: readonly (readonly [string, string])[];
}
export const ep = (d: EpisodeDef): EpisodeDef => d;
