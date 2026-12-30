// The matter: a GPU grain simulation, its sunlight, and the ball that pushes it.
import * as T from '../lib/three-lite.js';

const DOMAIN = 24;            // metres-ish of ground that keeps a height field
const HRES = 384, SRES = 192; // height field and support map resolution
const GROUPS = 8, ENV = 384;

const COMMON = /* glsl */ `
precision highp float; precision highp int; precision highp sampler2D;
#define PI 3.14159265
uint pcg(uint v){uint s=v*747796405u+2891336453u;uint w=((s>>((s>>28u)+4u))^s)*277803737u;return (w>>22u)^w;}
float h11(float p){return float(pcg(floatBitsToUint(p+.37)))/4294967295.;}
vec3 h31(float p){uint a=pcg(floatBitsToUint(p+.37)),b=pcg(a),c=pcg(b);return vec3(a,b,c)/4294967295.;}
vec3 octDec(float f){float a=floor(f);vec2 e=vec2(a/2047.,(f-a)*1.0005)*2.-1.;vec3 v=vec3(e,1.-abs(e.x)-abs(e.y));
  if(v.z<0.)v.xy=(1.-abs(v.yx))*vec2(v.x>=0.?1.:-1.,v.y>=0.?1.:-1.);return normalize(v);}
`;

// grains are drawn in eight even passes over the whole body, so any share of them is an even sample
const IDX = /* glsl */ `uniform int uN; int nth(int v){int q=uN/8; const int o[8]=int[8](0,4,2,6,1,5,3,7); return (v%q)*8+o[min(v/q,7)];}
`;

const SHADOW = /* glsl */ `
uniform sampler2D tShadow; uniform mat4 uLight; uniform float uSoft;
vec2 vogel(int i,int n,float r){float a=float(i)*2.39996+r;return sqrt((float(i)+.5)/float(n))*vec2(cos(a),sin(a));}
float sunlight(vec3 p,float rot,int n,float bias){
  vec3 s=(uLight*vec4(p,1.)).xyz*.5+.5;
  if(any(lessThan(s,vec3(0.)))||any(greaterThan(s,vec3(1.))))return 1.;
  float bl=0.,bc=0.; int m=n>10?10:n;
  for(int i=0;i<m;i++){float d=texture(tShadow,s.xy+vogel(i,m,rot)*.012).r; if(d<s.z-bias){bl+=d;bc+=1.;}}
  if(bc<.5)return 1.; if(bc>float(m)-.5&&(s.z-bl/bc)*uSoft<.012)return 0.;
  float pen=clamp((s.z-bl/bc)*uSoft,.0007,.02), lit=0.;
  for(int i=0;i<n;i++) lit+=step(s.z-bias,texture(tShadow,s.xy+vogel(i,n,rot+1.7)*pen).r);
  return lit/float(n);
}
`;

const FSQ = COMMON + /* glsl */ `in vec3 position; out vec2 vUv; void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}`;

const SIM = COMMON + /* glsl */ `
layout(location=0) out vec4 oP; layout(location=1) out vec4 oV; layout(location=2) out vec4 oC;
uniform sampler2D tP,tV,tC,tTar,tKol,tH,tS;
uniform mat4 uG[8]; uniform mat4 uGp[8]; uniform vec4 uTint[8];
uniform float uDt,uTime,uWave,uRel,uConf,uR,uVol,uTop,uCalm,uAsh,uBreak,uHold,uGather,uThink; uniform vec2 uBed; uniform vec3 uF0,uF1; uniform int uW; uniform vec4 uBall; uniform vec3 uBallV; uniform vec4 uBurst;
const float DOM=24.;
float H(vec2 xz){return textureLod(tH,xz/DOM+.5,0.).r*uVol;}
void main(){
  ivec2 ij=ivec2(gl_FragCoord.xy); float id=float(ij.x+ij.y*uW);
  vec4 P=texelFetch(tP,ij,0),V=texelFetch(tV,ij,0),C=texelFetch(tC,ij,0),A=texelFetch(tTar,ij,0),K=texelFetch(tKol,ij,0);
  vec3 r=h31(id+1.); int g=int(K.a*255.+.5); bool has=g<8; if(!has)g=0;
  float dt=uDt, key=clamp(A.y/uTop,0.,1.)*.8+r.x*.2;
  vec3 tp=(uG[g]*vec4(A.xyz,1.)).xyz, tq=(uGp[g]*vec4(A.xyz,1.)).xyz, p=P.xyz, v=V.xyz; float st=P.w, brk=uWave<.02?0.:V.w;
  // what the ball broke waits while the ball is near, then comes back from the ground up
  if(brk>1.) brk=max(1.,brk-dt*2.);
  if(st<0.){ if(brk>.5&&uHold>.5&&length(tp-uBall.xyz)<uBall.w*2.6+max(0.,tp.y-uBall.y)*.8) st=min(st,-(.5+key*1.5)); st=min(0.,st+dt*(brk>.5&&uHold>.5?.42:1.)); }
  bool want=has && key<uWave && key<uRel && st>-.0001;
  // a doubtful shape sheds: the less sure the match, the more grains let go
  float loose=1.-uConf;
  if(st>.5) brk=0.;
  if(st>.5 && loose>.02 && h11(id*.37+floor(uTime*2.+r.y)*17.)<loose*.055){st=-(.7+r.z*1.8);v=(r-.5)*vec3(1.2,.3,1.2);}
  if(!want && st>.5){ st=min(st,0.); v=v*.3+(r-.5)*vec3(1.6,.6,1.6)+vec3(0.,-.4,0.); }
  if(want && st<.5) st=1.;
  // the support map: what was above a missing grain cannot stay up
  if(st>1.5){
    float s=textureLod(tS,p.xz/DOM+.5,0.).r;
    if(s>0. && tp.y>20.-s+.07 && h11(id+floor(uTime*60.)*3.1)<dt*14.){st=-(2.+key*1.7);brk=2.;v=(r-.5)*vec3(.7,0.,.7);}
  }
  float h=H(p.xz), fl=h*r.y+uR*.6, lock=0.;
  if(st>.5){
    vec3 jit=(h31(id*1.7+9.)-.5)*loose*.34;
    vec3 des=tp+jit;
    if(st>1.5){ p+=tp-tq; if(length(des-p)>.32) st=1.; else { v=(v+(des-p)*260.*dt)/(1.+30.*dt+260.*dt*dt); p+=v*dt; lock=1.; } }
    else {
      float dx=length(des.xz-p.xz), gate=smoothstep(1.1,.22,dx);
      vec3 aim=vec3(des.x,mix(max(h,0.)+uR+r.z*.12,des.y,gate),des.z);
      vec3 to=aim-p; float sp=mix(9.,15.,r.x), L=length(to)+1e-5;
      vec3 vd=to/L*min(sp,L*9.);
      v=mix(v,vd,1.-exp(-dt*mix(7.,16.,gate))); p+=v*dt;
      if(tp.y>-.2) p.y=max(p.y,uR*.5);
      if(length(des-p)<.07) st=2.;
      lock=smoothstep(.8,.1,length(des-p));
    }
  } else if(uThink>.02&&r.y<.94*uThink){
    // thinking: loose sand goes round in a slow open bowl, faster near the middle
    float R=.5+2.7*sqrt(r.x),a=atan(p.z,p.x)+.35,y=.12+1.9*pow(R/3.2,2.)*(.55+.6*r.z)+.16*sin(a*3.-uTime*1.3+r.z*2.);
    vec3 o=vec3(cos(a)*R,y,sin(a)*R*.8),d=o-p; v=mix(v,d/(length(d)+1e-4)*min(length(d)*5.,3.6-.55*R+2.*step(R+1.2,length(p.xz))),1.-exp(-dt*3.5)); p+=v*dt;
  } else {
    if(p.y>fl+.03){ v.y-=17.*dt; v*=exp(-dt*.35); p+=v*dt; if(p.y<fl){p.y=fl; v.xz*=.45; v.y=abs(v.y)>2.5?abs(v.y)*.12*r.z:0.;} }
    else {
      float e=.0625*1.5; vec2 gr=vec2(H(p.xz+vec2(e,0.))-H(p.xz-vec2(e,0.)),H(p.xz+vec2(0.,e))-H(p.xz-vec2(0.,e)))/(2.*e);
      float sl=length(gr), ex=max(0.,sl-.62);
      v.xz-=gr/(sl+1e-4)*min(ex,2.)*34.*dt*(.25+r.y);
      float far=length(p.xz/uBed); if(uGather>.5&&far>.8+.25*r.x) v.xz-=normalize(p.xz)*dt*(30.+34.*r.z)*min(far-.6,1.); // the leftovers are drawn in as the next thing goes up
      v.xz*=exp(-dt*(ex>0.?5.:13.)); if(length(v.xz)<.012)v.xz=vec2(0.); v.y=0.;
      p.xz+=v.xz*dt; p.y=mix(p.y,fl,1.-exp(-dt*22.));
    }
    if(tp.y>=-.2||!has) p.y=max(p.y,uR*.4);
    // loose sand keeps clear of the words: two soft edges on the ground, a little ragged
    if(!(tp.y<-.2&&has)){ float rag=.55*r.x+.22*sin(p.x*1.7+p.z)+.12*sin(p.x*4.3), a=max(0.,dot(uF0.xy,p.xz)-uF0.z+rag), b=max(0.,dot(uF1.xy,p.xz)-uF1.z+rag*.7); vec2 o=uF0.xy*a+uF1.xy*b; p.xz-=o*(1.-exp(-dt*3.6)); v.xz-=o*dt*9.; }
    p.xz=clamp(p.xz,vec2(-13.),vec2(13.));
  }
  // the ball: heavy, solid, takes what it touches with it
  if(uBall.w>0.){
    vec3 d=p-uBall.xyz; float l=length(d), R=uBall.w+uR;
    if(l<R && p.y>-.1 && (st<1.5||uBreak>.5)){
      if(st>1.5||(st>.5&&uBreak>.5)){st=-(2.+key*1.6+r.z*.3);brk=2.;}
      vec3 n=d/max(l,1e-4); vec3 nh=normalize(vec3(n.x,max(n.y,0.)*.6+.02,n.z)+1e-5);
      if(p.y<uBall.y){float hh=sqrt(max(R*R-(p.y-uBall.y)*(p.y-uBall.y),0.));float lh=length(d.xz);p.xz=mix(p.xz,uBall.xz+d.xz/max(lh,1e-3)*hh,.55);}
      else p=mix(p,uBall.xyz+n*R,.6);
      v=v*.35+uBallV*(.45+.4*r.x)+nh*(.6+r.z*1.1)*(.4+min(length(uBallV)*.25,1.6)); v.y+=min(length(uBallV)*.12,1.2)*r.y;
    }
  }
  if(uBurst.w>0.&&st<=.5){vec3 d=p-uBurst.xyz;float l=length(d);v+=normalize(d+vec3(0.,.5,0.))*uBurst.w*exp(-l*1.4)*r.x;}
  vec3 kc=has?mix(K.rgb,uTint[g].rgb,uTint[g].a*step(min(K.r,min(K.g,K.b)),.4)):K.rgb; // pale lettering keeps its colour
   if(uAsh>.5)kc=vec3(.32,.325,.31)*(.8+.4*r.y); // not knowing drains the colour first
  // a grain keeps one pigment and changes it whole, so colours never turn to mud
  if(h11(id*.73+fract(uTime*7.31)*91.7)<1.-exp(-dt*(st>.5?mix(1.4,9.,lock):uAsh>.5?3.2:.55)))C.rgb=kc;
  C.a=mix(C.a,lock,1.-exp(-dt*14.));
  if(uCalm>.5){ if(has){p=tp;st=2.;C=vec4(kc,1.);} else {p.y=fl;C=vec4(kc,0.);} v=vec3(0.); }
  oP=vec4(p,st); oV=vec4(v,brk); oC=C;
}`;

