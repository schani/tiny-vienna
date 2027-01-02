// node scripts/check_cloth.mjs — check the assembled surfaces, including their inscriptions.
import { readFileSync, readdirSync } from 'node:fs';
import { buildSync } from 'esbuild';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { mockCanvas } from './walk_models.mjs';

mockCanvas();
globalThis.Path2D ??= class {};
const stub = document.createElement;
document.createElement = () => ({
  getContext: () =>
    new Proxy(stub(), {
      get: (obj, k) =>
        k === 'measureText'
          ? (text) => ({
              width: text.length * 60,
              actualBoundingBoxAscent: 70,
              actualBoundingBoxDescent: 10,
              actualBoundingBoxLeft: 0,
              actualBoundingBoxRight: text.length * 60,
            })
          : obj[k],
    }),
});

const bundle = buildSync({
  stdin: {
    resolveDir: process.cwd(),
    contents: `
  export { buildShopfronts } from './src/geometry/shopfronts';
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
const { Part, meshes, flag, banner, awning } = mod.exports;
const panel = { w: 1, h: 2.4, m: '#b7242d', s: 'WIEN', ink: '#eeded0' };
for (const kind of ['flag', 'free', 'held', 'flat', 'basket', 'slope', 'shut']) {
  const p = new Part(),
    q = new Part();
  if (kind === 'flag') flag(q, { ...panel, m: [panel.m, panel.m, panel.m], pole: 2 }, 0, 7, 0);
  else if (['basket', 'slope', 'shut'].includes(kind)) awning(q, { ...panel, d: 1.2, shape: kind, cut: 'scallops' }, 0, 3, 7, 0);
  else banner(q, { ...panel, flat: kind === 'flat', held: kind === 'held' }, 0, 7, 0);
  p.add(q, 11, 1, 29, 0.83);
  const list = meshes(p, { buildings: [] });
  const fabric = list.filter((m) => m.material.defines?.G_FLAG !== undefined);
  assert.ok(fabric.length && list.length > fabric.length, kind);
  for (const mesh of fabric) {
    assert.equal(mesh.userData.moves, 6);
    assert.ok('USE_UV' in mesh.material.defines, 'keep the attachment weights through mesh packing');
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
// Shop ink is typeset after all the awnings in a street have been built.
// Each inscription must remember its own rail, even if the last one is higher.
const blinds = [3, 6].map((y1) => ({ y0: y1 - 1, y1, s0: -2, s1: 2, o: 0.15, col: '#880000', text: 'WIEN' }));
const { group } = mod.exports.buildShopfronts([{ bIdx: 0, ax: 0, az: 0, bx: 6, bz: 0, pois: [], blinds, gfTop: 2 }], []);
const hung = group.children.filter((m) => m.material.defines?.G_FLEX !== undefined);
assert.equal(hung.length, 2);
for (const m of hung) {
  const { position, aFlex } = m.geometry.attributes;
  assert.equal(aFlex.count, position.count);
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i),
      pivot = y < 4 ? 3 : 6;
    assert.ok(Math.abs(aFlex.getX(i) - 0.012 * (pivot - y)) < 1e-6);
  }
}
// All the wall-mounted awning builders feed the same Part palette. A
// bare colour, including one inherited from the house, defaults to stone.
const skin = new Part();
for (const shape of ['basket', 'slope', 'shut']) {
  const part = new Part();
  awning(part, { m: '#abcd12', stripe: 'sash#abbdef', cheeks: true, d: 1.2, shape }, 0, 4, 3, 0);
  const dye = part.tint.filter((m) => /#(abcd12|abbdef)$/.test(m));
  assert.ok(dye.length && dye.every((m) => /^(cloth|fabric)#/.test(m)), shape + ' carries masonry');
  skin.add(part, 0, 0, 0, 0);
}
skin.parasol(0, 0, 0, 3, 3, 0, '#abcdef');
assert.ok(skin.tint.includes('cloth#abcdef'));
const checked = new Set();
meshes(skin, { buildings: [] }, '', (label, make) => {
  const mat = make();
  if (label === 'cloth' || label === 'fabric') {
    checked.add(label);
    assert.ok('G_CLOTH' in mat.defines && 'G_CLEAN' in mat.defines && !('G_MINERAL' in mat.defines), label);
  }
  return mat;
});
assert.deepEqual(checked, new Set(['cloth', 'fabric']));
// Include the local helpers in older, individually measured streets.
let builders = 0;
for (const file of readdirSync('src/geometry', { recursive: true })) {
  if (!file.endsWith('.ts') || file === 'fronts/cloth.ts') continue;
  const source = readFileSync('src/geometry/' + file, 'utf8');
  for (const match of source.matchAll(/(?:function awning\b|const awning\s*=)\s*\([^)]*\)[^{]*\{/g)) {
    let end = match.index + match[0].length, nesting = 1;
    while (nesting && end < source.length) {
      if (source[end] === '{') nesting++;
      if (source[end] === '}') nesting--;
      end++;
    }
    const body = source.slice(match.index, end);
    for (const [, dye] of body.matchAll(/\.(?:quad|tri)\(([^,]+),/g))
      assert.ok(/\.canvas\(|['"](?:cloth|fabric)#/.test(dye), file + ' awning uses ' + dye);
    builders++;
  }
}
assert.ok(builders >= 10);
const shading = readFileSync('src/render/shading.ts', 'utf8');
assert.match(shading, /#elif defined\(G_CLOTH\).*G_UMBRELLA[^#]*#else\s+gPatina\(/);
assert.match(readFileSync('src/geometry/streetscape.ts', 'utf8'), /mark\(cloth, 'G_CLOTH', 'G_UMBRELLA'\)/);
console.log(builders, 'custom awning builders, shop blinds, parasols and cloth shaders checked.');
console.log('Flag, free, held and wall banners, three awnings, ink and fixings passed.');
process.exit(0);
