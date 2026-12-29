"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ModelGeometry, surface } from "./modelGeometry";

// Longitudinal stations run from the narrow tail joint to the snout.
function fishBody(gold: boolean) {
  const parts = new ModelGeometry();
  const body=surface(12,11,(u,t)=>{
    const angle=Math.PI*2*u, y=Math.cos(angle), z=Math.sin(angle);
    const r = [.16,.22,.36,.56,.78,.94,1,1,.9,.72,.52,.07][Math.round(t*11)];
    const belly = gold ? "#fff3bd" : "#d0e6d8";
    let tint=gold?"#ff7718":"#136494";
    if(gold) {
      if(t<.13 || (t>.36 && t<.58 && y<.73) || y<-.54) tint=belly;
      if(t>.73 && y>0) tint="#ff4815";
    } else {
      if(y<-.21) tint=t<.61?"#ff2811":belly;
      else if(y<.6) tint="#21f6ff";
      else tint="#0e3867";
    }
    return [[t*.81-.34,y*r*(gold?.154:.118),z*r*.094],new THREE.Color(tint)];
  });
  parts.add(body,0xffffff);
  const fin = gold?"#ff8730":"#ff492a";
  parts.add(surface(6,3,(u,t)=>{
    const y=2*u-1;
    return [[-.326-t*(.13+y*y*.125),y*(.024+.183*t),.014*Math.sin(12*u)*t],new THREE.Color(t===1?"#ffc784":fin)];
  }),0xffffff);
  parts.add(surface(3,2,(u,t)=>[[.16-u*.25-t*.1,.08+t*.125*Math.sin(Math.PI*u),0],new THREE.Color(fin)]),0xffffff);
  const eye=new THREE.SphereGeometry(1,6,4);
  for(const side of [-1,1]){
    parts.add(eye,"#fff5ce",[.325,.028,side*.063],[.049,.049,.022]);
    parts.add(eye,"#071422",[.331,.028,side*.077],[.034,.034,.017]);
    parts.add(surface(2,2,(u,t)=>[[.24-u*.12-t*.13,-.03-t*.086*Math.sin(u*Math.PI),side*(.072+t*.075)],new THREE.Color(gold?"#ffe6a3":"#8cebea")]),0xffffff);
  }
  return parts.build();
}

const fishVertex = `
  uniform float beat;
  varying vec3 pigment;
  void main() {
    vec3 p=position;
    float flex=smoothstep(-.22,.62,-p.x);
    p.z+=.158*flex*flex*sin(beat+p.x*4.0);
    pigment=color*(.9+.32*normal.y);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }`;
const fishFragment = `
  varying vec3 pigment;
  uniform float level;
  void main() {
    gl_FragColor=vec4(pigment*mix(vec3(.29,.55,.77),vec3(1.08),level),1.);
    #include <colorspace_fragment>
  }`;

function Swimmer({ index, shape, level }: { index: number; shape: THREE.BufferGeometry; level: THREE.Uniform<number> }) {
  const mesh = useRef<THREE.Mesh>(null);
  const shader = useMemo(()=>({uniforms:{level,beat:new THREE.Uniform(0)},vertexShader:fishVertex,fragmentShader:fishFragment}),[level]);
  const gold = index<2;
  const size=gold?.109:.076;
  useFrame(({clock})=>{
    const fish=mesh.current;
    if(!fish)return;
    const time=clock.elapsedTime, speed=gold?.41:.59;
    const phase = time*speed + index*(gold?2.35:.53) + .19*Math.sin(time*.8+index);
    const turnRadius = gold ? .039 : .026;
    const dx=Math.cos(phase)*.337, dz=-Math.sin(phase)*turnRadius;
    const y = (gold?.31+index*.053:.184+(index-2)*.022)+.015*Math.sin(time*.73+index*2) + .013*Math.sin(phase*2);
    fish.position.set(.337*Math.sin(phase), y, (gold ? .137 : .15)+turnRadius*Math.cos(phase));
    fish.rotation.y = Math.atan2(-dz,dx);
    fish.rotation.z = .082*Math.cos(time*.73+index*2);
    shader.uniforms.beat.value=time*(gold?7.2:10.2)+index+Math.sin(phase);
  });
  return <mesh ref={mesh} geometry={shape} scale={size}>
    <shaderMaterial args={[shader]} vertexColors side={THREE.DoubleSide}/>
  </mesh>;
}

export function AquariumFish({level}:{level: THREE.Uniform<number>}) {
  const shapes = useMemo(()=>[fishBody(true),fishBody(false)],[]);
  useEffect(()=>()=>shapes.forEach(g=>g.dispose()),[shapes]);
  return <>{[0,1,2,3,4,5,6].map(i=><Swimmer key={i} index={i} shape={shapes[i<2?0:1]} level={level}/>)}</>;
}
