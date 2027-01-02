// g++ -O3 -ffast-math -std=c++17 scripts/conservatory/grotto.cpp -o /tmp/grotto
// /tmp/grotto < /tmp/scans.raw > /tmp/grotto.raw && node scripts/conservatory/pack.mjs /tmp/grotto.raw
import { readFileSync, writeFileSync } from 'node:fs';
import { MeshoptEncoder as enc, MeshoptSimplifier as opt } from 'meshoptimizer';
await Promise.all([enc.ready, opt.ready]);
const bytes = readFileSync(process.argv[2]);
const n = bytes.readUInt32LE(),
  source = new Float32Array(bytes.buffer, bytes.byteOffset + 4, n * 7);
const index = new Uint32Array(bytes.buffer, bytes.byteOffset + 4 + 28 * n, (bytes.length - 4 - 28 * n) / 4);
const attributes = new Float32Array(n * 3);
for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) attributes[i * 3 + c] = source[i * 7 + c + 3] / 255;
const [tri, error] = opt.simplifyWithAttributes(index, source, 7, attributes, 3, [0.024, 0.024, 0.024], null, 143500 * 6, 0.03, [
  'ErrorAbsolute',
  'PreserveFolds',
]);
const [map, size] = enc.reorderMesh(tri, true, false);
console.log({ n, size, error, faces: tri.length / 3 });
const bark = new Uint8Array(size);
const positions = new Float32Array(size * 3),
  normals = new Float32Array(size * 3),
  rgb = new Uint8Array(size * 3);
for (let i = 0; i < n; i++)
  if (map[i] < size) {
    bark[map[i]] = Math.round(255 * source[i * 7 + 6]);
    for (let j = 0; j < 3; j++) {
      positions[map[i] * 3 + j] = source[i * 7 + j];
      rgb[map[i] * 3 + j] = Math.round(255 * Math.min(1, attributes[i * 3 + j]) ** 2.2);
    }
  }
for (let i = 0; i < tri.length; i += 3) {
  const a = 3 * tri[i],
    b = 3 * tri[i + 1],
    c = 3 * tri[i + 2];
  for (let k = 0; k < 3; k++) {
    const j = (k + 1) % 3,
      l = (k + 2) % 3;
    const q =
      (positions[b + j] - positions[a + j]) * (positions[c + l] - positions[a + l]) -
      (positions[b + l] - positions[a + l]) * (positions[c + j] - positions[a + j]);
    normals[a + k] += q;
    normals[b + k] += q;
    normals[c + k] += q;
  }
}
// Smooth the shading across the irregularly sized triangles left by
// simplification. Give each neighbour a vote independent of face area,
// rejecting opposing normals across folds and at the torn edges.
const smooth = new Float32Array(normals.length);
for (let i = 0; i < normals.length; i += 3) {
  const inv = 1 / (Math.hypot(normals[i], normals[i + 1], normals[i + 2]) || 1);
  for (let c = i; c < i + 3; c++) smooth[c] = 4 * (normals[c] *= inv);
}
for (let i = 0; i < tri.length; i++) {
  const a = 3 * tri[i],
    b = 3 * tri[i % 3 === 2 ? i - 2 : i + 1];
  const cos = normals[a] * normals[b] + normals[a + 1] * normals[b + 1] + normals[a + 2] * normals[b + 2];
  if (cos < 0.25) continue;
  for (let c = 0; c < 3; c++) smooth[a + c] += cos * normals[b + c];
}
normals.set(smooth);
const blocks = [];
for (let i = 0; i < tri.length;) {
  const local = new Map(),
    ids = new Uint16Array(65535 * 8);
  let length = 0;
  while (i < tri.length && local.size < 48000 && length + 3 < ids.length) {
    for (let j = 0; j < 3; j++) {
      const v = tri[i++];
      if (!local.has(v)) local.set(v, local.size);
      ids[length++] = local.get(v);
    }
  }
  const N = local.size,
    p = new Int16Array(N * 4),
    shade = new Int8Array(N * 4),
    paint = new Uint8Array(N * 4);
  for (const [v, j] of local) {
    paint[4 * j + 3] = bark[v];
    const scale = 127 / (Math.hypot(normals[v * 3], normals[v * 3 + 1], normals[v * 3 + 2]) || 1);
    for (let c = 0; c < 3; c++) {
      p[4 * j + c] = Math.round(2650 * positions[v * 3 + c]);
      shade[4 * j + c] = Math.round(normals[v * 3 + c] * scale);
      paint[4 * j + c] = rgb[v * 3 + c];
    }
  }
  const data = [
    enc.encodeVertexBuffer(new Uint8Array(p.buffer), N, 8),
    enc.encodeVertexBuffer(new Uint8Array(shade.buffer), N, 4),
    enc.encodeVertexBuffer(paint, N, 4),
    enc.encodeIndexBuffer(new Uint8Array(ids.buffer, 0, length * 2), length, 2),
  ];
  blocks.push(Buffer.from(new Uint32Array([N, length, ...data.map((d) => d.length)]).buffer), ...data);
}
const out = Buffer.concat(blocks);
console.log(out.length, 'bytes');
writeFileSync('public/data/grotto.bin', out);
