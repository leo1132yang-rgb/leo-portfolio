import { ROOM_LAYOUT } from "@/data/leoRoomDimensions";
import { AQUARIUM, CENTRAL_WORKSPACE } from "@/data/leoRoomWorkspace";

export type LeoRoomFocusId = "journey" | "gallery" | "digital" | "travel" | "desk" | "bookshelf" | "vinyl" | "lounge" | "collection" | "aquarium";

export type LeoRoomCameraTarget = {
  position: [number, number, number];
  target: [number, number, number];
};

export type LeoRoomExploreProfile = {
  fov: number;
  minDistance: number;
  maxDistance: number;
  minPolarAngle: number;
  maxPolarAngle: number;
  minAzimuthAngle: number;
  maxAzimuthAngle: number;
};

// The seat looks just below the centre of the display, with the keys in view.
// Keep the same physical eye on phones. Portrait framing comes from the lens.
export const leoRoomOverviewCamera: LeoRoomCameraTarget = {
  position: [0, 1.66, 2.74],
  target: [0, 1.39, .64],
};

export const leoRoomMobileOverviewCamera = leoRoomOverviewCamera;

export const leoRoomExploreProfiles: Record<"desktop" | "mobile", LeoRoomExploreProfile> = {
  desktop: {
    fov: 59,
    minDistance: .65,
    maxDistance: 25,
    minPolarAngle: .35,
    maxPolarAngle: 1.68,
    minAzimuthAngle: -2.5,
    maxAzimuthAngle: 2.5,
  },
  mobile: {
    fov: 81,
    minDistance: .9,
    maxDistance: 38,
    minPolarAngle: .4,
    maxPolarAngle: 1.65,
    minAzimuthAngle: -2.5,
    maxAzimuthAngle: 2.5,
  },
};

export const leoRoomFocusTargets: Record<LeoRoomFocusId, LeoRoomCameraTarget> = {
  collection: {position:[3.55,1.12,2.38],target:[3.55,.91,.3]},
  aquarium: {position:[AQUARIUM.x,1.412,1.595],target:[AQUARIUM.x,1.248,CENTRAL_WORKSPACE.position[2]+AQUARIUM.z]},
  bookshelf: { position: [5.8, 2.0, -1.1], target: [6.55, 1.62, -4.4] },
  desk: CENTRAL_WORKSPACE.deskCamera,
  vinyl: { position: [-2.65, 2.05, -2.65], target: [-2.68, .94, -4.63] },
  lounge: { position: [3.5, 2.3, 4.2], target: [5.8, .85, .55] },
  journey: { position: [-2.25, 2.4, 2.8], target: ROOM_LAYOUT.journey.position },
  gallery: { position: [-4.22, 2.8, -.8], target: ROOM_LAYOUT.gallery.position },
  digital: { position: [4.12, 2.7, -1.35], target: ROOM_LAYOUT.digital.position },
  travel: { position: [3.8, 2.4, -.7], target: ROOM_LAYOUT.travel.position },
};

// Visible subject dimensions, used to fit portrait screens without cropping.
export const leoRoomInspectSize: Record<LeoRoomFocusId, [number,number]> = {
  collection:[1.22,1.8], aquarium:[1.06,.63],
  journey:[4.8,3.25], gallery:[4.6,2.9], desk:[4.9,2.6], bookshelf:[1.6,3.4],
  digital:[3.28,1.94], travel:[2.25,2.3], vinyl:[1.15,1.0], lounge:[2.9,2.5],
};
