import * as THREE from 'three';
import { FORGE_LIB } from './forge_glsl';
import { custom } from './uber';

/** Políčka atlasu skvrn (8 × 8). */
export const CELL = { splat: 0, streak: 8, drip: 16, mist: 24, shoe: 32, boot: 33, bare: 34, heel: 35, paw: 36, smear: 37, hand: 38, bullet: 39, stain: 40, leak: 42, crack: 44, oil: 46, puddle: 47, soot: 48, scorch: 49, tag: 50, dirtstreak: 53, pool: 54, chip: 56, gcrack: 57, ash: 58, acid: 59, ring: 60, arrow: 61, tape: 62, chalk: 63 } as const;
const ATLAS_FS = /* glsl */ `precision highp float; in vec2 vU; out vec4 o; ${FORGE_LIB}
float blob(vec2 p,float s,float r,float w){ float a=atan(p.y,p.x); float n=0.; for(int i=1;i<5;i++) n+=sin(a*float(i*2+1)+s*float(i)*3.7)*(.5/float(i)); return smoothstep(.012,-.012,length(p)-r*(1.+w*n)); }
float drops(vec2 p,float s,float r0,float r1,float sz){ float m=0.; for(int i=0;i<26;i++){ vec2 h=h22(vec2(float(i)*1.7+s*9.1,s*3.3)); float a=h.x*6.2832,d=mix(r0,r1,h.y*h.y); vec2 q=p-vec2(cos(a),sin(a))*d; vec2 e=vec2(cos(a),sin(a)); float al=dot(q,e),ac=dot(q,vec2(-e.y,e.x)); float z=sz*(.35+1.1*h21(h*7.))*(1.-.5*h.y); m=max(m,smoothstep(1.,.75,length(vec2(al/(z*(1.+2.2*h.y)),ac/z)))); } return m; }
float box2(vec2 p,vec2 b,float r){ vec2 q=abs(p)-b+r; return length(max(q,0.))+min(max(q.x,q.y),0.)-r; }
void main(){ vec2 g=vU*8.; vec2 c=floor(g); int id=int(c.x+c.y*8.); vec2 p=(fract(g)-.5)*2.; vec2 f=fract(g); float s=float(id)*1.37+1.; float m=0.,t=.7; float n=fbm(f*6.+s,64.),n2=fbm(f*18.+s*2.,256.); float ed=smoothstep(1.,.93,max(abs(p.x),abs(p.y)));
 if(id<8){ m=blob(p,s,.34,.32); m=max(m,drops(p,s,.3,.9,.075)); m=max(m,blob(p-vec2(.2*sin(s),.2*cos(s)),s*2.,.22,.5)); t=.5+.5*n; }
 else if(id<16){ vec2 q=p; q.y+=.85; float w=(.05+.3*(q.y*.5))*(.5+n); for(int i=0;i<30;i++){ vec2 h=h22(vec2(float(i)*2.3,s)); float a=(h.x-.5)*.75; float d=h.y*1.75; vec2 z=q-vec2(sin(a),cos(a))*d; vec2 e=vec2(sin(a),cos(a)); float al=dot(z,e),ac=dot(z,vec2(e.y,-e.x)); float r=.045*(.4+h21(h*3.3))*(1.2-.4*h.y); m=max(m,smoothstep(1.,.7,length(vec2(al/(r*(1.5+4.*h.y)),ac/r)))); } t=.6; }
 else if(id<24){ for(int i=0;i<7;i++){ vec2 h=h22(vec2(float(i)*3.1,s)); float x=(float(i)-3.)*.2+(h.x-.5)*.12; float len=.35+1.35*h.y; float y=.8-p.y; float w=.03+.018*sin(p.y*9.+h.x*9.); float k=step(0.,y)*smoothstep(len,len-.02,y); m=max(m,smoothstep(w,w*.6,abs(p.x-x-.015*sin(p.y*5.+h.x*20.)))*k); m=max(m,smoothstep(.05,.035,length((p-vec2(x-.015*sin((.8-len)*5.+h.x*20.),.8-len))*vec2(1.,.75)))); } m=max(m,blob((p-vec2(0.,.72))*vec2(.62,1.7),s,.4,.2)); t=.8; }
 else if(id<32){ for(int i=0;i<60;i++){ vec2 h=h22(vec2(float(i)*1.13,s*2.)); vec2 q=p-(h-.5)*1.8*vec2(1.,1.)*(.3+.7*h21(h*5.)); float r=.012+.028*pow(h21(h*9.),3.); m=max(m,smoothstep(r,r*.6,length(q))); } t=.4; }
 else if(id==32||id==33||id==35){ float k=id==35?.7:1.; float a=smoothstep(.02,-.02,box2(p-vec2(0.,.28),vec2(.27*k,.42),.26*k)),b=smoothstep(.02,-.02,box2(p-vec2(0.,-.55),vec2(id==35?.09:.2,id==35?.09:.2),id==35?.08:.16)); m=max(a,b); float tr=id==33?step(.35,fract(p.y*6.)):id==32?step(.3,fract(p.y*9.+sin(p.x*14.)*.2)):1.; m*=mix(.3,1.,tr)*smoothstep(.25,.6,n+.25); t=.4; }
 else if(id==34){ m=smoothstep(.02,-.02,box2(p-vec2(0.,.2),vec2(.24,.28),.2)); m=max(m,smoothstep(.02,-.02,box2(p-vec2(.05,-.1),vec2(.13,.35),.12))); m=max(m,smoothstep(.02,-.02,box2(p-vec2(0.,-.5),vec2(.19,.2),.18))); for(int i=0;i<5;i++) m=max(m,smoothstep(.02,-.02,length(p-vec2(-.2+float(i)*.1,.6-float(i)*.035))-(i==0?.075:.05))); m*=smoothstep(.3,.6,n+.25); }
 else if(id==36){ m=smoothstep(.03,-.02,length((p-vec2(0.,-.15))*vec2(1.,1.2))-.26); for(int i=0;i<4;i++) m=max(m,smoothstep(.03,-.02,length((p-vec2((float(i)-1.5)*.24,.32-abs(float(i)-1.5)*.1))*vec2(1.2,.85))-.11)); }
 else if(id==37){ float k=fbm(vec2(p.x*9.,p.y*.7)+s,64.); m=smoothstep(.36,.66,k+.25*(1.-abs(p.x)))*smoothstep(.85,.6,abs(p.x)); t=.35; }
 else if(id==38){ m=smoothstep(.02,-.02,box2(p-vec2(0.,-.3),vec2(.27,.27),.16)); for(int i=0;i<4;i++){ float a=(float(i)-1.5)*.17; vec2 q=p-vec2((float(i)-1.5)*.15,0.); q=mat2(cos(a),sin(a),-sin(a),cos(a))*q; m=max(m,smoothstep(.02,-.02,box2(q-vec2(0.,.3),vec2(.062,.34-abs(float(i)-1.4)*.05),.06))); } vec2 q=p-vec2(-.33,-.2); q=mat2(cos(.8),-sin(.8),sin(.8),cos(.8))*q; m=max(m,smoothstep(.02,-.02,box2(q-vec2(0.,.18),vec2(.065,.24),.06))); m*=smoothstep(.2,.55,n+.2); t=.45; }
 else if(id==39){ float d=length(p); m=smoothstep(.75,.2,d+.4*(n-.5))*.6; m=max(m,smoothstep(.24,.2,d)); t=smoothstep(.3,.2,d); }
 else if(id<42){ m=smoothstep(.95,.25,length(p)+.9*(n-.5))*(.45+.55*n2); t=.3; }
 else if(id<44){ float x=fbm(vec2(p.x*5.+s,p.y*.6),64.); m=smoothstep(.42,.75,x)*smoothstep(-1.,.2,p.y)*smoothstep(1.,.7,abs(p.x)); t=.3; }
 else if(id<46){ float r=ridge(f*2.6+s,64.); m=smoothstep(.965,.99,r)*smoothstep(1.,.5,length(p)); t=1.; }
 else if(id==46){ m=smoothstep(.8,.5,length(p*vec2(1.,1.2))+.7*(n-.5)); t=.8; }
 else if(id==47){ m=smoothstep(.85,.72,length(p)+.7*(n-.5)); t=1.; }
 else if(id<50){ m=smoothstep(1.,.1,length(p)+.6*(n-.5)); m*=m; t=.5; if(id==49){ float a=atan(p.y,p.x); m=max(m*.7,smoothstep(.95,.2,length(p)+.35*vn(vec2(a*6.,3.),64.))*smoothstep(.1,.6,length(p)+.3)); } }
 else if(id<53){ float w=.075; float d=9.; vec2 a=vec2(-.75,-.35+.2*sin(s)); for(int i=1;i<9;i++){ vec2 b=vec2(-.75+float(i)*.19,sin(float(i)*2.4+s*4.)*.5); vec2 pa=p-a,ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); d=min(d,length(pa-ba*h)); a=b; } m=smoothstep(w,w*.65,d)*(.75+.25*n2); m=max(m,smoothstep(.012,.008,abs(p.x-.2*sin(s*5.)))*step(p.y,0.)*step(-.8,p.y)); t=.9; }
 else if(id==53){ m=smoothstep(.3,.8,fbm(vec2(p.x*14.,p.y*1.2)+s,64.))*smoothstep(1.,.4,abs(p.y)); t=.3; }
 else if(id<56){ float d=length(p)+.28*(fbm3(f*4.+s,64.)-.5); m=smoothstep(.82,.8,d); t=smoothstep(.84,.55,d); }
 else if(id==56){ m=smoothstep(.55,.5,length(p)+.5*(n-.5)); t=.6; }
 else if(id==57){ float a=atan(p.y,p.x),d=length(p); float r=abs(fract(a*2.2+.3*sin(d*9.))-.5); m=smoothstep(.05,.0,r*d)*smoothstep(1.,.3,d); m=max(m,smoothstep(.03,.0,abs(fract(d*4.+.12*sin(a*7.))-.5)*.3)*smoothstep(.9,.2,d)*.8); m=max(m,smoothstep(.12,.07,d)); t=1.; }
 else if(id==58){ m=smoothstep(.5,.7,n2)*smoothstep(1.,.5,length(p)); t=.4; }
 else if(id==59){ m=smoothstep(.8,.6,length(p)+.8*(n-.5)); t=.4+.6*n2; }
 else if(id==60){ float d=length(p); m=smoothstep(.06,.02,abs(d-.8)); t=1.; }
 else if(id==61){ m=step(abs(p.x),.16)*step(abs(p.y+.2),.6); m=max(m,step(abs(p.x),(.9-p.y)*.75)*step(.3,p.y)); t=1.; }
 else if(id==62){ m=step(abs(p.y),.9); t=step(.5,fract(p.x*1.+p.y*.5)); }
 else { float d=9.; vec2 q=p; d=min(d,abs(length(q-vec2(0.,.62))-.2)); d=min(d,abs(box2(q-vec2(0.,.05),vec2(.26,.36),.1))); d=min(d,abs(box2(q-vec2(-.42,.2),vec2(.2,.07),.06))); d=min(d,abs(box2(q-vec2(.36,.3),vec2(.16,.07),.06))); d=min(d,abs(box2(q-vec2(-.15,-.6),vec2(.09,.3),.07))); d=min(d,abs(box2(q-vec2(.22,-.55),vec2(.09,.3),.07))); m=smoothstep(.03,.012,d)*(.5+.6*n2); t=1.; }
 o=vec4(clamp(m*ed,0.,1.),clamp(t,0.,1.),n,1.); }`;
