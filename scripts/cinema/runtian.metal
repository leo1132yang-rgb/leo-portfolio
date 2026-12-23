// 润田纯净水，滴滴润心田  /  水映青山
constant C honey = C(1.,.811,.502);
constant C pearl = C(.873,.966,1.);
inline C tex(Ink a,V p,float lod=0.){
 constexpr sampler s(coord::normalized,address::mirrored_repeat,filter::linear,mip_filter::linear);
 return a.sample(s,p,level(lod)).rgb;
}
inline float luma(C c){return dot(c,C(.2126,.7152,.0722));}
// The sun skims the fog, the stream and the bottle at the same angle.
C lushan(V uv,float t,Ink plate){
   // Lushan. Wind shears the near and far banks of fog at different rates.
   float s=(t-3.)/3.2;
   V base=V(.462+.063*s,.562-.035*s)+rot(uv,.029-.055*s)*V(.456,-.81)*(1.-.076*s);
   C c=tex(plate,base);
   float white=sm(.27,.82,luma(c));
   float wake=fb(base*V(9.,7.)+V(.61*s,-.21*s))-.5;
   V air=base*V(4.4,3.1)+V(1.12*s,-.26*s)+.49*wake;
   float mist=fb(air)+.38*wake;
   float rim=sm(.19,.69,mist+.19*white+.43*(1.-s)-.23);
   float lightLeak=sm(1.04,.08,s)*glow(length((uv-V(.14,.34))*V(1.48,1.16)));
   c=mix(c*1.04,C(.819,.883,.87),.63*rim*(1.-white));
   c+=C(.068,.032,-.044)*white+honey*.15*lightLeak;
   return c;
}

C inlet(V q,float t,Ink plate){
   // Jiangxi. Isolate the surface by colour as it winds around the trees.
   float s=(t-14.)/(544./30.-14.);
   V base=V(.517+.016*s,.285+.09*s)+(q-.5)*(.574-.075*s);
   C c=tex(plate,base);
   float lake=sm(.02,.084,c.b-c.g)*sm(.18,.32,base.y)*sm(.24,.4,luma(c));
   float ripple=fb(base*V(139.,577.)+V(1.48*s,3.51*s))-.5;
   float sheen=glow((base.x-.58+.074*base.y+.036*ripple)*11.);
   C water=tex(plate,base+V(.00063,.00198)*ripple)*C(.86,1.,.99);
   water+=honey*(.011+.16*sheen+.15*sm(.22,.43,ripple)*sheen)+ripple*.071;
   c=mix(c,water,lake);
   c+=honey*(.19*glow(length((base-V(.69,.09))*V(2.24,5.))));
   return c;
}

// Use the highlights of the actual moving shot as a travelling matte.
// The overlap disappears entirely on either side, including partial renders.
C clearMist(C nearShot,C farShot,V q,float progress,float spray){
 float p=saturate(progress);
 float veil=4.*p*(1.-p);
 float wind=fb(q*V(3.85,4.9)+V(.22*p,-.38*p))-.5;
 float bright=sm(.26,.91,luma(nearShot));
 float lead=(.5-q.y)*.32+(bright-.5)*.24+wind*.37;
 float reveal=sm(.11,.89,p+lead*veil);
 float seam=4.*reveal*(1.-reveal);
 C air=mix(C(.969,.909,.814),C(.884,.939,.921),spray);
 C image=mix(nearShot,farShot,reveal);
 return mix(image,air,veil*veil*(.12+.19*bright+.097*wind)+seam*(.14+.19*spray));
}

C glints(V q,float t,Ink live){
 float s=(t-544./30.)/2.1;
 V base=(q-.5)*(.903-.17*s)+V(.492+.041*s,.478-.017*s);
 C c=tex(live,base);
 float y=luma(c);
 c=mix(C(y),c,.81)*C(1.014,1.,.961)+C(-.016,.012,.02);
 return c+honey*.27*sm(.83,1.,y);
}