const SPLAT_V = COMMON + /* glsl */ `
${IDX}
uniform sampler2D tP,tC; uniform int uW; uniform float uPt; out vec3 vC; out float vF;
void main(){int I=nth(gl_VertexID);ivec2 ij=ivec2(I%uW,I/uW);vec4 P=texelFetch(tP,ij,0);vC=texelFetch(tC,ij,0).rgb;
  vF=P.w<.5?1.:0.; gl_Position=vec4(P.xz/12.,0.,1.); if(P.y<-.1)gl_Position=vec4(9.,9.,0.,1.); gl_PointSize=uPt;}`;
const SPLAT_F = COMMON + /* glsl */ `
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; in vec3 vC; in float vF; uniform float uPt;
void main(){vec2 q=(gl_PointCoord*2.-1.);float w=2.*max(0.,1.-dot(q,q))*2./(PI*uPt*uPt*.25);o0=vec4(w*vF,0.,0.,0.);o1=vec4(vC*w,w);}`;
const SUP_V = COMMON + /* glsl */ `
uniform sampler2D tP,tV,tTar,tKol; uniform int uW; ${IDX} uniform mat4 uG[8]; out float vS;
void main(){int I=nth(gl_VertexID);ivec2 ij=ivec2(I%uW,I/uW);vec4 P=texelFetch(tP,ij,0);int g=int(texelFetch(tKol,ij,0).a*255.+.5);
  vS=0.;gl_Position=vec4(9.,9.,0.,1.);gl_PointSize=1.;
  if(g<8&&P.w<-.25&&P.w>-4.6&&texelFetch(tV,ij,0).w>1.01){vec3 t=(uG[g]*vec4(texelFetch(tTar,ij,0).xyz,1.)).xyz;vS=20.-t.y;gl_Position=vec4(t.xz/12.,0.,1.);}}`;
const SUP_F = COMMON + /* glsl */ `out vec4 o; in float vS; void main(){o=vec4(vS,0.,0.,1.);}`;
const BLUR_F = COMMON + /* glsl */ `
in vec2 vUv; uniform sampler2D t0,t1; uniform vec2 uD; layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;
void main(){vec4 a=vec4(0.),b=vec4(0.);float wa=0.,wb=0.;
 for(int i=-6;i<=6;i++){float f=float(i),w=exp(-f*f/3.),x=exp(-f*f/14.);a+=texture(t0,vUv+uD*f)*w;wa+=w;b+=texture(t1,vUv+uD*f*2.2)*x;wb+=x;}
 o0=a/wa;o1=b/wb;}`;

