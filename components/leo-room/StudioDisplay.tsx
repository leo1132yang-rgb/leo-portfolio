"use client";

import { Html, useTexture } from "@react-three/drei";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useLanguage } from "@/components/LanguageProvider";
import { CENTRAL_WORKSPACE } from "@/data/leoRoomWorkspace";
import { studioPhotos } from "@/data/photoWall";
import { useRoomLife } from "./RoomLifeContext";
import styles from "./RoomNavigation.module.css";

const wallpaper = studioPhotos.coast;
const screen = CENTRAL_WORKSPACE.monitor;

const shortcuts = [
  { href: "/projects", cn: "项目作品", en: "Projects", icon: "M3 7h7l2 2h9v10H3z M3 8V5h7l2 2h8v2" },
  { href: "/profile", cn: "个人履历", en: "Profile", icon: "M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M4 21c0-9 16-9 16 0" },
  { href: "/leo-os", cn: "数字工作室", en: "Studio", icon: "M3 4h18v13H3z M12 17v3 M8 20h8 M7 8l3 2-3 2 M13 12h4" },
];

// The lock screen is a single texture updated only on the minute. Mount
// real, focusable links on its plane once the close-up has finished.
export function StudioDisplay() {
  const life = useRoomLife();
  const { language } = useLanguage();
  const coast = useTexture(wallpaper.thumbnailSrc);
  const awake = life?.deskReady;
  const clock = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1280;
    canvas.height = 720;
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    return map;
  }, []);

  useEffect(() => {
    const canvas = clock.image as HTMLCanvasElement;
    const ctx = canvas.getContext("2d")!;
    const cn = language === "cn";
    const date = new Intl.DateTimeFormat(cn ? "zh-CN" : "en-GB", {
      month: "long", day: "numeric", weekday: "long",
    });
    const time = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
    let timer: ReturnType<typeof setTimeout>;
    function displayTime() {
      const now = new Date();
      const photo = coast.image as HTMLImageElement;
      const height = 1280 * photo.height / photo.width;
      ctx.drawImage(photo, 0, (720 - height) * .59, 1280, height);
      const glass = ctx.createLinearGradient(0, 0, 0, 720);
      glass.addColorStop(0, "rgba(19,38,54,.31)");
      glass.addColorStop(.7, "rgba(11,30,44,.06)");
      glass.addColorStop(1, "rgba(5,16,28,.63)");
      ctx.fillStyle = glass;
      ctx.fillRect(0, 0, 1280, 720);
      ctx.textAlign = "center";
      ctx.fillStyle = "#fbfaf4";
      ctx.font = "500 29px system-ui, sans-serif";
      ctx.fillText(date.format(now), 640, 106);
      ctx.font = "350 154px system-ui, sans-serif";
      ctx.fillText(time.format(now), 640, 253);
      if (!awake) {
        ctx.font = "500 24px system-ui, sans-serif";
        ctx.fillText(cn ? "点击进入工作台" : "Open desktop", 640, 655);
        ctx.fillRect(595, 680, 90, 3);
      }
      ctx.textAlign = "left";
      ctx.font = "18px monospace";
      ctx.fillText("HUALIEN   /   " + wallpaper.date, 32, 685);
      clock.needsUpdate = true;
      timer = setTimeout(displayTime, 60000 - now.getTime() % 60000);
    }
    displayTime();
    return () => clearTimeout(timer);
  }, [clock, coast, awake, language]);
  useEffect(() => () => clock.dispose(), [clock]);

  return <group position={[0, 0, screen.depth / 2 + .0018]}>
    <mesh userData={{ independentPractical: true }}>
      <planeGeometry args={[screen.width, screen.height]} />
      <meshBasicMaterial map={clock} toneMapped={false} />
    </mesh>
    {awake && <Html transform position={[0, -.065, .001]} distanceFactor={400 * screen.width / 960} zIndexRange={[30, 20]}>
      <nav className={styles.shortcuts} aria-label={language === "cn" ? "工作台快捷入口" : "Desktop shortcuts"}>
        {shortcuts.map(link => <a key={link.href} href={link.href}>
          <svg width="59" height="59" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={link.icon} />
          </svg>
          {link[language]}
        </a>)}
      </nav>
    </Html>}
  </group>;
}
