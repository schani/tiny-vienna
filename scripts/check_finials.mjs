// node scripts/check_finials.mjs [--list]   Check the two levels of every church
// crown and the UV clipping of the standing folds. --list also prints candidate
// sites in the other builders and high or roof-related sculpture records.
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const terms = /\b(?:finials?|pinnacles?|double cross|cross(?:es)?|orbs?|cocks?|weathercock|weathervane|vanes?|suns?|stars?|flags?|urns?|vases?|pine ?cones?|eagles?|lanterns?|lightning rods?|chimney caps?|clocks?|dials?|adler|kreuz(?:blume)?|vasen?|bekrönung|wetterhahn|dach|attika|giebel)\b/i;
const records = JSON.parse(readFileSync('public/data/statues.json')).filter(o => o.y >= 18 || terms.test([o.id, o.name, o.about].join(' ')));
let hits = 0;
const list = process.argv.includes('--list');
for (const o of records) if (list) console.log('statue', o.id, o.x, o.y, o.z, o.credit?.page ?? o.photo);
for (const f of readdirSync('src/geometry', { recursive:true }).filter(f => f.endsWith('.ts'))) {
  const path = join('src/geometry', f);
  readFileSync(path, 'utf8').split('\n').forEach((line, i) => {
    if (!terms.test(line.replace(/([a-z])([A-Z])/g, '$1 $2')) || /\.cross\(|\bcross\b/.test(line) && /Vector3|\.cross\([^,]*\)|cross product/.test(line)) return;
    hits++;
    if (list) console.log(path + ':' + (i + 1), line.trim().slice(0, 128));
  });
}
console.log(hits, 'source candidates,', records.length, 'sculpture candidates (includes non-roof objects)');
const r = await build({ stdin: { resolveDir: process.cwd(), contents: `
export { CHURCHES } from './src/geometry/heroes/viennaChurches';
export { Kit } from './src/geometry/heroes/churchKit';
export { standingFolds } from './src/geometry/standingFolds';
export { parseRoofs, PieceKind, RoofMaterial } from './src/geometry/roofModel';
export { Mesh, BufferGeometry, Float32BufferAttribute, MeshStandardMaterial, Vector3 } from 'three';` }, bundle:true, write:false, platform:'node', format:'esm' });
const { Kit, CHURCHES, standingFolds, parseRoofs, PieceKind, RoofMaterial, Mesh, BufferGeometry, Float32BufferAttribute, MeshStandardMaterial, Vector3 } = await import('data:text/javascript;base64,' + Buffer.from(r.outputFiles[0].contents).toString('base64'));
const mat = new MeshStandardMaterial(), sheet = new MeshStandardMaterial();
const mats = new Proxy({ sheet }, { get: (t,k) => t[k] ?? mat });
// A gable split across the slope must get continuous folds across its
// diagonal. Endpoints on the triangle edge are counted once on each side.
const test = new BufferGeometry();
test.setAttribute('position', new Float32BufferAttribute([0,0,0, 2,0,0, 2,1,-1, 0,0,0, 2,1,-1, 0,1,-1],3));
test.setAttribute('uv', new Float32BufferAttribute([0.5,0, 2.5,0, 2.5,1, 0.5,0, 2.5,1, 0.5,1],2));
const result = standingFolds(new Mesh(test, sheet),1).geometry.attributes.position;
assert.equal(result.count,48);
for (let i = 0; i < 24; i += 12) {
  assert.equal(result.getX(i+5),result.getX(i+24+2));
  assert.equal(result.getZ(i+5),result.getZ(i+24+2));
}

const bytes = readFileSync('public/data/roofs.bin');
const roofs = parseRoofs(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
let chimneys = 0, dormers = 0, copper = 0;
for (const id of roofs._store.index.keys()) {
  const { faces, pieces } = roofs.models.get(id);
  for (const f of faces) if (f.material === RoofMaterial.Copper) {
    assert.ok(Number.isFinite(f.pitch) && f.rings[0].length >= 3,id);
    copper++;
  }
  for (const p of pieces) if (p.kind === PieceKind.Chimney || p.kind === PieceKind.Dormer) {
    if (p.kind === PieceKind.Chimney) chimneys++;
    else dormers++;
    if (list) console.log(PieceKind[p.kind],id,p.x,p.y + p.h,p.z);
  }
}
console.log(roofs._store.index.size,'roof records,', copper,'copper faces,',chimneys,'chimneys,', dormers,'dormers');
let crowns = 0, folds = 0;
for (const [name,x,z,turn,make] of CHURCHES) {
  const k = new Kit();
  const sites = [];
  k.inscribe = () => {};
  const draw = k.crown.bind(k);
  k.crown = fn => {
    const box = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
    const tri = k.tri;
    k.tri = function(t,a,b,c,...rest) {
      for (const v of [a,b,c]) {
        const q = new Vector3(...v).applyMatrix4(this.m).toArray();
        for (let i=0;i<3;i++) {
          box[i] = Math.min(box[i], q[i]);
          box[i+3] = Math.max(box[i+3], q[i]);
        }
      }
      tri.call(this,t,a,b,c,...rest);
    };
    draw(fn);
    k.tri = tri;
    assert.ok(box.every(Number.isFinite), name);
    sites.push(box);
  };
  make(k);
  const meshes = k.meshes(mats);
  const levels = [0,0];
  for (const m of meshes) {
    if (m.material === sheet) {
      const strips = standingFolds(m, 1.6);
      if (strips) {
        const p = strips.geometry.attributes.position;
        assert.ok(p.array.every(Number.isFinite) && p.count % 12 === 0, name);
        folds += p.count / 12;
      }
    }
    if (!m.userData.lod) continue;
    const p = m.geometry.attributes.position;
    assert.ok(p.array.every(Number.isFinite), name);
    levels[Number(!!m.userData.lod.upTo)] += p.count / 3;
  }
  if (!sites.length) continue;
  crowns += sites.length;
  assert.ok(levels[1] > levels[0] && levels[0] > 0, name);
  console.log(name, sites.length, 'crowns, triangles far/near', levels.join('/'));
  if (list) for (const box of sites) console.log('site', JSON.stringify([name,x,z,turn,...box.map(q => +q.toFixed(3))]));
  if (name === 'peterskirche') {
    const bird = sites.find(b => b[2] < -25);
    assert.ok(bird && bird[1] < 28.4 && bird[4] > 30 && bird[3] - bird[0] > 1 && bird[5] - bird[2] > 0.5);
  }
}
console.log(crowns, 'crown placements,', folds, 'clipped standing fold segments');
assert.ok(crowns >= 30 && folds > 0);

// Importing the roof decoder also opens the render scheduler’s MessageChannel.
process.stdout.write('', () => process.exit(0));
