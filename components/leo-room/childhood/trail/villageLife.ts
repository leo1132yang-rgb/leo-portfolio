import * as T from "three";
import {Paint,group,contact,seeded} from "./paint";
import {clamp,distance,type Point} from "./route";
import {Motion} from "./motion";

// Hens have a home range. They flee the closest of the child and the dog,
// then gradually go back to pecking near the door.
function hen(scene:T.Scene,mat:T.Material,shade:T.Material,x:number,z:number,variant:number){
 const home={x,z},root=group(scene,x,0,z),body=group(root,0,.24),neck=group(body,0,.068,.147);
 const colors=["#ffedbe","#bc6a2c","#f4c03f"],cream=colors[variant%3];
 contact(root,shade,.74,.79);
 const p=new Paint(),face=new Paint();
 p.lump(cream,0,0,0,.17,.182,.228);
 p.lump(variant%2?"#2d423d":"#f6d891",0,.112,-.202,.101,.147,.086,[-.56,0,0]);
 for(const s of [-1,1]){
 p.lump(variant%2?"#9c4524":"#e7a741",s*.136,.013,-.018,.065,.102,.158,[.15,0,0]);
 p.cyl("#a05020",s*.062,-.18,0,.017,.167);
 p.lump("#ee902a",s*.062,-.243,.034,.034,.02,.065);
 face.ball("#291c1d",s*.063,.148,.134,.018);
 }
 p.mesh(body,mat,false);
 face.ball(cream,0,.088,.037,.102,.157,.109);
 face.bud("#ea4129",0,.24,.04,.043,.062,.107);
 face.bud("#ce3917",0,.051,.153,.026,.061,.035);
 face.bud("#f49217",0,.104,.163,.064,.047,.088);
 face.mesh(neck,mat,false);
 let angle=variant*2,pace=0;
 return (dt:number,walk:Motion)=>{
 if(!(root.visible=Math.abs(walk.p.x-x)<18))return;
 const t=walk.time+variant;
 const pos=root.position;
 const actor=walk.following&&distance(pos,walk.dog)<distance(pos,walk.p)?walk.dog:walk.p;
 const scare=distance(pos,actor)<1.77,back=distance(pos,home)>1.7;
 const direction=scare?Math.atan2(pos.x-actor.x,pos.z-actor.z):back?Math.atan2(x-pos.x,z-pos.z):Math.sin(t*.77)*3.3;
 angle+=Math.atan2(Math.sin(direction-angle),Math.cos(direction-angle))*Math.min(1,dt*8);
 pace+=((scare?2.75:back?.86:Math.cos(t*2.12)>.67?.43:0)-pace)*Math.min(1,dt*9);
 pos.x=clamp(pos.x+Math.sin(angle)*pace*dt,x-3.3,x+3.3);
 pos.z=clamp(pos.z+Math.cos(angle)*pace*dt,-3.85,6.86);
 root.rotation.y=angle;
 body.position.y=.244+Math.abs(Math.sin(t*15))*pace*.021;
 neck.rotation.x=pace<.12?Math.max(0,Math.sin(t*6.8))*1.94:.1;
 };
}