const GRAIN_V = COMMON + SHADOW + IDX + /* glsl */ `
uniform sampler2D tP,tC,tTar,tKol,tH; uniform int uW; uniform mat4 uG[8],uView,uProj; uniform float uR,uVol,uPx,uFrac;
uniform vec3 uSun,uEye;
out vec3 vCol,vN; flat out vec4 vR; flat out vec3 vL; out float vZ;
float H(vec2 xz){return textureLod(tH,xz/24.+.5,0.).r*uVol;}
void main(){
  int I=nth(gl_VertexID); ivec2 ij=ivec2(I%uW,I/uW); float id=float(I);
  vec4 P=texelFetch(tP,ij,0),C=texelFetch(tC,ij,0),A=texelFetch(tTar,ij,0); int g=int(texelFetch(tKol,ij,0).a*255.+.5); if(g>7)g=0;
  vec3 r=h31(id*1.31+4.); float lock=C.a;
  float e=.09,hh=H(P.xz); vec3 hn=normalize(vec3(H(P.xz-vec2(e,0.))-H(P.xz+vec2(e,0.)),2.*e,H(P.xz-vec2(0.,e))-H(P.xz+vec2(0.,e))));
  vec3 tn=mat3(uG[g])*octDec(A.w);
  vN=normalize(mix(hn,tn,lock)+vec3(0.,1e-4,0.));
  float f8=uFrac*8., have=(floor(f8)+step(float(gl_VertexID%(uN/8)),fract(f8)*float(uN/8)-.5))/8.;
  float rad=uR*(.74+.5*r.x*r.x+.12*r.z+.55*step(.978,r.y))*pow(max(have,.125),-.42);
  vec4 vp=uView*vec4(P.xyz,1.); vZ=-vp.z;
  gl_Position=uProj*vp; gl_PointSize=max(1.5,2.*rad*uPx/vZ);
  if(P.y<-.06)gl_Position=vec4(9.,9.,9.,1.);
  float sun=sunlight(P.xyz+vN*uR*1.6+uSun*uR*1.2,r.z*6.28,7,.0011);
  float open=lock>.5?1.:mix(.55,1.,clamp(P.y/(hh+uR),0.,1.)), foot=1.-.34*exp(-max(P.y,0.)*5.5)*lock;
  // pigments are never one flat colour: some grains are pale, some burnt, a few are clear quartz or dark mica
  float m=fract(r.y*7.13); vec3 c=C.rgb; c*=.80+.40*r.z; c=mix(c,c*vec3(1.16,.80,.60),step(.80,m)*.7); c=mix(c,mix(c,vec3(dot(c,vec3(.33))),.25)*1.25,step(m,.10)); c=mix(c,c*1.7+vec3(.10,.095,.085)*min(1.,dot(c,vec3(1.1))+.12),step(.985,r.x)*.8); c=mix(c,c*.30,step(.978,fract(r.z*7.))*.8);
  // what holds a shape together is damp sand: deeper and duller, wettest at the foot. Loose sand is dry and pale.
  c=mix(c*1.07+.012,c*(.93-.13*exp(-max(P.y,0.)*2.4)),lock);
  vCol=c; vR=vec4(r,h11(id*3.3)); vL=vec3(sun,open*foot,lock);
}`;
const GRAIN_F = COMMON + /* glsl */ `
layout(location=0) out vec4 o; in vec3 vCol,vN; flat in vec4 vR; flat in vec3 vL; in float vZ;
uniform vec3 uSun,uCamR,uCamU,uCamF,uSunC,uSkyC,uGndC;
void main(){
  // a broken stone, not a bead: five to seven straight edges, and flat faces that catch the light one at a time
  vec2 q=gl_PointCoord*2.-1.; q.y=-q.y; float k=6.28318/(5.+floor(vR.x*2.99)), a=atan(q.y,q.x)+vR.y*6.28;
  float ed=mix(1.,cos(k*.5)/cos(mod(a,k)-k*.5),.85)*(.93+.07*cos(a*2.+vR.z*6.28)); float d2=dot(q,q)/(ed*ed); if(d2>1.)discard; float z=sqrt(1.-d2);
  vec3 s=normalize(uCamR*q.x+uCamU*q.y-uCamF*z), w=vR.wxy-.5;
  vec3 f1=normalize(w+vec3(.01)), f2=normalize(vec3(w.z,-w.x,.6*w.y)+vec3(.01)), f3=normalize(cross(f1,f2)); vec3 t=vec3(dot(s,f1),dot(s,f2),dot(s,f3)), b=abs(t);
  vec3 face=b.x>b.y&&b.x>b.z?f1*sign(t.x):b.y>b.z?f2*sign(t.y):f3*sign(t.z);
  vec3 n=normalize(vN*1.05+s*.45+face*.62);
  float dif=max(0.,dot(n,uSun)*.9+.1), cre=mix(.42,1.,z)*vL.y;
  vec3 L=uSunC*dif*vL.x*mix(.8,1.,z)+mix(uGndC,uSkyC,n.y*.5+.5)*cre;
  vec3 c=vCol*L; c+=vCol*vCol*uSunC*vL.x*.10; // light carried a little way through each grain
  vec3 h=normalize(uSun-uCamF); float gl=pow(max(0.,dot(normalize(vN*.5+face),h)),90.);
  c+=(vCol*.6+.12)*uSunC*vL.x*gl*mix(1.5,.7,vL.z)*z;
  o=vec4(c,1.);
}`;
// what the steel sees: a quarter of the grains drawn once more, by direction from the ball, into a folded-out sphere
const OCT = /* glsl */ `vec2 oct(vec3 v){v/=abs(v.x)+abs(v.y)+abs(v.z);vec2 q=v.y>=0.?v.xz:(1.-abs(v.zx))*vec2(v.x>=0.?1.:-1.,v.z>=0.?1.:-1.);return q;}`;
const ENV_V = COMMON + SHADOW + IDX + OCT + /* glsl */ `
uniform sampler2D tP,tC,tTar,tKol; uniform int uW; uniform mat4 uG[8]; uniform float uR,uEnv; uniform vec4 uBall; uniform vec3 uSun,uSunC,uSkyC; flat out vec4 vE;
void main(){int I=nth(gl_VertexID);ivec2 ij=ivec2(I%uW,I/uW);vec4 P=texelFetch(tP,ij,0),C=texelFetch(tC,ij,0);int g=int(texelFetch(tKol,ij,0).a*255.+.5);if(g>7)g=0;
  vec3 d=P.xyz-uBall.xyz;float l=length(d);vec3 n=normalize(mix(vec3(0.,1.,0.),mat3(uG[g])*octDec(texelFetch(tTar,ij,0).w),C.a)+1e-4);
  vec3 s=(uLight*vec4(P.xyz+n*uR*2.,1.)).xyz*.5+.5;float lit=step(s.z-.002,texture(tShadow,s.xy).r);
  vE=vec4(C.rgb*.95*(uSunC*max(0.,dot(n,uSun)*.9+.1)*lit+uSkyC*(.45+.3*n.y)),l);
  gl_Position=vec4(oct(d/max(l,1e-3)),clamp(l/26.,0.,1.)*2.-1.,1.);gl_PointSize=clamp(uR*3.4/l*uEnv*.2,1.6,26.);if(P.y<-.03||l<uBall.w*.9)gl_Position=vec4(9.,9.,9.,1.);}`;
const ENV_F = COMMON + /* glsl */ `layout(location=0) out vec4 a;layout(location=1) out vec4 b;flat in vec4 vE;void main(){vec2 q=gl_PointCoord*2.-1.;if(dot(q,q)>1.)discard;a=vec4(vE.rgb,1.);b=vec4(vE.a,0.,0.,1.);}`;
const CORD_F = COMMON + /* glsl */ `layout(location=0) out vec4 o; in vec3 vW,vN; uniform vec3 uSun; void main(){float t=.5+.5*sin((vW.y*2.+atan(vN.z,vN.x))*38.);o=vec4(vec3(.10,.105,.115)*(.6+.8*max(0.,dot(normalize(vN),uSun)))*(.7+.6*t),1.);}`;
const GSH_V = COMMON + /* glsl */ `
${IDX} uniform sampler2D tP; uniform int uW; uniform mat4 uLight; uniform float uR,uLpx;
void main(){int I=nth(gl_VertexID);ivec2 ij=ivec2(I%uW,I/uW);vec4 P=texelFetch(tP,ij,0);gl_Position=uLight*vec4(P.xyz,1.);gl_PointSize=max(1.5,uR*2.7*uLpx);if(P.y<-.03)gl_Position=vec4(9.,9.,9.,1.);}`;
const GSH_F = COMMON + /* glsl */ `out vec4 o; void main(){vec2 q=gl_PointCoord*2.-1.;if(dot(q,q)>1.)discard;o=vec4(1.);}`;

const MESH_V = COMMON + /* glsl */ `in vec3 position,normal; uniform mat4 modelMatrix,uView,uProj; out vec3 vW,vN;
void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=mat3(modelMatrix)*normal;gl_Position=uProj*uView*w;}`;
const LIGHTV = COMMON + /* glsl */ `in vec3 position; uniform mat4 modelMatrix,uLight; void main(){gl_Position=uLight*modelMatrix*vec4(position,1.);}`;

