"use client";

import { useEffect, useRef, type RefObject } from "react";
import { useLanguage } from "../LanguageProvider";
import type { PortraitRelease } from "./TimelineAtmosphere";
import { Signature } from "../brand/Brand";
import s from "./Resume.module.css";

const gatherTime = 2.15;

export function ParticlePortrait({
  embedded,
  release,
}: {
  embedded: boolean;
  release: RefObject<PortraitRelease | null>;
}) {
  const cn = useLanguage().language === "cn";
  const host = useRef<HTMLDivElement>(null);
  const source = useRef<HTMLImageElement>(null);
  const replay = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const element = host.current!;
    const photo = source.current!;
    const button = replay.current!;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    let renderer: ReturnType<typeof import("./portraitPoints").createPortrait>;
    let disposed = false,
      visible = false,
      loading = false,
      failed = false;
    let entering = !embedded;
    let frame = 0,
      last = 0,
      seconds = 0,
      playhead = 0,
      rewinding = false;
    let x = 0.5,
      y = 0.4,
      pressure = 0,
      tx = x,
      ty = y,
      target = 0;
    let width = element.clientWidth;
    const settled = () => playhead === gatherTime && !rewinding;
    function stop() {
      cancelAnimationFrame(frame);
      frame = last = 0;
    }
    function finish() {
      stop();
      playhead = gatherTime;
      rewinding = false;
      element.dataset.signed = "true";
    }
    function fallback() {
      failed = true;
      canvas.remove();
      element.dataset.render = "photo";
      finish();
    }
    function draw(now: number) {
      frame = 0;
      if (!renderer || disposed || !visible || document.hidden || failed || settled()) return;
      const delta = last ? Math.min(0.08, (now - last) / 1000) : 0;
      last = now;
      if (entering) {
        seconds += delta;
        if (rewinding) {
          playhead = Math.max(0, playhead - delta * 3.5);
          if (!playhead) rewinding = false;
        } else {
          playhead = Math.min(gatherTime, playhead + delta);
        }
      }

      const ease = 1 - Math.exp(-delta * 10);
      x += (tx - x) * ease;
      y += (ty - y) * ease;
      pressure += (target - pressure) * ease;
      renderer.draw(seconds, playhead / gatherTime, x, y, pressure);
      if (element.dataset.render !== "points") element.dataset.render = "points";
      if (settled()) {
        // Freeze the last frame for the crossfade. Only the background keeps animating.
        const box = element.getBoundingClientRect();
        release.current = {
          x: box.left + box.width * 0.5,
          y: box.top + box.height * 0.41,
          width: box.width,
          start: now,
        };
        return finish();
      }
      if (element.dataset.signed !== "false") element.dataset.signed = "false";
      if (entering) frame = requestAnimationFrame(draw);
    }
    function wake() {
      if (
        frame ||
        !renderer ||
        !visible ||
        document.hidden ||
        disposed ||
        failed ||
        settled() ||
        motion.matches
      )
        return;
      frame = requestAnimationFrame(draw);
    }
    async function sync() {
      if (!visible || document.hidden) {
        stop();
        if (!visible) canvas.remove();
        return;
      }
      if (disposed || failed) return;
      if (motion.matches) {
        release.current = null;
        finish();
        element.dataset.render = "photo";
        canvas.remove();
        return;
      }
      if (loading) return;
      if (!renderer) {
        loading = true;
        try {
          const [{ createPortrait }] = await Promise.all([import("./portraitPoints"), photo.decode()]);
          if (disposed || !visible || motion.matches) return;
          renderer = createPortrait(canvas, photo);
          if (!renderer) return fallback();
          renderer.resize(width);
        } catch {
          if (!disposed) fallback();
          return;
        } finally {
          loading = false;
        }
      }
      if (settled()) element.dataset.render = "points";
      if (!canvas.isConnected) element.insertBefore(canvas, button);
      wake();
    }
    function resize() {
      width = element.clientWidth;
      if (!width) return;
      renderer?.resize(width);
      wake();
    }
    function again() {
      if (motion.matches || !renderer || failed) return;
      entering = true;
      release.current = null;
      rewinding = playhead > 0.1;
      wake();
    }
    function move(event: PointerEvent) {
      if (event.pointerType === "touch" || motion.matches) return;
      const box = element.getBoundingClientRect();
      tx = (event.clientX - box.left) / box.width;
      ty = (event.clientY - box.top) / box.height;
      target = 1;
    }
    const leave = () => {
      target = 0;
    };
    const bounds = new ResizeObserver(resize);
    bounds.observe(element);
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1)!;
        visible = entry.isIntersecting;
        if (entry.intersectionRatio >= 0.5) entering = true;
        void sync();
      },
      { threshold: [0, 0.5] },
    );
    observer.observe(element);
    canvas.addEventListener("webglcontextlost", fallback);
    button.addEventListener("click", again);
    button.addEventListener("pointermove", move);
    button.addEventListener("pointerleave", leave);
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      disposed = true;
      stop();
      bounds.disconnect();
      observer.disconnect();
      button.removeEventListener("click", again);
      button.removeEventListener("pointermove", move);
      button.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("webglcontextlost", fallback);
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      renderer?.dispose();
      canvas.remove();
    };
  }, [embedded, release]);
  const label = cn ? "重播粒子肖像" : "Replay particle portrait";
  return (
    <div className={s.headshot} ref={host}>
      <img
        ref={source}
        src="/profile/leo-studio.webp"
        width={896}
        height={896}
        alt={cn ? "李阳，个人肖像" : "Portrait of Leo Li"}
        loading={embedded ? "lazy" : "eager"}
      />
      <button type="button" ref={replay} aria-label={label}>
        <svg
          viewBox="0 0 24 24"
          width="19"
          height="19"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <path d="M4 10a8 8 0 1 1 1.3 6.6M4 4v6h6" />
        </svg>
      </button>
      <Signature />
    </div>
  );
}