C footage(V uv,int f,float t,Ink live,Ink plate,thread float& blur){
 V q=uv*V(.5625,-1.)+.5;
 float frame=t*30.;
 C c;
 if(f<103){
   c=tex(live,q);
   c=mix(c,C(luma(c)),.19)*C(.985,1.,1.048);
   if(f>=77)c=clearMist(c,lushan(uv,t,plate),q,(frame-77.)/26.,0.);
 }else if(f<186){
   c=lushan(uv,t,plate);
 }else if(f<252){
   // The edge of the leaf continues the diagonal of the mountain spur.
   float s=(frame-186.)/66.;
   V base=(q-.5)*(.942-.053*s)+V(.485-.026*s,.498+.028*s);
   c=tex(live,base)*1.17+pearl*.028;
   c+=pearl*.051*sm(.27,0.,s);
 }else if(f<326){
   float s=(frame-252.)/74.;
   V base=(q-.5)*(.969-.065*s)+V(.496-.019*s,.504+.026*s);
   c=tex(live,base)*C(.932,.985,1.013);
   c=mix(C(luma(c)),c,.885);
 }else if(f<370){
   // Follow the leading edge of the water down to the rock.
   float s=(frame-326.)/44.;
   V base=(q-.5)*(.887-.068*s)+V(.54-.038*s,.45+.129*s);
   c=tex(live,base)*C(.978,1.047,1.006);
 }else if(f<443){
   float s=(frame-370.)/73.;
   V base=(q-.5)*(.87+.048*s)+V(.474+.012*s,.454+.082*s);
   c=tex(live,base);
   float moss=sm(.01,.14,c.g-c.b);
   c=mix(c,mix(c*C(.835,1.,1.14),C(luma(c)),.21),moss);
   c=c*C(.967,1.053,1.012)+pearl*.017;
   if(f>=409){
     float progress=(frame-409.)/34.;
     c=clearMist(c,inlet(q,t,plate),q,progress,1.);
     blur=.011*sq(sin(3.14159*progress));
   }
 }else if(f<544){
   c=inlet(q,t,plate);
 }else{
   c=glints(q,t,live);
   blur=.014*sm(586.,597.,frame);
 }
 float y=luma(c);
 c=mix(C(y),c,.86);
 c=(c-.34)*1.068+.34;
 c+=C(-.014,.028,.037)*sm(.62,.036,y)+C(.038,.018,-.021)*sm(.45,.97,y);
 return filmic(c*(1.-.157*dot(q-.5,q-.5)),1.);
}

