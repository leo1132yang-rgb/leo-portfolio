"use client";

import { useEffect, useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import type { CameraControlsImpl } from "@react-three/drei";
import * as THREE from "three";
import type { RoomInteractionController } from "./useRoomInteractionController";
import { walkRoom } from "./roomSpatialBounds";

const moveKeys = new Set(["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]);

/** Let camera-controls damp the angles, then translate the pivot by exactly
 * the orbit displacement. The visitor's eye stays still while looking around. */
export function useRoomWalk(ref: RefObject<CameraControlsImpl | null>, interaction: RoomInteractionController, mobile: boolean, ready: RefObject<boolean>) {
  const { camera, gl } = useThree();
  const active = interaction.interactionState === "FREE_EXPLORE" && interaction.controlsEnabled;
  const latest = useRef(interaction);
  latest.current = interaction;
  const keys = useRef(new Set<string>());
  const eye = useRef(new THREE.Vector3());
  const aim = useRef(new THREE.Vector3());
  const previousTarget = useRef(new THREE.Vector3());
  const velocity = useRef(new THREE.Vector2());
  const direction = useRef(new THREE.Vector3());
  const initialized = useRef(false);
  const standing = useRef(false);

  useEffect(() => {
    const current = keys.current;
    const stop = () => {
      current.clear();
      velocity.current.set(0, 0);
      latest.current.walkInput.current.x = latest.current.walkInput.current.forward = 0;
    };
    const down = (event: KeyboardEvent) => {
      if (!moveKeys.has(event.code) || event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return;
      if ((event.target as HTMLElement)?.closest?.("input,textarea,select,[contenteditable],[role=slider]")) return;
      const state = latest.current;
      if (!state.controlsEnabled || state.seatActive || state.readingBook) return;
      if (state.interactionState !== "FREE_EXPLORE") state.returnToExplore();
      event.preventDefault();
      current.add(event.code);
    };
    const up = (event: KeyboardEvent) => { current.delete(event.code); };
    const turn = (event: MouseEvent) => {
      if (!initialized.current || !ref.current || gl.domElement.ownerDocument?.pointerLockElement !== gl.domElement) return;
      const sensitivity = .0021 / camera.zoom;
      void ref.current.rotate(-event.movementX * sensitivity, -event.movementY * sensitivity, true);
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", stop);
    window.addEventListener("mousemove", turn);
    return () => {
      stop();
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", stop);
      window.removeEventListener("mousemove", turn);
    };
  }, [camera, gl, ref]);

  useEffect(() => {
    if (!active) {
      keys.current.clear();
      velocity.current.set(0, 0);
      standing.current = false;
      initialized.current = false;
    }
  }, [active]);

  useFrame((_, dt) => {
    const orbit = ref.current;
    if (!active || !orbit || !ready.current) return;
    if (!initialized.current) {
      initialized.current = true;
      eye.current.copy(camera.position);
      orbit.setBoundary();
      orbit.minAzimuthAngle = -Infinity;
      orbit.maxAzimuthAngle = Infinity;
      orbit.minPolarAngle = .49;
      orbit.maxPolarAngle = Math.PI - .55;
      orbit.minZoom = .88;
      orbit.maxZoom = 1.85;
      const action = (orbit.constructor as typeof CameraControlsImpl).ACTION;
      orbit.mouseButtons.wheel = action.ZOOM;
      orbit.mouseButtons.middle = action.ZOOM;
      orbit.mouseButtons.right = action.ROTATE;
      orbit.touches.two = action.TOUCH_ZOOM;
      orbit.touches.three = action.NONE;
      orbit.getTarget(previousTarget.current, false);
    }
    const elapsed = Math.min(dt, .055);
    const pressed = keys.current;
    const stick = interaction.walkInput.current;
    const x = stick.x + Number(pressed.has("KeyD")) - Number(pressed.has("KeyA"));
    const forward = stick.forward + Number(pressed.has("KeyW") || pressed.has("ArrowUp")) - Number(pressed.has("KeyS") || pressed.has("ArrowDown"));
    const turn = Number(pressed.has("ArrowLeft")) - Number(pressed.has("ArrowRight"));
    if (turn) void orbit.rotate(turn * elapsed * 1.8, 0, true);
    const speed = (mobile ? 2.15 : 2.55) / Math.max(1, Math.hypot(x, forward));
    const v = velocity.current, at = eye.current;
    // Preserve explicit translations from the camera driver. Only rotation
    // around an unchanged target should be converted to head movement.
    const target = orbit.getTarget(aim.current, false);
    at.add(direction.current.subVectors(target, previousTarget.current));
    previousTarget.current.copy(target);
    v.x = THREE.MathUtils.damp(v.x, x * speed, x ? 12 : 18, elapsed);
    v.y = THREE.MathUtils.damp(v.y, forward * speed, forward ? 12 : 18, elapsed);
    if (v.lengthSq() > .0001) {
      standing.current = true;
      const dir = camera.getWorldDirection(direction.current);
      dir.y = 0;
      dir.normalize();
      const next = walkRoom(at, (dir.x * v.y - dir.z * v.x) * elapsed, (dir.z * v.y + dir.x * v.x) * elapsed, interaction.chairX);
      at.x = next.x;
      at.z = next.z;
    }
    if (standing.current) at.y = THREE.MathUtils.damp(at.y, 1.81, 8, elapsed);
    if (at.distanceToSquared(camera.position) < 1e-12) return;
    target.sub(camera.position).add(at);
    previousTarget.current.copy(target);
    void orbit.moveTo(target.x, target.y, target.z, false);
    orbit.update(0);
  }, -.5);
  return active;
}
