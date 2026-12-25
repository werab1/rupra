/** GLSL popisy povrchů. Každá funkce vrací výšku h, jas b (0.5 = základ, pod 0.25 = druhá barva) a drsnost r (0.5 = základ). u je 0..1 a vzor musí navazovat. */
export const FORGE_LIB = /* glsl */ `
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
vec2 h22(vec2 p){ float n=h21(p); return vec2(n,h21(p+n+17.3)); }
float vn(vec2 p,float per){ vec2 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.-15.)+10.); vec2 a=mod(i,per),b=mod(i+1.,per); return mix(mix(h21(a),h21(vec2(b.x,a.y)),f.x),mix(h21(vec2(a.x,b.y)),h21(b),f.x),f.y); }
float vn2(vec2 p,vec2 per){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); vec2 a=mod(i,per),b=mod(i+1.,per); return mix(mix(h21(a),h21(vec2(b.x,a.y)),f.x),mix(h21(vec2(a.x,b.y)),h21(b),f.x),f.y); }
float fbm(vec2 p,float per){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*vn(p+float(i)*7.,per); p*=2.; per*=2.; a*=.5; } return s; }
float fbm3(vec2 p,float per){ float s=0.,a=.57; for(int i=0;i<3;i++){ s+=a*vn(p+float(i)*3.,per); p*=2.; per*=2.; a*=.5; } return s; }
vec3 wo(vec2 p,float per){ vec2 i=floor(p),f=fract(p); float d1=9.,d2=9.; float id=0.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y); vec2 c=mod(i+g,per); vec2 o=h22(c+3.1); vec2 r=g+o-f; float d=dot(r,r); if(d<d1){ d2=d1; d1=d; id=h21(c+9.7);} else if(d<d2) d2=d; } return vec3(sqrt(d1),sqrt(d2),id); }
float ridge(vec2 p,float per){ return 1.-abs(2.*fbm(p,per)-1.); }
`;
/** Skupiny vrstev; každá skupina je jeden program, aby se překládaly rychle. */
export const FORGE: string[] = [/* glsl */ `
if(L==0){ h=0.; b=.5+.015*(vn(u*64.,64.)-.5); r=.5+.05*(fbm(u*6.,6.)-.5); }
else if(L==1){ float f=fbm(u*8.,8.); h=f*.12; b=.5+.13*(f-.5); r=.5+.35*(fbm(u*5.+3.,5.)-.5); float s=smoothstep(.985,1.,vn2(u*vec2(6.,220.)+vec2(u.y*0.,0.),vec2(6.,220.))); b+=s*.06; }
else if(L==2){ vec3 w=wo(u*64.,64.); vec3 w2=wo(u*150.,150.); float f=fbm(u*5.,5.); h=(1.-w.x)*.5+(1.-w2.x)*.25; b=.38+.22*w.z*(1.-w.x)+.12*w2.z+.22*(f-.5); r=.5+.25*(f-.5)+.1*w.x; float c=ridge(u*4.+1.7,4.); float ck=smoothstep(.975,.995,c)*smoothstep(.45,.6,fbm3(u*3.+5.,3.)); h-=ck*.9; b=mix(b,.27,ck); }
else if(L==3){ float f=fbm(u*6.,6.),g=fbm(u*28.,28.); h=f*.25+g*.2; b=.5+.26*(f-.5)+.16*(g-.5); vec3 w=wo(u*26.,26.); float p=smoothstep(.16,.05,w.x)*step(.72,w.z); h-=p*.6; b-=p*.18; r=.5+.2*(g-.5); float c=ridge(u*3.+9.,3.); float ck=smoothstep(.994,.9995,c)*smoothstep(.5,.62,fbm3(u*2.+1.,2.)); h-=ck*.5; b-=ck*.12; }
else if(L==4){ vec2 q=u*vec2(8.,24.); float row=floor(q.y); q.x+=mod(row,2.)*.5; vec2 c=vec2(mod(floor(q.x),8.),row); vec2 f=fract(q); vec2 e=min(f,1.-f)*vec2(.25,.0833); float nn=(fbm3(u*40.,40.)-.5)*.007; float d=min(e.x,e.y)+nn; float m=smoothstep(.004,.0105,d); float id=h21(c+1.3); float g=fbm3(u*48.,48.); h=m*(.75+.2*id)+g*.22; b=mix(.06+.1*g,.36+.26*id+.14*(g-.5),m); r=.5+.1*(g-.5); }
else if(L==5){ float f=fbm(u*4.,4.),g=fbm(u*vec2(22.),22.); h=f*.2+g*.16; b=.5+.14*(f-.5)+.07*(g-.5); r=.5+.1*(g-.5); float c=ridge(u*3.+4.,3.); float ck=smoothstep(.988,.999,c)*smoothstep(.5,.65,fbm3(u*2.+3.,2.)); h-=ck*.6; b-=ck*.13; }
else if(L==6){ float R=12.; float row=floor(u.y*R); float o=h21(vec2(row,4.)); vec2 q=vec2(u.x*2.+o,fract(u.y*R)); float seg=mod(floor(q.x),2.); float id=h21(vec2(row,seg+7.)); float fx=fract(q.x); float ed=min(min(q.y,1.-q.y)*.166,min(fx,1.-fx)); float m=smoothstep(.002,.007,ed); float gr=vn2(vec2(u.x*10.+id*5.,u.y*150.),vec2(10.,150.))*.6+vn2(vec2(u.x*22.,u.y*320.),vec2(22.,320.))*.4; h=m*.7+gr*.12; b=mix(.29,.36+.22*id+.2*(gr-.5),m); r=.5+.2*(gr-.5)+.1*(id-.5); }
else if(L==7){ float wv=fbm3(u*vec2(3.,3.),3.)*.35; float y=u.y+wv*.08; float rg=.5+.5*sin((y*14.+wv*3.)*6.2832); float gr=vn2(vec2(u.x*8.,u.y*200.),vec2(8.,200.)); float po=vn2(vec2(u.x*26.,u.y*420.),vec2(26.,420.)); h=gr*.12-smoothstep(.75,1.,po)*.12; b=.5+.12*(rg-.5)+.16*(gr-.5)-smoothstep(.78,1.,po)*.12; r=.5+.14*(gr-.5); }
`, /* glsl */ `
if(L==8){ vec2 q=u*10.; vec2 c=floor(q),f=fract(q); float e=min(min(f.x,1.-f.x),min(f.y,1.-f.y)); float m=smoothstep(.018,.05,e); float id=h21(c+2.); float g=fbm3(u*12.,12.); h=m*.6+.02*g; b=mix(.07+.08*g,.46+.09*id+.05*(g-.5),m); r=mix(.95,.45+.12*(g-.5)+.04*id,m); }
else if(L==9){ vec2 q=u*4.; vec2 c=floor(q),f=fract(q); float k=mod(c.x+c.y,2.); float e=min(min(f.x,1.-f.x),min(f.y,1.-f.y)); float m=smoothstep(.0,.008,e); vec3 w=wo(u*70.,70.); float g=fbm(u*6.,6.); h=m*.12; b=.42+.13*k+.1*(w.z-.5)*step(w.x,.35)+.12*(g-.5)-(1.-m)*.12; r=.5+.3*(g-.5); }
else if(L==10){ float a=vn(u*110.,110.),c=vn(u*220.+5.,220.); float g=fbm(u*5.,5.); h=a*.6+c*.4; b=.36+.2*a+.12*c+.12*(g-.5); r=.55; }
else if(L==11){ vec2 q=u*96.; vec2 f=fract(q),c=floor(q); float k=mod(c.x+c.y,2.); float hx=sin(f.x*3.14159),hy=sin(f.y*3.14159); float t=mix(hx*.6+hy*.25,hy*.6+hx*.25,k); float g=fbm(u*6.,6.); h=t*.5; b=.44+.07*t+.05*(h21(vec2(k>.5?c.y:c.x,k))-.5)+.12*(g-.5); r=.52; }
else if(L==12){ vec2 q=u*vec2(46.,46.); float d=fract((q.x+q.y)*.5)*2.; float t=abs(d-1.); float g=fbm(u*5.,5.); float th=h21(vec2(floor(q.x),1.)); h=t*.8; b=.38+.2*t+.1*(th-.5)+.18*(g-.5); r=.52; }
else if(L==13){ vec3 w=wo(u*64.+fbm3(u*20.,20.)*.7,64.); vec3 w2=wo(u*140.,140.); float c=smoothstep(0.,.22,w.y-w.x); float g=fbm(u*5.,5.); float cr=smoothstep(.93,1.,ridge(u*5.+2.,5.)); h=c*.2+(1.-w2.x)*.08-cr*.35; b=.47+.05*c+.2*(g-.5)-cr*.08; r=.44+.1*(1.-c)+.22*(g-.5); }
else if(L==14){ vec2 q=u*vec2(72.,84.); vec2 f=fract(q); float a=abs(f.x-.5); float v=fract(f.y+a*.9); float t=smoothstep(0.,.35,v)*smoothstep(1.,.6,v)*smoothstep(.0,.12,f.x)*smoothstep(1.,.88,f.x); h=t*.5; b=.45+.07*t+.1*(fbm3(u*6.,6.)-.5); r=.5+.08*(1.-t); }
else if(L==15){ float br=vn2(vec2(u.x*5.,u.y*300.),vec2(5.,300.)); float f=fbm(u*6.,6.); float sc=smoothstep(.982,1.,vn2(vec2(u.x*3.+u.y*9.,u.y*140.-u.x*20.),vec2(400.)))*.5; h=br*.05-sc*.15; b=.5+.06*(br-.5)+.1*(f-.5)+sc*.12; r=.5+.2*(br-.5)+.4*(f-.5); }
`, /* glsl */ `
if(L==16){ float f=fbm(u*7.,7.),g=fbm(u*26.,26.); float k=smoothstep(.42,.6,f*.75+g*.25); h=g*.35+k*.2; b=mix(.06+.18*g,.46+.12*(g-.5),k); r=.5+.25*(g-.5); }
else if(L==17){ float w=sin(u.x*6.2832*14.); float f=fbm(u*5.,5.); float st=vn2(vec2(u.x*60.,u.y*2.),vec2(60.,2.)); h=w*.9+.05*f; b=.47+.1*w+.1*(f-.5); float k=smoothstep(.72,.95,st*.6+f*.6); b=mix(b,.12,k*.75); r=.5+.25*k; }
else if(L==18){ vec2 q=u*vec2(24.,8.); vec2 f=fract(q); float a=step(.22,f.x)*step(f.x,.78)*step(.1,f.y)*step(f.y,.9); h=1.-a; b=mix(.55,.0,a); r=.5; }
else if(L==19){ vec2 q=u*3.; vec2 wv=vec2(fbm(q+1.,3.),fbm(q+5.,3.)); float v=ridge(u*4.+floor(0.)+wv*2.,4.); float v2=ridge(u*2.+wv*1.4+3.,2.); float k=smoothstep(.86,1.,v)*.7+smoothstep(.93,1.,v2); h=0.; b=.5+.07*(wv.x-.5)-.24*min(1.,k); r=.5+.1*(wv.y-.5); }
else if(L==20){ vec3 w=wo(u*48.,48.),w2=wo(u*110.+3.,110.); h=.05*w.x; b=.3+.3*w.z+.16*(w2.z-.5); r=.5; }
else if(L==21){ float f=fbm(u*6.,6.),g=fbm(u*36.,36.); vec3 w=wo(u*24.,24.); float p=smoothstep(.4,.2,w.x)*step(.78,w.z); h=f*.4+g*.35+p*.4; b=.4+.3*(f-.5)+.22*(g-.5)+p*.12; r=.5; }
else if(L==22){ float s=0.; float t=0.; for(int i=0;i<4;i++){ float a=float(i)*.7; vec2 q=u*vec2(90.,24.)+vec2(vn(u*8.+a,8.)*2.,a*3.); float v=vn2(q,vec2(90.,24.)); s=max(s,v*(1.-float(i)*.1)); } float f=fbm(u*5.,5.); h=s; b=.24+.32*s+.24*(f-.5); r=.55; }
else if(L==23){ float f=fbm(u*5.,5.),g=vn(u*200.,200.); h=f*.7+g*.05; b=.5+.1*(f-.5); r=.5+.2*(f-.5)-step(.985,g)*.35; }
`, /* glsl */ `
if(L==24){ float f=fbm(u*8.,8.); float s=vn2(u*vec2(120.,40.),vec2(120.,40.)); h=s*.08; b=.5+.1*(f-.5)+.05*(s-.5); r=.5; }
else if(L==25){ vec3 w=wo(u*70.,70.); float f=fbm(u*7.,7.),g=fbm(u*24.,24.); h=smoothstep(0.,.5,w.x)*.35+g*.15; b=.5+.12*(f-.5)+.08*(g-.5)-smoothstep(.16,.0,w.x)*.05; r=.5+.2*(g-.5); }
else if(L==26){ float f=fbm(u*6.,6.); float s=vn2(vec2(u.x*46.+f*6.,u.y*7.),vec2(400.,7.)); float ft=smoothstep(.66,.8,fbm(u*9.+4.,9.)); h=s*.5+f*.3; b=mix(.32+.28*s,.78,ft*.65); r=.4+.3*(s-.5)+.15*f; }
else if(L==27){ float f=fbm(u*8.,8.); float s=vn2(u*vec2(60.,10.),vec2(60.,10.)); vec3 w=wo(u*40.,40.); float p=smoothstep(.14,.04,w.x)*step(.6,w.z); h=.3*s-p*.4; b=.48+.12*(f-.5)+.08*(s-.5)-p*.14; r=.5; }
else if(L==28){ float a=vn2(vec2(u.x*110.,u.y*5.),vec2(110.,5.)),c=vn2(vec2(u.x*40.+3.,u.y*3.),vec2(40.,3.)); h=a*.6+c*.5; b=.36+.2*a+.16*c; r=.42+.2*(1.-a); }
else if(L==29){ float f=fbm(u*5.,5.); float s=vn2(vec2(u.x*34.,u.y*3.),vec2(34.,3.)); h=f*.1; b=.36+.26*f-.16*smoothstep(.55,.9,s); r=.5+.3*(f-.5); }
else if(L==30){ float R=10.; float row=floor(u.y*R); vec2 q=vec2(u.x*8.+mod(row,2.)*.5,fract(u.y*R)); float id=h21(vec2(mod(floor(q.x),8.),row)); float fx=fract(q.x); float e=min(fx,1.-fx)*.25; float m=smoothstep(.003,.01,e)*smoothstep(0.,.05,q.y); h=m*(1.-q.y*.6); b=mix(.28,.38+.2*id-.05*q.y,m); r=.55; }
else if(L==31){ vec3 w=wo(u*12.,12.); float e=w.y-w.x; float m=smoothstep(.04,.2,e); float g=fbm3(u*50.,50.); h=m*(.9-w.x*.5)+g*.1; b=mix(.08+.1*g,.36+.24*w.z+.12*(g-.5),m); r=mix(.65,.45,m); }
`, /* glsl */ `
if(L==32){ vec2 q=u*vec2(8.,4.); q.y+=mod(floor(q.x),2.)*.5; vec2 f=fract(q)-.5; float s=smoothstep(.02,.0,abs(abs(fract(u.x*8.)-.5)-.47)); float a=atan(f.y,f.x),d=length(f*vec2(1.,.55)); float p=smoothstep(.02,.0,d-.2-.08*cos(a*6.)); float p2=smoothstep(.015,.0,abs(d-.32-.03*cos(a*8.))); float g=fbm(u*5.,5.); h=.05*p; b=.46+.07*p+.05*p2-.05*s+.12*(g-.5); r=.5-.06*p; }
else if(L==33){ vec2 q=u*24.; vec2 f=fract(q)-.5; float d=length(f); float s=smoothstep(.36,.28,d); float g=fbm3(u*8.,8.); h=s*.7; b=.46+.1*s+.12*(g-.5); r=.5+.1*(g-.5); }
else if(L==34){ float best=0.; float id=0.; for(int k=0;k<3;k++){ float per=14.+float(k)*5.; vec3 w=wo(u*per+float(k),per); float v=(1.-w.x)*(.75+.25*float(k)*.5)+w.z*.3; if(v>best){ best=v; id=w.z; } } h=best; b=.2+.34*best+.2*(id-.5); r=.5-.1*id; }
else if(L==35){ float f=fbm3(u*vec2(5.),5.); float s=vn2(vec2(u.x*20.+f*3.,u.y*4.),vec2(400.,4.)); float s2=vn2(vec2(u.x*46.,u.y*9.),vec2(46.,9.)); h=s*.8+s2*.3; b=.26+.34*s+.12*(s2-.5); r=.55; }
else if(L==36){ float a=vn(u*150.,150.),f=fbm(u*10.,10.); h=a*.3; b=.46+.08*(a-.5)+.1*(f-.5); r=.5; }
else if(L==37){ float s=.5+.5*sin(u.x*6.2832*60.); float f=fbm(u*7.,7.); h=s*.12; b=.47+.04*s+.14*(f-.5); r=.5; }
else if(L==38){ float R=9.; float row=floor(u.y*R); vec2 q=vec2(u.x*7.+mod(row,2.)*.5,fract(u.y*R)); vec2 f=vec2(fract(q.x)-.5,q.y); float id=h21(vec2(mod(floor(q.x),7.),row)); float e=1.-smoothstep(.36,.5,length(vec2(f.x,(f.y-.45)*.62))); float br=.5+.5*sin((f.y*2.+abs(f.x)*2.6)*24.); float sp=smoothstep(.05,.02,abs(f.x)); h=e*.5+br*.15+sp*.2; b=.32+.18*e+.07*br+.1*(id-.5)-.05*sp; r=.5; }
else if(L==39){ vec3 w=wo(u*9.+fbm3(u*8.,8.)*.5,9.),w2=wo(u*30.,30.); float f=fbm(u*40.,40.); float k=smoothstep(.55,.2,w.x); h=k*.6+f*.5+(1.-w2.x)*.2; b=mix(.18+.2*f,.42+.34*f*k+.16*(w2.z-.5),k); r=.55; }
else { vec2 q=u; q+=.05*(vec2(vn(u*4.,4.),vn(u*4.+9.,4.))-.5); float s=0.,a=.6; vec2 p=vec2(3.,5.); for(int i=0;i<4;i++){ float n=vn2(q*p+float(i)*5.3+vec2(q.y*float(1+i)*0.,0.),p); s+=a*(1.-abs(n*2.-1.)); a*=.5; p*=2.; } h=s*2.6; b=.36+.22*s; r=.5; }
`];
/** síla normál a druhá barva (spáry, rez, malta) pro každou vrstvu */
export const LAYER_BUMP = [0, .5, 1.7, 1.1, 2.2, .8, 1.3, .7, 1, .35, 1.1, .8, .8, 1.2, .8, .35, 1.4, 6, 1.6, 0, .15, 2.2, 1.8, 1.6, .3, .45, 1.5, .7, 1.4, .5, 2, 3, .3, 1.1, 2.6, 2.6, .5, .5, 1.6, 2.4, 2.6];
export const LAYER_C2: [number, number, number][] = Array.from({ length: 41 }, () => [0.02, 0.02, 0.02] as [number, number, number]);
const c2 = (i: number, r: number, g: number, b: number): void => { LAYER_C2[i] = [r, g, b]; };
c2(4, .2, .185, .165); c2(8, .1, .1, .095); c2(16, .2, .075, .025); c2(17, .16, .065, .03); c2(18, .006, .006, .007); c2(31, .05, .045, .04); c2(39, .05, .05, .025);
