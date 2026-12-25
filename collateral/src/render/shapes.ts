import * as THREE from 'three';
import { noiseTex } from './particles';
import { custom } from './uber';

/** Paprsky, výboje, stuhy a stopy střel: čtyřúhelníky natočené ke kameře. */
export const BK = { laser: 0, tracer: 1, arc: 2, ribbon: 3, fibre: 4, wave: 5, root: 6, light: 7 } as const;
interface Beam { k: number; p: [number, number, number, number, number, number]; w: number; c: THREE.Color; i: number; t: number; life: number; sd: number; follow?: () => [number, number, number, number, number, number] | null; on: boolean; add: number }
const BVS = /* glsl */ `in vec4 iA; in vec4 iB; in vec4 iC; in vec4 iM; uniform vec3 uCam; uniform float uTime; uniform sampler2D uNo; out vec2 vU; flat out vec4 vC; flat out vec4 vM; out float vLen;
void main(){ vec3 a=iA.xyz,b=iB.xyz; float t=position.x; vec3 d=b-a; float L=length(d); d/=max(L,1e-4); vec3 p=mix(a,b,t); int k=int(iM.x+.5); vec3 V=normalize(uCam-p); vec3 x=normalize(cross(d,V)+1e-5); vec3 y=cross(d,x); float e=sin(t*3.1416);
 if(k==2){ float s=floor(uTime*24.)+iM.w*37.; float n=texture(uNo,vec2(t*L*.35+s*.37,s*.13)).x-.5,m=texture(uNo,vec2(t*L*.35-s*.21,s*.41)).y-.5; p+=(x*n+y*m)*min(1.2,L*.35)*e; }
 else if(k==3||k==5){ p+=(x*sin(t*9.+uTime*14.+iM.w*6.)+y*cos(t*7.+uTime*11.))*.09*e*min(1.,L*.4); }
 else if(k==6){ float n=texture(uNo,vec2(t*L*.16+iM.w,iM.w)).x-.5,m=texture(uNo,vec2(iM.w,t*L*.16)).y-.5; p+=(x*n+y*m)*.8*e; }
 else if(k==4){ p.y-=e*min(.5,L*.12); }
 float w=iA.w*(k==6?1.-t*.8:1.); p+=x*position.y*w; vU=vec2(t,position.y*2.); vLen=L; vC=iC; vM=iM; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`;
const BFS = /* glsl */ `in vec2 vU; flat in vec4 vC; flat in vec4 vM; in float vLen; out vec4 o; uniform float uTime; uniform sampler2D uNo;
void main(){ int k=int(vM.x+.5); float u=vM.y,y=abs(vU.y),t=vU.x; float a=0.; vec3 c=vC.rgb; float add=vM.z;
 if(k==0){ a=pow(1.-y,3.)*(.6+.4*texture(uNo,vec2(t*vLen*.7-uTime*.3,.3)).x)*smoothstep(0.,.02,t); }
 else if(k==1){ float h=u*1.4; a=pow(1.-y,2.)*smoothstep(h-.55,h,t)*step(t,h+.15)*(1.-u); c+=.4*pow(1.-y,6.); }
 else if(k==2){ a=(pow(1.-y,2.)*.5+pow(1.-y,8.)*1.8)*(1.-u); c+=.6*pow(1.-y,8.); }
 else if(k==3){ float n=texture(uNo,vec2(t*vLen*.4-uTime*.8,vU.y*.3)).x; a=smoothstep(1.,.6,y)*(.55+.6*n)*(1.-u)*smoothstep(0.,.05,t)*smoothstep(1.,.9,t); }
 else if(k==4){ a=smoothstep(1.,.7,y); c*=.5+.8*pow(1.-abs(vU.y-.3),4.); a*=1.-u*u; }
 else if(k==5){ a=pow(1.-y,1.5)*(.5+.5*sin(t*vLen*14.-uTime*30.))*(1.-u); }
 else if(k==6){ a=smoothstep(1.,.8,y)*step(t,min(1.,u*6.))*min(1.,(1.-u)*5.); c*=.45+.65*(1.-y)*texture(uNo,vec2(t*vLen,vU.y)).x*1.6; }
 else { a=pow(1.-y,2.)*(1.-t)*(1.-u); }
 a*=vC.a; if(a<.004) discard; o=vec4(c*a,a*(1.-add)); }`;
