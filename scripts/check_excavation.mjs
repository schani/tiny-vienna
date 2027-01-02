// Test what the walker can see, including the fallback plaza and ribbons which
// are not present in the source polygons checked by check_openings.py.
import { build, stop } from 'esbuild';
import { readFile, unlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { groundFiles } from './relief.mjs';
import { Raycaster, Vector3 } from 'three';

const root = process.cwd(), out = join(tmpdir(), 'excavation-' + process.pid + '.mjs');
await build({
  stdin: { resolveDir: join(root, 'src'), contents: `
    export { buildGround } from './geometry/ground';
    export { buildExcavation, buildStreets, unflat } from './geometry/streets';
    export { buildStairwells, setStreetscapeData, setStreetscapeSurfaces } from './geometry/streetscape';
    export { approach } from './geometry/stairwell';
    export { SQUARE } from "./geometry/houseWorks";
    export { Group, MeshStandardMaterial, Matrix4 } from 'three';` },
  bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error', plugins: [await groundFiles(root)],
});
await stop();
// Canvas drawing cannot affect these intersections.
const ctx = new Proxy({ createImageData: (w,h) => ({data: new Uint8ClampedArray(w*h*4)}), getImageData: (x,y,w,h) => ({data:new Uint8ClampedArray(w*h*4)}), measureText: text => ({width: text.length * 50, actualBoundingBoxLeft: 0, actualBoundingBoxRight: text.length * 50, actualBoundingBoxAscent: 70, actualBoundingBoxDescent: 20}) }, { get: (o,k) => o[k] ?? (() => ctx) });
globalThis.window = { innerWidth: 960, innerHeight: 540 };
globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
const M = await import(out);
await unlink(out);
const [data, ss, rd] = await Promise.all(['innere-stadt', 'streetscape', 'roads-detail'].map(async n => JSON.parse(await readFile('public/data/'+n+'.json'))));
M.setStreetscapeSurfaces(rd, data.parks);
if (process.argv[2] === '--details') {
  // Export projected triangles from real street tiles. Include vertical faces,
  // whose projections have zero area, and every instance of the litter kits.
  M.setStreetscapeData(ss);
  const cuts = JSON.parse(await readFile('src/geometry/streetCuts.json'));
  const tiles = new Set(), side = M.SQUARE;
  for (const [ring] of cuts) {
    const xs = ring.filter((_,i) => i%2 === 0), zs = ring.filter((_,i) => i%2 === 1);
    for (let x = Math.floor((Math.min(...xs)-12)/side)*side; x <= Math.max(...xs)+12; x += side)
      for (let z = Math.floor((Math.min(...zs)-12)/side)*side; z <= Math.max(...zs)+12; z += side)
        tiles.add([x,z].join(','));
  }
  const matrix = new M.Matrix4(), v = new Vector3();
  const names = [];
  for (const key of tiles) {
    const [x,z] = key.split(',').map(Number);
    const tile = await M.buildStreets(rd, data, [x,z,x+side,z+side]);
    for (const child of tile.children) {
      if (child.name.startsWith('surface-') || ['michaelerplatz-excavation','ramps'].includes(child.name)) continue;
      child.traverse(o => {
        if (!o.isMesh || !(o.parent.name === 'grime' || o.parent === tile)) return;
        const p = o.geometry.attributes.position, idx = o.geometry.index;
        const n = idx?.count ?? p.count;
        const label = o.name || 'hump';
        if (!names.includes(label)) names.push(label);
        const chunk = new Float32Array(n/3*7);
        for (let j = 0; j < (o.isInstancedMesh ? o.count : 1); j++) {
          if (o.isInstancedMesh) o.getMatrixAt(j,matrix);
          let k = 0;
          for (let i = 0; i < n; i++) {
            if (i%3 === 0) chunk[k++] = names.indexOf(label);
            v.fromBufferAttribute(p,idx ? idx.getX(i) : i);
            if (o.isInstancedMesh) v.applyMatrix4(matrix);
            chunk[k++] = v.x;
            chunk[k++] = v.z;
          }
          process.stdout.write(Buffer.from(chunk.buffer.slice(0)));
        }
      });
    }
  }
  await writeFile(process.argv[3],JSON.stringify(names));
  process.stdout.write('', () => process.exit(0));
}
const base = await M.buildGround(data, rd);
const pit = M.buildExcavation(M.unflat(rd.features.michaelerExcavation), () => 0.32, rd.features);
const stairs = new M.Group();
M.buildStairwells(stairs, ss, new M.MeshStandardMaterial());
const objects = [base, pit, stairs];
for (const o of objects) o.updateMatrixWorld(true);
let bad = 0, rays = 0;
const ray = new Raycaster();
function check(name, eye, at, expected) {
  const target = new Vector3(...at);
  for (const from of [new Vector3(at[0], 2, at[2]), new Vector3(...eye)]) {
    const dir = target.clone().sub(from);
    ray.set(from, dir.normalize());
    const hit = ray.intersectObjects(objects, true)[0];
    // Aim the second ray at the tread the first found. The survey height
    // at each entrance differs and the flight is a staircase, not a ramp.
    if (hit && from.x === at[0] && from.z === at[2] && hit.object.parent === stairs) target.y = hit.point.y;
    rays++;
    if (!hit || hit.point.y > expected || hit.point.y < at[1] - 0.35) {
      console.error(name, 'from', from.toArray(), 'toward', at, 'hit', hit?.point.toArray(), hit?.object.parent.name);
      bad++;
    }
  }
}
for (const s of ss.stairwells) {
  const { at, len, depth, count, lanes } = M.approach(s, ss.pavilions);
  // Sight the middle of a tread in each lane, clear of newels and moving belts.
  const step = Math.floor(count * .8), drop = depth * (step + 1) / count;
  for (const { mid } of lanes) {
    const [x,z] = at(-.85,mid), [tx,tz] = at(len * (step + .5) / count,mid);
    check(s.name, [x,1.98,z], [tx,.28-drop,tz], .65-drop);
  }
}
for (const [x,z,tx,tz] of [[-254,-226.55,-252,-221],[-253.26,-205.4,-247.4,-209.4],[-244,-213.6,-249,-211],[-241.5,-197.05,-242.85,-204.2]]) {
  check('Michaelerplatz',[x,2,z],[tx,-2.3,tz],-1.9);
}
console.log(rays,'rays,',bad,'missed floors');
process.exit(bad ? 1 : 0); // the street builder keeps a MessageChannel open
