/** node scripts/bake_dom_shape.mjs check_dom_carvings.ts
 * Check the repeated stonework separately from the full clearance test in check_dom. */
import assert from 'node:assert/strict';
import { westChapels } from '../src/geometry/dom/chapels';
import { FineKit } from '../src/geometry/dom/fineKit';
import type { Figure } from '../src/geometry/dom/insideKit';
import { shell } from '../src/geometry/dom/shell';
import { stands } from '../src/geometry/dom/statues';

const k = new FineKit();
k.tri = () => {};
k.carvings = new Map();
shell(k);
westChapels(k);
const carving = (id: string) => id.startsWith('dom-carving-');
const saints = stands(k.figures.filter(f => !carving(f.id)));
const placed = stands(k.figures);
assert.deepEqual(placed.filter(s => !carving(s.scan)), saints);
const copies = placed.filter(s => carving(s.scan));
assert.equal(copies.length, 79);
assert.equal(k.carvings.size, 7);
for (const s of copies) {
  assert.ok(k.carvings.has(s.scan));
  assert.ok(Math.abs(s.place.determinant() - 1) < 1e-6);
}

const groups = new Map<string, Figure[]>();
for (const f of k.figures) {
  if (!carving(f.id) || f.id.endsWith('canopy')) continue;
  const wall = f.id.includes('chapel');
  const key = wall ? 'wall ' + f.at[2].toFixed(1) : f.of!.split('/')[0];
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key)!.push(f);
}
assert.equal(groups.size, 22);
for (const [key, row] of groups) {
  const mean = (i: number) => row.reduce((sum, f) => sum + f.at[i], 0) / row.length;
  const x = mean(0), z = mean(2);
  const angle = (f: Figure) => Math.atan2(f.at[2] - z, f.at[0] - x);
  row.sort((a, b) => angle(a) - angle(b));
  row.forEach((f, i) => assert.notEqual(f.id, row[(i + 1) % row.length].id, key));
}
console.log(copies.length, 'carvings on', groups.size, 'piers and walls,', saints.length, 'statue placements unchanged');
