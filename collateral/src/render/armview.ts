import * as THREE from 'three';
import { ARMS, cableEnd, chainEnd, chainLink, shieldModel, THINGS } from '../geo/arms';
import { Geo, type RawGeo } from '../geo/builder';
import { HELD } from '../geo/drone';
import type { WeaponId } from '../data/weapons';
import type { Site } from '../sim/site';
import { toBG } from './meshes';
import { uber } from './uber';

/** Nabarví zbraň krví: čím vyšší stupeň, tím víc. */
function bloody(r: RawGeo, k: number): RawGeo { const n = r.pos.length / 3; const h = (x: number, y: number, z: number) => { const s = Math.sin(Math.floor(x * 38) * 12.99 + Math.floor(y * 38) * 78.23 + Math.floor(z * 38) * 37.7) * 43758.5; return s - Math.floor(s); }; let y1 = -1e9, z1 = -1e9; for (let i = 0; i < n; i++) { y1 = Math.max(y1, r.pos[i * 3 + 1]!); z1 = Math.max(z1, r.pos[i * 3 + 2]!); } for (let i = 0; i < n; i++) { const y = r.pos[i * 3 + 1]!, z = r.pos[i * 3 + 2]!; const tip = Math.max(y / Math.max(0.1, y1), z / Math.max(0.1, z1)); const v = h(r.pos[i * 3]!, y, z) * 0.7 + tip * 0.6; const m = v > 1.12 - k * 0.42 ? 0.88 : 0; if (!m) continue; r.col[i * 4] = r.col[i * 4]! * (1 - m) + 88 * m; r.col[i * 4 + 1] = r.col[i * 4 + 1]! * (1 - m) + 8 * m; r.col[i * 4 + 2] = r.col[i * 4 + 2]! * (1 - m) + 6 * m; r.mat[i * 4 + 1] = Math.min(r.mat[i * 4 + 1]!, 70); r.mat[i * 4 + 2] = r.mat[i * 4 + 2]! * 0.3; } return r; }
/** Geometrie zbraní, předmětů a řetězů. Sdílené mezi postavami. */
export class ArmBank {
  private g = new Map<string, THREE.BufferGeometry>(); readonly mat = uber(); readonly dep = uber({ depth: true });
  private mk(k: string, f: (g: Geo) => void, blood = 0): THREE.BufferGeometry { let q = this.g.get(k); if (!q) { const e = new Geo(); f(e); const r = e.build(); q = toBG(blood ? bloody(r, blood) : r); this.g.set(k, q); } return q; }
  weapon(id: WeaponId, up: readonly [boolean, boolean], blood: number): THREE.BufferGeometry { const b = blood > 0.6 ? 2 : blood > 0.15 ? 1 : 0; return this.mk(`w${id}${up[0] ? 1 : 0}${up[1] ? 1 : 0}${b}`, (g) => ARMS[id](g, [up[0], up[1]]), b); }
  thing(id: string): THREE.BufferGeometry { return this.mk('t' + id, THINGS[id] ?? THINGS.debris!); }
  held(id: string): THREE.BufferGeometry | null { return HELD[id] && id !== 'use' ? this.mk('h' + id, HELD[id]!) : null; }
  shield(): THREE.BufferGeometry { return this.mk('shield', shieldModel); }
  link(): THREE.BufferGeometry { return this.mk('link', chainLink); }
  cord(): THREE.BufferGeometry { return this.mk('cord', (g) => { g.cyl(0, -0.03, 0, 0.0085, 0.0085, 0.062, 'plasticBlack', 7); }); }
  end(k: 'chain' | 'cable', up: readonly [boolean, boolean]): THREE.BufferGeometry { return this.mk(`e${k}${up[0]}`, k === 'chain' ? (g) => chainEnd(g, [up[0], up[1]]) : cableEnd); }
  has(id: WeaponId): boolean { return id !== 'fists' && id !== 'teeth'; }
  dispose(): void { for (const q of this.g.values()) q.dispose(); this.g.clear(); this.mat.dispose(); this.dep.dispose(); }
}
const mm = new THREE.Matrix4(), q0 = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), vd = new THREE.Vector3(), vp = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1), qr = new THREE.Quaternion();
/** Řetěz nebo kabel visící z ruky: body s pamětí pohybu. */
export class Rope {
  readonly group = new THREE.Group(); private p: Float64Array; private q: Float64Array; private links: THREE.InstancedMesh; private tip: THREE.Mesh; private n = 13; private first = true; end: [number, number, number] = [0, 0, 0];
  constructor(private kind: 'chain' | 'cable', bank: ArmBank, upg: readonly [boolean, boolean], private len = kind === 'chain' ? 1.05 : 0.95) { this.p = new Float64Array(this.n * 3); this.q = new Float64Array(this.n * 3); const c = kind === 'chain' ? Math.round(len / 0.029) : Math.round(len / 0.052); this.links = new THREE.InstancedMesh(kind === 'chain' ? bank.link() : bank.cord(), bank.mat, c); this.links.frustumCulled = false; this.tip = new THREE.Mesh(bank.end(kind, upg), bank.mat); this.group.add(this.links, this.tip); }
  /** pull = směr švihu v okamžiku úderu */
  update(hx: number, hy: number, hz: number, dt: number, floor: number, pull: [number, number, number] | null): void {
    const { p, q, n } = this; const sl = this.len / (n - 1); if (this.first || Math.hypot(p[0]! - hx, p[1]! - hy, p[2]! - hz) > 1.5) { for (let i = 0; i < n; i++) { p[i * 3] = q[i * 3] = hx; p[i * 3 + 1] = q[i * 3 + 1] = hy - i * sl; p[i * 3 + 2] = q[i * 3 + 2] = hz; } this.first = false; } const st = Math.min(2, Math.max(1, Math.round(dt / 0.012))); const h = dt / st;
    for (let s = 0; s < st; s++) { for (let i = 1; i < n; i++) for (let k = 0; k < 3; k++) { const j = i * 3 + k; const v = (p[j]! - q[j]!) * 0.985; q[j] = p[j]!; p[j] = p[j]! + Math.max(-0.35, Math.min(0.35, v)) + (k === 1 ? -9.8 * h * h : 0) + (pull ? pull[k]! * h * h * 260 * (i / n) : 0); } p[0] = hx; p[1] = hy; p[2] = hz; for (let it = 0; it < 7; it++) { for (let i = 0; i < n - 1; i++) { const a = i * 3, b = a + 3; const dx = p[b]! - p[a]!, dy = p[b + 1]! - p[a + 1]!, dz = p[b + 2]! - p[a + 2]!; const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6; const f = (d - sl) / d; const wa = i === 0 ? 0 : 0.5, wb = 1 - wa; p[a]! += dx * f * wa; p[a + 1]! += dy * f * wa; p[a + 2]! += dz * f * wa; p[b]! -= dx * f * wb; p[b + 1]! -= dy * f * wb; p[b + 2]! -= dz * f * wb; } for (let i = 1; i < n; i++) if (p[i * 3 + 1]! < floor + 0.015) { p[i * 3 + 1] = floor + 0.015; q[i * 3] = q[i * 3]! + (p[i * 3]! - q[i * 3]!) * 0.3; q[i * 3 + 2] = q[i * 3 + 2]! + (p[i * 3 + 2]! - q[i * 3 + 2]!) * 0.3; } } }
    const c = this.links.count; for (let i = 0; i < c; i++) { const u = ((i + 0.5) / c) * (n - 1); const a = Math.min(n - 2, Math.floor(u)), f = u - a; const o = a * 3; vd.set(p[o + 3]! - p[o]!, p[o + 4]! - p[o + 1]!, p[o + 5]! - p[o + 2]!); vp.set(p[o]! + vd.x * f, p[o + 1]! + vd.y * f, p[o + 2]! + vd.z * f); q0.setFromUnitVectors(up, vd.normalize()); if (this.kind === 'chain') { qr.setFromAxisAngle(up, (i % 2) * 1.5708); q0.multiply(qr); } mm.compose(vp, q0, one); this.links.setMatrixAt(i, mm); } this.links.instanceMatrix.needsUpdate = true; const e = (n - 1) * 3; this.tip.position.set(p[e]!, p[e + 1]!, p[e + 2]!); vd.set(p[e - 3]! - p[e]!, p[e - 2]! - p[e + 1]!, p[e - 1]! - p[e + 2]!).normalize(); this.tip.quaternion.setFromUnitVectors(up, vd); this.end = [p[e]!, p[e + 1]!, p[e + 2]!];
  }
  dispose(): void { this.group.removeFromParent(); this.links.dispose(); }
}
/** Věci na zemi a ve vzduchu. */
export class ThingView {
  readonly group = new THREE.Group(); private m = new Map<number, THREE.Mesh>(); constructor(private bank: ArmBank, private prop: (id: string) => THREE.BufferGeometry | null) {}
  sync(list: readonly { id: number; x: number; y: number; z: number; g: () => THREE.BufferGeometry | null; rot: [number, number, number]; s?: number }[], base: number): void { const seen = new Set<number>(); for (const o of list) { const k = base + o.id; seen.add(k); let m = this.m.get(k); if (!m) { const g = o.g(); if (!g) continue; m = new THREE.Mesh(g, this.bank.mat); this.m.set(k, m); this.group.add(m); } m.position.set(o.x, o.y, o.z); m.rotation.set(...o.rot); m.scale.setScalar(o.s ?? 1); } for (const [k, m] of this.m) if (!seen.has(k) && k >= base && k < base + 1e6) { m.removeFromParent(); this.m.delete(k); } }
  propGeo(id: string): THREE.BufferGeometry | null { return this.prop(id); } clear(): void { for (const m of this.m.values()) m.removeFromParent(); this.m.clear(); }
}
export type { Site };
