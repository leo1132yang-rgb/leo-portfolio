"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import {
  advanceCloud,
  breathAt,
  clamp,
  CLOUD_CYCLE_SECONDS,
  createCloud,
  type CloudParticle,
} from "./particleCloud";
import styles from "./TimelineArchive.module.css";

export type PortraitRelease = { x: number; y: number; width: number; start: number };
export function TimelineAtmosphere({
  release,
  embedded,
}: {
  release: RefObject<PortraitRelease | null>;
  embedded: boolean;
}) {
  const layerRef = useRef<HTMLDivElement>(null);
  const ref = useRef<HTMLCanvasElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    // A direct #profile visit can batch the initial offscreen state and the
    // scroll to the anchor in one notification. Only the latest entry matters.
    const visibility = new IntersectionObserver((entries) => setVisible(entries.at(-1)!.isIntersecting), {
      rootMargin: embedded ? "-78px 0px 0px" : "0px",
    });
    visibility.observe(layerRef.current!);
    return () => visibility.disconnect();
  }, [embedded]);
  useEffect(() => {
    if (!visible) return;
    const canvas = ref.current,
      layer = layerRef.current;
    if (!canvas || !layer) return;
    const page = layer.closest<HTMLElement>("[data-profile-page]");
    const copy = page?.querySelector<HTMLElement>("[data-profile-copy]");
    const bio = page?.querySelector<HTMLElement>("[data-profile-bio]");
    if (!page || !copy || !bio) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;
    const halo = document.createElement("canvas");
    halo.width = halo.height = 64;
    const haloCtx = halo.getContext("2d");
    if (!haloCtx) return;
    const glow = haloCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
    glow.addColorStop(0, "rgba(249,235,208,.9)");
    glow.addColorStop(0.22, "rgba(234,213,178,.3)");
    glow.addColorStop(0.6, "rgba(215,190,147,.055)");
    glow.addColorStop(1, "rgba(215,190,147,0)");
    haloCtx.fillStyle = glow;
    haloCtx.fillRect(0, 0, 64, 64);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const small = window.matchMedia("(max-width: 767px)");
    let points: CloudParticle[] = [];
    let origin: PortraitRelease | null = null;
    let left = 0,
      top = 0;
    let mobile = small.matches,
      reduced = motion.matches;
    let width = 0,
      height = 0,
      centerX = 0,
      centerY = 0,
      spread = 0;
    let frame = 0,
      last = 0,
      elapsed = 0,
      disposed = false;
    let needsResize = true,
      needsMeasure = true;
    let field: DOMRect, column: DOMRect, name: DOMRect;
    let pointerX = 0,
      pointerY = 0,
      lastMove = -Infinity;
    const measure = () => {
      field = layer.getBoundingClientRect();
      column = copy.getBoundingClientRect();
      name = bio.getBoundingClientRect();
      needsMeasure = false;
    };
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType === "touch" || event.buttons || reduced) return;
      // The canvas is sticky and transparent to clicks. Listen on the profile
      // so selection, links and the portrait keep their normal hit targets.
      if (needsMeasure) measure();
      pointerX = event.clientX - field.left;
      pointerY = event.clientY - field.top;
      lastMove = elapsed;
    };
    const clearPointer = () => {
      lastMove = -Infinity;
    };
    const onScroll = () => {
      needsMeasure = true;
      clearPointer();
    };
    let quality = 1,
      measuredFrames = 0,
      measuredTime = 0,
      drawTime = 0,
      slowWindows = 0;
    const resize = () => {
      const box = layer.getBoundingClientRect();
      width = Math.max(1, box.width);
      height = Math.max(1, box.height);
      mobile = small.matches;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = clamp(Math.round((width * height) / 390), mobile ? 710 : 1500, mobile ? 1400 : 4200);
      points = createCloud(Math.max(mobile ? 500 : 1300, Math.round(count * quality)));
      advanceCloud(points, elapsed, 0);
      layer.dataset.particles = String(points.length);
      layer.dataset.reduced = String(reduced);
      centerX = width * 0.22;
      centerY = height * (small.matches ? 0.26 : 0.38);
      spread = small.matches ? Math.min(width * 0.66, height * 0.4) : Math.min(435, width * 0.32);
      needsMeasure = true;
      needsResize = false;
    };
    // Feather the light around the actual text column and the sticky bio.
    const readability = (x: number, y: number) => {
      x += field.left;
      y += field.top;
      // The outside gutter is much narrower than the space between columns.
      const gap = Math.max(
        Math.max(column.left - x, column.top - y) / (mobile ? 25 : Math.min(width * 0.05, 64)),
        (x - column.right) / (mobile ? 15 : Math.min(width * 0.022, 32)),
      );
      const nameGap = Math.max(
        Math.abs(x - name.left - name.width * 0.5) - Math.min(name.width * 0.5, 114),
        name.top - y,
        y - name.bottom,
      );
      const margin = clamp(Math.min(gap, nameGap / (mobile ? 24 : 55)), 0, 1);
      const floor = mobile ? 0.23 : 0.17;
      return floor + (0.94 - floor) * margin * margin * (3 - 2 * margin);
    };
    const light = (x: number, y: number, size: number, alpha: number, glowing: boolean) => {
      if (x < -12 || x > width + 12 || y < -12 || y > height + 12) return;
      if (glowing) {
        const radius = size * 5.6;
        ctx.globalAlpha = alpha * 0.63;
        ctx.drawImage(halo, x - radius, y - radius, radius * 2, radius * 2);
      }
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    };
    const draw = (now: number, dt: number) => {
      ctx.clearRect(0, 0, width, height);
      // Capture a fixed launch point so scrolling never drags the stream with the portrait.
      if (origin !== release.current) {
        origin = release.current;
        left = field.left;
        top = field.top;
      }
      const animate = !reduced;
      const age = origin && animate ? (now - origin.start) / 1000 : Infinity;
      ctx.strokeStyle = "#f3c58e";
      ctx.lineWidth = 0.85;
      const reach = clamp(width * 0.13, 112, 184);
      const influence = clamp(1 - (elapsed - lastMove - 0.07) / 0.46, 0, 1);
      const easeIn = 1 - Math.exp(-dt * 14);
      const easeOut = 1 - Math.exp(-dt * 4.6);
      for (const p of points) {
        const local = p.kind === "local";
        const scale = spread * (0.84 + p.depth * 0.23);
        let x = local ? centerX + p.x * scale : p.x * width;
        let y = local ? centerY + p.y * scale : p.y * height;
        // Each mote carries its own displacement. The curved wake relaxes
        // behind the pointer and always rejoins the moving underlying path.
        const dx = x - pointerX,
          dy = y - pointerY;
        const falloff = influence > 0 ? Math.max(0, 1 - (dx * dx + dy * dy) / (reach * reach)) : 0;
        const force = influence * falloff * falloff * (0.72 + p.depth * 0.5);
        const ease = force > 0 ? easeIn : easeOut;
        const moveX = ((dx - dy * 0.75) * force - p.offsetX) * ease;
        const moveY = ((dy + dx * 0.75) * force - p.offsetY) * ease;
        p.offsetX += moveX;
        p.offsetY += moveY;
        x += p.offsetX;
        y += p.offsetY;
        const wake = Math.min(1, (Math.abs(p.offsetX) + Math.abs(p.offsetY)) / 48);
        const shimmer = 0.87 + 0.13 * Math.sin(elapsed * 0.95 + p.baseX * 32 + p.baseY * 8);
        const size = p.size * (0.8 + p.depth * 0.2) + 0.4 * wake;
        const visibility = readability(x, y);
        const alpha = Math.min(1, (p.alpha * shimmer + wake * 0.55) * (visibility + wake * 0.11));
        ctx.fillStyle = p.depth > 0.82 || wake > 0.35 ? "#fff0d3" : "#efbd86";
        // Carry a subset of the field from the rim of the silhouette to its
        // moving destination. Unaffected lights continue to drift throughout.
        if (origin && age >= 0 && age < 3 && p.flightDelay !== undefined) {
          const t = clamp((age - p.flightDelay) / (1.7 + 0.74 * p.depth), 0, 1);
          if (t < 1) {
            const fade = clamp(t * 7, 0, 1);
            if (fade < 1) light(x, y, size, alpha * (1 - fade), p.glow);
            if (!fade) continue;
            const cx = origin.x - left,
              cy = origin.y - top;
            const dx = x - cx,
              dy = y - cy;
            const reach = origin.width * (0.2 + 0.15 * p.baseX);
            const start = Math.min(0.86, reach / Math.max(1, Math.hypot(dx, dy * 0.68)));
            const u = 1 - (1 - start) * (1 - t) ** 2;
            const bend = Math.sin(t * Math.PI) * (1 - t) * (0.11 + 0.38 * (p.baseX - 0.5));
            const sx = cx + dx * u + dy * bend;
            const sy = cy + dy * u - dx * bend;
            const flare = Math.sin(t * Math.PI) * (1 - t);
            const intensity = clamp(
              (p.alpha * shimmer + flare * 0.54) * fade * (readability(sx, sy) + flare * 0.055),
              0,
              1,
            );
            light(sx, sy, size + 0.55 * flare, intensity, p.glow);
            continue;
          }
        }
        // A brief, speed-dependent streak makes the direction legible without
        // leaving persistent trails behind the text or between animation frames.
        if (animate && ((p.kind === "stream" && p.depth > 0.54) || wake > 0.18)) {
          const tx = (p.kind === "stream" ? p.vx * width : 0) + moveX / dt;
          const ty = (p.kind === "stream" ? p.vy * height : 0) + moveY / dt;
          const exposure = Math.min(0.11, 9 / Math.max(1, Math.hypot(tx, ty)));
          ctx.globalAlpha = alpha * visibility * (0.42 + 0.18 * wake);
          ctx.beginPath();
          ctx.moveTo(x - tx * exposure, y - ty * exposure);
          ctx.lineTo(x, y);
          ctx.stroke();
        }
        light(x, y, size, alpha, p.glow);
      }
      ctx.globalAlpha = 1;
    };
    const render = (now: number) => {
      frame = 0;
      if (disposed || document.hidden) return;
      // A queued frame can observe a new preference before the change event.
      // Apply it once here, including the final static draw and clearing any wake.
      if (reduced !== motion.matches) {
        reduced = motion.matches;
        clearPointer();
        elapsed = last = 0;
        needsResize = true;
      }
      if (needsResize) resize();
      const interval = 1000 / (small.matches ? 30 : 60),
        gap = last ? now - last : interval;
      if (!last || gap >= interval - 1 || reduced) {
        const start = performance.now(),
          dt = Math.min(gap / 1000, 0.05);
        if (!reduced) {
          elapsed += dt;
          const steps = Math.ceil(dt / (1 / 60));
          for (let i = 0; i < steps; i++)
            advanceCloud(points, elapsed - dt + (dt * (i + 1)) / steps, dt / steps);
        }
        if (needsMeasure) measure();
        draw(now, dt);
        drawTime += performance.now() - start;
        measuredFrames++;
        measuredTime += gap;
        last = now;
        if (measuredTime >= 1000) {
          const cost = drawTime / measuredFrames;
          layer.dataset.fps = ((measuredFrames * 1000) / measuredTime).toFixed(1);
          layer.dataset.frameMs = cost.toFixed(2);
          layer.dataset.breath = breathAt(elapsed).toFixed(3);
          layer.dataset.time = elapsed.toFixed(2);
          slowWindows = cost > (small.matches ? 16 : 11) ? slowWindows + 1 : 0;
          if (slowWindows >= 3 && points.length > (mobile ? 500 : 1300)) {
            quality *= 0.84;
            points.length = Math.max(mobile ? 500 : 1300, Math.round(points.length * 0.84));
            layer.dataset.particles = String(points.length);
            slowWindows = 0;
          }
          measuredFrames = measuredTime = drawTime = 0;
        }
      }
      layer.dataset.running = String(!reduced);
      if (!reduced) frame = requestAnimationFrame(render);
    };
    const wake = () => {
      if (!disposed && !document.hidden && !frame) frame = requestAnimationFrame(render);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
      measuredFrames = measuredTime = drawTime = 0;
      layer.dataset.running = "false";
    };
    const onResize = () => {
      needsResize = true;
      wake();
    };
    const onVisibility = () => {
      if (document.hidden) stop();
      else wake();
    };
    const bounds = new ResizeObserver((entries) => {
      if (entries.some((entry) => entry.target === layer)) onResize();
      else needsMeasure = true;
    });
    bounds.observe(layer);
    bounds.observe(bio);
    bounds.observe(copy);
    page.addEventListener("pointermove", onPointer, { passive: true });
    page.addEventListener("pointerleave", clearPointer);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    motion.addEventListener("change", wake);
    small.addEventListener("change", onResize);
    wake();
    return () => {
      disposed = true;
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
      motion.removeEventListener("change", wake);
      small.removeEventListener("change", onResize);
      page.removeEventListener("pointermove", onPointer);
      page.removeEventListener("pointerleave", clearPointer);
      window.removeEventListener("scroll", onScroll);
      bounds.disconnect();
      delete layer.dataset.particles;
      points.length = 0;
      canvas.width = canvas.height = halo.width = halo.height = 0;
    };
  }, [visible, release]);
  return (
    <div
      ref={layerRef}
      className={styles.atmosphere}
      aria-hidden="true"
      data-profile-background="breathing-cloud-v3"
      data-cycle-seconds={CLOUD_CYCLE_SECONDS}
    >
      {visible && <canvas ref={ref} className={styles.particleCloud} />}
    </div>
  );
}
