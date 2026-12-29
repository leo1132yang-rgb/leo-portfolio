import * as T from "three";
import {human,puppy} from "./actors";
import {Paint,group,seeded,contactMaterial} from "./paint";
import {valley} from "./valley";
import {sites,planes,clamp,distance,regionAt,type Site,type Point} from "./route";
import {Motion} from "./motion";
import {villageLife} from "./villageLife";

const skyVertex=`
varying float height;
void main(){
 height=position.y/109.;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;
const skyFragment=`
uniform vec3 horizon;
uniform vec3 zenith;
varying float height;
void main(){
 gl_FragColor=vec4(mix(horizon,zenith,smoothstep(-.055,.31,height)),1.);
 #include <colorspace_fragment>
}`;
export function setup(canvas:HTMLCanvasElement,walk:Motion,labels:HTMLElement[],reduced:boolean){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:"high-performance"});
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
 renderer.shadowMap.autoUpdate=false;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(51,1,.065,155);
 const p=walk.p,rnd=seeded(11);
 const mat=new T.MeshLambertMaterial({vertexColors:true}),shade=contactMaterial();
 const fog=new T.FogExp2("#ffedbf",.023);
 scene.fog=fog;
 const sky=new T.Mesh(new T.SphereGeometry(109,30,18),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,vertexShader:skyVertex,fragmentShader:skyFragment,
 uniforms:{horizon:{value:fog.color},zenith:{value:new T.Color("#58b1e2")}}
 }));
 scene.add(sky);
 const hemi=new T.HemisphereLight("#dfecff","#ffd3bc",1.79);
 const sun=new T.DirectionalLight("#fff0cc",2.06);
 sun.castShadow=true;sun.shadow.mapSize.setScalar(1536);
 Object.assign(sun.shadow.camera,{near:.5,far:62,left:-17,right:17,top:17,bottom:-17});
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.028;sun.shadow.bias=-.00028;sun.shadow.radius=2;
 scene.add(hemi,sun,sun.target);
 const {areas,trees,signs}=valley(scene,mat);
 const ambient=villageLife(scene,mat,shade,walk);
 const actors=sites.map(s=>{
 if(!s.actor)return;
 const person=s.actor==="black"?puppy(scene,mat,shade):human(scene,s.actor,mat,shade);
 person.root.position.set(s.x,0,s.z);return person;
 });
 const leo=human(scene,"leo",mat,shade),dog=puppy(scene,mat,shade);
 const stickPaint=new Paint();
 stickPaint.rod("#7c391d",[-.36,0,0],[.36,.01,0],.036);
 stickPaint.rod("#ac6031",[.117,.01,0],[.23,.134,.014],.022,true);
 const branch=stickPaint.mesh(scene,mat,false);
 for(const actor of [...actors,leo,dog])actor?.root.traverse(o=>o.castShadow=false);
 const fire=new T.PointLight("#ff872e",22,7);
 fire.position.set(70,1,-1);scene.add(fire);
 const flames=Array.from({length:9},(_,i)=>{
 const m=new T.Mesh(new T.ConeGeometry(.21,1,6),new T.MeshBasicMaterial({color:i%2?"#ff6418":"#ffd12f"}));
 m.position.set(70+.32*Math.sin(i*7),.59,-1+.32*Math.cos(i*7));scene.add(m);return m;
 });
 const paper=new Paint();
 for(const s of [-1,1]){
 paper.add(new T.ConeGeometry(.24,.96,3),s<0?"#ffe7a5":"#fff9de",[s*.136,0,0],[1,1,.134],[1.58,s*.15,s*.22]);
 }
 paper.box("#ff9e32",0,-.05,0,.049,.19,.681);
 const aero=paper.build(), models=planes.map(q=>{
 const m=new T.Mesh(aero,mat);m.position.set(q.x,.73,q.z);scene.add(m);
 const ring=new T.Mesh(new T.TorusGeometry(.41,.015,5,22),new T.MeshBasicMaterial({color:"#ffde71"}));
 ring.rotation.x=Math.PI/2;ring.position.set(q.x,.06,q.z);scene.add(ring);
 return {m,ring};
 });
 const aim=new T.Mesh(new T.RingGeometry(.223,.29,25),new T.MeshBasicMaterial({color:"#fff2ba",side:T.DoubleSide}));
 aim.rotation.x=-Math.PI/2;scene.add(aim);
 const motes=new T.BufferGeometry();
 const dust=new Float32Array(160*3);
 for(let i=0;i<dust.length;i+=3){dust[i]=rnd()*32-16;dust[i+1]=rnd()*10;dust[i+2]=rnd()*22-14;}
 motes.setAttribute("position",new T.BufferAttribute(dust,3));
 const sparks=new T.Points(motes,new T.PointsMaterial({size:.057,color:"#fff7bb",transparent:true,opacity:.88,depthWrite:false}));
 scene.add(sparks);
 const birds=group(scene),wings:T.Mesh[]=[];
 for(let i=0;i<7;i++){
 const q=group(birds,rnd()*15,6+rnd()*3,-13+4*rnd());
 for(const s of [-1,1]){
 const wing=new Paint();wing.lump("#374953",s*.162,0,0,.21,.03,.075);
 wings.push(wing.mesh(q,mat,false));
 }
 }
 const tmp=new T.Vector3(),axis=new T.Vector3(),ray=new T.Raycaster();
 const field=new T.Plane(new T.Vector3(0,1,0),0);
 let W=1,H=1,pitch=.232,zoom=1;
 function resize(){
 if(!canvas.clientWidth||!canvas.clientHeight)return;
 W=Math.max(1,canvas.clientWidth);H=Math.max(1,canvas.clientHeight);
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,Math.sqrt(2150000/(W*H))));
 renderer.setSize(W,H,false);camera.aspect=W/H;
 camera.fov=W<H?59:51;camera.updateProjectionMatrix();
 }
 resize();const observer=new ResizeObserver(resize);observer.observe(canvas);
 let followX=p.x,followZ=p.z,lastShadowX=-1e4,wasHidden="",facing=0,angleOffset=0;
 const skyBlue=new T.Color("#50a9de"),haze=new T.Color("#ffeacf"),cool=new T.Color("#c8def2"),dusk=new T.Color("#ffbe89"),nightBlue=new T.Color("#6b668d");
 function frame(dt:number,dialog?:Site){
 const t=walk.time,x=p.x,z=p.z;
 ambient.update(dt);
 const winter=T.MathUtils.smoothstep(x,106,118);
 const evening=T.MathUtils.smoothstep(x,54,68)*(1-T.MathUtils.smoothstep(x,84,99));
 fog.color.copy(haze).lerp(dusk,evening).lerp(cool,winter);
 sky.material.uniforms.zenith.value.copy(skyBlue).lerp(nightBlue,evening).lerp(cool,winter);
 sun.color.set("#fff0cc").lerp(dusk,evening);
 hemi.intensity=1.63-.48*evening;sun.intensity=2.32-.45*evening;
 for(let i=0;i<6;i++)areas[i].visible=Math.abs(x-24*i)<54;
 const k=reduced?1:1-Math.exp(-dt*12);
 const targetX=dialog?(x+dialog.x)/2:x,targetZ=dialog?(z+dialog.z)/2:z;
 followX+=(targetX-followX)*k;followZ+=(targetZ-followZ)*k;
 facing+=((dialog?1:0)-facing)*k;
 const length=zoom*(W<H?6.65:5.97)*(1-.185*facing);
 const axisYaw=dialog?Math.atan2(dialog.x-x,dialog.z-z)-p.yaw:0;
 const adjust=dialog?(Math.cos(axisYaw)>0?1:-1)*Math.asin(Math.cos(axisYaw)**2):0;
 angleOffset+=(adjust*.72-angleOffset)*k;
 const cz=Math.cos(p.yaw+angleOffset),cx=Math.sin(p.yaw+angleOffset);
 const angle=pitch+.096*facing;
 camera.position.set(followX+cx*length*Math.cos(angle),1.68+length*Math.sin(angle),followZ+cz*length*Math.cos(angle));
 camera.lookAt(followX,1.68-.81*facing,followZ);
 camera.updateMatrixWorld();sky.position.copy(camera.position);
 const hidden:string[]=[];
 trees.forEach(({object,x:tx,z:tz},i)=>{
 const dx=tx-x,dz=tz-z,along=dx*cx+dz*cz,side=dx*cz-dz*cx;
 object.visible=!(along>.18&&along<length+1.56&&Math.abs(side)<(along>1.82?2.27:.741));
 if(!object.visible)hidden.push("t"+i);
 });
 signs.forEach((g,i)=>{
 g.visible=!(camera.position.z< -5.14&&Math.abs(camera.position.x-i*24)<14.6);
 if(!g.visible)hidden.push("h"+i);
 });
 if(Math.abs(lastShadowX-x)>3.1||hidden.join()!==wasHidden){
 sun.position.set(x+16,17,10);sun.target.position.set(x,0,0);
 renderer.shadowMap.needsUpdate=true;lastShadowX=x;wasHidden=hidden.join();
 }
 leo.root.position.set(x,0,z);leo.root.rotation.y=walk.look;
 const run=walk.fetchRun;
 leo.animate(t,dialog?0:walk.stride,walk.phase,dialog?0:walk.height,!!dialog&&dialog.index===0||!!run&&run.elapsed<.3);
 branch.visible=!!run;
 if(run){
 const u=clamp(run.elapsed/.81,0,1);
 if(run.returning){
 branch.position.set(walk.dog.x+Math.sin(walk.dogYaw)*.53,.44,walk.dog.z+Math.cos(walk.dogYaw)*.53);
 branch.rotation.set(0,walk.dogYaw,0);
 }else{
 branch.position.set(run.start.x+(run.target.x-run.start.x)*u,.06+1.15*(1-u)+5.55*u*(1-u),run.start.z+(run.target.z-run.start.z)*u);
 branch.rotation.set(0,u*8,Math.sin(u*Math.PI*4)*.27);
 }}
 dog.root.visible=p.seen.includes(3);
 dog.root.position.set(walk.dog.x,0,walk.dog.z);dog.root.rotation.y=walk.dogYaw;dog.animate(t,walk.dogPace);
 const nearLabel:{x:number;y:number}[]=[];
 for(const s of sites){
 const i=s.index,d=distance(p,s),actor=actors[i];
 if(actor){
 actor.root.visible=d<33&&!(i===3&&dog.root.visible);
 if(actor.root.visible){
 actor.root.rotation.y=Math.atan2(x-s.x,z-s.z);
 actor.animate(t+i,0,0,0,d<5&&d>1.9&&i!==17);
 }
 }
 const el=labels[i];if(!el)continue;
 let visible=!dialog&&d<12.5&&!(i===3&&walk.following);
 if(visible){
 axis.set(s.x,(s.actor&&s.actor!=="black"?2.33:i===9||i===7?2.6:i===16?2.11:1.43)+Math.sin(reduced?0:t*2+i)*.037,s.z).project(camera);
 const px=(axis.x+.999)*W/2,py=(1-axis.y)*H/2;
 visible=axis.z<1&&axis.z>0&&px>34&&px<W-34&&py>68&&py<H-93&&!nearLabel.some(l=>Math.abs(l.x-px)<95&&Math.abs(l.y-py)<50);
 if(visible){el.style.transform="translate3d("+px.toFixed(1)+"px,"+py.toFixed(1)+"px,0) translate(-50%,-100%)";nearLabel.push({x:px,y:py});}
 }
 if(el.hidden===visible)el.hidden=!visible;
 }
 for(const [i,{m,ring}] of models.entries()){
 ring.visible=m.visible=!p.planes.includes(i)&&Math.abs(x-m.position.x)<27;
 m.position.y=.69+.137*Math.sin(t*2.6+i);m.rotation.set(.29,t*1.26+i,.21);
 }
 const dest=walk.steps.at(-1);aim.visible=!!dest;if(dest)aim.position.set(dest.x,.055,dest.z);
 for(const [i,m] of flames.entries()){m.visible=Math.abs(x-70)<31;m.scale.y=.76+Math.sin(t*8+i)*.369;}
 fire.intensity=22+3*Math.sin(t*6);
 if(!reduced){
 const a=motes.attributes.position;
 for(let i=0;i<dust.length;i+=3){
 dust[i]+=dt*(winter?.34:.19);dust[i+1]-=dt*(winter?1.1:.23);
 if(dust[i+1]<.03)dust[i+1]+=10;
 if(dust[i]<x-16)dust[i]+=32;else if(dust[i]>x+16)dust[i]-=32;
 }
 a.needsUpdate=true;
 }
 sparks.material.color.set(winter?"#ffffff":"#fff6ae");sparks.material.size=winter?.076:.046;
 sparks.frustumCulled=false;
 birds.position.x=x+((t*1.4)%74)-41;
 wings.forEach((m,i)=>m.rotation.z=(i%2?1:-1)*(.38+Math.sin(t*6+Math.floor(i/2))*.64));
 renderer.render(scene,camera);
 }
 function tap(clientX:number,clientY:number){
 const rect=canvas.getBoundingClientRect();
 ray.setFromCamera(new T.Vector2((clientX-rect.left)/W*2-1,1-(clientY-rect.top)/H*2),camera);
 const threshold=W<H?43:36;
 let nearest:Site|undefined,score=threshold;
 for(const s of sites){
 if(distance(s,p)>13||(s.index===3&&walk.following))continue;
 tmp.set(s.x,s.actor?1.02:.68,s.z).project(camera);
 if(tmp.z>1||tmp.z<0)continue;
 const d=Math.hypot((tmp.x+1)*W/2-clientX+rect.left,(1-tmp.y)*H/2-clientY+rect.top);
 if(d<score){nearest=s;score=d;}
 }
 if(nearest){walk.visit(nearest);return;}
 for(const [i,{m}] of models.entries()){
 if(!m.visible)continue;
 tmp.copy(m.position).project(camera);
 if(tmp.z<1&&tmp.z>0&&Math.hypot((tmp.x+1)*W/2-clientX+rect.left,(1-tmp.y)*H/2-clientY+rect.top)<25){walk.moveTo(planes[i]);return;}
 }
 if(ray.ray.intersectPlane(field,tmp)&&!ambient.skip(tmp.x,tmp.z))walk.ground(tmp.x,tmp.z);
 }
 return {frame,tap,rotate:(x:number,y:number)=>{p.yaw-=x*.006;pitch=clamp(pitch+y*.004,.035,.91)},zoom:(dy:number)=>zoom=clamp(zoom+dy*.001,.7,1.49),center:()=>{p.yaw=0;pitch=.232;zoom=1;followX=p.x;followZ=p.z;},
 dispose(){
 observer.disconnect();
 const materials=new Set<T.Material>();
 scene.traverse(o=>{
 if(o instanceof T.Mesh||o instanceof T.Points){
 o.geometry.dispose();materials.add(o.material);
 }});
 materials.forEach(m=>{if("map" in m&&m.map instanceof T.Texture)m.map.dispose();m.dispose();});
 sun.shadow.dispose();renderer.dispose();renderer.forceContextLoss();
 }};
}
