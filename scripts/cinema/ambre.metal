// AMBRE. A fluted flacon with a thick punt, recessed base and brass atomiser.
// The inner volume is intentionally smooth. Flutes are cut in the outer wall.
float bottleWall(C p,float inset){
 float y=p.y+.32;
 float shape=sm(.375,.626,p.y);
 V size=V(.774,.391)-.166-shape*V(.154,.066);
 float dist=box(p.xz,size)-.166+inset;
 if(inset<.001){
   float u=abs(p.x),v=abs(p.z);
   float phase=atan2(max(u-.608,.0),max(v-.225,.0));
   float edge=u<.608?u:v<.225?.608+.166*P*.5+.225-v:.608+.166*phase;
   float mask=sm(.457,.563,u)*sm(.806,.732,abs(y));
   dist-=.006*(.5+.5*cos((edge-.61)*150.))*mask;
 }
 V q=V(dist+.078,abs(y)-.864+inset+.078);
 float sd=length(max(q,0.))+min(0.,max(q.x,q.y))-.078;
 float foot=.024*glow(length(p.xz*V(1.,2.1))/.52)*sm(-1.07,-1.17,p.y);
 return sd+foot;
}
V bottle(C p,float lift){
 V d=V(bottleWall(p,.0),1.);
 // Atomiser stack, including the actuator and flange.
 d=nearPair(d,V(drum(p.xzy-C(0,0,.55),.249,.059,.024),1.));
 d=nearPair(d,V(drum(p.xzy-C(0,0,.621),.231,.043,.009),2.));
 d=nearPair(d,V(drum(p.xzy-C(0,0,.664),.199,.052,.008),2.));
 d=nearPair(d,V(drum(p.xzy-C(0,0,.718),.221,.021,.005),2.));
 d=nearPair(d,V(drum(p.xzy-C(0,0,.784),.091,.062,.008),2.));
 d=nearPair(d,V(drum(p.xzy-C(0,0,.893),.136,.102,.012),2.));
 C cap=p.xzy-C(0,0,1.003+lift);
 float a=atan2(p.x,p.z);
 float facet=.0043*cos(86.*a)*sm(.23,.205,abs(cap.z));
 float shell=drum(cap,.379+facet,.27,.036);
 shell=max(shell,-drum(cap+C(0,0,.169),.189,.185,.023));
 d=nearPair(d,V(shell,3.));
 d=nearPair(d,V(drum(cap-C(0,0,.266),.332,.012,.005),2.));
 d=nearPair(d,V(drum(cap-C(0,0,.279),.308,.006,.003),4.));
 d=nearPair(d,V(drum(cap+C(0,0,.232),.383,.014,.005),2.));
 return d;
}
C glassN(C p){
 C x=C(.00038,0,0);
 return normalize(C(bottleWall(p+x,0.)-bottleWall(p-x,0.),bottleWall(p+x.yxz,0.)-bottleWall(p-x.yxz,0.),bottleWall(p+x.zyx,0.)-bottleWall(p-x.zyx,0.)));
}
C bNormal(C p,float lift){
 C v=C(.00032,0,0);
 return normalize(C(bottle(p+v,lift).x-bottle(p-v,lift).x,bottle(p+v.yxz,lift).x-bottle(p-v.yxz,lift).x,bottle(p+v.zyx,lift).x-bottle(p-v.zyx,lift).x));
}
// Fixed warm cyclorama. Project a tall strip through a flag on the back wall.
C cyclo(C o,C d,float t){
 float h=max(.05,-d.z);
 V q=o.xy+d.xy*max(.0,(o.z+3.43)/h);
 float u=q.x-.461*q.y+.355+.29*sin(t*.56);
 float arc=length(V(u*.77,q.y*.569));
 float noise=fb(.94*q+V(.09*t,.016*t));
 float fog=.59+.66*noise;
 C c=C(.022,.012,.013)+C(.257,.074,.023)*glow(.514*arc)*fog;
 c+=C(.736,.377,.107)*glow(u*.95)*glow(q.y*.49)*fog;
 c+=C(1.124,.783,.286)*glow((u-.13)*2.38)*glow(q.y*.81);
 c+=C(.182,.085,.041)*glow((u+1.86)*4.)*glow(q.y*.56);
 c*=.46+.54*sm(-2.11,-.72,q.y);
 return c;
}
C boxes(C r,float t){
 float a=atan2(r.x,r.z)+.31*sin(t*.896);
 float k=bar(a+1.47,.07,.021)+.44*bar(a+1.646,.017,.016)+.7*bar(a-.987,.127,.061)*bar(r.y,.6,.21);
 k+=.7*bar(r.y-.833,.042,.029);
 C env=C(.037,.022,.012)+C(1.76,1.42,.97)*k;
 env+=C(1.73,.779,.213)*light(r,C(.228,.23,-1.),12.)+C(1.62,1.27,.917)*light(r,C(-.68,.58,.19),41.);
 env+=C(.818,.936,1.045)*bar(a-2.16,.071,.044)*.85;
 env+=C(.43,.271,.153)*glow((a-.34)*2.66);
 return env;
}
float monogram(V p,Ink font){
 float r=length(p);
 float star=bar(sin(atan2(p.y,p.x)*24.),.19,.095)*bar(r-.074,.017,.002);
 return max(star,max(bar(r-.05,.0015,.001),printAt(font,7,p,V(.049,.046),1.31)));
}
C paper(C color,C p,C rd,float t,Ink font){
 V v=p.xy+V(0,.251);
 float d=box(v,V(.466,.487)-.008)-.008;
 if(d>.023)return color;
 C pigment=C(.077,.054,.042);
 float light=.39+.56*sm(-.68,.45,-v.x+.19*v.y+.24*sin(t*.83));
 float fiber=.76+.24*grain2(v*889.)+.133*fb(v*184.);
 C card=pigment*fiber*light;
 float u=v.x-.19*v.y+.329*sin(t*1.73)+rd.x*.454;
 C foil=C(1.,.723,.335)*(.68+.238*light+.113*sin(6.*u))+
 C(1.04,.89,.632)*glow(u*7.9);
 float lines=max(bar(d+.023,.002,.001),bar(d+.034,.00075,.0008));
 float ink=printAt(font,0,v-V(0,.016),V(.763,.126),1.02);
 ink=max(ink,printAt(font,2,v+V(0,.119),V(.323,.025),1.3));
 ink=max(ink,printAt(font,1,v+V(0,.274),V(.143,.038),1.4));
 ink=max(ink,printAt(font,4,v+V(0,.39),V(.229,.023),1.38));
 ink=max(ink,monogram(v-V(0,.277),font));
 ink=max(ink,bar(v.y+.27,.0011,.001)*bar(abs(v.x)-.18,.041,.001));
 card=mix(card,foil*fiber,max(ink,lines));
 card+=C(.73,.476,.205)*bar(d,.0011,.001);
 color*=1.-.617*soft(d-.01,.009);
 return mix(color,card,soft(d));
}

