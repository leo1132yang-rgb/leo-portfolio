// ZIPPA — three can finishes, pull tab, packed droplets, fruit and carbonation.
C skin(float f){
 return f==1.?C(.243,.603,.032):f==2.?C(.99,.086,.301):C(.995,.236,.009);
}
C juice(float f){
 return f==1.?C(.852,.977,.194):f==2.?C(1.06,.329,.35):C(1.13,.529,.039);
}
constant C milk=C(1.15,1.077,.821);

// Citrus in section. Cells radiate outwards with a different seed for each segment.
V cells(V x){
 V id=floor(x);
 float a=4.,b=4.,seed=0.;
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
   V v=id+V(i,j);
   float k=hash(v);
   V q=v+.13+.74*V(k,hash(v+3.173))-x;
   float d=dot(q,q);
   if(d<a){b=a;a=d;seed=k;}else if(d<b)b=d;
 }
 return V(sqrt(b)-sqrt(a),seed);
}
C pulp(V p,float f,float lightness){
 float r=length(p);
 float a=atan2(p.y,p.x);
 float seed=grain2(p*171.);
 float h=grain2(p*83.);
 float fiber=grain2(p*45.);
 float irregular=.023*fb(V(a*4.,2.))+.012*fiber;
 r+=irregular;
 C white=C(1.084,.952,.679)*(.75+.27*fiber+.093*seed);
 C col=skin(f)*(.55+.25*h+.34*seed);
 if(r<.963){
   col=white;
   float b=a*5./P+.139*sin(3.*a)+.076*sin(7.*a)+.029*grain2(p*6.);
   float d=abs(fract(b)-.5)*r;
   float segment=sm(.869,.839,r)*sm(.039,.132,r-.024*sin(a*11.))*sm(.009,.021+fiber*.009,d);
   if(segment>.0){
     float u=fract(b+.5);
     V q=V(r*16.4+1.76*sin(u*2.6),u*(6.+17.*r)+.94*grain2(p*8.));
     V cell=cells(q+floor(b+.5)*4.074);
     float rim=glow(cell.x*12.);
     float trans=.806+.357*cell.y-.204*rim+.131*glow((cell.x-.128)*13.);
     C flesh=mix(skin(f)*.93,juice(f)*1.18,cell.y*.64+.27*h+.15*seed);
     flesh*=trans*(.77+.22*sm(.11,.61,r));
     flesh+=C(.392,.239,.111)*glow((r-.799)*11.);
     flesh+=white*.17*bar(d,.033,.011);
     flesh+=white*sm(.84,.964,(h+fiber)*.38+seed*.57)*.67;
     flesh+=C(.602,.602,.49)*glow((cell.x-.115)*38.)*sm(.52,.91,h)*sm(.11,.76,cell.y);
     col=mix(col,flesh,segment);
   }
   col+=C(.34,.21,.13)*sm(.94,.96,r);
 }
 return col*(lightness+.109*p.y-.088*p.x);
}
// A rotating, bevel-edged solid cylinder, projected into the product's studio.
C fruit(C bg,V delta,float radius,float tilt,float a,float spin,float f,float blurSize,thread float &blur){
 V v=rot(delta/radius,a);
 if(length(v)>1.12)return bg;
 float sn=sin(tilt),cs=max(.055,cos(tilt));
 float r0=length(V(v.x,(v.y+.115*sn)/cs));
 float side=length(V(v.x,(v.y-.115*sn)/cs));
 float w=min(r0,side);
 if(abs(v.x)<1.&&abs(v.y)<.115*abs(sn))w=abs(v.x);
 if(w>1.001)return bg;
 float elev=clamp((v.y-cs*sqrt(max(.0,1.-v.x*v.x)))/(.115*max(.005,abs(sn))),-1.,1.);
 V q=V(asin(clamp(v.x,-.999,.999)),elev*.122);
 float h=grain2(93.*q),g=fb(23.*q);
 C c=skin(f)*(.72+.34*h+.42*g)*(.87-.37*v.x);
 c+=C(.243,.151,.033)*grain2(q*61.)*h;
 c+=C(.321,.182,.087)*glow((v.x+.546)*6.)*(h+g);
 c+=C(.34,.31,.19)*sm(.72,.91,h)*glow((elev+.1)*1.26);
 if(r0<=1.){
   V p=rot(V(v.x,(v.y+.115*sn)/cs),spin);
   c=pulp(p,f,.71+.264*cs);
   c+=C(.53,.34,.162)*glow((r0-.985)*79.)*sm(-.2,.63,p.y);
 }
 blur=blurSize*(1.+.5*v.y)+v.y*radius*sn*.019;
 return c;
}
float tabPort(V x){return box((x-V(0,.243))*V(.845,1.),V(.17,.144)-.12)-.12;}
V can(C p,float pop){
 float r=length(p.xz),y=abs(p.y);
 float radius=.626-.085*sm(1.037,1.225,y);
 // Recessed rolled rim, scored port and a tab hinged on its real pivot.
 V d=V(box(V(r,p.y),V(radius-.041,1.18)-.008)-.049,1.);
 d=nearPair(d,V(length(V(r-.542,y-1.248))-.024,2.));
 d=nearPair(d,V(length(V(r-.491,p.y-1.225))-.013,2.));
 float port=tabPort(p.xz);
 float lid=drum(p.xzy-C(0,0,1.237),.51,.008,.005);
 if(pop>.005)lid=max(lid,-port-.011);
 d=nearPair(d,V(lid,3.));
 C tab=p;tab.yz=rot(tab.yz-V(1.264,0.),-pop*.923);
 float key=box(tab.xz-V(0,-.068),V(.127,.257)-.105)-.105;
 float cut=box(tab.xz-V(0,-.202),V(.078,.089)-.064)-.064;
 float cut2=box(tab.xz-V(0,.107),V(.069,.041)-.032)-.032;
 V edge=V(max(key,-min(cut,cut2)),abs(tab.y)-.012)+.005;
 d=nearPair(d,V(length(max(edge,0.))+min(0.,max(edge.x,edge.y))-.005,4.));
 d=nearPair(d,V(drum(p.xzy-C(0,0,1.273),.042,.022,.01),5.));
 return d;
}
C canNormal(C p,float pop){
 C e=C(.00032,0,0);
 return normalize(C(can(p+e,pop).x-can(p-e,pop).x,can(p+e.yxz,pop).x-can(p-e.yxz,pop).x,can(p+e.zyx,pop).x-can(p-e.zyx,pop).x));
}
C canPrint(V x,float f,Ink font){
 float y=x.y;
 float wave=x.x+.294*sin(y*3.8+1.)+.4*y+.074;
 C color=mix(skin(f),juice(f),sm(.0,.005,wave+.16));
 color=mix(color,milk,bar(wave+.109,.019,.003));
 color=mix(color,skin(f),sm(.86,.865,wave));
 C accent=f==1.?C(.08,.339,.066):f==2.?C(.69,.008,.108):C(.79,.049,.008);
 color=mix(color,accent,sm(-.417,-.422,wave));
 color=mix(color,accent,sm(1.,1.006,abs(y)));
 if(abs(x.x)<1.2){
   V b=rot(x-V(-.014,.081),-1.267);
   b.x-=.152*b.y;
   float shadow=printAt(font,0,b+V(.012,.034),V(1.67,.65));
   float logo=printAt(font,0,b,V(1.67,.65));
   color=mix(color,accent,shadow);
   color=mix(color,milk,logo);
   float top=printAt(font,2,x-V(0,.968),V(.532,.044),1.3);
   float bottom=printAt(font,4+int(f),x+V(0,.844),V(f==1.?.278:f==2.?.683:.506,.068),1.3);
   float vol=printAt(font,3,x+V(0,.953),V(.207,.044),1.6);
   color=mix(color,C(.16,.069,.018),max(top,max(bottom,vol)));
   V q=x-V(.51,-.551);
   float r=length(q);
   if(r<.205){
     color=mix(color,milk,soft(r-.202));
     color=mix(color,accent,soft(r-.175)*sm(.006,.012,abs(sin(atan2(q.y,q.x)*5.))*r));
   }
 }else{
   x.x=abs(x.x)-1.66;
   for(int i=0;i<6;i++)color=mix(color,milk,.78*soft(box(x-V(0,.44-float(i)*.046),V(.242,.007))));
   color=mix(color,milk,printAt(font,1,x+V(0,.015),V(.504,.06),1.2));
   color=mix(color,accent,bar(x.y+.5,.134,.003)*bar(x.x,.26,.002)*sm(-.5,.1,sin(x.x*171.+sin(x.x*54.))));
 }
 return color;
}

