import type { Pt2 } from '../../types';
import { pointInRing } from '../rings';
import { FLOOR, RESTAURANT } from '../landmarks/donaukanal/afloat';
import sections from './meshSolids.json';

// Closed outlines of the drawn masonry and metalwork outside the mapped
// building plans. A quay and a bridge over it have separate walk levels.
type Body = [number, Pt2[]];
const bodies = new Map<number, Body[]>();
export function indexBodies(baked: boolean) {
  bodies.clear();
  const plans: Body[] = [[FLOOR, RESTAURANT], ...(baked ? (sections as unknown as Body[]) : [])];
  for (const body of plans) {
    const xs = body[1].map(([x]) => x),
      zs = body[1].map(([, z]) => z);
    for (let i = Math.floor((Math.min(...xs) - clearance) / 2); i <= Math.floor((Math.max(...xs) + clearance) / 2); i++) {
      for (let j = Math.floor((Math.min(...zs) - clearance) / 2); j <= Math.floor((Math.max(...zs) + clearance) / 2); j++) {
        const key = i * 4096 + j;
        const list = bodies.get(key);
        if (list) list.push(body);
        else bodies.set(key, [body]);
      }
    }
  }
}


// Match the clearance from the walls of the lower streets in belowFree.
// Fine bevels and a point directly on the outline also stop the camera.
const clearance = 0.1;
indexBodies(true);
function touches(x: number, z: number, ring: Pt2[]) {
  if (pointInRing(x, z, ring)) return true;
  return ring.some(([u, v], i) => {
    const [a, b] = ring[(i + 1) % ring.length];
    const dx = a - u, dz = b - v;
    const t = Math.max(0, Math.min(1, ((x - u) * dx + (z - v) * dz) / (dx * dx + dz * dz || 1)));
    return (x - u - t * dx) ** 2 + (z - v - t * dz) ** 2 < clearance ** 2;
  });
}

export function inBody(x: number, z: number, floor: number) {
  return bodies
    .get(Math.floor(x / 2) * 4096 + Math.floor(z / 2))
    ?.some(([y, ring]) => Math.abs(y - floor) < 0.8 && touches(x, z, ring));
}