C throughGlass(C p,C dir,C normal,float t,Ink font){
 C ray=refract(dir,normal,1./1.519);
 C reflec=reflect(dir,normal);
 C exitPoint=p+.004*ray;
 // Follow the glass wall all the way to the exit facet.
 for(int i=0;i<27;i++){
   float w=-bottleWall(exitPoint,0.);
   if(w<.0002)break;
   exitPoint+=ray*w*.84;
 }
 float travel=length(exitPoint-p);
 C ex=glassN(exitPoint);
 C outDir=refract(ray,-ex,1.519);
 bool tir=length(outDir)<.01;
 if(tir)outDir=reflect(ray,-ex);
 float w0=1.-abs(dot(dir,normal));
 float w1=1.-abs(dot(ray,ex));
 float fr=.042+.958*pow(w0,5.);
 C source=cyclo(exitPoint,outDir,t)+.56*boxes(outDir,t);
 if(tir)source=boxes(outDir,t)*.83+C(.044,.022,.013);
 source+=C(.271,.137,.054)*sm(.45,.87,-outDir.y);
 C q=p+.046*ray;
 for(int i=0;i<11;i++){
    float ds=bottleWall(q,.084);
    if(ds<.00008)break;
    q+=ds*ray;
 }
 float path=max(0.,travel-distance(q,p)-.089);
 float fill=.363+.009*sin(5.4*q.x+t*4.7)*(.23+.77*glow((t-6.)*.8));
 float liquid=sm(.0,.079,path)*sm(-.957,-.933,q.y)*sm(.006,.0,q.y-fill);
 // Wavelength-dependent absorption. Band the meniscus and light the heavy base.
 C amber=source*exp(-C(.83,1.53,4.72)*path);
 float edge=glow((abs(q.x)-.649)*21.);
 float foot=glow((q.y+.901+.021*cos(5.9*q.x))*24.);
 float blaze=.56+.44*sm(.8,-.54,p.x+.77*sin(.93*t));
 amber+=C(1.04,.511,.055)*(foot*.48+edge*.376+.24*sm(.12,-.93,q.y))*blaze;
 amber+=C(1.53,.722,.111)*glow((q.y-fill+.037)*28.)*.32;
 amber*=.52+.52*sm(.002,.025,abs(q.y-fill));
 C col=mix(source*.84,amber,liquid);
 col+=C(1.,.69,.273)*bar(q.y-fill,.002,.0012)*.41;
 col+=C(1.16,.661,.17)*bar(exitPoint.y+1.074+.076*sq(exitPoint.x),.009,.011);
 col+=C(.53,.256,.062)*glow((exitPoint.y+.975)*33.);
 col*=1.-.414*bar(exitPoint.y+1.023,.023,.022);
 col*=.23+.77*sm(.02,.265,travel);
 col*=1.-.54*sm(.15,.9,w1);
 col+=boxes(reflec,t)*(.067+fr);
 col+=C(1.9,1.1,.29)*light(reflec,C(.48,.06,-.89),41.);
 float tube=bar((p+ray*.35).x-.027*sin(3.*p.y),.005,.003)*sm(-.955,-.926,p.y);
 col*=1.-tube*.115;
 if(normal.z>.985&&abs(p.x)<.51)col=paper(col,p,dir,t,font);
 return col;
}
C castFlacon(Ray ray,float t,float lift,Ink font,thread float &dist){
 float d=0.;C p=0.;V hit=V(1.,0.);
 for(int i=0;i<92;i++){
   p=ray.o+ray.d*d;
   hit=bottle(p,lift);
   if(hit.x<.00018||d>12.)break;
   d+=hit.x*.829;
 }
 if(hit.x>.00039){dist=100.;return cyclo(ray.o,ray.d,t);}
 dist=d;
 C n=bNormal(p,lift);
 if(hit.y==1.)return throughGlass(p,ray.d,n,t,font);
 C r=reflect(ray.d,n);
 float a=atan2(p.x,p.z);
 float h=p.y-1.003-lift;
 C c=vectorMetal(n,ray.d,C(1.08,.684,.279),.54*sin(t*.8),.043);
 c+=C(.13,.091,.029)+.575*boxes(r,t)*C(1.,.796,.471);
 if(hit.y==3.){
   float grip=.5+.5*sin(a*86.);
   c=C(.019,.014,.011)+(.081+.241*grip)*c;
   c+=C(1.12,.739,.211)*bar(h-.192,.0025,.001)*(.46+grip*.51);
   c*=.71+.29*glow(h*5.);
 }else if(hit.y==4.){
   c=C(.034,.018,.013)+.123*c;
   c+=C(1.,.656,.267)*monogram(p.xz*.48,font);
 }else{
   c*=.91+.104*grain2(V(a*9.,p.y*2112.));
   if(p.z>.108&&p.y>.821&&p.y<1.){
     float d0=length(p.xy-V(0,.902));
     c=mix(c,C(.125,.094,.067),soft(d0-.027));
     c=mix(c,C(.023,.016,.014),soft(d0-.009));
     c+=.69*bar(d0-.027,.002,.001);
   }
   c*=1.-.51*bar(p.y-.637,.003,.001);
 }
 return c;
}
C water(C p,C dir,float t,float lift,Ink font){
 V q=p.xz;
 float r=length(q*V(.843,1.));
 float a=atan2(q.y,q.x);
 float life=sm(5.72,5.99,t)*sm(12.,7.,t);
 float ripple=(r-.46-(t-5.83)*.82);
 float wave=cos(42.*r-4.2*t+.34*sin(a*4.))*glow((r-1.12)*1.45);
 float ring=sin(29.*ripple)*glow(ripple*1.56)*life;
 V slope=(.021*wave+.054*ring)*V(cos(a),sin(a));
 slope+=.0062*V(fb(q*9.+.28*t),fb(q*12.-.61*t))-.003;
 C n=normalize(C(slope.x,1.,slope.y));
 C ref=reflect(dir,n);
 float h;
 C reflected=castFlacon({p+.003*n,ref},t,lift,font,h);
 float fresnel=.043+.91*pow(1.-saturate(-dot(dir,n)),4.6);
 C c=C(.021,.014,.009)+reflected*(.29+.67*fresnel);
 c+=.376*boxes(ref,t)*(.15+fresnel);
 float caustic=glow((p.x+.39+.34*p.z+.177*sin(6.*a+.27*t))*5.3)*sm(1.97,.32,r);
 c+=C(.77,.283,.032)*(.41+.59*wave)*caustic;
 c+=C(.272,.135,.035)*glow((r-1.02-.123*sin(t*1.71)) * 17.)*(.29+.44*wave);
 c*=sm(-.04,.094,box(q,V(.751,.372)));
 return c;
}
C scene(V uv,float t,Ink font,thread float &blur){
 float lift=0.,depth;
 C focus;
 Ray ray;
 if(t<3.5){
   float f=ramp(t,0.,3.5);
   ray=camera(uv,C(-.661+.473*f,-.935+.171*f,.32),3.7,3.8-.64*f,-.78+.606*f,.142-.14*f,-.163+.16*f);
   focus=mix(C(-.669,-1.116,.39),C(-.2,-.72,.393),sm(.4,3.,t));depth=.066;
 }else if(t<6.7){
   float f=ramp(t,3.5,6.7);
   lift=.65*sm(5.85,4.54,t)+.016*glow((t-5.936)*21.);
   ray=camera(uv,C(0,.849+.18*lift,.049),4.06,4.1-1.02*f,-.645+.93*f,.29-.428*f,.037-.059*f);
   focus=mix(C(0,.9,.14),C(0,.989,.381),sm(5.3,6.33,t));depth=.056;
 }else if(t<10.){
   float f=ramp(t,6.7,10.);
   ray=camera(uv,C(.332-.395*f,-.115-.154*f,.37),4.32,4.05-1.43*f,1.11-1.36*f,.23-.274*f,-.175+.238*f);
   focus=mix(C(.591,.0,.39),C(.0,-.211,.387),sm(6.8,8.52,t));depth=.044;
 }else if(t<12.75){
   float f=ramp(t,10.,12.75);
   ray=camera(uv,C(0,-.063+.085*f,0),5.17+1.44*f,2.345-.161*f,-.762+.799*f,.136-.054*f,.032-.047*f);
   focus=C(0,-.19,.283);depth=.004;
 }else{
   float f=outExpo((t-12.75)/4.43);
   ray=camera(uv-V(.387,-.006),C(0,-.005,0),6.7,2.37-.267*f,.547-.329*f,.116-.069*f,0.);
   focus=C(0,0,.267);depth=.004;
 }
 float floorD=ray.d.y<0.?(-1.175-ray.o.y)/ray.d.y:100.;
 float d;
 C c=castFlacon(ray,t,lift,font,d);
 blur=d>16.?.018:coc(ray,ray.o+d*ray.d,focus,depth);
 if(floorD>0.&&floorD<min(13.,d)){
   C ground=ray.o+ray.d*floorD;
   float f=sm(6.9,2.32,length(ground.xz));
   c=mix(c,water(ground,ray.d,t,lift,font),f);
   blur=mix(blur,coc(ray,ground,focus,depth*.57),f);
 }
 // Fine, backlit dust in front of the strip. Do not tint the printed mark.
 for(int i=0;i<3;i++){
   float fi=float(i);
   V pos=uv*(12.+fi*7.)+V(.09*t*(1.+fi),-.28*t);
   float ran=hash(floor(pos));
   V q=fract(pos)-.5+.213*sin(V(ran*27.,ran*63.)+.61*t);
   c+=C(1.,.68,.342)*glow(length(q)*mix(12.,58.,ran))*.54*sm(.884,.987,ran);
 }
 float opening=sm(.01,1.34,t);
 if(t<3.5)c*=.23+.77*sm(-.51,.38,uv.x-.29*uv.y+opening*1.71-.51);
 if(t>=12.75){
    V q=uv+V(.368,.0);
    float f=sm(12.81,13.68,t);
    c=mix(c,C(.027,.012,.009),.77*sm(.21,-.382,uv.x)*f);
    float logo=printAt(font,0,q-V(0,.014+.018*f),V(.681,.117));
    float num=printAt(font,5,q-V(0,.192),V(.334,.019),1.34);
    float desc=printAt(font,6,q+V(0,.139),V(.221,.031),1.16);
    c=mix(c,C(1.076,.939,.748),f*max(logo,num));
    c=mix(c,C(.976,.729,.423),sm(13.35,14.33,t)*desc);
    if(uv.x<.04)blur=0.;
 }
 return c*sm(0.,.51,t)*sm(16.,15.51,t);
}
