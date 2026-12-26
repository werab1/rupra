import type { EpisodeDef } from './def';
import { E01 } from './e01';

/** Všechny díly v pořadí. */
export const EPISODES: readonly EpisodeDef[] = [E01];
export const episode = (n: number): EpisodeDef | undefined => EPISODES.find((e) => e.n === n);
