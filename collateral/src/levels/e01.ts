import { S, glow } from '../geo/styles';
import { LevelBuilder } from '../sim/builder';
import type { LevelData } from '../sim/leveldata';
import { BM } from '../sim/space';
import { bedroom, clutter, houses, kitchen, living, parked } from './kit';
import { MOOD } from './moods';

const PI = Math.PI;
/** Most Saltmarsh: autobus 17 visí přes zábradlí. Hrana mostu je na z = 7. */
export function bridge(): LevelData {
  const b = new LevelBuilder('e01_most', [-40, -9, 40, 16], MOOD.dusk({ rain: 0.55, wet: 1, wind: 0.5, fog: [0x3c3438, 0.011], amb1: 'rain', amb2: 'wind' }));
  b.street(-40, -8, 40, 7, { dir: 'x', walk: 1.8, line: 'white' }).stains(18, -36, -6, 36, 5, ['oil', 'puddle', 'crack']).decal('crack', 0, 5, 5, 4).decal('oil', 0.6, 2.4, 2.2, 3);
  // voda hluboko dole, pilíře a ocelová konstrukce
  b.vis(0, 60, (g) => g.quad([[-160, -17, 170], [160, -17, 170], [160, -17, -110], [-160, -17, -110]], 'water')).vis(0, 0, (g) => { g.box(0, -0.7, -0.5, 80, 1.2, 15.6, S.concreteDark, { skip: '+y' }); for (const x of [-24, 24]) g.box(x, -9, -0.5, 4, 16, 11, S.concrete, { bevel: 0.2 }); });
  for (const z of [-8.3, 7.3]) for (let x = -36; x < 40; x += 8) { b.solid(x, z, 0.5, 0.5, 0, 9, 'steelDark', { bevel: 0.03 }); b.vis(x + 4, z, (g) => { g.box(x + 4, 9, z, 8.4, 0.5, 0.45, S.iron); g.rod(x, 9, z, x + 8, 0.3, z, 0.11, S.iron, 6); g.rod(x + 8, 9, z, x, 0.3, z, 0.11, S.iron, 6); }); }
  for (let x = -40; x <= 40; x += 16) b.vis(x, 0, (g) => { g.box(x, 9, -0.5, 0.45, 0.4, 15.6, S.iron); });
  b.fence(-40, -7.9, 40, -7.9, 1.15, 'rail').fence(-40, 6.9, -1.95, 6.9, 1.15, 'rail').fence(1.95, 6.9, 40, 6.9, 1.15, 'rail').col(-20.9, 6.9, 37.9, 0.3, 0, 4, BM.MOVE).col(20.9, 6.9, 37.9, 0.3, 0, 4, BM.MOVE).col(0, -7.9, 80, 0.3, 0, 4, BM.MOVE).col(-39.6, 0, 0.4, 15, 0, 4, BM.MOVE).col(39.6, 0, 0.4, 15, 0, 4, BM.MOVE);
  b.vis(0, 7, (g) => { g.rod(-1.95, 1.1, 6.9, -2.3, 0.4, 8.6, 0.05, S.iron, 6).rod(1.95, 1.1, 6.9, 2.4, 0.2, 8.2, 0.05, S.iron, 6).rod(-1.95, 0.55, 6.9, -2.1, -0.2, 8.1, 0.04, S.iron, 6); });
  // autobus: vnitřek je průchozí, vjíždí se zadními dveřmi
  b.prop('bus_open', 0, 7, 0, { tag: 'bus', noCol: true }).floor(-1.6, 1.4, 1.6, 14.7, null, 0.54, 'rubber').stairs(-0.85, 0.2, 0.85, 1.4, 0, 0.54, 'z', 'steelDark', true).col(-1.64, 8, 0.12, 13.3, 0, 1.45, BM.ALL).col(1.64, 8, 0.12, 13.3, 0, 1.45, BM.ALL).col(-1.64, 8, 0.12, 13.3, 1.45, 3, BM.MOVE).col(1.64, 8, 0.12, 13.3, 1.45, 3, BM.MOVE).col(0, 14.6, 3.4, 0.2, 0, 3).col(-1.28, 1.38, 0.76, 0.12, 0, 2.6).col(1.28, 1.38, 0.76, 0.12, 0, 2.6).col(-0.75, 14.05, 1.5, 0.6, 0.5, 1.6, BM.MOVE).col(-0.75, 12.75, 0.6, 0.5, 0.5, 1.7, BM.MOVE).col(0.12, 13.0, 0.08, 0.7, 0.5, 1.5, BM.MOVE);
  for (let i = 0; i < 7; i++) { const z = 2.6 + i * 1.42; b.col(-1.14, z - 0.06, 0.9, 0.5, 0.5, 1.6, BM.MOVE); if (i !== 3) b.col(1.26, z - 0.06, 0.64, 0.5, 0.5, 1.6, BM.MOVE); }
  b.light(-1.2, 0.9, 16, 0xfff0d0, 30, 14).light(0, 2.6, 4, 0xffe2b0, 6, 6).light(0, 2.6, 9.5, 0xffe2b0, 6, 6).light(0.8, 2.3, 13.4, 0xffa850, 5, 5);
  // stojící doprava, dav, přenosový vůz
  for (const [x, z, y] of [[-9, 3, 1.5], [-15, 3.2, 1.62], [-21, 2.8, 1.55], [8.6, -4, -1.5], [15, -3.6, -1.62], [22, -4, -1.5], [28, 3, 1.4], [-29, -3.8, -1.55]] as const) b.prop('car', x, z, y, { on: true });
  b.prop('van', 19, 3, 1.75, { c: 0xd8dcdc, tag: 'tvvan' }).sign('HERO FEED\nŽIVĚ', 18.4, 1.5, 1.97, PI, 2.6, 0.9, 'corp', { glow: 0.5 }).prop('cam_tv', 5.6, 1.2, -1.3, { tag: 'kamera' }).prop('stagelight', 6.8, 3.2, -1.7, { on: true, tag: 'svetlo' }).prop('policecar', -25, -1.6, 1.9).prop('barrier', 4.4, -2.6, 1.4).prop('barrier', 4.6, 0.4, 1.57).prop('cone', 3, 5.8).prop('cone', -3.2, 5.6).prop('cone', -3.4, 2.4);
  b.light(6.2, 2.4, 3, 0xf4f8ff, 26, 13, { cone: [-0.85, -0.15, 0.3, 0.6], shaft: true, tag: 'svetlo' }).light(-25, 2, -1.6, 0x4a7aff, 18, 14, { flick: 0.8 });
  for (const [x, z, y] of [[-12, -7.4, 0], [4, -7.4, 0], [20, -7.4, 0], [-28, -7.4, 0], [-12, 6.5, PI], [12, 6.5, PI], [30, 6.5, PI]] as const) b.lamp(x, z, y, { h: 6, i: 24 });
  b.sign('MOST SALTMARSH\nvýška 17 m', -16, 5.2, -7.95, 0, 4.6, 1.2, 'street').sign('KDYŽ PADÁŠ, USMĚJ SE.\nMONUMENT', 25, 6.8, -7.9, 0, 9, 2.6, 'corp', { glow: 0.7, c: 0xe9f4f2 });
  return b.marks({ start: [0, 5.4, 0, 0.54], zed: [-0.75, 13.3, PI, 0.54], p1: [0.5, 12.3, PI, 0.54], p2: [0.25, 11.0, PI, 0.54], p3: [0.3, 9.6, PI, 0.54], p4: [0.2, 8.3, PI, 0.54], p5: [0.1, 3.7, 0, 0.54], p6: [0.45, 2.4, 0, 0.54], ven: [0, -0.8, PI], naradi: [0.95, 1.9, 0, 0.54], monument: [-4.6, 1.6, 1.2], chytit: [0, 0.35, 0], rick: [-5.8, -0.4, 1.2], reporter: [3.4, -0.4, -1.0], dav: [6, -1.4, -1.2], pryc: [12, -4.4, 1.5] }).zone('dav', 5.4, -5.8, 12.5, 0.6).zone('zachraneni', -7, -6.4, -1.5, -2.6).zone('bus', -1.6, 1.4, 1.6, 14.7, 0, 3).done();
}

