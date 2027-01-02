import type { Part } from '../../src/geometry/heroes/iconicKit';
import { signature } from '../../src/geometry/fronts/profiles';
import * as fs from 'node:fs';

// Join the z-buffer winners back to the authored surface before splitting
// it by material. The synthetic drawers include the terrain lift.
const faces: Record<string, number[][]> | undefined = process.env.PROFILES
  ? JSON.parse(fs.readFileSync(process.env.PROFILES, 'utf8')) : undefined;

export function select(id: string, p: Part, base: number) {
  const rows = faces?.[id];
  if (!rows) return;
  const { pos, tint, levels } = p;
  const key = (a: ArrayLike<number>, i: number, dy: number) => {
    const coordinates = [];
    for (let k = 0; k < 9; k++) coordinates.push(Math.round((a[i+k] + (k%3 === 1 ? dy : 0))*1000));
    return coordinates.join();
  };
  const scores = new Map<string, number>();
  for (const row of rows) {
    const k = key(row, 1, 0);
    scores.set(k, (scores.get(k) || 0) + row[0]);
  }
  const pairs = [];
  const packed = (a: number) => [0,1,2].map(k => Math.round(128*(pos[a+k] + (k === 1 ? base : 0)))).join();
  const same = (a: number, b: number) => pos[a] === pos[b] && pos[a+1] === pos[b+1] && pos[a+2] === pos[b+2];
  // Preserve complete quads, leaving authored substitutions alone.
  for (let i = 0; i < tint.length-1; i++) {
    if (levels[i] || levels[i+1] || tint[i] !== tint[i+1] || !same(9*i, 9*i+9) || !same(9*i+6, 9*i+12)) continue;
    const weight = (scores.get(key(pos, 9*i, base)) || 0) + (scores.get(key(pos, 9*i+9, base)) || 0);
    if (weight >= 90 && new Set([0,3,6,15].map(j => packed(9*i+j))).size === 4) pairs.push({ i, weight });
    i++;
  }
  const chosen = pairs.sort((a,b) => b.weight-a.weight).slice(0, Number(process.env.CAP ?? 130)).map(p => p.i).sort((a,b) => a-b);
  const offsets = chosen.map((i,j) => i - (chosen[j-1] || 0));
  const stamp = signature(p, offsets);
  for (const i of chosen) levels[i] = levels[i+1] = 3;
  return [stamp, ...offsets];
}