const GROUND_F = COMMON + SHADOW + /* glsl */ `
layout(location=0) out vec4 o; in vec3 vW,vN; uniform sampler2D tCol; uniform vec3 uSun,uSunC,uSkyC,uEye,uGround,uFar; uniform vec4 uBall; uniform int uTaps; uniform float uKd;
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=h11(i.x+i.y*157.),b=h11(i.x+1.+i.y*157.),c=h11(i.x+i.y*157.+157.),d=h11(i.x+i.y*157.+158.);return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
void main(){
  float ign=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  float s=sunlight(vW+uSun*.012,ign*6.28,uTaps,.0006);
  vec4 k=texture(tCol,vW.xz/24.+.5); float occ=1.-exp(-k.a*uKd*.012); vec3 pig=k.rgb/max(k.a,1e-3);
  float tex=ns(vW.xz*38.)*.5+ns(vW.xz*90.)*.5;
  float broad=ns(vW.xz*1.3)*.5+ns(vW.xz*3.7)*.5;
  vec3 alb=uGround*(.975+.035*tex)*(.985+.03*broad);
  alb=mix(alb,alb*mix(vec3(1.),pig*1.5,.8),smoothstep(6.,60.,k.a*uKd)*.35);  // dust left behind
  float bd=length(vW.xz-uBall.xz); float bao=1.-.75*exp(-bd*bd/(uBall.w*uBall.w*.55+1e-3))*smoothstep(1.4,.3,uBall.y)*step(.001,uBall.w);
  vec3 L=uSunC*max(0.,uSun.y+(tex-.5)*.05)*s+uSkyC*(1.-.62*occ)*bao;
  L+=pig*occ*.16*uSunC*(.35+.65*s);                                   // colour bounced off the pile
  vec3 c=alb*L; float f=smoothstep(11.,34.,length(vW.xz-vec2(0.,-1.)));
  o=vec4(mix(c,uFar,f),1.);
}`;

const BALL_F = COMMON + SHADOW + OCT + /* glsl */ `
layout(location=0) out vec4 o; in vec3 vW,vN; uniform sampler2D tCol; uniform vec3 uSun,uSunC,uSkyC,uEye,uGround,uFar; uniform vec4 uBall; uniform mat3 uSpin; uniform float uKd; uniform sampler2D tEnv,tEnvD;
vec4 seen(vec3 d){vec3 q=d;float t=2.;for(int i=0;i<3;i++){vec2 u=oct(normalize(q))*.5+.5;float w=texture(tEnv,u).a;t=w>.05?texture(tEnvD,u).r/w:9.;q=vW+d*max(t-uBall.w*.5,.05)-uBall.xyz;}vec2 u=oct(normalize(q))*.5+.5;vec4 c=texture(tEnv,u);return vec4(c.rgb,smoothstep(.25,.75,c.a));}
vec3 room(vec3 d,float s){
  vec4 e=seen(d); vec3 back=vec3(0.); if(e.a>.99)return e.rgb;

  if(d.y<0.){vec3 h=vW+d*(vW.y/max(-d.y,.02));vec4 k=texture(tCol,h.xz/24.+.5);vec3 pig=k.rgb/max(k.a,1e-3);float m=smoothstep(6.,40.,k.a*uKd);
    vec3 lh=(uLight*vec4(h,1.)).xyz*.5+.5;float sh=0.;for(int i=0;i<8;i++)sh+=step(lh.z-.003,texture(tShadow,clamp(lh.xy+vogel(i,8,1.)*.004,.002,.998)).r)*.125;
    vec3 g=mix(uGround,pig*.9,m)*(uSunC*uSun.y*sh+uSkyC*.8);float cd=length(h.xz-uBall.xz);g*=1.-.8*exp(-cd*cd/(uBall.w*uBall.w*.9));return mix(mix(g,uFar,smoothstep(6.,24.,cd)),e.rgb/max(texture(tEnv,oct(d)*.5+.5).a,1.),e.a);}
  vec3 c=mix(mix(uFar*.78,uFar,smoothstep(0.,.16,d.y)),vec3(.36,.52,.78),smoothstep(.12,.95,d.y)); // brighter low, deep blue above, a darker line where the ground ends
  // a tall window with a crossbar
  vec3 r=normalize(cross(uSun,vec3(0.,1.,0.)));vec3 u=cross(r,uSun);vec2 w=vec2(dot(d,r),dot(d,u))/max(dot(d,uSun),.01);
  float in1=step(.01,dot(d,uSun))*smoothstep(.30,.28,abs(w.x))*smoothstep(.42,.40,abs(w.y))*smoothstep(.012,.02,abs(w.x))*smoothstep(.012,.02,abs(w.y-.08));
  c+=in1*7.*uSunC*.5; return mix(c,e.rgb,e.a);
}
void main(){vec3 n=normalize(vN),v=normalize(vW-uEye);float s=sunlight(vW+n*.05,3.,16,.001);
  // polished steel, a little scuffed
  vec3 b=uSpin*n; float sc=h11(floor(b.x*70.)+floor(b.y*70.)*71.+floor(b.z*70.)*5041.); vec3 alb=vec3(.035,.038,.042);
  float fr=.62+.38*pow(1.-max(0.,-dot(n,v)),5.); fr*=.97+.03*sc;
  vec3 c=alb*(uSunC*max(0.,dot(n,uSun))*s+uSkyC*(n.y*.5+.5)); vec3 h=normalize(uSun-v);
  c+=room(reflect(v,n),s)*fr+uSunC*pow(max(0.,dot(n,h)),900.)*3.*s;
  o=vec4(c,1.);}`;

// a loose, layered heap in the air: positions and colours first, then a set of targets that asks for nothing
const SEED_F = COMMON + /* glsl */ `
layout(location=0) out vec4 x; layout(location=1) out vec4 y; layout(location=2) out vec4 z; uniform int uW; uniform float uSeed;
void main(){float id=gl_FragCoord.x-.5+(gl_FragCoord.y-.5)*float(uW);vec3 r=h31(id+77.),s=h31(id*1.9+5.);float u=r.x,a=r.y*6.283,l=sqrt(r.z),w=1.+.16*sin(a*3.+1.)+.1*sin(a*7.),q=u+(s.x-.5)*.04;
  vec3 h=q<.4?vec3(.017,.051,.28):q<.47?vec3(.9,.82,.65):q<.72?vec3(.76,.042,.012):vec3(.91,.38,.003);
  if(uSeed>.5){x=vec4(0.);y=vec4(h,1.);z=vec4(0.);} else {x=vec4(cos(a)*l*5.2*w*(1.-u*.45),.2+u*9.,sin(a)*l*1.9*w*(1.-u*.45)+.2,0.);y=vec4(0.);z=vec4(h,0.);}
}`;
const AO_F = COMMON + /* glsl */ `
in vec2 vUv; layout(location=0) out vec4 o; uniform sampler2D tD; uniform mat4 uPI,uProj; uniform vec2 uRes; uniform float uRs; uniform vec3 uCamR,uCamU,uCamF;
vec3 vp(vec2 u){float d=texture(tD,clamp(u,vec2(.001),vec2(.999))*uRs).r;vec4 c=uPI*vec4(u*2.-1.,d*2.-1.,1.);return c.xyz/c.w;}
void main(){vec3 p=vp(vUv); if(-p.z>90.){o=vec4(1.);return;}
  vec2 e=4./uRes; vec3 a=vp(vUv+vec2(e.x,0.))-p,b=p-vp(vUv-vec2(e.x,0.)),c=vp(vUv+vec2(0.,e.y))-p,d=p-vp(vUv-vec2(0.,e.y));
  vec3 dx=abs(a.z)<abs(b.z)?a:b, dy=abs(c.z)<abs(d.z)?c:d; vec3 n=normalize(cross(dx,dy));
  vec3 w=uCamR*p.x+uCamU*p.y-uCamF*p.z; // relative to the eye
  float rot=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283,oc=0.; float R=.75, sr=R*uProj[1][1]/-p.z*.5;
  for(int i=0;i<16;i++){float f=(float(i)+.5)/16.,g=float(i)*2.39996+rot;vec2 of=vec2(cos(g)*uRes.y/uRes.x,sin(g))*sr*f;
    vec3 v=vp(vUv+of)-p;float l=length(v);oc+=max(0.,dot(n,v)/max(l,1e-4)-.12)*smoothstep(R,R*.3,l);}
  o=vec4(vec3(mix(clamp(1.-oc/16.*1.9,0.,1.),1.,smoothstep(34.,52.,-p.z))),1.);}`;