// 550 ml study. Lathed PET with a five-lobe push-up, grip rings, a moulded
// chevron, fluted shoulder, tamper band and knurled screw cap.
// Shoulder arcs, embossed lower flutes, petaloid foot and the grip mould split.
float radiusAt(float y,float a){
 float r=.3395;
 if(y<.995){
   float side=abs(asin(sin(a-.015)));
   float foot=sm(.185,.07,y);
   float lobe=.5+.5*cos(5.*a);
   r-=foot*(.004+.041*sq(lobe));
   r+=.004*glow((y-.148)/.054);
   float arch=.132*glow(2.10*side);
   float chevron=y-.854+arch;
   r-=.0155*glow(chevron/.022)+.004*glow((chevron-.012)/.021);
   r+=.003*glow((chevron+.026)/.031);
   float lineY=y-.242+.016*cos(2.*a);
   float dist=lineY-.165*clamp(round(lineY/.165),0.,2.);
   r-=.016*glow(dist/.023)+.0045*glow((dist-.012)/.028);
   r+=.0013*cos(38.*dist);
   r-=.01*glow((y-.924)/.014);
   r+=.0028*glow((y-.963)/.014);
 }else if(y>1.548){
   // A short straight skirt under six facets blown out from a narrow neck.
   float h=clamp((y-1.628)/.438,0.,1.);
   float taper=mix(h,sm(.0,1.,h),.36);
   r-=taper*.208;
   float flute=.5+.5*cos(a*6.);
   float cut=sm(1.623,1.756,y)*sm(2.051,1.897,y);
   r-=cut*(.016*(1.-flute)+.009*pow(1.-flute,7.));
   r+=.0034*glow((y-1.707+.038*flute)/.014)*cut;
   r+=.0037*glow((y-1.606)/.024);
   r-=.004*glow((y-1.562)/.008);
   r+=.003*glow((y-2.058)/.012);
 }
 // Slight waviness in thin blown PET breaks perfectly straight softbox reflections.
 return r+.00031*sin(13.*a+23.*y)*sin(29.*y+a*4.)+.00022*sq(cos(a*2.-11.*y));
}
V bottleSD(C p){
 float y=p.y,d=length(p.xz),ang=atan2(p.x,p.z);
 float r=radiusAt(y,ang);
 float indent=.019+.066*sq(.5-.5*cos(5.*ang))*sm(.055,.233,d)*sm(.38,.192,d)+.12*sm(.204,.063,d);
 V range=V(d-r,max(indent-y,y-2.115));
 float bevel=.052;
 V q=range+bevel;
 V best=V(length(max(q,0.))+min(0.,max(q.x,q.y))-bevel,1.);
 // The printed shrink sleeve and its fine rolled lips.
 best=nearPair(best,V(drum(p.xzy-C(0,0,1.267),.3436,.281,.0021),2.));
 if(y>2.01){
   best=nearPair(best,V(drum(p.xzy-C(0,0,2.079),.174,.008,.003),1.));
   best=nearPair(best,V(drum(p.xzy-C(0,0,2.098),.14,.011,.003),1.));
   best=nearPair(best,V(drum(p.xzy-C(0,0,2.122),.16,.017,.003),3.));
   best=nearPair(best,V(drum(p.xzy-C(0,0,2.2),.161,.059,.006),3.));
   best=nearPair(best,V(drum(p.xzy-C(0,0,2.259),.143,.0025,.0019),3.));
 }
 return best;
}
C bottleN(C p){
 C x=C(.00021,0,0);
 return normalize(C(bottleSD(p+x).x-bottleSD(p-x).x,bottleSD(p+x.yxz).x-bottleSD(p-x.yxz).x,
  bottleSD(p+x.zyx).x-bottleSD(p-x.zyx).x));
}
float cottage(V p){
 float wall=box(p-V(.0,.007),V(.027,.009));
 wall=max(wall,-box(p-V(-.012,.006),V(.004,.007)));
 wall=max(wall,-box(p-V(.009,.009),V(.006,.004)));
 float roof=max(abs(p.x)-.04,p.y-.034+.57*abs(p.x));
 roof=max(roof,.018-p.y);
 return soft(min(wall,roof),.00065);
}
C label(V p,Ink font,float lod){
 float x=p.x,y=p.y;
 C blue=C(.025,.242,.53),white=C(.982,.993,.964),green=C(.018,.45,.209);
 C pigment=blue+C(.03,.109,.077)*sm(.25,.045,y);
 // A cloud, a village and the winding white path on the original blue-green band.
 float cloud=box((p-V(.009,.173))*V(.57,1.),V(.041,.001))-.012;
 cloud=min(cloud,length((p-V(-.013,.178))*V(.82,1.))-.025);
 cloud=min(cloud,length((p-V(.022,.175))*V(.68,1.))-.018);
 pigment=mix(pigment,white,soft(cloud));
 float slope=.08-.227*x*x+.013*cos(13.*x+.14);
 pigment=mix(pigment,C(.405,.662,.19),soft(y-slope));
 pigment=mix(pigment,C(.202,.558,.226),soft(y-.061+.023*cos(11.*x)));
 float road=.064-.061*sm(.082,.029,y)+.017*sin(72.*y);
 float width=.011+.008*sm(.09,.04,y)+.552*sm(.04,-.098,y);
 float path=min(abs(x-road)-width,y+.053);
 pigment=mix(pigment,white,soft(max(path,y-.084)));
 float house=cottage(p-V(-.061,.087));
 pigment=mix(pigment,white,house);
 for(int i=0;i<8;i++){
    float k=float(i);
    V tree=p-V((i<4?-1.:1.)*(.145+.022*fmod(k,4.)),.066+.012*sin(k*61.));
    pigment=mix(pigment,C(.14,.57,.168),soft(length(tree*V(1.54,1.))-.019));
 }
 pigment=mix(pigment,green,sm(.252,.254,y)+sm(-.262,-.264,y));
 pigment=mix(pigment,white,bar(y-.249,.002,.001));
 V name=V(x-p.y*.061,y+.055-.039*x);
 float outline=printAt(font,0,name,V(.393,.164),lod+.88);
 pigment=mix(pigment,white,sm(.0,.136,outline));
 float ink=printAt(font,0,name,V(.393,.164),lod);
 ink=max(ink,printAt(font,1,p+V(0,.206),V(.582,.045),lod));
 // Fine print and barcode at the edge of the wrap.
 if(abs(x)>.529 && abs(y)<.218){
   float strips=bar(fract(73.*y)-.5,.16,.06)*sm(.34,.76,grain2(p*V(490.,110.)));
   ink+=strips*sm(.58,.67,abs(x));
   if(x>.741&&x<1.02&&abs(y)<.121)ink=sm(.5,.58,grain2(V(x*455.,1.)));
 }
 return mix(pigment,C(.075,.067,.064),saturate(ink));
}
// Late sun to camera left. The sky, water and a dark bank on the right
// give the clear PET alternating narrow bright and dark edges.
constant C sunTint=C(1.,.842,.593);
constant C coolSky=C(.779,.927,1.);
C highlight(C r){
 float a=atan2(r.x,r.z);
 float v=r.y;
 float sky=bar(a+1.27,.157,.109)*sm(-.39,.57,v);
 float right=bar(a-1.839,.053,.042)*bar(v-.13,.62,.22);
 float edge=light(r,C(-.59,.203,-.85),104.);
 return coolSky*(sky*.86+.59*right+.119*light(r,C(.34,.62,.37),4.))
       +sunTint*(1.62*edge+4.12*light(r,C(-.615,.207,-.85),780.)
                       +.23*bar(a+.92,.038,.065)*bar(v-.04,.71,.29));
}

