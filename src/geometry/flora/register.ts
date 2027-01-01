import type { RoadRecord, TreeRecord } from '../../types';
import known from './register.json';

/** What the Baumkataster says about single trees beyond their genus, see scripts/trees/register.py. `girth`: radius of the trunk in metres, 0: unknown */
export interface Entry { girth: number; look: 'red' | 'purple' | 'slim' | null; genus: string | null }
const GENERA = [null, 'celtis', 'ulmus', 'koelreuteria', 'platanus', 'acer'] as const;
const LOOKS = [null, 'red', 'purple', 'slim'] as const, NOBODY: Entry = { girth: 0, look: null, genus: null };
let entries: Map<string, Entry> | undefined;
export function entryOf(t: TreeRecord): Entry {
  if (!entries) {
    entries = new Map();
    for (let i = 0; i < known.length; i += 4) {
      // The low two bits identify a cultivar, the rest a genus correction.
      const code = known[i + 3];
      entries.set(`${known[i]} ${known[i + 1]}`, { girth: (known[i + 2] * 0.02) / 6.283, look: LOOKS[code & 3], genus: GENERA[code >> 2] });
    }
  }
  return entries.get(`${Math.round(t.x * 10)} ${Math.round(t.z * 10)}`) ?? NOBODY;
}

const DRIVEN = new Set(['primary', 'secondary', 'tertiary', 'residential', 'living_street', 'service']), CELL = 16;
/** Tells for a place how far it is from the next roadway, metres from its edge; Infinity beyond a few metres. */
export function roadways(roads: RoadRecord[]): (x: number, z: number) => number {
  const cells = new Map<string, Array<[number, number, number, number, number]>>();
  for (const { kind, width, pts } of roads) {
    if (!DRIVEN.has(kind)) continue;
    for (let i = 1; i < pts.length; i++) {
      const [[ax, az], [bx, bz]] = [pts[i - 1], pts[i]], more = width / 2 + 6;
      for (let x = Math.floor((Math.min(ax, bx) - more) / CELL); x <= Math.floor((Math.max(ax, bx) + more) / CELL); x++)
        for (let z = Math.floor((Math.min(az, bz) - more) / CELL); z <= Math.floor((Math.max(az, bz) + more) / CELL); z++) {
          const k = `${x} ${z}`, own = cells.get(k) ?? [];
          own.push([ax, az, bx, bz, width / 2]);
          cells.set(k, own);
        }
    }
  }
  return (x, z) => {
    let least = Infinity;
    for (const [ax, az, bx, bz, half] of cells.get(`${Math.floor(x / CELL)} ${Math.floor(z / CELL)}`) ?? []) {
      const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)));
      least = Math.min(least, Math.hypot(x - ax - t * dx, z - az - t * dz) - half);
    }
    return least;
  };
}
