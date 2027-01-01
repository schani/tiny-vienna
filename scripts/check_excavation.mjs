// Test what the walker can see, including the fallback plaza and ribbons which
// are not present in the source polygons checked by check_openings.py.
import { build } from 'esbuild';
import { readFile, unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { groundFiles } from './relief.mjs';
import { Raycaster, Vector3 } from 'three';

const root = process.cwd(), out = join(tmpdir(), 'excavation-' + process.pid + '.mjs');
await build({
  stdin: { resolveDir: join(root, 'src'), contents: `
    export { buildGround } from './geometry/ground';
    export { buildExcavation, unflat } from './geometry/streets';
    export { buildStairwells, setStreetscapeSurfaces } from './geometry/streetscape';
    export { stairwell } from './geometry/stairwell';
    export { Group, MeshStandardMaterial } from 'three';` },
  bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error', plugins: [await groundFiles(root)],
});
// Canvas drawing cannot affect these intersections.
const ctx = new Proxy({ createImageData: (w,h) => ({data: new Uint8ClampedArray(w*h*4)}), measureText: () => ({width: 6}) }, { get: (o,k) => o[k] ?? (() => ctx) });
globalThis.window = { innerWidth: 960, innerHeight: 540 };
globalThis.document = { createElement: () => ({ getContext: () => ctx }) };
const M = await import(out);
await unlink(out);
const [data, ss, rd] = await Promise.all(['innere-stadt', 'streetscape', 'roads-detail'].map(async n => JSON.parse(await readFile('public/data/'+n+'.json'))));
M.setStreetscapeSurfaces(rd, data.parks);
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
  const { at, len, w } = M.stairwell(s, ss.pavilions);
  const [x,z] = at(-0.85,w/2-0.55), [tx,tz] = at(len * 0.8,w/2-0.55);
  const drop = Math.min(3.1, len*0.52) * 0.8;
  check(s.name, [x,1.98,z], [tx,0.28-drop,tz], 0.65-drop);
}
for (const [x,z,tx,tz] of [[-254,-226.55,-252,-221],[-253.26,-205.4,-247.4,-209.4],[-244,-213.6,-249,-211],[-241.5,-197.05,-242.85,-204.2]]) {
  check('Michaelerplatz',[x,2,z],[tx,-2.3,tz],-1.9);
}
console.log(rays,'rays,',bad,'missed floors');
process.exit(bad ? 1 : 0); // the street builder keeps a MessageChannel open
