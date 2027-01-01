import type { RoadRecord } from '../types';

/** FMZK paths laid over the low park base (10 cm), as opposed to street paving (27–34 cm). */
export const gardenPath = (material: string, y: number) => material === 'KS' && y === 0.13;

/** OSM centrelines formerly drawn as gravel ribbons in the two gardens left open
 * by build_ground_fill. The survey now supplies the entire joined footprint. */
export function gardenWay({ kind, pts }: RoadRecord): boolean {
  if (kind !== 'footway' && kind !== 'path') return false;
  let x = 0, z = 0;
  for (const [u, v] of pts) { x += u; z += v; }
  x /= pts.length;
  z /= pts.length;
  return (x < -176 && x > -448 && z > 86 && z < 296) || (x < -260 && x > -400 && z > 395 && z < 490);
}

/** Round stroke for unsurveyed ways. Meeting legs share a disc at the
 * centreline node. A shorter end cap keeps dead ends out of buildings.
 * Use the same rings for triangulation and for the footprint in the turf. */
export function walkStroke(pts: RoadRecord['pts'], width: number, put: (ring: number[]) => void) {
  const r = width / 2;
  for (let i = 1; i < pts.length; i++) {
    const [[ax, az], [bx, bz]] = [pts[i - 1], pts[i]];
    const l = Math.hypot(bx - ax, bz - az);
    if (l < 0.05) continue;
    const dx = (bx - ax) / l, dz = (bz - az) / l;
    const ring: number[] = [];
    const cap = (x: number, z: number, side: number, end: boolean) => {
      const length = end ? Math.min(0.45 * r, 0.25 * l) : r;
      for (let j = 0; j <= 8; j++) {
        const a = j * Math.PI / 8, along = side * length * Math.sin(a), across = side * r * Math.cos(a);
        ring.push(x + dx * along - dz * across, z + dz * along + dx * across);
      }
    };
    cap(ax, az, -1, i === 1);
    cap(bx, bz, 1, i === pts.length - 1);
    put(ring);
  }
}
