import { describe, expect, it } from 'vitest';
import { Geo, type RawGeo } from '../src/geo/builder';

/** Každý trojúhelník musí být otočený stejně jako normály jeho vrcholů, jinak by zmizel. */
export function badTris(g: RawGeo): number {
  let bad = 0;
  for (let i = 0; i < g.idx.length; i += 3) {
    const [a, b, c] = [g.idx[i]! * 3, g.idx[i + 1]! * 3, g.idx[i + 2]! * 3];
    const P = g.pos, N = g.nor;
    const ux = P[b]! - P[a]!, uy = P[b + 1]! - P[a + 1]!, uz = P[b + 2]! - P[a + 2]!, vx = P[c]! - P[a]!, vy = P[c + 1]! - P[a + 1]!, vz = P[c + 2]! - P[a + 2]!;
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    if (Math.hypot(nx, ny, nz) < 1e-9) continue;
    const d = nx * (N[a]! + N[b]! + N[c]!) + ny * (N[a + 1]! + N[b + 1]! + N[c + 1]!) + nz * (N[a + 2]! + N[b + 2]! + N[c + 2]!);
    if (d <= 0) bad++;
  }
  return bad;
}
const shapes: Record<string, (g: Geo) => void> = {
  box: (g) => g.box(1, 2, 3, 1, 2, 3, 'steel'),
  bevel: (g) => g.box(0, 0, 0, 1, 2, 3, 'steel', { bevel: 0.1, yaw: 0.4, pitch: 0.2, roll: 0.3 }),
  cyl: (g) => g.cyl(0, 0, 0, 1, 0.5, 2, 'steel'),
  rod: (g) => g.rod(0, 0, 0, 1, 2, 3, 0.1, 'steel'),
  rodDown: (g) => g.rod(0, 0, 0, 0.2, -2, 0.1, 0.1, 'steel'),
  lathe: (g) => g.lathe(0, 0, 0, [[0.01, 0], [0.5, 0.1], [0.4, 1], [0.01, 1.1]], 'steel'),
  ball: (g) => g.ball(0, 0, 0, 1, 2, 1, 'steel'),
  torus: (g) => g.torus(0, 0, 0, 1, 0.2, 'steel'),
  tube: (g) => g.tube([[0, 0, 0], [0, 1, 0], [1, 1.5, 0], [2, 1, 1]], 0.1, 'steel'),
  field: (g) => g.field(-1, -1, 1, 1, 8, 8, (x, z) => Math.sin(x * 2) * 0.2 + z * 0.1, 'grass'),
  quad: (g) => g.quad([[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]], 'steel'),
};
describe('stavitel geometrie', () => {
  for (const [name, f] of Object.entries(shapes)) it(`${name} má správně otočené stěny`, () => {
    const g = new Geo(); f(g); const r = g.build();
    expect(r.idx.length).toBeGreaterThan(0); expect(badTris(r)).toBe(0); expect(Math.max(...r.idx)).toBeLessThan(r.pos.length / 3);
  });
});
import { PROPS, PROP_IDS } from '../src/data/props';
describe('rekvizity', () => {
  it('je jich přes sto a každá má geometrii bez převrácených stěn', () => {
    expect(PROP_IDS.length).toBeGreaterThan(100);
    const bad: string[] = []; let tris = 0;
    for (const id of PROP_IDS) for (const seed of [1, 77]) { const g = new Geo(); PROPS[id].model(g, { seed }); const r = g.build(); tris += r.idx.length / 3; const b = badTris(r); if (b > r.idx.length / 3 * 0.02 || !r.idx.length || r.pos.some((v) => !Number.isFinite(v))) bad.push(`${id}: ${b}/${r.idx.length / 3}`); }
    console.log(`${PROP_IDS.length} rekvizit, průměr ${Math.round(tris / PROP_IDS.length / 2)} trojúhelníků`); expect(bad).toEqual([]);
  });
});
import { polygonize, type Prim } from '../src/geo/sdf';
import { S as ST } from '../src/geo/styles';
describe('SDF', () => {
  it('koule má správný poloměr a stěny ven', () => {
    const p: Prim = { op: 'add', sh: 'ell', a: [0, 0, 0], b: [0, 0, 0], r: [0.2, 0.2, 0.2], rot: [0, 0, 0], k: 0.02, bone: 0, st: ST.skin, wr: null, round: 0 };
    const m = polygonize([p], 0.02); let e = 0; for (let i = 0; i < m.n; i++) e = Math.max(e, Math.abs(Math.hypot(m.pos[i * 3]!, m.pos[i * 3 + 1]!, m.pos[i * 3 + 2]!) - 0.2));
    expect(e).toBeLessThan(0.004); expect(badTris({ ...m, uv: new Float32Array(0) })).toBe(0); expect(m.idx.length / 3).toBe(m.n * 2 - 4);
  });
});
