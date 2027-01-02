// node scripts/check_glazed_roofs.mjs
// Compile the real material and its worker recipe for all ten cathedral
// drawings. Other glazed roofs use the small church kit or distant mesh.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { build, stop } from 'esbuild';

const src = fileURLToPath(new URL('../src/', import.meta.url));
const read = path => readFileSync(src + path, 'utf8');
const { outputFiles } = await build({
  stdin: {
    resolveDir: src,
    contents: `export {buildDomRoofs} from './geometry/heroes/domRoof';
      export {recipesOf} from './render/recipes';
      export {glazedRoof} from './geometry/glazedRoof';
      export {MeshStandardMaterial, ShaderLib} from 'three';`,
  },
  platform: 'node', format: 'esm', bundle: true, write: false, define: {'import.meta.env.PROD': 'false'},
});
stop();
// Only the drawing dimensions matter for this test.
const brush = new Proxy({}, {get: (_, k) => k === 'createLinearGradient' ? () => brush : () => {}});
globalThis.document = {createElement: () => ({ getContext: () => brush })};
const {buildDomRoofs, recipesOf, glazedRoof, MeshStandardMaterial, ShaderLib} =
  await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64'));
const programs = new Set();
const roofs = buildDomRoofs().children;
assert.equal(roofs.length, 10);
for (const {material: m} of roofs) {
  const [[name, cols, rows]] = recipesOf(m);
  assert.equal(name, 'glazedRoof');
  const {width, height} = m.map.image;
  assert(cols > 0 && rows > 0 && Math.abs(width / cols - height / rows) < width / cols * .12);
  const copy = glazedRoof(new MeshStandardMaterial(), cols, rows);
  const shader = {uniforms: {}, fragmentShader: ShaderLib.standard.fragmentShader};
  copy.onBeforeCompile(shader);
  assert.deepEqual(shader.uniforms.glazeGrid.value.toArray(), [cols,rows]);
  assert.match(shader.fragmentShader, /dFdx\( at \)/);
  assert.match(shader.fragmentShader, /material.roughness = mix/);
  assert.doesNotMatch(shader.fragmentShader, /uFrame|gTime|gl_FragCoord/);
  assert.equal(copy.customProgramCacheKey(), m.customProgramCacheKey());
  programs.add(shader.fragmentShader);
}
assert.equal(programs.size, 1);
assert.match(read('geometry/parcel.ts').split('const COOKS:')[1].split('};')[0], /\bglazedRoof\b/);
// Maria am Gestade porch uses the same individual laps as every small church.
assert.match(read('geometry/landmarks/maria-am-gestade/kit.ts'), /shared = churchFinishes\(/);
assert.match(read('geometry/heroes/churchKit.ts'), /tile: laidByHand\(/);
assert.match(read('geometry/roofSheets.ts'), /gLaid = fine/);
// Votivkirche's distant lozenges do not have a specular lobe.
const distant = read('render/beyond.ts');
const tiles = distant.split('kind == ${TILES}')[1].split('} else {')[0];
assert.match(tiles, /paint = mix/);
assert.doesNotMatch(tiles, /gloss\s*=/);
console.log(roofs.length, 'cathedral drawings, one program, church kit and distant tiles checked');
