// Compare the live walk grid with the instance slots that are actually
// posed for drawing. Include dusk and the next morning to catch stale
// cells even when a rank overlaps a permanently occupied cell.
import assert from 'node:assert/strict';
import { scene } from './traffic_scene.mjs';
const { M, traffic, grid, beforeParking } = await scene(0, true);
const expected = new M.WalkGrid({ ...grid.parts, cells: beforeParking });
const original = beforeParking.slice();
let first;
for (const hour of [15, 23, 15]) {
  traffic.setNight(hour === 23);
  expected.cells.set(original);
  const counts = {};
  for (const [kind, fleet] of Object.entries(traffic.parkedMeshes)) {
    if (kind === 'bike') continue; // parked bicycles are not cars
    const m = fleet.m;
    const { front, rear, half } = M.VEHICLES[kind];
    for (let i = 0; i < fleet.count * 16; i += 16) {
      if (!m[i + 15]) continue;
      counts[kind] = (counts[kind] ?? 0) + 1;
      const x = m[i + 12],
        z = m[i + 14],
        s = m[i + 8],
        c = m[i + 10];
      if (kind === 'scooterParked') {
        expected.stampCircle(x, z, 0.5, M.BLOCK);
        continue;
      }
      const on = (front - rear) / 2;
      expected.stampBox(x + s * on, z + c * on, Math.atan2(s, c), (front + rear) / 2 + 0.2, half + 0.2, M.PARKED);
    }
  }
  let missed = 0,
    phantom = 0,
    parked = 0;
  const examples = [];
  for (let i = 0; i < grid.cells.length; i++) {
    if (grid.cells[i] & M.PARKED) parked++;
    const mask = M.BLOCK | M.PARKED;
    const actual = grid.cells[i] & mask,
      wanted = expected.cells[i] & mask;
    if (actual === wanted) continue;
    if (actual & ~wanted) phantom++;
    if (wanted & ~actual) missed++;
    if (examples.length < 5)
      examples.push([grid.ox + ((i % grid.w) + 0.5) * grid.res, grid.oz + (Math.floor(i / grid.w) + 0.5) * grid.res, actual, wanted]);
  }
  assert.ok(counts.taxi && parked > 0);
  console.log(hour, counts, { parked, phantom, missed, examples });
  if (phantom + missed) process.exitCode = 1;
  if (first === undefined) first = parked;
  else if (hour === 15) assert.equal(parked, first);
  else assert.notEqual(parked, first);
}
process.stdout.write('', () => process.exit(process.exitCode ?? 0));
