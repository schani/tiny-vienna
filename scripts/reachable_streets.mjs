// The camera walks on the uppermost accessible surface in a map cell.
// Below the street (and on raised terraces) its own floor and walls take
// precedence over the general street raster, as in Walk.go and main.ts.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
export async function reachableStreets(M, grid, postHeight = (_x, _z, y) => y) {
  const old = globalThis.fetch;
  try {
    globalThis.fetch = async (path) => new Response(readFileSync(join(process.cwd(), 'public', path)));
    await M.loadBelow();
  } finally {
    globalThis.fetch = old;
  }
  const { w, h, ox, oz, res } = grid;
  const floor = new Uint16Array(w * h),
    reached = new Uint16Array(w * h);
  const queue = new Uint32Array(w * h);
  let seed = -1,
    nearest = Infinity;
  for (let j = 1; j < h - 1; j++)
    for (let k = 1; k < w - 1; k++) {
      const i = j * w + k,
        x = ox + (k + 0.5) * res,
        z = oz + (j + 0.5) * res;
      const at = M.belowAt(x, z),
        y = at?.y ?? grid.height(x, z, grid.free(x, z, 6) ? 0.32 : 0.2);
      if (!(M.belowFree(x, z, y) ?? grid.canWalk(x, z))) continue;
      floor[i] = 32768 + Math.round(y * 100);
    }
  // At 0.5 m resolution the 0.4 m probe at 0 and ±0.8 radians
  // lands in the neighbouring cell and its two diagonal neighbours.
  const r = 0.4,
    side = Math.round((r * Math.sin(0.8)) / res),
    ahead = Math.round((r * Math.cos(0.8)) / res),
    nose = Math.round(r / res);
  const dirs = [1, -1, w, -w].map((d) => [
    d,
    d * nose,
    d * ahead + (Math.abs(d) == 1 ? w : 1) * side,
    d * ahead - (Math.abs(d) == 1 ? w : 1) * side,
  ]);
  for (let j = 1; j < h - 1; j++)
    for (let k = 1; k < w - 1; k++) {
      const i = j * w + k;
      if (!floor[i] || !(grid.cells[i] & 2)) continue;
      const x = ox + (k + 0.5) * res,
        z = oz + (j + 0.5) * res;
      if (x * x + z * z < nearest && grid.clearOfPosts(x, z) && dirs.every((ds) => ds.every((t) => floor[i + t]))) {
        nearest = x * x + z * z;
        seed = i;
      }
    }
  if (seed < 0) throw Error('No street starting point');
  queue[0] = seed;
  reached[seed] = floor[seed];
  let count = 1;
  for (let k = 0; k < count; k++) {
    const i = queue[k],
      from = floor[i];
    for (const [d, a, b, c] of dirs) {
      const q = i + d;
      if (reached[q] || !floor[q] || !floor[q + a] || !floor[q + b] || !floor[q + c]) continue;
      if (floor[q] - from >= 65 || from - floor[q] >= 110) continue;
      const x = ox + ((q % w) + 0.5) * res,
        z = oz + (Math.floor(q / w) + 0.5) * res;
      if (!grid.clearOfPosts(x, z, postHeight(x, z, (floor[q] - 32768) / 100))) continue;
      reached[q] = floor[q];
      queue[count++] = q;
    }
  }
  return { reach: reached, count, floor };
}