export class Beams {
  readonly mesh: THREE.Mesh; private l: Beam[] = []; private A: THREE.InstancedBufferAttribute[]; private g = new THREE.InstancedBufferGeometry(); private m: THREE.ShaderMaterial;
  constructor(readonly max = 96) { const N = 18; const p: number[] = [], ix: number[] = []; for (let i = 0; i <= N; i++) { p.push(i / N, -0.5, 0, i / N, 0.5, 0); if (i < N) { const b = i * 2; ix.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); } } this.g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); this.g.setIndex(ix); this.A = ['iA', 'iB', 'iC', 'iM'].map((n) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); a.setUsage(THREE.DynamicDrawUsage); this.g.setAttribute(n, a); return a; }); this.m = custom({ vs: BVS, fs: BFS, lit: false, transparent: true, side: THREE.DoubleSide, uniforms: { uNo: { value: noiseTex() } } }); this.m.blending = THREE.CustomBlending; this.m.blendSrc = THREE.OneFactor; this.m.blendDst = THREE.OneMinusSrcAlphaFactor; this.mesh = new THREE.Mesh(this.g, this.m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 21; this.mesh.layers.set(1); }
  add(k: keyof typeof BK, p: Beam['p'], w: number, c: number, life: number, o: { i?: number; add?: number; follow?: Beam['follow'] } = {}): Beam { const b: Beam = { k: BK[k], p, w, c: new THREE.Color(c), i: o.i ?? 1, t: 0, life, sd: Math.random(), follow: o.follow, on: true, add: o.add ?? 1 }; if (this.l.length >= this.max) this.l.shift(); this.l.push(b); return b; }
  update(dt: number): void { const [a, b, c, m] = this.A.map((q) => q.array as Float32Array) as [Float32Array, Float32Array, Float32Array, Float32Array]; let n = 0; this.l = this.l.filter((q) => { q.t += dt; if (q.follow) { const r = q.follow(); if (!r) q.on = false; else q.p = r; } return q.on && q.t < q.life; }); for (const q of this.l) { const o = n * 4; a.set([q.p[0], q.p[1], q.p[2], q.w], o); b.set([q.p[3], q.p[4], q.p[5], 0], o); c.set([q.c.r * q.i, q.c.g * q.i, q.c.b * q.i, 1], o); m.set([q.k, q.life > 1e3 ? 0 : q.t / q.life, q.add, q.sd], o); n++; } this.g.instanceCount = n; this.mesh.visible = n > 0; for (const q of this.A) q.needsUpdate = true; }
  clear(): void { this.l.length = 0; } dispose(): void { this.g.dispose(); this.m.dispose(); }
}
/** Kopule, koule a pole sil. */
export const OK = { field: 0, null: 1, time: 2, grav: 3, kinetic: 4, sound: 5, fire: 6, glass: 7, dark: 8, light: 9 } as const;
interface Orb { k: number; x: number; y: number; z: number; r0: number; r1: number; c: THREE.Color; i: number; t: number; life: number; sd: number; follow?: () => [number, number, number] | null; on: boolean; hold: boolean }
const OVS = /* glsl */ `in vec4 iA; in vec4 iC; in vec4 iM; out vec3 vN; out vec3 vP; flat out vec4 vC; flat out vec4 vM; out vec3 vL; void main(){ vN=position; vec3 p=iA.xyz+position*iA.w; vL=position; vP=p; vC=iC; vM=iM; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`;
const OFS = /* glsl */ `in vec3 vN; in vec3 vP; flat in vec4 vC; flat in vec4 vM; in vec3 vL; out vec4 o; uniform vec3 uCam; uniform float uTime; uniform sampler2D uNo;
void main(){ int k=int(vM.x+.5); float u=vM.y; vec3 V=normalize(uCam-vP); float nv=abs(dot(normalize(vN),V)); float f=pow(1.-nv,2.5); vec2 q=vec2(atan(vL.z,vL.x)*.3183,vL.y); float n=texture(uNo,q*vec2(1.5,.8)+vec2(uTime*.04,uTime*.07)).x; vec3 c=vC.rgb; float a=0.,add=1.;
 if(k==0){ a=f*.9+.08; a*=.6+.8*n; } else if(k==1){ add=.0; float g=step(.93,fract(q.x*18.))+step(.93,fract(q.y*9.)); a=f*.55+.12*g+.05; } else if(k==2){ float s=step(.965,fract(q.x*30.))*step(.6,abs(vL.y)*0.+fract(q.x*7.5+.2)); a=f*.8+s*.35+.05; a*=.8+.2*sin(uTime*2.); } else if(k==3){ float s=sin((vL.y*7.-uTime*3.)*2.); add=.35; a=f*.7+smoothstep(.85,1.,s)*.35; } else if(k==4){ float s=smoothstep(.8,1.,sin(n*18.+uTime*5.)); a=f*.7+s*.5; } else if(k==5){ float s=smoothstep(.55,1.,sin(vL.y*22.-uTime*22.)); a=f*.5+s*.35; } else if(k==6){ a=smoothstep(.35,.9,n+f*.4); c*=1.+n; } else if(k==7){ add=.2; float s=step(.8,n); a=f*.6+s*.25; } else if(k==8){ add=0.; a=.35+.65*(1.-f); } else { a=pow(nv,1.5)*.9; }
 a*=vC.a; if(a<.004) discard; o=vec4(c*a,a*(1.-add)); }`;