export function forgeDecals(r: THREE.WebGLRenderer, size = 2048): THREE.WebGLRenderTarget {
  const t = new THREE.WebGLRenderTarget(size, size, { format: THREE.RGBAFormat, type: THREE.UnsignedByteType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, anisotropy: 4 }); const s = new THREE.Scene(), c = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, depthTest: false, vertexShader: 'out vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: ATLAS_FS }); const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; s.add(q); const o = r.getRenderTarget(); r.setRenderTarget(t); r.render(s, c); r.setRenderTarget(o); m.dispose(); q.geometry.dispose(); return t;
}
const VS = /* glsl */ `in vec4 iP; in vec4 iQ; in vec4 iS; in vec4 iC; out vec3 vP; out vec3 vN; out vec2 vU; out vec2 vL; flat out vec4 vC; flat out vec2 vA; uniform vec4 uClip; uniform float uTime; out float vClip; out float vT;
vec3 rot(vec4 q,vec3 v){ return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v); }
void main(){ float age=uTime-iC.a; float g=iS.w>0.?mix(.18,1.,1.-exp(-age/iS.w)):1.; vec3 l=vec3(position.x*iS.x*g,position.y*iS.y*g,0.); vec3 P=iP.xyz+rot(iQ,l); vN=rot(iQ,vec3(0.,0.,1.)); P+=vN*.004; vP=P; float c=iS.z; vec2 cell=vec2(mod(c,8.),floor(c/8.)); vL=uv; vU=(cell+mix(vec2(.012),vec2(.988),uv))/8.; vC=vec4(iC.rgb,1.); vA=vec2(iP.w,c); vT=age; vClip=dot(vec4(P,1.),uClip); gl_Position=projectionMatrix*viewMatrix*vec4(P,1.); }`;
const FS = /* glsl */ `in vec3 vP; in vec3 vN; in vec2 vU; in vec2 vL; flat in vec4 vC; flat in vec2 vA; in float vClip; in float vT; out vec4 oC; uniform sampler2D uAt;
void main(){ if(vClip<0.) discard; vec4 t=texture(uAt,vU); float kind=vA.x; float a=t.r; int c=int(vA.y+.5); if(c>=16&&c<24&&kind<1.5&&kind>.5) a*=smoothstep(vL.y+.02,vL.y-.02,1.-min(1.,.12+vT*.35)+0.*vL.x)<.5?1.:0.; if(a<.03) discard; vec3 n=normalize(vN); vec3 col=vC.rgb; float rough=.9; vec3 N=n; float al=a;
 if(kind<1.5){ float dry=smoothstep(20.,150.,vT); vec2 e=vec2(dFdx(t.g*a),dFdy(t.g*a)); vec3 px=dFdx(vP),py=dFdy(vP); N=normalize(n-(normalize(px)*e.x+normalize(py)*e.y)*1.2*(1.-dry)); col=mix(col*1.35,col*.5,t.g*.8+.2*a); col=mix(col,col*vec3(.45,.4,.4),dry); rough=mix(.09,.75,dry); al=smoothstep(.05,.4,a)*mix(.86,.97,t.g); }
 else if(kind<2.5){ rough=.95; al=a*.85; } else if(kind<3.5){ rough=.06; al=a*.8; } else { rough=.6; al=a; if(c==62) col=mix(vec3(.02),col,t.g); }
 if(c==39) col*=mix(1.6,.15,t.g);
 Surf s; s.P=vP; s.Ng=n; s.N=N; s.alb=col; s.em=vec3(0.); s.rough=rough; s.metal=0.; s.ao=1.; s.sss=0.; vec3 A; vec3 o=lit(s,A); oC=vec4(fogged(o,vP,A),al); }`;