// Latitude on the shore, with the camera footage sampled in world space.
// The same running plate lights the foreground, water and the reverse wall.
C lakeLight(C d,C p,Ink plate,Ink live){
 float a=atan2(d.x,-d.z);
 float v=d.y+.014*(p.y-1.);
 float far=sm(1.87,.62,abs(a));
 V q=V(.486+.465*a,.511-.72*v);
 C scene=tex(plate,V(q.x,clamp(q.y,.078,.593)),3.25);
 scene=mix(C(luma(scene)),scene,.62);
 C horizon=scene*C(1.082,1.034,.954)+C(.053,.064,.06);
 float wave=luma(tex(live,V(.411+.423*a,.394-.776*v)+.076*p.xy));
 wave=.406*wave+.32;
 float spec=sm(.736,.985,wave);
 C lake=mix(C(.041,.155,.179),C(.814,.912,.844),wave);
 lake+=sunTint*spec*(.147+.423*glow((a+.26)*2.));
 C view=mix(horizon,lake,sm(-.07,-.176,v));
 view=mix(view,C(.111,.149,.136),sm(-.45,-.87,v));
 C bank=mix(C(.024,.063,.06),C(.668,.76,.773),sm(.026,.48,v));
 C env=mix(bank,view,.91*far+.09);
 // A white reflector below the camera gives the water a bright core.
 float bounce=sm(.89,.19,abs(a))*sm(-.94,-.29,v);
 C card=mix(C(.672,.794,.835),C(1.15,1.108,1.014),sm(-.2,.46,v-.39*a));
 env=mix(env,card,bounce*(.398+.167*glow((p.x+.074)*6.)));
 env*=1.-.78*bar(a-.862,.127,.107)-.70*bar(a+1.083,.10,.08);
 env+=coolSky*.59*bar(a-.642,.027,.045)*bar(v,.355,.39);
 env+=sunTint*(.42*bar(a+.535,.069,.127)+.973*light(d,C(-.52,.171,-.924),105.));
 return env;
}

// Trace the liquid interface and successive internal reflections. Bracket the
// second wall before polishing the hit, especially at the steep grip ribs.
float exitFrom(C p,C d){
 float s=-2.*dot(p.xz,d.xz)/max(.001,dot(d.xz,d.xz));
 s=clamp(s,.003,1.04);
 if(d.y<-.001)s=min(s,abs((p.y-.05)/d.y));
 if(d.y>.001)s=min(s,abs((2.108-p.y)/d.y));
 float lo=.0013,hi=1.1;
 for(int j=0;j<7;j++){
   float delta=bottleSD(p+d*s).x;
   if(abs(delta)<.00004)break;
   if(delta>0.)hi=s;else lo=s;
   float next=s-delta*1.12;
   s=(next<=lo || next>=hi)?.5*(lo+hi):next;
 }
 return s;
}

