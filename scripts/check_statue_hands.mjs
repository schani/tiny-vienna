/**
 * node scripts/check_statue_hands.mjs [work ...] > hands.jsonl
 * Locate each hand made by the figure kit on the actual fine mesh. Flag gaps at
 * wrists and along the axes of rods/reins for inspection. A short hilt, a fist
 * holding a cloth or a shaft buried inside the coat can also trigger a flag.
 * A cut-down bust can have hands in the original pose. Scans, pressed reliefs
 * and ornaments without a pose need a separate visual review. Distances are
 * metres in model space from the wrist, palm and two points either side of
 * a grip to the closest surface in the search radius (null if none).
 */
import { readFileSync, readdirSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { Triangle, Vector3 } from 'three';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { statueBytes } from '../src/geometry/statueBytes.ts';
import { Sculpt } from '../sculpture/lib/sculpt.ts';

await MeshoptDecoder.ready;
const root = new URL('../', import.meta.url);
const folder = new URL('sculpture/works/', root);
const want = new Set(process.argv.slice(2));
const records = new Map(JSON.parse(readFileSync(new URL('public/data/statues.json', root))).map(r => [r.id, r]));
for (const id of want) if (!records.has(id)) throw Error('Unknown work: ' + id);
const poses = [];
// Observe both authored and deferred grips in their own coordinate systems,
// without changing the sculptor or invalidating every cached bake.
registerHooks({
  load(url, context, next) {
    const file = next(url, context);
    if (!url.endsWith('/sculpture/lib/figure.ts')) return file;
    const source = file.source.toString();
    const hook = 'function sculptHand(';
    if (!source.includes(hook)) throw Error('Update the hand observer to match figure.ts');
    return { ...file, source: source.replace(hook, `
      function sculptHand(s, A, dir, sg, m, k, o) {
        const centre = makeHand(s, A, dir, sg, m, k, o);
        s.observeHand?.(A, centre, sg, k, o);
        return centre;
      }
      function makeHand(`) };
  },
});

class Inspection extends Sculpt {
  // Replay the skeleton and shaft paths only. Skip masonry, distance fields
  // and cloth collision fitting. Contact tests use the delivered mesh below.
  tri() {}
  push() {}
  probe() { return 0.02; }

  observeHand(wrist, centre, side, scale, { hold, rr, closed }) {
    const at = new Vector3(...this.P(centre));
    const axis = hold && new Vector3(...this.P(hold)).sub(new Vector3(...this.P([0, 0, 0]))).normalize();
    poses.push({ at, axis, wrist: new Vector3(...this.P(wrist)), side: side > 0 ? 'L' : 'R', scale: this.scale * scale,
      grip: hold ? rr * this.scale : null, closed });
  }
}

function inspect(id, lod) {
  const data = statueBytes(readFileSync(new URL('public/data/statues/' + id + '.bin', root)), lod);
  const p = new Int16Array(data, 0, lod.n * 4);
  const idx = new (lod.wide ? Uint32Array : Uint16Array)(data, lod.n * 16);
  const over = new Vector3(...lod.c), t = new Triangle(), hit = new Vector3();
  const pos = (v, i) => v.fromArray(p, 4 * i).multiplyScalar(lod.s).add(over);
  for (const hand of poses) {
    const { at, axis, scale, wrist, grip } = hand;
    const samples = [wrist, at];
    if (axis) for (const d of [-0.075, 0.075]) samples.push(at.clone().addScaledVector(axis, d * scale));
    const dist = samples.map(() => Infinity);
    for (let i = 0; i < idx.length; i += 3) {
      pos(t.a, idx[i]); pos(t.b, idx[i + 1]); pos(t.c, idx[i + 2]);
      if (Math.min(t.a.distanceToSquared(at), t.b.distanceToSquared(at), t.c.distanceToSquared(at)) > 0.16 * scale * scale) continue;
      for (let j = 0; j < samples.length; j++) {
        t.closestPointToPoint(samples[j], hit);
        const gap = hit.distanceTo(samples[j]);
        // Quantisation collapses some triangles. Ignore their undefined projections.
        if (gap < dist[j]) dist[j] = gap;
      }
    }
    const flags = [];
    if (!Number.isFinite(dist[0]) && !Number.isFinite(dist[1])) flags.push('outside mesh');
    else if (dist[0] > 0.05 * scale) flags.push('wrist');
    if (dist[1] > 0.055 * scale && flags[0] !== 'outside mesh') flags.push('palm');
    if (axis && Math.min(dist[2], dist[3]) > grip + 0.012 * scale) flags.push('shaft');
    console.log(JSON.stringify({ id, ...hand, dist, flags }));
  }
}

for (const file of readdirSync(folder).filter(f => f.endsWith('.ts')).sort()) {
  const { default: works } = await import(new URL(file, folder));
  for (const work of works) {
    if ((want.size && !want.has(work.id)) || !records.has(work.id)) continue;
    poses.length = 0;
    const s = new Inspection();
    if (process.env.VERBOSE) console.error(work.id);
    work.build(s);
    for (const fn of s.pending.splice(0)) fn();
    if (poses.length) inspect(work.id, records.get(work.id).lods[0]);
    else console.log(JSON.stringify({ id: work.id, flags: ['no pose'] }));
    records.delete(work.id);
  }
}
for (const id of records.keys()) {
  if (!want.size || want.has(id)) console.log(JSON.stringify({ id, flags: ['no recipe'] }));
}
