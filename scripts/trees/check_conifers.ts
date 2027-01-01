/** Run after baking leaves and boughs: node scripts/trees/check_conifers.ts
 * Check the trunk radii and the alpha that will actually be read, including WebP quantisation.
 * One bad cell used to cut the same needles off on trees all over the city. */
import { strict as assert } from 'node:assert';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { type Head, POINT, REACH, THICKEST } from '../../src/geometry/flora/format.ts';
import { SPRAYS } from './species.ts';

const root = fileURLToPath(new URL('../../', import.meta.url));
const { leaves, models } = JSON.parse(readFileSync(root + 'src/geometry/flora/models.json', 'utf8')) as Head;
const side = 256;
function samples(file: string, area: string): Buffer {
  return execFileSync('magick', [root + 'public/data/trees/' + file + '.webp', '-crop', area, '+repage', '-channel', 'G', '-separate', '-depth', '8', 'gray:-']);
}

for (const name of ['pinus', 'taxus', 'picea']) {
  const row = leaves.findIndex((l) => l.name === name);
  assert(row >= 0 && !leaves[row].bare && SPRAYS[name].needles && !SPRAYS[name].scans.length, name);
  const near = samples('leaf-' + name, '512x512+512+0');
  const far = samples('boughs', '1024x256+1024+' + row * side);
  for (const [kind, data, width] of [['shoot', near, 512], ['bough', far, 1024]] as const) {
    const seen = new Set<string>();
    for (let cell = 0; cell < 4; cell++) {
      const origin = (cell % (width / side)) * side + Math.floor(cell / (width / side)) * side * width;
      let left = side, right = 0, top = side, bottom = 0, count = 0;
      const mask = Buffer.alloc(side * side);
      for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) {
        if (data[origin + y * width + x] < 128) continue;
        mask[y * side + x] = 1;
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);
        count++;
      }
      const label = name + ' ' + kind + ' ' + cell;
      assert(bottom >= side - 2 && top < side / 2, label + ' missing stem or tip');
      assert(count > 0 && count < side * side / 2, label + ' empty or solid mask');
      if (kind === 'shoot') {
        // The vertex shader crops the unused margins of a single strip.
        const edge = (1 - (name === 'pinus' ? 0.65 : 0.83)) * side / 2;
        assert(left > edge && right < side - edge && top > 1, label + ' clipped by the card');
      }
      seen.add(mask.toString('base64'));
    }
    assert.equal(seen.size, 4, name + ' repeated ' + kind);
    console.log(name, kind, seen.size, 'distinct masks');
  }
}

// The register scales each tree on the assumption that the model's
// breast-height radius agrees with its catalogue entry.
await MeshoptDecoder.ready;
const data = readFileSync(root + 'public/data/trees/trees.bin');
const pines = models.filter((m) => m.kind === 'blackPine');
assert(pines.length);
for (const m of pines) {
  const points = Buffer.alloc(m.points * POINT);
  MeshoptDecoder.decodeVertexBuffer(points, m.points, POINT, data.subarray(m.at[2], m.at[2] + m.at[3]));
  const height = (i: number) => points.readInt16LE(i * POINT + 2) * REACH / 32767;
  const radius = (i: number) => points.readUInt16LE(i * POINT + 6) * THICKEST / 65535;
  let i = 1;
  while (i < m.branches[0] && height(i) < 1.3) i++;
  assert(i < m.branches[0], 'pine trunk ends below breast height');
  const t = (1.3 - height(i - 1)) / (height(i) - height(i - 1));
  const r = radius(i - 1) * (1 - t) + radius(i) * t;
  console.log(m.h, 'm pine, radius', r.toFixed(3), 'm, expected', m.girth);
  assert(Math.abs(r / m.girth - 1) < 0.05, 'pine trunk radius outside 5% tolerance');
}
