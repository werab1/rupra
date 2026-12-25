import * as THREE from 'three';
import type { Space } from '../sim/space';
import { custom } from './uber';

/** Druhy částic. */
export const PT = { puff: 0, spark: 1, flame: 2, drop: 3, ring: 4, glow: 5, shard: 6, flare: 7, paper: 8, streak: 9, coin: 10, petal: 11, mist: 12, bubble: 13, glyph: 14, snow: 15 } as const;
export type PtKind = keyof typeof PT;
export interface PtOpt {
  k: PtKind; x: number; y: number; z: number; vx?: number; vy?: number; vz?: number; life: number; /** velikost na začátku a na konci */ s: number; s1?: number; c: number; a?: number; /** 1 = svítí, 0 = zakrývá */ add?: number; g?: number; d?: number; rot?: number; vr?: number; /** náraz do světa: 1 zmizí, 2 zavolá onLand, 3 odrazí se */ hit?: 0 | 1 | 2 | 3; /** intenzita (HDR) */ i?: number; wait?: number; /** přitahuje se k bodu */ to?: [number, number, number, number]; tag?: number;
}
const VS = /* glsl */ `
in vec4 iP; in vec4 iV; in vec4 iC; in vec4 iM; uniform vec3 uR,uUp; uniform vec3 uCam; uniform vec4 uClip; out vec2 vU; flat out vec4 vC; flat out vec4 vM; out vec3 vP; flat out float vL; out float vClip;
void main(){ int k=int(iM.x+.5); vec3 p=iP.xyz; float s=iP.w; float a=iM.y; vec2 q=position.xy; vec3 w; vU=q; vL=iV.w; vec3 X=uR,Y=uUp;
 if(k==1||k==9||k==3){ vec3 v=iV.xyz; float l=length(v); vec3 V=normalize(uCam-p); if(l>.05){ vec3 d=v/l; vec3 x=cross(d,V); float xl=length(x); x=xl>1e-3?x/xl:uR; float st=k==3?1.+min(3.,l*.16):k==9?1.+l*.32:1.6+l*.9; w=p+x*q.x*s+d*q.y*s*st; } else w=p+(uR*q.x+uUp*q.y)*s; }
 else if(k==6||k==8||k==10||k==11){ float c1=cos(a),s1=sin(a),c2=cos(a*1.7+iM.w*6.),s2=sin(a*1.7+iM.w*6.); vec3 ax=vec3(c1,s1*s2,s1*c2),ay=vec3(-s1*.3,c2,-s2); w=p+(ax*q.x+normalize(ay)*q.y)*s; }
 else if(k==4&&iV.y>5.){ w=p+vec3(q.x,0.,q.y)*s; }
 else { float c=cos(a),n=sin(a); vec2 r=vec2(q.x*c-q.y*n,q.x*n+q.y*c); w=p+(X*r.x+Y*r.y)*s; }
 vC=iC; vM=iM; vP=w; vClip=dot(vec4(w,1.),uClip); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`;
