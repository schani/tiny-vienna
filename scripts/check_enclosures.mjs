// Rasterise a depth cube from inside every enclosed street fixture.
// node scripts/check_enclosures.mjs [--before]
import { build, stop } from 'esbuild';
import { readFile, unlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { mockCanvas } from './walk_models.mjs';
import { groundFiles } from './relief.mjs';

const root = process.cwd(), outfile = join(tmpdir(), 'entrances-' + process.pid + '.mjs');
await build({ stdin: { resolveDir: join(root, 'src'), contents: `
  export { Group, MeshStandardMaterial } from 'three';
  export { taskFor, isDense, isPlain } from './render/shapes';
  export { shape } from './render/weld';
  export { buildTransit, buildKiosks, buildStairwells, buildPavilions, setStreetscapeData, setStreetscapeSurfaces } from './geometry/streetscape';
  export { approach } from './geometry/stairwell';
` }, bundle: true, format: 'esm', platform: 'node', outfile, logLevel: 'error', plugins: [await groundFiles(root)] });
await stop();
mockCanvas();
globalThis.fetch = async u => new Response(await readFile(join(root, 'public', u)));
const M = await import(outfile);
await unlink(outfile);
const json = async n => JSON.parse(await readFile('public/data/' + n + '.json'));
const ss = await json('streetscape'), city = await json('innere-stadt');
const rd = await json('roads-detail');
M.setStreetscapeData(ss,rd);
M.setStreetscapeSurfaces(rd, city.parks);
const before = process.argv.includes('--before'), glow = new M.MeshStandardMaterial();
const N = 48, pixels = 6 * N * N;
// Clip at the eye before perspective division. Store reciprocal metres
// so that screen-space interpolation is exact even on steep planes.
function draw(buffer, x, y, z) {
  const p = [x, y, z];
  for (let face = 0; face < 6; face++) {
    const axis = face % 3, sign = face < 3 ? 1 : -1;
    const d = p[axis], u = p[(axis + 1) % 3], v = p[(axis + 2) % 3];
    if (d.every(a => sign * a < .05)) continue;
    const points = [];
    for (let i = 0; i < 3; i++) {
      const j = (i + 1) % 3, a = sign * d[i], b = sign * d[j];
      if (a >= .05) points.push([u[i] / a, v[i] / a, 1 / a]);
      if ((a >= .05) !== (b >= .05)) {
        const t = (.05 - a) / (b - a);
        points.push([(u[i] + t * (u[j] - u[i])) * 20, (v[i] + t * (v[j] - v[i])) * 20, 20]);
      }
    }
    for (let k = 2; k < points.length; k++) {
      const [a, b, c] = [points[0], points[k-1], points[k]];
      const bx = b[0]-a[0], by = b[1]-a[1], cx = c[0]-a[0], cy = c[1]-a[1];
      const det = bx*cy-by*cx;
      if (Math.abs(det) < 1e-10) continue;
      const lo = i => Math.max(0, Math.floor((Math.min(a[i],b[i],c[i])+1)*N/2));
      const hi = i => Math.min(N, Math.ceil((Math.max(a[i],b[i],c[i])+1)*N/2));
      const left = lo(0), right = hi(0), top = hi(1);
      for (let j = lo(1); j < top; j++) for (let i = left; i < right; i++) {
        const dx = (2*i+1)/N-1-a[0], dy = (2*j+1)/N-1-a[1];
        const s = (dx*cy-dy*cx)/det, t = (dy*bx-dx*by)/det;
        if (s < 0 || t < 0 || s+t > 1) continue;
        const at = (face*N+j)*N+i;
        buffer[at] = Math.max(buffer[at], a[2]+s*(b[2]-a[2])+t*(c[2]-a[2]));
      }
    }
  }
}
function render(buffer, eye, {arrays, index, chunks}) {
  const pos = arrays[0];
  for (const {corner, from, count} of chunks) for (let i = from; i < from + count; i += 3) {
    const row = j => [0,1,2].map(k => pos[3*(corner+index[i+k])+j]-eye[j]);
    draw(buffer, row(0), row(1), row(2));
  }
}
const totals = {};
let failures = 0;
function check(kind, name, eye, buildRoom) {
  const group = new M.Group();
  buildRoom(group);
  if (!group.children.length) return;
  group.updateMatrixWorld();
  const near = new Float32Array(pixels), far = new Float32Array(pixels);
  let bytes = 0;
  for (const mesh of group.children) {
    if (!mesh.isMesh || mesh.isInstancedMesh) continue;
    // The district batches the small street fixtures together by material,
    // so even a single-pane booth must exercise the coarse path here.
    const dense = kind === 'hall' ? M.isDense(mesh) : M.isPlain(mesh);
    if (before) delete mesh.userData.enclosure;
    const task = M.taskFor(mesh, 0, .55, 'sole');
    if (!dense) task.coarse = null;
    const result = M.shape(task);
    render(near, eye, result.near);
    render(far, eye, result.coarse?.chunks.length ? result.coarse : result.near);
    if (result.coarse?.chunks.length) bytes += result.near.arrays.reduce((sum,a) => sum+a.byteLength, result.near.index.byteLength);
  }
  let holes = 0, shifted = 0, covered = 0;
  for (let i = 0; i < pixels; i++) if (near[i]) {
    covered++;
    if (!far[i]) holes++;
    else if (Math.abs(1/near[i]-1/far[i]) > .25) shifted++;
  }
  const row = totals[kind] ??= { rooms:0, covered:0, holes:0, shifted:0, maxBytes:0 };
  row.rooms++; row.covered+=covered; row.holes+=holes; row.shifted+=shifted; row.maxBytes=Math.max(row.maxBytes,bytes);
  console.log(kind, name, covered, holes, shifted, bytes);
  if (!covered || holes > covered*.002 || shifted > covered*.005 || (kind==='hall' && bytes>3000000)) failures++;
}
for (const s of ss.stairwells) {
  const p = M.approach(s,ss.pavilions), [x,z] = p.last.point((p.last.length+p.end)/2);
  check('hall', s.name, [x,(s.level??.2)-p.bottom+1.55,z], g => M.buildStairwells(g,{...ss,stairwells:[s]},glow));
}
for (const p of ss.pavilions) {
  const mean = k => p[2].reduce((n,v,i) => n+(i%2===k?v:0),0)*2/p[2].length;
  check('pavilion',p[0],[mean(0),1.65,mean(1)],g => M.buildPavilions(g,{...ss,pavilions:[p]},glow));
}
for (const s of ss.shelters) check('shelter',s[0],[s[0],1.65,s[1]],g=>M.buildTransit(g,{...ss,shelters:[s]},()=>true,glow));
for (const k of ss.kiosks) check('kiosk',k[4],[k[0],1.65,k[1]],g=>M.buildKiosks(g,{...ss,kiosks:[k]},glow));
console.log(JSON.stringify(totals), failures, 'failures');
process.exit(failures && !before ? 1 : 0);
