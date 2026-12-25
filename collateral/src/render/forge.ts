import * as THREE from 'three';
import { LAYERS } from '../geo/styles';
import { FORGE, FORGE_LIB, LAYER_BUMP } from './forge_glsl';

/** Vyrobí na grafické kartě pole detailních textur: RG normála, B jas, A drsnost. */
export function forgeTextures(r: THREE.WebGLRenderer, size: number): THREE.WebGLArrayRenderTarget {
  const out = new THREE.WebGLArrayRenderTarget(size, size, LAYERS.length, { format: THREE.RGBAFormat, type: THREE.UnsignedByteType, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, depthBuffer: false, generateMipmaps: false, anisotropy: Math.min(8, r.capabilities.getMaxAnisotropy()) });
  const tmp = new THREE.WebGLRenderTarget(size, size, { format: THREE.RGBAFormat, type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, depthBuffer: false });
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; scene.add(quad);
  const vs = 'out vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy,0.,1.); }';
  const mats = FORGE.map((src) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, uniforms: { uL: { value: 0 } }, vertexShader: vs, fragmentShader: `precision highp float; in vec2 vU; out vec4 o; uniform int uL;\n${FORGE_LIB}\nvoid main(){ vec2 u=vU; int L=uL; float h=0.,b=.5,r=.5; ${src} o=vec4(h,clamp(b,0.,1.),clamp(r,0.,1.),1.); }` }));
  const nrm = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, depthWrite: false, uniforms: { t: { value: tmp.texture }, k: { value: 1 }, sz: { value: size } }, vertexShader: vs, fragmentShader: 'precision highp float; in vec2 vU; out vec4 o; uniform sampler2D t; uniform float k,sz; void main(){ ivec2 p=ivec2(gl_FragCoord.xy); int S=int(sz); vec4 c=texelFetch(t,p,0); float a=texelFetch(t,ivec2((p.x+1)%S,p.y),0).x-texelFetch(t,ivec2((p.x+S-1)%S,p.y),0).x, b=texelFetch(t,ivec2(p.x,(p.y+1)%S),0).x-texelFetch(t,ivec2(p.x,(p.y+S-1)%S),0).x; vec2 n=clamp(vec2(a,b)*k*sz/512.,-1.,1.); o=vec4(n*.5+.5,c.y,c.z); }' });
  const old = r.getRenderTarget(), ac = r.autoClear; r.autoClear = false;
  for (let i = 0; i < LAYERS.length; i++) {
    const g = Math.min(FORGE.length - 1, Math.floor(i / 8)); quad.material = mats[g]!; mats[g]!.uniforms.uL!.value = i; r.setRenderTarget(tmp); r.render(scene, cam);
    quad.material = nrm; nrm.uniforms.k!.value = LAYER_BUMP[i]; r.setRenderTarget(out, i); r.render(scene, cam);
  }
  r.setRenderTarget(old); r.autoClear = ac;
  // mipmapy vyrobíme až nakonec, naráz pro všechny vrstvy
  const gl = r.getContext() as WebGL2RenderingContext; const p = r.properties.get(out.texture) as { __webglTexture?: WebGLTexture }; if (p.__webglTexture) { gl.bindTexture(gl.TEXTURE_2D_ARRAY, p.__webglTexture); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.bindTexture(gl.TEXTURE_2D_ARRAY, null); r.resetState(); }
  tmp.dispose(); mats.forEach((m) => m.dispose()); nrm.dispose(); quad.geometry.dispose(); return out;
}