const FS = /* glsl */ `
in vec2 vU; flat in vec4 vC; flat in vec4 vM; in vec3 vP; flat in float vL; in float vClip; out vec4 o; uniform sampler2D uNo;
void main(){ if(vClip<0.) discard; int k=int(vM.x+.5); float u=vM.z,sd=vM.w; vec2 p=vU*2.; float d=length(p); float a=0.; vec3 c=vC.rgb; float add=vL;
 vec4 n=texture(uNo,vU*.55+vec2(sd*7.3,sd*3.1)+vec2(0.,-u*.12)); 
 if(k==0){ float e=mix(.15,.75,u); a=smoothstep(1.,.25,d+(n.x-.5)*.7)*smoothstep(e-.25,e+.4,n.y*.6+n.x*.4+.42-d*.25); c*=.72+.5*n.y+.25*p.y; }
 else if(k==12){ a=smoothstep(1.,.0,d+(n.x-.5)*.6)*(.55+.45*n.y); }
 else if(k==1||k==9){ float w=1.-abs(p.x); float l=1.-abs(p.y); a=pow(max(0.,w),2.)*smoothstep(0.,.35,l); c+=vec3(.9,.8,.6)*pow(max(0.,w),6.)*(k==1?.8:.2); }
 else if(k==2){ vec2 q=p; q.x*=1.+.9*max(0.,q.y); vec4 m=texture(uNo,vec2(vU.x*.6+sd*5.,vU.y*.45-u*1.1+sd)); float f=1.-length(q*vec2(1.,.8)); f+= (m.x-.5)*1.25*(.6+.5*q.y); a=smoothstep(.12+.5*u,.55+.4*u,f); vec3 hot=mix(vec3(1.6,.32,.05),vec3(2.4,1.7,.75),smoothstep(.35,.95,f-u*.45)); c=hot*c; }
 else if(k==3){ a=smoothstep(1.,.75,d); float h=smoothstep(.45,.1,length(p-vec2(.3,.35))); c=c*(.45+.7*(1.-d*.6))+vec3(.55)*h*.35; }
 else if(k==4){ float r=.78; float w=mix(.2,.05,u); a=smoothstep(w,0.,abs(d-r+(n.x-.5)*.08))+.18*smoothstep(1.,.3,d)*step(d,r); }
 else if(k==5){ a=pow(max(0.,1.-d),2.2); }
 else if(k==6){ vec2 q=abs(p); a=step(q.x*(1.3+sd)+q.y,.95)*step(p.y*(.4+sd)-p.x,.8); c*=.55+.6*abs(sin(vM.y*2.)); }
 else if(k==7){ float r=pow(max(0.,1.-abs(p.y)*3.5),4.)*max(0.,1.-abs(p.x)); float s=pow(max(0.,1.-abs(p.x)*3.5),4.)*max(0.,1.-abs(p.y)); a=r+s*.7+pow(max(0.,1.-d),3.)*1.4; }
 else if(k==8){ a=step(abs(p.x),.72)*step(abs(p.y),.95); float ln=step(.5,fract(p.y*6.))*step(abs(p.x),.55)*step(abs(p.y),.8); c*=(.6+.4*abs(cos(vM.y)))*(1.-.45*ln); }
 else if(k==10){ a=smoothstep(1.,.93,d); c*=.55+.7*abs(sin(vM.y*1.3))+.4*smoothstep(.7,.8,d); }
 else if(k==11){ float r=length(p*vec2(1.5,1.)+vec2(0.,p.x*p.x)); a=smoothstep(1.,.9,r); c*=.7+.5*n.x; }
 else if(k==13){ a=smoothstep(1.,.92,d)*(.15+.85*pow(d,5.))+smoothstep(.3,.1,length(p-vec2(-.35,.4)))*.6; }
 else if(k==14){ vec2 g=floor((vU+.5)*5.); float h=fract(sin(dot(g+sd*31.,vec2(12.98,78.2)))*43758.5); vec2 f=fract((vU+.5)*5.)-.5; a=step(.48,h)*step(max(abs(f.x),abs(f.y)),.42)*step(max(g.x,g.y),4.); }
 else { a=smoothstep(1.,.2,d); }
 a*=vC.a; if(a<.004) discard; o=vec4(c*a,a*(1.-add)); }`;