export class Orbs {
  readonly mesh: THREE.Mesh; private l: Orb[] = []; private A: THREE.InstancedBufferAttribute[]; private g = new THREE.InstancedBufferGeometry(); private m: THREE.ShaderMaterial;
  constructor(readonly max = 32) { const s = new THREE.IcosahedronGeometry(1, 5); this.g.setAttribute('position', s.getAttribute('position')); if (s.index) this.g.setIndex(s.index); this.A = ['iA', 'iC', 'iM'].map((n) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); a.setUsage(THREE.DynamicDrawUsage); this.g.setAttribute(n, a); return a; }); this.m = custom({ vs: OVS, fs: OFS, lit: false, transparent: true, side: THREE.DoubleSide, uniforms: { uNo: { value: noiseTex() } } }); this.m.blending = THREE.CustomBlending; this.m.blendSrc = THREE.OneFactor; this.m.blendDst = THREE.OneMinusSrcAlphaFactor; this.mesh = new THREE.Mesh(this.g, this.m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 19; this.mesh.layers.set(1); }
  add(k: keyof typeof OK, x: number, y: number, z: number, r0: number, r1: number, c: number, life: number, o: { i?: number; follow?: Orb['follow']; hold?: boolean } = {}): Orb { const b: Orb = { k: OK[k], x, y, z, r0, r1, c: new THREE.Color(c), i: o.i ?? 1, t: 0, life, sd: Math.random(), follow: o.follow, on: true, hold: !!o.hold }; if (this.l.length >= this.max) this.l.shift(); this.l.push(b); return b; }
  update(dt: number): void { const [a, c, m] = this.A.map((q) => q.array as Float32Array) as [Float32Array, Float32Array, Float32Array]; let n = 0; this.l = this.l.filter((q) => { q.t += dt; if (q.follow) { const r = q.follow(); if (!r) q.on = false; else [q.x, q.y, q.z] = r; } return q.on && q.t < q.life; }); for (const q of this.l) { const u = q.t / q.life; const e = q.hold ? Math.min(1, q.t * 5) : 1 - Math.pow(1 - u, 3); const al = q.hold ? Math.min(1, (q.life - q.t) * 3) : 1 - u; const o = n * 4; a.set([q.x, q.y, q.z, q.r0 + (q.r1 - q.r0) * e], o); c.set([q.c.r * q.i, q.c.g * q.i, q.c.b * q.i, al], o); m.set([q.k, u, 0, q.sd], o); n++; } this.g.instanceCount = n; this.mesh.visible = n > 0; for (const q of this.A) q.needsUpdate = true; }
  clear(): void { this.l.length = 0; } dispose(): void { this.g.dispose(); this.m.dispose(); }
}
/** Značky na zemi: varování před útokem, pole, praskliny, ciferníky. */
export const RK = { warn: 0, ring: 1, crackle: 2, clock: 3, roots: 4, water: 5, burn: 6, cone: 7, line: 8, tiles: 9, marker: 10, acid: 11, ice: 12, slick: 13, spiral: 14, shadow: 15, electric: 16 } as const;
interface Ring { k: number; x: number; y: number; z: number; r: number; yaw: number; c: THREE.Color; i: number; t: number; life: number; ar: number; on: boolean; follow?: () => [number, number, number] | null; r1: number }
const RVS = /* glsl */ `in vec4 iA; in vec4 iC; in vec4 iM; out vec2 vU; flat out vec4 vC; flat out vec4 vM; out vec3 vP; void main(){ float c=cos(iM.z),s=sin(iM.z); vec2 q=position.xy*vec2(iM.w,1.); vec2 w=vec2(q.x*c+q.y*s,-q.x*s+q.y*c)*iA.w; vec3 p=iA.xyz+vec3(w.x,0.,w.y); vU=position.xy; vC=iC; vM=iM; vP=p; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`;
const RFS = /* glsl */ `in vec2 vU; flat in vec4 vC; flat in vec4 vM; in vec3 vP; out vec4 o; uniform sampler2D uNo; const float PI=3.14159265;
void main(){ int k=int(vM.x+.5); float u=vM.y; vec2 p=vU; float d=length(p),an=atan(p.x,p.y); float a=0.,add=1.; vec3 c=vC.rgb; vec4 n=texture(uNo,vP.xz*.21+uTime*.01),n2=texture(uNo,vP.xz*.55-uTime*.03);
 if(k==0){ add=.55; float e=smoothstep(1.,.96,d); a=e*(smoothstep(.9,.97,d)*.95+smoothstep(u,u-.12,d)*.32+.08); a*=.75+.25*sin(uTime*26.); }
 else if(k==1){ a=smoothstep(1.,.9,d)*smoothstep(.62,.95,d)*(1.-u); }
 else if(k==2){ add=0.; float r=1.-abs(2.*texture(uNo,p*.45+.3).x-1.); a=smoothstep(.8,.97,r)*smoothstep(1.,.35,d)*min(1.,(1.-u)*4.); }
 else if(k==3){ float t12=abs(fract(an/PI*6.+.5)-.5); a=smoothstep(1.,.98,d)*(smoothstep(.95,.97,d)+step(t12,.05)*step(.8,d)*step(d,.92)+step(abs(an-(-PI+u*2.*PI)),.03)*step(d,.78)+step(abs(an-(-PI+u*24.*PI-floor(u*12.)*2.*PI)),.02)*step(d,.9)); }
 else if(k==4){ add=0.; float r=1.-abs(2.*texture(uNo,p*.38+vec2(.1,.7)).y-1.); a=smoothstep(.72,.9,r+.12*(1.-d))*smoothstep(min(1.,u*5.),min(1.,u*5.)-.25,d)*min(1.,(1.-u)*5.); c*=.5+n2.x; }
 else if(k==5||k==13){ add=0.; float e=smoothstep(1.,.82,d+(n.x-.5)*.5); vec3 N=normalize(vec3(n2.x-.5,1.7,n2.y-.5)); vec3 V=normalize(uCam-vP); vec3 R=reflect(-V,N); vec3 en=textureLod(uEnv,R,1.).rgb*uEnvK; vec3 A,D; volume(vP,vec3(0.,1.,0.),N,A,D); float F=.06+.7*pow(1.-max(0.,dot(N,V)),4.); c=c*A*.5+en*F+A*pow(max(0.,dot(normalize(normalize(D+1e-4)+V),N)),90.)*2.; a=e*(k==5?.72:.5)*min(1.,min(u*12.,(1.-u)*6.)); }
 else if(k==6){ add=1.; float e=smoothstep(1.,.5,d+(n.x-.5)*.7); a=e*(.35+.9*n2.x*n.y)*min(1.,min(u*10.,(1.-u)*5.)); }
 else if(k==7){ add=.55; float e=step(abs(an),vC.a>1.?.6:.5)*smoothstep(1.,.97,d); a=e*(.12+smoothstep(u,u-.1,d)*.3+smoothstep(.93,.98,d)*.7+smoothstep(.46,.5,abs(an))*.5); }
 else if(k==8){ add=.55; float e=smoothstep(1.,.92,abs(p.x))*step(abs(p.y),1.); a=e*(.14+step(p.y*.5+.5,u)*.3+smoothstep(.8,.95,abs(p.x))*.7); }
 else if(k==9){ add=.3; vec2 g=abs(fract(vP.xz)-.5); a=smoothstep(1.,.7,d)*(.1+smoothstep(.44,.48,max(g.x,g.y))*.6)*min(1.,(1.-u)*4.); }
 else if(k==10){ add=.8; float r=.82+.05*sin(uTime*4.); a=smoothstep(.05,.0,abs(d-r))*.8+smoothstep(.9,.0,d)*.12; a*=step(.12,fract(an/PI*4.+uTime*.2)); }
 else if(k==11){ add=.15; float e=smoothstep(1.,.75,d+(n.x-.5)*.55); float b=smoothstep(.72,.8,n2.x+.1*sin(uTime*3.+n.y*20.)); c=mix(c*.35,c*1.6,b); a=e*(.6+.3*b)*min(1.,min(u*12.,(1.-u)*6.)); }
 else if(k==12){ add=.1; float r=1.-abs(2.*n2.x-1.); float e=smoothstep(1.,.7,d+(n.x-.5)*.5); a=e*(.35+.5*smoothstep(.85,.98,r))*min(1.,(1.-u)*5.); }
 else if(k==14){ add=.5; float s=fract(an/PI*1.5+d*3.-uTime*1.5); a=smoothstep(1.,.85,d)*smoothstep(.35,.0,abs(s-.5))*.6*min(1.,min(u*8.,(1.-u)*5.)); }
 else if(k==15){ add=0.; a=smoothstep(1.,.0,d)*.7; }
 else { float s=floor(uTime*20.); float r=1.-abs(2.*texture(uNo,p*.6+s*.37).x-1.); a=smoothstep(.9,.99,r)*smoothstep(1.,.6,d)*1.4*min(1.,(1.-u)*6.); }
 a*=min(1.,vC.a); if(a<.004) discard; o=vec4(c*a,a*(1.-add)); }`;