C pet(C p,C n,C rd,Ink plate,Ink live){
 float fill=2.007+.011*sm(.124,.159,length(p.xz));
 float nd=saturate(dot(-rd,n));
 C r=reflect(rd,n);
 // The two closely spaced walls refract as a thin PET shell over water.
 C skin=refract(rd,n,1./1.57);
 C d=refract(skin,n,1.57/1.333);
 C tr=C(1.),c=0.,q=p+skin*.0023;
 for(int j=0;j<3;j++){
   float s=exitFrom(q,d);
   C wall=q+s*d;
   bool meniscus=(d.y>.00001 && q.y<fill && wall.y>fill);
   q=meniscus?q+d*((fill-q.y)/d.y):wall;
   C m=meniscus?C(0,1,0):bottleN(q);
   if(dot(m,d)<0.)m=-m;
   float cosine=abs(dot(m,d));
   float f=1.-1.333*1.333*(1.-cosine*cosine);
   tr*=exp(-min(s,1.)*C(.086,.038,.029));
   if(f>.0){
     C outRay=refract(d,-m,1.333);
     C back=lakeLight(outRay,q,plate,live);
     if(!meniscus && q.y>.988 && q.y<1.549)back=mix(C(.397,.532,.536),C(.907,.959,.938),.56+.44*m.y);
     if(q.y>2.077)back*=C(.317,.671,.409);
     if(q.y<.076)back*=.398;
     float trans=.964*(1.-pow(1.-sqrt(f),5.));
     c+=tr*back*trans;
     tr*=1.-trans;
     if(trans>.927)break;
   }
   d=reflect(d,m);
   tr*=C(.851,.904,.914);
 }
 c+=tr*lakeLight(d,q,plate,live)*.51;
 float edge=.048+.95*pow(1.-nd,5.);
 c*=C(.974,1.011,1.016)*(.712+.288*sm(.036,.229,p.y));
 c=mix(c,lakeLight(r,p,plate,live),edge);
 // The diffuse reflection of sky wraps the upper facets. Backlight from
 // the sky is partly occluded by the cap and the edge of the printed sleeve.
 float shoulder=sm(1.641,1.789,p.y)*sm(2.054,1.984,p.y);
 c=mix(c,C(.819,.916,.952),shoulder*(.208+.044*nd));
 float sleeveShade=sm(.935,.988,p.y)*sm(1.004,.988,p.y)+sm(1.54,1.554,p.y)*sm(1.608,1.55,p.y);
 c*=1.-.182*sleeveShade;
 C air=lakeLight(rd,p,plate,live)*.87;
 c=mix(c,air,sm(fill-.002,fill+.002,p.y)*.84);
 c*=1.-.55*glow((p.y-fill)*242.);
 c+=pearl*.321*glow((p.y-fill+.005)*417.);
 c*=1.-.28*sm(2.026,2.103,p.y);
 c*=1.-.31*sm(.711,.156,nd)-.167*sm(.11,.62,abs(n.y));
 c+=highlight(r)*(.405+.77*edge);
 c+=sunTint*(.289*glow((atan2(p.x,p.z)+1.32)*17.)+.55*light(r,C(-.485,.152,-.847),114.));
 c+=pearl*.208*glow(25.*(r.x-.758))*sm(.43,-.36,r.y);
 return c;
}
// Residual chill on the sleeve. Vary the spacing as well as the bead size.
C beads(V st,float scale,float seed){
 V p=st*scale;
 V cell=floor(p);
 V off=V(hash(cell+seed),hash(cell+seed+7.))-.5;
 V q=fract(p)-.5+.383*off;
 float rad=.026+.246*pow(hash(cell+seed+3.),2.09);
 q=rot(q,.238);
 q.y*=.81+.156*sin(cell.x+cell.y);
 q.x+=.083*sq(q.y)*sign(off.x);
 return C(q/rad,length(q)/rad);
}
C bottled(C p,C rd,float mat,Ink font,Ink plate,Ink live,float lod){
 C n=bottleN(p);
 float a=atan2(p.x,p.z);
 C tangent=normalize(C(p.z,0,-p.x));
 V st=V(a*.342,p.y-1.267);
 float cold=sm(.283,.681,fb(st*V(10.,7.))+.012);
 float grain=grain2(st*1720.);
 // Low-frequency strain in the stretch wrap and slight die texture.
 float stretch=.009*sin(49.*a-3.*p.y)+.019*(grain2(st*V(87.,9.))-.5);
 n=normalize(n+tangent*(stretch+.007*(grain2(st*227.)-.5))
          +C(0,.006*(grain2(st*313.)-.5),0));
 C r=reflect(rd,n);
 float rim=pow(1.-saturate(-dot(n,rd)),3.);
 float side=saturate(dot(n,normalize(C(-.849,.371,.465))));
 C col;
 if(mat==3.){
   float k=sm(2.142,2.15,p.y)*sm(2.256,2.25,p.y);
   n=normalize(n+.367*sin(132.*a)*k*tangent);
   float key=light(n,C(-.57,.44,.83),1.6);
   float diff=.387+.381*key+.228*side;
   col=C(.042,.586,.271)*diff;
   col+=C(.045,.127,.064)*sm(.21,-.495,n.z)*sm(2.142,2.252,p.y);
   col+=coolSky*(.083*light(reflect(rd,n),C(.61,.47,.52),11.)+.044*light(n,C(.41,.23,.88),5.));
   col*=.91+.099*grain2(st*881.)+.054*grain;
   col*=1.-.231*k*sq(cos(66.*a));
   col+=highlight(reflect(rd,n))*.152+sunTint*(.396*glow((a+1.39)*5.6)+.128*glow((p.y-2.25)*166.)*side);
   col*=1.-.73*glow((p.y-2.14)/.004);
   if(p.y>2.259)col+=.047*printAt(font,0,p.xz*V(1,-1),V(.16,.078),1.);
   return col;
 }
 if(mat==2.){
   float key=.395+.445*sm(-.128,.968,n.z-.54*n.x)+.143*side;
   key*=.76+.24*sm(.057,.846,-dot(rd,n));
   C tint=mix(C(.889,.984,1.042),C(1.118,1.042,.941),side);
   col=label(st,font,lod)*key*tint;
   // Split reflections on the gloss varnish travel with the camera.
   float gloss=bar(atan2(r.x,r.z)+1.556,.135,.144)*(.77+.23*sm(.241,-.241,st.y));
   col+=highlight(r)*(.217+.194*rim)+sunTint*.168*gloss;
   col+=coolSky*.093*glow((atan2(r.x,r.z)-1.152)*8.7);
   col+=coolSky*.051*glow((a-.707)*6.)+sunTint*(.172*glow((a+1.21)*6.)+.341*rim);
   col*=.965+.046*grain2(st*911.)+.023*grain;
   col*=1.-.069*glow((a-.926)*7.)-.113*glow((a+1.069)*12.);
   col*=1.-.12*sm(.265,.282,abs(st.y));
   col+=.138*glow((abs(st.y)-.277)*927.);
 }else{
   col=pet(p,n,rd,plate,live);
 }
 float reduce=mat==2.?(.16+.75*sm(.117,.332,abs(st.x))):1.;
 float haze=reduce*cold;
 col=mix(col,C(.741,.824,.819),.058*haze);
 col+=haze*.044*(grain-.5);
 V warp=st+V(grain2(st*11.),grain2(st*15.+17.))*.012;
 warp=rot(warp,-.238);
 C drop=beads(warp,21.,4.);
 C speck=beads(warp,57.,26.);
 if(speck.z<drop.z)drop=speck;
 if(lod<1.15){
   C dew=beads(warp,142.,341.);
   if(dew.z<drop.z)drop=dew;
 }
 if(drop.z<1.22 && p.y<2.046 && p.y>.072){
   float l=drop.z;
   C up=normalize(cross(n,tangent));
   C dn=normalize(n*(.343+sqrt(saturate(1.-l*l)))+.93*(tangent*drop.x+up*drop.y));
   C rr=reflect(rd,dn);
   C b=mat==2.?label(st-.006*drop.xy,font,lod):lakeLight(refract(rd,dn,.748),p,plate,live);
   C water=mix(col,b,.45)*(.969-.472*sm(.231,.918,l));
   water+=.43*highlight(rr)+sunTint*.654*glow(5.*(l-.723))*saturate(-drop.y+.28*drop.x);
   water+=pearl*light(rr,C(-.79,.57,.45),61.)*2.014;
   col*=1.-.224*glow((l-1.)*11.)*haze;
   col=mix(col,water,sm(1.,.93,l)*haze);
 }
 return col;
}
float traceBottle(Ray ray,thread float &mat){
 C o=ray.o,d=ray.d;
 float l=max(.0001,dot(d.xz,d.xz)),b=dot(o.xz,d.xz);
 float disc=b*b-(dot(o.xz,o.xz)-.125)*l;
 if(disc<0.)return -1.;
 float s=max(.0,(-b-sqrt(disc))/l);
 float end=(-b+sqrt(disc))/l;
 for(int j=0;j<95;j++){
   C p=o+s*d;
   V hit=bottleSD(p);
   if(hit.x<.000033){mat=hit.y;return s;}
   if((p.y>2.27 && d.y>0.)||(p.y<0. && d.y<0.))break;
   s+=hit.x*.687;
   if(s>end)break;
 }
 return -1.;
}


