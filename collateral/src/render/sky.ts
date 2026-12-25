import * as THREE from 'three';
import { lin } from '../geo/lightvol';
import type { Mood } from '../sim/leveldata';
import { custom } from './uber';

const SKY_FS = /* glsl */ `in vec3 vD; out vec4 o; uniform vec3 uZ,uH,uG,uSd,uSc; uniform float uSk,uStar,uCl;
float h1(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float vno(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 p){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*vno(p); p=p*2.03+7.; a*=.5; } return s; }
void main(){ vec3 d=normalize(vD); float y=d.y; float t=pow(clamp(y,0.,1.),.55); vec3 c=mix(uH,uZ,t); c+=uG*exp(-max(0.,y)*7.)*.9;
 if(y>.01){ vec2 q=d.xz/(y+.12)*1.1+vec2(uTime*.004,0.); float n=fb(q),n2=fb(q*2.3+3.); float k=smoothstep(.62-uCl*.4,.95-uCl*.25,n*.75+n2*.35)*smoothstep(0.,.25,y); c=mix(c,mix(uH*.75+uG*.35,uZ*.5+uH*.5,n2)*(.7+.8*n),k*min(1.,uCl+.15)); if(uStar>0.){ vec3 g=floor(d*170.); float s=h1(g.xy+g.z*17.); c+=vec3(.8,.85,1.)*step(.9965,s)*uStar*(1.-k)*smoothstep(.05,.4,y)*(.4+.6*h1(g.yz)); } }
 float sd=max(0.,dot(d,uSd)); c+=uSc*(pow(sd,900.)*18.+pow(sd,24.)*.25+pow(sd,5.)*.12);
 if(uSk>0.){ float a=atan(d.x,d.z)*12.; for(int k=0;k<2;k++){ float z=float(k); float ax=a*(1.+z*.6)+z*5.; float cx=floor(ax); float r=h1(vec2(cx,z)); float hh=(.05+.22*r*r*(.5+.5*sin(cx*.7)))*uSk*(1.-z*.35); if(h1(vec2(cx,9.))>.9) hh*=1.35; float f=fract(ax); if(y<hh&&y>-.05&&f>.03&&f<.97){ vec3 b=mix(uH*.55,uZ*.35,.4)*(.5+.3*z)+uG*.12; vec2 w=vec2(f*(5.+floor(r*4.)),y*230.); vec2 wi=floor(w),wf=fract(w); float on=step(.76,h1(wi+cx*3.7)); float win=step(.2,wf.x)*step(wf.x,.8)*step(.25,wf.y)*step(wf.y,.75); vec3 wc=mix(vec3(1.,.66,.32),vec3(.55,.9,1.),step(.72,h1(wi.yx+cx))); c=b+wc*on*win*.55*step(uSc.r+uSc.g,.35); if(z>.5) c=mix(c,uH,.35); break; } } }
 if(y<0.) c=mix(c,uFogC,smoothstep(0.,-.08,y)); o=vec4(c,1.); }`;
