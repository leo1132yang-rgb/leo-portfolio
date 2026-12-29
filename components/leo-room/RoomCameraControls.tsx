"use client";

import { useRoomWalk } from "./useRoomWalk";
import { useRoomMobile } from "./useRoomMobile";
import { CameraControls, type CameraControlsImpl } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { leoRoomExploreProfiles, leoRoomFocusTargets, leoRoomInspectSize, leoRoomMobileOverviewCamera, leoRoomOverviewCamera } from "@/data/leoRoomCamera";
import { ROOM, ROOM_STRUCTURE } from "@/data/leoRoomDimensions";
import { figureCenter } from "@/data/leoRoomCollection";
import { constrainRoomCamera, sweepRoomCamera } from "./roomSpatialBounds";
import { ROOM_LIFE } from "@/data/leoRoomLife";
import type { DeskSelection } from "@/data/deskItems";
import type { RoomCameraDriver, RoomInteractionController } from "./useRoomInteractionController";

function monitorPose(selection: DeskSelection, fov: number, aspect: number, mobile: boolean, viewportWidth: number) {
  // Leave the lower part of a phone, or the right column on desktop, free
  // for the information panel. The three links stay on the physical display.
  const target = new THREE.Vector3(...selection.center);
  const width = selection.size[0];
  const tangent = Math.tan(THREE.MathUtils.degToRad(fov) / 2);
  const available = mobile ? .84 : THREE.MathUtils.clamp(1 - 394 / viewportWidth, .45, .72);
  const distance = Math.max(.99, width / (2 * tangent * aspect * available));
  target.y += .065;
  if (mobile) target.y -= distance * tangent * .38;
  else target.x += width / available * (1 - available) * .43;
  const position = target.clone();
  position.z += distance + .18;
  position.y += mobile ? .34 : .045;
  return { position, target };
}

