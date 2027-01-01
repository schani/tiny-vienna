// node scripts/check_border.mjs — sample the field as the shader does on both sides of every edge.
import { build, stop } from 'esbuild';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const { outputFiles } = await build({
  stdin: { resolveDir: process.cwd(), contents: "export { borderField } from './src/postprocess/border'; export { OUTLINE } from './src/outline'" },
  bundle: true, write: false, format: 'esm', platform: 'node',
});
stop();
const { borderField, OUTLINE } = await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64'));
const { tBorder, uBorder } = borderField();
const { data, width: w, height: h } = tBorder.value.image;
const { x: left, y: top, z: scaleX, w: scaleZ } = uBorder.value;
function sample(x, z, field = data) {
  const u = Math.max(0, Math.min(w - 1, (x - left) * scaleX * w - 0.5));
  const v = Math.max(0, Math.min(h - 1, (z - top) * scaleZ * h - 0.5));
  const row = j => field[j * w + Math.floor(u)] * (1 - u % 1) + field[j * w + Math.ceil(u)] * (u % 1);
  return row(Math.floor(v)) * (1 - v % 1) + row(Math.ceil(v)) * (v % 1) - 40;
}
let worst = 0, tested = 0;
OUTLINE.forEach(([ax, az], i) => {
  const [bx, bz] = OUTLINE[(i + 1) % OUTLINE.length];
  const n = Math.ceil(Math.hypot(bx - ax, bz - az));
  for (let j = 0; j <= n; j++) {
    const d = sample(ax + (bx - ax) * j / n, az + (bz - az) * j / n);
    assert(d <= 3, 'blur on the outline');
    worst = Math.max(worst, Math.abs(d));
    tested++;
  }
});
for (let k = 0; k < data.length; k++) {
  const x = left + (k % w + 0.5) / (w * scaleX), z = top + (Math.floor(k / w) + 0.5) / (h * scaleZ);
  let inside = false, dist = Infinity;
  for (let i = 0; i < OUTLINE.length; i++) {
    const [a, b] = OUTLINE[i], [c, d] = OUTLINE[(i + 1) % OUTLINE.length];
    const dx = c - a, dz = d - b;
    const t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)));
    dist = Math.min(dist, (x - a - t * dx) ** 2 + (z - b - t * dz) ** 2);
    if ((b > z) !== (d > z) && x < a + (z - b) * dx / dz) inside = !inside;
  }
  assert(Math.abs(data[k] - Math.max(0, Math.min(255, 40 + (inside ? -1 : 1) * Math.sqrt(dist)))) <= 0.501);
}
console.log(w, h, 'texels,', tested, 'samples along the border, largest error', worst.toFixed(2), 'm');

// The physical model continues across the canal. Sample every metre of
// the actual cut edge too, including the joints between river and land.
const { side } = JSON.parse(readFileSync('public/data/roads-detail.json', 'utf8')).features.plate;
const plate = borderField(side).tBorder.value.image.data;
let rim = 0;
for (const line of side) {
  for (let i = 4; i < line.length; i += 3) {
    const x = line[i - 3], z = line[i - 2], dx = line[i] - x, dz = line[i + 1] - z;
    const n = Math.ceil(Math.hypot(dx, dz));
    for (let j = 0; j < n; j++) {
      const d = sample(x + dx * j / n, z + dz * j / n, plate);
      assert(d >= -3, 'plate side still visible at ' + [x, z, d]);
      rim++;
    }
  }
}
assert(sample(0, 0, plate) < -30);
console.log(rim, 'samples at the edge of the model');
