"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { figureBase, figureCenter, ROOM_COLLECTION, shelfHeight } from "@/data/leoRoomCollection";
import { RoomFurnitureAsset } from "./RoomFurnitureAsset";
import { StitchFigurine } from "./StitchFigurine";
import { PropContact } from "./DeskPersonalProps";
import { useRoomLife } from "./RoomLifeContext";
import { RoomHover } from "./RoomHover";

// A shared printed lining gives the three shelves their own pools of light
// without six more real-time lights or shadow maps.
function cabinetLining() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 448;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#101c25";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (const x of [256, 768]) {
    const glow = ctx.createRadialGradient(x, 0, 0, x, 65, 330);
    glow.addColorStop(0, "#8f8872");
    glow.addColorStop(.32, "#435555");
    glow.addColorStop(.85, "#182933");
    glow.addColorStop(1, "#101c25");
    ctx.fillStyle = glow;
    ctx.fillRect(x - 256, 0, 512, 448);
    ctx.strokeStyle = "#c4a47196";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 212, 448);
    ctx.arc(x, 257, 212, Math.PI, 2 * Math.PI);
    ctx.lineTo(x + 212, 448);
    ctx.stroke();
    ctx.fillStyle = "#e7c88f";
    for (const [dx, y, r] of [[0, 45, 10], [-201, 69, 5], [183, 48, 4], [205, 82, 8]]) {
      ctx.beginPath();
      ctx.moveTo(x + dx, y - r * 1.5);
      ctx.lineTo(x + dx + r * .56, y);
      ctx.lineTo(x + dx, y + r * 1.5);
      ctx.lineTo(x + dx - r * .56, y);
      ctx.fill();
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// Project through the glass door to the centre of each figure. A tap in
// an ear notch or a gap between two feet still selects the same model.
function pickFigure(ray: THREE.Ray) {
  const point = new THREE.Vector3();
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -figureCenter(ROOM_COLLECTION.figures[0])[2]);
  if (!ray.intersectPlane(plane, point)) return;
  return ROOM_COLLECTION.figures.find(figure => {
    const [x, y] = figureCenter(figure);
    return Math.abs(point.x - x) < .218 && Math.abs(point.y - y) < .184;
  });
}

export function StitchCollectionCabinet() {
  const life = useRoomLife();
  const start = useRef<[number, number] | null>(null);
  const lining = useMemo(cabinetLining, []);
  useEffect(() => () => lining.dispose(), [lining]);
  return <group name="stitch-collection-cabinet" position={ROOM_COLLECTION.position}
    onPointerDown={e => { e.stopPropagation(); start.current = [e.nativeEvent.clientX, e.nativeEvent.clientY]; }}
    onClick={e => {
      e.stopPropagation();
      const p = start.current;
      start.current = null;
      if (!p || !life?.objectsEnabled || e.delta > 8 || Math.hypot(e.nativeEvent.clientX - p[0], e.nativeEvent.clientY - p[1]) > 8) return;
      const figure = life.activeHotspot === "collection" && life.interactionState === "FOCUSED" ? pickFigure(e.ray) : undefined;
      life.focusHotspot("collection", figure === life.figure ? undefined : figure);
    }}>
    <RoomHover disabled={life?.activeHotspot === "collection"}>
      <RoomFurnitureAsset url="/room/models/stitch-display-cabinet.glb"/>
      <rectAreaLight position={[0,.95,.195]} color="#ffe0b0" intensity={.25} width={.80} height={1.15} userData={{roomNightIntensity:.12}}/>
      {[0, 1, 2].map(row => {
        const height = row === 2 ? .448 : .394;
        return <group key={row} position={[0, shelfHeight(row), 0]}>
          <mesh position={[0, height / 2, -.177]}>
            <planeGeometry args={[.927, height]}/>
            <meshBasicMaterial map={lining} toneMapped={false}/>
          </mesh>
          <mesh position={[0, -.006, .01]} receiveShadow>
            <boxGeometry args={[.916, .012, .386]}/>
            <meshStandardMaterial color="#1e3036" roughness={.92}/>
          </mesh>
        </group>;
      })}
      {ROOM_COLLECTION.figures.map(figure =>
        <group key={figure.id} name={`collection-${figure.id}`} position={figureBase(figure)} rotation={[0, figure.yaw, 0]}>
          <StitchFigurine pose={figure.pose}/>
          <group position={[0,.023,0]} scale={[1,1,.63]}><PropContact radius={.105} opacity={.77}/></group>
        </group>
      )}
    </RoomHover>
  </group>;
}
