import * as T from 'three';
import {ModelGeometry,type XYZ} from '../../modelGeometry';

const cube=new T.BoxGeometry(), sphere=new T.SphereGeometry(1,12,9),stone=new T.DodecahedronGeometry(1,0),bud=new T.IcosahedronGeometry(1,0);
const tube=new T.CylinderGeometry(1,1,1,10), cone=new T.CylinderGeometry(.03,1,1,8), skirt=new T.CylinderGeometry(.77,1,1,10);
const up=new T.Vector3(0,1,0);
export function seeded(seed:number){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);}
export class Paint extends ModelGeometry{
 box(color:string,x:number,y:number,z:number,w:number,h:number,d:number,r?:XYZ){this.add(cube,color,[x,y,z],[w,h,d],r)}
 ball(color:string,x:number,y:number,z:number,w:number,h=w,d=w,r?:XYZ){this.add(sphere,color,[x,y,z],[w,h,d],r)}
 lump(color:string,x:number,y:number,z:number,w:number,h=w,d=w,r?:XYZ){this.add(stone,color,[x,y,z],[w,h,d],r)}
 bud(color:string,x:number,y:number,z:number,w:number,h=w,d=w,r?:XYZ){this.add(bud,color,[x,y,z],[w,h,d],r)}
 cyl(color:string,x:number,y:number,z:number,r:number,h:number,shape:'cone'|'skirt'|'round'='round',rotation?:XYZ){this.add(shape==='cone'?cone:shape==='skirt'?skirt:tube,color,[x,y,z],[r,h,r],rotation)}
 rod(color:string,a:XYZ,b:XYZ,w:number,narrow=false){
 const diff=new T.Vector3(...b).sub(new T.Vector3(...a));
 const rot=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(up,diff.clone().normalize()));
 this.add(narrow?skirt:tube,color,[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],[w,diff.length(),w],[rot.x,rot.y,rot.z])
 }
 mesh(parent:T.Object3D,material:T.Material,shadow=true){
 const mesh=new T.Mesh(this.build(),material); mesh.castShadow=shadow;mesh.receiveShadow=true; parent.add(mesh);return mesh;
 }
}

export function group(parent:T.Object3D,x=0,y=0,z=0){
 const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g;
}
export function contactMaterial(){
 const c=document.createElement("canvas");c.width=c.height=64;
 const g=c.getContext("2d")!,shade=g.createRadialGradient(32,32,2,32,32,32);
 shade.addColorStop(0,"#2b1811aa");shade.addColorStop(.5,"#33201358");shade.addColorStop(1,"#422a0e00");g.fillStyle=shade;g.fillRect(0,0,64,64);
 return new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false});
}
export function contact(parent:T.Object3D,mat:T.Material,w:number,d:number,x=0,z=0){
 const shadow=new T.Mesh(new T.PlaneGeometry(w,d),mat);shadow.rotation.x=-Math.PI/2;shadow.position.set(x,.031,z); parent.add(shadow);return shadow;
}
export function pinwheel(parent:T.Object3D,mat:T.Material,x:number,y:number,z:number,size:number){
 const p=new Paint();
 for(let i=0;i<4;i++){
 p.transform.makeRotationZ(i*Math.PI/2);
 const c=["#ff5b31","#ffd460","#ef3f27","#fff1a2"][i];
 p.add(new T.ConeGeometry(.43,1,3),c,[-.18,.49,0],[1,1,1],[.16,0,Math.PI+.26]);
 p.lump(i%2?"#f99729":"#ffb339",-.32,.44,.13,.16,.43,.08,[0,0,.58]);
 }
 p.transform.identity();p.ball("#ffe0a2",0,0,.2,.16);
 const mesh=p.mesh(parent,mat,false);mesh.position.set(x,y,z);mesh.scale.setScalar(size);return mesh;
}
