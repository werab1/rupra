import { S, glow, tint } from '../../geo/styles';
import { defProps } from '../propdef';

/** Rekvizity vyrobené pro jeden konkrétní díl. */
export const STORYPROPS = defProps({
  /** Autobus 17 bez střechy. Počátek je na hraně mostu, kde se houpe. Předek míří na +z. */
  bus_open: { size: [3.4, 2.7, 13.4], mat: 'metal', cols: [], solid: false, dyn: true, model: (g) => {
    const p = tint(S.paintWhite, 0xb8b09a), T = S.corpTeal, F = tint(S.fabricBlue, 0x2f4a6a); g.box(0, 0.44, 1, 3.3, 0.2, 13.3, S.rubberFloor); g.box(0, 0.24, 1, 2.2, 0.24, 12.6, S.iron);
    for (const x of [-1, 1]) {
      const X = x * 1.64; g.box(X, 0.95, 1, 0.07, 0.95, 13.3, p); g.box(X * 1.004, 1.16, 1, 0.08, 0.16, 13.3, T); g.box(X, 2.52, 0.4, 0.09, 0.12, 12.1, p); for (let i = 0; i <= 9; i++) { const z = -5.6 + i * 1.46; g.box(X, 1.95, z, 0.08, 1.1, 0.1, p); if (i < 9 && i % 2) g.quad(x > 0 ? [[X, 1.45, z + 0.1], [X, 1.45, z + 1.3], [X, 1.62, z + 0.9], [X, 1.55, z + 0.4]] : [[X, 1.45, z + 1.3], [X, 1.45, z + 0.1], [X, 1.55, z + 0.4], [X, 1.62, z + 0.9]], S.glassDark); }
      // roztržená střecha: cáry plechu
      for (let i = 0; i < 8; i++) { const z = -5 + i * 1.6, w = 0.25 + ((i * 7) % 5) * 0.1; g.quad([[X, 2.57, z - 0.7], [X, 2.57, z + 0.7], [X - x * w, 2.72 + ((i * 3) % 4) * 0.12, z + 0.2], [X - x * w * 0.7, 2.66, z - 0.35]], p); g.quad([[X, 2.57, z + 0.7], [X, 2.57, z - 0.7], [X - x * w * 0.7, 2.66, z - 0.35], [X - x * w, 2.72 + ((i * 3) % 4) * 0.12, z + 0.2]], p); }
      for (const z of [-3.4, 4.6]) { g.cyl(x * 1.3, 0.12, z, 0.5, 0.5, 0.3, S.rubber, 18, { roll: (-x * Math.PI) / 2 }); g.cyl(x * 1.61, 0.12, z, 0.3, 0.26, 0.03, S.steel, 14, { roll: (-x * Math.PI) / 2 }); }
    }
    for (let i = 0; i < 7; i++) { const z = -4.4 + i * 1.42; for (const x of i === 3 ? [-1.1] : [-1.1, 1.24]) { const w = x < 0 ? 0.86 : 0.62; g.box(x, 0.98, z, w, 0.1, 0.46, F, { bevel: 0.03 }); g.box(x, 1.38, z - 0.23, w, 0.75, 0.08, F, { bevel: 0.03, pitch: -0.1 }); g.box(x, 0.75, z, w * 0.8, 0.42, 0.06, S.steelDark); } g.cyl(-0.58, 0.54, z - 0.24, 0.018, 0.018, 1.95, S.plasticYellow, 6); }
    // kabina řidiče
    g.box(-0.75, 1.3, 6.95, 1.5, 0.7, 0.5, S.plasticBlack, { bevel: 0.05 }); g.torus(-0.75, 1.62, 6.55, 0.27, 0.022, S.plasticBlack, 18, { pitch: 1.0 }); g.box(-0.75, 1.0, 5.85, 0.55, 0.12, 0.5, S.leatherBlack, { bevel: 0.03 }); g.box(-0.75, 1.4, 5.62, 0.55, 0.75, 0.1, S.leatherBlack, { bevel: 0.03 }); g.box(0.1, 1.05, 5.9, 0.05, 1.0, 1.1, p);
    g.box(0, 0.95, 7.65, 3.3, 0.95, 0.09, p, { bevel: 0.02 }); g.box(0, 2.45, 7.62, 3.3, 0.24, 0.12, S.plasticBlack); g.box(0, 2.45, 7.7, 1.7, 0.18, 0.02, glow(0xffa020, 3)); for (const x of [-1.2, 1.2]) { g.box(x, 0.85, 7.72, 0.36, 0.2, 0.06, glow(0xfff2d0, 8), { bevel: 0.02 }); g.box(x * 1.32, 1.95, 7.62, 0.08, 1.05, 0.1, p); }
    for (let i = 0; i < 9; i++) { const a = -1.4 + i * 0.35; g.quad([[a, 2.33, 7.62], [a + 0.33, 2.33, 7.62], [a + 0.18, 2.33 - 0.12 - ((i * 5) % 7) * 0.06, 7.6], [a + 0.1, 2.33 - 0.1, 7.6]], S.glass); }
    g.box(0, 0.3, 7.78, 3.0, 0.24, 0.12, S.steelDark, { bevel: 0.03 }); for (const x of [-1.25, 1.25]) { g.box(x, 1.5, -5.62, 0.8, 2.1, 0.08, p); g.box(x, 0.8, -5.68, 0.18, 0.3, 0.05, glow(0xff2010, 4)); } g.box(0, 2.45, -5.62, 1.8, 0.24, 0.1, S.plasticBlack); g.box(0, 2.45, -5.68, 0.6, 0.18, 0.02, glow(0xffa020, 3));
  } },
  firetruck: { size: [2.5, 3.1, 8.4], mat: 'metal', cols: [[0, 0, 0, 2.5, 2.9, 8.4]], light: { y: 3.4, z: 3, c: 0xff3a20, i: 16, r: 13, flick: 1 }, model: (g) => {
    const r = tint(S.paintRed, 0x9a1c14); g.box(0, 1.75, -0.9, 2.5, 2.1, 6.4, r, { bevel: 0.05 }); g.box(0, 1.6, 3.3, 2.45, 2.2, 1.9, r, { bevel: 0.09 }); g.box(0, 2.15, 4.27, 2.1, 0.85, 0.03, S.glassDark); g.box(0, 0.6, 4.3, 2.5, 0.32, 0.2, S.chrome, { bevel: 0.04 }); g.box(0, 0.62, 0, 2.3, 0.3, 8.2, S.iron);
    for (const x of [-1, 1]) { g.box(x * 1.255, 1.35, -0.9, 0.02, 0.18, 6.2, S.plasticWhite); for (let i = 0; i < 4; i++) { g.box(x * 1.26, 1.95, -3.3 + i * 1.55, 0.02, 0.95, 1.35, S.steel, { bevel: 0.01 }); g.box(x * 1.275, 1.55, -3.3 + i * 1.55, 0.02, 0.04, 0.4, S.steelDark); } g.box(x * 1.23, 2.15, 3.4, 0.03, 0.75, 1.0, S.glassDark); g.box(x * 0.9, 1.0, 4.27, 0.36, 0.24, 0.06, glow(0xfff2d0, 8)); for (const z of [-2.8, 2.7]) { g.cyl(x * 1.02, 0.5, z, 0.5, 0.5, 0.28, S.rubber, 18, { roll: (-x * Math.PI) / 2 }); g.cyl(x * 1.31, 0.5, z, 0.3, 0.26, 0.03, S.steel, 14, { roll: (-x * Math.PI) / 2 }); } }
    g.box(0, 2.78, 3.4, 1.8, 0.16, 0.4, glow(0xff2a18, 6), { bevel: 0.03 }); for (const x of [-0.4, 0.4]) g.rod(x, 2.98, -4.4, x, 3.1, 2.4, 0.045, S.steel, 6); for (let i = 0; i < 15; i++) g.rod(-0.4, 2.99 + i * 0.008, -4.2 + i * 0.46, 0.4, 2.99 + i * 0.008, -4.2 + i * 0.46, 0.022, S.steel, 5);
  } },
  /** Pás skleněné fasády: osm takových jede nahoru, když lávka klesá. Přední strana míří na -z. */
  facade_strip: { size: [18, 4, 0.4], mat: 'metal', cols: [], solid: false, dyn: true, model: (g) => {
    g.box(0, 0.35, 0, 18, 0.7, 0.4, S.corpDark); for (let i = 0; i < 9; i++) { const x = -8 + i * 2; const lit = (i * 7) % 5; g.box(x, 2.35, 0.02, 1.86, 3.2, 0.12, lit === 0 ? glow(0xffe0a8, 0.9) : lit === 3 ? glow(0x7fd8cc, 0.35) : S.glassDark); if (lit === 0) { g.box(x - 0.3, 1.5, -0.06, 0.36, 0.9, 0.02, S.steelDark); g.ball(x - 0.3, 2.12, -0.06, 0.13, 0.13, 0.05, S.steelDark, 8); } g.box(x + 1, 2.35, -0.04, 0.12, 3.3, 0.22, S.steel); }
  } },
  /** Závěsná lávka umývačů oken. */
  gondola: { size: [9, 1.1, 2], mat: 'metal', cols: [], solid: false, model: (g) => {
    g.box(0, -0.12, 0, 9, 0.24, 2, S.steelDark); g.box(0, 0.012, 0, 8.9, 0.02, 1.9, S.grate); for (const z of [-1, 1]) for (const y of [0.55, 1.05]) g.rod(-4.5, y, z, 4.5, y, z, 0.03, S.plasticYellow, 6); for (let x = -4.5; x <= 4.5; x += 1.5) for (const z of [-1, 1]) g.rod(x, 0, z, x, 1.05, z, 0.03, S.plasticYellow, 6); for (const x of [-4.3, 4.3]) { for (const z of [-0.8, 0.8]) g.rod(x, 1, z, x * 0.98, 24, 0, 0.018, S.steel, 5); g.box(x, 0.8, 0, 0.5, 0.6, 0.7, S.paintYellow, { bevel: 0.05 }); g.cyl(x, 0.8, 0, 0.28, 0.28, 0.9, S.steel, 14, { pitch: Math.PI / 2 }); } g.box(1.2, 0.2, 0.6, 0.36, 0.4, 0.36, S.plasticBlue); g.box(0.6, 0.2, 0.62, 0.36, 0.4, 0.36, S.plasticWhite); g.rod(-1, 0.03, 0.7, -0.2, 0.06, 0.4, 0.02, S.woodPale, 5);
  } },
});
