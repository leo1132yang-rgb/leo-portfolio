"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useRoomLife } from "./RoomLifeContext";
import { AquariumFish } from "./AquariumFish";
import { aquariumScenery } from "./aquariumScenery";
import { AQUARIUM } from "@/data/leoRoomWorkspace";

const independent = { independentPractical: true };

const underwater = `
  uniform float time;
  uniform float level;
  float caustics(vec2 p) {
    vec2 q = p*35.;
    float a=sin(q.x+sin(q.y+time)) + cos(1.12*q.y+.52*time+sin(q.x*.87));
    float b=cos(q.x*.83-.64*time+sin(q.y*.71))+sin(q.y*1.31+cos(q.x-time));
    return pow(max(0.,1.-abs(a*.66+b*.34)),5.);
  }
`;
const reefVertex = `
  varying vec3 tint, point, n;
  void main() {
    tint=color;
    point=position;
    n=normal;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`;
const reefFragment = underwater + `
  varying vec3 tint, point, n;
  void main() {
    vec3 normal=normalize(n);
    float top=dot(normal,normalize(vec3(.22,.86,.45)));
    float lit=.27+.73*max(top,0.)+.24*abs(normal.z);
    vec2 p=(point.xz+point.y*.37);
    float grit=fract(52.982*fract(dot(floor(p*950.),vec2(.06711,.00584))));
    float rays=caustics(p);
    float light=lit*(.79+.29*grit+.46*rays);
    vec3 col=tint*light*mix(vec3(.095,.26,.46),vec3(.92,1.,1.03),level);
    col+=vec3(.006,.028,.04)*smoothstep(0.,.38,.19-point.z);
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
  }`;
const panelVertex = `
  varying vec2 vUv;
  void main() {
    vUv=uv;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`;
const backingFragment = underwater + `
  varying vec2 vUv;
  void main() {
    float x=vUv.x, y=vUv.y;
    float beam=sin(x*52.+y*3.2+time*.65)*cos(x*13.+time*.7)+sin(x*82.+y*6.-time*.3)*.45;
    float strength=.19+.81*smoothstep(.0,1.1,y)*(1.+beam*.1);
    strength*=1.-pow(abs(x-.5)*1.82,3.)*.7;
    vec3 color=mix(vec3(.001,.009,.021),mix(vec3(.006,.045,.185),vec3(.025,.36,.41),level),strength*strength);
    color+=vec3(.095,.17,.21)*smoothstep(.84,1.,y)*(.2+level*.8);
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
  }`;
const waterFragment = underwater + `
  varying vec2 vUv;
  void main(){
    float glint=caustics(vUv*vec2(.85,.31));
    float edge=1.-smoothstep(.0,.029,min(vUv.y,1.-vUv.y));
    gl_FragColor=vec4(vec3(.38,.86,.93)*(.4+.6*level),.16+.39*glint+.24*edge);
    #include <colorspace_fragment>
  }`;

function AirPearls() {
  const bubbles=useRef<THREE.InstancedMesh>(null);
  const dummy=useMemo(()=>new THREE.Object3D(),[]);
  useFrame(({clock})=>{
    if(!bubbles.current)return;
    for(let i=0;i<19;i++){
      const t=(clock.elapsedTime*(.22+.02*(i%4))+i*.61)%1;
      dummy.position.set(.376+Math.sin(i*19+t*9)*.012-.01*t, .138+t*.322,.008+Math.cos(i*32)*.015);
      dummy.scale.setScalar((.35+i%5*.18)*Math.min(1,t*12,(1-t)*12));
      dummy.updateMatrix();
      bubbles.current.setMatrixAt(i,dummy.matrix);
    }
    bubbles.current.instanceMatrix.needsUpdate=true;
  });
  return <instancedMesh ref={bubbles} args={[undefined,undefined,19]} renderOrder={1}>
    <icosahedronGeometry args={[.004,0]} />
    <meshBasicMaterial color="#c5f6ff" transparent opacity={.61} depthWrite={false}/>
  </instancedMesh>;
}

