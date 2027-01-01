/**
 * node scripts/check_statue_foliage.mjs [id ...]
 *
 * Locate cast foliage at build time, including calls through shared kits.
 * Report the closest sample of each named helper per work. The eye is
 * 1.60 m high, standing 30 cm outside the nearest side of the pedestal's
 * footprint at shin to shoulder height. A screening distance in metres,
 * excluding other street furniture, fences and terrain. No city load.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { statueBytes } from '../src/geometry/statueBytes.ts';
import { Sculpt } from '../sculpture/lib/sculpt.ts';

const root = new URL('../', import.meta.url);
const works = new URL('sculpture/works/', root);
const data = path => readFileSync(new URL('public/data/' + path, root));
const records = new Map(JSON.parse(data('statues.json')).map(r => [r.id, r]));
const want = new Set(process.argv.slice(2));
for (const id of want) if (!records.has(id)) throw Error('Unknown work ' + id);
await MeshoptDecoder.ready;

// Observe coordinates before the workshop merges the leaves into a single
// bronze.
registerHooks({
  load(url, context, next) {
    const file = next(url, context);
    if (!url.includes('/sculpture/') || !url.endsWith('.ts')) return file;
    const name = url.split('/').at(-1);
    const original = file.source.toString();
    const observed = name === 'bronzeBranch.ts'
      ? original.replace('net(s, rows,', 's.checkLeaves?.(rows); net(s, rows,') : original;
    const source = observed.replace(
      /function (leaf|festoon|flowers|wreath|garland|palm|laurel|bronzeBranch)\(([^\n]+?)\) \{(?=\s)/g,
      (signature, helper, args) => {
        const part = args.startsWith('c:') ? 'c.s' : 's';
        let point = args.split(', ')[1]?.split(':')[0];
        if (args.startsWith('{ s,')) point = 'j.head';
        else if (args.startsWith('c:')) point = 'c.j.head';
        else if (point === 'H') point = 'H(0, y, 0)';
        else if (point === 'sg') return signature; // calls festoon with explicit points
        return signature + ' ' + part + '.sample?.("' + name + '/' + helper + '", ' + point + ');';
      });
    return { ...file, source };
  },
});

class Inspection extends Sculpt {
  sites = new Map();
  // A zero-area upper cap in a leaf helper folds the whole outline
  // onto a line. Pyramids elsewhere legitimately have a point cap.
  frustum(lo, hi) {
    const area = hi.reduce((sum, [x, y], i) => {
      const [a, b] = hi[(i + 1) % hi.length];
      return sum + x * b - a * y;
    }, 0);
    if (Math.abs(area) < 1e-10 && /at leaf \(/.test(new Error().stack))
      throw Error('Collapsed leaf profile in ' + this.id);
  }
  checkLeaves(rows) {
    if (this.id !== 'schiller') return;
    for (const row of rows) for (const [x, y] of row)
      if (Math.hypot(x, y - 2.42) < 0.337) throw Error('Leaf crosses the Schiller medallion bead');
    this.checked = true;
  }
  tri() {}
  push() {}
  probe() { return 0.02; }
  sample(kind, p) {
    const list = this.sites.get(kind) ?? [];
    for (const a of Array.isArray(p[0]) ? p : [p]) {
      const q = this.P(a);
      if (!q.every(Number.isFinite)) throw Error('Bad foliage anchor in ' + kind);
      list.push(q);
    }
    this.sites.set(kind, list);
  }
}

function distance(r, sites) {
  const lod = r.lods[0], bytes = statueBytes(data('statues/' + r.id + '.bin'), lod);
  const p = new Int16Array(bytes, 0, lod.n * 4);
  const scale = r.scale ?? 1, y0 = r.y ?? 0;
  let left = Infinity, right = -Infinity, back = Infinity, front = -Infinity;
  for (let i = 0; i < p.length; i += 4) {
    const y = y0 + scale * (lod.c[1] + p[i + 1] * lod.s);
    if (y < 0.24 || y > 1.8) continue;
    const x = lod.c[0] + p[i] * lod.s, z = lod.c[2] + p[i + 2] * lod.s;
    left = Math.min(left, x); right = Math.max(right, x);
    back = Math.min(back, z); front = Math.max(front, z);
  }
  for (const [kind, points] of sites) {
    let best = Infinity;
    for (const [x, y, z] of points) {
      const clearance = scale * Math.min(x - left, right - x, z - back, front - z);
      best = Math.min(best, Math.hypot(Math.max(0.3, clearance + 0.3), y0 + y * scale - 1.6));
    }
    rows.push({ id: r.id, kind, metres: +best.toFixed(2), samples: points.length });
  }
}

const rows = [];
for (const file of readdirSync(works).filter(f => f.endsWith('.ts')).sort()) {
  const { default: entries } = await import(new URL(file, works));
  for (const work of entries) {
    if (!records.has(work.id) || (want.size && !want.has(work.id))) continue;
    const s = new Inspection();
    s.id = work.id;
    work.build(s);
    if (s.id === 'schiller' && !s.checked) throw Error('No Schiller branch observed');
    for (const fn of s.pending.splice(0)) fn();
    if (s.sites.size) distance(records.get(work.id), s.sites);
  }
}
console.log('metres\tid\thelper\tanchors');
for (const r of rows.sort((a, b) => a.metres - b.metres))
  console.log([r.metres, r.id, r.kind, r.samples].join('\t'));
