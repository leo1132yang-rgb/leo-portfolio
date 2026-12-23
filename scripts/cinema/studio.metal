#include <metal_stdlib>
using namespace metal;
typedef float2 V;
typedef float3 C;
typedef texture2d<float> Ink;
constant float P=3.141592654;
constant float T=6.283185307;
inline float sm(float a,float b,float x){float y=saturate((x-a)/(b-a));return y*y*(3.-2.*y);}
inline float sq(float x){return x*x;}
inline float glow(float x){return exp(-x*x);}
inline float hash(V p){
 float3 q=fract(p.xyx*C(.1031,.1030,.0973));
 q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
inline float grain2(V p){
 V f=fract(p);p=floor(p); f=f*f*(3.-2.*f);
 return mix(mix(hash(p),hash(p+V(1,0)),f.x),mix(hash(p+V(0,1)),hash(p+1.),f.x),f.y);
}
inline float fb(V p){return grain2(p)*.55+grain2(p*2.4)*.27+grain2(p*5.8)*.12+grain2(p*12.2)*.06;}
inline V rot(V p,float a){return V(p.x*cos(a)-p.y*sin(a),p.x*sin(a)+p.y*cos(a));}
inline float box(V p,V b){V q=abs(p)-b;return length(max(q,0.))+min(0.,max(q.x,q.y));}
inline float cube(C p,C b,float r){
 C q=abs(p)-b+r;return length(max(q,0.))+min(0.,max(q.x,max(q.y,q.z)))-r;
}
inline float drum(C p,float r,float h,float bevel){return box(V(length(p.xy),p.z),V(r,h)-bevel)-bevel;}
inline float line(V p,V a,V b){V d=b-a;return length(p-a-d*saturate(dot(p-a,d)/dot(d,d)));}
inline float printAt(Ink font,int index,V p,V size,float lod=0.8){
 V uv=p/size;
 if(max(abs(uv.x),abs(uv.y))>.504)return 0.;
 constexpr sampler samp(coord::normalized,address::clamp_to_edge,filter::linear,mip_filter::linear);
 return font.sample(samp,V(.5+uv.x,(float(index)+.5-uv.y)/32.),level(lod)).r;
}
inline float soft(float d,float aa=.001){return sm(aa,-aa,d);}
inline V nearPair(V a,V b){return a.x<b.x?a:b;}
inline float bar(float a,float w,float edge){return sm(w+edge,w-edge,abs(a));}
inline float light(C r,C l,float n){return pow(max(dot(r,normalize(l)),0.),n);}
inline C studio(C r,float a){
 r.xz=rot(r.xz,a);
 float u=atan2(r.x,r.z),v=r.y;
 float f=bar(u+1.,.21,.07)*bar(v,.85,.06)+bar(v-.76,.1,.045)*bar(u,.92,.35)*.64+
 .75*bar(u-1.43,.045,.025)+.75*bar(u-.36,.61,.1)*bar(v+.58,.08,.014);
 return C(.047,.067,.09)+C(.92,.98,1.05)*f+C(.38,.47,.57)*sq(.5+.5*cos(6.*u-2.*v))+
 C(1.,.76,.51)*light(r,C(-.2,.25,-1),15.)*1.45;
}
struct Ray {C o,d;};
inline Ray camera(V uv,C center,float dist,float lens,float az,float el,float roll){
 C back=C(sin(az)*cos(el),sin(el),cos(az)*cos(el));
 C right=normalize(cross(C(0,1,0),back)),up=cross(back,right);
 uv=rot(uv,roll);
 return {center+dist*back,normalize(right*uv.x+up*uv.y-back*lens)};
}

// The shutter tracks a camera in world space. The fourth channel stores a signed
// circle of confusion in units of frame height, independent of export resolution.
inline float ramp(float t,float a,float b){
 float f=saturate((t-a)/(b-a));return f*(.18+.82*f*(3.-2.*f));
}
inline float outExpo(float x){x=1.-saturate(x);return 1.-x*x*x;}
inline float coc(Ray ray,C pt,C focus,float scale){
 C axis=normalize(focus-ray.o);
 return clamp(dot(axis,pt-focus)*scale,-.027,.027);
}
inline C spherical(C rgb,float d){
 return rgb*mix(.36,1.,sm(-.1,.94,d));
}
inline C filmic(C c,float fade){
 // Soft knee for specular highlights, preserve the hue in the shoulder.
 c=max(c,0.);
 float peak=max(c.x,max(c.y,c.z));
 float roll=peak<.77?peak:.77+.225*(1.-exp((.77-peak)*4.44));
 C v=c*(roll/max(peak,.00001));
 return mix(v,C(roll),.80*sm(.95,2.44,peak))*fade;
}
inline float smin(float a,float b,float k){
 float d=max(k-abs(a-b),0.);return min(a,b)-d*d*.25/k;
}
inline V polarRepeat(V xy,float n){
 float a=T/n;float t=round(atan2(xy.y,xy.x)/a);return rot(xy,-a*t);
}
inline C vectorMetal(C n,C rd,C tint,float sweep,float rough){
 C r=reflect(rd,n);r.xz=rot(r.xz,sweep);
 float u=atan2(r.x,r.z),v=r.y;
 float k=rough+.004;
 float a=bar(u+.81,.226,k+.046)*bar(v-.09,.81,.13);
 float b=bar(u-1.34,.042,k*.65)*bar(v,.91,.1);
 float c=bar(v-.644,.125,.057+k*.7)*bar(u+.25,1.6,.3);
 float d=bar(u+2.22,.45,.15+k);
 float edge=pow(1.-saturate(-dot(n,rd)),4.);
 float softbox=glow((u-.27)/(.38+rough))*glow((v+.5)/.41);
 C reflection=C(.052,.063,.081)+C(.66,.75,.88)*(.07+.16*sin(u*3.+v*2.)+.24*sq(sin(v*6.-u)));
 reflection+=C(1.,.99,.96)*(a*1.46+b*1.57+c*.92+softbox*.78);
 reflection+=C(.78,.89,1.12)*(d*1.14+bar(v+.7,.045,.03+k)*.58);
 reflection+=C(.91,.67,.44)*light(r,C(.79,.08,-.62),22.)*1.41;
 return max(C(.034),reflection)*mix(tint,C(1.),edge*.69)+edge*.21;
}
