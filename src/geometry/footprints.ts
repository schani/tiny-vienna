import type { BuildingRecord, Pt2 } from '../types';

function insideRing(x: number, z: number, p: Pt2[]): boolean {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++)
    if (p[i][1] > z !== p[j][1] > z && x < ((p[j][0] - p[i][0]) * (z - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) c = !c;
  return c;
}

function ringDistance(x: number, z: number, p: Pt2[]): number {
  let best = Infinity;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const dx = p[i][0] - p[j][0];
    const dz = p[i][1] - p[j][1];
    const t = Math.max(0, Math.min(1, ((x - p[j][0]) * dx + (z - p[j][1]) * dz) / (dx * dx + dz * dz || 1)));
    best = Math.min(best, Math.hypot(x - p[j][0] - dx * t, z - p[j][1] - dz * t));
  }
  return best;
}

export interface Footprints {
  /** buildings standing on this ground point */
  at: (x: number, z: number) => number[];
  /** building on or nearest to the point, within `reach` metres; -1 if none */
  nearest: (x: number, z: number, reach: number, only?: Set<number>) => number;
}

const CELL = 24;

const known = new WeakMap<BuildingRecord[], Footprints>();
export function indexFootprints(buildings: BuildingRecord[]): Footprints {
  let f = known.get(buildings);
  if (!f) known.set(buildings, (f = index(buildings)));
  return f;
}
function index(buildings: BuildingRecord[]): Footprints {
  const grid = new Map<number, number[]>(), key = (cx: number, cz: number) => cx * 65536 + cz;
  /** x0, z0, x1, z1 of each */
  const boxes = new Float64Array(buildings.length * 4);
  buildings.forEach((b, i) => {
    const xs = b.outer.map((p) => p[0]);
    const zs = b.outer.map((p) => p[1]);
    boxes.set([Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs)], i * 4);
    for (let cx = Math.floor(Math.min(...xs) / CELL); cx <= Math.floor(Math.max(...xs) / CELL); cx++)
      for (let cz = Math.floor(Math.min(...zs) / CELL); cz <= Math.floor(Math.max(...zs) / CELL); cz++) {
        const k = key(cx, cz);
        const list = grid.get(k);
        if (list) list.push(i);
        else grid.set(k, [i]);
      }
  });
  const covers = (i: number, x: number, z: number) =>
    x >= boxes[i * 4] && z >= boxes[i * 4 + 1] && x <= boxes[i * 4 + 2] && z <= boxes[i * 4 + 3] && insideRing(x, z, buildings[i].outer) && !buildings[i].holes.some((h) => insideRing(x, z, h));
  const at = (x: number, z: number) =>
    (grid.get(key(Math.floor(x / CELL), Math.floor(z / CELL))) ?? []).filter((i) => covers(i, x, z));
  const nearest = (x: number, z: number, reach: number, only?: Set<number>) => {
    const r = Math.ceil(reach / CELL);
    const cx = Math.floor(x / CELL);
    const cz = Math.floor(z / CELL);
    let best = -1;
    let bestD = reach;
    const seen = new Set<number>();
    for (let i = cx - r; i <= cx + r; i++)
      for (let j = cz - r; j <= cz + r; j++)
        for (const b of grid.get(key(i, j)) ?? []) {
          if (seen.has(b) || (only && !only.has(b))) continue;
          seen.add(b);
          const d = covers(b, x, z) ? 0 : Math.min(ringDistance(x, z, buildings[b].outer), ...buildings[b].holes.map((h) => ringDistance(x, z, h)));
          // of overlapping footprints the whole building wins over its parts
          if (d < bestD || (d === bestD && best >= 0 && buildings[best].isPart && !buildings[b].isPart)) {
            best = b;
            bestD = d;
          }
        }
    return best;
  };
  return { at, nearest };
}
