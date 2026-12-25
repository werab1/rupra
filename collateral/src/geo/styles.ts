/** Styly povrchů: barva, vrstva detailní textury, drsnost, kovovost, vyzařování. */
export const LAYERS = [
  'flat', 'noise', 'asphalt', 'concrete', 'brick', 'plaster', 'plank', 'wood', 'tile', 'mosaic',
  'carpet', 'fabric', 'denim', 'leather', 'knit', 'metal', 'rust', 'corrugated', 'grate', 'marble',
  'granite', 'dirt', 'grass', 'snow', 'paper', 'skin', 'flesh', 'bone', 'hair', 'grime',
  'shingle', 'cobble', 'wallpaper', 'rubber', 'foliage', 'bark', 'felt', 'cardboard', 'feather', 'mold', 'folds',
] as const;
export type Layer = (typeof LAYERS)[number];
/** Kolik metrů pokryje jedno opakování textury. */
export const LAYER_SIZE: Record<Layer, number> = {
  flat: 4, noise: 3, asphalt: 3, concrete: 4, brick: 2, plaster: 3, plank: 2, wood: 1.6, tile: 2, mosaic: 1,
  carpet: 1.2, fabric: 0.35, denim: 0.3, leather: 0.5, knit: 0.3, metal: 1.5, rust: 2, corrugated: 2, grate: 1, marble: 3,
  granite: 1.5, dirt: 3, grass: 2, snow: 4, paper: 0.6, skin: 0.35, flesh: 0.4, bone: 0.4, hair: 0.25, grime: 2,
  shingle: 2, cobble: 2, wallpaper: 1.6, rubber: 0.8, foliage: 1, bark: 1, felt: 0.8, cardboard: 1, feather: 0.4, mold: 1.4, folds: 0.75,
};
const LIDX: Record<string, number> = Object.fromEntries(LAYERS.map((l, i) => [l, i]));
export const layerIndex = (l: Layer): number => LIDX[l] ?? 0;

export interface Style { c: number; l: Layer; r: number; m: number; e: number; s: number }
export const st = (c: number, l: Layer = 'flat', r = 0.8, m = 0, e = 0, s = 1): Style => ({ c, l, r, m, e, s });
export const tint = (s: Style, c: number): Style => ({ ...s, c });
export const glow = (c: number, e = 3): Style => st(c, 'flat', 0.6, 0, e);

