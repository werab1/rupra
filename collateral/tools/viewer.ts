import { PROPS, PROP_IDS, type PropId } from '../src/data/props';
import { buildFigure } from '../src/geo/figure_build';
import { PARTY } from '../src/geo/looks/party';
import type { LookFn } from '../src/geo/looks/kit';
import { CharSystem } from '../src/render/chars';
import { Stage } from '../src/render/stage';
import { LevelBuilder } from '../src/sim/builder';
import type { Mood } from '../src/sim/leveldata';
import { Animator, type AnimIn } from '../src/anim/animator';
import { Ragdoll } from '../src/anim/ragdoll';
import { clip, isClip, type ClipId } from '../src/anim/clips';
import { buildDog, DOGS } from '../src/geo/dog';
import { DogAnimator } from '../src/anim/dog';
import { ARMS } from '../src/geo/arms';
import { Geo } from '../src/geo/builder';
import { toBG } from '../src/render/meshes';
import { uber } from '../src/render/uber';
import { FIN } from '../src/data/finishers';
import { WEAPONS, type WeaponId } from '../src/data/weapons';
import { B } from '../src/geo/bones';
import * as THREE from 'three';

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
  /** Přehled póz: 'klip:0.4', 'walk:1.6:0.25', 'hold:rifle:a'. */
  poses(look: string, list: string[], o: { cols?: number; yaw?: number; gx?: number; gz?: number; lod?: 0 | 1 | 2 } = {}) {
    for (const c of [...chars.insts]) chars.release(c); const cols = o.cols ?? 8, gx = o.gx ?? 1.5, gz = o.gz ?? 2.4; const b = new LevelBuilder('studio', [-16, -16, 16, 16], studio); b.floor(-16, -16, 16, 16, 'concrete').light(4, 5, 7, 0xffe2c0, 60, 30).light(-6, 4, 6, 0x9fc8ff, 40, 30).light(3, 5, -6, 0xffa070, 30, 20); st.load(b.done()); if (!chars.has(look)) chars.addLook(look, [buildFigure(LOOKS[look]!(), o.lod ?? 1)]); const rows = Math.ceil(list.length / cols);
    list.forEach((q, i) => { const [id, a1, a2] = q.split(':') as [string, string?, string?]; const c = chars.create(look)!; const x = ((i % cols) - (cols - 1) / 2) * gx, z = ((rows - 1) / 2 - Math.floor(i / cols)) * -gz + 0; const A = new Animator(chars.geo(look)!, i); const yaw = o.yaw ?? 0.6; const n: AnimIn = { x, y: 0, z, yaw, pitch: 0, vx: 0, vz: 0, hold: 'none', mode: 'n', crouch: 0, air: 0, act: '', actT: 0, actD: 0, loop: '', limpL: 0, limpR: 0, tired: 0, float: 0, sway: 0, stiff: 0, gaze: null, talk: 0, brow: 0, recoil: 0, grip: null, blind: false, scale: 1, drunk: 0 };
      if (id === 'hold') { n.hold = a1 as AnimIn['hold']; n.mode = (a2 ?? 'r') as AnimIn['mode']; if (/two|rifle/.test(a1!)) n.grip = { x: 0, y: a1 === 'two' ? 0.32 : 0.03, z: a1 === 'two' ? 0 : 0.34, pitch: 0, yaw: a1 === 'two' ? 0.9 : 0.2, roll: a1 === 'two' ? 0 : 1.2 }; for (let k = 0; k < 40; k++) A.update(n, 1 / 60, c.row); }
      else if (id === 'walk') { const v = Number(a1); n.vx = Math.sin(yaw) * v; n.vz = Math.cos(yaw) * v; const T = 60 + Math.round(Number(a2 ?? 0) * 60); for (let k = 0; k < T; k++) A.update(n, 1 / 60, c.row); }
      else if (isClip(id)) { const d = clip(id as ClipId); const u = Number(a1 ?? 0.5); if (d.loop) { n.loop = id as ClipId; for (let k = 0; k < 70 + u * 60; k++) A.update(n, 1 / 60, c.row); } else { n.act = id as ClipId; n.actD = d.d; n.mode = 'r'; n.hold = (/^f_|dodge|hit|stag/.test(id) ? 'fist' : /^o_/.test(id) ? 'one' : /^t_/.test(id) ? 'two' : /^c_/.test(id) ? 'chain' : 'none') as AnimIn['hold']; if (n.hold === 'none') n.mode = 'n'; if (n.hold === 'two') n.grip = { x: 0, y: 0.32, z: 0, pitch: 0, yaw: 0.9, roll: 0 }; for (let k = 0; k <= u * d.d * 60; k++) { n.actT = k / 60; A.update(n, 1 / 60, c.row); } } }
      else if (id === 'rag') { for (let k = 0; k < 20; k++) A.update(n, 1 / 60, c.row); const R = new Ragdoll(A.sol, chars.geo(look)!, (i % 3 - 1) * 2, 1, 2 - (i % 4), 1 / 60, { hit: { i: 2, x: 0, y: 1, z: -6 } }); const W = { ground: () => 0, push: (px: number, pz: number) => [px, pz] as [number, number] }; for (let k = 0; k < Number(a1) * 60; k++) { R.step(W, 1 / 60); R.write(c.row); } }
      c.x = x; c.y = 1; c.z = z; c.shadow = true; });
  },
  /** Pes v několika pózách. */
  dogs(id: string, list: string[], o: { gap?: number; yaw?: number; lod?: 0 | 1 | 2 } = {}) {
    for (const c of [...chars.insts]) chars.release(c); const b = new LevelBuilder('studio', [-16, -16, 16, 16], studio); b.floor(-16, -16, 16, 16, 'concrete').light(4, 5, 7, 0xffe2c0, 60, 30).light(-6, 4, 6, 0x9fc8ff, 40, 30).light(3, 5, -6, 0xffa070, 30, 20); st.load(b.done()); if (!chars.has(id)) chars.addLook(id, [buildDog(DOGS[id]!, o.lod ?? 0)]);
    list.forEach((q, i) => { const [k, a1, a2] = q.split(':') as [string, string?, string?]; const c = chars.create(id)!; const x = (i - (list.length - 1) / 2) * (o.gap ?? 1.1); const A = new DogAnimator(chars.geo(id)!, i); const yaw = o.yaw ?? 0.9; const n: AnimIn & { deadT?: number } = { x, y: 0, z: 0, yaw, pitch: 0, vx: 0, vz: 0, hold: 'none', mode: 'n', crouch: 0, air: 0, act: '', actT: 0, actD: 0, loop: '', limpL: 0, limpR: 0, tired: 0.3, float: 0, sway: 0, stiff: 0, gaze: null, talk: 0, brow: 0, recoil: 0, grip: null, blind: false, scale: 1, drunk: 0 };
      if (k === 'walk') { const v = Number(a1); n.vx = Math.sin(yaw) * v; n.vz = Math.cos(yaw) * v; for (let j = 0; j < 60 + Number(a2 ?? 0) * 60; j++) A.update(n, 1 / 60, c.row); } else if (k === 'bite') { n.act = 'f_jab'; n.actD = 0.4; n.actT = 0.2; for (let j = 0; j < 20; j++) A.update(n, 1 / 60, c.row); } else if (k === 'dead') { n.deadT = 1; for (let j = 0; j < 80; j++) A.update(n, 1 / 60, c.row); } else { n.loop = (k === 'stand' ? '' : k) as AnimIn['loop']; for (let j = 0; j < 80; j++) A.update(n, 1 / 60, c.row); } c.x = x; c.y = 0.4; c.shadow = true; });
  },
  /** Zbraně v ruce postavy. */
  hands: [] as THREE.Mesh[],
  arms(look: string, ids: WeaponId[], o: { mode?: AnimIn['mode']; yaw?: number; gap?: number; up?: boolean; lod?: 0 | 1 | 2 } = {}) {
    for (const m of V.hands) m.removeFromParent(); V.hands = []; V.poses(look, ids.map((w) => `hold:${WEAPONS[w].hold}:${o.mode ?? 'r'}`), { cols: ids.length, gx: o.gap ?? 1.4, yaw: o.yaw ?? 0.6, lod: o.lod ?? 0 }); const mat = uber({});
    ids.forEach((w, i) => { const c = [...chars.insts][i]!; const g = new Geo(); ARMS[w](g, [!!o.up, !!o.up]); const m = new THREE.Mesh(toBG(g.build()), mat); const A = new Animator(chars.geo(look)!, i); const n: AnimIn = { x: c.x, y: 0, z: c.z, yaw: o.yaw ?? 0.6, pitch: 0, vx: 0, vz: 0, hold: WEAPONS[w].hold, mode: o.mode ?? 'r', crouch: 0, air: 0, act: '', actT: 0, actD: 0, loop: '', limpL: 0, limpR: 0, tired: 0, float: 0, sway: 0, stiff: 0, gaze: null, talk: 0, brow: 0, recoil: 0, grip: WEAPONS[w].grip ?? null, blind: false, scale: 1, drunk: 0 }; for (let k = 0; k < 40; k++) A.update(n, 1 / 60, c.row); const f = A.sol.handFrame(-1); const p = A.sol.P[B.haR]!; const s = chars.geo(look)!.s; const off = [0.022 * s, 0, 0.078 * s]; const px = p[0]! + f[0]! * off[0]! + f[2]! * off[2]!, py = p[1]! + f[3]! * off[0]! + f[5]! * off[2]!, pz = p[2]! + f[6]! * off[0]! + f[8]! * off[2]!; m.matrixAutoUpdate = false; m.matrix.set(f[0]!, f[1]!, f[2]!, px, f[3]!, f[4]!, f[5]!, py, f[6]!, f[7]!, f[8]!, pz, 0, 0, 0, 1); m.matrixWorldNeedsUpdate = true; st.actors.add(m); V.hands.push(m); });
  },
  /** Zakončení: útočník a oběť v daných časech vedle sebe. */
  fin(id: string, times: number[], o: { a?: string; v?: string; gap?: number; yaw?: number; lod?: 0 | 1 | 2 } = {}) {
    for (const m of V.hands) m.removeFromParent(); V.hands = []; for (const c of [...chars.insts]) chars.release(c); const F = FIN[id]!; const b = new LevelBuilder('studio', [-16, -16, 16, 16], studio); b.floor(-16, -16, 16, 16, 'concrete').light(4, 5, 7, 0xffe2c0, 60, 30).light(-6, 4, 6, 0x9fc8ff, 40, 30).light(3, 5, -6, 0xffa070, 30, 20); st.load(b.done()); const la = o.a ?? 'maggie', lv = o.v ?? 'bishop'; for (const l of [la, lv]) if (!chars.has(l)) chars.addLook(l, [buildFigure(LOOKS[l]!(), o.lod ?? 1)]);
    times.forEach((u, i) => { const x = (i - (times.length - 1) / 2) * (o.gap ?? 2.4); const yaw = o.yaw ?? 1.2; const sx = Math.sin(yaw), cz = Math.cos(yaw); const put = (look: string, cl: ClipId, px: number, pz: number, yw: number) => { const c = chars.create(look)!; const A = new Animator(chars.geo(look)!, i); const n: AnimIn = { x: px, y: 0, z: pz, yaw: yw, pitch: 0, vx: 0, vz: 0, hold: 'none', mode: 'n', crouch: 0, air: 0, act: cl, actT: 0, actD: F.d, loop: '', limpL: 0, limpR: 0, tired: 0, float: 0, sway: 0, stiff: 0, gaze: null, talk: 0, brow: 0, recoil: 0, grip: null, blind: false, scale: 1, drunk: 0 }; for (let k = 0; k <= u * F.d * 60; k++) { n.actT = k / 60; A.update(n, 1 / 60, c.row); } c.x = px; c.y = 1; c.z = pz; c.shadow = true; }; const d = F.dist; put(la, F.a, x - (sx * d) / 2, (-cz * d) / 2, yaw); put(lv, F.v, x + (sx * d) / 2, (cz * d) / 2, yaw + Math.PI * (F.back ? 0 : 1)); });
  },
  propGrid(from: number, count: number, cols = 6) {
    for (const c of [...chars.insts]) chars.release(c); const b = new LevelBuilder('studio', [-20, -30, 20, 30], studio); b.floor(-20, -30, 20, 30, 'concrete'); const ids = PROP_IDS.slice(from, from + count); let x = 0, z = 0, row = 0, i = 0; const out: string[] = []; for (const id of ids) { const s = PROPS[id].size; const w = Math.max(1.2, s[0] + 0.6); b.prop(id as PropId, x + w / 2, z, 0.35); x += w; row = Math.max(row, s[2]); out.push(id); if (++i % cols === 0) { x = 0; z -= row + 1.4; row = 0; } } b.light(3, 5, 5, 0xffe2c0, 40, 20).light(-6, 5, 3, 0x9fc8ff, 24, 20).light(4, 5, -6, 0xffe0c0, 30, 18).light(12, 5, 2, 0xffe0c0, 30, 18); st.load(b.done()); return out;
  },
  draw(n = 1) { for (let i = 0; i < n; i++) { chars.update(st.cam, st.focus); st.render(1 / 60); } st.r.getContext().finish(); return [st.calls, st.tris]; },
};
declare global { interface Window { V: typeof V; ready: boolean } }
window.V = V; window.ready = true;