let noise: THREE.DataTexture | null = null;
export function noiseTex(): THREE.DataTexture {
  if (noise) return noise; const N = 128, d = new Uint8Array(N * N * 4); let s = 7; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let ch = 0; ch < 4; ch++) { const oct = [8, 16, 32, 64]; const f = new Float32Array(N * N); oct.forEach((n, oi) => { const g = Array.from({ length: n * n }, r); const amp = [0.52, 0.27, 0.14, 0.07][oi]!; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = (x / N) * n, v = (y / N) * n; const i = Math.floor(u), j = Math.floor(v); let a = u - i, b = v - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); const at = (p: number, q: number) => g[(q % n) * n + (p % n)]!; f[y * N + x]! += amp * ((at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b); } }); for (let i = 0; i < N * N; i++) d[i * 4 + ch] = Math.max(0, Math.min(255, (f[i]! - 0.18) * 1.55 * 255)); }
  noise = new THREE.DataTexture(d, N, N); noise.wrapS = noise.wrapT = THREE.RepeatWrapping; noise.minFilter = THREE.LinearMipmapLinearFilter; noise.magFilter = THREE.LinearFilter; noise.generateMipmaps = true; noise.needsUpdate = true; return noise;
}
interface P { k: number; x: number; y: number; z: number; vx: number; vy: number; vz: number; t: number; life: number; s0: number; s1: number; r: number; g: number; b: number; a: number; add: number; gr: number; dr: number; rot: number; vr: number; hit: number; sd: number; wait: number; to: [number, number, number, number] | null; tag: number }
const col = new THREE.Color();
/** Částice: počítá je procesor, kreslí jeden instancovaný průchod. */
export class Particles {
  readonly mesh: THREE.Mesh; private l: P[] = []; private pool: P[] = []; private A: THREE.InstancedBufferAttribute[]; private g: THREE.InstancedBufferGeometry; private m: THREE.ShaderMaterial; space: Space | null = null; onLand: (p: { x: number; y: number; z: number; vx: number; vy: number; vz: number; nx: number; ny: number; nz: number; s: number; tag: number; c: number }) => void = () => undefined; /** násobek množství podle kvality */ k = 1; light: (x: number, y: number, z: number) => number = () => 1; grav: { x: number; y: number; z: number; r: number; g: number }[] = []; /** čas stojí: částice visí */ freeze = 0;
  constructor(readonly max = 2400) {
    const g = (this.g = new THREE.InstancedBufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); this.A = ['iP', 'iV', 'iC', 'iM'].map((n) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; }); g.instanceCount = 0;
    this.m = custom({ vs: VS, fs: FS, lit: false, transparent: true, side: THREE.DoubleSide, uniforms: { uNo: { value: noiseTex() }, uR: { value: new THREE.Vector3(1, 0, 0) }, uUp: { value: new THREE.Vector3(0, 1, 0) } } }); this.m.blending = THREE.CustomBlending; this.m.blendSrc = THREE.OneFactor; this.m.blendDst = THREE.OneMinusSrcAlphaFactor; this.m.blendEquation = THREE.AddEquation; this.mesh = new THREE.Mesh(g, this.m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 20; this.mesh.layers.set(1);
  }
  get count(): number { return this.l.length; }
  add(o: PtOpt): void {
    if (this.l.length >= this.max) { if (Math.random() < 0.5) return; this.pool.push(this.l.shift()!); } const p = this.pool.pop() ?? ({} as P); col.set(o.c); const add = o.add ?? 0; const i = (o.i ?? 1) * (add > 0.5 || o.k === 'flame' ? 1 : this.light(o.x, o.y, o.z));
    p.k = PT[o.k]; p.x = o.x; p.y = o.y; p.z = o.z; p.vx = o.vx ?? 0; p.vy = o.vy ?? 0; p.vz = o.vz ?? 0; p.t = 0; p.life = o.life; p.s0 = o.s; p.s1 = o.s1 ?? o.s; p.r = col.r * i; p.g = col.g * i; p.b = col.b * i; p.a = o.a ?? 1; p.add = add; p.gr = o.g ?? 0; p.dr = o.d ?? 0; p.rot = o.rot ?? Math.random() * 6.28; p.vr = o.vr ?? 0; p.hit = o.hit ?? 0; p.sd = Math.random(); p.wait = o.wait ?? 0; p.to = o.to ?? null; p.tag = o.tag ?? 0; this.l.push(p);
  }
  /** Dávka do kužele kolem směru. */
  burst(n: number, o: PtOpt, sp: number, v: [number, number], dir?: [number, number, number], cone = 1): void {
    const N = Math.max(1, Math.round(n * this.k)); for (let i = 0; i < N; i++) { const a = Math.random() * 6.2832, h = Math.random() * 2 - 1, q = Math.sqrt(1 - h * h); let x = q * Math.cos(a), y = h, z = q * Math.sin(a); if (dir) { x = dir[0] + x * cone; y = dir[1] + y * cone; z = dir[2] + z * cone; const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l; } const u = v[0] + Math.random() * (v[1] - v[0]); this.add({ ...o, x: o.x + (Math.random() - 0.5) * sp, y: o.y + (Math.random() - 0.5) * sp, z: o.z + (Math.random() - 0.5) * sp, vx: (o.vx ?? 0) + x * u, vy: (o.vy ?? 0) + y * u, vz: (o.vz ?? 0) + z * u, life: o.life * (0.6 + Math.random() * 0.7), s: o.s * (0.6 + Math.random() * 0.8), s1: (o.s1 ?? o.s) * (0.7 + Math.random() * 0.6) }); }
  }
  update(dt: number, cam: THREE.Camera): void {
    if (this.freeze > 0) dt *= 0.03; const l = this.l; const e = cam.matrixWorld.elements; (this.m.uniforms.uR!.value as THREE.Vector3).set(e[0]!, e[1]!, e[2]!); (this.m.uniforms.uUp!.value as THREE.Vector3).set(e[4]!, e[5]!, e[6]!); const [P0, V0, C0, M0] = this.A.map((a) => a.array as Float32Array) as [Float32Array, Float32Array, Float32Array, Float32Array]; let n = 0;
    for (let i = 0; i < l.length; i++) {
      const p = l[i]!; if (p.wait > 0) { p.wait -= dt; continue; } p.t += dt; if (p.t >= p.life) { this.pool.push(p); l[i] = l[l.length - 1]!; l.pop(); i--; continue; } let gr = p.gr; for (const q of this.grav) { const d = Math.hypot(p.x - q.x, p.z - q.z); if (d < q.r) gr *= q.g; } p.vy -= gr * dt; if (p.dr) { const k = Math.exp(-p.dr * dt); p.vx *= k; p.vy *= k; p.vz *= k; } if (p.to) { const [tx, ty, tz, tk] = p.to; p.vx += (tx - p.x) * tk * dt; p.vy += (ty - p.y) * tk * dt; p.vz += (tz - p.z) * tk * dt; } const dx = p.vx * dt, dy = p.vy * dt, dz = p.vz * dt; const len = Math.hypot(dx, dy, dz);
      if (p.hit && this.space && len > 1e-5) { const h = this.space.ray(p.x, p.y, p.z, dx / len, dy / len, dz / len, len + 0.02, 4); if (h) { if (p.hit >= 2) this.onLand({ x: h.x, y: h.y, z: h.z, vx: p.vx, vy: p.vy, vz: p.vz, nx: h.nx, ny: h.ny, nz: h.nz, s: p.s0, tag: p.tag, c: 0 }); if (p.hit === 3 && p.t < p.life * 0.9) { const d = p.vx * h.nx + p.vy * h.ny + p.vz * h.nz; p.vx = (p.vx - 1.5 * d * h.nx) * 0.6; p.vy = (p.vy - 1.5 * d * h.ny) * 0.6; p.vz = (p.vz - 1.5 * d * h.nz) * 0.6; p.vr *= 0.5; } else { this.pool.push(p); l[i] = l[l.length - 1]!; l.pop(); i--; continue; } } else { p.x += dx; p.y += dy; p.z += dz; } } else { p.x += dx; p.y += dy; p.z += dz; }
      p.rot += p.vr * dt; const u = p.t / p.life; const fade = p.k === 3 || p.k === 6 || p.k === 10 || p.k === 8 ? Math.min(1, (1 - u) * 6) : p.k === 2 ? Math.min(1, u * 8) * (1 - u) : Math.min(1, u * 10) * (1 - u) * (1 - u * 0.3); const o = n * 4; P0[o] = p.x; P0[o + 1] = p.y; P0[o + 2] = p.z; P0[o + 3] = p.s0 + (p.s1 - p.s0) * (1 - (1 - u) * (1 - u)); V0[o] = p.vx; V0[o + 1] = p.k === 4 ? (p.tag ? 10 : 0) : p.vy; V0[o + 2] = p.vz; V0[o + 3] = p.add; C0[o] = p.r; C0[o + 1] = p.g; C0[o + 2] = p.b; C0[o + 3] = p.a * fade; M0[o] = p.k; M0[o + 1] = p.rot; M0[o + 2] = u; M0[o + 3] = p.sd; n++;
    }
    this.g.instanceCount = n; this.mesh.visible = n > 0; for (const a of this.A) { a.clearUpdateRanges(); a.addUpdateRange(0, n * 4); a.needsUpdate = true; }
  }
  clear(): void { this.l.length = 0; this.g.instanceCount = 0; }
  dispose(): void { this.g.dispose(); this.m.dispose(); }
}
