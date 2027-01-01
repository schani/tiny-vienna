/**
 * node scripts/check_statue_hands.mjs [--gaps] [work ...] > hands.jsonl
 * node scripts/check_statue_hands.mjs --scans > scans.jsonl
 * Locate each hand made by the figure kit on the actual fine mesh. Flag gaps at
 * wrists and along the axes of rods/reins for inspection. A short hilt, a fist
 * holding a cloth or a shaft buried inside the coat can also trigger a flag.
 * A cut-down bust can have hands in the original pose. Scans, pressed reliefs
 * and ornaments without a pose need a separate visual review. Distances are
 * metres in model space from the wrist, palm and two points either side of
 * a grip to the closest surface in the search radius (null if none).
 * Add --gaps for a ring of radial tests through each cuff and a mesh boundary
 * check on every catalogue work. Use --scans for the separate TWG files.
 * Open edges under reliefs and on lettering can be intentional.
 * The rays detect cavities between shells, but cannot distinguish
 * whether a particular camera can see through them.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { triangles } from './shape.ts';
import { registerHooks } from 'node:module';
import { Ray, Triangle, Vector3 } from 'three';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { statueBytes } from '../src/geometry/statueBytes.ts';
import { Sculpt } from '../sculpture/lib/sculpt.ts';

await MeshoptDecoder.ready;
const root = new URL('../', import.meta.url);
const folder = new URL('sculpture/works/', root);
const want = new Set(process.argv.slice(2));
const gaps = want.delete('--gaps');
if (want.delete('--scans')) {
  if (want.size) throw Error('Use --scans by itself to inspect the clustered scan files');
  const scans = new URL('public/data/scans/', root);
  for (const file of readdirSync(scans).filter(f => f.endsWith('.twg')).sort()) {
    const { pos, index } = await triangles(fileURLToPath(new URL(file, scans)), 0);
    const lod = { n: pos.length / 3, c: [0, 0, 0], s: 1 };
    console.log(JSON.stringify({ file, triangles: index.length / 3, ...boundary(pos, index, lod, 3) }));
  }
} else await checkCatalogue();

async function checkCatalogue() {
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
          s.observeHand?.(A, centre, sg, k, o, dir);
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

    observeHand(wrist, centre, side, scale, { hold, rr, closed }, dir) {
      const at = new Vector3(...this.P(centre));
      const axis = hold && new Vector3(...this.P(hold)).sub(new Vector3(...this.P([0, 0, 0]))).normalize();
      const forward = new Vector3(...this.P(dir)).sub(new Vector3(...this.P([0, 0, 0]))).normalize();
      poses.push({ at, axis, forward, wrist: new Vector3(...this.P(wrist)), side: side > 0 ? 'L' : 'R', scale: this.scale * scale,
        grip: hold ? rr * this.scale : null, closed });
    }
  }

  function cuffRays({ forward, wrist, scale }) {
    const u = new Vector3(Math.abs(forward.x) < 0.8 ? 1 : 0, 0, Math.abs(forward.x) < 0.8 ? 0 : 1).cross(forward).normalize();
    return [0.025, 0.045, 0.065].map(depth => Array.from({ length: 12 }, (_, j) => ({
      ray: new Ray(wrist.clone().addScaledVector(forward, -depth * scale), u.clone().applyAxisAngle(forward, j * Math.PI / 6)),
      hits: [],
    })));
  }

  // From inside the forearm, the first exit followed by an entry is an air gap.
  // Ignore grazing hits and deduplicate shared triangle edges.
  function airGap(hits, scale) {
    const sorted = hits.sort((a, b) => a - b).filter((x, i) => !i || x - hits[i - 1] > 0.0005 * scale);
    if (sorted.length < 3 || sorted[0] < 0.018 * scale || sorted[1] > 0.09 * scale) return 0;
    return sorted[1] - sorted[0];
  }

  function inspect(id, lod) {
    const data = statueBytes(readFileSync(new URL('public/data/statues/' + id + '.bin', root)), lod);
    const p = new Int16Array(data, 0, lod.n * 4);
    const idx = new (lod.wide ? Uint32Array : Uint16Array)(data, lod.n * 16);
    const over = new Vector3(...lod.c), t = new Triangle(), hit = new Vector3();
    const pos = (v, i) => v.fromArray(p, 4 * i).multiplyScalar(lod.s).add(over);
    if (gaps) console.log(JSON.stringify({ id, ...boundary(p, idx, lod) }));
    for (const hand of poses) {
      const rings = gaps ? cuffRays(hand) : [], rays = rings.flat();
      const { at, axis, scale, wrist, grip } = hand;
      const samples = [wrist, at];
      if (axis) for (const d of [-0.075, 0.075]) samples.push(at.clone().addScaledVector(axis, d * scale));
      const dist = samples.map(() => Infinity);
      for (let i = 0; i < idx.length; i += 3) {
        pos(t.a, idx[i]); pos(t.b, idx[i + 1]); pos(t.c, idx[i + 2]);
        if (Math.min(t.a.distanceToSquared(at), t.b.distanceToSquared(at), t.c.distanceToSquared(at)) > 0.16 * scale * scale) continue;
        for (const { ray, hits } of rays) {
          if (ray.intersectTriangle(t.a, t.b, t.c, false, hit)) hits.push(hit.distanceTo(ray.origin));
        }
        for (let j = 0; j < samples.length; j++) {
          t.closestPointToPoint(samples[j], hit);
          const gap = hit.distanceTo(samples[j]);
          // Quantisation collapses some triangles. Ignore their undefined projections.
          if (gap < dist[j]) dist[j] = gap;
        }
      }
      const flags = [];
      if (gaps) {
        // A transverse cut can leave both wrist and palm near a surface but an
        // entire section of the arm empty. Allow two rays to hit nearby props.
        const empty = rings.some(ring => ring.filter(r => r.hits.some(d => d < 0.09 * scale)).length <= 2);
        if (empty) flags.push('empty wrist section');
        hand.cuff = rings.map(ring => ring.map(r => airGap(r.hits, scale)).sort((a, b) => b - a)[4]);
        const width = Math.max(...hand.cuff) / scale;
        if (width > 0.006) flags.push('cuff');
        else if (width > 0.002) flags.push('narrow cuff gap');
      }
      if (!Number.isFinite(dist[0]) && !Number.isFinite(dist[1])) flags.push('outside mesh');
      else if (dist[0] > 0.05 * scale) flags.push('wrist');
      if (dist[1] > 0.055 * scale && !flags.includes('outside mesh')) flags.push('palm');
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
      if (gaps || poses.length) inspect(work.id, records.get(work.id).lods[0]);
      if (!poses.length) console.log(JSON.stringify({ id: work.id, flags: ['no pose'] }));
      records.delete(work.id);
    }
  }
  for (const id of records.keys()) {
    if (want.size && !want.has(id)) continue;
    poses.length = 0;
    if (gaps) inspect(id, records.get(id).lods[0]);
    console.log(JSON.stringify({ id, flags: ['no recipe'] }));
  }
}

// Match edges by quantised position, including vertices split for material or normals.
function boundary(p, idx, lod, stride = 4) {
  const welded = new Uint32Array(lod.n), points = new Map(), edges = new Set();
  for (let i = 0; i < lod.n; i++) {
    const j = stride * i;
    const key = stride === 4 ? p[j] * 2 ** 32 + p[j + 1] * 65536 + p[j + 2] : [p[j], p[j + 1], p[j + 2]].join(',');
    if (!points.has(key)) points.set(key, i);
    welded[i] = points.get(key);
  }
  for (let i = 0; i < idx.length; i++) {
    const a = welded[idx[i]], b = welded[idx[i % 3 === 2 ? i - 2 : i + 1]];
    const edge = Math.min(a, b) * lod.n + Math.max(a, b);
    if (a !== b && !edges.delete(edge)) edges.add(edge);
  }
  let longest = 0, centre = null;
  for (const edge of edges) {
    const a = Math.floor(edge / lod.n) * stride, b = (edge % lod.n) * stride;
    const length = Math.hypot(p[a] - p[b], p[a + 1] - p[b + 1], p[a + 2] - p[b + 2]) * lod.s;
    if (length > longest) {
      longest = length;
      centre = lod.c.map((c, j) => c + (p[a + j] + p[b + j]) * 0.5 * lod.s);
    }
  }
  return { openEdges: edges.size, longest, centre };
}
