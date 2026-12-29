import { useRef, type PointerEvent } from "react";

// Leave vertical panning and pinch zoom to the browser. The moving layer
// reads --pull locally so pointer movement doesn't re-render the page.
export function usePhotoDrag(step: (delta: number) => void) {
  const drag = useRef<{ id: number; x: number; y: number; moving: boolean; motion: boolean } | null>(null);
  function end(e: PointerEvent<HTMLElement>, cancelled = false) {
    const start = drag.current;
    if (!start || start.id !== e.pointerId) return;
    drag.current = null;
    const el = e.currentTarget;
    delete el.dataset.dragging;
    el.style.removeProperty("--pull");
    const dx = e.clientX - start.x;
    if (!cancelled && Math.abs(dx) > Math.max(42, Math.abs(e.clientY - start.y) * 1.4)) step(dx < 0 ? 1 : -1);
  }
  return {
    onPointerDown(e: PointerEvent<HTMLElement>) {
      if (!e.isPrimary || e.button || (e.target as Element).closest("a,button,select,input,#tools")) return;
      drag.current = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        moving: false,
        motion: !matchMedia("(prefers-reduced-motion: reduce)").matches,
      };
    },
    onPointerMove(e: PointerEvent<HTMLElement>) {
      const start = drag.current;
      if (!start || e.pointerId !== start.id) return;
      const el = e.currentTarget;
      const dx = e.clientX - start.x;
      if (!start.moving) {
        const dy = Math.abs(e.clientY - start.y);
        if (Math.max(Math.abs(dx), dy) < 9) return;
        if (dy * 1.25 >= Math.abs(dx)) {
          drag.current = null;
          return;
        }
        start.moving = true;
        // Touch already has implicit capture on the original child. Moving it
        // to the parent would dispatch a bubbling lostpointercapture mid-swipe.
        if (e.pointerType === "mouse") el.setPointerCapture(e.pointerId);
        el.dataset.dragging = "true";
      }
      if (start.motion) el.style.setProperty("--pull", 24 * Math.tanh(dx / 130) + "px");
    },
    onPointerUp: (e: PointerEvent<HTMLElement>) => end(e),
    onPointerCancel: (e: PointerEvent<HTMLElement>) => end(e, true),
    onLostPointerCapture(e: PointerEvent<HTMLElement>) {
      if (e.currentTarget === e.target) end(e, true);
    },
  };
}