// Low camera at the water's edge. Both the glints in the lake and the
// reflected spill across the slate use the live plate from the preceding cut.
C evening(C c){
 c=mix(C(luma(c)),c,.518);
 return (c-.36)*C(1.093,1.016,.95)+C(.416,.397,.375);
}
C shoreline(V crop,V uv,float t,Ink plate,Ink live,float backBlur,thread float& blur){
 float water=sm(.558,.622,crop.y);
 C sky=evening(tex(plate,V(crop.x,min(crop.y,.61)),backBlur));
 float atmo=glow((crop.y-.506)*12.);
 sky+=sunTint*.113*atmo;
 float s=t-24.2;
 V q=V(.471+.018*s,.066)+V(.571,2.71)*V(uv.x,crop.y-.549);
 C glint=tex(live,q);
 float y=luma(glint);
 float sparkle=sm(.804,1.,y);
 float path=glow((crop.x-.324)*4.18);
 C blue=C(.087,.212,.229);
 C pale=mix(C(.63,.792,.812),C(.983,.904,.694),path);
 C lake=mix(blue,pale,sm(.06,1.,y)*(.506+.29*path));
 lake+=sunTint*(.107+.75*path)*sparkle*sm(.591,.673,crop.y);
 blur=.0079+.0057*water;
 return mix(sky,lake,water);
}

