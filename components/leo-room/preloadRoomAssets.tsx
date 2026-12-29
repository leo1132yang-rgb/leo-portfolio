"use client";

import { useEffect } from "react";
import { useLoader } from "@react-three/fiber";
import { useGLTF, useTexture } from "@react-three/drei";
import { TextureLoader } from "three";
import { studioPhotos } from "@/data/photoWall";

// Match the exact individual loader keys used by the visible Room components.
// No photo-wall array, reading pages, lightbox images or full Travel Globe assets.
const models = [
  "/room/models/runtian-500ml-water-bottle.glb",
  "/room/models/leo-desk.glb",
  "/room/models/stitch-display-cabinet.glb",
] as const;
const textures = [
  "/room/leo-cosmic-galaxy.png",
  "/room/leo-open-world-cover.webp",
  "/room/childhood-wall/summer-cover.webp",
  "/room/world/originkit-preview.webp", // Static wall preview; no Globe/data initialization.
  studioPhotos.sunset.previewSrc,
  studioPhotos.coast.thumbnailSrc,
] as const;

export function preloadRoomAssets(retry = false) {
  if (retry) {
    models.forEach(src => useGLTF.clear(src));
    textures.forEach(src => useTexture.clear(src));
  }
  models.forEach(src => useGLTF.preload(src));
  textures.forEach(src => useTexture.preload(src));
}

// Suspense reads the SAME R3F loader cache; it creates no Canvas, controls or GPU work.
export function RoomCoreAssetsReady({ onReady }: { onReady: () => void }) {
  useGLTF(models[0]);
  useGLTF(models[1]);
  useGLTF(models[2]);
  useLoader(TextureLoader, textures[0]);
  useLoader(TextureLoader, textures[1]);
  useLoader(TextureLoader, textures[2]);
  useLoader(TextureLoader, textures[3]);
  useLoader(TextureLoader, textures[4]);
  useLoader(TextureLoader, textures[5]);
  useEffect(onReady, [onReady]);
  return null;
}
