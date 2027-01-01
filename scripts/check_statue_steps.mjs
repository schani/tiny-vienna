/**
 * node scripts/check_statue_steps.mjs [--far] [id ...]
 * Look for plinths extending beyond a tread in the packed close or map meshes.
 * Cross the low horizontal courses in both plan directions at 25 mm intervals.
 * Compare the outer edge below each course with the overlying mass at two
 * heights. The second sample rejects thin mouldings. A 50 mm lateral search
 * tolerates corner chamfers. This screens exposed edges, not internal voids.
 * Fail for a straight projecting wall at least half a metre long. Report
 * shorter or irregular runs and rises below 10 cm for review (e.g. a projecting foot or a rock).
 * For a stair the riser also has to reach down to the preceding course.
 * A gap between stacked quarry stones can otherwise read as a whole step.
 */
import { readFileSync } from 'node:fs';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { statueBytes } from '../src/geometry/statueBytes.ts';

const read = file => readFileSync(new URL('../public/data/' + file, import.meta.url));
const works = JSON.parse(read('statues.json'));
const ids = new Set(process.argv.slice(2)), far = ids.delete('--far') && read('statues.bin');
const pitch = 0.025;
// The map packer merges corners in 90 mm cells, which can erase a thin
// nosing. Sample inside the main riser below it on that mesh.
const inset = far ? 0.08 : 0.04;
const issues = [], bases = new Set();
let scanned = 0, courses = 0, stepped = 0;
await MeshoptDecoder.ready;

function audit({ id, lods, scale = 1 }) {
  const l = lods[far ? 1 : 0];
  if (!l.i) return;
  scanned++;
  const bin = statueBytes(far ? far.subarray(l.off) : read('statues/' + id + '.bin'), l);
  const pos = new Int16Array(bin, 0, l.n * 4);
  const idx = new (l.wide ? Uint32Array : Uint16Array)(bin, l.n * 16, l.i);
  const x = new Float32Array(l.n), y = new Float32Array(l.n), z = new Float32Array(l.n);
  for (let i = 0; i < l.n; i++) {
    x[i] = (pos[i * 4] * l.s + l.c[0]) * scale;
    y[i] = (pos[i * 4 + 1] * l.s + l.c[1] - l.lo[1]) * scale;
    z[i] = (pos[i * 4 + 2] * l.s + l.c[2]) * scale;
  }
  const flat = new Float64Array(126), low = [];
  for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i], b = idx[i + 1], c = idx[i + 2];
    const lo = Math.min(y[a], y[b], y[c]), hi = Math.max(y[a], y[b], y[c]);
    if (lo > 1.4 || hi < 0.02) continue;
    if (hi - lo > 0.004) low.push(i);
    else {
      const area = (z[b] - z[a]) * (x[c] - x[a]) - (x[b] - x[a]) * (z[c] - z[a]);
      if (area > 0 && hi < 1.25) flat[Math.round(hi * 100)] += area / 2;
    }
  }
  // Record both outside edges of every slice through the mesh. Two points
  // of a cut triangle lie on edges incident to the vertex alone on its side.
  function outline(h, u, v, start, n) {
    const edge = [new Float32Array(n).fill(-Infinity), new Float32Array(n).fill(-Infinity)];
    for (const i of low) {
      let a = idx[i], b = idx[i + 1], c = idx[i + 2];
      const A = y[a] < h, B = y[b] < h, C = y[c] < h;
      if (A === B && B === C) continue;
      if (A === B) [a, c] = [c, a];
      else if (A === C) [a, b] = [b, a];
      const k = (h - y[a]) / (y[b] - y[a]), t = (h - y[a]) / (y[c] - y[a]);
      const u0 = (u[a] + k * (u[b] - u[a]) - start) / pitch, u1 = (u[a] + t * (u[c] - u[a]) - start) / pitch;
      const v0 = v[a] + k * (v[b] - v[a]), v1 = v[a] + t * (v[c] - v[a]);
      if (u0 === u1) continue;
      for (let j = Math.ceil(Math.min(u0, u1)); j <= Math.max(u0, u1); j++) {
        const q = v0 + (j - u0) * (v1 - v0) / (u1 - u0);
        edge[0][j] = Math.max(edge[0][j], q);
        edge[1][j] = Math.max(edge[1][j], -q);
      }
    }
    return edge;
  }
  for (let cm = 8; cm < flat.length; cm++) {
    if (flat[cm] < 0.25) continue;
    courses++;
    const h = cm / 100;
    // Only diagnose a stair if there is an earlier tread one riser below.
    let previous = 0;
    for (let k = cm - 8; k >= Math.max(6, cm - 30); k--) {
      if (flat[k] >= 0.25) { previous = k; break; }
    }
    if (!previous) continue;
    stepped++;
    bases.add(id);
    for (const axis of [0, 2]) {
      const u = axis ? z : x, v = axis ? x : z;
      const start = l.lo[axis] * scale - pitch, n = Math.ceil((l.hi[axis] * scale - start) / pitch) + 2;
      const [lower, riser, below, foot, mass] = [previous / 100 - inset, previous / 100 + 0.01, h - inset, h + 0.035, h + 0.13]
        .map(level => outline(level, u, v, start, n));
      for (const side of [0, 1]) {
        let run = 0, vertical = 0, peak = 0, at = 0, min = Infinity, max = -Infinity;
        for (let j = 2; j < n - 1; j++) {
          const outer = Math.max(...below[side].subarray(j - 2, j + 3));
          const face = Math.min(foot[side][j], mass[side][j]);
          const depth = face - outer;
          if (Number.isFinite(depth) && depth > 0.045 && lower[side][j] > outer + 0.08) {
            run++;
            if (Math.abs(riser[side][j] - below[side][j]) < 0.05) vertical++;
            min = Math.min(min, face);
            max = Math.max(max, face);
            if (depth > peak) { peak = depth; at = start + j * pitch; }
          } else {
            const span = run * pitch;
            if (span >= 0.2) {
              const wall = cm - previous >= 10 && span >= 0.5 && vertical >= run * 0.9 && max - min < 0.02;
              issues.push({ id, h, side: (side ? '-' : '+') + (axis ? 'x' : 'z'), at, peak, span, wall });
            }
            min = Infinity;
            max = -Infinity;
            run = vertical = peak = 0;
          }
        }
      }
    }
  }
}

for (const work of works) if (!ids.size || ids.has(work.id)) audit(work);
console.log('work\tlevel_m\tside\talong_m\tprojection_m\twidth_m\tkind');
for (const r of issues.sort((a, b) => b.peak - a.peak)) {
  console.log([r.id, r.h, r.side, r.at.toFixed(3), r.peak.toFixed(3), r.span.toFixed(3), r.wall ? 'wall' : 'review'].join('\t'));
}
console.error(scanned, 'meshes,', courses, 'low courses,', stepped, 'with a preceding course across', bases.size, 'works,', issues.length, 'exposed runs');
if (!scanned || issues.some(r => r.wall)) process.exitCode = 1;