/** druh: 1 krev, 2 špína/trhlina, 3 kapalina, 4 barva */
export interface Decal { x: number; y: number; z: number; nx: number; ny: number; nz: number; rot: number; w: number; h: number; cell: number; c: number; kind: 1 | 2 | 3 | 4; /** časová konstanta růstu */ grow?: number }
const q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), zAx = new THREE.Vector3(0, 0, 1), nv = new THREE.Vector3(), mm = new THREE.Matrix4(), xa = new THREE.Vector3(), ya = new THREE.Vector3(), upv = new THREE.Vector3(0, 1, 0), col = new THREE.Color();
export class DecalPool {
  readonly mesh: THREE.Mesh; private p: THREE.InstancedBufferAttribute; private q: THREE.InstancedBufferAttribute; private s: THREE.InstancedBufferAttribute; private c: THREE.InstancedBufferAttribute; private g: THREE.InstancedBufferGeometry; private i = 0; count = 0;
  constructor(atlas: THREE.Texture, private max: number, order = 1) {
    const g = (this.g = new THREE.InstancedBufferGeometry()); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); const a = (n: string) => { const b = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, b); return b; }; this.p = a('iP'); this.q = a('iQ'); this.s = a('iS'); this.c = a('iC'); g.instanceCount = 0;
    const m = custom({ vs: VS, fs: FS, uniforms: { uAt: { value: atlas } }, transparent: true }); m.polygonOffset = true; m.polygonOffsetFactor = -2 - order; m.polygonOffsetUnits = -4 * order; this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = order;
  }
  add(d: Decal, t: number): void {
    const i = this.i; this.i = (this.i + 1) % this.max; this.count = Math.min(this.max, this.count + 1); this.g.instanceCount = this.count; nv.set(d.nx, d.ny, d.nz).normalize(); if (nv.y > 0.7) { q1.setFromUnitVectors(zAx, nv); } else { ya.copy(upv).addScaledVector(nv, -nv.y).normalize(); xa.crossVectors(ya, nv); mm.makeBasis(xa, ya, nv); q1.setFromRotationMatrix(mm); } q2.setFromAxisAngle(zAx, d.rot); q1.multiply(q2); col.set(d.c);
    this.p.setXYZW(i, d.x, d.y, d.z, d.kind); this.q.setXYZW(i, q1.x, q1.y, q1.z, q1.w); this.s.setXYZW(i, d.w, d.h, d.cell, d.grow ?? 0); this.c.setXYZW(i, col.r, col.g, col.b, t); for (const a of [this.p, this.q, this.s, this.c]) { a.addUpdateRange(i * 4, 4); a.needsUpdate = true; }
  }
  flush(): void { for (const a of [this.p, this.q, this.s, this.c]) a.clearUpdateRanges(); }
  clear(): void { this.i = this.count = 0; this.g.instanceCount = 0; }
  dispose(): void { this.g.dispose(); (this.mesh.material as THREE.Material).dispose(); }
}
