import { useRef, type PointerEvent, type MouseEvent } from "react";

const easing = "cubic-bezier(.2,.74,.2,1)";
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type Drag = {
  id: number;
  x: number;
  y: number;
  width: number;
  offset: number;
  motion: boolean;
};

// The selection itself stays in React. Only the two adjoining prints move during a swipe.
export function useSelectionMotion(index: number, count: number, select: (i: number) => void, mobile: boolean) {
  const prints = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const suppressClick = useRef(false);
  const motion = useRef<Animation[]>([]);
  const wrap = (n: number) => (n + count) % count;

  function stop() {
    motion.current.forEach((animation) => animation.cancel());
    motion.current = [];
  }

  function change(next: number, offset = 0, cancelled = false) {
    if (index === next || !prints.current) return;
    const surface = prints.current;
    const images = surface.children;
    const old = images[index];
    const incoming = images[next];
    const direction = wrap(next - index) > count / 2 ? -1 : 1;
    stop();
    if (!cancelled) select(next);
    if (reduced()) return;

    if (mobile) {
      const width = surface.clientWidth;
      const side = direction * width;
      const options = { duration: cancelled ? 170 : 290 - 115 * Math.abs(offset) / width, easing };
      const slide = (node: Element, start: number, end: number) => node.animate(
        [{ transform: "translateX(" + start + "px)", opacity: 1 },
         { transform: "translateX(" + end + "px)", opacity: 1 }],
        options,
      );
      motion.current = [
        slide(old, offset, cancelled ? 0 : -side),
        slide(incoming, side + offset, cancelled ? side : 0),
      ];
    } else {
      // Keep a full exposure beneath the incoming crop, even with very different colours.
      const edge = next > index ? "inset(0 0 100%)" : "inset(100% 0 0)";
      motion.current = [
        old.animate([{ opacity: 1 }, { opacity: 1 }], 340),
        incoming.animate([
          { clipPath: edge, transform: "scale(1.04)" },
          { clipPath: "inset(0)", transform: "scale(1)" },
        ], { duration: 340, easing }),
      ];
    }
  }

  function finish(e: PointerEvent<HTMLElement>, cancel = false) {
    const start = drag.current;
    if (!start || start.id !== e.pointerId) return;
    drag.current = null;
    const surface = prints.current;
    if (!surface) return;
    surface.removeAttribute("data-drag");
    surface.style.removeProperty("--slide");
    if (!start.offset) return;
    const dx = start.offset;
    const snapBack = cancel || Math.abs(dx) < Math.min(62, start.width * .16);
    change(wrap(index + (dx < 0 ? 1 : -1)), dx, snapBack);
  }

  return {
    prints,
    change,
    swipe: {
      onPointerDown(e: PointerEvent<HTMLElement>) {
        if (!e.isPrimary || e.button || !prints.current) return;
        suppressClick.current = false;
        drag.current = {
          id: e.pointerId, x: e.clientX, y: e.clientY,
          width: prints.current.clientWidth, offset: 0, motion: !reduced(),
        };
      },
      onPointerMove(e: PointerEvent<HTMLElement>) {
        const start = drag.current;
        const surface = prints.current;
        if (!start || e.pointerId !== start.id || !surface) return;
        const dx = e.clientX - start.x;
        if (!suppressClick.current) {
          const dy = Math.abs(e.clientY - start.y);
          if (Math.max(Math.abs(dx), dy) < 9) return;
          if (dy * 1.25 >= Math.abs(dx)) {
            drag.current = null;
            return;
          }
          stop();
          suppressClick.current = true;
          if (e.pointerType === "mouse") e.currentTarget.setPointerCapture(e.pointerId);
        }
        start.offset = Math.max(-start.width, Math.min(start.width, dx));
        if (!start.motion) return;
        surface.dataset.drag = dx < 0 ? "next" : "previous";
        surface.style.setProperty("--slide", start.offset + "px");
      },
      onPointerUp: (e: PointerEvent<HTMLElement>) => finish(e),
      onPointerCancel: (e: PointerEvent<HTMLElement>) => finish(e, true),
      onLostPointerCapture(e: PointerEvent<HTMLElement>) {
        if (e.currentTarget === e.target) finish(e, true);
      },
      onClickCapture(e: MouseEvent<HTMLElement>) {
        if (suppressClick.current && e.detail) {
          e.preventDefault();
          e.stopPropagation();
        }
        suppressClick.current = false;
      },
    },
  };
}
