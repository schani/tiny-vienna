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
  let windows = 0;
  // Inspect the metres the shader actually receives. Every fixed pane
  // needs both a centred rubber gasket and a continuous dark band under
  // it. A small black frame alone can hide an overrun onto white metal.
  function checkGlass(row, label) {
    const start = (row - 1) * width * 4;
    const boxes = Array.from({ length: data[start + 3] }, (_, k) => {
      const i = start + 392 + k * 12;
      const [x, y, w, h, r, g, b, kind, radius, left, right] = data.subarray(i, i + 11);
      return { x, y, w, h, radius, left, right, dark: Math.max(r, g, b) < .08, pane: Math.abs(kind - 120/255) < .001 };
    });
    const leaf = 16 / data[start + 4] < .8;
    for (const [index, pane] of boxes.entries()) {
      if (!pane.pane || !pane.radius) continue; // open doorway has no gasket
      const frame = boxes[index - 1];
      const l = pane.x - frame.x, r = frame.x + frame.w - pane.x - pane.w;
      const name = label + ' panel ' + row + ' at ' + pane.x.toFixed(3) + ' m';
      assert(frame.dark && l > 0 && r > 0 && Math.abs(l - r) <= .02, name + ' off-centre glass');
      windows++;
      if (leaf) continue;
      // The outer frame's four corners must fit in one band. Bands are
      // convex, including the sloping portion around the driver's cab.
      assert(boxes.slice(0, index - 1).some(band => {
        if (!band.dark || band.pane) return false;
        return [frame.y, frame.y + frame.h].every(y => {
          const t = (y - band.y) / band.h;
          const dy = Math.max(0, band.radius - Math.min(t, 1 - t) * band.h);
          const round = band.radius - Math.sqrt(Math.max(0, band.radius ** 2 - dy ** 2));
          return t >= 0 && t <= 1 && frame.x >= band.x + t * band.left + round &&
            frame.x + frame.w <= band.x + band.w - t * band.right - round;
        });
      }), name + ' protrudes beyond window band');
    }
  }
  for (const type of [FLEXITY, ULF, WLB500]) for (const [section, part] of type.modules.entries()) {
    const make = part.shapes();
    for (const lod of [0, 1, 2]) {
      const mesh = make(lod);
      const uv = mesh.getAttribute('aMap'), pos = mesh.getAttribute('position');
      const sides = new Map();
      for (let i = 0; i < uv.count; i++) {
        const row = Math.floor(uv.getX(i));
        if (row < 1) continue;
        used.add(row);
        const side = Math.sign(pos.getX(i));
        const key = row + '/' + side;
        if (!sides.has(key)) sides.set(key, { row, side, points: [] });
        const start = (row - 1) * width * 4;
        const [u, v, ppm, n] = data.subarray(start, start + 4);
        const [x, y, w, h] = data.subarray(start + 392, start + 396);
        assert(ppm > 0 && n > 0 && 98 + 3*n <= width);
        const a = ((uv.getX(i) - row) * rideSize.x - u) / ppm;
        const b = (uv.getY(i) * rideSize.y - v) / ppm;
        sides.get(key).points.push([a, pos.getZ(i)]);
        assert(a >= x - .0001 && b >= y - .0001 && a <= x + w + .0001 && b <= y + h + .0001, type.name);
      }
      for (const { row, side, points } of sides.values()) {
        const label = type.name + ' section ' + section + ' side ' + side;
        if (!lod) checkGlass(row, label);
        // The back cab is rotated 180 degrees. In either orientation the
        // unrolled coordinates must span exactly the same physical metres.
        const span = col => Math.max(...points.map(p => p[col])) - Math.min(...points.map(p => p[col]));
        if (span(0) > .8) assert(Math.abs(span(0) - span(1)) < .001, label + ' stretched UVs');
      }
    }
  }
  console.log(windows, 'side and door pane layouts checked');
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