const FL = [0, 3.1, 6.2, 9.3] as const;
/** Tallow Street 17: čtyři hořící patra spojená schodišti. Pro přehlednost navigace leží vedle sebe. */
export function tallow(): LevelData {
  const b = new LevelBuilder('e01_dum', [-3, -7, 68, 7], MOOD.fire({ fog: [0x2c1c12, 0.045] }));
  FL.forEach((y, i) => {
    const x = i * 17; const W = (['wallpaperGreen', 'wallpaperCream', 'wallpaperBlue', 'wallpaperRed'] as const)[i]!;
    b.plan({ y, h: 2.9, ext: 'plasterDirty', trim: 'woodDark', rooms: [{ n: `ch${i}`, r: [x, -1.1, x + 13, 1.1], w: 'plasterDirty', f: i ? 'woodOld' : 'tileBlack', c: 'plasterDirty', skip: '' }, { n: `bytA${i}`, r: [x + 1, 1.1, x + 7, 5.6], w: W, f: 'woodDark', c: 'plaster' }, { n: `bytB${i}`, r: [x + 7, 1.1, x + 13, 5.6], w: W, f: 'carpetGreen', c: 'plaster' }, { n: `bytC${i}`, r: [x + 1, -5.6, x + 7, -1.1], w: 'plasterYellow', f: 'linoGreen', c: 'plaster' }, { n: `bytD${i}`, r: [x + 7, -5.6, x + 13, -1.1], w: 'plasterPink', f: 'carpetRed', c: 'plaster' }],
      open: [...(i ? [{ k: 'gap' as const, x, z: 0, w: 1.5, h: 2.3 }] : [{ k: 'dbl' as const, x, z: 0, tag: 'vchod' }]), ...(i < 3 ? [{ k: 'gap' as const, x: x + 13, z: 0, w: 1.5, h: 2.3 }] : []), { k: 'door', x: x + 3.4, z: 1.1, tag: `A${i}` }, { k: 'door', x: x + 9.6, z: 1.1, tag: `B${i}`, locked: i === 0 || i === 3 }, { k: 'door', x: x + 4.6, z: -1.1, tag: `C${i}`, locked: i === 0 }, { k: 'door', x: x + 10.4, z: -1.1, tag: `D${i}`, locked: i === 1 }, ...(i === 2 ? [{ k: 'gap' as const, x: x + 7, z: 3.6, w: 1.3, h: 2 }] : []), { k: 'win', x: x + 4, z: 5.6 }, { k: 'win', x: x + 10, z: 5.6, tag: `okno${i}` }, { k: 'win', x: x + 4, z: -5.6 }, { k: 'win', x: x + 10, z: -5.6 }] });
    if (i < 3) { b.stairs(x + 13, -0.95, x + 17, 0.95, y, FL[i + 1]!, 'x', 'woodDark').wall(x + 13, 1.05, x + 17, 1.05, 6.2, 'plasterDirty', 0.2, y).wall(x + 13, -1.05, x + 17, -1.05, 6.2, 'plasterDirty', 0.2, y).ceil(x + 13, -1, x + 17, 1, 'plasterDirty', y + 6.1); }
    b.lift = y; living(b, x + 3.9, 3.4, -PI / 2, { c: [0x5a4a34, 0x6a2a24, 0x2a4a4a, 0x4a4a5a][i] }); bedroom(b, x + 11.2, 4, 0, { tv: false, c: [0x7a6a4a, 0x4a5a7a, 0x7a4a4a, 0x3a5a4a][i] }); kitchen(b, x + 4, -4.9, PI, { len: 2, fridge: true }); b.prop('table', x + 4.2, -2.9, 0.2).prop('chair', x + 5.2, -2.6, -1.4).prop('wardrobe', x + 12.5, -4.6, -PI / 2).prop('dresser', x + 8, -5.1, 0).prop('radiator', x + 10, -5.3, 0).prop('washer', x + 8, -3, PI / 2); b.lift = 0;
    b.bulb(x + 3, 0, y + 2.75, { i: i === 3 ? 0 : 3, flick: 0.5 }).light(x + 10, y + 1.6, 4.8, 0xff7a30, 16, 8, { flick: 0.4 }).light(x + 4, y + 1.6, -4.6, 0xff8a40, 10, 7, { flick: 0.4 }).light(x + 6.5, y + 2.4, 0, 0xff8a40, 7, 7, { flick: 0.5 }).stains(9, x + 0.5, -5, x + 12.5, 5, ['soot', 'soot', 'stain', 'crack'], y + 0.012);
    b.sign(String(i + 1), x + 0.12, y + 1.7, -0.95 + 0.55, PI / 2, 0.34, 0.42, 'paper').zone(`patro${i}`, x, -5.6, x + 13, 5.6, y - 0.3, y + 2.6).zone(`vys${i}`, x + 9, -1.2, x + 13, 1.2, y - 0.3, y + 2.6);
  });
  // vstup, schránky, hasičák; ve druhém patře zával
  b.floor(-3, -2, 0, 2, 'sidewalk', 0).col(-2.9, 0, 0.2, 5, 0, 4).col(-1.5, 2.1, 3, 0.2, 0, 4).col(-1.5, -2.1, 3, 0.2, 0, 4).light(-1.5, 2.6, 0, 0x7a9aff, 8, 6).prop('extinguisher', 1.4, 0.82, PI, { y: 0.9, noCol: true, tag: 'hasicak' }).prop('mailbox', 0.5, -0.8, PI / 2).prop('extinguisher', 35.4, 0.82, PI, { y: 7.1, noCol: true, tag: 'hasicak2' }).prop('rubble', 40.4, 0.3, 0.4, { y: 6.2, s: 1.15 }).prop('rubble', 40.9, -0.5, 2, { y: 6.2 }).col(40.6, 0, 1.4, 2.2, 6.2, 8.9);
  b.prop('photo_frame', 59.2, 5.0, PI, { y: 10.1, noCol: true });
  return b.marks({ start: [0.9, 0, PI / 2], fenn: [3.8, 5.0, PI], ven: [0.6, 0, -PI / 2], hasicak: [1.4, 0.55, 0], hasicak2: [35.4, 0.5, 0, 6.2], pell: [27.8, -3.2, 0.4, 3.1], marta: [27.0, -3.9, 0.6, 3.1], horke: [38.6, -1.0, PI, 6.2], sam: [61.4, 2.7, -1.2, 9.3], samdvere: [60.6, 0.6, 0, 9.3], skrin: [60.6, 1.75, 0, 9.3], uSama: [60.5, 2.5, 1.2, 9.3] }).done();
}

