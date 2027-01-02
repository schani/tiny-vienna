// See statue_faces_2027-01-02.csv for the placement review. Copy 0 is the primary placement.
// Base is the lowest point relative to nearby paving. Eye is the estimated closest
// distance from walkable 0.5 m grid samples at 1.68 m to any vertex, including the base.
// Sight lines and connectivity were not checked. Passers counts distinct simulated
// paths within 6 m of the footprint. Rank by (1 + ln(1 + passers)) / (1.5 + eye).
// Grades are visual triage from overviews and selected close crops. Soft includes uncertain details.
// node scripts/audit_statue_faces.mjs <output folder> [--all [start count] | statue id ...]
// No arguments after the folder selects the cathedral. For new subjects, pick
// centres on the 290 x 335 overview and pass id:x,y as often as needed.
// Orthographic, 1.5 m equivalent at 900 CSS pixels high, 62 degree FOV, DPR 2.
// Neutral studio light and normalized albedo isolate detail in the shipped mesh.
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { BufferAttribute, BufferGeometry } from 'three';
import { statueBytes } from '../src/geometry/statueBytes.ts';
import { png } from './project_model.mjs';

const [out, ...args] = process.argv.slice(2);
if (!out) throw Error('Supply a folder for the PNG files');
mkdirSync(out, { recursive: true });
const centres = new Map();
const catalogue = JSON.parse(readFileSync('public/data/statues.json'));
const cathedral = `
dom-apostel-n1 156 85
dom-apostel-n2 148 91
dom-apostel-n3 158 88
dom-apostel-n4 153 90
dom-apostel-n5 155 84
dom-apostel-s1 130 91
dom-apostel-s2 152 96
dom-apostel-s3 140 94
dom-apostel-s4 139 92
dom-apostel-s5 137 88
dom-epitaph-nord 143 43
dom-epitaph-nord 144 151
dom-epitaph-nord 90 227
dom-epitaph-nord 199 223
dom-figur-sitzend 141 52
dom-figur-spruchband 149 43
dom-fries-mann 144 77
dom-fries-sirene 219 89
dom-kopf-baertig 145 165
dom-kopf-jung 148 163
dom-laurentius 151 46
dom-michael 147 47
dom-samson 187 55
dom-schmerzensmann 128 68
dom-stephanus 144 43
dom-tympanon 148 119
dom-tympanon 64 151
dom-tympanon 224 151
`.trim().split('\n').map(line => line.split(' '));
const selection = !args.length ? cathedral : args[0] === '--all'
  ? catalogue.slice(Number(args[1] ?? 0), Number(args[1] ?? 0) + Number(args[2] ?? catalogue.length)).map(r => [r.id]) : args.map(arg => arg.split(/[:,]/));
for (const [id, x, y] of selection) {
  if (!centres.has(id)) centres.set(id, []);
  if (x !== undefined) {
    if (!Number.isFinite(+x) || !Number.isFinite(+y)) throw Error('Expected id:x,y');
    centres.get(id).push([+x, +y]);
  }
}
await MeshoptDecoder.ready;
for (const [id, points] of centres) {
  const statue = catalogue.find(r => r.id === id);
  const lod = statue?.lods[0];
  if (!lod) throw Error('Unknown statue ' + id);
  const data = statueBytes(readFileSync('public/data/statues/' + id + '.bin'), lod);
  const positions = new Int16Array(data, 0, lod.n * 4);
  const paint = new Uint8Array(data, lod.n * 12, lod.n * 4);
  const indices = new (lod.wide ? Uint32Array : Uint16Array)(data, lod.n * 16, lod.i);
  const p = Float32Array.from({ length: lod.n * 3 }, (_, i) => positions[4 * Math.floor(i / 3) + i % 3] * lod.s * (statue.scale ?? 1));
  const model = new BufferGeometry();
  model.setAttribute('position', new BufferAttribute(p, 3));
  model.setIndex(new BufferAttribute(indices, 1));
  model.center();
  model.computeVertexNormals();
  const normals = model.attributes.normal.array;
  const { min, max } = model.boundingBox;
  const scale = Math.min(269 / (max.x - min.x), 300 / (max.y - min.y));
  let sum = 0;
  for (let i = 0; i < paint.length; i += 4) sum += paint[i] + paint[i+1] + paint[i+2];
  const mean = Math.max(1, sum / (3 * lod.n));
  const color = Float32Array.from(p, (_, i) => {
    const j = i - i % 3;
    const light = Math.max(0, -.32 * normals[j] + .82 * normals[j+1] + .48 * normals[j+2]);
    return 154 * Math.sqrt(Math.min(2, paint[j / 3 * 4 + i % 3] / mean) * (.43 + .99 * light));
  });
  function render(suffix, w, h, res, x, y) {
    const rgb = Buffer.alloc(w * h * 3, 52);
    const depth = new Float32Array(w * h).fill(-Infinity);
    const xy = Float32Array.from(p, (v,i) => i % 3 === 0 ? (v-x)*res+w/2 : i % 3 === 1 ? (-v-y)*res+h/2 : v);
    for (let t = 0; t < indices.length; t += 3) {
      const a = 3*indices[t], b = 3*indices[t+1], c = 3*indices[t+2];
      const ax = xy[a], ay = xy[a+1], bx = xy[b], by = xy[b+1], cx = xy[c], cy = xy[c+1];
      const area = (bx-ax)*(cy-ay) - (by-ay)*(cx-ax);
      if (!area) continue;
      const right = Math.min(w-1, Math.max(ax,bx,cx)), bottom = Math.min(h-1, Math.max(ay,by,cy));
      for (let j = Math.max(0, Math.ceil(Math.min(ay,by,cy))); j <= bottom; j++) {
        for (let i = Math.max(0, Math.ceil(Math.min(ax,bx,cx))); i <= right; i++) {
          const u = ((bx-i)*(cy-j)-(by-j)*(cx-i))/area, v = ((cx-i)*(ay-j)-(cy-j)*(ax-i))/area, r = 1-u-v;
          if (Math.min(u,v,r) < 0) continue;
          const z = u*p[a+2]+v*p[b+2]+r*p[c+2], k = j*w+i;
          if (z <= depth[k]) continue;
          depth[k] = z;
          for (let ch = 0; ch < 3; ch++) rgb[3*k+ch] = Math.min(255, u*color[a+ch]+v*color[b+ch]+r*color[c+ch]);
        }
      }
    }
    writeFileSync(join(out, id + suffix + '.png'), png(w,h,rgb));
  }
  render('-overview',290,335,scale,0,0);
  points.forEach(([x,y],i) => render('-face-'+i,440,460,900/(1.5*Math.tan(31*Math.PI/180)),(x-145)/scale,(y-167.5)/scale));
}
