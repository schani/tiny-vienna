// The same district-connected, multilevel street and shoulder probes used
// by the closed-body check. Store the actual tested probe positions, not
// the already inflated building and pavement outlines.
import { reachableStreets } from './reachable_streets.mjs';
import { writeFileSync, appendFileSync } from 'node:fs';
import { join } from 'node:path';

export async function walkSections(dir, M, grid) {
  const { w, h, res, ox, oz } = grid;
  // Posts are tested in the camera's terrain frame. The triangle files
  // use the flat model frame, including under bridges.
  const postHeight = (x,z,y) => M.belowFloor(x,z) ?? (y + M.standingLift(x,y,z));
  const { reach, floor, count } = await reachableStreets(M, grid, postHeight);
  const lines = new Uint8Array(reach.length);
  let tests = 0,
    blocked = 0;
  // For each reachable cell visit the next centre along both crossing
  // scanlines. The first four bits are the blocked directions, the next
  // four are clear directions. Bit order is east, west, south, north.
  const dirs = [1, -1, w, -w];
  for (let i = w; i < reach.length - w; i++) {
    if (!reach[i]) continue;
    const x = ox + ((i % w) + 0.5) * res,
      z = oz + (Math.floor(i / w) + 0.5) * res;
    if (M.edgeDepth(x, z) < 1.5) continue;
    const y = postHeight(x,z,(reach[i]-32768)/100);
    reach[i] = 32768 + Math.round((y - M.groundHeight(x,z)) * 100);
    for (let k = 0; k < 4; k++) {
      const d = dirs[k],
        side = k < 2 ? w : 1,
        q = i + d;
      // A line through a walkable cell tests the body centre, nose and
      // both shoulders even if the walker could slide around an obstacle.
      tests++;
      if (
        !floor[q] ||
        !floor[q + d] ||
        !floor[q + d + side] ||
        !floor[q + d - side] ||
        !grid.clearOfPosts(x + (k < 2 ? d * res : 0), z + (k < 2 ? 0 : (d / w) * res), y)
      ) {
        lines[i] |= 1 << k;
        blocked++;
      } else lines[i] |= 16 << k;
    }
  }
  const file = join(dir, 'rays.bin');
  writeFileSync(file, new Float32Array([w, h, res, ox, oz]));
  appendFileSync(file, reach);
  appendFileSync(file, lines);
  console.log('Street scan', count, 'reachable centres', tests, 'directions', blocked, 'blocked');
}
