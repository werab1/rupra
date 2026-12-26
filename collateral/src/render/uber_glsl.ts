import { LAYER_BUMP, LAYER_C2 } from './forge_glsl';
import { LAYERS, LAYER_SIZE } from '../geo/styles';

const f = (v: number): string => { const s = String(+v.toFixed(4)); return s.includes('.') || s.includes('e') ? s : s + '.'; };
const N = LAYERS.length;
/** Tabulky vlastností vrstev pro shader. */
export const TABLES = /* glsl */ `
const vec3 LC2[${N}]=vec3[${N}](${LAYER_C2.map((c) => `vec3(${c.map(f).join(',')})`).join(',')});
const float LSZ[${N}]=float[${N}](${LAYERS.map((l) => f(LAYER_SIZE[l])).join(',')});
const float LBP[${N}]=float[${N}](${LAYER_BUMP.map((b) => f(b > 0 ? 1 : 0)).join(',')});
`;
/** Uniformy a funkce osvětlení společné všem materiálům. */
export const LIGHT_LIB = /* glsl */ `
uniform float uTime,uFogD,uFogH,uVCell,uWet,uSnow,uShK,uEnvMip,uEnvK,uReflK,uReflY,uSunVol,uExpo;
uniform vec3 uCam,uFogC,uVMin,uVInv,uSunD,uSunC; uniform vec4 uRoofK,uClip; uniform vec2 uRes;
uniform mediump sampler2DArray uDet; uniform highp sampler3D uVR,uVG,uVB; uniform highp sampler2D uRoof; uniform highp sampler2DShadow uShadow; uniform mat4 uShM,uReflM; uniform samplerCube uEnv; uniform sampler2D uRefl;
uniform vec4 uDLp[NDL],uDLc[NDL],uDLd[NDL]; uniform int uDLn;
float lum(vec3 c){ return dot(c,vec3(.3,.59,.11)); }
float roofY(vec2 p){ return texture(uRoof,(p-uRoofK.xy)*uRoofK.zw).x; }
float exposed(vec3 P){ return smoothstep(-.35,.05,P.y-roofY(P.xz)); }
float sh1(vec4 s,vec3 n){ float l=length(s.yzw); float q=min(1.,l/max(1e-4,s.x)); float d=dot(n,s.yzw)/max(1e-4,l); float w=max(0.,(d+.22)/1.22); return s.x*mix(.3,w*w*.75+w*.35,q); }
vec3 volume(vec3 P,vec3 Ng,vec3 n,out vec3 A,out vec3 D){ vec3 q=(P+Ng*uVCell*.55-uVMin)*uVInv; vec4 r=texture(uVR,q),g=texture(uVG,q),b=texture(uVB,q); A=vec3(r.x,g.x,b.x); D=r.yzw*.3+g.yzw*.59+b.yzw*.11; return vec3(sh1(r,n),sh1(g,n),sh1(b,n)); }
float shadowAt(vec3 P,vec3 Ng){ vec4 c=uShM*vec4(P+Ng*.035,1.); vec3 q=c.xyz*.5+.5; if(q.x<.0||q.y<.0||q.x>1.||q.y>1.||q.z>1.) return 1.; float s=0.; float k=1./float(textureSize(uShadow,0).x);
#if QUAL>0
 for(int i=0;i<4;i++){ vec2 o=vec2(float(i&1)-.5,float(i>>1)-.5)*1.7*k; s+=texture(uShadow,vec3(q.xy+o,q.z-.0009)); } s*=.25;
#else
 s=texture(uShadow,vec3(q.xy,q.z-.0011));
#endif
 vec2 e=smoothstep(vec2(.5),vec2(.42),abs(q.xy-.5)); return mix(1.,s,e.x*e.y); }
float ggx(float nh,float nl,float nv,float r){ float a=r*r; a*=a; float d=nh*nh*(a-1.)+1.; float k=(r+1.)*(r+1.)*.125; float v=.25/((nl*(1.-k)+k)*(nv*(1.-k)+k)); return a/(3.1416*d*d)*v; }
vec3 fres(vec3 f0,float c){ return f0+(1.-f0)*pow(1.-c,5.); }
struct Surf{ vec3 P,Ng,N,alb,em; float rough,metal,ao,sss; };
vec3 lit(Surf s,out vec3 fogA){
  vec3 V=normalize(uCam-s.P); vec3 A,D; vec3 E=volume(s.P,s.Ng,s.N,A,D); fogA=A; float dl=length(D); vec3 Ld=D/max(1e-4,dl); float q=min(1.,dl/max(1e-4,lum(A)));
  float sh=shadowAt(s.P,s.Ng); float nv=max(.05,dot(s.N,V)); vec3 f0=mix(vec3(.04),s.alb,s.metal); vec3 dif=s.alb*(1.-s.metal);
  float al=max(0.,dot(Ld,uSunD)); float ks=mix(1.,sh,uShK*al*al*q); E*=ks;
  vec3 H=normalize(Ld+V); vec3 sp=A*q*ks*ggx(max(0.,dot(s.N,H)),max(.02,dot(s.N,Ld)),nv,max(.16,s.rough))*fres(f0,max(0.,dot(H,V)))*max(0.,dot(s.N,Ld));
  float sn=dot(s.N,uSunD); if(uSunVol>0.){ float w=max(0.,mix(sn,(sn+.4)/1.4,s.sss)); vec3 c=uSunC*sh; E+=c*w; vec3 h=normalize(uSunD+V); sp+=c*max(0.,sn)*ggx(max(0.,dot(s.N,h)),max(.02,sn),nv,max(.12,s.rough))*fres(f0,max(0.,dot(h,V))); }
  for(int i=0;i<NDL;i++){ if(i>=uDLn) break; vec3 L=uDLp[i].xyz-s.P; float d=length(L); float r=uDLp[i].w; if(d>r) continue; L/=d; float a=1.-pow(d/r,4.); a*=a/(d*d+1.); float cs=uDLd[i].w; if(cs>-1.) a*=smoothstep(cs,mix(cs,1.,.5),dot(-L,uDLd[i].xyz)); float nl=dot(s.N,L); vec3 c=uDLc[i].rgb*a; E+=c*max(0.,mix(nl,(nl+.3)/1.3,s.sss)); if(nl>0.&&uDLc[i].w>0.){ vec3 h=normalize(L+V); sp+=c*nl*ggx(max(0.,dot(s.N,h)),nl,nv,max(.14,s.rough))*fres(f0,max(0.,dot(h,V))); } }
  vec3 R=reflect(-V,s.N); vec3 F=fres(f0,nv)*(1.-s.rough*.55); vec3 en=textureLod(uEnv,R,s.rough*uEnvMip).rgb*uEnvK; vec3 env=en*mix(.35,1.,smoothstep(0.,.25,lum(A)));
#ifdef PLANAR
  if(uReflK>0.&&abs(s.P.y-uReflY)<.09&&s.Ng.y>.8){ vec4 rq=uReflM*vec4(s.P,1.); vec2 uv=rq.xy/rq.w*.5+.5; vec3 pr=textureLod(uRefl,uv+s.N.xz*vec2(.06,.12)*(1.-.3*s.rough),s.rough*6.).rgb; env=mix(env,pr,uReflK*smoothstep(.75,.35,s.rough)); }
#endif
  float ao=s.ao; float so=clamp(pow(nv+ao,2.)-1.+ao,0.,1.); return dif*E*mix(ao,1.,.15)+(sp*s.ao+env*F*so)+s.em; }
vec3 fogged(vec3 c,vec3 P,vec3 A){ vec3 d=P-uCam; float l=length(d); float h=exp(-max(0.,P.y)*uFogH); float f=1.-exp(-l*uFogD*mix(.35,1.,h)); vec3 fc=uFogC+A*.05; return mix(c,fc,f); }
vec3 bump(vec3 n,vec3 P,vec2 uv,vec2 nxy,float k){ vec3 p1=dFdx(P),p2=dFdy(P); vec2 u1=dFdx(uv),u2=dFdy(uv); vec3 a=cross(p2,n),b=cross(n,p1); vec3 T=a*u1.x+b*u2.x,B=a*u1.y+b*u2.y; float i=inversesqrt(max(dot(T,T),dot(B,B))+1e-12); return normalize(n-(T*nxy.x+B*nxy.y)*i*k); }
`;
/** Základní vrcholový shader: statika, instance i kostní postavy. */
export const VERT = /* glsl */ `
in vec4 color; in vec4 mat;
out vec3 vP; out vec3 vN; out vec4 vC; flat out vec4 vM;
#ifdef SKIN
in vec4 ski; in vec4 skw; in vec2 limb; in float slot; uniform highp sampler2D uPose; out vec3 vB; out vec3 vBN; flat out int vSlot; out float vLT; flat out int vLI; flat out vec4 vX0;
mat4 bone(int s,int b){ ivec2 p=ivec2(b*3,s); vec4 a=texelFetch(uPose,p,0),c=texelFetch(uPose,p+ivec2(1,0),0),d=texelFetch(uPose,p+ivec2(2,0),0); return mat4(a.x,c.x,d.x,0.,a.y,c.y,d.y,0.,a.z,c.z,d.z,0.,a.w,c.w,d.w,1.); }
#else
out vec2 vU;
#endif
#ifdef ICOL
in vec4 icol; out vec4 vIC;
#endif
uniform vec4 uClip; out float vClip;
#ifdef DEPTH
uniform mat4 uShV;
#endif
void main(){
#ifdef SKIN
  int s=int(slot+.5); vec4 w=skw/255.; ivec4 b=ivec4(ski+.5); mat4 M=bone(s,b.x)*w.x; if(w.y>0.) M+=bone(s,b.y)*w.y; if(w.z>0.) M+=bone(s,b.z)*w.z; if(w.w>0.) M+=bone(s,b.w)*w.w;
  vec4 P=M*vec4(position,1.); P/=P.w; vec3 n=mat3(M)*normal; vB=position; vBN=normal; vSlot=s; vLI=int(limb.x+.5); vLT=limb.y/255.; vX0=texelFetch(uPose,ivec2(96,s),0);
#else
  mat4 M=modelMatrix;
#ifdef USE_INSTANCING
  M=M*instanceMatrix;
#endif
  vec4 P=M*vec4(position,1.); vec3 n=mat3(M)*normal; vU=uv;
#endif
#ifdef ICOL
  vIC=icol;
#endif
  vP=P.xyz; vN=n; vC=color; vC.rgb*=vC.rgb*(vC.rgb*.305306+.682171)+.012523; vM=mat; vClip=dot(vec4(P.xyz,1.),uClip); gl_Position=projectionMatrix*viewMatrix*vec4(P.xyz,1.);
}`;
/** Zranění, špína a řezy postav. Čte řádek postavy z textury póz. */
const CHAR = /* glsl */ `
vec4 sl(int i){ return texelFetch(uPose,ivec2(96+i,vSlot),0); }
float n3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); vec4 h=vec4(0.,157.,113.,270.)+dot(i,vec3(1.,157.,113.)); vec4 a=fract(sin(h)*43758.5453),b=fract(sin(h+1.)*43758.5453); vec4 m=mix(a,b,f.x); return mix(mix(m.x,m.y,f.y),mix(m.z,m.w,f.y),f.z); }
`;
export const FRAG = /* glsl */ `
in vec3 vP; in vec3 vN; in vec4 vC; flat in vec4 vM; in float vClip; out vec4 oC;
#ifdef SKIN
in vec3 vB; in vec3 vBN; flat in int vSlot; in float vLT; flat in int vLI; flat in vec4 vX0; uniform highp sampler2D uPose;
${CHAR}
#else
in vec2 vU;
#endif
#ifdef ICOL
in vec4 vIC;
#endif
void main(){
  if(vClip<0.) discard;
  int L=int(vM.x+.5); float rough=vM.y/255.,metal=vM.z/255.,em=vM.w/255.*8.; vec3 base=vC.rgb; float ao=vC.a; vec3 Ng=normalize(vN); bool back=!gl_FrontFacing; float sss=0.;
#ifdef ICOL
  base*=vIC.rgb; if(vIC.a<.995&&n21(gl_FragCoord.xy)>vIC.a) discard;
#endif
#ifdef SKIN
  if(back) Ng=-Ng; vec4 cu=sl(1),lc=sl(2),mi=sl(3); float cn=n3(vB*70.)*.016-.008; float cutD=1e3; if(dot(vB,cu.xyz)>cu.w+cn) discard; cutD=min(cutD,cu.w+cn-dot(vB,cu.xyz)); if(vLI>0){ float t=vLI==5?mi.x:lc[vLI-1]; if(vLT>t+cn*2.) discard; if(t<.99) cutD=min(cutD,(t+cn*2.-vLT)*.55); } int keep=int(mi.y); if(keep>=0&&vLI!=keep) discard; if(mi.z<1.&&n3(vB*90.)>mi.z) discard;
  float sz=LSZ[L]; vec3 bp=vB/sz; vec3 dx=dFdx(bp),dy=dFdy(bp); vec3 an=abs(vBN); vec2 uv; vec2 gx,gy; if(an.z>=an.x&&an.z>=an.y*.8){ uv=bp.xy; gx=dx.xy; gy=dy.xy; } else if(an.x>an.y*.8){ uv=bp.zy; gx=dx.zy; gy=dy.zy; } else { uv=bp.xz; gx=dx.xz; gy=dy.xz; }
  vec4 t=textureGrad(uDet,vec3(uv,float(L)),gx,gy); vec2 bu=uv; if(L==25) sss=.6; vec2 fnx=vec2(0.); if(L==11||L==12||L==13||L==14||L==36){ float q=sz/.75; vec4 fo=textureGrad(uDet,vec3(uv*q+vec2(float(vSlot)*.37,0.),40.),gx*q,gy*q); float fk=L==14?.3:L==13?.6:.6; fnx=(fo.rg-.5)*2.*fk/q; ao*=mix(1.,clamp(.55+(fo.b-.36)*3.4,.5,1.12),fk); }
#else
  vec2 uv=vU; vec4 t=texture(uDet,vec3(uv,float(L))); vec2 bu=uv; if(back) Ng=-Ng;
#endif
  float mk=smoothstep(.13,.27,t.b); vec3 alb=mix(LC2[L]*(.6+3.*t.b),base*(.3+1.4*t.b),mk); if(L==17||L==16) metal*=mk; rough=clamp(rough+(t.a-.5)*.9,.04,1.); vec2 nx=(t.rg-.5)*2.; float bk=1.;
#ifdef SKIN
  nx+=fnx;
#endif
#ifndef SKIN
#if QUAL>0
  { vec4 m=texture(uDet,vec3(vP.xz*.037+vP.y*.021,3.)); float mv=(m.b-.5); alb*=1.+mv*.55*(1.-metal)*step(em,.01); rough=clamp(rough-mv*.25,.04,1.); }
#endif
#endif
#ifdef SKIN
  vec4 wx=vX0; float up=0.;
  { float n=n3(vB*16.)*.6+n3(vB*47.)*.4; float bl=wx.x*.6; if(bl>.001){ float big=n3(vB*5.3+3.7); float k=smoothstep(1.02-bl*.85,1.02-bl*.85+.12,n+.34*(big-.5)+.16*n3(vec3(vB.x*30.,vB.y*5.,vB.z*30.)))*mix(1.,.6,smoothstep(1.44,1.54,vB.y)); float dry=wx.w; alb=mix(alb,mix(vec3(.135,.007,.006),vec3(.055,.012,.008),dry),k*.92); rough=mix(rough,mix(.3,.8,dry),k); metal*=1.-k; em*=1.-k; } float dt=wx.y; if(dt>.001){ float k=smoothstep(1.05-dt*.8,1.25-dt*.8,n+.3*smoothstep(.7,0.,vB.y)); alb=mix(alb,vec3(.055,.045,.035),k*.8); rough=mix(rough,.95,k); } }
  int wn=int(mi.w); for(int i=0;i<wn;i++){ vec4 w=sl(6+i); float ty=floor(w.w/10.); float r=w.w-ty*10.; vec3 dv=vB-w.xyz; float d=length(dv); if(d>r*2.6+.03) continue; float nn=n3(vB*120.+float(i))*.35+n3(vB*46.)*.45; float q=d/r+nn*.7-.35;
    if(ty<1.5){ float so=smoothstep(2.4,.9,q+(vB.y>w.y?.5:-.35*smoothstep(0.,.25,w.y-vB.y))); alb=mix(alb,vec3(.13,.005,.004),so*.9); rough=mix(rough,.2,so*.8); if(q<1.){ bool cl=L!=25&&L!=28; vec3 sk=vec3(.42,.2,.14); if(q>.78&&cl){ alb=mix(alb*.4,sk,.5); } else if(q>.42){ alb=mix(vec3(.28,.018,.014),vec3(.5,.12,.07),step(.72,fract(q*7.+nn*3.))*.5); rough=.16; L=26; } else if(ty<.5||q>.16){ alb=vec3(.11,.004,.004); rough=.12; } else { alb=vec3(.62,.52,.36); rough=.4; } nx+=dv.xy/r*1.2; metal=0.; em=0.; sss=.2; } }
    else if(ty<2.5){ float so=smoothstep(1.6,.6,q); alb=mix(alb,vec3(.012,.009,.008),so*.96); rough=mix(rough,.95,so); float e=smoothstep(.95,.8,q)*smoothstep(.55,.7,q)*(.5+.5*sin(uTime*3.+vB.x*60.)); em=max(em*(1.-so),0.); alb+=vec3(1.4,.3,.04)*e*.35*mi.z; }
    else if(ty<3.5){ float so=smoothstep(1.7,.4,q); alb=mix(alb,vec3(.28,.33,.08)*(.6+nn),so*.8); rough=mix(rough,.2,so); if(q<.6){ alb=mix(vec3(.4,.06,.03),vec3(.6,.5,.3),step(q,.2)); } }
    else { float so=smoothstep(1.8,.5,q); alb=mix(alb,alb*vec3(.5,.28,.42),so*(L==25?.8:.15)); } }
  if(cutD<.03||back){ float d2=back?0.:cutD; float k=back?1.:smoothstep(.028,.004,cutD); vec3 g=mix(vec3(.22,.012,.01),vec3(.45,.09,.06),n3(vB*vec3(150.,30.,150.))); if(back) g*=.55+.45*n3(vB*60.); alb=mix(alb,g,k); rough=mix(rough,.14,k); metal*=1.-k; em*=1.-k; ao*=back?.7:1.; }
  vec4 ti=sl(4); alb=mix(alb,ti.rgb*(.35+lum(alb)),ti.a); vec4 ex=sl(5); em+=ex.x;
#endif
  vec3 N=(LBP[L]>0.)?bump(Ng,vP,bu,nx,1.):Ng;
#ifndef SKIN
  if(uWet>0.){ float ex=exposed(vP); if(ex>0.){ float up=smoothstep(.55,.95,Ng.y); float w=uWet*ex; float pn=texture(uDet,vec3(vP.xz*.045,5.)).b*1.+texture(uDet,vec3(vP.xz*.013+.3,3.)).b; float pud=up*smoothstep(1.03-.07*uWet,1.12-.07*uWet,pn)*step(.3,uWet); float dr=up<.5?.55:1.; alb*=mix(1.,.5,w*(1.-metal)*(rough>.45?1.:.35)); rough=mix(rough,rough*.42,w*dr); vec3 Nw=Ng; 
#if QUAL>0
   if(pud>.05){ vec2 rp=vP.xz*3.; vec2 g=vec2(0.); for(int k=0;k<2;k++){ vec2 c=floor(rp+float(k)*.5),fr=fract(rp+float(k)*.5)-.5; float h=fract(sin(dot(c,vec2(12.7,78.2)))*4375.5); float tt=fract(uTime*1.3+h); vec2 o=fr-(vec2(h,fract(h*17.))-.5)*.5; float d=length(o); g+=o/max(d,.001)*sin((d-tt*.5)*40.)*smoothstep(.08,.0,abs(d-tt*.5))*(1.-tt); } Nw=normalize(Ng+vec3(g.x,0.,g.y)*.22*uWet); }
#endif
   N=normalize(mix(N,Nw,max(pud,w*.45*up))); rough=mix(rough,.05,pud); alb*=1.-.35*pud; metal*=1.-pud; } }
  if(uSnow>0.){ float ex=exposed(vP); float up=smoothstep(.35,.8,N.y+.25*(t.b-.5)); float k=up*ex*uSnow*smoothstep(.25,.6,texture(uDet,vec3(vP.xz*.11,3.)).b+uSnow*.35); alb=mix(alb,vec3(.7,.76,.84),k); rough=mix(rough,.7,k); metal*=1.-k; }
#else
  if(uWet>0.&&vP.y>roofY(vP.xz)-.2){ alb*=1.-.35*uWet*(L==25?.0:1.); rough*=1.-.4*uWet; }
#endif
  if(L==25){ float fr=pow(1.-max(0.,dot(N,normalize(uCam-vP))),3.); alb*=mix(vec3(1.),vec3(1.12,.94,.9),.5); rough=mix(rough,.4,fr*.3); }
  Surf s; s.P=vP; s.Ng=Ng; s.N=N; s.alb=max(alb,vec3(.002)); s.rough=clamp(rough,.03,1.); s.metal=metal; s.ao=ao; s.sss=sss; s.em=base*em*(L==0||L==1?1.:t.b*2.);
  vec3 A; vec3 c=lit(s,A);
#ifdef SKIN
  c+=vX0.z*vec3(1.,.9,.8)*(.25+pow(1.-max(0.,dot(N,normalize(uCam-vP))),2.)); vec4 rm=sl(5); c+=rm.yzw*pow(1.-max(0.,dot(N,normalize(uCam-vP))),2.5);
#endif
  oC=vec4(fogged(c,vP,A),1.);
}`;
/** Hloubkový průchod pro mapu stínů. */
export const FRAG_DEPTH = /* glsl */ `
in vec4 vC; in float vClip;
#ifdef SKIN
in vec3 vB; flat in int vSlot; in float vLT; flat in int vLI; uniform highp sampler2D uPose; vec4 sl(int i){ return texelFetch(uPose,ivec2(96+i,vSlot),0); }
#endif
out vec4 oC;
void main(){
#ifdef SKIN
  vec4 cu=sl(1),lc=sl(2),mi=sl(3); if(dot(vB,cu.xyz)>cu.w) discard; if(vLI>0&&vLT>(vLI==5?mi.x:lc[vLI-1])) discard; int keep=int(mi.y); if(keep>=0&&vLI!=keep) discard;
#endif
  oC=vec4(1.);
}`;
