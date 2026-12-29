"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { StitchPose } from "@/data/leoRoomCollection";
import { ModelGeometry, surface, type XYZ } from "./modelGeometry";

const blue = "#2365aa", sky = "#6fbde2", navy = "#102748", ink = "#071020";
const pink = "#e77598", blush = "#faabc1", cream = "#ffeac5", gold = "#e99c32";
const poses = {
  heart:    { tilt: -.12, yaw: .07, color: "#c14858" },
  wave:     { tilt: .13, yaw: -.11, color: "#d08a29" },
  traveler: { tilt: -.055, yaw: .16, color: "#a16b43" },
  music:    { tilt: .19, yaw: -.09, color: "#208983" },
  chef:     { tilt: .045, yaw: .13, color: "#ac4533" },
  flower:   { tilt: -.16, yaw: -.14, color: "#b65980" },
};

// The ear is a tapered, cupped shell. Fold the lip forward and cut a notch
// into one edge. The darker centre and the blue back share the same contour.
function ear(left: boolean) {
  return surface(24,24,(u,t)=>{
    const a=u*Math.PI*2, x=-Math.cos(a), front=Math.sin(a);
    const notch=1-.58*Math.max(0,1-Math.abs(t-(left?.6667:.4167))*18)*Math.max(0,left?-x:x);
    const r=(9+14*Math.sin(Math.PI*t)**.79)*(1-t**3.1)*notch;
    const tint=front>.43 && t>.07 && t<.96 ? new THREE.Color(pink).lerp(new THREE.Color(blush),t) : new THREE.Color(blue);
    const z=front<0 ? front*r*.48 : (front*.27+x*x*.59)*r;
    return [[t*19+x*r, t*64, z-9*t*t],tint.multiplyScalar(.65+.43*t)];
  });
}