// Local spherical caps over the printed metal. Sample the artwork again behind
// the interface so the logotype bends under a bead of condensation.
C condensation(C c,V uv,float t,float scale,float density,float flavor,Ink font){
 V a=uv*scale;
 V key=floor(a);
 float seed=hash(key);
 if(seed<density)return c;
 float h=hash(key+11.1);
 V delta=fract(a)-.5+.258*sin(V(392.,229.)*seed);
 float radius=.043+.19*pow(h,3.);
 V q=delta/radius;
 q.y*=.84+.14*seed;
 q.x+=.067*sin(4.*q.y+h*4.17);
 float r=length(q);
 if(r>1.38)return c;
 float contact=glow((length(q+V(.09,.126))-1.)*7.);
 c*=1.-contact*.42;
 if(r>1.)return c;
 C n=normalize(C(q,sqrt(max(0.,1.-r*r))));
 C rr=reflect(C(0,0,-1),n);
 C under=canPrint(uv-.68*delta/scale,flavor,font);
 float f=.035+.91*pow(1.-n.z,4.);
 float edge=glow((r-.805)*14.)*sm(.1,-.69,q.y);
 C x=mix(c,under,.66)*(.79+.27*sm(.0,-.82,q.y));
 x+=C(1.,.813,.61)*edge*.91;
 x+=C(1.44,1.5,1.58)*light(rr,C(-.588,.728,.631),53.);
 x+=C(.82,.86,.94)*light(rr,C(.835,.23,-.331),36.);
 x+=f*C(1.,.806,.582);
 return mix(c,x,sm(1.,.97,r));
}
C aluminum(C p,C n,C dir,float t,float kind,float pop){
 float rad=length(p.xz);
 float a=atan2(p.z,p.x);
 C tint=C(.893,.906,.922);
 float sweep=.64*t+.44;
 C c=vectorMetal(n,dir,tint,sweep,.18);
 if(kind==3.){
   float hole=tabPort(p.xz);
   C n2=normalize(n+C(p.x*.11,.0,p.z*.16));
   float h=.62+.19*cos(a*2.+sweep)+.135*sq(cos(a*3.-1.5));
   c=.27*vectorMetal(n2,dir,tint,sweep,.235)+tint*h;
   c*=.84+.119*grain2(p.xz*737.)+.061*sin(953.*rad);
   c*=1.-.71*bar(rad-.458,.011,.003);
   c+=.28*bar(rad-.438,.006,.003);
   c*=1.-.85*bar(hole,.004,.002);
   c+=.24*bar(hole-.008,.002,.0014);
   c*=1.-.379*soft(box(p.xz-V(.014,-.059),V(.136,.262)-.1)-.1,.029+.13*pop);
   c*=1.-.44*sm(.453,.52,rad);
 }
 if(kind==4.){
   C u=p;u.yz=rot(u.yz-V(1.264,0.),-.923*pop);
   float b=box(u.xz-V(0,-.068),V(.127,.257)-.105)-.105;
   c=.72*c*tint+.108;
   c+=.41*bar(b+.013,.005,.003);
   c*=1.-.48*bar(length(u.xz)-.068,.004,.002);
 }
 if(kind==5.)c+=.141;
 if(rad<.505&&p.y<1.229&&p.y>1.2)c=C(.058,.023,.009)+.26*bar(tabPort(p.xz),.005,.005);
 return c;
}
C soda(C bg,V uv,float t,float az,float el,float roll,float lens,float f,Ink font,thread float &blur){
 float pop=sm(1.131,1.433,t)*(.22+.78*sm(1.787,1.442,t));
 float macro=sm(4.,6.5,t);
 C target=t<2.?C(0,1.248,0):t<6.5?C(.22-.22*macro,-.488+.798*macro,.51):C(0.,0.,0.);
 Ray ray=camera(uv,target,5.,lens,az,el,roll);
 float d=0.;V hit;C p;
 for(int j=0;j<103;j++){
   p=ray.o+d*ray.d;hit=can(p,pop);if(hit.x<.00017||d>9.)break;
   d+=.76*hit.x;
 }
 if(hit.x>.0004)return bg;
 C n=canNormal(p,pop);
 if(t<2.)blur=coc(ray,p,C(0,1.263,-.21+.42*sm(.39,1.55,t)),.056);
 else if(t<6.5)blur=coc(ray,p,C(.283-.31*macro,-.391+.651*macro,.57),.061);
 else blur=coc(ray,p,C(0,0,.508),.0035);
 if(hit.y!=1.||abs(p.y)>1.194){
    C c=aluminum(p,n,ray.d,t,hit.y,pop);
    if(hit.y==3.&&length(p.xz)>.263){
      V x=p.xz*23.;float h=hash(floor(x));
      if(h>.77){
        V q=(fract(x)-.5+.27*sin(V(46.,20.)*h))/(.07+.137*hash(floor(x)+54.));
        c*=1.-.63*glow((length(q)-.855)*6.);
        c+=1.4*glow(length(q+V(.487,.38))*5.);
      }
    }
    return c;
 }
 V coord=V(atan2(p.x,p.z)*.622,p.y);
 C color=canPrint(coord,f,font);
 C key=normalize(C(-.73,.643,.816));
 float a=atan2(p.x,p.z)-az;
 float lightAngle=a+.08*p.y+.21*sin(1.78*t);
 float k=.33+.72*saturate(dot(key,n))+.31*glow((a-1.29)*3.3);
 color*=k;
 C ref=reflect(ray.d,n);
 color+=.051*studio(ref,.14*t);
 color+=C(.454,.436,.365)*glow((lightAngle+.66)/.188);
 color+=C(.236,.225,.185)*glow((lightAngle-.793)*13.);
 color+=C(.693,.811,.966)*glow((a+1.26)*15.);
 color+=.462*pow(1.-saturate(-dot(n,ray.d)),5.);
 color*=.971+.047*grain2(coord*641.);
 color=condensation(color,coord,t,6.7,.522,f,font);
 color=condensation(color,coord,t,14.3,.687,f,font);
 color=condensation(color,coord,t,46.,.851,f,font);
 return color;
}

