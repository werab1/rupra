import { PROPS, PROP_IDS, type PropId } from '../src/data/props';
import { buildFigure } from '../src/geo/figure_build';
import { PARTY } from '../src/geo/looks/party';
import type { LookFn } from '../src/geo/looks/kit';
import { CharSystem } from '../src/render/chars';
import { Stage } from '../src/render/stage';
import { LevelBuilder } from '../src/sim/builder';
import type { Mood } from '../src/sim/leveldata';

/** Vývojová prohlížečka: postavy, rekvizity a úrovně. Není součástí hry. */
const cv = document.getElementById('c') as HTMLCanvasElement; const Q = new URLSearchParams(location.search);
await Promise.all(['Anton', 'Jost', 'CaveatBrush', 'VT323', 'CourierPrime', 'BarlowCondensed'].map((f) => document.fonts.load(`${f === 'CourierPrime' ? 700 : f === 'BarlowCondensed' ? 600 : 400} 20px ${f}`)));
const st = new Stage(cv, { quality: Number(Q.get('q') ?? 1) as 0 | 1 | 2, tex: Number(Q.get('tex') ?? 256) }); st.resize(innerWidth, innerHeight); const chars = new CharSystem(st.actors, st.casters);
const studio: Mood = { sky: [0x1a2024, 0x30383c, 0x000000], fog: [0x20262a, 0.002], amb: [0x8a98a8, 0.55], room: 'room', amb1: 'hum', grade: { grain: 0.02, vig: 0.2 } };
const LOOKS: Record<string, LookFn> = { ...PARTY };
const V = {
  st, chars, LOOKS, props: PROP_IDS,
  cam(px: number, py: number, pz: number, tx: number, ty: number, tz: number, fov = 40) { st.cam.position.set(px, py, pz); st.cam.fov = fov; st.cam.lookAt(tx, ty, tz); st.cam.updateProjectionMatrix(); st.focus.set(tx, 0, tz); },
  /** Řada postav vedle sebe. */
  figs(ids: string[], o: { yaw?: number; gap?: number; lod?: 0 | 1 | 2 } = {}) {
    for (const c of [...chars.insts]) chars.release(c); const gap = o.gap ?? 1.1, n = ids.length; const b = new LevelBuilder('studio', [-n, -8, n + 1, 8], studio); b.floor(-n - 4, -8, n + 4, 8, 'concrete').light(n * 0.4 + 2, 4.5, 5, 0xffe2c0, 60, 26).light(-n * 0.4 - 3, 3.4, 4, 0x9fc8ff, 34, 24).light(n * 0.3, 4, -5, 0xffa070, 30, 20).light(-n * 0.3, 4, -5, 0x70c0ff, 30, 20); st.load(b.done()); const yaw = o.yaw ?? 0;
    ids.forEach((id, i) => { if (!chars.has(id)) { const f = LOOKS[id]!; chars.addLook(id, [buildFigure(f(), o.lod ?? 0)]); } const c = chars.create(id)!; const x = (i - (n - 1) / 2) * gap; c.x = x; c.y = 1; const s = Math.sin(yaw), k = Math.cos(yaw); for (let q = 0; q < 32; q++) { c.row.set([k, 0, s, x, 0, 1, 0, 0, -s, 0, k, 0], q * 12); } });
  },
  propGrid(from: number, count: number, cols = 6) {
    for (const c of [...chars.insts]) chars.release(c); const b = new LevelBuilder('studio', [-20, -30, 20, 30], studio); b.floor(-20, -30, 20, 30, 'concrete'); const ids = PROP_IDS.slice(from, from + count); let x = 0, z = 0, row = 0, i = 0; const out: string[] = []; for (const id of ids) { const s = PROPS[id].size; const w = Math.max(1.2, s[0] + 0.6); b.prop(id as PropId, x + w / 2, z, 0.35); x += w; row = Math.max(row, s[2]); out.push(id); if (++i % cols === 0) { x = 0; z -= row + 1.4; row = 0; } } b.light(3, 5, 5, 0xffe2c0, 40, 20).light(-6, 5, 3, 0x9fc8ff, 24, 20).light(4, 5, -6, 0xffe0c0, 30, 18).light(12, 5, 2, 0xffe0c0, 30, 18); st.load(b.done()); return out;
  },
  draw(n = 1) { for (let i = 0; i < n; i++) { chars.update(st.cam, st.focus); st.render(1 / 60); } st.r.getContext().finish(); return [st.calls, st.tris]; },
};
declare global { interface Window { V: typeof V; ready: boolean } }
window.V = V; window.ready = true;