/** Pojmenované styly, na které odkazují úrovně a rekvizity. */
export const S = {
  // ulice
  asphalt: st(0x2a2c2f, 'asphalt', 0.82), asphaltDry: st(0x3a3b3c, 'asphalt', 0.95), sidewalk: st(0x55565a, 'concrete', 0.88),
  curb: st(0x6c6d70, 'concrete', 0.85), linePaint: st(0xb9b7a6, 'noise', 0.8), lineYellow: st(0xc9a227, 'noise', 0.8), cobble: st(0x46443f, 'cobble', 0.8),
  dirt: st(0x3d3226, 'dirt', 0.98), grass: st(0x3a4a26, 'grass', 0.98), grassDry: st(0x6b6238, 'grass', 0.98), snow: st(0xdfe6ee, 'snow', 0.75), gravel: st(0x5a5650, 'granite', 0.95, 0, 0, 2), sand: st(0x9a8662, 'dirt', 0.98),
  water: st(0x10222a, 'noise', 0.08, 0.1), ice: st(0xb8d2dc, 'marble', 0.1),
  // stěny
  brickRed: st(0x6e3a2c, 'brick', 0.92), brickDark: st(0x3d2a26, 'brick', 0.92), brickYellow: st(0x8a7448, 'brick', 0.92), brickWhite: st(0xa9a59b, 'brick', 0.9),
  concrete: st(0x77777a, 'concrete', 0.9), concreteDark: st(0x3f4042, 'concrete', 0.9), concreteLight: st(0xa7a7a5, 'concrete', 0.88),
  plaster: st(0xb5ad9b, 'plaster', 0.92), plasterDirty: st(0x87806c, 'plaster', 0.95), plasterGreen: st(0x6f7f68, 'plaster', 0.92), plasterBlue: st(0x5f7280, 'plaster', 0.92), plasterPink: st(0xb0827c, 'plaster', 0.92), plasterWhite: st(0xd9d7cf, 'plaster', 0.85), plasterRed: st(0x6a2524, 'plaster', 0.9), plasterYellow: st(0xb39a55, 'plaster', 0.92),
  wallpaperGreen: st(0x4d5c46, 'wallpaper', 0.9), wallpaperRed: st(0x64302c, 'wallpaper', 0.9), wallpaperCream: st(0xa89a78, 'wallpaper', 0.9), wallpaperBlue: st(0x3b4c5e, 'wallpaper', 0.9),
  corpWhite: st(0xe4eaea, 'flat', 0.35), corpPanel: st(0xc9d4d4, 'noise', 0.3, 0.1), corpTeal: st(0x3fb8af, 'flat', 0.35), corpDark: st(0x15282a, 'flat', 0.25, 0.2), tealGlow: glow(0x3fe0d4, 3.2),
  // podlahy
  linoleum: st(0x7c7a68, 'mosaic', 0.45), linoGreen: st(0x5c6e5d, 'mosaic', 0.4), tileWhite: st(0xc5c8c4, 'tile', 0.28), tileBlack: st(0x1e2022, 'tile', 0.2), tileGreen: st(0x5a7a68, 'tile', 0.3), tileBlue: st(0x4e7486, 'tile', 0.25), tileRed: st(0x7a3a30, 'tile', 0.35),
  woodFloor: st(0x6b4c30, 'plank', 0.6), woodDark: st(0x3a2618, 'wood', 0.55), woodMid: st(0x6e4a2a, 'wood', 0.6), woodLight: st(0xa9804e, 'wood', 0.65), woodPale: st(0xc4a678, 'wood', 0.7), woodOld: st(0x5b5044, 'plank', 0.95), woodBlack: st(0x1c1512, 'wood', 0.35), parquet: st(0x8a5c34, 'plank', 0.3),
  carpetRed: st(0x6b1f22, 'carpet', 0.98), carpetBlue: st(0x26364f, 'carpet', 0.98), carpetGrey: st(0x55575a, 'carpet', 0.98), carpetGreen: st(0x2f4a38, 'carpet', 0.98), carpetPurple: st(0x43264a, 'carpet', 0.98), carpetGold: st(0x8a6a2a, 'carpet', 0.95),
  marbleWhite: st(0xd8d6d0, 'marble', 0.14), marbleBlack: st(0x1a1b1e, 'marble', 0.12), marbleGreen: st(0x2f4f45, 'marble', 0.14), granite: st(0x5f5d5c, 'granite', 0.35), graniteDark: st(0x2b2b2e, 'granite', 0.3),
  felt: st(0x1f5a3a, 'felt', 0.98), rubberFloor: st(0x24262a, 'rubber', 0.85), grate: st(0x4d5052, 'grate', 0.6, 0.7),
  // kovy, plasty, látky
  steel: st(0x8d9398, 'metal', 0.38, 0.9), steelDark: st(0x3b3f43, 'metal', 0.45, 0.85), iron: st(0x2a2b2d, 'metal', 0.6, 0.8), rust: st(0x6b4027, 'rust', 0.9, 0.35), chrome: st(0xc8ccd0, 'flat', 0.12, 1), brass: st(0xb08a3c, 'metal', 0.3, 0.95), gold: st(0xe0b040, 'metal', 0.18, 1), copper: st(0x9c5b3a, 'metal', 0.35, 0.95),
  corrugated: st(0x70767a, 'corrugated', 0.6, 0.6), corrugatedRed: st(0x7a352c, 'corrugated', 0.7, 0.4), corrugatedBlue: st(0x34506a, 'corrugated', 0.7, 0.4), corrugatedGreen: st(0x3b5a44, 'corrugated', 0.7, 0.4),
  plasticWhite: st(0xd8d8d2, 'flat', 0.45), plasticGrey: st(0x8b8d8f, 'flat', 0.5), plasticBlack: st(0x17181a, 'flat', 0.45), plasticRed: st(0xa02a22, 'flat', 0.4), plasticYellow: st(0xc9a51f, 'flat', 0.45), plasticBlue: st(0x24508a, 'flat', 0.4), plasticGreen: st(0x2f7a48, 'flat', 0.4), plasticOrange: st(0xc85a1c, 'flat', 0.45), plasticPink: st(0xd0708c, 'flat', 0.45),
  paintRed: st(0x8f1f1c, 'noise', 0.35, 0.3), paintBlue: st(0x1f3f66, 'noise', 0.35, 0.3), paintGreen: st(0x274f38, 'noise', 0.35, 0.3), paintWhite: st(0xc9c9c4, 'noise', 0.35, 0.2), paintBlack: st(0x121315, 'noise', 0.25, 0.3), paintYellow: st(0xc99a1e, 'noise', 0.35, 0.3), paintTan: st(0x9a8662, 'noise', 0.4, 0.3), paintGrey: st(0x5c6166, 'noise', 0.35, 0.4), paintBrown: st(0x4a3022, 'noise', 0.35, 0.3),
  fabricRed: st(0x7a2422, 'fabric', 0.98), fabricBlue: st(0x2c4060, 'fabric', 0.98), fabricGrey: st(0x6a6b6d, 'fabric', 0.98), fabricWhite: st(0xcfcac0, 'fabric', 0.95), fabricGreen: st(0x44573f, 'fabric', 0.98), fabricBrown: st(0x5a4431, 'fabric', 0.98), fabricBlack: st(0x1c1c1f, 'fabric', 0.98), fabricYellow: st(0xb08c34, 'fabric', 0.98), fabricPink: st(0xc08a90, 'fabric', 0.98), fabricPurple: st(0x4c2f58, 'fabric', 0.98),
  velvetRed: st(0x7c1420, 'felt', 0.7), velvetBlack: st(0x141216, 'felt', 0.7),
  leatherBrown: st(0x4d2f1f, 'leather', 0.5), leatherBlack: st(0x17161a, 'leather', 0.42), leatherRed: st(0x6e1a1a, 'leather', 0.45), leatherGreen: st(0x2c4636, 'leather', 0.5),
  rubber: st(0x151517, 'rubber', 0.85), cardboard: st(0x9a7a52, 'cardboard', 0.95), paper: st(0xd9d3bf, 'paper', 0.95), paperOld: st(0xb8a67c, 'paper', 0.95), foam: st(0xc7b48a, 'noise', 0.98),
  glass: st(0x86a7ad, 'flat', 0.06, 0.1), glassDark: st(0x0e1518, 'flat', 0.06, 0.3), glassTeal: st(0x2c7f7a, 'flat', 0.06, 0.2), mirror: st(0xb9c4c8, 'flat', 0.02, 1),
  screen: glow(0x7fb6c4, 1.4), screenOff: st(0x0b0d0f, 'flat', 0.12, 0.2),
  // organické
  skin: st(0xc99b7b, 'skin', 0.55), flesh: st(0x7d1a18, 'flesh', 0.25), meat: st(0x9a3a32, 'flesh', 0.35), fat: st(0xd2b98c, 'flesh', 0.4), bone: st(0xd6caa8, 'bone', 0.6), foliage: st(0x2f4a22, 'foliage', 0.95), foliageDry: st(0x7a6a30, 'foliage', 0.95), pine: st(0x1f3a28, 'foliage', 0.95), bark: st(0x43352a, 'bark', 0.98), mold: st(0x7f8a5a, 'mold', 0.95), moldDark: st(0x3f4a33, 'mold', 0.9),
  flowerWhite: st(0xe6e2d6, 'fabric', 0.9), flowerRed: st(0xa11c28, 'fabric', 0.9), flowerPink: st(0xd07a90, 'fabric', 0.9), flowerYellow: st(0xd8b040, 'fabric', 0.9), candle: st(0xe8dcc0, 'flat', 0.5),
  // světla
  bulbWarm: glow(0xffc27a, 6), bulbSodium: glow(0xffa53a, 7), bulbCold: glow(0xd8ecff, 5), bulbRed: glow(0xff3020, 5), bulbGreen: glow(0x58ff80, 4), neonPink: glow(0xff3f8a, 5), neonBlue: glow(0x4aa8ff, 5), neonYellow: glow(0xffd23f, 5), neonRed: glow(0xff3b2a, 5), neonGreen: glow(0x5cff7a, 4), neonPurple: glow(0xb060ff, 5), winWarm: glow(0xffc070, 1.3), winCold: glow(0xbfdcff, 1.0), winTeal: glow(0x7ff0e6, 1.2), winDark: st(0x0c1014, 'flat', 0.12, 0.3), ember: glow(0xff6a1c, 4),
} as const satisfies Record<string, Style>;
export type StyleId = keyof typeof S;
export type StyleRef = StyleId | Style;
export const sty = (r: StyleRef): Style => (typeof r === 'string' ? S[r] : r);