export function DeskAquascape({surfaceY}:{surfaceY:number}) {
  const life=useRoomLife();
  const bright=life?.aquariumBright ?? true;
  const light=useRef<THREE.PointLight>(null);
  const strip=useRef<THREE.MeshStandardMaterial>(null);
  const last=useRef(-Infinity);
  const reef=useMemo(aquariumScenery,[]);
  const uniforms=useMemo(()=>({time:new THREE.Uniform(0),level:new THREE.Uniform(1)}),[]);
  // Pass shared uniforms at construction. The declarative uniforms prop
  // copies their values, which would freeze the water and the night fade.
  const shaders=useMemo(()=>({
    bed:{uniforms,vertexShader:reefVertex,fragmentShader:reefFragment},
    panel:{uniforms,vertexShader:panelVertex,fragmentShader:backingFragment},
    water:{uniforms,vertexShader:panelVertex,fragmentShader:waterFragment},
  }),[uniforms]);
  useEffect(()=>()=>reef.dispose(),[reef]);
  useFrame(({clock},dt)=>{
    uniforms.time.value=clock.elapsedTime;
    const level=uniforms.level.value=THREE.MathUtils.damp(uniforms.level.value,bright?1:0,5,dt);
    if(light.current)light.current.intensity=.024+level*.16;
    if(strip.current)strip.current.emissiveIntensity=.28+level*1.65;
  });

  return <group name="desk-aquascape" position={[AQUARIUM.x,surfaceY,AQUARIUM.z]}
    onPointerDown={e=>e.stopPropagation()} onPointerOver={e=>e.stopPropagation()}
    onClick={e=>{
      e.stopPropagation();
      if(e.delta>8 || !life?.objectsEnabled || performance.now()-last.current<400)return;
      last.current=performance.now();
      if(life.activeHotspot==="aquarium")life.toggleAquarium();
      else life.focusHotspot("aquarium");
    }}>
    <mesh position={[0,.014,0]}><boxGeometry args={[.94,.028,.45]}/><meshStandardMaterial color="#202b2d" metalness={.5} roughness={.43}/></mesh>
    <mesh position={[0,.25,-.211]}>
      <planeGeometry args={[.918,.45]}/>
      <shaderMaterial args={[shaders.panel]}/>
    </mesh>
    <mesh position={[0,.257,-.216]}><boxGeometry args={[.921,.468,.007]}/><meshStandardMaterial color="#16292b" roughness={.45}/></mesh>
    <mesh geometry={reef}>
      <shaderMaterial args={[shaders.bed]} vertexColors side={THREE.DoubleSide}/>
    </mesh>
    <AquariumFish level={uniforms.level}/>
    <AirPearls/>
    <mesh position={[0,.468,0]} rotation={[-Math.PI/2,0,0]} renderOrder={2}>
      <planeGeometry args={[.918,.426]}/>
      <shaderMaterial args={[shaders.water]} transparent depthWrite={false} side={THREE.DoubleSide}/>
    </mesh>
    <mesh position={[0,.264,.216]} renderOrder={3}>
      <planeGeometry args={[.923,.473]}/>
      <meshPhysicalMaterial color="#82d4e3" roughness={.12} transparent opacity={.073} clearcoat={.66} depthWrite={false} side={THREE.DoubleSide}/>
    </mesh>
    {[-1,1].map(side=><group key={side}>
      <mesh position={[side*.457,.248,0]} rotation={[0,-side*Math.PI/2,0]}>
        <planeGeometry args={[.422,.44]}/><shaderMaterial args={[shaders.panel]}/>
      </mesh>
      <mesh position={[side*.46,.264,0]} rotation={[0,Math.PI/2,0]} renderOrder={3}>
        <planeGeometry args={[.43,.473]}/><meshPhysicalMaterial color="#abddea" transparent opacity={.155} roughness={.12} depthWrite={false} side={THREE.DoubleSide}/>
      </mesh>
      <mesh position={[side*.46,.264,.215]}><boxGeometry args={[.005,.473,.005]}/><meshStandardMaterial color="#84babb" roughness={.21} metalness={.32}/></mesh>
      <mesh position={[0,.5,side*.215]}><boxGeometry args={[.926,.004,.006]}/><meshStandardMaterial color="#95c3c8" roughness={.17} metalness={.46}/></mesh>
      <mesh position={[side*.46,.5,0]}><boxGeometry args={[.005,.004,.43]}/><meshStandardMaterial color="#95c3c8" roughness={.17} metalness={.46}/></mesh>
      <mesh position={[side*.369,.507,-.095]} rotation={[-.21,0,0]}><boxGeometry args={[.015,.014,.227]}/><meshStandardMaterial color="#253134" roughness={.34} metalness={.65}/></mesh>
    </group>)}
    <mesh position={[0,.467,.214]}><boxGeometry args={[.916,.0025,.003]}/><meshBasicMaterial color="#9ee8e1" transparent opacity={.65} depthWrite={false}/></mesh>
    <mesh position={[0,.535,.013]}><boxGeometry args={[.82,.018,.059]}/><meshStandardMaterial color="#243236" roughness={.4} metalness={.65}/></mesh>
    <mesh userData={independent} position={[0,.525,.013]}><boxGeometry args={[.795,.004,.051]}/><meshStandardMaterial ref={strip} color="#c1eeed" emissive="#acfbff"/></mesh>
    <pointLight ref={light} userData={independent} position={[0,.37,.196]} color="#70f7ff" distance={1.1} decay={2}/>
  </group>;
}