const OUT_F = COMMON + /* glsl */ `
in vec2 vUv; layout(location=0) out vec4 o; uniform sampler2D tI,tA; uniform vec2 uRes; uniform float uExp,uAo,uRs;
float A(vec2 u){vec2 e=2./uRes;float s=0.;for(int x=-1;x<=1;x+=2)for(int y=-1;y<=1;y+=2)s+=texture(tA,clamp(u+vec2(x,y)*e,vec2(.001),vec2(.999))*uRs).r;return s*.25;}
vec3 tone(vec3 x){x*=uExp;float m=max(x.r,max(x.g,x.b));float t=m<.72?m:.72+.28*(1.-exp(-(m-.72)/.28*.8));vec3 c=x*t/max(m,1e-4);return mix(c,vec3(t),smoothstep(1.1,4.,m)*.6);}
void main(){vec3 c=texture(tI,min(vUv,vec2(.9993))*uRs).rgb;float a=mix(1.,A(vUv),uAo);c*=vec3(a)+(1.-a)*c*.25;
  c=tone(c);c=pow(max(c,0.),vec3(1./2.2));c+=(fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))-.5)/255.;o=vec4(c,1.);}`;

// asking for the graphics card is slow by itself, so it is a step of its own
export const card = canvas => { const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: true, stencil: false, failIfMajorPerformanceCaveat: true, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: 'high-performance' }), i = gl?.getExtension('WEBGL_debug_renderer_info'); return gl && /swiftshader|llvmpipe|software|basic render/i.test(gl.getParameter(i ? i.UNMASKED_RENDERER_WEBGL : gl.RENDERER)) ? null : gl; }; // drawn by the processor, it would freeze the page
export class Matter {
  constructor(canvas, { calm = false, context } = {}) {
    const R = this.r = new T.WebGLRenderer({ canvas, context, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false });
    const gl = R.getContext();
    if (!gl.getExtension('EXT_color_buffer_float') ) throw new Error('float targets unavailable');
    gl.getExtension('EXT_float_blend'); gl.getExtension('OES_texture_float_linear');
    R.autoClear = false; R.sortObjects = false; R.toneMapping = T.NoToneMapping; R.outputColorSpace = T.LinearSRGBColorSpace;
    this.calm = calm; this.time = 0; this.conf = 1; this.top = 3; this.canvas = canvas;
    this.fs = new T.Mesh(new T.BufferGeometry().setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)));
    this.fs.frustumCulled = false; this.fsScene = new T.Scene(); this.fsScene.add(this.fs); this.dummy = new T.PerspectiveCamera();
    const rt = this.rt = (w, h, o) => new T.WebGLRenderTarget(w, h, { depthBuffer: false, minFilter: T.NearestFilter, magFilter: T.NearestFilter, type: T.FloatType, format: T.RGBAFormat, generateMipmaps: false, ...o });
    const lin = { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter };
    this.hA = rt(HRES, HRES, { ...lin, count: 2 }); this.hB = rt(HRES, HRES, { ...lin, count: 2 });
    this.sup = rt(SRES, SRES, { ...lin, minFilter: T.NearestFilter, magFilter: T.NearestFilter });
    this.env = rt(ENV, ENV, { ...lin, count: 2, depthBuffer: true });
    this.groups = Array.from({ length: GROUPS }, () => new T.Matrix4()); this.groupsPrev = this.groups.map(m => m.clone());
    this.tints = Array.from({ length: GROUPS }, () => new T.Vector4(0, 0, 0, 0));
    const u = this.u = {
      tP: { value: null }, tV: { value: null }, tC: { value: null }, tTar: { value: null }, tKol: { value: null }, tH: { value: this.hA.textures[0] }, tCol: { value: this.hA.textures[1] }, tS: { value: this.sup.texture }, tShadow: { value: null },
      uG: { value: this.groups }, uGp: { value: this.groupsPrev }, uTint: { value: this.tints }, uDt: { value: 1 / 60 }, uTime: { value: 0 }, uWave: { value: 0 }, uRel: { value: 2 }, uConf: { value: 1 }, uR: { value: 1 }, uVol: { value: 1 }, uTop: { value: 3 }, uAsh: { value: 0 }, uBreak: { value: 0 }, uGather: { value: 0 }, uHold: { value: 0 }, uBed: { value: new T.Vector2(6, 3.4) }, uFrac: { value: 1 }, uN: { value: 1 }, uRs: { value: 1 }, uEnv: { value: ENV }, tEnv: { value: this.env.textures[0] }, tEnvD: { value: this.env.textures[1] }, uF0: { value: new T.Vector3(0, 1, 9) }, uF1: { value: new T.Vector3(-1, 0, 13) }, uCalm: { value: calm ? 1 : 0 }, uSeed: { value: 0 }, uThink: { value: 0 },
      uW: { value: 1 }, uBall: { value: new T.Vector4(0, 1, 0, 0) }, uBallV: { value: new T.Vector3() }, uBurst: { value: new T.Vector4() }, uPt: { value: 3.2 }, uTaps: { value: 9 },
      uView: { value: new T.Matrix4() }, uProj: { value: new T.Matrix4() }, uPI: { value: new T.Matrix4() }, uLight: { value: new T.Matrix4() }, uSoft: { value: .085 }, uPx: { value: 1 }, uLpx: { value: 1 },
      uSun: { value: new T.Vector3(-.74, .56, .42).normalize() }, uEye: { value: new T.Vector3() }, uCamR: { value: new T.Vector3() }, uCamU: { value: new T.Vector3() }, uCamF: { value: new T.Vector3() },
      uSunC: { value: new T.Vector3(1.62, 1.50, 1.30) }, uSkyC: { value: new T.Vector3(.40, .47, .56) }, uGndC: { value: new T.Vector3(.30, .29, .27) }, uGround: { value: new T.Vector3(.70, .725, .73) }, uFar: { value: new T.Vector3(.83, .86, .87) },
      uSpin: { value: new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1]) }, uKd: { value: 1 }, uRes: { value: new T.Vector2() }, uExp: { value: .93 }, uAo: { value: .95 }, tD: { value: null }, tI: { value: null }, tA: { value: null }, t0: { value: null }, t1: { value: null }, uD: { value: new T.Vector2() },
    };
    const mat = (v, f, o = {}) => new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: v, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false, blending: T.NoBlending, ...o });
    const add = { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendEquation: T.AddEquation };
    this.m = {
      sim: mat(FSQ, SIM), blur: mat(FSQ, BLUR_F), ao: mat(FSQ, AO_F), out: mat(FSQ, OUT_F),
      splat: mat(SPLAT_V, SPLAT_F, add), sup: mat(SUP_V, SUP_F, { ...add, blendEquation: T.MaxEquation }),
      grain: mat(GRAIN_V, GRAIN_F, { depthTest: true, depthWrite: true }), gsh: mat(GSH_V, GSH_F, { depthTest: true, depthWrite: true }),
      env: mat(ENV_V, ENV_F, { depthTest: true, depthWrite: true }), cord: mat(MESH_V, CORD_F, { depthTest: true, depthWrite: true }),
      ground: mat(MESH_V, GROUND_F, { depthTest: true, depthWrite: true }), ball: mat(MESH_V, BALL_F, { depthTest: true, depthWrite: true }), lmesh: mat(LIGHTV, GSH_F.replace('vec2 q=gl_PointCoord*2.-1.;if(dot(q,q)>1.)discard;', ''), { depthTest: true, depthWrite: true }),
    };
    this.m.seed = mat(FSQ, SEED_F); this.pts = new T.Points(new T.BufferGeometry(), this.m.grain); this.pts.frustumCulled = false; this.ptScene = new T.Scene(); this.ptScene.add(this.pts);
    this.scene = new T.Scene();
    this.ground = new T.Mesh(new T.PlaneGeometry(160, 160).rotateX(-Math.PI / 2), this.m.ground); this.ground.frustumCulled = false;
    this.ball = new T.Mesh(new T.SphereGeometry(1, 72, 48), this.m.ball); this.ball.frustumCulled = false; this.ballScene = new T.Scene(); this.ballScene.add(this.ball);
    this.cord = new T.Mesh(new T.CylinderGeometry(.021, .021, 30, 8, 1), this.m.cord); this.cord.frustumCulled = false; this.slack = 1; this.ballScene.add(this.cord);
    this.scene.add(this.ground);
    this.spin = new T.Quaternion(); this.ballPos = new T.Vector3(6.5, .55, 3); this.ballVel = new T.Vector3(); this.ballTarget = new T.Vector3(6.5, .55, 3); this.ballR = .55; this.ballOn = !calm; this.held = false;
    this.cam = new T.PerspectiveCamera(24, 1, 1, 160); this.view = { az: 0, el: .5, dist: 24, tx: 0, ty: 1, tz: 0, ox: 0, oy: 0, sa: -1.12, se: .52 }; this.goal = { ...this.view };
    const L = new T.OrthographicCamera(-13, 13, 13, -13, 1, 50), s = u.uSun.value; L.position.set(1 + s.x * 25, s.y * 25, s.z * 25); L.lookAt(1, 0, 0); L.updateMatrixWorld(); this.sunCam = L; this.setSun(this.view.sa, this.view.se);
    this.par = { x: 0, y: 0 }; this.px = this.py = 0; this.quality = 1; this.frame = 0; this.broke = -99; this.active = 0;
  }
  // how much of everything: grains, pixels, shadow. The programs stay, so changing it costs no compiling.
  level({ size, dpr, taps, shadow }) {
    const u = this.u, dead = [this.sA, this.sB, this.none, this.shadow]; this.size = size; this.n = size * size; this.dpr = dpr; this.grain = .0215 * Math.sqrt(409600 / this.n);
    this.sA = this.rt(size, size, { count: 3 }); this.sB = this.rt(size, size, { count: 3 }); for (const s of [this.sA, this.sB]) s.textures[1].type = s.textures[2].type = T.HalfFloatType;
    this.none = this.rt(size, size, { count: 2 }); this.none.textures[1].type = T.UnsignedByteType; this.shadow = this.rt(shadow, shadow, { type: T.UnsignedByteType, depthBuffer: true, depthTexture: new T.DepthTexture(shadow, shadow, T.UnsignedIntType) });
    u.tShadow.value = this.shadow.depthTexture; u.uR.value = this.grain; u.uVol.value = Math.pow(this.grain * 1.75, 3) / (DOMAIN / HRES) ** 2; u.uN.value = this.n; u.uW.value = size; u.uLpx.value = shadow / 26; u.uKd.value = 409600 / this.n; u.uTaps.value = taps;
    this.pts.geometry.dispose(); const pg = this.pts.geometry = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(new Uint8Array(this.n * 3), 3)); pg.setDrawRange(0, this.n);
    this.count = this.n; this.stale = true; this.frame = 0; for (const d of dead) { d?.depthTexture?.dispose(); d?.dispose(); } this.seed(); this.resize(true); this.setQuality(this.quality);
  }
  // the first grains hang above the ground, already falling. Drawn by the graphics card, so nothing waits for it.
  seed() { const u = this.u; u.uSeed.value = 0; this.pass(this.m.seed, this.sA); u.uSeed.value = 1; this.pass(this.m.seed, this.none); this.setTargets({ tar: this.none.textures[0], kol: this.none.textures[1], top: 1 }); }
  // compile everything before it is needed, one program at a time, so the page can still answer a tap in between
  async compile() {
    const rest = () => new Promise(r => setTimeout(r)), g = this.fs.geometry, all = Object.values(this.m), one = m => { const s = new T.Scene(), o = new T.Mesh(g, m); o.frustumCulled = false; s.add(o); return s; }, scenes = all.map(one), tiny = this.rt(1, 1, { type: T.HalfFloatType });
    for (const s of scenes) { this.r.compile(s, this.dummy); await rest(); } for (const s of scenes) await this.r.compileAsync(s, this.dummy); await rest(); for (const s of scenes) { this.r.setRenderTarget(tiny); this.r.render(s, this.dummy); await rest(); } tiny.dispose(); this.r.setRenderTarget(null);
  }
  // Real frames, timed until the graphics card says it has finished them. Nothing waits: it asks again between other work.
  async clock(frames) {
    const gl = this.r.getContext(), ch = new MessageChannel(), tick = () => new Promise(r => { ch.port1.onmessage = r; ch.port2.postMessage(0); }), t0 = performance.now();
    for (let i = 0; i < frames; i++) { if (i) await tick(); this.step(1 / 60); this.stale = true; await tick(); this.render(); } const f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush();
    for (;;) { await tick(); const s = gl.clientWaitSync(f, 0, 0); if (s === gl.ALREADY_SIGNALED || s === gl.CONDITION_SATISFIED) break; if (s === gl.WAIT_FAILED || gl.isContextLost()) { gl.deleteSync(f); return 1e4; } if (performance.now() - t0 > 4000) break; } gl.deleteSync(f); ch.port1.close(); return (performance.now() - t0) / frames;
  }
  // a finished shape goes to the graphics card a strip at a time, so no single frame pays for all of it
  async load(d) {
    const N = this.size, gl = this.r.getContext(), S = this.r.state, out = { ...d }; if (d.tar.length !== N * N * 4) throw new Error('made for another size');
    for (const [k, type] of [['tar', T.FloatType], ['kol', T.UnsignedByteType]]) {
      const t = new T.DataTexture(null, N, N, T.RGBAFormat, type); t.minFilter = t.magFilter = T.NearestFilter; t.generateMipmaps = false; t.source.dataReady = false; t.needsUpdate = true; this.r.initTexture(t); const H = this.r.properties.get(t).__webglTexture, strip = Math.ceil(N / Math.max(1, Math.ceil(d[k].byteLength / 2.4e6)));
      for (let y = 0; y < N; y += strip) { const h = Math.min(strip, N - y); S.bindTexture(gl.TEXTURE_2D, H); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, N, h, gl.RGBA, type === T.FloatType ? gl.FLOAT : gl.UNSIGNED_BYTE, d[k], y * N * 4); S.unbindTexture(); if (y + h < N) await new Promise(r => setTimeout(r, 6)); }
      if (this.keep) t.userData = { data: d[k] }; out[k] = t; // kept only for the tests
    }
    return out;
  }
  setTargets(s, keep) { this.u.tTar.value = s.tar; this.u.tKol.value = s.kol; this.u.uTop.value = s.top; if (s.pick) this.setPick(s.pick); this.marks = s.marks; if (!keep) this.groups.forEach((g, i) => { g.identity(); this.groupsPrev[i].identity(); this.tints[i].set(0, 0, 0, 0); }); }
  pass(m, target) { this.fs.material = m; this.r.setRenderTarget(target); this.r.render(this.fsScene, this.dummy); }
  points(m, target, clear, n = this.n) { this.pts.geometry.setDrawRange(0, n); this.pts.material = m; this.r.setRenderTarget(target); if (clear) this.r.clear(true, true, false); this.r.render(this.ptScene, this.dummy); }
  // A phone's address bar comes and goes: a small change of height alone is not worth new buffers.
  resize(force) {
    const w = this.canvas.clientWidth || innerWidth, h = this.canvas.clientHeight || innerHeight; if (!force && w === this.w && Math.abs(h - this.h) < (matchMedia('(pointer: coarse)').matches ? this.h * .22 : 1)) return false; const d = Math.min(devicePixelRatio || 1, this.dpr); this.w = w; this.h = h;
    this.r.setPixelRatio(d); this.r.setSize(w, h, false); const W = Math.round(w * d), H = Math.round(h * d);
    this.main?.depthTexture.dispose(); this.main?.dispose(); this.aoT?.dispose();
    this.main = new T.WebGLRenderTarget(W, H, { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: true, depthTexture: new T.DepthTexture(W, H, T.UnsignedIntType) });
    this.aoT = new T.WebGLRenderTarget(W >> 1, H >> 1, { type: T.UnsignedByteType, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false });
    this.cam.aspect = w / h; this.W = W; this.H = H; this.fit(); this.dirty = true; return true;
  }
  setSun(a, e) { const L = this.sunCam, s = this.u.uSun.value.set(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)); L.position.copy(s).multiplyScalar(26); L.lookAt(0, 0, 0); L.updateMatrixWorld(); this.u.uLight.value.multiplyMatrices(L.projectionMatrix, L.matrixWorldInverse); }
  // quality is one number from 0 to 1. Grains go first, a sliver at a time, and the ones left grow to cover; then pixels.
  setQuality(q) { this.quality = q; const f = this.u.uFrac.value = .5 + .5 * Math.min(1, Math.max(0, (q - .35) / .65)); this.count = Math.floor(this.n * f); const s = .58 + .42 * Math.min(1, q / .6); if (Math.abs(s - this.u.uRs.value) > .004 || s === 1) { this.u.uRs.value = s; this.fit(); } this.dirty = true; }
  fit() { const s = this.u.uRs.value, w = Math.round(this.W * s), h = Math.round(this.H * s); this.main.viewport.set(0, 0, w, h); this.aoT.viewport.set(0, 0, w >> 1, h >> 1); this.u.uRes.value.set(w, h); }
  get detail() { return +(this.quality ?? 1).toFixed(2); }
  snapCam() { Object.assign(this.view, this.goal); }
  place(c, v, az, el) {
    c.position.set(v.tx + Math.sin(az) * Math.cos(el) * v.dist, v.ty + Math.sin(el) * v.dist, v.tz + Math.cos(az) * Math.cos(el) * v.dist); c.lookAt(v.tx, v.ty, v.tz);
    c.updateProjectionMatrix(); c.projectionMatrix.elements[8] = -v.ox; c.projectionMatrix.elements[9] = -v.oy; c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); c.updateMatrixWorld();
  }
  camera(dt) {
    const v = this.view, g = this.goal, k = 1 - Math.exp(-dt * 2.1); let mv = 0; for (const q in g) { const s = (g[q] - v[q]) * k; v[q] += s; mv += Math.abs(s); }
    const kp = 1 - Math.exp(-dt * 5), dx = (this.par.x - this.px) * kp, dy = (this.par.y - this.py) * kp; this.px += dx; this.py += dy; mv += Math.abs(dx) + Math.abs(dy); this.moving = mv;
    this.setSun(v.sa, v.se); const c = this.cam; this.place(c, v, v.az + this.px * .07, v.el - this.py * .035);
    const u = this.u; u.uView.value.copy(c.matrixWorldInverse); u.uProj.value.copy(c.projectionMatrix); u.uPI.value.copy(c.projectionMatrixInverse); u.uEye.value.copy(c.position);
    const e = c.matrixWorld.elements; u.uCamR.value.set(e[0], e[1], e[2]); u.uCamU.value.set(e[4], e[5], e[6]); u.uCamF.value.set(-e[8], -e[9], -e[10]);
    u.uPx.value = this.H * u.uRs.value / 2 / Math.tan(c.fov * Math.PI / 360);
  }
  // where a point of the screen will meet the ground once the camera has settled
  floorAt(x, y) {
    const c = this._gc ??= new T.PerspectiveCamera(24, 1, 1, 160), g = this.goal; c.aspect = this.w / this.h; this.place(c, g, g.az, g.el);
    const o = c.position, d = new T.Vector3(x / this.w * 2 - 1, 1 - y / this.h * 2, .5).applyMatrix4(c.projectionMatrixInverse).applyMatrix4(c.matrixWorld).sub(o).normalize(); if (d.y > -.02) return null; const t = -o.y / d.y; return [o.x + d.x * t, o.z + d.z * t];
  }
  // loose sand stays on the far side of a line drawn on the screen from a to b
  fence(i, a, b, inside) {
    const p = a && this.floorAt(...a), q = b && this.floorAt(...b), u = this.u[i ? 'uF1' : 'uF0'].value; if (!p || !q) return u.set(0, 1, 40);
    let nx = q[1] - p[1], nz = p[0] - q[0]; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; if (nx * (inside[0] - p[0]) + nz * (inside[1] - p[1]) > 0) { nx = -nx; nz = -nz; } u.set(nx, nz, nx * p[0] + nz * p[1]);
  }
  // What is under this point of the screen? A few thousand grains of the finished shape stand in for all of it.
  // The first ones the line of sight meets are what a hand would touch; if there are none, it is the ground.
  reach(x, y) {
    const o = this.cam.position, d = this._d ??= new T.Vector3(), R = this.ballR, k = this.pick, out = this._hit ??= { x: 0, y: 0, z: 0, on: false };
    d.set(x / this.w * 2 - 1, 1 - y / this.h * 2, .5).applyMatrix4(this.cam.projectionMatrixInverse).applyMatrix4(this.cam.matrixWorld).sub(o).normalize();
    const tg = d.y < -1e-3 ? (R * .6 - o.y) / d.y : 1e9; let near = tg; const T0 = this._t ??= [];
    T0.length = 0;
    if (k) {
      const n = k.length / 4, r2 = .19 * .19;
      for (let i = 0; i < n; i++) {
        const w = this.world, a = w[i * 3] - o.x, b = w[i * 3 + 1] - o.y, c = w[i * 3 + 2] - o.z; if (w[i * 3 + 1] < -.1) continue;
        const t = a * d.x + b * d.y + c * d.z; if (a * a + b * b + c * c - t * t < r2) { T0.push(t); if (t < near) near = t; }
      }
    }
    out.on = near < tg; let t = near; if (out.on) { let s = 0, m = 0; for (const q of T0) if (q < near + .3) { s += q; m++; } t = s / m + .2; }
    if (t > 1e8) t = o.length() + 6;
    out.x = o.x + d.x * t; out.y = o.y + d.y * t; out.z = o.z + d.z * t;
    const b = this.box; if (b) { out.x = Math.min(b.x1 + 3.4, Math.max(b.x0 - 3.4, out.x)); out.z = Math.min(b.z1 + 4.2, Math.max(b.z0 - 1.5, out.z)); }
    out.y = this.lift && out.on ? Math.max(R, out.y) : R; return out;
  }
  // keep the stand-in grains where the moving parts are, and count what the ball has knocked down
  track(dt) {
    const k = this.pick; if (!k) return; const n = k.length / 4, w = this.world, m = this.downAt, p = this.ballPos, R = this.ballR + .06, hit = this.u.uBreak.value > .5, t = this.time; let down = 0, fresh = 0;
    for (let i = 0; i < n; i++) {
      const e = this.groups[k[i * 4 + 3]].elements, x = k[i * 4], y = k[i * 4 + 1], z = k[i * 4 + 2], X = e[0] * x + e[4] * y + e[8] * z + e[12], Y = e[1] * x + e[5] * y + e[9] * z + e[13], Z = e[2] * x + e[6] * y + e[10] * z + e[14];
      w[i * 3] = X; w[i * 3 + 1] = Y; w[i * 3 + 2] = Z;
      if (hit && Y > p.y - R && (X - p.x) ** 2 + (Z - p.z) ** 2 < R * R) { if (t - m[i] > 2) fresh++; m[i] = t; } if (t - m[i] < 5.5) down++;
    }
    this.down = down / n; this.hits = (this.hits || 0) + fresh / n;
  }
  setPick(k) {
    this.pick = k; const n = k.length / 4; this.world = new Float32Array(n * 3); this.downAt = new Float32Array(n).fill(-99); this.down = 0;
    const b = this.box = { x0: 9, x1: -9, z0: 9, z1: -9 }; this.track(0); const w = this.world; for (let i = 0; i < n; i++) { if (w[i * 3 + 1] < 0) continue; b.x0 = Math.min(b.x0, w[i * 3]); b.x1 = Math.max(b.x1, w[i * 3]); b.z0 = Math.min(b.z0, w[i * 3 + 2]); b.z1 = Math.max(b.z1, w[i * 3 + 2]); }
  }
  // a heavy ball on a floor: a hand pulls it along the ground, gravity does the rest. Only scenes with tall things may lift it.
  stepBall(dt) {
    const p = this.ballPos, v = this.ballVel, t = this.ballTarget, R = this.ballR, on = this.ballOn, h = this.held;
    if (h && this.hand) { const q = this.reach(this.hand.x, this.hand.y); t.set(q.x, q.y, q.z); }
    else if (!h && this.path?.length) { t.set(...this.path[0]); if (Math.hypot(t.x - p.x, t.z - p.z) < (this.path.length > 1 ? .5 : .05)) this.path.shift(); }
    const k = h ? 64 : 30, c = h ? 14 : 9; let ax = (t.x - p.x) * k, az = (t.z - p.z) * k; const al = Math.hypot(ax, az), lim = h ? 150 : 34; if (al > lim) { ax *= lim / al; az *= lim / al; }
    v.x = (v.x + ax * dt) / (1 + c * dt); v.z = (v.z + az * dt) / (1 + c * dt);
    if (h && this.lift && t.y > R + .02) v.y = (v.y + Math.max(-90, Math.min(90, (t.y - p.y) * 60)) * dt) / (1 + 13 * dt); else v.y -= 20 * dt;
    const sp = Math.hypot(v.x, v.z), top = h ? 15 : 7; if (sp > top) { v.x *= top / sp; v.z *= top / sp; }
    p.addScaledVector(v, dt); if (p.y < R) { p.y = R; if (v.y < 0) v.y = v.y < -1.5 ? -v.y * .2 : 0; }
    const s2 = Math.hypot(v.x, v.z); if (s2 > 1e-4) this.spin.premultiply((this._q ??= new T.Quaternion()).setFromAxisAngle((this._ax ??= new T.Vector3()).set(v.z / s2, 0, -v.x / s2), s2 * dt / R));
    const up = h && this.lift && t.y > R + .02 ? 0 : 1; this.slack += (up - this.slack) * (1 - Math.exp(-dt * (up ? 5 : 14))); this.cord.visible = on && this.slack < .985; this.cord.position.set(p.x, p.y + R * .96 + 15 + this.slack * 16, p.z); this.cord.updateMatrixWorld();
    this.ball.position.copy(p); this.ball.scale.setScalar(on ? R : 1e-4); this.ball.quaternion.copy(this.spin); this.ball.updateMatrixWorld();
    const m = (this._m ??= new T.Matrix4()).makeRotationFromQuaternion((this._qi ??= new T.Quaternion()).copy(this.spin).invert()).elements; (this.spinM ??= new Float32Array(9)).set([m[0], m[1], m[2], m[4], m[5], m[6], m[8], m[9], m[10]]);
    this.speed = v.length(); this.u.uHold.value = on && h ? 1 : 0; this.u.uBreak.value = on && (h || this.speed > .25) ? 1 : 0; this.u.uSpin.value = this.spinM; this.u.uBall.value.set(p.x, p.y, p.z, on ? R : 0); this.u.uBallV.value.copy(v);
  }
  // is anything in the sand still going on?
  get busy() { let g = false; for (let i = 0; i < GROUPS && !g; i++) { const a = this.groups[i].elements, b = this.groupsPrev[i].elements; for (let k = 0; k < 16; k++) if (Math.abs(a[k] - b[k]) > 1e-5) { g = true; break; } } if (g || this.held || this.speed > .02 || this.conf < .995 || this.slack < .98 || this.u.uBurst.value.w > 0) this.active = this.time; if (this.time - this.broke < 7.5) return true; return this.time - this.active < 1.6; }
  wake(s = 0) { this.active = this.time + s; this.dirty = true; }
  step(dt) {
    const u = this.u, r = this.r, half = this.n >> 1; this.time += dt; u.uTime.value = this.time; u.uDt.value = dt; u.uConf.value = this.conf; this.frame++;
    this.track(dt); this.stepBall(dt); if (u.uBreak.value) this.broke = this.time;
    const A = this.sA, B = this.sB; u.tP.value = A.textures[0]; u.tV.value = A.textures[1]; u.tC.value = A.textures[2];
    this.pass(this.m.sim, B); this.sA = B; this.sB = A; u.tP.value = B.textures[0]; u.tV.value = B.textures[1]; u.tC.value = B.textures[2];
    this.groups.forEach((g, i) => this.groupsPrev[i].copy(g)); u.uBurst.value.w = 0; r.setClearColor(0, 0);
    if (this.time - this.broke < 1.5) { this.points(this.m.sup, this.sup, true, half); this.supOn = true; } else if (this.supOn) { r.setRenderTarget(this.sup); r.clear(true, false, false); this.supOn = false; }
    if (this.frame & 1 || this.frame < 4) {
      this.points(this.m.splat, this.hA, true, half);
      u.t0.value = this.hA.textures[0]; u.t1.value = this.hA.textures[1]; u.uD.value.set(1 / HRES, 0); this.pass(this.m.blur, this.hB);
      u.t0.value = this.hB.textures[0]; u.t1.value = this.hB.textures[1]; u.uD.value.set(0, 1 / HRES); this.pass(this.m.blur, this.hA);
    }
    this.stale = true;
  }
  render() {
    const u = this.u, r = this.r, half = this.n >> 1, sunKey = this.view.sa + this.view.se * 9; if (Math.abs(sunKey - (this._sk ?? 99)) > 1e-4) { this.stale = true; this._sk = sunKey; }
    if (this.stale) {
      r.setClearColor(0xffffff, 1); this.points(this.m.gsh, this.shadow, true, half);
      if (this.ballOn) { this.ball.material = this.cord.material = this.m.lmesh; r.render(this.ballScene, this.dummy); this.ball.material = this.m.ball; this.cord.material = this.m.cord; r.setClearColor(0, 0); this.points(this.m.env, this.env, true, this.n >> 2); }
      this.stale = false;
    }
    r.setClearColor(this._far ??= new T.Color(.83, .86, .87), 1); r.setRenderTarget(this.main); r.clear(true, true, false);
    if (this.ballOn) r.render(this.ballScene, this.cam);
    this.pts.geometry.setDrawRange(0, this.count); this.pts.material = this.m.grain; r.render(this.ptScene, this.cam); r.render(this.scene, this.cam);
    u.tD.value = this.main.depthTexture; this.pass(this.m.ao, this.aoT);
    u.tI.value = this.main.texture; u.tA.value = this.aoT.texture; this.pass(this.m.out, null); this.dirty = false;
  }
  // The renderer frees its own things only. Buffers, shapes and programs are ours to give back.
  dispose() {
    for (const t of [this.sA, this.sB, this.none, this.shadow, this.main, this.aoT, this.hA, this.hB, this.sup, this.env]) { t?.depthTexture?.dispose(); t?.dispose(); }
    this.u.tTar.value?.dispose(); this.u.tKol.value?.dispose(); for (const o of [this.fs, this.pts, this.ground, this.ball, this.cord]) o.geometry.dispose(); for (const m of Object.values(this.m)) m.dispose(); this.r.dispose();
  }
}