export class Rings {
  readonly mesh: THREE.Mesh; private l: Ring[] = []; private A: THREE.InstancedBufferAttribute[]; private g = new THREE.InstancedBufferGeometry(); private m: THREE.ShaderMaterial;
  constructor(readonly max = 72) { this.g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); this.g.setIndex([0, 2, 1, 0, 3, 2]); this.A = ['iA', 'iC', 'iM'].map((n) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); a.setUsage(THREE.DynamicDrawUsage); this.g.setAttribute(n, a); return a; }); this.m = custom({ vs: RVS, fs: RFS, transparent: true, side: THREE.DoubleSide, uniforms: { uNo: { value: noiseTex() } } }); this.m.blending = THREE.CustomBlending; this.m.blendSrc = THREE.OneFactor; this.m.blendDst = THREE.OneMinusSrcAlphaFactor; this.m.polygonOffset = true; this.m.polygonOffsetFactor = -6; this.m.polygonOffsetUnits = -12; this.mesh = new THREE.Mesh(this.g, this.m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 6; this.mesh.layers.set(1); }
  add(k: keyof typeof RK, x: number, y: number, z: number, r: number, c: number, life: number, o: { yaw?: number; ar?: number; i?: number; follow?: Ring['follow']; r1?: number } = {}): Ring { const b: Ring = { k: RK[k], x, y: y + 0.025, z, r, r1: o.r1 ?? r, yaw: o.yaw ?? 0, c: new THREE.Color(c), i: o.i ?? 1, t: 0, life, ar: o.ar ?? 1, on: true, follow: o.follow }; if (this.l.length >= this.max) this.l.shift(); this.l.push(b); return b; }
  update(dt: number): void { const [a, c, m] = this.A.map((q) => q.array as Float32Array) as [Float32Array, Float32Array, Float32Array]; let n = 0; this.l = this.l.filter((q) => { q.t += dt; if (q.follow) { const r = q.follow(); if (!r) q.on = false; else { q.x = r[0]; q.y = r[1] + 0.025; q.z = r[2]; } } return q.on && q.t < q.life; }); for (const q of this.l) { const u = q.life > 1e3 ? 0.5 : q.t / q.life; const o = n * 4; a.set([q.x, q.y, q.z, q.r + (q.r1 - q.r) * (1 - (1 - u) * (1 - u))], o); c.set([q.c.r * q.i, q.c.g * q.i, q.c.b * q.i, 1], o); m.set([q.k, u, q.yaw, q.ar], o); n++; } this.g.instanceCount = n; this.mesh.visible = n > 0; for (const q of this.A) q.needsUpdate = true; }
  clear(): void { this.l.length = 0; } dispose(): void { this.g.dispose(); this.m.dispose(); }
}