export function RoomCameraControls({ interaction }: { interaction: RoomInteractionController }) {
  const ref = useRef<CameraControlsImpl>(null);
  const { camera, size, gl, raycaster, events } = useThree();
  const chairX = useRef(interaction.chairX); chairX.current=interaction.chairX;
  const touchMobile = useRoomMobile();
  const mobile = size.width < 768 || touchMobile;
  const initialised = useRef(false);
  const walking = useRoomWalk(ref, interaction, mobile, initialised);
  const profile = mobile ? leoRoomExploreProfiles.mobile : leoRoomExploreProfiles.desktop;
  const viewport = useRef({ mobile, profile, width: size.width });
  viewport.current = { mobile, profile, width: size.width };
  const seatActiveRef = useRef(interaction.seatActive);
  seatActiveRef.current = interaction.seatActive;
  const travelGeneration = useRef(0);
  const lastCamera = useRef<THREE.Vector3 | null>(null);
  const seated = useRef(false);
  const look = useRef({ yaw: 0, pitch: 0, shownYaw: 0, shownPitch: 0 });
  const animation = useRef<{ elapsed: number; duration: number; from: THREE.Vector3; fromTarget: THREE.Vector3; to: THREE.Vector3; target: THREE.Vector3; mid?: THREE.Vector3; fromFov: number; toFov: number; fromZoom: number; toZoom?: number; resolve: () => void; sitting: boolean } | null>(null);
  const scratch = useRef({ pos: new THREE.Vector3(), target: new THREE.Vector3(), delta: new THREE.Vector3() });
  const seat = ROOM_LIFE.lounge;
  const seatEye = new THREE.Vector3(0, seat.cushionY + seat.cushionThickness / 2 + seat.eyeAboveSeat, .09).applyAxisAngle(new THREE.Vector3(0,1,0),seat.yaw).add(new THREE.Vector3(...seat.origin)).add(new THREE.Vector3(...seat.chairOrigin));
  const seatTarget = new THREE.Vector3(...ROOM_LIFE.windowTarget);
  useFrame((_, delta) => {
    const orbit = ref.current;
    if (!orbit || !(camera instanceof THREE.PerspectiveCamera)) return;
    const a = animation.current;
    if (a) {
      a.elapsed += Math.min(delta, .1);
      const t = Math.min(1, a.elapsed / a.duration);
      const progress = t * t * (3 - 2 * t);
      const { pos, target, delta: direction } = scratch.current;
      pos.lerpVectors(a.from, a.to, progress);
      // A single continuous arc clears the desk without stopping in midair.
      if (a.mid) {
        const lift = 4 * progress * (1 - progress);
        pos.y += Math.max(0, a.mid.y - (a.from.y + a.to.y) * .5) * lift;
      }
      // Interpolating two targets directly can flip the gaze when turning 180°.
      direction.subVectors(a.fromTarget, a.from);
      const length = direction.length(), yaw = Math.atan2(direction.x, -direction.z);
      const pitch = Math.atan2(direction.y, Math.hypot(direction.x, direction.z));
      direction.subVectors(a.target, a.to);
      const turn = Math.atan2(direction.x, -direction.z) - yaw;
      const heading = yaw + Math.atan2(Math.sin(turn), Math.cos(turn)) * progress;
      const elevation = THREE.MathUtils.lerp(pitch, Math.atan2(direction.y, Math.hypot(direction.x, direction.z)), progress);
      const radius = THREE.MathUtils.lerp(length, direction.length(), progress);
      target.set(Math.sin(heading) * Math.cos(elevation), Math.sin(elevation), -Math.cos(heading) * Math.cos(elevation)).multiplyScalar(radius).add(pos);
      if (a.fromFov !== a.toFov) {
        camera.fov = THREE.MathUtils.lerp(a.fromFov, a.toFov, progress);
        camera.updateProjectionMatrix();
      }
      const zoom = a.toZoom ?? 1;
      if (a.fromZoom !== zoom) void orbit.zoomTo(THREE.MathUtils.lerp(a.fromZoom, zoom, progress), false);
      void orbit.setLookAt(pos.x, pos.y, pos.z, target.x, target.y, target.z, false);
      orbit.update(0);
      if(t===1){animation.current=null;seated.current=a.sitting;a.resolve();}
    } else if (seated.current) {
      gl.domElement.dataset.seatEye=seatEye.toArray().map(v=>v.toFixed(4)).join(",");
      gl.domElement.dataset.seatLook=[look.current.yaw,look.current.pitch].map(v=>v.toFixed(4)).join(",");
      const l=look.current;l.shownYaw=THREE.MathUtils.damp(l.shownYaw,l.yaw,12,delta);l.shownPitch=THREE.MathUtils.damp(l.shownPitch,l.pitch,12,delta);
      const direction=seatTarget.clone().sub(seatEye).normalize();
      const yaw=Math.atan2(direction.x,direction.z)+l.shownYaw;
      const pitch=Math.asin(direction.y)+l.shownPitch;
      const target=seatEye.clone().add(new THREE.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(3));
      void orbit.setLookAt(...seatEye.toArray(),...target.toArray(),false);orbit.update(0);
    }
  });
  // Run after CameraControls updates. Decorative meshes never force a dolly jump.
  useFrame(()=>{
    const orbit=ref.current;if(!orbit)return;
    if (interaction.interactionState !== "FOCUSED" || animation.current) { lastCamera.current = null; return; }
    if (lastCamera.current?.equals(camera.position)) return;
    const safe=lastCamera.current?sweepRoomCamera(lastCamera.current,camera.position,chairX.current):constrainRoomCamera(camera.position,chairX.current);
    if(Math.hypot(safe.x-camera.position.x,safe.y-camera.position.y,safe.z-camera.position.z)>.0001){
      const target=orbit.getTarget(new THREE.Vector3(),false);
      void orbit.setLookAt(safe.x,safe.y,safe.z,...target.toArray(),false);orbit.update(0);
    }
    (lastCamera.current ??= new THREE.Vector3()).copy(camera.position);
  });
  useEffect(() => {
    const canvas=events.connected || gl.domElement;
    let pointer: {id:number;x:number;y:number} | null=null;
    const down=(e:PointerEvent)=>{if(!seated.current||pointer)return;pointer={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);};
    const move=(e:PointerEvent)=>{if(!seated.current||pointer?.id!==e.pointerId)return;look.current.yaw=THREE.MathUtils.clamp(look.current.yaw-(e.clientX-pointer.x)*(viewport.current.mobile?.004:.0032),-ROOM_LIFE.lookYaw*(viewport.current.mobile?.8:1),ROOM_LIFE.lookYaw*(viewport.current.mobile?.8:1));look.current.pitch=THREE.MathUtils.clamp(look.current.pitch+(e.clientY-pointer.y)*.0025,-ROOM_LIFE.lookPitch*(viewport.current.mobile?.8:1),ROOM_LIFE.lookPitch*(viewport.current.mobile?.8:1));pointer.x=e.clientX;pointer.y=e.clientY;};
    const up=(e:PointerEvent)=>{if(pointer?.id===e.pointerId){pointer=null;if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);}};
    const key=(e:KeyboardEvent)=>{if(!seated.current||!e.key.startsWith("Arrow")||(e.target as HTMLElement)?.closest?.("input,button,select,textarea,[role=slider]"))return;e.preventDefault();if(e.key==="ArrowLeft"||e.key==="ArrowRight")look.current.yaw=THREE.MathUtils.clamp(look.current.yaw+(e.key==="ArrowLeft"?.035:-.035),-ROOM_LIFE.lookYaw,ROOM_LIFE.lookYaw);else look.current.pitch=THREE.MathUtils.clamp(look.current.pitch+(e.key==="ArrowUp"?.025:-.025),-ROOM_LIFE.lookPitch,ROOM_LIFE.lookPitch);};
    canvas.addEventListener("pointerdown",down,true);canvas.addEventListener("pointermove",move,true);canvas.addEventListener("pointerup",up,true);canvas.addEventListener("pointercancel",up,true);window.addEventListener("keydown",key);
    return()=>{canvas.removeEventListener("pointerdown",down,true);canvas.removeEventListener("pointermove",move,true);canvas.removeEventListener("pointerup",up,true);canvas.removeEventListener("pointercancel",up,true);window.removeEventListener("keydown",key);};
  },[gl,events.connected]);
  useEffect(()=>{const mask=raycaster.layers.mask;if(interaction.seatActive)raycaster.layers.mask=0;return()=>{raycaster.layers.mask=mask;};},[interaction.seatActive,raycaster]);
  const gestureTaken = useRef(false);
  const { registerCamera, controlsEnabled, takeCameraControl } = interaction;
  // Local QA can verify the actual rendered camera and persistent Canvas via
  // DOM attributes. No globals, extra renderer, or production telemetry.
  useFrame(() => {
    if (process.env.NODE_ENV !== "development" || !ref.current) return;
    const data = gl.domElement.dataset;
    data.roomCamera = camera.position.toArray().map(value => value.toFixed(4)).join(",");
    data.roomTarget = ref.current.getTarget(new THREE.Vector3(), false).toArray().map(value => value.toFixed(4)).join(",");
    data.roomControls = String(ref.current.enabled);
  });
  useLayoutEffect(() => {
    const orbit = ref.current;
    if (!orbit || !(camera instanceof THREE.PerspectiveCamera)) return;
    const overview = mobile ? leoRoomMobileOverviewCamera : leoRoomOverviewCamera;

    orbit.boundaryFriction=.25;
    const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    camera.fov = profile.fov; camera.updateProjectionMatrix();
    if (!initialised.current) {
      void orbit.setLookAt(...overview.position, ...overview.target, false);
      orbit.update(0);
      initialised.current = true;
    }
    const applyLimits = () => {
      orbit.setBoundary(new THREE.Box3(new THREE.Vector3(-ROOM_STRUCTURE.halfWidth+.02,.05,-ROOM_STRUCTURE.halfDepth+.02),new THREE.Vector3(ROOM_STRUCTURE.halfWidth-.02,ROOM.height-.05,ROOM_STRUCTURE.halfDepth-.02)));
      const { profile } = viewport.current;
      orbit.maxDistance = profile.maxDistance;
      orbit.minPolarAngle = profile.minPolarAngle; orbit.maxPolarAngle = profile.maxPolarAngle;
      orbit.minAzimuthAngle = profile.minAzimuthAngle; orbit.maxAzimuthAngle = profile.maxAzimuthAngle;
      orbit.smoothTime = .21;
      const action = (orbit.constructor as typeof CameraControlsImpl).ACTION;
      orbit.mouseButtons.wheel = action.DOLLY;
      orbit.mouseButtons.middle = action.DOLLY;
      orbit.mouseButtons.right = action.TRUCK;
      orbit.touches.two = action.TOUCH_DOLLY_TRUCK;
    };
    applyLimits();
    const freeze = () => {
      ++travelGeneration.current;
      if (animation.current) { animation.current.resolve(); animation.current=null; }
      seated.current=false;
      // camera-controls.stop() snaps to the queued destination. Replace that
      // destination with the currently rendered pose before stopping instead.
      const position = camera.position.clone();
      const target = orbit.getTarget(new THREE.Vector3(), false);
      void orbit.setLookAt(...position.toArray(), ...target.toArray(), false);
      void orbit.zoomTo(camera.zoom, false);
      orbit.stop();
    };
    const unlock = () => {
      const { profile } = viewport.current;
      // The gaze can extend past the walls. Clamping its target here would
      // drag the visitor away from the wall on the first frame after closing.
      freeze();
      orbit.setBoundary();
      orbit.minDistance = Math.min(profile.minDistance, orbit.getPosition(new THREE.Vector3(), false).distanceTo(orbit.getTarget(new THREE.Vector3(), false)));
      orbit.enabled = true;
    };
    const animateSeat = (sitting: boolean) => {
      const { profile } = viewport.current;
      freeze(); orbit.setBoundary(); orbit.enabled=false; orbit.minDistance=.01; orbit.maxDistance=80;
      orbit.minAzimuthAngle=-Infinity;orbit.maxAzimuthAngle=Infinity;orbit.minPolarAngle=0;orbit.maxPolarAngle=Math.PI;
      look.current={yaw:0,pitch:0,shownYaw:0,shownPitch:0};
      return new Promise<void>(resolve=>{animation.current={elapsed:0,duration:reduced()?.01:(sitting?ROOM_LIFE.sitDuration:ROOM_LIFE.standDuration)*(viewport.current.mobile?1.3:1),from:camera.position.clone(),fromTarget:orbit.getTarget(new THREE.Vector3(),false),to:sitting?seatEye.clone():new THREE.Vector3(...ROOM_LIFE.standPosition),target:sitting?seatTarget.clone():new THREE.Vector3(...ROOM_LIFE.standTarget),mid:sitting?new THREE.Vector3(...ROOM_LIFE.standPosition):undefined,fromFov:camera.fov,fromZoom:camera.zoom,toFov:sitting?58:profile.fov,resolve,sitting};});
    };
    const moveTo = (to:THREE.Vector3,target:THREE.Vector3,toZoom = 1) => new Promise<void>(resolve=>{
      const from=camera.position.clone(), fromTarget=orbit.getTarget(new THREE.Vector3(),false);
      // Cartesian travel avoids the wide spherical arcs that crossed side walls.
      const distance = from.distanceTo(to);
      const lift = distance > 3 && Math.min(from.y, to.y) < 2.3;
      animation.current={elapsed:0,duration:reduced()?.01:Math.min(1.25,.46 + distance * .105),from,fromTarget,to,target,
        mid:lift?new THREE.Vector3(0,2.52,0):undefined,
        fromFov:camera.fov,fromZoom:camera.zoom,toZoom,toFov:camera.fov,resolve,sitting:false};
    });
    const driver: RoomCameraDriver = {
      lock: () => { freeze(); orbit.enabled=false; },
      sit: () => animateSeat(true),
      stand: () => animateSeat(false),
      snapshot: () => ({ position: orbit.getPosition(new THREE.Vector3(), false).toArray(), target: orbit.getTarget(new THREE.Vector3(), false).toArray(),
        rotation: camera.quaternion.toArray(), up: camera.up.toArray(), zoom: camera.zoom, fov: camera.fov,
        controls: { minDistance: orbit.minDistance, maxDistance: orbit.maxDistance, minPolarAngle: orbit.minPolarAngle, maxPolarAngle: orbit.maxPolarAngle, minAzimuthAngle: orbit.minAzimuthAngle, maxAzimuthAngle: orbit.maxAzimuthAngle, smoothTime: orbit.smoothTime, enabled: orbit.enabled } }),
      unlock,
      focus: async (id, selection, figure) => {
        const { mobile, profile } = viewport.current;
        freeze(); applyLimits();
        const generation=travelGeneration.current;
        if (selection?.id === "central-monitor") {
          const { position, target } = monitorPose(selection, profile.fov, camera.aspect, mobile, viewport.current.width);
          await moveTo(position, target);
        } else if (selection) {
          const center = new THREE.Vector3(...selection.center);
          const distance = Math.max(mobile ? .85 : .52, Math.max(...selection.size) * (mobile ? 2.4 : 1.7));
          const direction = orbit.getPosition(new THREE.Vector3(), false).sub(orbit.getTarget(new THREE.Vector3(), false)).normalize();
          direction.y = Math.max(direction.y, .48);
          const position = center.clone().add(direction.normalize().multiplyScalar(distance));
          if (mobile) center.y -= distance * .17;
          orbit.minDistance = Math.min(profile.minDistance, distance * .8); orbit.smoothTime = .6;
          await moveTo(position,center);
        } else {
          const destination = leoRoomFocusTargets[id];
          const target=new THREE.Vector3(...destination.target), position=new THREE.Vector3(...destination.position);
          if (figure) {
            target.set(...figureCenter(figure));
            position.copy(target).add(new THREE.Vector3(0, .026, .53));
          }
          const [width,height]=figure ? [.425,.41] : leoRoomInspectSize[id], tangent=Math.tan(THREE.MathUtils.degToRad(camera.fov)/2);
          const fit=Math.max(height/(2*tangent*(mobile?.7:1)),width/(2*tangent*camera.aspect))*1.12;
          const direction=position.clone().sub(target);
          const designed=direction.length();
          const depth = id === "aquarium" ? .22 : 0;
          // The portrait fit backs the eye up behind the upright phone.
          // Lift the sightline enough to keep the front edge of the sand clear.
          if (id === "aquarium" && fit + depth > designed) {
            const lift = THREE.MathUtils.smoothstep(fit + depth, designed, 1.6);
            direction.y = THREE.MathUtils.lerp(direction.y, .38 * direction.z, lift);
          }
          position.copy(target).add(direction.normalize().multiplyScalar(Math.max(designed,fit + depth)));
          const safe=constrainRoomCamera(position,chairX.current);
          orbit.minDistance=figure ? .45 : profile.minDistance;orbit.smoothTime=.55;
          await moveTo(new THREE.Vector3(safe.x,safe.y,safe.z),target);
          if(generation===travelGeneration.current){
            orbit.minAzimuthAngle=Math.max(profile.minAzimuthAngle,orbit.azimuthAngle-.62);
            orbit.maxAzimuthAngle=Math.min(profile.maxAzimuthAngle,orbit.azimuthAngle+.62);
            orbit.minPolarAngle=Math.max(profile.minPolarAngle,orbit.polarAngle-.3);
            orbit.maxPolarAngle=Math.min(profile.maxPolarAngle,orbit.polarAngle+.3);
          }
        }
      },
      restore: async snapshot => {
        freeze();
        orbit.setBoundary();
        orbit.enabled = true;
        await moveTo(new THREE.Vector3(...snapshot.position), new THREE.Vector3(...snapshot.target), snapshot.zoom);
      },
      reset: async () => {
        const { mobile, profile } = viewport.current;
        const overview = mobile ? leoRoomMobileOverviewCamera : leoRoomOverviewCamera;
        freeze(); applyLimits(); orbit.minDistance = profile.minDistance;
        await moveTo(new THREE.Vector3(...overview.position),new THREE.Vector3(...overview.target));
      },
    };
    const unregister=registerCamera(driver);
    return () => { freeze(); unregister(); };
  }, [camera, registerCamera]);
  // Resizing must not cancel an active sit/stand promise or release its camera.
  useEffect(() => {
    const orbit = ref.current;
    if (!orbit || !(camera instanceof THREE.PerspectiveCamera)) return;
    if (seatActiveRef.current) {
      orbit.minDistance = .01; orbit.maxDistance = 80;
      orbit.minAzimuthAngle = -Infinity; orbit.maxAzimuthAngle = Infinity;
      orbit.minPolarAngle = 0; orbit.maxPolarAngle = Math.PI;
      orbit.enabled = false;
    } else { camera.fov = profile.fov; camera.updateProjectionMatrix(); }
  }, [camera, profile]);
  useLayoutEffect(() => {
    const orbit = ref.current;
    if (!orbit || !interaction.deskReady || interaction.content?.type !== "desk") return;
    const { position, target } = monitorPose(interaction.content.selection, profile.fov, size.width / size.height, mobile, size.width);
    void orbit.setLookAt(...position.toArray(), ...target.toArray(), false);
    orbit.update(0);
  }, [interaction.deskReady, interaction.content, mobile, profile.fov, size.width, size.height]);
  // Imperative enable also covers a close immediately followed by an open in
  // the same React batch, when the boolean prop itself has not changed.
  useEffect(() => {
    if (ref.current) ref.current.enabled = controlsEnabled;
    if (process.env.NODE_ENV === "development") gl.domElement.dataset.roomControls = String(controlsEnabled);
  }, [controlsEnabled, interaction.content, gl]);
  return <CameraControls ref={ref} makeDefault enabled={controlsEnabled} smoothTime={walking ? .115 : .21} draggingSmoothTime={mobile ? .078 : .065}
    minDistance={profile.minDistance} maxDistance={profile.maxDistance} minPolarAngle={profile.minPolarAngle} maxPolarAngle={profile.maxPolarAngle}
    minAzimuthAngle={profile.minAzimuthAngle} maxAzimuthAngle={profile.maxAzimuthAngle}
    azimuthRotateSpeed={walking ? (mobile ? -.68 : -.41) : .36} polarRotateSpeed={walking ? -.31 : .3} dollySpeed={.65} truckSpeed={mobile?.75:1.0} dollyToCursor={false} infinityDolly={false}
    onControlStart={() => { gestureTaken.current = false; }}
    onControl={() => { if (!gestureTaken.current) { gestureTaken.current = true; takeCameraControl(); } }}
    onControlEnd={() => { gestureTaken.current = false; }} />;
}
