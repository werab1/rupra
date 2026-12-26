import * as THREE from 'three';
import { PROPS } from '../data/props';
import { Geo } from '../geo/builder';
import { LightVolume, levelLights, lin } from '../geo/lightvol';
import { sty } from '../geo/styles';
import type { LevelData, LightDef } from '../sim/leveldata';
import { CELL, DecalPool, type Decal } from './decals';
import { geoOf, PropCache, toBG } from './meshes';
import { SignSet, type Portrait } from './signs';
import { custom, U, uber } from './uber';

const CH = 24;
export interface LevelRes { decalAtlas: THREE.Texture; portrait?: Portrait }
/** Viditelná podoba úrovně. Vše, co vytvoří, umí i uvolnit. */
export class LevelView {
  readonly root = new THREE.Group(); readonly shadow = new THREE.Group(); readonly glassGroup = new THREE.Group(); readonly fx = new THREE.Group();
  readonly vol: LightVolume; readonly signs: SignSet; readonly stains: DecalPool; readonly flick: LightDef[]; readonly props: (THREE.Mesh | null)[] = []; readonly doors: THREE.Group[] = []; readonly glass: { m: THREE.Mesh; hole: THREE.Mesh | null }[] = [];
  private tex: THREE.Data3DTexture[] = []; private roof: THREE.DataTexture; private mat = uber({ planar: true }); private propMat = uber(); private dep = uber({ depth: true }); private cache = new PropCache(); private glassMat: THREE.ShaderMaterial; private shaftMat: THREE.ShaderMaterial; private geos: THREE.BufferGeometry[] = []; private sky: [number, number, number]; base: [number, number, number];

