import { ROOM, ROOM_FURNITURE, ROOM_LAYOUT } from '@/data/leoRoomDimensions';
import { ROOM_LIFE } from '@/data/leoRoomLife';
import { CENTRAL_WORKSPACE } from '@/data/leoRoomWorkspace';
import {ROOM_COLLECTION} from '@/data/leoRoomCollection';

type Point = {x:number;y:number;z:number};
type Bounds = {min:Point;max:Point};
const box=(x:number,y:number,z:number,w:number,h:number,d:number):Bounds=>({min:{x:x-w/2-.14,y:y-h/2-.14,z:z-d/2-.14},max:{x:x+w/2+.14,y:y+h/2+.14,z:z+d/2+.14}});
export const roomCameraObstacles:Bounds[]=[
  box(ROOM_COLLECTION.position[0],.83,ROOM_COLLECTION.position[2],ROOM_COLLECTION.width,ROOM_COLLECTION.height,ROOM_COLLECTION.depth),
  box(0,.59,ROOM_LAYOUT.rug.position[2],CENTRAL_WORKSPACE.desk.width,1.06,CENTRAL_WORKSPACE.desk.depth),
  box(ROOM_FURNITURE.livingShelf[0],.45,ROOM_FURNITURE.livingShelf[2],4.05,.8,.63),
  box(ROOM_FURNITURE.bookshelf[0],1.65,ROOM_FURNITURE.bookshelf[2],1.45,3.3,.65),
  box(ROOM_LIFE.lounge.origin[0]+.2,.7,ROOM_LIFE.lounge.origin[2]-.2,1.55,1.25,1.3),
];
const inside=(p:Point,b:Bounds)=>p.x>b.min.x&&p.x<b.max.x&&p.y>b.min.y&&p.y<b.max.y&&p.z>b.min.z&&p.z<b.max.z;
const clamp=(n:number,a:number,b:number)=>Math.max(a,Math.min(b,n));
/** Simple camera-volume guard, independent of decorative mesh density. */
export function constrainRoomCamera(p:Point, chairX:number):Point {
  const next={x:clamp(p.x,-ROOM.width/2+.32,ROOM.width/2-.32),y:clamp(p.y,.38,ROOM.height-.27),z:clamp(p.z,-ROOM.depth/2+.36,ROOM.depth/2-.36)};
  const obstacles=[...roomCameraObstacles,box(chairX, .83,ROOM_LAYOUT.rug.position[2]+CENTRAL_WORKSPACE.chair.position[2],1.12,1.5,1.0)];
  for(const b of obstacles){
    if(!inside(next,b))continue;
    const exits: [keyof Point,number][]=[['x',b.min.x],['x',b.max.x],['y',b.max.y],['z',b.min.z],['z',b.max.z]];
    exits.sort((a,c)=>Math.abs(next[a[0]]-a[1])-Math.abs(next[c[0]]-c[1]));
    next[exits[0][0]]=exits[0][1];
  }
  return next;
}

export function sweepRoomCamera(from:Point,to:Point,chairX:number):Point {
  const end=constrainRoomCamera(to,chairX);
  const start=constrainRoomCamera(from,chairX);
  const steps=Math.max(1,Math.ceil(Math.hypot(end.x-start.x,end.y-start.y,end.z-start.z)/.08));
  let safe=start;
  for(let i=1;i<=steps;i++){
    const t=i/steps,p={x:start.x+(end.x-start.x)*t,y:start.y+(end.y-start.y)*t,z:start.z+(end.z-start.z)*t};
    const checked=constrainRoomCamera(p,chairX);
    if(Math.hypot(checked.x-p.x,checked.y-p.y,checked.z-p.z)>.0001)return safe;
    safe=p;
  }
  return end;
}

// A walking visitor has shoulders and legs. A detail camera can pass above
// furniture, so use the floor footprints only for first-person movement.
type Footprint = readonly [x: number, z: number, halfWidth: number, halfDepth: number];
const footprints: Footprint[] = [
  [0, ROOM_LAYOUT.rug.position[2], CENTRAL_WORKSPACE.desk.width / 2, CENTRAL_WORKSPACE.desk.depth / 2],
  [1.83, .02, .58, .38], // GLB return extends behind the right edge
  [ROOM_COLLECTION.position[0], ROOM_COLLECTION.position[2], ROOM_COLLECTION.width / 2, ROOM_COLLECTION.depth / 2],
  [ROOM_FURNITURE.bookshelf[0], ROOM_FURNITURE.bookshelf[2], .77, .36],
  [ROOM_FURNITURE.livingShelf[0], ROOM_FURNITURE.livingShelf[2], 2.08, .36],
  [6, .35, .88, .84], [5.15, 1.68, .52, .52], [6.82, -.09, .22, .22],
  [-6.55, -4.3, .34, .34], [-7, 4.02, .34, .76], [7.05, 3.9, .34, .34],
  [0, 4.78, 3.04, .31], // window bench
];
const pad = .27;
const screen = ROOM_LAYOUT.journey;
const sin = Math.sin(screen.yaw), cos = Math.cos(screen.yaw);

export function walkRoom(position: Point, dx: number, dz: number, chairX: number) {
  const chairZ = ROOM_LAYOUT.rug.position[2] + CENTRAL_WORKSPACE.chair.position[2];
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / .1));
  let { x, z } = position;
  // Resolve each axis independently so a diagonal step slides along the wall.
  for (let i = 0; i < steps; i++) {
    x += dx / steps;
    z += dz / steps;
    const pushOut = (cx: number, cz: number, w: number, d: number) => {
      const a = x - cx, b = z - cz;
      const px = w + pad - Math.abs(a), pz = d + pad - Math.abs(b);
      if (px <= 0 || pz <= 0) return;
      if (px < pz) x += (a < 0 ? -px : px);
      else z += (b < 0 ? -pz : pz);
    };
    for (const rect of footprints) pushOut(...rect);
    pushOut(chairX, chairZ, .53, .46);
    // Keep the visitor on the visible side of the angled childhood display.
    const rx = x - screen.position[0], rz = z - screen.position[2];
    const normal = rx * sin + rz * cos;
    if (Math.abs(rx * cos - rz * sin) < 2.65 && normal < .42) {
      x += sin * (.42 - normal);
      z += cos * (.42 - normal);
    }
    x = clamp(x, -ROOM.width / 2 + .54, ROOM.width / 2 - .54);
    z = clamp(z, -ROOM.depth / 2 + .54, ROOM.depth / 2 - .54);
  }
  return { x, z };
}
