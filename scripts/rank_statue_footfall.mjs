// node scripts/check_walkers.mjs 45 4800 40 footfall tracks.json
// node scripts/rank_statue_footfall.mjs tracks.json [maxDistanceFromEyes]
// As in rank_sharpness, count distinct simulated walkers passing within 4 m.
// Measure from the footprint of each assembly. A walker can pass a monument
// Optional distance is to the nearest point of the baked bounds from
// street eye height, including the plinth. It does not test occlusion.
// and its figures several times. Count them once, irrespective of viewing angle.
import { readFileSync } from 'node:fs';

const works = JSON.parse(readFileSync(new URL('../public/data/statues.json', import.meta.url)));
const tracks = JSON.parse(readFileSync(process.argv[2]));
const maxDistance = Number(process.argv[3] ?? Infinity);
const cells = new Map();
for (const [id, track] of tracks.entries()) for (const [x, z] of track ?? []) {
  const key = Math.floor(x / 4) + ',' + Math.floor(z / 4);
  if (!cells.has(key)) cells.set(key, []);
  cells.get(key).push({ id, x, z });
}
const groups = new Map();
for (const r of works) {
  const id = r.partOf ?? r.id;
  if (!groups.has(id)) groups.set(id, new Set());
  const [l] = r.lods;
  for (const at of [r, ...(r.also ?? [])]) {
    const scale = at.scale ?? 1;
    const dy = Math.max(0, (at.y ?? .2) + l.lo[1] * scale - 1.68);
    if (dy > maxDistance) continue;
    const angle = Math.PI * (180 - (at.facing ?? r.facing)) / 180;
    const c = Math.cos(angle), s = Math.sin(angle);
    const radius = 4 + scale * Math.hypot(...[0, 2].map(k => Math.max(Math.abs(l.lo[k]), Math.abs(l.hi[k]))));
    for (let i = Math.floor((at.x - radius) / 4); i <= (at.x + radius) / 4; i++)
      for (let j = Math.floor((at.z - radius) / 4); j <= (at.z + radius) / 4; j++)
        for (const p of cells.get(i + ',' + j) ?? []) {
          const u = p.x - at.x, v = p.z - at.z, x = c * u - s * v, z = s * u + c * v;
          const dx = Math.max(0, l.lo[0] * scale - x, x - l.hi[0] * scale);
          const dz = Math.max(0, l.lo[2] * scale - z, z - l.hi[2] * scale);
          if (dx * dx + dz * dz <= Math.min(16, maxDistance ** 2 - dy ** 2)) groups.get(id).add(p.id);
        }
  }
}
console.log('passers\tid\tphoto\ty\tfixed');
for (const [id, ids] of [...groups].sort((a, b) => b[1].size - a[1].size)) {
  const r = works.find(r => r.id === id);
  console.log([ids.size, id, r.photo, r.y ?? .2, !!r.fixed].join('\t'));
}