  constructor(readonly d: LevelData, res: LevelRes) {
    const mood = d.mood; const v = (this.vol = new LightVolume(d)); const L = levelLights(d); this.flick = L.flick; for (const l of L.baked) v.addLight(l); v.bakeSky(); const am = lin(mood.amb[0]); this.sky = am.map((c) => c * mood.amb[1]) as [number, number, number]; this.base = am.map((c) => c * mood.amb[1] * (mood.room === 'street' || mood.room === 'open' ? 0.24 : 0.75) + 0.003) as [number, number, number]; v.compose(this.sky, this.base);
    this.tex = v.out.map((a) => { const t = new THREE.Data3DTexture(a, v.nx, v.ny, v.nz); t.format = THREE.RGBAFormat; t.type = THREE.FloatType; t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.ClampToEdgeWrapping; t.needsUpdate = true; return t; });
    this.roof = new THREE.DataTexture(v.roof, v.rw, v.rh, THREE.RedFormat, THREE.FloatType); this.roof.minFilter = this.roof.magFilter = THREE.NearestFilter; this.roof.needsUpdate = true;
    this.statics(); this.dynProps(); this.doorMeshes(); this.glassMat = glassMaterial(); this.panes();
    this.signs = new SignSet(d.signs, res.portrait); this.root.add(this.signs.group); this.stains = new DecalPool(res.decalAtlas, Math.max(8, d.decals.length + 8), 1); this.root.add(this.stains.mesh); for (const q of d.decals) this.stains.add(toDecal(q), -1000);
    this.shaftMat = custom({ vs: 'out vec3 vP; out vec3 vL; out float vA; in float amt; in vec3 sc; out vec3 vC; uniform vec4 uClip; void main(){ vP=position; vL=normal; vC=sc; vA=amt; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }', fs: 'in vec3 vP; in vec3 vL; in float vA; in vec3 vC; out vec4 o; void main(){ vec3 V=normalize(uCam-vP); float e=abs(dot(normalize(vL),V)); float k=pow(e,1.6)*vA*smoothstep(.4,2.5,length(uCam-vP)); o=vec4(vC*k,1.); }', transparent: true, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }); this.shafts();
  }
  private statics(): void {
    const d = this.d; const ch = new Map<string, Geo>(); const at = (x: number, z: number): Geo => { const k = `${Math.floor(x / CH)},${Math.floor(z / CH)}`; let g = ch.get(k); if (!g) ch.set(k, (g = new Geo())); return g; };
    for (const q of d.vis) q.f(at(q.x, q.z)); d.props.forEach((p) => { const q = PROPS[p.def]; if (separate(p.def, p.tag)) return; at(p.x, p.z).at(p.x, p.y, p.z, p.yaw, (g) => q.model(g, p.o), 0, 0, p.s); });
    for (const g of ch.values()) { if (!g.count) continue; const b = toBG(g.build()); this.geos.push(b); const m = new THREE.Mesh(b, this.mat); m.matrixAutoUpdate = false; this.root.add(m); const s = new THREE.Mesh(b, this.dep); s.matrixAutoUpdate = false; this.shadow.add(s); }
  }
  private dynProps(): void { this.d.props.forEach((p, i) => { if (!separate(p.def, p.tag)) { this.props[i] = null; return; } const m = new THREE.Mesh(this.cache.get(p.def, p.o), this.propMat); m.position.set(p.x, p.y, p.z); m.rotation.y = p.yaw; m.scale.setScalar(p.s); this.props[i] = m; this.root.add(m); const s = new THREE.Mesh(m.geometry, this.dep); s.matrixAutoUpdate = false; s.matrixWorldAutoUpdate = false; s.matrixWorld = m.matrixWorld; s.userData.src = m; this.shadow.add(s); }); }
  private doorMeshes(): void {
    for (const q of this.d.doors) {
      const G = new THREE.Group(); G.position.set(q.x, q.y, q.z); G.rotation.y = q.yaw; const s = sty(q.s); const leaves = q.kind === 'dbl' ? 2 : 1;
      for (let i = 0; i < leaves; i++) { const w = q.w / leaves - 0.02, sg = i ? -1 : 1; const geo = geoOf((g) => { if (q.kind === 'roll') { for (let k = 0; k < Math.round(q.h / 0.14); k++) g.box(w / 2, 0.07 + k * 0.14, 0, w, 0.13, 0.05, s, { bevel: 0.02 }); return; } g.box((sg * w) / 2, q.h / 2, 0, w, q.h - 0.02, q.kind === 'steel' ? 0.06 : 0.045, s, { bevel: 0.006 }); if (q.kind === 'slide') { g.box((sg * w) / 2, 0.1, 0, w, 0.18, 0.055, 'steel'); return; } for (const z of [1, -1]) { if (q.kind === 'swing') { g.box((sg * w) / 2, q.h * 0.72, z * 0.022, w * 0.66, q.h * 0.36, 0.012, s, { bevel: 0.01 }); g.box((sg * w) / 2, q.h * 0.27, z * 0.022, w * 0.66, q.h * 0.32, 0.012, s, { bevel: 0.01 }); } else { g.box((sg * w) / 2, 0.16, z * 0.028, w * 0.9, 0.26, 0.01, 'steelDark'); if (q.kind === 'dbl') g.cyl(sg * (w * 0.5), q.h * 0.72, z * 0.024, 0.13, 0.13, 0.01, 'glassDark', 16, { pitch: Math.PI / 2 }); } if (q.kind === 'steel' || q.kind === 'dbl') g.box(sg * (w * 0.55), 1.02, z * 0.055, w * 0.7, 0.05, 0.03, 'steel', { bevel: 0.01 }); else { g.cyl(sg * (w - 0.08), 1.0, z * 0.05, 0.028, 0.028, 0.03, 'brass', 10, { pitch: Math.PI / 2 }); g.ball(sg * (w - 0.08), 1.0, z * 0.07, 0.03, 0.03, 0.026, 'brass', 10); } } });
        this.geos.push(geo); const m = new THREE.Mesh(geo, this.propMat); m.position.x = (-sg * q.w) / 2 + sg * 0.01; m.userData.sg = sg; G.add(m); const sh = new THREE.Mesh(geo, this.dep); sh.matrixAutoUpdate = false; sh.matrixWorldAutoUpdate = false; sh.matrixWorld = m.matrixWorld; this.shadow.add(sh); }
      this.doors.push(G); this.root.add(G);
    }
  }
  /** otevření dveří 0..1 (záporné = na druhou stranu) */
  setDoor(i: number, k: number): void { const G = this.doors[i], q = this.d.doors[i]; if (!G || !q) return; for (const m of G.children) { const sg = m.userData.sg as number; if (q.kind === 'slide') m.position.x = (-sg * q.w) / 2 - sg * Math.abs(k) * (q.w - 0.1); else if (q.kind === 'roll') { m.position.y = Math.abs(k) * (q.h - 0.15); m.scale.y = 1 - Math.abs(k) * 0.9; } else m.rotation.y = -sg * k * 1.75; } }
  private panes(): void { for (const p of this.d.glass) { const g = new THREE.PlaneGeometry(p.w, p.h); this.geos.push(g); const m = new THREE.Mesh(g, this.glassMat); m.position.set(p.x, p.y0 + p.h / 2, p.z); m.rotation.y = p.yaw; m.renderOrder = 5; this.glassGroup.add(m); this.glass.push({ m, hole: null }); } this.root.add(this.glassGroup); }
  /** Rozbité sklo: zůstanou střepy v rámu. */
  breakGlass(i: number): void { const g = this.glass[i], p = this.d.glass[i]; if (!g || !p || !g.m.visible) return; g.m.visible = false; const geo = geoOf((e) => { let s = i * 97 + 3; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; const per = 2 * (p.w + p.h); for (let a = 0; a < per; ) { const w = 0.12 + r() * 0.3, len = r() < 0.25 ? 0 : 0.06 + r() * 0.3; const P = (t: number, inn: number): [number, number, number] => { let u = t % per; if (u < p.w) return [u - p.w / 2, inn, 0]; u -= p.w; if (u < p.h) return [p.w / 2 - inn, u, 0]; u -= p.h; if (u < p.w) return [p.w / 2 - u, p.h - inn, 0]; u -= p.w; return [-p.w / 2 + inn, p.h - u, 0]; }; if (len) { e.quad([P(a, 0), P(a + w, 0), P(a + w * (0.3 + r() * 0.4), len)], 'glass'); e.quad([P(a + w, 0), P(a, 0), P(a + w * 0.5, len)], 'glass'); } a += w; } }); this.geos.push(geo); const m = new THREE.Mesh(geo, this.propMat); m.position.set(p.x, p.y0, p.z); m.rotation.y = p.yaw; this.root.add(m); g.hole = m; }
  private shafts(): void {
    const p: number[] = [], n: number[] = [], a: number[] = [], c: number[] = [], ix: number[] = []; const wet = 0.35 + (this.d.mood.rain ?? 0) * 0.5 + (this.d.mood.dust ?? 0) * 0.6 + (this.d.mood.fog[1] > 0.02 ? 0.3 : 0);
    for (const l of this.d.lights) { if (!l.shaft || !l.cone || l.flick) continue; const N = 20, len = Math.min(l.r * 0.75, l.y > 1 && l.cone[1] < -0.5 ? l.y - 0.02 : 9), r1 = Math.min(3.6, len * Math.tan(Math.acos(Math.min(0.98, l.cone[3] + 0.32)))); const D = new THREE.Vector3(l.cone[0], l.cone[1], l.cone[2]).normalize(), X = new THREE.Vector3(Math.abs(D.y) > 0.9 ? 1 : 0, Math.abs(D.y) > 0.9 ? 0 : 1, 0).cross(D).normalize(), Y = D.clone().cross(X); const col = lin(l.c); const b = p.length / 3; for (let i = 0; i <= N; i++) { const t = (i / N) * Math.PI * 2; const e = X.clone().multiplyScalar(Math.cos(t)).addScaledVector(Y, Math.sin(t)); for (const [k, r, al] of [[0, 0.1, 1], [0.45, r1 * 0.5, 0.35], [1, r1, 0]] as const) { p.push(l.x + D.x * len * k + e.x * r, l.y + D.y * len * k + e.y * r, l.z + D.z * len * k + e.z * r); n.push(e.x, e.y, e.z); a.push(al * wet * Math.min(1.2, l.i / 22) * 0.16); c.push(...col); } if (i < N) for (const q of [0, 1]) { const s = b + i * 3 + q; ix.push(s, s + 3, s + 1, s + 1, s + 3, s + 4); } } }
    if (!p.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('amt', new THREE.Float32BufferAttribute(a, 1)); g.setAttribute('sc', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); this.geos.push(g); const m = new THREE.Mesh(g, this.shaftMat); m.frustumCulled = false; m.renderOrder = 8; this.fx.add(m);
  }
  /** Změní sílu světel se značkou a přepočítá objem světla. */
  setLights(tag: string, k: number): void { if (Math.abs(this.vol.level(tag) - k) < 0.01) return; this.vol.setLevel(tag, k); this.vol.compose(this.sky, this.base); for (const t of this.tex) t.needsUpdate = true; this.signs.setOn(tag, k); }
  /** Nastaví sdílené uniformy na tuto úroveň. */
  bind(): void {
    const v = this.vol, m = this.d.mood; U.uVR.value = this.tex[0]!; U.uVG.value = this.tex[1]!; U.uVB.value = this.tex[2]!; U.uVMin.value.set(...v.min); U.uVInv.value.set(1 / v.size[0], 1 / v.size[1], 1 / v.size[2]); U.uVCell.value = v.cell; U.uRoof.value = this.roof; U.uRoofK.value.set(v.min[0], v.min[2], 1 / (v.rw * 0.5), 1 / (v.rh * 0.5)); U.uWet.value = m.wet ?? 0; U.uSnow.value = m.snow ? Math.min(1, 0.55 + m.snow * 0.4) : 0; const fc = lin(m.fog[0]); U.uFogC.value.setRGB(fc[0], fc[1], fc[2]); U.uFogD.value = m.fog[1]; U.uFogH.value = 0.06; U.uReflK.value = m.mirror !== undefined || (m.wet ?? 0) > 0.3 ? 1 : 0; U.uReflY.value = m.mirror ?? 0.0;
    if (m.sun) { const s = lin(m.sun.c); U.uSunVol.value = 1; U.uSunC.value.setRGB(s[0] * m.sun.i, s[1] * m.sun.i, s[2] * m.sun.i); U.uSunD.value.set(...m.sun.d).normalize(); } else { U.uSunVol.value = 0; U.uSunC.value.setRGB(0, 0, 0); }
  }
  dispose(): void { for (const g of this.geos) g.dispose(); this.cache.dispose(); this.signs.dispose(); this.stains.dispose(); for (const t of this.tex) t.dispose(); this.roof.dispose(); this.mat.dispose(); this.propMat.dispose(); this.dep.dispose(); this.glassMat.dispose(); this.shaftMat.dispose(); this.root.clear(); this.shadow.clear(); this.fx.clear(); }
}
export const separate = (id: keyof typeof PROPS, tag: string): boolean => { const q = PROPS[id]; return !!q.dyn || q.hp !== undefined || tag !== ''; };
function toDecal(q: LevelData['decals'][number]): Decal {
  const v = Math.abs(Math.round(q.x * 7 + q.z * 13)); const K = { stain: [CELL.stain + (v % 2), 2, 0x1a1814], leak: [CELL.leak + (v % 2), 2, 0x171310], crack: [CELL.crack + (v % 2), 2, 0x0c0c0d], blood: [CELL.splat + (v % 8), 1, 0x5a0806], dryblood: [CELL.pool + (v % 2), 2, 0x240b08], oil: [CELL.oil, 3, 0x060607], puddle: [CELL.puddle, 3, 0x0a0c0e], tag: [CELL.tag + (v % 3), 4, 0xb0482a], soot: [CELL.soot + (v % 2), 2, 0x050505] }[q.kind] as [number, 1 | 2 | 3 | 4, number];
  return q.floor ? { x: q.x, y: q.y, z: q.z, nx: 0, ny: 1, nz: 0, rot: q.yaw, w: q.w, h: q.h, cell: K[0], kind: K[1], c: q.c || K[2] } : { x: q.x + Math.sin(q.yaw) * 0.01, y: q.y, z: q.z + Math.cos(q.yaw) * 0.01, nx: Math.sin(q.yaw), ny: 0, nz: Math.cos(q.yaw), rot: 0, w: q.w, h: q.h, cell: K[0], kind: K[1], c: q.c || K[2] };
}
function glassMaterial(): THREE.ShaderMaterial {
  return custom({ vs: 'out vec3 vP; out vec3 vN; out vec2 vU; uniform vec4 uClip; out float vClip; void main(){ vec4 P=modelMatrix*vec4(position,1.); vP=P.xyz; vN=mat3(modelMatrix)*normal; vU=P.xy+P.z; vClip=dot(P,uClip); gl_Position=projectionMatrix*viewMatrix*P; }', fs: 'in vec3 vP; in vec3 vN; in vec2 vU; in float vClip; out vec4 o; void main(){ if(vClip<0.) discard; vec3 V=normalize(uCam-vP); vec3 n=normalize(vN); if(dot(n,V)<0.) n=-n; float d=texture(uDet,vec3(vU*.4,29.)).b; vec3 A,D; vec3 E=volume(vP,n,n,A,D); vec3 R=reflect(-V,n); vec3 e=textureLod(uEnv,R,1.).rgb*uEnvK; float F=.05+.75*pow(1.-max(0.,dot(n,V)),4.); vec3 L=normalize(D+1e-5); float sp=pow(max(0.,dot(normalize(L+V),n)),180.)*3.; float dirt=smoothstep(.45,.75,d)*.12; o=vec4(fogged(e*F+A*sp*.3+E*dirt*vec3(.5,.52,.5),vP,A),F*.75+dirt+.05); }', transparent: true, side: THREE.DoubleSide });
}
