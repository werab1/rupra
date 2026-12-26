import { LevelBuilder } from '../sim/builder';
import type { LevelData, Mood } from '../sim/leveldata';
import { S } from '../geo/styles';

const mood = (o: Partial<Mood>): Mood => ({ sky: [0x0a0d10, 0x1a2024, 0x2a2418], fog: [0x14181a, 0.018], amb: [0x7f8f98, 0.32], room: 'hall', amb1: 'machines', ...o });
/** Jatka: háky, lis, linka a kaluže. */
export function arenaMeat(): LevelData {
  const b = new LevelBuilder('arena_meat', [-17, -13, 17, 13], mood({ fog: [0x1a1414, 0.02], amb: [0xa09088, 0.3], amb1: 'machines', amb2: 'drip', wet: 0.5, grade: { con: 1.08, vig: 0.35 } }));
  b.plan({ rooms: [{ n: 'hala', r: [-15, -11, 15, 11], w: 'tileWhite', f: 'concreteDark', c: 'steelDark', h: 5 }, { n: 'mrazak', r: [15, -5, 21, 5], w: 'steel', f: 'steelDark', c: 'steelDark', h: 5 }, { n: 'rampa', r: [-21, -4, -15, 4], w: 'brickRed', f: 'concrete', c: 'steelDark', h: 5 }], open: [{ k: 'gap', x: 15, z: 0, w: 3, h: 3 }, { k: 'gap', x: -15, z: 0, w: 3, h: 3 }], h: 5, ext: 'brickRed' });
  for (const z of [-6, 0, 6]) { b.solid(-6, z, 0.6, 0.6, 0, 5, 'concrete', { bevel: 0.03 }); b.solid(6, z, 0.6, 0.6, 0, 5, 'concrete', { bevel: 0.03 }); }
  b.prop('hookrail', 0, -8.4, 0, { len: 12 }).row('carcass', 5, -5, -8.4, 5, -8.4, 0, { y: 0 }).prop('conveyor', 0, 6.4, 0, { len: 8 }).prop('press', -10.5, -7.5, 0.2, { tag: 'lis' }).prop('vat', 10.4, -7.4).prop('vat', 12.6, -5.6).prop('workbench', -11.5, 7.6, Math.PI).prop('barrel_boom', 9.4, 7.8).prop('barrel_boom', -2.6, 2.4).prop('barrel_fire', -8.5, 2.8).prop('crate', 3.4, 2.2, 0.4).prop('crate_metal', -3.4, -3.4, 0.2).prop('barrel_boom', 13, 8.4).prop('pallet', 7, 3.6, 0.8).prop('boxes', 12.4, 2.4).prop('generator', 13.4, -9.4, -0.6).prop('toolbox', -11, 7.4, 0.3, { y: 0.92 });
  for (const [x, z, c] of [[-10, -5, 0xffd8a0], [0, -5, 0xe8f4ff], [10, -5, 0xffd8a0], [-10, 5, 0xe8f4ff], [0, 5, 0xffd0a0], [10, 5, 0xe8f4ff]] as const) b.tube(x, z, 4.4, 0, { c, i: 26, r: 13, flick: x === 0 && z > 0 ? 0.3 : 0 });
  b.light(18, 3, 0, 0x7ad8ff, 18, 9).light(-18, 3.2, 0, 0xff5a3a, 16, 9).light(-10.5, 3, -7, 0xff4a30, 10, 6);
  b.sign('ČERSTVOST\nJE ZÁVAZEK', 0, 3.6, 10.88, Math.PI, 5, 1.2, 'corp').sign('NEDĚLEJ\nCHYBY', -14.88, 3, -6, Math.PI / 2, 2.6, 1.2, 'stencil', { c: 0xc9b037 }).stains(14, -14, -10, 14, 10).marks({ start: [0, 0, 0], a: [18.5, 0, -1.57], b: [-18.5, 0, 1.57], c: [0, 9.5, 3.14], d: [0, -10, 0] });
  void S; return b.done();
}
