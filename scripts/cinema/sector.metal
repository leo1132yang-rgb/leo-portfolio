// The reference unit is the outer case radius. All mechanical clearances are
// measured along Z, including the separate raised hands and the applied indices.
V casing(C p,float split){
 float r=length(p.xy);
 V v=V(drum(p+C(0,0,.14),1.,.099,.036),1.);
 v=nearPair(v,V(drum(p+C(0,0,.233),.946,.045,.021),1.));
 v=nearPair(v,V(drum(p+C(0,0,.048),.981,.031,.008),2.));
 v=nearPair(v,V(drum(p-C(0,0,.002+split*.235),.89,.023,.008),8.));
 // Narrow crown with individual milled teeth between two retaining flanges.
 C stem=p-C(1.076,0,-.124);
 {
   float a=atan2(stem.y,stem.z);
   float b=.122+.006*sin(37.*a);
   v=nearPair(v,V(drum(stem.zyx,b,.065,.011),5.));
   v=nearPair(v,V(drum(stem.zyx,.105,.082,.008),5.));
   v=nearPair(v,V(drum(stem.zyx,.082,.09,.007),5.));
   v=nearPair(v,V(drum(p.zyx-C(-.124,0,.994),.109,.046,.008),2.));
 }
 // Shouldered lugs and tapering three-piece bracelet.
 C q=C(abs(p.x),abs(p.y),p.z);
 C k=q-C(.555,.963,-.118);
 k.yz=rot(k.yz,.37);
 k.x-=.073*k.y;
 v=nearPair(v,V(cube(k,C(.097,.265,.123),.026),1.));
 v=nearPair(v,V(drum(k.zyx-C(0,.173,0),.047,.111,.005),2.));
 {
   C b=q;
   b.z+=.147+.38*max(q.y-1.,0.)+.086*sq(q.y-1.);
   b.x*=1.+.093*max(0.,b.y-1.3);
   float by=b.y;
   b.y-=1.08+.261*clamp(round((b.y-1.08)/.261),0.,12.);
   b.z+=.25*sq(b.y);
   v=nearPair(v,V(cube(b-C(.344,0,0),C(.116,.128,.066),.022),6.));
   b.y=by-1.194-.261*clamp(round((by-1.194)/.261),0.,12.);
   v=nearPair(v,V(cube(b-C(0,0,.018),C(.221,.129,.068),.016),7.));
   v=nearPair(v,V(drum(C(b.z,b.y,b.x-.225),.045,.086,.004),1.));
   v=nearPair(v,V(cube(C(q.x,by-1.,q.z+.127),C(.452,.101,.054),.014),2.));
 }
 return v;
}
V dialShape(C p,float second){
 float r=length(p.xy);
 V v=V(drum(p,.898,.018,.005),3.);
 if(p.z<-.029)return v;
 // Hour indices in polished frames, with twin batons at 12.
 V q=polarRepeat(p.yx,12.);
 q.x-=.708;
 if(p.y>.58&&abs(p.x)<.18)q.y=abs(q.y)-.028;
 v=nearPair(v,V(cube(C(q,p.z-.032),C(.078,.019,.014),.004),10.));
 V h=rot(p.xy,-1.03);
 v=nearPair(v,V(cube(C(h-V(0,.181),p.z-.062),C(.043-.019*h.y,.277,.007),.003),11.));
 h=rot(p.xy,1.044);
 v=nearPair(v,V(cube(C(h-V(0,.295),p.z-.081),C(.031-.018*h.y,.385,.006),.003),12.));
 h=rot(p.xy,second);
 v=nearPair(v,V(cube(C(h-V(0,.315),p.z-.096),C(.006,.493,.004),.002),13.));
 v=nearPair(v,V(drum(C(h+V(0,.155),p.z-.096),.033,.005,.003),13.));
 v=nearPair(v,V(drum(p-C(0,0,.059),.054,.053,.009),14.));
 return v;
}
V face(C p,float split,float sec){
 V v=dialShape(p-C(0,0,.089+split*.54),sec);
 V q=V(length(p.xy),p.z-.077-split);
 v=nearPair(v,V(box(q-V(.951,0),V(.064,.129)-.015)-.015,4.));
 v=nearPair(v,V(box(q-V(.914,.124),V(.052,.024)-.009)-.009,2.));
 v=nearPair(v,V(box(q-V(.878,.084),V(.023,.048)-.008)-.008,4.));
 return v;
}
V body(C p,float split,float sec){
 return nearPair(casing(p,split),face(p,split,sec));
}
C normalCase(C p,float split,float sec){
 C d=C(.00028,0,0);
 return normalize(C(body(p+d,split,sec).x-body(p-d,split,sec).x,
  body(p+d.yxz,split,sec).x-body(p-d.yxz,split,sec).x,
  body(p+d.zyx,split,sec).x-body(p-d.zyx,split,sec).x));
}
float wheel(C p,float count,float spin){
 float r=length(p.xy);
 float a=atan2(p.x,p.y)+spin;
 float edge=.944+.047*clamp(sin(a*count)*1.83,-1.,1.);
 float d=max(r-edge,min(min(.815-r,r-.237),abs(sin(a*3.))*r*.333-.045));
 V q=V(d,abs(p.z)-.05)+.009;
 float v=length(max(q,0.))+min(0.,max(q.x,q.y))-.009;
 v=min(v,drum(p,.268,.078,.016));
 return v;
}
// Separate brass trains on different axles with steel posts and ruby bearings.
V movement(C p,float t){
 float r=length(p.xy);
 V v=V(drum(p+C(0,0,.075),.875,.033,.012),8.);
 v=nearPair(v,V(box(V(r-.846,p.z+.013),V(.026,.049)-.005)-.005,9.));
 for(int i=0;i<5;i++){
   float f=float(i);
   float rad=i==0?.397:i==1?.288:i==2?.194:i==3?.236:.149;
   V center=i==0?V(-.269,.228):i==1?V(.317,-.046):i==2?V(.391,.406):i==3?V(-.311,-.368):V(.051,-.486);
   float teeth=i==0?48.:i==1?34.:i==2?24.:i==3?28.:18.;
   C q=p-C(center,.007);
   float gear=wheel(q/rad,teeth,(i==1||i==3?-1.:1.)*t*16./teeth+f*.237)*rad;
   v=nearPair(v,V(gear,i==3?17.:9.));
   v=nearPair(v,V(drum(q,.059,.053,.009),15.));
 }
 V bolts=polarRepeat(rot(p.xy,.29),8.)-V(.772,0);
 v=nearPair(v,V(drum(C(bolts,p.z+.018),.036,.032,.006),16.));
 C b=p-C(.236,-.582,.014);
 b.xy=rot(b.xy,-.355);
 v=nearPair(v,V(cube(b,C(.334,.068,.032),.032),17.));
 return v;
}
C engineNormal(C p,float t){
 C d=C(.00024,0,0);
 return normalize(C(movement(p+d,t).x-movement(p-d,t).x,movement(p+d.yxz,t).x-
 movement(p-d.yxz,t).x,movement(p+d.zyx,t).x-movement(p-d.zyx,t).x));
}

