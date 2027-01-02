import type { Part } from '../heroes/iconicKit';
import profiles from './profiles.json';

// The offline visibility pass writes offsets between pairs of triangles.
// A changed plan must never pin an unrelated face at the old offset.
export function signature(part: Part, offsets: number[]): number {
  const { pos, tint, levels } = part;
  let hash = tint.length, i = 0;
  for (const step of offsets) {
    i += step;
    if (i+1 >= tint.length || levels[i] || levels[i+1]) return 0;
    for (let k = 9*i; k < 9*i+18; k++) hash = Math.imul(16777619, hash ^ Math.round(1000*pos[k]));
  }
  return hash;
}

export function preserveProfiles(part: Part, house: string) {
  const record = (profiles as Record<string, number[]>)[house];
  if (!record) return;
  const [stamp, ...offsets] = record;
  if (!stamp || signature(part, offsets) !== stamp) return;
  let i = 0;
  for (const step of offsets) {
    i += step;
    part.levels[i] = part.levels[i+1] = 3;
  }
}