/** Ulice před domem: hasiči, dav, obrazovka a hrdina, který přijel pózovat. */
export function frontStreet(): LevelData {
  const b = new LevelBuilder('e01_ulice', [-24, -9, 24, 9], MOOD.rain({ rain: 0.7, ash: 0.5, sky: [0x0a0a0e, 0x2a1c18, 0x6a3414], fog: [0x2a1e1a, 0.016] }));
  b.street(-24, -8, 24, 8, { dir: 'x', walk: 2.6 }); houses(b, 'x', -24, -7, 8, PI, 10, { lit: 0.3 }); houses(b, 'x', 7, 24, 8, PI, 10, { lit: 0.3 }); houses(b, 'x', -24, 24, -8, 0, 10, { lit: 0.35 });
  b.building(0, 13, 14, 10, 15, { yaw: PI, k: 'tenement', s: 'brickDark', lit: 0, esc: true }).vis(0, 8, (g) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { if (i === 0 && j > 0 && j < 3) continue; const x = -4.9 + j * 3.25, y = 1.6 + i * 3.4; g.box(x, y + 0.35, 7.93, 1.25, 1.5, 0.05, glow([0xff7a20, 0xff9a38, 0xff5a14][(i + j) % 3]!, 2.4 + ((i * 3 + j) % 3) * 1.2)); g.box(x, y + 1.5, 7.9, 1.5, 0.9, 0.04, S.plasticBlack); } g.box(0, 1.15, 7.9, 1.7, 2.3, 0.1, glow(0xff8a30, 1.5)); });
  for (const [x, y] of [[-4.5, 3], [0, 6], [4.5, 9], [0, 12]] as const) b.light(x, y, 5.6, 0xff7a28, 40, 17, { flick: 0.35 });
  b.sign('17', 1.5, 2.5, 7.85, PI, 0.5, 0.6, 'street').prop('firetruck', -10.5, 2.4, PI / 2, { tag: 'hasici' }).prop('policecar', 10.4, 3, -1.8).prop('van', 15.5, -2.6, -1.5, { c: 0xe4ecec }).sign('HALCYON', 15.2, 1.6, -3.63, PI, 2.4, 0.6, 'corp', { glow: 0.6 }).prop('hbed', -4.4, -1.2, PI / 2, { tag: 'nositka' }).prop('stagelight', 7.6, -5.2, -0.6, { on: true }).prop('stagelight', 2.2, -5.4, 0.5, { on: true }).prop('cam_tv', 5.2, -5, 0, { tag: 'kamera' }).prop('barrier', -1.6, -4.6, 0).prop('barrier', 1.2, -4.9, 0.1).prop('barrier', -6.6, -4.7, 0).prop('firehose', -7.8, 0.6, 0.6);
  b.vis(-2, 2, (g) => g.tube([[-7, 0.05, 1], [-5, 0.05, 0.2], [-3.4, 0.05, 2.4], [-2.2, 0.05, 4.6], [-2, 0.05, 7]], 0.05, S.rubber, 7)).prop('bigscreen', -17, -7.2, 0.5, { y: 1.6, on: true, noCol: true, tag: 'platno' }).sign('18:42:07\nZÁCHRANA STOLETÍ', -16.87, 3.85, -6.96, 0.5, 7.4, 3.6, 'screen').prop('flowers', -3.55, -1.75, 0.3, { tag: 'kvetiny', noCol: true }).light(-16, 3.6, -5, 0x8adcd6, 22, 13, { flick: 0.2 }).light(4.8, 2.4, -3.4, 0xf4f8ff, 30, 12, { cone: [0, -0.2, 1, 0.5], shaft: true });
  parked(b, 'x', -23, -14, 4.2, 1); clutter(b, 'x', 8, 23, 7.3, PI); clutter(b, 'x', -23, 23, -7.3, 0, 9); b.lamp(-6, -7.5, 0).lamp(12, 7.5, PI).lamp(20, -7.5, 0, { flick: 0.3 }).stains(16, -20, -6, 20, 6, ['puddle', 'soot', 'crack', 'oil']);
  b.col(-23.6, 0, 0.4, 18, 0, 5).col(23.6, 0, 0.4, 18, 0, 5).col(0, 7.9, 14, 0.4, 0, 5);
  return b.marks({ start: [0, 6.6, PI], nositka: [-3.5, -1.2, -PI / 2], monument: [5, -0.6, PI], rick: [6.6, 0.6, -2.4], holt: [-5.4, 1.2, 0.8], medik: [-6, -1.2, PI / 2], g1: [9, 0.8, -PI / 2], g2: [9.4, -1.6, -PI / 2], g3: [11, 1.6, -PI / 2], g4: [11.4, -0.4, -PI / 2], maggie: [-3.5, -2.8, 0], auto: [10.4, 1.4, 0], zena: [0.8, 2.6, PI] }).zone('dav', -8, -7, 4, -5.2).zone('dav2', 11.5, -6.6, 20, -4.5).zone('stred', -6, -4, 8, 5).done();
}