function sculpt(pose: StitchPose) {
  const face=poses[pose], matte=new ModelGeometry(), glaze=new ModelGeometry();
  const tiny=new THREE.SphereGeometry(1,10,7), round=new THREE.SphereGeometry(1,18,12);
  const smooth=new THREE.SphereGeometry(1,30,20);
  const disc=new THREE.CylinderGeometry(1,1,1,32);
  const oval=(color:string,p:XYZ,s:XYZ,r:XYZ=[0,0,0],shiny=false)=>{
    const radius=Math.max(...s);
    (shiny?glaze:matte).add(radius>=30?smooth:radius>=11?round:tiny,color,p,s,r);
  };
  const line=(color:string,points:XYZ[],radius:number)=>{
    const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
    matte.add(new THREE.TubeGeometry(curve,points.length*4,radius,radius>5?12:8,false),color);
  };
  const coin=(color:string,p:XYZ,r:number,depth:number)=>{
    matte.add(disc,color,p,[r,depth,r],[Math.PI/2,0,0]);
  };
  const blossom=(x:number,y:number,z:number,r:number,color:string)=>{
    for(let i=0;i<5;i++){
      const a=i*Math.PI*.4;
      oval(color,[x+Math.sin(a)*r*.57,y+Math.cos(a)*r*.57,z],[r*.32,r*.51,r*.23],[0,0,-a]);
    }
    oval(gold,[x,y,z+r*.2],[r*.34,r*.34,r*.2],undefined,true);
  };

  // Round seated silhouette with bent knees, foot pads and separate claws.
  oval(blue,[0,39,0],[30,35,23]);
  oval(sky,[0,37,17],[23,26,8]);
  oval(blue,[0,19,-22],[11,9,10]);
  for(const side of [-1,1]) {
    oval(blue,[side*23,21,-1],[16,18,20]);
    oval(blue,[side*23,14,18],[17,15,20],[.38,0,-side*.22]);
    oval(navy,[side*23,11,36.5],[8.3,6.3,3.5],[.14,0,-side*.18]);
    for(let j=-1;j<=1;j++){
      oval("#192f55",[side*23+j*7,23-j*j*1.9,33-j*j*1.7],[2.7,3.1,4.2],[.28,0,0]);
    }
    const up=pose==="wave" && side===1;
    const palm:XYZ=up?[57,77,28]:[side*(pose==="wave"?33:21),pose==="flower"?36:43,34];
    const elbow:XYZ=up?[41,51,13]:[side*34,43,13];
    line(blue,[[side*19,56,4],elbow,palm],8.9);
    oval(blue,elbow,[9.6,9.4,9.4]);
    oval(blue,palm,[11,10,9]);
    if(up){
      oval(sky,[57,77,36],[7,6,2.5]);
      for(let k=-1;k<=1;k++)oval(blue,[57+8*k,88-3*k*k,28],[4.4,7.7,4.3],[0,0,-k*.34]);
      oval(blue,[46,81,27],[4,7,5],[0,0,.68]);
    }
  }

  // Head and all attached accessories turn together about the neck.
  const head = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-.045,face.yaw,face.tilt));
  head.setPosition(0,64,0).multiply(new THREE.Matrix4().makeTranslation(0,-64,0));
  matte.transform=glaze.transform=head;
  oval(blue,[0,93,1],[46,36,32]);
  oval(sky,[0,78,21],[36,17,14]);
  for(const side of [-1,1]){
    const angle = pose==="wave" && side===1?.16 : pose==="music"?.88 : .57;
    matte.add(ear(side<0),0xffffff,[side*33,88,-4],[side,.96,1],[.04,side*.11,-side*angle]);
    const lean:XYZ=[-.07,side*.44,-side*.21];
    oval(sky,[side*22.5,97,23.4],[19,22,8.5],lean);
    const closed=pose==="music" || (pose==="wave" && side===-1);
    if(closed){
      line(ink,[[side*12,96,34],[side*21,99,32.9],[side*31.5,95,28]],1.9);
    }else{
      oval(ink,[side*23.5,97,28],[13.3,16.1,7.4],lean,true);
      oval("#fffef6",[side*21.7-2.8,104,35.1-side*1.1],[3.3,3.75,1.8],lean);
      oval("#86bde3",[side*24+2,91,35.4-side*.9],[1.65,1.44,1.4],lean);
    }
    oval("#f48d99",[side*29,81,29.3],[4.4,2.25,1.5],[0,side*.55,0]);
  }
  const smile=(x:number)=>34.96-6.95*(x/26)**2;
  const open=pose==="wave" || pose==="chef" || pose==="music";
  if(open) {
    matte.add(surface(20,8,(u,v)=>{
      const x=2*u-1;
      const y=76+4*x*x-(1-x*x)*10*(1-v);
      const z=21+14*Math.sqrt(Math.max(0,1-(x*25/36)**2-((y-78)/17)**2));
      return [[x*25,y,z+.53],new THREE.Color(v<.38 && Math.abs(x)<.65?"#f57789":"#381833")];
    }),0xffffff);
    for(const side of [-1,1])matte.add(new THREE.ConeGeometry(2.6,5,10),cream,[side*14,75.2,34],[1,1,1],[0,0,Math.PI]);
  }else{
    const points:XYZ[]=[];
    for(let i=-5;i<=5;i++)points.push([i*4.9,72.3+.26*i*i,smile(i*4.9)-.55+.025*i*i]);
    line("#172b47",points,1.25);
  }
  oval("#10274f",[0,88,33.5],[15.6,10.9,10.4],undefined,true);
  for(const side of [-1,1])oval("#081532",[side*7.2,85,42],[2.2,2,1.2],[0,side*.26,0]);
  oval("#54769c",[-4,94.1,41.3],[4,1.5,.75],[-.42,0,.16]);
  if(pose==="chef") {
    matte.add(disc,cream,[0,130,0],[24,15,20]);
    for(let i=-2;i<=2;i++)oval("#fff8de",[i*10.8,142.5-i*i*1.4,-2],[12,12.2,17]);
    matte.add(disc,"#fff5de",[0,128,0],[25,4,21]);
  }else if(pose==="traveler"){
    matte.add(disc,"#b87a39",[0,123,0],[46,3.3,33]);
    oval("#e5ac57",[0,131,-1],[30,15,24]);
    matte.add(disc,"#764328",[0,128,0],[30,7,24]);
    oval(gold,[0,128,23],[5,4,1.4]);
  }else{
    for(let i=-1;i<=1;i++)oval(blue,[i*6,129-i*i*2,-1],[3.4,9,4.4],[0,0,-.5-i*.13]);
  }
  if(pose==="music"){
    line("#13323a",[[-48,92,2],[-43,119,4],[-25,135,4],[0,141,4],[25,135,4],[43,119,4],[48,92,2]],4.2);
    for(const side of [-1,1]){
      oval(ink,[side*45,91,9],[10,20,17]);
      oval("#1bb7af",[side*51,91,10],[8.8,17,14],undefined,true);
      oval(gold,[side*54,91,21],[4,6,2]);
    }
  }
  if(pose==="flower"){
    blossom(-31,120,21,15,"#fa558a");
    blossom(-15,127,18,10,cream);
    blossom(-41,110,20,8,blush);
  }
  matte.transform=glaze.transform=new THREE.Matrix4();

  if(pose==="heart"){
    const heart=new THREE.Shape();
    heart.moveTo(0,-20);heart.bezierCurveTo(-7,-13,-30,1,-20,15);
    heart.bezierCurveTo(-14,22,-4,20,0,12);heart.bezierCurveTo(4,20,14,22,20,15);
    heart.bezierCurveTo(30,1,7,-13,0,-20);
    glaze.add(new THREE.ExtrudeGeometry(heart,{depth:4,bevelThickness:4,bevelSize:2.6,bevelSegments:3,curveSegments:9}),"#e8345d",[0,42,31],[.88,.88,1],[0,0,-.12]);
    oval(blush,[-11,52,39.4],[3.8,1.7,1],[0,0,.45]);
  }else if(pose==="traveler"){
    for(const s of [-1,1])line("#6e402a",[[s*21,62,18],[s*20,53,26],[s*14,44,37]],1.8);
    matte.add(new RoundedBoxGeometry(41,25,13,2,3),"#17222c",[0,42,35]);
    matte.add(new RoundedBoxGeometry(40,6,13.4,2,1.5),"#cdba95",[0,51,35]);
    coin(ink,[0,42,43],11,7);coin("#819d9e",[0,42,47],8.8,1);coin("#10233d",[0,42,48],7.7,1.2);
    oval("#5dd0d4",[-2,45,48.9],[2.7,1.4,1],[0,0,.36]);
  }else if(pose==="music"){
    coin("#111823",[0,40,34],20,5);coin("#294247",[0,40,37],15,1);
    coin(ink,[0,40,38],13,1);coin("#40bcb5",[0,40,39],7,1);coin(cream,[0,40,40],1.6,1);
  }else if(pose==="chef"){
    matte.add(new THREE.TorusGeometry(12,6,9,26),"#c77432",[0,40,34]);
    glaze.add(new THREE.TorusGeometry(12,5,9,26),"#ff7390",[0,40,37]);
    for(let i=0;i<9;i++)oval(i%2?cream:gold,[12*Math.cos(i*.7),40+12*Math.sin(i*.7),42],[1.8,1,.8],[0,0,i]);
  }else if(pose==="flower"){
    for(const s of [-1,1]){
      line("#337250",[[s*3,25,36],[s*7,37,38],[s*12,50,39]],1.75);
      oval("#64a33f",[s*12,35,40],[4,9,2],[0,0,-s*.91]);
      blossom(s*13,49,39,10,s===1?"#fa6384":cream);
    }
    blossom(0,42,43,11,"#ff9662");
  }else{
    line(gold,[[-20,59,16],[0,54,24],[20,59,16]],4);
    oval("#ffa725",[-11,49,27],[6,10,4],[0,0,-.5]);
  }
  const body=matte.build(),polish=glaze.build();
  body.computeBoundingBox();polish.computeBoundingBox();
  const bounds=body.boundingBox!.clone().union(polish.boundingBox!);
  const size=bounds.getSize(new THREE.Vector3());
  const scale=Math.min(.302/size.y,.389/size.x);
  const center=bounds.getCenter(new THREE.Vector3());
  const position:XYZ=[-center.x*scale,-bounds.min.y*scale,-center.z*scale];
  return {body,polish,scale,position};
}

export function StitchFigurine({pose}:{pose:StitchPose}) {
  const model=useMemo(()=>sculpt(pose),[pose]);
  useEffect(()=>()=>{model.body.dispose(); model.polish.dispose();},[model]);
  return <group position={[0,.023,0]}>
    <group position={model.position} scale={model.scale}>
      <mesh castShadow receiveShadow geometry={model.body}><meshStandardMaterial vertexColors roughness={.63}/></mesh>
      <mesh castShadow receiveShadow geometry={model.polish}><meshPhysicalMaterial vertexColors roughness={.25} clearcoat={.55} clearcoatRoughness={.28}/></mesh>
    </group>
    <mesh position={[0,-.0115,0]} receiveShadow>
      <cylinderGeometry args={[.142,.147,.023,48]}/><meshStandardMaterial color={poses[pose].color} roughness={.56}/>
    </mesh>
    <mesh position={[0,-.012,0]}><cylinderGeometry args={[.148,.148,.003,48]}/><meshStandardMaterial color="#cea456" metalness={.62} roughness={.42}/></mesh>
  </group>;
}
