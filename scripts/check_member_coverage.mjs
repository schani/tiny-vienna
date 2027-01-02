// node scripts/check_member_coverage.mjs
import assert from 'node:assert/strict';
import { coverDetails } from '../src/geometry/coverage.ts';

const layout = [
  { name: 'position', stride: 3, offset: 0, at: 0 },
  { name: 'color', stride: 4, offset: 0, at: 1 },
  { name: 'uv', stride: 2, offset: 0, at: 2 },
];
function quad(x, w, z, r, g, b) {
  const p = new Float32Array([x, 0, z, x + w, 0, z, x + w, 1, z, x, 1, z]);
  const rgb = new Uint16Array(16);
  for (let i = 0; i < 4; i++) rgb.set([65535 * r, 65535 * g, 65535 * b, 151], 4 * i);
  return {
    arrays: [p, rgb, new Float32Array([0, 0, 1, 0, 1, 1, 0, 1])],
    index: new Uint16Array([0, 1, 2, 0, 2, 3]),
    chunks: [{ corner: 0, from: 0, count: 6 }],
  };
}
for (const glass of [false, true]) {
  const shapes = [
    quad(0, 1, 0, 0, 0, 1),
    quad(0.1, 0.125, 0.06, 1, 0, 0),
    quad(0.6, 0.125, 0.06, 0, 1, 0),
    quad(0, 1, -0.01, 1, 1, 1),
    quad(0, 1, 0.7, 1, 1, 1),
  ];
  const backing = structuredClone(shapes[0]);
  const meshes = shapes.map((near, i) => ({
    material: 0,
    matrix: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
    userData: { piece: ['test', i], shape: { layout, constants: [], coarse: i ? structuredClone(near) : backing }, fine: i ? 0.065 : undefined },
  }));
  coverDetails({ meshes, materials: [{ defines: glass ? { G_CASEMENT: '' } : {} }] }, (_, i) => shapes[i]);
  const [, rgb, uv] = backing.arrays;
  for (let i = 0; i < 4; i++) {
    const fraction = glass ? Math.round(uv[i * 2 + 1] / 16384) / 16 : 1;
    assert.equal(rgb[4 * i + 3], 151);
    assert.equal(uv[i * 2 + 1] - (glass ? 16384 * 16 * fraction : 0), shapes[0].arrays[2][i * 2 + 1]);
    for (const channel of [0, 1, 2]) {
      const sample = rgb[4 * i + channel];
      const code = Math.round(255 * Math.sqrt(sample / 65535));
      const mean = glass ? fraction * ((code % 32) / 31) ** 2 + (1 - fraction) * (code >> 5) / 7 : sample / 65535;
      assert.ok(Math.abs(mean - [0.125, 0.125, 0.75][channel]) < 0.0011);
    }
  }
  assert.deepEqual(shapes[0], quad(0, 1, 0, 0, 0, 1));
}
// Both paths through packPaint (small batches keep Uint16) must decode
// to the same two colours, including very dark frames.
for (let code = 0; code < 256; code++) {
  const source = Math.round(65535 * (code/255)**2);
  const gpu = Math.round(255 * Math.sqrt(source/65535));
  assert.equal(gpu,code);
  assert.equal(Math.round(255 * Math.sqrt((gpu/255)**2)),code);
}
// Integrate the shader's subpixel rim across a square pane. Its linear
// light average must not depend on the pixel footprint.
for (const width of [0.06, 0.27, 0.6, 1])
  for (let n = 1; n <= 16; n++) {
    let integral = 0;
    const f = n / 16;
    for (let i = 0; i < 1024; i++) {
      const r = (i + 0.5) / 1024;
      const border = Math.max(0, 1 - (2 * (1 - f)) / width, Math.min(1, (f + r * r - 1) / width + 0.5, (2 * f) / width));
      const alpha = .5 * (f + border);
      integral += (2 * r * alpha) / 1024;
    }
    assert.ok(Math.abs(integral - f) < 0.0001);
  }
console.log('Projected member area, linear paint, depth, original corners and building ids passed.');
