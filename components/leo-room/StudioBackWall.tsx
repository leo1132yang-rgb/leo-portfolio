"use client";

import { useTexture } from "@react-three/drei";
import { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { studioPhotos, type PhotoWallImage } from "@/data/photoWall";
import { ROOM, ROOM_STRUCTURE } from "@/data/leoRoomDimensions";

const { sunset } = studioPhotos;

// The slats are real relief, with one draw call for both sides of the lightbox.
function WalnutSlats({ center = false }: { center?: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current!;
    const matrix = new THREE.Matrix4();
    for (let i = 0; i < mesh.count; i++) {
      const x = center ? (i - 13) * .113 : (3.37 + (i % 40) * .113) * (i < 40 ? 1 : -1);
      mesh.setMatrixAt(i, matrix.makeTranslation(x, 2.05, .072));
      mesh.setColorAt(i, new THREE.Color(center ? "#513a2d" : "#805136").multiplyScalar(.83 + .18 * Math.cos(i * 31.3)));
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [center]);
  return <instancedMesh ref={ref} args={[undefined, undefined, center ? 27 : 80]} receiveShadow>
    <boxGeometry args={[.077, 3.84, .09]} /><meshStandardMaterial roughness={.67} />
  </instancedMesh>;
}

// Brass relief on the wall behind the screen, echoing the view from the lounge.
export function OrbitRelief() {
  return <group position={[0, 0, -ROOM_STRUCTURE.halfDepth + ROOM.wall / 2]}>
    <WalnutSlats center />
    <group position={[0, 1.94, .155]} rotation={[0, 0, .36]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[.74, .74, .056, 64]} />
        <meshStandardMaterial color="#232b2b" roughness={.84} />
      </mesh>
      <mesh position={[0, 0, .03]}>
        <torusGeometry args={[.738, .012, 6, 72]} />
        <meshStandardMaterial color="#ba9259" roughness={.46} metalness={.57} />
      </mesh>
      <mesh position={[0, 0, .108]} scale={[1, 1, .42]} userData={{roomNightFactor:.36}}>
        <sphereGeometry args={[.279, 40, 20]} />
        <meshStandardMaterial color="#efb96b" emissive="#ffab4e" emissiveIntensity={.54} roughness={.56} />
      </mesh>
      {[[1.18,.36,-.45],[.95,.56,2.31]].map(([x, y, angle]) =>
        <group key={x}>
          <mesh position={[0, 0, .083]} scale={[x,y,1]} castShadow>
            <torusGeometry args={[1, .012, 6, 88]} />
            <meshStandardMaterial color="#d3ac71" metalness={.48} roughness={.36} />
          </mesh>
          <mesh position={[x * Math.cos(angle), y * Math.sin(angle), .089]} castShadow>
            <sphereGeometry args={[.069, 20, 12]} />
            <meshStandardMaterial color="#d9d8c6" metalness={.25} roughness={.36} />
          </mesh>
        </group>)}
    </group>
  </group>;
}

export function StudioBackWall({ onPhoto }: { onPhoto: (photo: PhotoWallImage) => void }) {
  const image = useTexture(sunset.previewSrc);
  useLayoutEffect(() => {
    image.colorSpace = THREE.SRGBColorSpace;
    image.repeat.set(1, .54);
    image.offset.set(0, .395);
    image.anisotropy = 4;
    image.needsUpdate = true;
  }, [image]);
  const { halfDepth } = ROOM_STRUCTURE;
  return <group name="studio-south" position={[0, 0, halfDepth - ROOM.wall / 2]} rotation={[0, Math.PI, 0]}>
    <mesh position={[0, ROOM.height / 2, -.09]} receiveShadow>
      <boxGeometry args={[ROOM.width, ROOM.height, .18]} /><meshStandardMaterial color="#302a25" roughness={.9} />
    </mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, ROOM.height, halfDepth - .09]}>
      <planeGeometry args={[ROOM.width, ROOM.depth]} /><meshStandardMaterial color="#675e54" roughness={.96} />
    </mesh>
    <WalnutSlats />
    <mesh position={[0, 4, .235]}><boxGeometry args={[15.6, .14, .45]}/><meshStandardMaterial color="#211d19"/></mesh>
    <mesh position={[0, 3.91, .21]}><boxGeometry args={[15.46, .026, .042]}/><meshStandardMaterial color="#d9a469" emissive="#ffc878" emissiveIntensity={2.4}/></mesh>
    <mesh position={[0, .075, .07]}><boxGeometry args={[15.78, .15, .15]}/><meshStandardMaterial color="#181b1a"/></mesh>
    <group position={[0, 2.01, .115]} onClick={event => {
      if (event.delta > 8) return;
      event.stopPropagation();
      onPhoto(sunset);
    }}>
      <mesh><boxGeometry args={[6.15, 2.61, .16]} /><meshStandardMaterial color="#1b1917" metalness={.32} roughness={.45} /></mesh>
      <mesh position={[0,0,.085]}><planeGeometry args={[6.02, 2.48]} /><meshBasicMaterial map={image} toneMapped={false} color="#e4eaff"/></mesh>
      {[-1, 1].map(side => <group key={side}>
        <mesh position={[side * 1.5, 0, .099]}><boxGeometry args={[.036, 2.54, .05]} /><meshStandardMaterial color="#282825" metalness={.65} /></mesh>
        <mesh position={[side * 3.24, 0, -.03]}><boxGeometry args={[.024, 3.42, .04]} /><meshStandardMaterial color="#be9057" emissive="#f5ad60" emissiveIntensity={1.25} /></mesh>
      </group>)}
    </group>
    <mesh position={[0, .23, .26]}><boxGeometry args={[5.78, .45, .5]}/><meshStandardMaterial color="#231a14" roughness={.67}/></mesh>
    <mesh position={[0, .47, .34]} receiveShadow><boxGeometry args={[6.08, .085, .62]}/><meshStandardMaterial color="#925b3c" roughness={.5}/></mesh>
    {[-1, 0, 1].map(i => <mesh key={i} position={[i * 1.88, .568, .36]} receiveShadow>
      <boxGeometry args={[1.85, .11, .52]} /><meshStandardMaterial color="#4c5753" roughness={.95}/>
    </mesh>)}
    <mesh position={[0, .39, .52]}><boxGeometry args={[5.74, .018, .019]}/><meshStandardMaterial color="#926034" emissive="#f19c55" emissiveIntensity={1.5}/></mesh>
    <rectAreaLight position={[0,2.14,.32]} rotation={[0, Math.PI, 0]} width={5.8} height={2.22} intensity={1.8} color="#ffbf8a" userData={{roomNightIntensity:.58}} />
  </group>;
}
