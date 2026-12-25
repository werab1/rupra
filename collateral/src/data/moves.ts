import type { ClipId } from '../anim/clips';

/** Úder nablízko: klip, kdy dopadne (podíl délky), násobky síly, dosah navíc, úhel, výpad. */
export interface Move { clip: ClipId; t: number; dmg: number; force: number; reach: number; arc: number; lunge: number; /** kam míří: h hlava, t trup, l nohy, x podle výšky */ aim: 'h' | 't' | 'l' | 'x'; /** strana úderu */ side: -1 | 0 | 1; multi?: boolean; down?: boolean }
const mv = (clip: ClipId, t: number, dmg: number, force: number, o: Partial<Move> = {}): Move => ({ clip, t, dmg, force, reach: 0, arc: 0.9, lunge: 0.9, aim: 'x', side: 0, ...o });
export const MOVES = {
  jab: mv('f_jab', 0.38, 0.7, 0.6, { aim: 'h', side: 1 }), cross: mv('f_cross', 0.4, 1, 1, { aim: 'h', side: -1 }), hook: mv('f_hook', 0.42, 1.15, 1.2, { aim: 'h', side: 1 }), haymaker: mv('f_heavy', 0.5, 2.2, 2.6, { aim: 'h', side: -1, lunge: 1.5 }), kick: mv('f_kick', 0.42, 0.9, 2.4, { aim: 't', reach: 0.25, lunge: 0.7 }), shove: mv('shove', 0.4, 0.2, 2.2, { aim: 't', arc: 1.1 }),
  r2l: mv('o_r2l', 0.42, 1, 1, { arc: 1.3, side: -1 }), l2r: mv('o_l2r', 0.42, 1, 1, { arc: 1.3, side: 1 }), over: mv('o_over', 0.42, 1.35, 1.4, { aim: 'h', arc: 0.6 }), thrust: mv('o_thrust', 0.42, 1.2, 0.8, { aim: 't', arc: 0.4, reach: 0.3, lunge: 1.2 }), chop: mv('o_heavy', 0.53, 2.5, 2.8, { aim: 'h', arc: 0.6, lunge: 1.6 }),
  tr2l: mv('t_r2l', 0.42, 1, 1.1, { arc: 1.6, side: -1, multi: true }), tl2r: mv('t_l2r', 0.42, 1, 1.1, { arc: 1.6, side: 1, multi: true }), tover: mv('t_over', 0.42, 1.4, 1.5, { aim: 'h', arc: 0.6 }), smash: mv('t_heavy', 0.54, 2.6, 3, { aim: 'h', arc: 0.7, lunge: 1.5 }),
  whip: mv('c_whip', 0.42, 1, 1, { arc: 0.6, aim: 'h' }), sweep: mv('c_sweep', 0.42, 0.9, 1.2, { arc: 2.6, multi: true, aim: 'l', side: -1 }), whirl: mv('c_heavy', 0.5, 2.1, 2.4, { arc: 2.2, multi: true }),
  lash: mv('cb_lash', 0.42, 1, 0.8, { arc: 0.8 }), snap: mv('cb_lash', 0.42, 1, 0.8, { arc: 0.8, side: 1 }), clamp: mv('cb_heavy', 0.5, 2, 1.4, { arc: 0.7, aim: 't', lunge: 1.4 }),
  butt: mv('g_butt', 0.42, 1, 2, { aim: 'h', arc: 0.8 }), bash: mv('s_bash', 0.42, 0.6, 3, { aim: 't', arc: 1.2, lunge: 1.4 }), bite: mv('f_jab', 0.4, 1, 1, { aim: 'l' }),
} as const satisfies Record<string, Move>;
export type MoveId = keyof typeof MOVES;
