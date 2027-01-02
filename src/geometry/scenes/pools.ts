import { copyMaterial } from '../../render/copyMaterial';
import { rng } from '../life/kit';
import type { CityData, Pt2 } from '../../types';
import { area, meshes, Part } from '../heroes/iconicKit';
import { levelOf } from '../terrain';
import type { Sheet } from './water';
import plans from './pools.json';

// FMZKGEWOGD (Stadt Wien, CC BY 4.0). See scripts/check_water_sites.py.
// Statue bowls and rivers have separate builders. These are the remaining
// free-standing pools, plus the water inside the Schottenstift's stone lip.
export const ELISABETH = 4002343897;
const SCHOTTEN = 4004972506;
export const pools = plans.map(({ id, ring, y }) => {
  const points = ring as Pt2[];
  const x = points.reduce((s, p) => s + p[0], 0) / points.length;
  const z = points.reduce((s, p) => s + p[1], 0) / points.length;
  const r = Math.max(...points.map(([a, b]) => Math.hypot(a - x, b - z)));
  return { x, z, r, id, y, ring: area(points) > 0 ? points : points.slice().reverse() };
});

// The two round Rathauspark pools have a low rocky island and central nozzle.
export const rathausPools = pools.filter(p => p.id === 4002343498 || p.id === 4002343734);

function island(p: Part, {x, z, id}: typeof pools[number], water: number) {
  const random = rng(id);
  for (let i = 0; i < 46; i++) {
    const angle = i * 2.39996, distance = Math.sqrt((i + 1) / 46) * 1.23;
    const a = x + Math.sin(angle) * distance, b = z + Math.cos(angle) * distance;
    const radius = 0.23 + random() * 0.24, height = (1.5 - distance * 0.61) * (0.29 + random() * 0.31);
    const colour = ['#74675a', '#574e44', '#928771', '#565443', '#625850'][Math.floor(random() * 5)];
    p.ball('spray'+colour, [a, water + height * 0.23 - 0.08, b], [radius, height * 0.77, radius * (0.63 + random() * 0.61)], 6);
  }
  p.lathe('#55493b', [[0.13, water], [0.086, water + 0.83], [0.1, water + 0.87], [0.065, water + 0.9]], x, z, 14);
}

export function poolSheets(): Sheet[] {
  return pools.map(({ id, y, ring }) => ({
    ring, y: levelOf(ring) + y, shallow: '#707458', deep: '#28372a', lively: id === ELISABETH ? 0.12 : 0.28,
  }));
}

export function poolRims(data: CityData) {
  const p = new Part();
  for (const pool of pools) {
    const { id, y, ring, r } = pool;
    if (id === ELISABETH || id === SCHOTTEN) continue;
    const top = levelOf(ring) + y + 0.105;
    if (rathausPools.includes(pool)) island(p, pool, top - 0.105);
    const w = Math.min(0.33, r * 0.16);
    p.run(ring, [
      [w, top - 1.1], [w, top - 0.12], [w + 0.025, top - 0.1], [w + 0.025, top - 0.018],
      [w + 0.008, top], [0.007, top], [-0.01, top - 0.017], [-0.01, top - 0.14], [0, top - 0.65],
    ], ['#9c9487', '#a8a193', '#b4a999', '#d8cfc0', '#c9bfac', '#d5cabb', '#9b9281', '#575744'], true);
  }
  return meshes(p, data, '', (kind, usual) => {
    if (kind !== 'spray') return usual();
    const wet = copyMaterial(usual());
    wet.color.setScalar(0.68);
    wet.roughness = 0.21;
    return wet;
  });
}
