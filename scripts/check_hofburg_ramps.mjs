// Run from the project root. The two paths in traffic.json are source ways.
// Street walkers are clipped by NEUE_BURG_STEPS, the player uses steps.bin.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RAMPS, TURN, ORIGIN, NEUE_BURG_STEPS } from '../src/geometry/heroes/neueBurgSite.ts';
import lions from '../sculpture/works/hofburg-loewen.ts';

const c = Math.cos(TURN), s = Math.sin(TURN);
function local([x, z]) {
  x -= ORIGIN[0];
  z -= ORIGIN[1];
  return [x * c - z * s, z * c + x * s];
}
function inside([x, z], ring) {
  let odd = false, [a, b] = ring.at(-1);
  for (const [u, v] of ring) {
    if ((b > z) !== (v > z) && x < a + (u - a) * (z - b) / (v - b)) odd = !odd;
    a = u;
    b = v;
  }
  return odd;
}
const piers = lions.flatMap((l) => [l, ...l.also]).map(({ x, z }) => local([x, z]));
const traffic = JSON.parse(readFileSync('public/data/traffic.json', 'utf8'));
for (const { side, sections } of RAMPS) {
  const ring = NEUE_BURG_STEPS[side < 0 ? 2 : 3].map(local);
  // Axes on the orthophoto. Each parapet must reach its pier.
  for (const [k, u] of [18.51, 39.15].entries()) {
    const [x, z] = sections.at(-1)[k];
    assert(piers.some(([a, b]) => Math.hypot(a - side * u, b + 29.29) < 0.25 &&
      Math.abs(a - x) < 1.08 && Math.abs(b - z) < 0.6), 'detached ramp pier');
  }
  for (let i = 1; i < sections.length; i++) {
    const [a, b] = sections[i - 1], [d, e] = sections[i];
    const up = ([x, z], [u, v], [p, q]) => side * ((v - z) * (p - x) - (u - x) * (q - z));
    assert(up(a, b, e) > 0 && up(e, d, a) > 0, 'folded section ' + i);
    assert(Math.hypot(e[0] - d[0], e[1] - d[1]) > 7.8, 'pinched drive');
  }
  for (const car of traffic.parkedCars) assert(!inside(local(car), ring), 'car parked on ramp');
  let ways = 0;
  for (const [edges, index] of [[traffic.edges, 7], [traffic.walkEdges, 5]]) {
    for (const edge of edges) {
      const line = edge[index].map(local);
      let crosses = false;
      for (let j = 1; j < line.length; j++) {
        const [x, z] = line[j - 1], [u, v] = line[j];
        if (Math.max(x * side, u * side) < 10 || Math.min(x * side, u * side) > 40 ||
            Math.max(z, v) < -30 || Math.min(z, v) > -5) continue;
        const n = Math.ceil(Math.hypot(x - u, z - v) * 4);
        for (let i = 0; i < n; i++) {
          const p = [x + (u - x) * i / n, z + (v - z) * i / n];
          if (inside(p, ring)) crosses = true;
          for (const [a, b] of piers) assert(Math.hypot(p[0] - a, p[1] - b) > 1.7, 'path through pier');
        }
      }
      if (crosses) ways++;
      assert(!crosses || index === 5, 'motor route through ramp');
    }
  }
  console.log(side < 0 ? 'West' : 'East', ways, 'source paths clipped on the drive');
}