// Thin sheets at the leading edge of a splash. Two high-intensity strips
// reflect along the curved lip, with attenuated colour through the body.
C clearWater(C bg,C n,float thickness,float fresnel){
 C r=reflect(C(0,0,-1),n);
 float rim=pow(1.-abs(n.z),3.);
 C c=bg*(.74+.12*n.z)+C(.189,.129,.058)*(.4+n.y);
 c=mix(c,C(.992,.637,.156),.13*thickness);
 c+=C(1.,.97,.92)*(1.65*light(r,C(-.3,.8,.45),14.)+2.*light(r,C(.85,.24,.176),39.));
 c+=C(.87,.961,1.075)*glow((r.y+.42+r.x*.29)*11.)*.91;
 c+=rim*C(.95,.91,.799)*fresnel;
 return c;
}
C splash(C bg,V uv,float t,float outer,float phase,float speed,thread float &blur){
 V q=rot(uv,.24+.37*phase);
 q.y*=1.39;
 float a=atan2(q.y,q.x);
 float r=length(q);
 float angular=cos(7.*a+phase+speed*t);
 float h=fb(q*6.34+V(.67*t,phase));
 float cut=grain2(q*21.+h*2.);
 float radius=outer+.061*angular+.033*sin(17.*a+phase)+.126*(h-.5);
 float shape=fb(q*3.43+V(t*.34,phase));
 float w=.015+.155*pow(max(h,0.),1.73)+.023*sin(5.*a)+.087*(shape-.437);
 float dist=(r-radius)/max(w,.006);
 if(abs(dist)>1.06)return bg;
 float hole=sm(.564,.718,cut)*sm(.235,.594,h);
 float alpha=sm(1.,.951,abs(dist))*(1.-hole)*sm(.328,.442,shape+.046*sin(21.*a));
 if(alpha<.003)return bg;
 V x=V(cos(a),sin(a))*dist+.782*V(grain2(q*26.+t)-.5,cut-.5);
 x+=.56*V(grain2(q*65.+.28*t)-.5,grain2(q*61.+.17*t)-.5);
 x+=.229*V(grain2(q*144.)-.5,grain2(117.*q)-.5);
 C n=normalize(C(x,sqrt(max(.004,1.-dot(x,x)))));
 C c=clearWater(bg,n,1.,.76);
 C incident=reflect(C(0,0,-1),n);
 c=mix(c,vectorMetal(n,C(0,0,-1),C(.987,.909,.853),phase,.02),.29);
 c*=1.-.341*bar(incident.x-.32,.127,.067);
 c*=1.-.343*glow((abs(dist)-.68)*13.);
 c+=.588*glow((abs(dist)-.912)*17.);
 c+=C(1.,.972,.91)*.876*sm(.54,.662,cut);
 blur=mix(blur,.00088+.0006*angular,alpha);
 return mix(bg,c,alpha);
}
// A cloud of droplets. Each sector has its own launch speed, ballistic
// trajectory, inclination and streaming shape. No per-frame reseeding.
C spray(C bg,V uv,float age,float flavor,float size,float speed,float fade,thread float &blur){
 if(age<0.||fade<.002)return bg;
 for(int i=0;i<6;i++){
   float layer=float(i);
   float salt=hash(V(layer,flavor));
   float g=.071+.041*salt;
   V v=uv+V(0,age*age*g);
   float r=length(v),a=atan2(v.y,v.x);
   float count=43.+layer*11.;
   float u=(a/T+.5)*count+salt*6.;
   float id=floor(u);
   float h=hash(V(id,layer+flavor));
   float seed=hash(V(id+59.,flavor+layer));
   float angle=((id+.18+.64*h-6.*salt)/count-.5)*T;
   float dist=.105+speed*age*(.231+.786*seed+.097*layer);
   float radius=size*(.061+.77*pow(h,5.))*(1.-layer*.101);
   radius=min(radius,max(.0005,.32*dist*T/count));
   if(abs(r-dist)>radius*2.14)continue;
   V off=rot(v,-angle)-V(dist,0);
   float d=length(off*V(.64+.3*seed,1.))/radius;
   if(d>1.06)continue;
   V nxy=rot(off/radius,angle);
   C n=normalize(C(nxy,sqrt(max(1.-d*d,.001))));
   C c=clearWater(bg,n,.26,1.13);
   c+=.73*glow(length(nxy-V(-.35,.473))*5.7);
   float k=fade*sm(1.,.84,d);
   bg=mix(bg,c,k);
   blur=mix(blur,.0005+.005*abs(seed-.63)*layer*.39,k);
 }
 return bg;
}
C scene(V uv,float t,Ink font,thread float &blur){
 V q=uv;
 float x=.57*q.x+.39*q.y;
 C bg=mix(C(.57,.041,.012),C(1.184,.527,.042),sm(-.4,.57,x));
 bg+=C(.68,.366,.089)*glow(length((uv-V(.28,.127))*V(.84,1.5))*1.51);
 blur=.013;
 if(t<2.){
   float f=ramp(t,0.,2.);
   float rise=sm(1.318,1.974,t);
   V pos=q+V(.071-.071*f,-.11+.12*f);
   bg=soda(bg,pos,t,.419-.67*f,.776+.75*f,-.65+.83*f,7.57-2.97*f,0.,font,blur);
   bg=spray(bg,uv+V(.0,.135),t-1.283,4.,.034,1.77,sm(2.03,1.68,t),blur);
   if(rise>.0001)bg=fruit(bg,uv,1.153*rise,.219,2.45,.4*t,0.,.001,blur);
 }else if(t<4.){
   float f=ramp(t,2.,4.);
   float k=outExpo((t-2.)/1.71);
   float radius=1.153-.869*k;
   V p=uv+V(.112*sm(.02,.71,f),.047*sm(.4,1.,f));
   bg=splash(bg,p,t,radius+.103+.12*f,1.,1.36,blur);
   bg=spray(bg,p,t-1.26,4.,.055,.585,1.,blur);
   bg=fruit(bg,p,radius,.219+.458*sin(3.*f),2.45+.98*f,.8+2.17*f,0.,.00053,blur);
   bg=fruit(bg,p-V(.765-.23*f,.43-.31*f),.027+.228*f,.997-.123*f,-.69,3.1*f,1.,.0039,blur);
   bg=fruit(bg,p-V(-.806+.369*f,-.413+.174*f),.175*f+.01,.693,-.728+.77*f,1.16*f,2.,.006,blur);
   bg=spray(bg,p,t-1.89,7.,.031,.96,.84,blur);
   bg=spray(bg,p,t-1.57,10.,.018,.388,.81,blur);
 }else if(t<6.5){
   float u=ramp(t,4.,6.5);
   bg=soda(bg,q,t,.912-1.348*u,-.31+.671*u,-.51-.55*u,6.28-3.17*u,0.,font,blur);
 }else if(t<9.){
   float u=ramp(t,6.5,9.);
   float k=outExpo(u);
   V pos=q+V(-.18+.25*k,.079-.11*sin(P*u));
   bg=splash(bg,pos,t,.293+.33*k,-.36,.67,blur);
   bg=fruit(bg,pos-V(.651-.191*k,.21+.053*sin(u*T)),.234,.667+.64*u,-1.57*u,2.05*u,0.,.0021,blur);
   bg=fruit(bg,pos-V(-.49+.079*u,-.373+.81*u),.212,.219+.81*u,.49-u,-3.*u,1.,.003,blur);
   bg=spray(bg,pos,t-6.304,2.,.058,.465,.95,blur);
   bg=soda(bg,pos,t,-1.52+1.788*k,.3-.51*u,.1-.69*sin(P*u),2.226-.747*k,0.,font,blur);
   bg=fruit(bg,uv-V(.746-.238*u,-.281-.118*cos(4.*u)),.222,1.102,-2.131*u,.99*u,2.,.006,blur);
   bg=spray(bg,pos,t-6.49,5.,.027,.784,.88,blur);
   bg=spray(bg,pos,t-6.05,9.,.014,.514,.86,blur);
 }else if(t<12.){
   float u=ramp(t,9.,12.);
   float f=outExpo(sm(0.,.78,u));
   bg=splash(bg,q,t,.572+.319*f,.379,.436,blur);
   bg=spray(bg,q,t-8.63,8.,.045,.356,1.,blur);
   bg=soda(bg,q+V(.366+.101*f,-.281+.245*f),t,.324-.235*f,.116,.62-.45*f,1.374,1.,font,blur);
   bg=soda(bg,q+V(-.324-.153*f,.32-.29*f),t,-.421+.281*f,.028,-.674+.5*f,1.411,2.,font,blur);
   bg=soda(bg,q+V(.04-.06*f,-.077+.088*f),t,-.12+.235*f,.16-.16*f,-.31+.369*f,1.896-.268*f,0.,font,blur);
   bg=fruit(bg,uv-V(-.603,-.469+.136*sin(P*u)),.205,1.02,.552+.99*u,.4-u,0.,.0044,blur);
   bg=fruit(bg,uv-V(.659,.48+.095*cos(4.*u)),.244,.821,-1.067-u,.5+u,2.,.0038,blur);
   bg=spray(bg,q,t-8.895,4.,.022,.485,.81,blur);
 }else{
   float u=ramp(t,12.,16.);
   float f=sm(12.031,12.769,t);
   V x=uv+V(.376,-.035);
   x.x-=.19*x.y;
   bg=mix(C(.841,.079,.006),C(1.137,.478,.026),sm(-.741,.718,q.x+.26*q.y));
   bg+=C(.572,.49,.093)*glow(length((uv-V(.42,.161))*V(1.52,1.74))*1.72);
   bg=splash(bg,q-V(.542,.016),t,.434-.038*u,.36,.413,blur);
   bg=fruit(bg,q-V(.771,.243+.038*sin(t*2.)),.251,.956,1.64*u,.72*u,1.,.004,blur);
   bg=fruit(bg,q-V(.251,-.161+.061*sin(t*1.52)),.238,.79,-.51-.98*u,u,0.,.002,blur);
   bg=spray(bg,q-V(.417,.05),t-11.21,3.,.031,.218,sm(.015,.265,uv.x),blur);
   bg=soda(bg,q-V(.43,.016*sin(4.*u)),t,-.245+.31*u,.188,-.463+.194*f,1.658-.164*u,0.,font,blur);
   bg=fruit(bg,q-V(.655,-.427+.016*cos(t*3.)),.211,1.11,-.597+.271*u,.31*u,0.,.002,blur);
   V dims=V(.789,.246)*(.92+.08*f);
   bg=mix(bg,C(.576,.041,.008),f*printAt(font,0,x+V(.005,.009),dims));
   bg=mix(bg,milk,f*printAt(font,0,x,dims));
   bg=mix(bg,milk,sm(12.49,13.23,t)*printAt(font,9,q-V(-.374,-.181),V(.338,.046)));
   bg=mix(bg,milk,sm(12.24,12.94,t)*printAt(font,10,q-V(-.339,.242),V(.337,.022)));
   if(q.x<.039)blur=0.;
 }
 return bg*sm(.0,.18,t)*sm(16.,15.65,t);
}
