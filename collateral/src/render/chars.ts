import * as THREE from 'three';
import { BONES } from '../geo/bones';
import type { CharGeo } from '../geo/figure_build';
import { U, uber } from './uber';

/** Rozložení řádku textury póz: 32 kostí po 3 texelech, pak 32 texelů stavu. */
export const ROW = 128, EXT = 96, MAX_WOUNDS = 14; const ROWS = 192;
export interface CharInst {
  slot: number; look: string; /** 128 texelů po čtyřech číslech */ row: Float32Array; x: number; y: number; z: number; r: number; visible: boolean; lod: number; shadow: boolean; hi: boolean; wounds: number;
}
interface LookMeshes { geo: CharGeo[]; main: THREE.InstancedBufferGeometry[]; meshes: THREE.Mesh[]; sh: THREE.Mesh; shGeo: THREE.InstancedBufferGeometry; used: number }
const CAP = 40; const sph = new THREE.Sphere(), fr = new THREE.Frustum(), pm = new THREE.Matrix4();
export class CharSystem {
  private data = new Float32Array(ROW * ROWS * 4); private tex: THREE.DataTexture; private free: number[] = []; private looks = new Map<string, LookMeshes>(); readonly insts = new Set<CharInst>(); private mat = uber({ skin: true }); private dep = uber({ skin: true, depth: true, side: THREE.DoubleSide });
  constructor(private group: THREE.Group, private casters: THREE.Group) { this.tex = new THREE.DataTexture(this.data, ROW, ROWS, THREE.RGBAFormat, THREE.FloatType); this.tex.minFilter = this.tex.magFilter = THREE.NearestFilter; this.tex.needsUpdate = true; U.uPose.value = this.tex; for (let i = ROWS - 1; i >= 0; i--) this.free.push(i); }
  has(look: string): boolean { return this.looks.has(look); }
  geo(look: string): CharGeo | undefined { return this.looks.get(look)?.geo[0]; }
  addLook(look: string, lods: CharGeo[]): void {
    if (this.looks.has(look)) return; const mk = (c: CharGeo): THREE.InstancedBufferGeometry => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(c.pos, 3)); const n = new Int8Array(c.n * 4); for (let i = 0; i < c.n; i++) { n[i * 4] = c.nor[i * 3]! * 127; n[i * 4 + 1] = c.nor[i * 3 + 1]! * 127; n[i * 4 + 2] = c.nor[i * 3 + 2]! * 127; } g.setAttribute('normal', new THREE.BufferAttribute(n, 4, true)); g.setAttribute('color', new THREE.BufferAttribute(c.col, 4, true)); g.setAttribute('mat', new THREE.BufferAttribute(c.mat, 4)); g.setAttribute('ski', new THREE.BufferAttribute(c.ski, 4)); g.setAttribute('skw', new THREE.BufferAttribute(c.skw, 4)); g.setAttribute('limb', new THREE.BufferAttribute(c.limb, 2)); g.setIndex(new THREE.BufferAttribute(c.n < 65536 ? new Uint16Array(c.idx) : c.idx, 1)); return g; };
    const main = lods.map((c) => { const g = mk(c); g.setAttribute('slot', new THREE.InstancedBufferAttribute(new Float32Array(CAP), 1)); g.instanceCount = 0; return g; }); const meshes = main.map((g) => { const m = new THREE.Mesh(g, this.mat); m.frustumCulled = false; m.visible = false; this.group.add(m); return m; }); const lo = main[Math.min(main.length - 1, 1)]!; const shGeo = new THREE.InstancedBufferGeometry(); for (const k of ['position', 'normal', 'color', 'mat', 'ski', 'skw', 'limb']) shGeo.setAttribute(k, lo.getAttribute(k)); shGeo.setIndex(lo.index); shGeo.setAttribute('slot', new THREE.InstancedBufferAttribute(new Float32Array(CAP), 1)); shGeo.instanceCount = 0; const sh = new THREE.Mesh(shGeo, this.dep); sh.frustumCulled = false; this.casters.add(sh); this.looks.set(look, { geo: lods, main, meshes, sh, shGeo, used: 0 });
  }
  create(look: string): CharInst | null {
    const slot = this.free.pop(); if (slot === undefined || !this.looks.has(look)) { if (slot !== undefined) this.free.push(slot); return null; } const row = this.data.subarray(slot * ROW * 4, (slot + 1) * ROW * 4); row.fill(0); for (let b = 0; b < BONES; b++) { row[b * 12] = 1; row[b * 12 + 5] = 1; row[b * 12 + 10] = 1; } const e = EXT * 4; row[e + 4 + 3] = 1e3; row.fill(2, e + 8, e + 12); row[e + 12] = 2; row[e + 13] = -1; row[e + 14] = 1; const c: CharInst = { slot, look, row, x: 0, y: 0, z: 0, r: 1.3, visible: true, lod: 0, shadow: true, hi: false, wounds: 0 }; this.insts.add(c); this.looks.get(look)!.used++; return c;
  }
  release(c: CharInst): void { if (!this.insts.delete(c)) return; this.free.push(c.slot); const l = this.looks.get(c.look); if (l) l.used--; }
  /** krev, špína, záblesk, zaschlost */ setDirt(c: CharInst, blood: number, dirt: number, flash: number, dry: number): void { const e = EXT * 4; c.row[e] = blood; c.row[e + 1] = dirt; c.row[e + 2] = flash; c.row[e + 3] = dry; }
  setCut(c: CharInst, nx: number, ny: number, nz: number, d: number): void { const e = (EXT + 1) * 4; c.row[e] = nx; c.row[e + 1] = ny; c.row[e + 2] = nz; c.row[e + 3] = d; }
  /** limb 1..5, t = kde je useknutá (2 = celá) */ setLimb(c: CharInst, limb: number, t: number): void { if (limb < 5) c.row[(EXT + 2) * 4 + limb - 1] = t; else c.row[(EXT + 3) * 4] = t; }
  setKeep(c: CharInst, limb: number): void { c.row[(EXT + 3) * 4 + 1] = limb; }
  setDissolve(c: CharInst, k: number): void { c.row[(EXT + 3) * 4 + 2] = k; }
  setTint(c: CharInst, r: number, g: number, b: number, a: number): void { const e = (EXT + 4) * 4; c.row[e] = r; c.row[e + 1] = g; c.row[e + 2] = b; c.row[e + 3] = a; }
  setGlow(c: CharInst, em: number, r: number, g: number, b: number): void { const e = (EXT + 5) * 4; c.row[e] = em; c.row[e + 1] = r; c.row[e + 2] = g; c.row[e + 3] = b; }
  /** Rána v souřadnicích klidové pózy; druh 0 střela, 1 řez, 2 popálenina, 3 kyselina, 4 modřina */ addWound(c: CharInst, x: number, y: number, z: number, r: number, type: number): void { const n = c.wounds % MAX_WOUNDS; const e = (EXT + 6 + n) * 4; c.row[e] = x; c.row[e + 1] = y; c.row[e + 2] = z; c.row[e + 3] = type * 10 + Math.min(9, r); c.wounds++; c.row[(EXT + 3) * 4 + 3] = Math.min(MAX_WOUNDS, c.wounds); }
  clearWounds(c: CharInst): void { c.wounds = 0; c.row[(EXT + 3) * 4 + 3] = 0; }
  /** Rozdělí instance podle vzdálenosti a výřezu kamery. */
  update(cam: THREE.PerspectiveCamera, focus: THREE.Vector3): void {
    this.tex.needsUpdate = true; pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); fr.setFromProjectionMatrix(pm); for (const l of this.looks.values()) { for (const g of l.main) g.instanceCount = 0; l.shGeo.instanceCount = 0; }
    const fk = 60 / cam.fov; for (const c of this.insts) { if (!c.visible) continue; const l = this.looks.get(c.look)!; const d = Math.hypot(c.x - cam.position.x, c.y - cam.position.y, c.z - cam.position.z) / fk; sph.center.set(c.x, c.y, c.z); sph.radius = c.r; if (c.shadow && Math.hypot(c.x - focus.x, c.z - focus.z) < 20 && l.shGeo.instanceCount < CAP) (l.shGeo.getAttribute('slot').array as Float32Array)[l.shGeo.instanceCount++] = c.slot; if (!fr.intersectsSphere(sph)) continue; const q = Math.min(l.main.length - 1, c.hi || d < 5.5 ? 0 : d < 15 ? 1 : 2); c.lod = q; const g = l.main[q]!; if (g.instanceCount < CAP) (g.getAttribute('slot').array as Float32Array)[g.instanceCount++] = c.slot; }
    for (const l of this.looks.values()) { l.main.forEach((g, i) => { l.meshes[i]!.visible = g.instanceCount > 0; if (g.instanceCount) g.getAttribute('slot').needsUpdate = true; }); l.sh.visible = l.shGeo.instanceCount > 0; if (l.shGeo.instanceCount) l.shGeo.getAttribute('slot').needsUpdate = true; }
  }
  /** Zahodí vzhledy, které nikdo nepoužívá. */
  prune(keep: ReadonlySet<string>): void { for (const [k, l] of this.looks) if (!l.used && !keep.has(k)) { for (const g of [...l.main, l.shGeo]) g.dispose(); for (const m of l.meshes) this.group.remove(m); this.casters.remove(l.sh); this.looks.delete(k); } }
  dispose(): void { for (const c of [...this.insts]) this.release(c); this.prune(new Set()); this.tex.dispose(); this.mat.dispose(); this.dep.dispose(); }
}
