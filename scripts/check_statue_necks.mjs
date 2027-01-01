/**
 * node scripts/check_statue_necks.mjs [work ...] > necks.jsonl
 *
 * Replay the workshop poses and test the actual fine mesh at the chest,
 * collar, three levels along the neck and the centre of the head. A small
 * hit count suggests a gap or an off-centre head. Review the marked poses
 * visually, especially cut-down reliefs, figures carrying loads and heads
 * behind high collars. A shell with a hole elsewhere can pass this test.
 * Use check_statue_shells.mjs as well, including for entries without a pose.
 */
import { registerHooks } from 'node:module';
import { readFileSync, readdirSync } from 'node:fs';
import { Ray, Vector3 } from 'three';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { Sculpt } from '../sculpture/lib/sculpt.ts';
import { statueBytes } from '../src/geometry/statueBytes.ts';

const read = file => readFileSync(new URL('../public/data/' + file, import.meta.url));
const works = new Map(JSON.parse(read('statues.json')).map(r => [r.id, r]));
const only = new Set(process.argv.slice(2));
for (const id of only) if (!works.has(id)) throw new Error('Unknown work ' + id);
await MeshoptDecoder.ready;

// Record while the figure's local frame is still active. Some recipes also
// build a separate, temporary Sculpt to measure the pose before placing it.
registerHooks({
  load(url, context, next) {
    const file = next(url, context);
    if (!url.endsWith('/sculpture/lib/figure.ts')) return file;
    const key = 'return { head, neck, chest, pelvis,';
    const source = file.source.toString();
    if (!source.includes(key)) throw new Error('Update the head observer for human()');
    return { ...file, source: source.replace(key, 's.record?.(head, neck, chest, look, hUp, hh, child); ' + key) };
  },
});

class Inspection extends Sculpt {
  heads = [];
  tri() {}
  push() {}
  probe() { return 0.02; }
  record(a, b, c, d, e, h, child) {
    const point = p => new Vector3(...this.P(p)), origin = point([0, 0, 0]);
    this.heads.push({
      head: point(a), neck: point(b), chest: point(c),
      look: point(d).sub(origin).normalize(), up: point(e).sub(origin).normalize(),
      scale: this.scale, h, child,
    });
  }
}

function inspect({ head, neck, chest, look, scale, h }, positions, indices) {
  const axis = head.clone().sub(neck).normalize();
  const right = axis.clone().cross(look).normalize();
  const origins = [neck.clone().lerp(chest, 0.22), neck, ...[0.23, 0.47, 0.7, 1].map(t => neck.clone().lerp(head, t))];
  const planes = origins.map(origin => Array.from({ length: 16 }, (_, i) => ({
    ray: new Ray(origin, right.clone().applyAxisAngle(axis, i * Math.PI / 8)), hit: false,
  })));
  const limit = (scale * 0.151 * h) ** 2, point = new Vector3();
  const radius = scale * 0.33 * Math.max(h, 1);
  for (let i = 0; i < indices.length; i += 3) {
    const a = positions[indices[i]], b = positions[indices[i + 1]], c = positions[indices[i + 2]];
    if (Math.min(a.distanceToSquared(neck), b.distanceToSquared(neck), c.distanceToSquared(neck)) > radius * radius) continue;
    for (const plane of planes) for (const test of plane) {
      if (!test.hit && test.ray.intersectTriangle(a, b, c, false, point)) test.hit = point.distanceToSquared(test.ray.origin) < limit;
    }
  }
  const ring = planes.map(plane => plane.filter(t => t.hit).length);
  const offset = axis.angleTo(neck.clone().sub(chest)) * 180 / Math.PI;
  return { ring, offset: +offset.toFixed(1), review: Math.min(...ring.slice(1, 4)) <= 6 || offset > 50 };
}

const files = readdirSync(new URL('../sculpture/works/', import.meta.url)).filter(f => f.endsWith('.ts')).sort();
for (const file of files) {
  const { default: recipes } = await import('../sculpture/works/' + file);
  for (const { id, build } of recipes) {
    const record = works.get(id);
    if (!record || (only.size && !only.has(id))) continue;
    const s = new Inspection();
    build(s);
    for (const fn of s.pending.splice(0)) fn();
    if (!s.heads.length) {
      console.log(JSON.stringify({ id, n: 0 }));
      continue;
    }
    const lod = record.lods[0], bin = statueBytes(read('statues/' + id + '.bin'), lod);
    const p = new Int16Array(bin, 0, lod.n * 4);
    const indices = new (lod.wide ? Uint32Array : Uint16Array)(bin, lod.n * 16, lod.i);
    const positions = Array.from({ length: lod.n }, (_, i) => new Vector3(...lod.c.map((v, k) => v + lod.s * p[4 * i + k])));
    for (const [index, pose] of s.heads.entries()) {
      console.log(JSON.stringify({ id, index, ...pose, ...inspect(pose, positions, indices) }));
    }
  }
}