// At the edge of the shore a shallow shelf slips out of the frame, with
// relief fading to a flat seat under the five feet of the moulded base.
V rockUV(V xz){return rot(xz*V(.346,.381),.414)+V(.331,.277);}
float heightAt(V xz,Ink relief){
 V uv=rockUV(xz);
 float level=tex(relief,uv,1.6).r;
 float g=fb(uv*7.31);
 float lip=max(-xz.y-.921-.23*xz.x,-xz.x-1.255-.73*xz.y);
 lip+=.393*(g-.5)-.44*(level-.58);
 float h=(level-.59)*.155+.071*(g-.53);
 return .0178+sm(.316,.578,length(xz))*h-.382*sm(-.138,.278,lip)-.037*sm(.82,1.8,xz.y);
}
C ledge(Ray ray,C bg,Ink plate,Ink live,Ink stone,Ink relief,Ink normalMap,thread float& blur){
 if(ray.d.y>-.073)return bg;
 float s=(.122-ray.o.y)/ray.d.y;
 C h=ray.o+ray.d*s;
 if(h.z< -3.26 || h.x< -4.7)return bg;
 float lo=s;
 bool found=false;
 for(int i=0;i<26;i++){
   float above=h.y-heightAt(h.xz,relief);
   if(above<.00025){found=true;break;}
   lo=s;
   s+=clamp(above*.687/(-ray.d.y),.002,.119);
   h=ray.o+ray.d*s;
   if(h.y<-.286)return bg;
 }
 if(!found)return bg;
 for(int i=0;i<5;i++){
   C mid=ray.o+ray.d*((lo+s)*.5);
   if(mid.y>heightAt(mid.xz,relief))lo=(lo+s)*.5;else s=(lo+s)*.5;
 }
 h=ray.o+ray.d*s;
 V p=h.xz;
 V uv=rockUV(p);
 float radius=length(p);
 float level=tex(relief,uv,1.56).r;
 C rough=tex(normalMap,uv,1.42)*2.-1.;
 float wet=sm(.322,.673,fb(uv*9.18)+.103+.183*(.52-level));
 float grit=grain2(uv*569.);
 V eps=V(.004,0);
 V slope=V(heightAt(p-eps,relief)-heightAt(p+eps,relief),
            heightAt(p-eps.yx,relief)-heightAt(p+eps.yx,relief))/.008;
 V n=slope*.482+rot(rough.xy,-.414)*(.51-.235*wet)+.088*(grit-.5);
 C N=normalize(C(n.x,1.,n.y));
 C r=reflect(ray.d,N);
 float facing=saturate(dot(N,-ray.d));
 float lightSide=saturate(dot(N,normalize(C(-.62,.48,-.86))));
 C slate=tex(stone,uv,1.06);
 C diffuse=mix(C(luma(slate)),slate,.23)*C(.612,.707,.714);
 diffuse*=.613+1.34*lightSide+.34*grit;
 float spec=light(r,C(-.458,.266,-.808),56.);
 float sparkle=luma(tex(live,.44+V(.66,.381)*r.xy));
 C env=evening(tex(plate,V(.52+.45*r.x,.517-.619*r.y),3.3));
 float fresnel=.094+.718*pow(1.-facing,3.);
 C sheen=env*fresnel*(.35+.67*wet)*sm(-.062,.17,r.y);
 sheen+=sunTint*spec*(1.376+1.89*sm(.49,.937,sparkle))*wet;
 float occ=sm(.273,.515,radius);
 V cast=rot(p,.695);
 float shadow=glow(cast.x*2.72)*sm(-.12,.33,cast.y)*sm(1.96,.61,cast.y);
 C col=(diffuse+sheen)*(.17+.832*occ)*(1.-.602*shadow);
 float caustic=glow((radius-.481+.06*(level-.5))*16.)*sm(.05,.484,p.y);
 col+=sunTint*caustic*wet*(.101+.446*sq(sparkle));
 blur=clamp(.00051+.0059*abs(h.z-.253),.00051,.017);
 return mix(bg,col,sm(-.218,-.087,h.y));
}