C dialArt(V p,float t,float sec,float sweep,Ink font){
 float r=length(p),a=atan2(p.x,p.y);
 float az=a-sweep;
 float silk=pow(abs(cos(az)),7.);
 float fine=.8+.19*hash(V(floor(a*1495.),2.));
 float lum=.51+.43*cos(az*2.3-.7);
 C c=C(.009,.024,.033)+C(.094,.254,.309)*(.24+silk+lum*.53)*fine;
 float weave=sin(r*375.+sin(a*18.)*5.7);
 c+=C(.02,.028,.029)*weave*sm(.64,.57,r);
 c*=.73+.28*sm(.814,.28,r);
 c+=C(.45,.32,.205)*(bar(r-.617,.0018,.001)+bar(r-.796,.0018,.001));
 if(r>.794){
  c=C(.014,.028,.038)*(.88+silk);
  float total=a*60./T;
  float f=abs(fract(total+.5)-.5);
  c+=C(.73,.79,.83)*bar(f,.028,.011)*bar(r-.803,.013,.001);
  c+=C(.25,.29,.31)*bar(fract(total*4.+.5)-.5,.047,.019)*bar(r-.801,.007,.0007);
  float tick=round(total/5.);
  V u=rot(p,tick*T/12.)-V(0,.834);
  c+=C(.91,.91,.86)*printAt(font,7+(int(tick)+12)%12,u,V(.043,.023),1.42);
 }
 // Stepped, engine-turned register for running seconds.
 V q=p-V(0,-.383); float s=length(q),b=atan2(q.x,q.y);
 if(s<.217){
   c=C(.011,.025,.035)+C(.06,.123,.168)*(.56+.4*cos(b*2.+sweep));
   c*=.93+.25*sin(s*976.);
   c+=C(.83,.62,.359)*bar(s-.211,.004,.001)*(.41+.53*sq(cos(b+sweep)));
   c+=.58*bar(fract(b*60./T+.5)-.5,.054,.024)*bar(s-.173,.012,.001);
   c+=.4*bar(fract(b*12./T+.5)-.5,.029,.007)*bar(s-.16,.018,.001);
   V h=rot(q,1.66+t*T/60.);
   c=mix(c,C(1.25,.57,.225),soft(line(h,V(0,-.053),V(0,.174))-.004));
   c+=.74*bar(s-.013,.006,.002);
 }
 float d=box(p-V(.512,0),V(.074,.054));
 c=mix(c,C(.006),soft(d-.011));
 c+=C(.91,.79,.58)*bar(d-.008,.0025,.0016);
 c=mix(c,C(.806,.84,.79),soft(d+.004));
 c=mix(c,C(.033,.048,.056),printAt(font,2,p-V(.512,-.003),V(.079,.062),1.25));
 c+=C(1.19,1.07,.91)*printAt(font,0,p-V(0,.367),V(.421,.055),1.2);
 c+=C(.76,.83,.81)*printAt(font,1,p-V(0,.282),V(.229,.023),1.45);
 V sign=p-V(0,.483);
 c+=C(.94,.661,.339)*bar(abs(sign.x)+.72*abs(sign.y)-.039,.003,.001);
 c+=C(.94,.661,.339)*bar(abs(sign.x)+.72*abs(sign.y)-.021,.002,.001);
 // Projection of the hands and applied markers on the dial.
 V sh=p-V(.013,-.029);
 float shadow=min(line(sh,V(0),rot(V(0,.464),1.03))-.051,line(sh,V(0),rot(V(0,.68),-1.044))-.038);
 shadow=min(shadow,line(sh,V(0),rot(V(0,.79),-sec))-.009);
 c*=1.-.73*soft(shadow,.017);
 c*=1.-.58*soft(box(polarRepeat(sh.yx,12.)-V(.712,0),V(.084,.028)),.012);
 return c;
}
C watchMaterial(C p,C n,C rd,float t,float kind,float split,float sec,float sweep,Ink font){
 float a=atan2(p.y,p.x),rad=length(p.xy);
 C steel=C(.86,.919,.956);
 C gold=C(.93,.621,.313);
 C metal=vectorMetal(n,rd,steel,sweep,.092);
 C c=metal;
 float z=p.z-.089-.54*split;
 if(kind==3.&&n.z>.6){
    c=dialArt(p.xy,t,sec,sweep,font);
    c*=.4+.6*sm(.883,.808,rad);
 }else if(kind==10.||kind==11.||kind==12.){
    V q=kind==10.?polarRepeat(p.yx,12.)-V(.708,0):rot(p.xy,kind==11.?-1.03:1.044);
    if(kind==10.&&p.y>.58&&abs(p.x)<.18)q.y=abs(q.y)-.028;
    if(kind==10.)q=q.yx;
    float width=kind==10.?.018:kind==11.?.043-.019*q.y:.031-.018*q.y;
    float d=box(q-V(0,kind==10.?0.:kind==11.?.268:.4),V(width*.51,kind==10.?.064:kind==11.?.151:.245));
    C facet=n;facet.x+=sign(q.x)*.4;
    c=.22+vectorMetal(normalize(facet),rd,kind==10.?C(1.,.79,.58):steel,sweep,.025);
    if(n.z>.88)c=mix(c,C(.87,.975,.92)*(.74+.19*sq(cos(a+sweep))),soft(d));
 }else if(kind==13.)c=C(1.29,.246,.038)*(.71+.38*n.z)+.12*metal;
 else if(kind==14.)c=rad<.021?C(.038):C(.18)+metal;
 else if(kind==5.){
   float h=length(V(p.y,p.z+.124));
   c=.045+.94*metal;
   if(p.x>1.161){
     c*=.24+.76*sm(.069,.086,h);
     c+=bar(h-.061,.002,.001)*gold;
     c+=printAt(font,20,V(-.124-p.z,p.y),V(.058,.072),1.2)*.71;
   }
 }else if(kind==6.||kind==7.){
   float by=abs(p.y),k=kind==6.?.34:1.;
   float texture=grain2(V(p.x*1050.,by*14.));
   c=(metal*k+C(.071,.096,.118))*(.76+.355*texture);
   c*=sm(.888,1.28,by)*(.65+.31*cos(24.08*(by-1.058)+3.14*step(6.5,kind)));
 }else if(kind==4.){
   float z2=p.z-.077-split;
   float brushed=.82+.19*grain2(V(rad*850.,a*6.));
   c=metal*brushed+.068;
   if(abs(n.z)<.41&&z2<.08)c*=.35+.45*sm(-.7,.6,sin(a*163.));
   c+=bar(z2-.075,.003,.0009)*gold;
 }else if(kind==2.){
   c=metal*.51+.071;
   if(rad>.88&&p.z>.15){
     c=metal*.94+.11;
     c*=.79+.2*grain2(V(rad*1577.,a*4.));
     c+=gold*.29*bar(rad-.932,.002,.001);
   }
 }else if(kind==8.)c=.033+.24*metal;
 else c*=.78+.26*grain2(V(p.z*960.,a*11.));
 // View-dependent coating and moving studio card on the crystal.
 if(kind==3.||kind>=10.){
   C glassN=normalize(C(p.xy*.126,1.));
   C r=reflect(rd,glassN);
   float sheen=glow((r.x+.4*r.y-.7*sin(.85*t))/.15);
   float fresnel=pow(1.-abs(dot(rd,glassN)),3.);
   c+=C(.239,.42,.56)*(.22*sheen+fresnel*.61)+.011;
 }
 return c;
}
C engineMaterial(C p,C n,C rd,float kind,float t,float sweep){
 C gold=C(1.12,.728,.371),silver=C(.839,.902,.993);
 C env=vectorMetal(n,rd,kind==9.?gold:silver,sweep,.08);
 float brushed=grain2(V(length(p.xy)*1201.,p.x*8.));
 C c=env*(.76+.24*brushed);
 if(kind==8.){
   c*=.18+.027*sin(92.*(p.y+p.x))+.046*cos(210.*length(p.xy));
   c+=C(.023,.041,.058);
 }else if(kind==15.||kind==16.){
   c+=.13;
   if(kind==16.){
     V q=polarRepeat(rot(p.xy,.29),8.)-V(.772,0);
     if(n.z>.76)c*=.08+.92*sm(.003,.005,abs(q.y+.5*q.x));
   }else{
     for(int i=0;i<5;i++){
       V center=i==0?V(-.269,.228):i==1?V(.317,-.046):i==2?V(.391,.406):i==3?V(-.311,-.368):V(.051,-.486);
       V q=p.xy-center;float r=length(q);
       if(r<.034)c=C(.42,.004,.049)+C(.83,.018,.069)*glow(length(q+V(.014,.014))*58.);
       if(r<.009)c=C(.76);
       c+=.83*glow(length(q-V(.012,.018))*181.);
     }
   }
 }else{
   c+=kind==9.?C(.196,.088,.018):C(.175,.192,.21);
   for(int i=0;i<5;i++){
     V center=i==0?V(-.269,.228):i==1?V(.317,-.046):i==2?V(.391,.406):i==3?V(-.311,-.368):V(.051,-.486);
     float rad=i==0?.397:i==1?.288:i==2?.194:i==3?.236:.149;
     V q=(p.xy-center)/rad;
     float u=length(q);
     if(u<.99){
       c*=.92+.087*sin(u*402.)+.17*cos(2.*atan2(q.x,q.y)+sweep);
       c*=1.-.65*bar(u-.871,.007,.003);
       c+=.36*bar(u-.884,.004,.002);
       c+=.21*bar(u-.242,.01,.005);
     }
   }
   c+=.41*pow(1.-abs(n.z),2.);
 }
 float shadow=movement(p+.039*C(-.46,.46,.81),t).x;
 return c*(.29+.71*sm(0.,.034,shadow));
}

