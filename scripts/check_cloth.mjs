// node scripts/check_cloth.mjs — check the assembled surfaces, including their inscriptions.
import { buildSync } from 'esbuild';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';

const bundle = buildSync({
  stdin: {
    resolveDir: process.cwd(),
    contents: `
  export { Part, meshes } from './src/geometry/heroes/iconicKit';
  export { flag, banner, awning } from './src/geometry/fronts/cloth';
`,
  },
  platform: 'node',
  bundle: true,
  format: 'cjs',
  define: { 'import.meta.url': JSON.stringify(import.meta.url) },
  external: ['three'],
  write: false,
});
const mod = { exports: {} };
new Function('require', 'module', 'exports', bundle.outputFiles[0].text)(createRequire(import.meta.url), mod, mod.exports);
const { Part, meshes, flag, banner } = mod.exports;
const panel = { w: 1, h: 2.4, m: '#b7242d', s: 'WIEN', ink: '#eeded0' };
for (const kind of ['flag', 'free', 'held', 'flat']) {
  const p = new Part(),
    q = new Part();
  if (kind === 'flag') flag(q, { ...panel, m: [panel.m, panel.m, panel.m], pole: 2 }, 0, 7, 0);
  else banner(q, { ...panel, flat: kind === 'flat', held: kind === 'held' }, 0, 7, 0);
  p.add(q, 11, 1, 29, 0.83);
  const list = meshes(p, { buildings: [] });
  const fabric = list.filter((m) => m.material.defines?.G_CLOTH !== undefined);
  assert.ok(fabric.length && list.length > fabric.length, kind);
  for (const mesh of fabric) {
    assert.equal(mesh.userData.moves, 6);
    const { position, uv, color } = mesh.geometry.attributes;
    let fixed = 0,
      loose = 0,
      ink = 0;
    for (let i = 0; i < position.count; i++) {
      const u = uv.getX(i),
        v = uv.getY(i);
      assert.ok(Number.isFinite(position.getX(i)) && Number.isFinite(position.getY(i)) && Number.isFinite(position.getZ(i)));
      assert.ok(Number.isFinite(u) && Math.abs(v) <= Math.abs(u) + 0.0001 && Math.abs(u) < 0.31, kind);
      if (Math.abs(u) < 1e-5) fixed++;
      else loose++;
      if (color.getY(i) > 0.25 && Math.abs(u) > 0.002) ink++;
      if (kind === 'held' && position.getY(i) < 5.601) assert.ok(Math.abs(u) < 1e-5);
    }
    assert.ok(fixed && loose && ink, kind);
  }
}
console.log('Flag, free, held and wall banners, ink and fixings passed.');
process.exit(0);
