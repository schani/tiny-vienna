import { approach, type Entrance } from './stairwell';
import { pointInRing } from './rings';
import { groundHeight } from './terrain';

/** Keep just these small records when the main thread releases its copy
 * of the furniture. The crowd grid still treats the whole pit as solid. */
let saved: (ReturnType<typeof approach> & {level:number})[] = [];
const pits = new Map<number, typeof saved>();
const tile = (x: number, z: number) => Math.floor(x / 16) * 8192 + Math.floor(z / 16);

export function rememberEntrances(data: { stairwells: Entrance[]; pavilions?: [string, number, number[]][] }) {
  saved = data.stairwells.map(s => ({...approach(s, data.pavilions),level:s.level ?? .2}));
  pits.clear();
  for (const plan of saved) {
    const xs = plan.opening.map(p => p[0]), zs = plan.opening.map(p => p[1]);
    for (let x = Math.floor(Math.min(...xs) / 16) * 16; x <= Math.max(...xs); x += 16)
      for (let z = Math.floor(Math.min(...zs) / 16) * 16; z <= Math.max(...zs); z += 16) {
        const key = tile(x, z);
        if (!pits.has(key)) pits.set(key, []);
        pits.get(key)!.push(plan);
      }
  }
}

export function inStairOpening(x: number, z: number) {
  return pits.get(tile(x, z))?.some(p => pointInRing(x, z, p.opening));
}

export function entranceWalks() {
  return saved.map(({ level, opening, top, last, end, bottom, lanes, coveredFrom }) => {
    const points = [...opening, last.point(end, last.width / 2), last.point(end, -last.width / 2)];
    const xs = points.map(p => p[0]), zs = points.map(p => p[1]);
    const box: [number, number, number, number] = [Math.min(...xs) - 1, Math.min(...zs) - 1, Math.max(...xs) + 1, Math.max(...zs) + 1];
    const corner = top !== last && top.r !== last.r;
    const lo = Math.min(...opening.map(p => top.local(...p)[1]));
    const hi = Math.max(...opening.map(p => top.local(...p)[1]));
    const reach = Math.max(...opening.map(p => top.local(...p)[0]));
    const rise = (a: number, f: typeof top) => f.start + Math.ceil(Math.max(0, a - 1e-6) * f.steps / f.length) * f.drop / f.steps;
    function surface(x: number, z: number, from?: number) {
      const g = groundHeight(x, z) + level;
      const [a, o] = top.local(x, z);
      const [b, q] = last === top ? [a, o] : last.local(x, z);
      // Under the footway, one can stand on the pavement or in the subway.
      // Only switch levels at the open head of the stairs.
      if (b >= last.length && b <= end && Math.abs(q) <= last.width / 2 && from !== undefined && from < g - bottom + 1) {
        return Math.abs(q) < last.width / 2 - .15 && b < end - .12 ? bottom : false;
      }
      if (top !== last && b >= 0 && b < last.length && Math.abs(q) <= last.width / 2) {
        const d = rise(b, last);
        if (b >= coveredFrom && (from === undefined || from > g - 1)) return;
        return Math.abs(q) < last.width / 2 - .13 ? d : false;
      }
      if (corner && a >= top.length && a <= reach && o >= lo && o <= hi) {
        return o > lo + .12 && o < hi - .12 && a < reach - .12 ? top.drop : false;
      }
      // Cover the .1 m pit extension, .4 m crowd margin and the diagonal
      // half-cell of the .5 m grid up to the open threshold.
      if (a >= -.9 && a < top.length && Math.abs(o) <= top.width / 2) {
        const lane=lanes.find(l => Math.abs(o-l.mid)<=l.width/2-(l.moving ? .1 : .045));
        if (!lane) return false;
        return lane.moving ? Math.max(0,a)*top.drop/top.length : rise(a,top);
      }
    }
    return {
      box,
      level(x: number, z: number, from?: number) {
        const d = surface(x, z, from);
        if (typeof d === 'number') return { kind: 'stairs', y: groundHeight(x, z) + level - d };
      },
      wall: (x: number, z: number, from: number) => surface(x, z, from) === false,
    };
  });
}
