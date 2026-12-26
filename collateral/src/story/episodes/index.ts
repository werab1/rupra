import type { EpisodeDef } from './def';
import { E01 } from './e01';
import { E02 } from './e02';

/** Všechny díly v pořadí. */
export const EPISODES: readonly EpisodeDef[] = [E01, E02];
export const episode = (n: number): EpisodeDef | undefined => EPISODES.find((e) => e.n === n);
