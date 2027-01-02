// Check both the original and reflected rows, including the two flank columns.
// A smooth join to the turned lip tilts the field normals like a barrel even
// when the two radii are identical. Check the normals after assembly.
import assert from 'node:assert/strict';
import { build } from 'esbuild';

const { outputFiles } = await build({
  stdin: {
    contents: "export {drawn} from './src/geometry/landmarks/justizpalast/members'; export {portico} from './src/geometry/landmarks/justizpalast/portico'; export {normals} from './src/geometry/heroes/iconicKit';",
    resolveDir: process.cwd(),
  },
  write: false, bundle: true, platform: 'node', format: 'esm',
});
const { portico, normals, drawn } = await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64'));
const p = portico(), n = normals(p), pos = p.pos;
const centres = [[2.01, 4.42], [6.02, 4.42], [7.56, 4.42], [11.6, 4.12], [14.66, 1.36]];
const drums = new Map();
for (const [i, mat] of p.tint.entries()) {
  if (!mat.startsWith('vermiculated#')) continue;
  const uv = p.rooms[i];
  assert.equal(uv?.length, 6);
  const y = Math.min(uv[1], uv[3], uv[5]);
  for (let j = 0; j < 3; j++) {
    const k = 9 * i + j * 3, x = pos[k], z = pos[k + 2];
    const [cx, cz] = centres.find(([a, b]) => Math.hypot(Math.abs(x) - a, z - b) < .64);
    const key = [Math.sign(x) * cx, cz, y].join(',');
    const r = Math.hypot(Math.abs(x) - cx, z - cz);
    assert(r > .60 && r < .64 && Math.abs(n[k + 1]) < .001, key);
    assert(Math.abs(drawn(pos[k + 1]) - uv[2 * j + 1]) < 1e-5, key);
    if (!drums.has(key)) drums.set(key, { r, u: new Set() });
    const drum = drums.get(key);
    assert(Math.abs(drum.r - r) < 1e-5, key);
    drum.u.add(uv[2 * j]);
  }
}
assert.equal(drums.size, 100);
for (const { u } of drums.values()) assert(u.has(0) && u.has(1) && u.size >= 21);
console.log(drums.size, 'cylindrical fields on the ten lower columns');
// The bundled renderer keeps its worker message port open in Node.
process.exit(0);
