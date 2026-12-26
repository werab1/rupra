import { S } from '../geo/styles';
import { LevelBuilder } from '../sim/builder';
import type { LevelData } from '../sim/leveldata';
import { houses, lamps } from './kit';
import { MOOD } from './moods';

const PI = Math.PI, H = PI / 2;
/** Plac Halcyon Pictures: papírová kopie Mirror Square. Fasády mají jen přední stranu. */
export function backlot(id: string, night = false): LevelData {
  const b = new LevelBuilder(id, [-34, -24, 34, 24], night ? MOOD.night({ dust: 0.5, ash: 0.4, amb: [0x9a7a60, 0.5] }) : MOOD.dusk({ dust: 0.3 }));
  b.floor(-34, -24, 34, 24, 'asphaltDry').floor(-16, -11, 16, 11, 'cobble', 0.02).floor(-34, 13, 34, 24, 'gravel', 0.01);
  // fasády: zepředu náměstí, zezadu prkna
  houses(b, 'x', -16, -2, 12, PI, 1, { h: [9, 12], w: [7, 7], lit: 0.5 }); houses(b, 'x', 2, 16, 12, PI, 1, { h: [8, 11], w: [7, 7], lit: 0.5 }); houses(b, 'z', -11, -2.5, -17, H, 1, { h: [8, 10], w: [4.2, 4.3], lit: 0.4 }); houses(b, 'z', 3, 11, -17, H, 1, { h: [8, 10], w: [4, 4], lit: 0.4 });
  b.vis(0, 14, (g) => { for (let x = -15; x <= 15; x += 3) { if (Math.abs(x) < 2.6) continue; g.box(x, 4, 13.3, 0.12, 8, 0.12, S.woodPale); g.box(x, 3, 14.6, 0.12, 6.6, 0.12, S.woodPale, { pitch: -0.5 }); g.box(x + 1.4, 3.2, 13.25, 2.9, 0.12, 0.08, S.woodPale); } for (let z = -10; z <= 10; z += 3) { if (Math.abs(z) < 2.6) continue; g.box(-18.4, 4, z, 0.12, 8, 0.12, S.woodPale); g.box(-19.6, 3, z, 0.12, 6.4, 0.12, S.woodPale, { roll: 0.5 }); } });
  // náměstí
  b.prop('statue', -1, 1.5, PI, { s: 1.1, tag: 'socha' }).prop('tram', 9.5, 5.6, H, { tag: 'tramvaj', c: 0xa02820 }).prop('busstop', 5.4, 9.4, PI).prop('newsstack', 7.2, 9.6, PI).prop('bench', -7, 9.2, PI).prop('bench', -10, 9.2, PI).prop('trafficlight', -14.6, -9.4, 0).prop('trafficlight', 14.6, -9.4, PI).prop('car', -9.6, -6.6, H, {}).prop('oldcar', 6.4, -7.6, H + 0.1).prop('hotdog', -11.6, 3.6, 0.5).prop('mailbox', 13.6, 9.8, PI).prop('phonebooth', -14.6, 9.6, PI).prop('planter', -4.4, -2.4, 0).prop('planter', 2.6, -2.4, 0).prop('planter', -4.4, 5.2, 0).prop('trashcan', 3.6, 9.8, 0);
  b.vis(0, 3, (g) => { for (const z of [4.9, 6.3]) g.box(0, 0.035, z, 32, 0.03, 0.1, S.steel); }); b.sign('MIRROR SQUARE', 0, 6.4, 11.35, PI, 5, 0.8, 'street').sign('(kulisa 1:1)', 0, 5.7, 11.36, PI, 2.4, 0.4, 'stencil');
  // tábor režiséra
  b.prop('cam_film', 19, -3.4, -H).prop('cam_tv', 18.6, 2.6, -H - 0.3).prop('dirchair', 21, -2.2, -H).prop('dirchair', 21, -0.8, -H).prop('table', 23.6, 1.2, H).prop('papers', 23.6, 1.2, 0.3, { y: 0.78, noCol: true }).prop('bigscreen', 26.4, -2, -H, { s: 0.42 }).prop('speaker', 17.6, 8.6, -2.4).prop('stagelight', 17.4, -7.4, -1.1, { on: true }).prop('stagelight', 17.6, 6.4, -2, { on: true }).prop('stagelight', -14.6, -3.4, 1.2, { on: true }).prop('spool', 25.4, 4.4, 0).prop('generator', 28.4, 5.6, -H, { tag: 'agregat' }).prop('scaffold', 23, -9.6, 0, { tag: 'jerab' }).prop('crane_hook', 23, -9.6, 0, { y: 3, noCol: true });
  b.light(17, 5, -6, 0xffe0b0, night ? 34 : 40, 20, { shaft: true }).light(17, 5, 6, 0xffe0b0, night ? 30 : 36, 20).light(-13, 4.6, -3, 0xffd0a0, night ? 24 : 26, 16);
  // karavany
  b.prop('trailer', -28, -12, 0, { c: 0xd8d4c8 }).prop('trailer', -28, 6, 0, { c: 0xc8d0d8 }).prop('bathtub', -23.6, -2.4, H).prop('chair', -23.4, -4.4, 0.4).prop('coatrack', -25.8, -4.6, 0).prop('cutlery', -24.6, 0.2, 0, { noCol: true }).sign('11', -26.66, 2, -4, H, 1, 1, 'print', { c: 0xc0281e }).sign('KOMPARZ\nTUDY', -26.66, 1.8, 4, H, 1.8, 1, 'hand').prop('table', -23, 9, 0).prop('watercooler', -22, 10.4, PI).prop('seats', -24.6, 13, PI).prop('toilet', -31.4, 0.4, 0);
  // klece ztrát a nálezů
  const cage = (x: number, z: number, t: string, yaw: number): void => { b.prop('crate', x - 0.8, z, 0.2).prop('boxes', x + 0.9, z + 0.1, 0.6).prop('shelf', x, z + 0.9 * Math.cos(yaw + PI), yaw).prop('toolbox', x, z - 0.2, 0.4).sign(t, x, 2.5, z + 0.62 * Math.cos(yaw + PI), yaw, 2.2, 0.5, 'stencil'); };
  cage(24, 14.6, 'ZTRÁTY A NÁLEZY 1', PI); cage(-21.4, 17.4, 'ZTRÁTY A NÁLEZY 2', PI); cage(6, -17.6, 'ZTRÁTY A NÁLEZY 3', 0);
  b.solid(-8, -20, 18, 0.3, 0, 7, 'paintGreen').prop('stagelight', -14, -17, 2.4, { on: true }).prop('stagelight', -2, -17, -2.4, { on: true }).prop('crate', -10, -16.6, 0.3).prop('snowman', -6, -18, 0.2).prop('coffin', -12.4, -18, 0.3).prop('xmastree', -4, -18.4, 0).prop('barrel_fire', 30.4, 12, 0).prop('barrel', 29.8, 13, 0).prop('sandbags', 14.4, 1.6, H).prop('sandbags', 1.6, -9.6, 0).prop('barrier', -13, -10.4, 0.1);
  b.fence(-34, -23.6, 34, -23.6, 3, 'wood').fence(-34, 23.6, 34, 23.6, 3, 'wood').fence(-33.6, -24, -33.6, 24, 3, 'wood').fence(33.6, -24, 33.6, -3, 3, 'wood').fence(33.6, 3, 33.6, 24, 3, 'wood').prop('barrier', 33.2, -1.5, H).sign('HALCYON PICTURES\nTICHO, UMÍRÁ SE', 31.2, 3, 4.2, -H, 4, 1.4, 'corp'); b.prop('van', 30.6, -8, PI, { c: 0x3a3a34, tag: 'dodavka' });
  lamps(b, [[-24, -6], [-24, 12], [28, 10], [30, 2.4]], 4.6, 0xffb468, night ? 16 : 10, 11); b.stains(20, -30, -20, 30, 20, ['crack', 'oil', 'tag']);
  if (night) { b.light(-6, 6, -12, 0xc8d8ff, 40, 22).light(2, 5, 8, 0xffa860, 14, 12).prop('wreck', 4, -2.6, 0.7).prop('rubble', -7, 7.6, 0.4).prop('rubble', 10.4, 9.4, 1, { noCol: true }).prop('barrel_fire', -12, 0, 0).prop('barrel_fire', 7, 1.4, 0); }
  return b.marks({ start: [29, 0.6, -H], start2: [30, -1, -H], otto: [20.4, -4.6, -H], otto2: [21.4, 0.8, -H], asistent: [24, 3.4, -2], vana: [-23.6, -2.4, H], uVany: [-21.6, -2.2, -H], stul: [23.6, 2.6, PI], brana: [31.6, 0, H], ln: [-6, 0, H], stred: [0, -4.4, 0],
    n1: [-10, -4.6, 0], n2: [9, -5.6, 0], n3: [-12.6, 6.4, 0], n4: [2.8, 8.4, 0], n5: [13.4, 3, 0], n6: [-2.6, 3.2, 0], k1: [24, 13.2, 0], k2: [-21.4, 16, 0], k3: [6, -16.2, PI], z1: [-15.4, 0.4, H], z2: [0, 12.4, PI], z3: [14, -10, -1], z4: [-14, -10, 1], z5: [16, 9, -2], dan: [-20.6, -1.2, H] })
    .zone('namesti', -13, -8, 13, 9).zone('brana', 30, -3, 34, 3).zone('kulisa', -17, -11, 17, 14).done();
}
