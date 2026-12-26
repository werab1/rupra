import type { Gen, Mission, StageDef } from '../sim/mission';
import { pawnshop } from '../levels/base';
import { prop } from './kit';

/** Živé pozadí hlavního menu: noc v zastavárně, déšť za výlohou. */
export const MENU_STAGE: StageDef = { id: 'menu', level: () => pawnshop('zastavarna_menu'), music: 'menu', run };
function* run(m: Mission): Gen {
  m.music('menu', 0); m.noFail = true; m.free = false; m.bars = true; const g = m.npc('maggie', 'maggie', { x: -1.7, z: 1.75, yaw: 0.12 }); prop(g, 'lean'); const t = m.npc('theo', 'theo', 'theo'); prop(t, 'type'); const c = m.npc('clause', 'clause', 'clause'); prop(c, 'sleep'); const r = m.npc('ruth', 'ruth', { x: 2.7, z: 3.35, yaw: -2.5 }); prop(r, 'read');
  m.crew({ x: 0, z: -7.4 }, ['bishop'], { weapons: { bishop: ['fists'] } }); m.lead.still = true; m.lead.loop = 'sit_table';
  const S: [number, [number, number, number], [number, number, number], number, [number, number, number], [number, number, number]][] = [
    [15, [2.5, 1.55, 6.6], [-1.9, 1.15, 1.8], 38, [1.5, 1.5, 5.5], [-1.8, 1.2, 1.8]], [13, [-0.7, 1.35, 3.9], [-1.8, 1.36, 1.9], 34, [-0.45, 1.35, 3.6], [-1.75, 1.36, 1.9]], [13, [0.6, 2.3, 14.6], [-0.6, 1.7, 7], 40, [-1.2, 2.1, 13.2], [-0.6, 1.6, 6]], [12, [3.1, 1.6, -3.7], [4.5, 1.0, -6.2], 40, [3.5, 1.5, -4.0], [4.6, 1.0, -6.2]]];
  for (let i = 0; ; i++) { const q = S[i % S.length]!; m.cut(q[1], q[2], q[3], { p2: q[4], l2: q[5], hand: q[0] + 1 }); m.vars.shot = i; const t0 = m.t; if (m.shot) m.shot.t = 0; yield () => m.t - t0 >= q[0]; }
}