export class Sky {
  readonly mesh: THREE.Mesh; private m: THREE.ShaderMaterial; readonly rain: THREE.Mesh | null = null; private rm: THREE.ShaderMaterial | null = null;
  constructor(mood: Mood) {
    const c = (h: number) => new THREE.Vector3(...lin(h)); const s = mood.sun; this.m = custom({ vs: 'out vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }', fs: SKY_FS, side: THREE.BackSide, depthWrite: false, uniforms: { uZ: { value: c(mood.sky[0]) }, uH: { value: c(mood.sky[1]) }, uG: { value: c(mood.sky[2]) }, uSd: { value: s ? new THREE.Vector3(...s.d).normalize() : new THREE.Vector3(0, -1, 0) }, uSc: { value: s ? c(s.c).multiplyScalar(s.i) : new THREE.Vector3() }, uSk: { value: mood.skyline ?? 0 }, uStar: { value: mood.stars ?? 0 }, uCl: { value: Math.min(1, 0.25 + (mood.rain ?? 0) + (mood.snow ?? 0) * 0.7 + (mood.ash ?? 0) * 0.5) } } });
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), this.m); this.mesh.frustumCulled = false; this.mesh.renderOrder = -10; const kind = mood.rain ? 0 : mood.snow ? 1 : mood.ash ? 2 : -1; const k = mood.rain ?? mood.snow ?? mood.ash ?? 0;
    if (kind >= 0 && k > 0) {
      const n = Math.round((kind === 0 ? 4200 : 3200) * Math.min(1.4, k)); const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const a = new Float32Array(n * 4); let q = 77; const r = () => { q = (q * 16807) % 2147483647; return q / 2147483647; }; for (let i = 0; i < n * 4; i++) a[i] = r(); g.setAttribute('s', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
      this.rm = custom({ vs: /* glsl */ `in vec4 s; out float vA; out vec2 vU; out vec3 vP; uniform vec3 uCam; uniform float uTime; uniform sampler2D uRoof; uniform vec4 uRoofK; uniform float uWind,uKind;
void main(){ vec3 B=vec3(26.,13.,26.); float sp=uKind<.5?15.+4.*s.w:uKind<1.5?1.1+.7*s.w:.5+.5*s.w; vec3 v=vec3(uWind*(uKind<.5?2.2:1.6),-sp,uWind*.7); vec3 p=s.xyz*B+v*uTime; if(uKind>.5) p.xz+=vec2(sin(uTime*.9+s.w*40.),cos(uTime*.7+s.x*30.))*.45; p=mod(p-uCam+B*.5,B)-B*.5+uCam+vec3(0.,1.,0.); float ry=texture(uRoof,(p.xz-uRoofK.xy)*uRoofK.zw).x; float vis=step(ry,p.y)*step(-.05,p.y); vec3 f=normalize(uCam-p); vec3 up=uKind<.5?normalize(-v):vec3(0.,1.,0.); vec3 rt=normalize(cross(up,f)); if(uKind>.5) up=cross(f,rt); float w=uKind<.5?.007:uKind<1.5?.022+.022*s.w:.014+.02*s.w; float l=uKind<.5?.42+.3*s.w:w; float dc=length(uCam-p); w*=max(1.,dc*.12); vec3 P=p+rt*position.x*w*vis+up*(position.y-.5)*l*vis; vP=P; vU=position.xy; vA=vis*smoothstep(.4,1.5,dc)*smoothstep(13.,8.,dc); gl_Position=projectionMatrix*viewMatrix*vec4(P,1.); }`, fs: /* glsl */ `in float vA; in vec2 vU; in vec3 vP; out vec4 o; uniform float uKind; void main(){ if(vA<.01) discard; vec3 A,D; vec3 E=volume(vP,vec3(0.),vec3(0.,1.,0.),A,D); float a=vA; vec3 c; if(uKind<.5){ a*=.3*(1.-abs(vU.x)*2.); c=(A+uFogC*2.)*vec3(.8,.9,1.)*.9+uSunC*.1; } else { float d=length(vec2(vU.x,vU.y-.5))*2.; a*=smoothstep(1.,.3,d)*(uKind<1.5?.85:.75); c=uKind<1.5?(A*.9+uSunC*.6+uFogC)*vec3(.95,.97,1.):A*.12+vec3(.01); } o=vec4(c,a); }`, transparent: true, side: THREE.DoubleSide, uniforms: { uWind: { value: mood.wind ?? 0.4 }, uKind: { value: kind } } });
      const mm = new THREE.Mesh(g, this.rm); mm.frustumCulled = false; mm.renderOrder = 9; (this as { rain: THREE.Mesh | null }).rain = mm;
    }
  }
  dispose(): void { this.mesh.geometry.dispose(); this.m.dispose(); this.rain?.geometry.dispose(); this.rm?.dispose(); }
}
