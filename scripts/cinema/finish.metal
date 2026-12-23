kernel void mainImage(texture2d<float,access::write> frame [[texture(0)]],Ink font [[texture(1)]],
#ifdef JIANGXI
 Ink live [[texture(2)]], Ink plate [[texture(3)]], Ink stone [[texture(4)]], Ink relief [[texture(5)]], Ink normalMap [[texture(6)]],
#endif
 constant uint4 &cfg [[buffer(0)]],uint2 gid [[thread_position_in_grid]]){
 V res=V(cfg.xy); C sum=0.;float blur=0.;
 for(uint i=0;i<cfg.w;i++){
   // Rotated subpixel sampling and a 165 degree shutter. Do not straddle an edit.
   V sub=fract(V(.125,.375)+float(i)*V(.754877666,.569840296));
   if(cfg.w==1)sub=.5;
   V uv=(V(gid)+sub-res*.5)/res.y;uv.y=-uv.y;
   float t=(float(cfg.z)+(float(i)+.5)/float(cfg.w)*.4583)/30.;
   float b=0.;
#ifdef JIANGXI
   C color=scene(uv,t,font,live,plate,stone,relief,normalMap,b);
#else
   C color=scene(uv,t,font,b);
#endif
   sum+=clamp(color,0.,4.);
   blur+=b;
 }
 frame.write(float4(sum,blur)/float(cfg.w),gid);
}
inline float high(C x){return max(max(x.r,x.g),x.b);}
kernel void grade(texture2d<float> frame [[texture(0)]],constant uint4 &cfg [[buffer(0)]],device uchar4 *pixels [[buffer(1)]],uint2 gid [[thread_position_in_grid]]){
 constexpr sampler s(coord::normalized,address::clamp_to_edge,filter::linear);
 V size=V(cfg.xy),uv=(V(gid)+.5)/size, aspect=V(size.y/size.x,1.);
 float4 src=frame.sample(s,uv,level(0));
 C col=src.rgb; float r=abs(src.a);
 if(r*size.y>.48){
   // Aperture gather. Reject a soft background bleeding over a focused silhouette.
   C sum=col;float weights=1.;
   V unit=rot(V(1,0),T*hash(V(gid)));
#ifdef JIANGXI
   constexpr int apertureSamples=92;
#else
   constexpr int apertureSamples=44;
#endif
   for(int j=0;j<apertureSamples;j++){
     unit=rot(unit,2.39996323);
     float dist=sqrt((float(j)+.5)/float(apertureSamples));
     float4 b=frame.sample(s,uv+unit*dist*r*aspect,level(0));
     float w=1.+2.9*sm(.7,1.68,high(b.rgb));
     w*=.015+.985*sm(dist*r-.0017,dist*r+.0008,abs(b.a));
     sum+=b.rgb*w;weights+=w;
   }
   col=mix(col,sum/weights,sm(.46,1.2,r*size.y));
 }
 C bloom=0.;
 for(int i=0;i<20;i++){
   V offset=rot(V(.00044+.000122*float(i*i),0),float(i)*2.4);
   C x=frame.sample(s,uv+offset*aspect,level(0)).rgb;
   bloom+=max(x-.884,0.);
 }
 col+=bloom*C(.014,.010,.008);
 float n=hash(V(gid)+fract(cfg.z*.317)*177.)-.5;
#ifdef JIANGXI
 // The location footage has already been exposed and toned in-camera.
 if(cfg.z>=597){
   col=filmic(col*(1.-.26*dot(uv-.5,uv-.5)),1.);
 }
 col+=n*(.011+.008*sm(.8,.1,col.g));
#else
 col*=1.-.32*dot(uv-.5,uv-.5);
 col=filmic(col,1.)+n*.010;
#endif
 pixels[gid.x+gid.y*cfg.x]=uchar4(uchar3(saturate(col)*255.+.5),uchar(255));
}
