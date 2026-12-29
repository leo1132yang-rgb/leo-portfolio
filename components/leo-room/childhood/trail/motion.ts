import {canStand,clamp,distance,front,back,maxX,minX,nearby,approach,pathTo,planes,sites,type Journey,type Point,type Site} from "./route";
import type {Tone} from "../summerPlay";

export type Hooks={
 sound:(tone:Tone)=>void;
 arrive:(site:Site)=>void;
 pickup:(index:number)=>void;
 fetched:()=>void;
};
export class Motion{
 keys=new Set<string>();
 stick={x:0,z:0};
 steps:Point[]=[];
 goal?:Site;
 time=0; phase=0; stride=0; height=0; vy=0; boost=0;
 look=Math.PI; dog:Point; dogYaw=0; dogPace=0;
 fetchRun?:{start:Point;target:Point;elapsed:number;returning:boolean};
 get following(){return this.p.seen.includes(3)}
 get near(){return nearby(this.p,this.following)}
 constructor(public p:Journey,public hooks:Hooks){
 this.dog={x:p.x+.83,z:p.z+.69};
 }
 stop(){
 this.keys.clear();this.stick={x:0,z:0};this.steps=[];this.goal=undefined;
 }
 moveTo(target:Point,site?:Site){
 this.stop();
 this.steps=pathTo(this.p,target);
 this.goal=this.steps.length?site:undefined;
 }
 visit(site:Site){
 if(site.index===3&&this.following){this.throwStick();return;}
 if(distance(site,this.p)<2.33){this.talk(site);return;}
 this.moveTo(approach(site),site);
 }
 talk(site:Site){
 this.stop();this.look=Math.atan2(site.x-this.p.x,site.z-this.p.z);
 this.hooks.arrive(site);
 }
 jump(){
 if(this.height<=0&&this.vy===0){this.vy=5.5;this.hooks.sound("pop");}
 }
 throwStick(){
 if(!this.following||this.fetchRun)return;
 this.stop();
 const {x,z,yaw}=this.p;
 // Aim along the camera, then fan out to find an open landing near an edge.
 for(const offset of [0,.4,-.4,.88,-.88,1.28,-1.28,1.61,-1.61,2.13,-2.13,Math.PI]){
 const angle=yaw+offset;
 for(let d=6.3;d>=3.3;d-=.6){
 const target={x:x-Math.sin(angle)*d,z:z-Math.cos(angle)*d};
 if(!canStand(target))continue;
 this.look=angle+Math.PI;
 this.fetchRun={start:{x,z},target,elapsed:0,returning:false};
 this.hooks.sound("turn");return;
 }
 }
 }
 update(dt:number){
 const p=this.p,keys=this.keys;
 this.time+=dt;
 this.boost=Math.max(0,this.boost-dt);
 this.vy-=dt*16;this.height+=this.vy*dt;
 if(this.height<=0){this.height=0;this.vy=0;}
 const held=(a:string,b:string)=>Number(keys.has(a)||keys.has(b));
 let dx=held("KeyD","ArrowRight")-held("KeyA","ArrowLeft")+this.stick.x;
 let dz=held("KeyS","ArrowDown")-held("KeyW","ArrowUp")+this.stick.z;
 p.yaw+=(Number(keys.has("KeyQ"))-Number(keys.has("KeyR")))*dt*1.85;
 const d=Math.hypot(dx,dz);
 const running=keys.has("ShiftLeft")||keys.has("ShiftRight")||d>.93||!!this.steps.length;
 const pace=(running?5.08:3.8)*(this.boost>0?1.39:1);
 let x=p.x,z=p.z;
 if(d>.05){
 this.steps=[];this.goal=undefined;
 const h=dt*pace/Math.max(1,d),cos=Math.cos(p.yaw),sin=Math.sin(p.yaw);
 const mx=(dx*cos+dz*sin)*h,mz=(-dx*sin+dz*cos)*h;
 if(canStand({x:x+mx,z}))x+=mx;
 if(canStand({x,z:z+mz}))z+=mz;
 }else if(this.steps.length){
 const target=this.steps[0],dist=distance(p,target),k=Math.min(1,pace*dt/Math.max(.0001,dist));
 x+=(target.x-x)*k;z+=(target.z-z)*k;
 if(k>=1||dist<.0001)this.steps.shift();
 }
 const speed=Math.hypot(x-p.x,z-p.z);
 if(speed>.00005){
 const angle=Math.atan2(x-p.x,z-p.z)-this.look;
 this.look+=Math.atan2(Math.sin(angle),Math.cos(angle))*(1-Math.exp(-22*dt));
 this.phase+=speed*3.8;
 }
 this.stride+=((speed>.0001?1:0)-this.stride)*(1-Math.exp(-16*dt));
 p.x=x;p.z=z;
 for(let i=0;i<planes.length;i++){
 if(!p.planes.includes(i)&&distance(planes[i],p)<.93){
 p.planes.push(i);this.boost=3.1;this.hooks.pickup(i);this.hooks.sound("glass");
 }}
 if(!this.steps.length&&this.goal){
 const site=this.goal;this.goal=undefined;
 if(distance(p,site)<2.33)this.talk(site);
 }
 if(this.following){
 const run=this.fetchRun;
 if(run)run.elapsed+=dt;
 const chasing=run&&!run.returning;
 const target=chasing?run.target:p;
 const d=distance(this.dog,target),a=Math.atan2(target.x-this.dog.x,target.z-this.dog.z);
 const step=run&&run.elapsed<.24?0:Math.min(Math.max(0,d-(chasing?.21:.98)),dt*(run?7.85:7.5));
 this.dogYaw+=Math.atan2(Math.sin(a-this.dogYaw),Math.cos(a-this.dogYaw))*(1-Math.exp(-10*dt));
 this.dogPace=step>.003?1:0;
 this.dog.x+=Math.sin(a)*step;this.dog.z+=Math.cos(a)*step;
 if(chasing&&d<.33&&run.elapsed>.82){run.returning=true;this.hooks.sound("hit");}
 else if(run?.returning&&d<1.09){this.fetchRun=undefined;this.hooks.fetched();this.hooks.sound("glass");}
 }
 }
 ground(x:number,z:number){
 x=clamp(x,minX,maxX);z=clamp(z,back,front);
 const site=nearby({x,z},this.following);
 if(site&&distance(site,{x,z})<1.21)this.visit(site);
 else if(canStand({x,z}))this.moveTo({x,z});
 }
}
