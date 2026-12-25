import { Rng } from '../core/rng';
import type { Geo } from '../geo/builder';
import { S, tint, type StyleRef } from '../geo/styles';

export interface FacadeOpts {
  yaw?: number; s?: StyleRef; /** typ domu */ k?: 'tenement' | 'tower' | 'warehouse' | 'shop' | 'house' | 'blank' | 'art';
  lit?: number; litStyle?: StyleRef; floorH?: number; /** stěny s okny: n e s w (předek n = +z) */ sides?: string; roof?: boolean; seed?: number; ground?: StyleRef; esc?: boolean;
}

/** Fasáda domu: okna, římsy, požární schodiště, střešní nádrže. Jen vzhled, kolizi řeší úroveň. */
export function facade(g: Geo, x: number, z: number, w: number, d: number, h: number, o: FacadeOpts): void {
  const r = new Rng(o.seed ?? 1); const k = o.k ?? 'tenement'; const s = o.s ?? (k === 'tower' ? 'corpDark' : k === 'warehouse' ? 'corrugated' : k === 'house' ? 'plaster' : 'brickDark'); const fh = o.floorH ?? (k === 'tower' ? 3.6 : 3.2); const lit = o.lit ?? 0.28; const sides = o.sides ?? 'nesw';
  g.push(x, 0, z, o.yaw ?? 0); g.box(0, h / 2, 0, w, h, d, s, { skip: '-y' });
  const gs = o.ground; if (gs) g.box(0, fh / 2, 0, w + 0.06, fh, d + 0.06, gs, { skip: '-y' });
  const litS = [o.litStyle ?? S.winWarm, S.winCold, S.winWarm];
  const face = (len: number, dist: number, yaw: number) => {
    g.push(Math.sin(yaw) * dist, 0, Math.cos(yaw) * dist, yaw);
    if (k === 'tower') {
      const nf = Math.floor(h / fh), n = Math.max(1, Math.round(len / 3)); for (let f = 0; f < nf; f++) for (let i = 0; i < n; i++) { const on = r.chance(lit); const a = -len / 2 + (len * i) / n + 0.06, b = -len / 2 + (len * (i + 1)) / n - 0.06, y0 = f * fh + 0.35, y1 = (f + 1) * fh - 0.1; g.quad([[a, y0, 0.03], [b, y0, 0.03], [b, y1, 0.03], [a, y1, 0.03]], on ? (o.litStyle ?? S.winTeal) : S.winDark); }
      for (let f = 0; f <= nf; f++) g.box(0, f * fh + 0.1, 0.04, len, 0.12, 0.1, S.steelDark); return void g.pop();
    }
    const nf = Math.max(1, Math.floor((h - 0.6) / fh)), ww = k === 'warehouse' ? 2.4 : k === 'house' ? 1.2 : 1.05, wh = k === 'warehouse' ? 1 : 1.55, gap = k === 'warehouse' ? 4.4 : 2.5; const n = Math.max(1, Math.floor((len - 0.8) / gap));
    for (let f = 0; f < nf; f++) {
      if (k === 'warehouse' && f < nf - 1) continue; if (f === 0 && (k === 'shop' || gs)) { if (k === 'shop') shop(g, len, fh, r); continue; } if (k === 'blank') continue;
      for (let i = 0; i < n; i++) {
        const cx = (i - (n - 1) / 2) * gap, y0 = f * fh + (k === 'warehouse' ? fh - 1.3 : 0.95); const on = r.chance(lit); const v = r.next();
        g.quad([[cx - ww / 2 - 0.09, y0 - 0.09, 0.012], [cx + ww / 2 + 0.09, y0 - 0.09, 0.012], [cx + ww / 2 + 0.09, y0 + wh + 0.09, 0.012], [cx - ww / 2 - 0.09, y0 + wh + 0.09, 0.012]], k === 'house' ? S.plasticWhite : S.concreteDark);
        const ws = on ? r.pick(litS) : S.winDark; g.quad([[cx - ww / 2, y0, 0.025], [cx + ww / 2, y0, 0.025], [cx + ww / 2, y0 + wh, 0.025], [cx - ww / 2, y0 + wh, 0.025]], ws); g.box(cx, y0 + wh * 0.5, 0.035, ww, 0.05, 0.03, S.concreteDark); g.box(cx, y0 - 0.07, 0.07, ww + 0.3, 0.09, 0.2, S.concrete);
        if (on && v < 0.4) g.quad([[cx - ww / 2, y0 + wh * 0.45, 0.028], [cx + ww / 2, y0 + wh * 0.45, 0.028], [cx + ww / 2, y0 + wh, 0.028], [cx - ww / 2, y0 + wh, 0.028]], tint(S.fabricBrown, v < 0.2 ? 0x8a6a4a : 0x6a7a7a)); else if (v > 0.86 && k === 'tenement') { g.box(cx, y0 + 0.2, 0.22, 0.7, 0.42, 0.45, S.plasticGrey, { bevel: 0.02 }); }
      }
    }
    if (k === 'tenement' && o.esc !== false && len > 7 && h > 9 && r.chance(0.6)) { const cx = r.range(-len / 2 + 2, len / 2 - 2); for (let f = 1; f < nf; f++) { const y = f * fh + 0.75; g.box(cx, y, 0.6, 2.6, 0.05, 1.1, S.iron); for (const q of [-1.3, 1.3]) g.box(cx + q, y + 0.5, 0.6, 0.03, 1, 1.1, S.iron, { skip: '+y-y' }); g.box(cx, y + 0.95, 1.14, 2.6, 0.04, 0.03, S.iron); g.box(cx, y + 0.5, 1.14, 2.6, 0.03, 0.03, S.iron); if (f < nf - 1) g.rod(cx - 1, y, 0.9, cx + 1, y + fh, 0.9, 0.04, S.iron, 4); } }
    if (k !== 'warehouse') { g.box(0, h - 0.18, 0.12, len + 0.2, 0.36, 0.35, S.concrete); g.box(0, fh - 0.05, 0.05, len, 0.18, 0.14, S.concrete); }
    g.pop();
  };
  if (sides.includes('n')) face(w, d / 2, 0); if (sides.includes('s')) face(w, d / 2, Math.PI); if (sides.includes('e')) face(d, w / 2, Math.PI / 2); if (sides.includes('w')) face(d, w / 2, -Math.PI / 2);
  if (o.roof !== false && k !== 'house') {
    if (k === 'tenement' && r.chance(0.5)) { const tx = r.range(-w / 4, w / 4), tz = r.range(-d / 4, d / 4); for (const [a, b] of [[-0.8, -0.8], [0.8, -0.8], [0.8, 0.8], [-0.8, 0.8]] as const) g.rod(tx + a, h, tz + b, tx + a * 0.9, h + 2, tz + b * 0.9, 0.06, S.iron, 5); g.cyl(tx, h + 2, tz, 1.2, 1.2, 2.2, S.woodOld, 14); g.cyl(tx, h + 4.2, tz, 1.3, 0.05, 0.9, S.iron, 14); }
    for (let i = 0; i < 3; i++) g.box(r.range(-w / 2.6, w / 2.6), h + 0.45, r.range(-d / 2.6, d / 2.6), r.range(0.8, 2), 0.9, r.range(0.8, 2), S.plasticGrey, { bevel: 0.03 });
  } else if (k === 'house') { const rh = Math.min(w, d) * 0.35; const a = w / 2 + 0.35, b = d / 2 + 0.35; g.quad([[-a, h, b], [a, h, b], [a, h + rh, 0], [-a, h + rh, 0]], S.asphaltDry); g.quad([[a, h, -b], [-a, h, -b], [-a, h + rh, 0], [a, h + rh, 0]], S.asphaltDry); g.quad([[a - 0.35, h, b - 0.35], [a - 0.35, h, -b + 0.35], [a - 0.35, h + rh * 0.95, 0]], s); g.quad([[-a + 0.35, h, -b + 0.35], [-a + 0.35, h, b - 0.35], [-a + 0.35, h + rh * 0.95, 0]], s); }
  g.pop();
}
function shop(g: Geo, len: number, fh: number, r: Rng): void {
  const n = Math.max(1, Math.floor(len / 5)); for (let i = 0; i < n; i++) {
    const cx = (i - (n - 1) / 2) * (len / n), W = len / n - 0.5, on = r.chance(0.35); g.box(cx, fh / 2 - 0.1, 0.03, W + 0.16, fh - 0.5, 0.06, r.pick([S.paintGreen, S.paintRed, S.paintBlack, S.paintBrown, S.paintBlue]));
    if (r.chance(0.35)) g.quad([[cx - W / 2, 0.1, 0.07], [cx + W / 2, 0.1, 0.07], [cx + W / 2, fh - 0.8, 0.07], [cx - W / 2, fh - 0.8, 0.07]], S.corrugated); else { g.quad([[cx - W / 2, 0.55, 0.07], [cx + W / 2 - 1.2, 0.55, 0.07], [cx + W / 2 - 1.2, fh - 0.8, 0.07], [cx - W / 2, fh - 0.8, 0.07]], on ? S.winWarm : S.winDark); g.quad([[cx + W / 2 - 1.05, 0.05, 0.07], [cx + W / 2 - 0.1, 0.05, 0.07], [cx + W / 2 - 0.1, 2.2, 0.07], [cx + W / 2 - 1.05, 2.2, 0.07]], S.woodDark); }
    if (r.chance(0.5)) { const c = r.pick([S.fabricRed, S.fabricGreen, S.fabricBlue, S.fabricYellow]); g.quad([[cx - W / 2, fh - 0.75, 1.1], [cx + W / 2, fh - 0.75, 1.1], [cx + W / 2, fh - 0.3, 0.08], [cx - W / 2, fh - 0.3, 0.08]], c); g.quad([[cx + W / 2, fh - 0.76, 1.1], [cx - W / 2, fh - 0.76, 1.1], [cx - W / 2, fh - 0.31, 0.08], [cx + W / 2, fh - 0.31, 0.08]], c); }
  }
}
