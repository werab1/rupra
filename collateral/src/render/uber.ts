import * as THREE from 'three';
import { FRAG, FRAG_DEPTH, LIGHT_LIB, TABLES, VERT } from './uber_glsl';

export const NDL = 8;
/** Sdílené uniformy: jeden zdroj pro všechny materiály. */
export const U = {
  uTime: { value: 0 }, uFogD: { value: 0.01 }, uFogH: { value: 0.05 }, uVCell: { value: 0.7 }, uWet: { value: 0 }, uSnow: { value: 0 }, uShK: { value: 0.8 }, uEnvMip: { value: 5 }, uEnvK: { value: 1 }, uReflK: { value: 0 }, uReflY: { value: 0 }, uSunVol: { value: 0 }, uExpo: { value: 1 },
  uCam: { value: new THREE.Vector3() }, uFogC: { value: new THREE.Color() }, uVMin: { value: new THREE.Vector3() }, uVInv: { value: new THREE.Vector3(1, 1, 1) }, uSunD: { value: new THREE.Vector3(0, 1, 0) }, uSunC: { value: new THREE.Color(0) }, uRoofK: { value: new THREE.Vector4(0, 0, 1, 1) }, uClip: { value: new THREE.Vector4(0, 0, 0, 1) }, uRes: { value: new THREE.Vector2(1, 1) },
  uDet: { value: null as THREE.Texture | null }, uVR: { value: null as THREE.Texture | null }, uVG: { value: null as THREE.Texture | null }, uVB: { value: null as THREE.Texture | null }, uRoof: { value: null as THREE.Texture | null }, uShadow: { value: null as THREE.Texture | null }, uShM: { value: new THREE.Matrix4() }, uReflM: { value: new THREE.Matrix4() }, uEnv: { value: null as THREE.Texture | null }, uRefl: { value: null as THREE.Texture | null }, uPose: { value: null as THREE.Texture | null },
  uDLp: { value: Array.from({ length: NDL }, () => new THREE.Vector4()) }, uDLc: { value: Array.from({ length: NDL }, () => new THREE.Vector4()) }, uDLd: { value: Array.from({ length: NDL }, () => new THREE.Vector4(0, 0, 0, -2)) }, uDLn: { value: 0 },
};
export type Quality = 0 | 1 | 2;
let qual: Quality = 1;
const all = new Set<THREE.ShaderMaterial>();
export function setQuality(q: Quality): void { if (q === qual) return; qual = q; for (const m of all) { m.defines.QUAL = q; m.needsUpdate = true; } }
export const head = (extra = ''): string => `precision highp float; precision highp int; precision highp sampler3D; precision highp sampler2DArray;\n${extra}`;
export interface MatOpt { skin?: boolean; planar?: boolean; icol?: boolean; side?: THREE.Side; depth?: boolean }
/** Vytvoří materiál ze společného shaderu. */
export function uber(o: MatOpt = {}): THREE.ShaderMaterial {
  const defines: Record<string, string | number> = { QUAL: qual, NDL }; if (o.skin) defines.SKIN = 1; if (o.planar) defines.PLANAR = 1; if (o.icol) defines.ICOL = 1; if (o.depth) defines.DEPTH = 1;
  const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, defines, uniforms: U as unknown as Record<string, THREE.IUniform>, vertexShader: VERT, fragmentShader: head() + (o.depth ? FRAG_DEPTH : TABLES + LIGHT_LIB + 'float n21(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }\n' + FRAG), side: o.side ?? (o.skin ? THREE.DoubleSide : THREE.FrontSide) });
  if (o.depth) m.colorWrite = false; all.add(m); m.addEventListener('dispose', () => all.delete(m)); return m;
}
/** Vlastní shader, který chce využít společné osvětlení. */
export function custom(o: { vs: string; fs: string; uniforms?: Record<string, THREE.IUniform>; defines?: Record<string, string | number>; transparent?: boolean; depthWrite?: boolean; side?: THREE.Side; blending?: THREE.Blending; lit?: boolean; depthTest?: boolean }): THREE.ShaderMaterial {
  const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, defines: { QUAL: qual, NDL, ...o.defines }, uniforms: { ...U, ...o.uniforms } as unknown as Record<string, THREE.IUniform>, vertexShader: o.vs, fragmentShader: head() + (o.lit === false ? '' : LIGHT_LIB) + o.fs, transparent: o.transparent ?? false, depthWrite: o.depthWrite ?? !o.transparent, depthTest: o.depthTest ?? true, side: o.side ?? THREE.FrontSide, blending: o.blending ?? THREE.NormalBlending }); all.add(m); m.addEventListener('dispose', () => all.delete(m)); return m;
}
