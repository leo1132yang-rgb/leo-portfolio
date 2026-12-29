"use client";

import { useEffect, useRef, useState, type PointerEvent, type RefObject } from "react";
import styles from "./RoomNavigation.module.css";

export function useRoomPointerLock(enabled: boolean) {
  const room = useRef<HTMLElement>(null);
  const [locked, setLocked] = useState(false);
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    const element = room.current;
    const change = () => setLocked(!!document.pointerLockElement && !!element?.contains(document.pointerLockElement));
    const error = () => setUnavailable(true);
    document.addEventListener("pointerlockchange", change);
    document.addEventListener("pointerlockerror", error);
    return () => {
      document.removeEventListener("pointerlockchange", change);
      document.removeEventListener("pointerlockerror", error);
      if (document.pointerLockElement && element?.contains(document.pointerLockElement)) document.exitPointerLock();
    };
  }, []);

  useEffect(() => {
    if (!enabled && locked) document.exitPointerLock();
  }, [enabled, locked]);

  const request = async () => {
    const canvas = room.current?.querySelector("canvas");
    if (!enabled || !canvas) return;
    if (!canvas.requestPointerLock) return setUnavailable(true);
    try {
      await canvas.requestPointerLock();
      setUnavailable(false);
    } catch {
      setUnavailable(true);
    }
  };
  return { room, locked, request, unavailable };
}

type Input = { x: number; forward: number };

export function WalkPad({ input, cn }: { input: RefObject<Input>; cn: boolean }) {
  const nub = useRef<HTMLSpanElement>(null);
  const pointer = useRef<number | null>(null);
  const reset = () => {
    pointer.current = null;
    input.current.x = input.current.forward = 0;
    if (nub.current) nub.current.style.transform = "";
  };
  useEffect(() => {
    window.addEventListener("blur", reset);
    return () => { window.removeEventListener("blur", reset); reset(); };
  }, [input]);

  const move = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerId !== pointer.current || !nub.current) return;
    const box = event.currentTarget.getBoundingClientRect();
    const dx = event.clientX - box.left - box.width / 2;
    const dy = event.clientY - box.top - box.height / 2;
    const distance = Math.hypot(dx, dy);
    const intensity = Math.min(1, Math.max(0, (distance - 4) / 26));
    const axis = intensity / Math.max(1, distance);
    input.current.x = dx * axis;
    input.current.forward = -dy * axis;
    nub.current.style.transform = "translate(" + (dx * axis * 27) + "px," + (dy * axis * 27) + "px)";
  };
  return <div className={styles.walkPad} role="group" aria-label={cn ? "拖动摇杆行走" : "Drag to walk"}
    onPointerDown={event => {
      if (pointer.current !== null) return;
      pointer.current = event.pointerId;
      event.currentTarget.setPointerCapture(event.pointerId);
      move(event);
    }}
    onPointerMove={move} onLostPointerCapture={reset} onPointerCancel={reset} onPointerUp={reset}>
    <span ref={nub} />
  </div>;
}