C scene(V uv,float t,Ink font,Ink live,Ink plate,Ink stone,Ink relief,Ink normalMap,thread float& blur){
 int f=int(t*30.);
 if(f<597)return footage(uv,f,t,live,plate,blur);
 V film=uv*(1.+.004*dot(uv,uv));
 C focus;
 Ray ray;
 float stop,lod,backBlur;
 V crop;
 bool wide=f>=727;
 // Follow the same arc across the shoulder, the sleeve and the shoreline.
 // As the dolly recedes the angle settles, leaving room for the end line.
 if(f<681){
   float u=(t-597./30.)*30./84.;
   float m=mix(u,sm(-.152,1.28,u),.56);
   float a=-.184+.208*m,y=1.839-.163*m;
   float rr=radiusAt(y,a);
   focus=C(rr*sin(a),y,rr*cos(a));
   ray=camera(film-V(.148-.213*m,-.026+.063*m),focus,.776+.286*m,2.89,-.723+.352*m,.146-.146*m,.091-.068*m);
   stop=.221;lod=.29;backBlur=4.91;
   crop=V(.342-.027*m,.386+.063*m)+V(.216,-.294)*film;
 }else if(!wide){
   float m=(t-681./30.)*30./46.;
   focus=C(-.016+.026*m,1.304-.093*m,.34);
   ray=camera(film-V(.017+.113*m,-.027+.058*m),focus,1.675+.626*m,2.71,-.329+.149*m,.006+.036*m,.032-.023*m);
   stop=.099;lod=.69;backBlur=4.35;
   crop=V(.488-.049*m,.423)+V(.263,-.409)*film;
 }else{
   float u=(t-727./30.)*30./173.;
   // Carry the retreat through the cut and decelerate before the final hold.
   float m=1.-pow(max(0.,1.-u),2.45);
   float slide=.924*m+.076*u;
   focus=C(0,1.133,0);
   ray=camera(film-V(.179+.151*slide,.026+.014*slide),focus,6.99+.816*slide,2.47,-.178+.21*slide,.049-.046*slide,.008*(1.-m));
   stop=.00254;lod=1.82;backBlur=2.61;
   crop=V(.512-.055*slide,.476+.022*slide)+V(.469,-.687)*film*(.921+.073*slide);
 }
 C c;
 if(wide){
   c=shoreline(crop,uv,t,plate,live,backBlur,blur);
   c=ledge(ray,c,plate,live,stone,relief,normalMap,blur);
 }else{
   c=evening(tex(plate,crop,backBlur));
   blur=.026;
 }
 float mat=0.,hit=traceBottle(ray,mat);
 if(hit>0.){
   C p=ray.o+ray.d*hit;
   if(p.y>.018){
     c=bottled(p,ray.d,mat,font,plate,live,lod);
     blur=wide?abs(p.z-.213)*stop+.0005:coc(ray,p,focus,stop);
     if(p.y<.127)c*=.387+.613*sm(.015,.125,p.y);
   }
 }
 // A little warm veiling glare near the sun, with black level held on
 // the unlit side. The source moves with the lens, not with the print.
 float sun=glow(length((crop-V(.234,.441))*V(5.06,7.42)));
 c+=sunTint*sun*(wide?.188:.112);
 c+=C(.006,.017,.02)*(1.-sm(.05,.44,luma(c)));
 if(f<617){
   // Carry only the brightest moving reflections into the first beads of dew.
   C glint=glints(uv*V(.5625,-1.)+.5,t,live);
   float s=(t*30.-597.)/20.;
   float spark=sm(.57,1.08,luma(glint));
   float dissolve=sm(.0,1.,s*1.27-.26*spark);
   c=mix(glint,c,dissolve)+.055*pearl*spark*sin(3.14159*s);
   blur=mix(.014,abs(blur),sm(.19,1.,s));
 }
 if(wide){
   float name=sm(24.87,25.63,t);
   float copy=sm(25.62,26.46,t);
   V q=uv-V(-.334,.132);
   float words=printAt(font,2,q-V(.0,.066),V(.589,.1),.26)*name;
   words+=printAt(font,3,q+V(.0,.073),V(.463,.073),.33)*copy;
   c=mix(c,C(.008,.136,.133),saturate(words));
   blur*=1.-sm(.413,.313,abs(q.x))*sm(.239,.142,abs(q.y))*name;
 }
 return c;
}
