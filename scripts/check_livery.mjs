// node scripts/check_livery.mjs — pack every production panel, verify that
// every vector panel is covered and mapped in metres on the moving mesh.
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const dir = mkdtempSync(join(tmpdir(), 'livery-'));
try {
  const outfile = join(dir, 'check.mjs');
  await build({
    stdin: {
      contents: `import './buses'; import './fiaker'; export * from './rail'; export * from './rideAtlas';`,
      resolveDir: fileURLToPath(new URL('../src/geometry/life/', import.meta.url)),
    },
    bundle: true, platform: 'node', format: 'esm', outfile, define: { 'import.meta.env': '{}' },
  });
  const { FLEXITY, DESTS, ULF, WLB500, rideAtlas, rideSize, doorLayout } = await import(pathToFileURL(outfile));
  for (const route of ['1 ', '2 ', 'D ', '71 ']) assert.equal(DESTS.filter(s => s.startsWith(route)).length, 2, route);
  for (const text of ['71 Kaiserebersdorf', '71 Schottenring', 'D Absberggasse', 'Baden Josefsplatz', 'Wien Oper']) assert(DESTS.includes(text));
  const layout = train => train.modules.map((_, i) => doorLayout(train, i));
  assert.deepEqual(layout(ULF), [6.02, 4, 0, 4, 0, 4, 0, 4, 0, 4, 1.98]);
  assert.deepEqual(layout(WLB500), [0, 9, 0, 9, 0]);
  assert.deepEqual(layout(FLEXITY), [5.35, 8, 0, 8, 2.65]);
  // No pixels needed. The pen records metric operations independently of Canvas.
  const noop = () => {};
  globalThis.Path2D = class { constructor() { return new Proxy(this, { get: () => noop }); } };
  globalThis.document = { createElement: () => ({ getContext: () => new Proxy({ canvas: {} }, { get: (o, k) => o[k] ?? noop }) }) };
  const { detail } = rideAtlas();
  const { width, height, data } = detail.image;
  const used = new Set();
  for (const type of [FLEXITY, ULF, WLB500]) for (const part of type.modules) {
    const make = part.shapes();
    for (const lod of [0, 1, 2]) {
      const mesh = make(lod);
      const uv = mesh.getAttribute('aMap');
      for (let i = 0; i < uv.count; i++) {
        const row = Math.floor(uv.getX(i));
        if (row < 1) continue;
        used.add(row);
        const start = (row - 1) * width * 4;
        const [u, v, ppm, n] = data.subarray(start, start + 4);
        const [x, y, w, h] = data.subarray(start + 392, start + 396);
        assert(ppm > 0 && n > 0 && 98 + 3*n <= width);
        const a = ((uv.getX(i) - row) * rideSize.x - u) / ppm;
        const b = (uv.getY(i) * rideSize.y - v) / ppm;
        assert(a >= x - .0001 && b >= y - .0001 && a <= x + w + .0001 && b <= y + h + .0001, type.name);
      }
    }
  }
  assert.equal(used.size, height);
  assert(height >= 20 && data.every(Number.isFinite));
  // Canvas RGBA + RG, including the mip chains. Count both CPU and GPU table.
  const saved = rideSize.x * (3072 - rideSize.y) * 8 - 2 * data.byteLength - 960 * 540 * 12;
  assert(saved >= 0);
  console.log(height, 'panels,', data.byteLength, 'bytes of commands, net saving about', saved, 'bytes');
} finally {
  rmSync(dir, { recursive: true, force: true });
}
process.stdout.write('', () => process.exit(process.exitCode ?? 0));