export function villageLife(scene:T.Scene,mat:T.Material,shade:T.Material,walk:Motion){
 const hens=[[-3.9,2.12],[-3.23,2.36],[-4.38,1.76],[19,-1],[19.72,-.65],[39.9,5.6],[41,5.98]].map(([x,z],i)=>hen(scene,mat,shade,x,z,i));
 const rnd=seeded(92);
 const smoke=new T.MeshBasicMaterial({color:"#fff4de",transparent:true,opacity:.23,depthWrite:false});
 const clouds=Array.from({length:11},(_,i)=>{
 const m=new T.Mesh(new T.DodecahedronGeometry(.14,1),smoke);
 scene.add(m);return m;
 });
 const wing=new T.ConeGeometry(.106,.123,3);
 const butterflies=Array.from({length:14},(_,i)=>{
 const g=group(scene);
 const dye=new T.MeshBasicMaterial({color:["#ffbf29","#fdf4cb","#5792db"][i%3],side:T.DoubleSide});
 const pivot=group(g);
 for(const s of [1,-1]){
 const m=new T.Mesh(wing,dye);pivot.add(m);m.rotation.z=s*2.62;m.position.x=.065*s;m.scale.z=.06;
 }
 return {g,pivot,x:-4.5+i*8.45,z:rnd()>.54?-2:3.92};
 });
 const flock=group(scene);
 for(let i=0;i<5;i++){
 const duck=new Paint();
 const x=i*.81,z=Math.sin(i*1.8)*.33;
 duck.ball(i?"#ffdc75":"#fff6dc",x,0,z,.309,.159,.204);
 duck.ball(i?"#ffcb46":"#fff8dc",x+.17,.186,z,.144);
 duck.ball("#ed7630",x+.32,.163,z,.112,.047,.079);
 for(const s of [-1,1])duck.ball("#251b19",x+.22,.217,z+s*.121,.026);
 duck.add(new T.TorusGeometry(.378,.012,4,22),"#b6e8dd",[x,-.041,z],[1.51,.99,1],[Math.PI/2,0,0]);
 duck.mesh(flock,mat,false);
 }
 const ripple=new T.Mesh(new T.RingGeometry(.938,1,54),new T.MeshBasicMaterial({color:"#fff5dc",transparent:true,side:T.DoubleSide,depthWrite:false}));
 ripple.rotation.x=-Math.PI/2;scene.add(ripple);
 const pebble=new T.Mesh(new T.DodecahedronGeometry(.091),new T.MeshLambertMaterial({color:"#736152"}));scene.add(pebble);
 let toss:{from:Point;to:Point;start:number;hits:number}|undefined;
 // A fast low throw grazes the surface three times with diminishing arcs.
 function skip(x:number,z:number){
 if(z<7.95||z>17.65||distance(walk.p,{x,z})>18)return false;
 walk.stop();
 walk.look=Math.atan2(x-walk.p.x,z-walk.p.z);
 toss={from:{x:walk.p.x,z:walk.p.z},to:{x,z:Math.min(z,14.5)},start:walk.time,hits:0};
 walk.hooks.sound("turn");return true;
 }
 function update(dt:number){
 const t=walk.time;
 hens.forEach(f=>f(dt,walk));
 for(const [i,m] of clouds.entries()){
 const u=(i/11+t*.36)%1;
 m.position.set(-6.26+.37*u*Math.sin(i+t),1.12+u*1.65,-3.26+u*.16);
 m.scale.setScalar(.23+Math.sin(Math.PI*u)*.86);
 }
 for(const {g,pivot,x,z} of butterflies){
 g.visible=Math.abs(x-walk.p.x)<15;
 g.position.set(x+Math.sin(t*1.028+x)*1.673,.93+.387*Math.sin(t*1.65+x),z+Math.cos(t*.825+x)*1.21);
 g.rotation.set(.28,Math.cos(t*2.1+x),.46*Math.sin(t));pivot.scale.x=.67+.33*Math.sin(t*18+x);
 }
 flock.position.set(48+Math.sin(t*.116)*5.3,-.315+Math.sin(t*2.49)*.017,11.27+Math.cos(t*.116)*1.2);
 flock.rotation.y=Math.atan2(Math.sin(t*.116),Math.cos(t*.116));
 ripple.visible=pebble.visible=false;
 if(!toss)return;
 const elapsed=t-toss.start;
 const project=(k:number)=>[toss!.from.x+(toss!.to.x-toss!.from.x)*k,toss!.from.z+(toss!.to.z-toss!.from.z)*k];
 const speed=distance(toss.from,toss.to),dist=[0,1,1+1.56/speed,1+2.58/speed],times=[0,.66,.99,1.24];
 const step=elapsed<.66?0:elapsed<.99?1:elapsed<1.24?2:3;
 if(step<3){
 const u=(elapsed-times[step])/(times[step+1]-times[step]),[x,z]=project(dist[step]+(dist[step+1]-dist[step])*u);
 pebble.position.set(x,-.33+(step?0:1.55*(1-u))+[4.42,1.86,.89][step]*u*(1-u),z);pebble.visible=true;
 }
 if(step){
 if(step>toss.hits){walk.hooks.sound("water");toss.hits=step;}
 const u=elapsed-times[step],[x,z]=project(dist[step]);
 ripple.position.set(x,-.34,z);ripple.scale.setScalar(.093+u*1.63);ripple.material.opacity=Math.max(0,1-u*1.15);ripple.visible=true;
 }
 if(elapsed>2.12)toss=undefined;
 }
 return {update,skip};
}
