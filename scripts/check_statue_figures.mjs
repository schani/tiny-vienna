/**
 * node scripts/check_statue_figures.mjs [id ...] > figures.jsonl
 * Replay the full catalogue to find indirect calls to human(), including
 * deferred and instanced figures. Rank by apparent head diameter from an
 * eye 1.65 m high, allowing 1 m outside the work's footprint for a walker.
 * Open edges over 1 cm within 2.5 head widths of a body may also be
 * adjoining props or intentional relief backs. Closed holes and finger
 * anatomy need visual review. Coordinates are local, lengths in metres.
 * Estimate only. Walls, barriers and views from other elevations can change
 * this order. Run check_statue_hands.mjs --gaps and check_statue_shells.mjs
 * for mesh defects. A procedural recipe alone does not prove a defect.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { statueBytes } from '../src/geometry/statueBytes.ts';
import { Sculpt } from '../sculpture/lib/sculpt.ts';

await MeshoptDecoder.ready;
const root = new URL('../', import.meta.url);
const folder = new URL('sculpture/works/', root);
const records = new Map(JSON.parse(readFileSync(new URL('public/data/statues.json', root))).map(r => [r.id, r]));
const want = new Set(process.argv.slice(2)), results = [];
for (const id of want) if (!records.has(id)) throw Error('Unknown statue ' + id);
registerHooks({
  load(url, context, next) {
    const file = next(url, context);
    if (!url.endsWith('/sculpture/lib/figure.ts')) return file;
    const source = file.source.toString(), marker = 'return { head, neck, chest, pelvis,';
    if (!source.includes(marker)) throw Error('Update figure observer for figure.ts');
    return { ...file, source: source.replace(marker, 's.observe?.(head, hh, bodyCell, o, [FL, FR, KL, KR, pelvis]); ' + marker) };
  },
});

class Inspection extends Sculpt {
  tri() {}
  push() {}
  probe() { return 0.02; }
  figures = [];
  observe(head, hh, cell, opts, lower) {
    const floor = Math.min(...lower.map(p => this.P(p)[1]));
    this.figures.push({ head: this.P(head), diameter: 0.23 * hh * this.scale, cell, floor, castHead: this.castHeads, dress: opts.dress, face: opts.face !== false && !this.castHeads });
  }
}

for (const file of readdirSync(folder).filter(f => f.endsWith('.ts')).sort()) {
  const { default: works } = await import(new URL(file, folder));
  for (const work of works) {
    const r = records.get(work.id);
    if (!r || (want.size && !want.has(r.id))) continue;
    records.delete(r.id);
    const s = new Inspection();
    work.build(s);
    for (const fn of s.pending.splice(0)) fn();
    if (!s.figures.length) continue;
    const { lo, hi } = r.lods[0], scale = r.scale ?? 1;
    for (const f of s.figures) {
      const [x, y, z] = f.head;
      const edge = Math.max(0, Math.min(x - lo[0], hi[0] - x, z - lo[2], hi[2] - z));
      f.distance = Math.hypot(1 + edge * scale, (r.y ?? 0.2) + y * scale - 1.65);
      f.degrees = 360 / Math.PI * Math.atan(f.diameter * scale / (2 * f.distance));
    }
    s.figures.sort((a, b) => b.degrees - a.degrees);
    results.push({ id: r.id, file, photo: r.photo, count: s.figures.length, ...s.figures[0], ...seams(r, s.figures) });
  }
}
if (!want.size && !results.length) throw Error('No figures observed, check the recipe observer');
for (const r of results.sort((a, b) => b.degrees - a.degrees)) console.log(JSON.stringify(r));
console.error(results.length, 'works with procedural figures,', records.size, 'records without a replayed recipe');

// Locate true open seams (one incident triangle) near a procedural body.
// Count by position so smoothing groups and colour seams stay joined.
function seams(r, figures) {
  const l = r.lods[0];
  const bin = statueBytes(readFileSync(new URL('public/data/statues/' + r.id + '.bin', root)), l);
  const p = new Int16Array(bin, 0, l.n * 4);
  const idx = new (l.wide ? Uint32Array : Uint16Array)(bin, 16 * l.n, l.i);
  const points = new Map(), welded = new Uint32Array(l.n), edges = new Map();
  for (let i = 0; i < l.n; i++) {
    const key = p[4 * i] * 2 ** 32 + p[4 * i + 1] * 65536 + p[4 * i + 2];
    if (!points.has(key)) points.set(key, i);
    welded[i] = points.get(key);
  }
  for (let i = 0; i < idx.length; i += 3) {
    const a = welded[idx[i]], b = welded[idx[i + 1]], c = welded[idx[i + 2]];
    if (a === b || b === c || c === a) continue;
    add(a, b); add(b, c); add(c, a);
  }
  function add(a, b) {
    const key = Math.min(a, b) * l.n + Math.max(a, b);
    edges.set(key, (edges.get(key) ?? 0) + 1);
  }
  let open = 0, longest = 0, at = null;
  for (const [key, count] of edges) {
    if (count !== 1) continue;
    const a = 4 * Math.floor(key / l.n), b = 4 * (key % l.n);
    const length = Math.hypot(p[a] - p[b], p[a + 1] - p[b + 1], p[a + 2] - p[b + 2]) * l.s * (r.scale ?? 1);
    if (length < 0.01) continue;
    const mid = l.c.map((x, j) => x + 0.5 * l.s * (p[a + j] + p[b + j]));
    if (!figures.some(({ head, diameter: d, floor }) => mid[1] < head[1] + d && mid[1] > floor - 0.35 * d &&
      Math.hypot(mid[0] - head[0], mid[2] - head[2]) < 2.5 * d)) continue;
    open++;
    if (length > longest) { longest = length; at = mid; }
  }
  return { open, longest, at };
}