C scene(V uv,float t,Ink font,thread float &blur){
 bool internal=t>=7.5&&t<8.86;
 float rise=sm(6.,7.39,t)*sm(9.5,8.86,t);
 float split=rise*1.69;
 float spin=sm(9.52,12.08,t);
 float sec=2.41+t*T/60.+T*spin;
 float sweep=.73*t+.35*sin(1.86*t);
 float depth=.0;
 C focal=C(0.);Ray ray;
 if(t<3.){
    float f=ramp(t,0.,3.);
    C target=mix(C(1.028,.011,-.071),C(.696,.135,.063),f);
    ray=camera(uv,target,3.65,6.21-2.08*f,1.28-.75*f,.236+.114*f,-.36+.132*f);
    focal=mix(C(1.136,0,-.124),C(.723,.156,.115),sm(.68,2.87,t));
    depth=.041;
 }else if(t<6.){
    float f=ramp(t,3.,6.);
    C look=mix(C(-.129,.385,.125),C(.075,-.205,.13),f);
    ray=camera(uv,look,3.5,4.52-1.75*f,-.49+.64*f,.725-.41*f,-.208+.34*f);
    focal=mix(C(0,.39,.107),C(0,-.365,.115),sm(3.75,5.83,t));depth=.037;
 }else if(t<9.5){
    float f=ramp(t,6.,9.5);
    if(internal){
      float u=ramp(t,7.5,8.86);
      ray=camera(uv,C(-.176+.364*u,.162-.24*u,.016),3.6,4.03-.47*u,-.65+.447*u,.71-.45*u,-.22+.41*u);
      focal=C(-.196+.355*u,.152-.181*u,.027);depth=.023;
    }else{
      ray=camera(uv,C(0,0,split*.47),6.37,2.55-.59*rise,1.03+.36*sin(f*P),.293+.15*f,-.23-.318*f);
      focal=C(0,0,.14+split*.46);depth=.0013;
    }
 }else if(t<12.5){
    float f=ramp(t,9.5,12.5);
    ray=camera(uv,C(0,-.19+.19*f,.12),3.51+1.47*f,4.075-2.16*f,.24-.52*f,-.423+.62*f,.225-.375*f);
    focal=C(0,-.26+.26*f,.117);depth=.024-.021*f;
    sweep+=spin*2.;
 }else{
    float f=outExpo((t-12.5)/4.2);
    ray=camera(uv+V(.421,0),C(0,0,.064),6.44,2.59-.24*f,-.485+.305*f,.217-.091*f,-.208+.173*f);
    focal=C(0,.09,.136);depth=.003;
 }
 C bg=mix(C(.005,.009,.014),C(.138,.183,.241),glow(length((uv-V(-.485,.19))*V(1.4,1.97))));
 bg+=C(.095,.117,.145)*glow((uv.x-.42*uv.y+.28+.11*sin(t*1.8))*5.);
 float d=0.;V hit=V(10,0);C p=0.;
 for(int j=0;j<148;j++){
   p=ray.o+ray.d*d;
   hit=internal?movement(p,t):body(p,split,sec);
   if(hit.x<.000135||d>11.)break;
   d+=hit.x*(internal?.67:.84);
 }
 C c=bg;
 if(hit.x<.00042){
   blur=coc(ray,p,focal,depth);
   if(internal){
     C n=engineNormal(p,t);
     c=engineMaterial(p,n,ray.d,hit.y,t,sweep);
   }else{
     C n=normalCase(p,split,sec);
     c=watchMaterial(p,n,ray.d,t,hit.y,split,sec,sweep,font);
     if(hit.y==8.&&split>.42){
       C base=p-C(0,0,.025+split*.235);
       float x=0.;V g=V(0);
       for(int j=0;j<60;j++){
         C v=base+ray.d*x;
         g=movement(v,t);
         if(g.x<.00023||x>.13)break;
         x+=g.x*.76;
       }
       if(g.x<.00055){
         C point=base+ray.d*x;
         c=engineMaterial(point,engineNormal(point,t),ray.d,g.y,t,sweep);
       }
     }
     if(t<3.)c*=.285+.715*sm(-.52,.06,uv.x-.53*uv.y+1.3*sm(0.,2.31,t)-.595);
   }
 }else blur=.009;
 if(t>=12.5){
   float f=sm(12.56,13.54,t);
   V q=uv-V(.37,-.017+.017*f);
   float logo=printAt(font,0,q-V(0,.041),V(.665,.093));
   float desc=printAt(font,5,q+V(0,.076),V(.377,.019),1.46);
   float sub=printAt(font,6,q+V(0,.175),V(.207,.032),1.23);
   c=mix(c,C(.938,.954,.965),f*max(logo,desc));
   c+=C(.94,.543,.265)*sub*sm(13.18,14.,t);
   if(uv.x>-.004)blur=0.;
 }
 return c*sm(0.,.348,t)*sm(16.,15.555,t);
}
