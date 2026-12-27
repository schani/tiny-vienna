import type { BuildingRecord } from '../types';
import type { V2 } from './heroes/churchKit';

const area = (p: V2[]) => p.reduce((s, [x, z], i) => { const [u, v] = p[(i + 1) % p.length]; return s + x * v - u * z; }, 0) / 2;

/** Surveyed outlines of the cathedral's parts (OpenStreetMap) in its own axes: x along the nave toward the choir, z toward the south tower. */
export class DomSurvey {
  private byId: Map<string, BuildingRecord>;
  constructor(parts: BuildingRecord[], private local: (p: V2) => V2) {
    this.byId = new Map(parts.map((b) => [b.id, b]));
  }
  outline(id: string): V2[] {
    const b = this.byId.get(id);
    if (!b) return [];
    const p = b.outer.map(this.local).filter(([x, z], i, a) => Math.hypot(x - a[(i + 1) % a.length][0], z - a[(i + 1) % a.length][1]) > 0.02);
    return area(p) < 0 ? p.reverse() : p;
  }
}

/** corners pointing outward, those closer than 1.7 m to each other as one: x, z and the direction they face */
export function corners(p: V2[], inset = 0.35): Array<[number, number, number]> {
  const groups: V2[][] = [];
  p.forEach((c, i) => {
    const a = p[(i + p.length - 1) % p.length];
    const b = p[(i + 1) % p.length];
    if ((c[0] - a[0]) * (b[1] - c[1]) - (c[1] - a[1]) * (b[0] - c[0]) < 0.05) return;
    const g = groups.find((q) => q.some((o) => Math.hypot(o[0] - c[0], o[1] - c[1]) < 1.7));
    if (g) g.push(c);
    else groups.push([c]);
  });
  const mean = (g: V2[]): V2 => [g.reduce((s, c) => s + c[0], 0) / g.length, g.reduce((s, c) => s + c[1], 0) / g.length];
  const [cx, cz] = mean(p);
  return groups.map((g) => {
    const [x, z] = mean(g);
    const d = Math.hypot(x - cx, z - cz) || 1;
    // the pinnacles stand turned by 45 degrees or square to the tower
    const turn = Math.round(Math.atan2(x - cx, z - cz) / (Math.PI / 4)) * (Math.PI / 4);
    return [x - ((x - cx) / d) * inset, z - ((z - cz) / d) * inset, turn];
  });
}
/** the walls of nave and choir hide everything within them */
export const hidden = (x: number, z: number) => x > -20 && x < 64 && z > -17.2 && z < 18.8;
