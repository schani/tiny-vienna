/** node scripts/check_plinths.mjs [statue-id ...]
 * Count intact rectangular risers independently of the cap reconstruction.
 * Flat horizontal edges at the same elevation must form a closed rectangle.
 * Test the actual indices after dressing, including meshes with missing caps. */
import { readdirSync, readFileSync as read } from 'node:fs';
import { build } from 'esbuild';

const { outputFiles } = await build({
  stdin: { contents: "export {MeshoptDecoder} from 'meshoptimizer/decoder'; export * from './src/geometry/plinth'; export * from './src/geometry/statueBytes';", resolveDir: process.cwd() },
  write: false, bundle: true, platform: 'node', format: 'esm',
});
const { dressPlinths, statueBytes, MeshoptDecoder } = await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64'));
await MeshoptDecoder.ready;

function boxes(l, pos, rgb, ix) {
  const runs = new Map();
  const key = i => pos[i] + ',' + pos[i + 1] + ',' + pos[i + 2];
  for (let j = 0; j < ix.length; j += 3) {
    let a = ix[j] * 4, b = ix[j + 1] * 4, c = ix[j + 2] * 4;
    if (rgb[a] === 71 && rgb[a + 1] === 71 && rgb[a + 2] === 63) continue; // bronzeDark
    if (a >= rgb.length || rgb[a] < rgb[a + 1] || rgb[a + 2] > rgb[a] + 6) continue;
    if (pos[a + 1] !== pos[b + 1]) {
      if (pos[b + 1] === pos[c + 1]) [a, b, c] = [b, c, a];
      else if (pos[c + 1] === pos[a + 1]) [a, b, c] = [c, a, b];
      else continue;
    }
    const h = (pos[a + 1] - pos[c + 1]) * l.s;
    const y = pos[a + 1] * l.s + l.c[1];
    if (h < 0.035 || y > 6) continue;
    const x = (pos[a] - pos[b]) * l.s, z = (pos[a + 2] - pos[b + 2]) * l.s;
    const length = Math.hypot(x, z);
    if (length < 0.13) continue;
    const from = key(b) + '/' + pos[c + 1], to = key(a) + '/' + pos[c + 1];
    runs.set(from, { from, to, x, z, length, y, h });
  }
  const found = [];
  for (const a of runs.values()) {
    const b = runs.get(a.to), c = b && runs.get(b.to), d = c && runs.get(c.to);
    if (!d || d.to !== a.from || [b,c,d].some(e => e.from <= a.from)) continue;
    if (Math.hypot(a.length, b.length) < 0.56 || Math.abs(a.x*b.x + a.z*b.z) > 0.01*a.length*b.length) continue;
    if (Math.abs(a.length-c.length) + Math.abs(b.length-d.length) > 0.004) continue;
    found.push([a.y, a.length, b.length, a.h].map(v => v.toFixed(3)).join(' '));
  }
  return found;
}

let before = 0, misses = 0, models = 0, count = 0, extra = 0, peak = 0;
const ids = process.argv.slice(2);
for (const {id,lods:[l]} of JSON.parse(read('public/data/statues.json'))) {
  if (ids.length && !ids.includes(id)) continue;
  const bin = statueBytes(read('public/data/statues/' + id + '.bin'), l);
  const p = new Int16Array(bin, 0, l.n*4), n = new Int8Array(bin, l.n*8, l.n*4);
  const rgb = new Uint8Array(bin, l.n*12, l.n*4);
  const ix = new (l.wide ? Uint32Array : Uint16Array)(bin, l.n*16, l.i);
  const mesh = dressPlinths(p, n, rgb, new Uint16Array(p.length).fill(32768), ix, l);
  // The dressed count includes the joints and wear generated at load time.
  if (id === 'pestsaeule') {
    const drawn = mesh.ix.length / 3;
    console.log(id, l.i / 3, 'packed triangles,', drawn, 'after dressing');
    if (drawn >= 360000) misses++;
  }
  // Inspect freshly emitted faces, including curved courses. A missing
  // arris or missing joint must fail even when all raw indices disappeared.
  if (mesh.pos !== p) {
    let bevel = false, joint = false;
    for (let i = p.length; i < mesh.pos.length; i += 4) {
      const ny = mesh.nor[i+1];
      bevel ||= ny > 30 && ny < 121 && mesh.lin[i] > 29000;
      joint ||= mesh.lin[i] < 14500;
    }
    if (!bevel || !joint) {
      console.log(id, 'incomplete stone profile', { bevel, joint });
      misses++;
    }
  }
  const raw = boxes(l,p,rgb,ix), left = boxes(l,mesh.pos,rgb,mesh.ix);
  before += raw.length;
  misses += left.length;
  for (const line of left) console.log(id, 'bare box, top y / width / depth / height (m)', line);
  const bytes = (mesh.pos.length-p.length)*5 + mesh.ix.byteLength-ix.byteLength;
  if (bytes > 500000) console.log(id, bytes, "bytes added");
  if (bytes) count++;
  extra += bytes;
  peak = Math.max(peak,bytes);
  if (ids.length) console.log(id, raw.length, 'before,', left.length, 'after,', bytes, 'additional bytes');
  models++;
}
// Monuments attached to hero buildings are emitted by the church kit.
for (const file of readdirSync('src/geometry/heroes').filter(f => f.endsWith('.ts'))) {
  const source = read('src/geometry/heroes/' + file, 'utf8');
  for (const section of source.matchAll(/function \w*(?:monument|denkmal)\w*\([^)]*\)[^{]*\{[\s\S]*?^\}/gim)) {
    for (const box of section[0].matchAll(/\.box\((?:STONE|PLINTH|MARBLE|GRANITE),([^;)]+)/g)) {
      const [, , y0] = box[1].split(',').map(Number);
      if (y0 >= 6) continue;
      console.log(file, 'monument box requires inspection', box[0]);
      misses++;
    }
  }
}
console.log({models, changed:count, before, misses, extra, peak});
if (!models || misses) process.exitCode = 1;
