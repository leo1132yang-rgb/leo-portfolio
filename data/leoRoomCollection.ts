// Replace individual entries with future reference models without changing focus or Room handlers.
export const ROOM_COLLECTION = {
  position: [3.55, 0, .3] as [number, number, number],
  width: 1.06, height: 1.66, depth: .48,
  figures: [
    {id:'heart',pose:'heart',row:0,column:0,yaw:.10,cn:'爱心',en:'Heart'},
    {id:'hello',pose:'wave',row:0,column:1,yaw:-.12,cn:'招手',en:'Hello'},
    {id:'traveler',pose:'traveler',row:1,column:0,yaw:.14,cn:'旅行摄影师',en:'Photographer'},
    {id:'music',pose:'music',row:1,column:1,yaw:-.08,cn:'黑胶迷',en:'Record collector'},
    {id:'chef',pose:'chef',row:2,column:0,yaw:.08,cn:'甜点师',en:'Pastry chef'},
    {id:'flower',pose:'flower',row:2,column:1,yaw:-.14,cn:'花束',en:'Bouquet'},
  ] as const,
};
export type CollectionFigure = typeof ROOM_COLLECTION.figures[number];
export type StitchPose = CollectionFigure['pose'];

export const shelfHeight = (row: number) => .322 + row * .42;
export const figureBase = (figure: CollectionFigure): [number, number, number] =>
  [figure.column === 0 ? -.245 : .245, shelfHeight(figure.row), .015];

export function figureCenter(figure: CollectionFigure): [number, number, number] {
  const [x, y, z] = figureBase(figure);
  const [cx, cy, cz] = ROOM_COLLECTION.position;
  return [x + cx, y + cy + .164, z + cz];
}
