// Do the landmarks stand on their streets? For each model: how high the street lies over the street of the model (0.2 over its base), side by side.
//   node scripts/check_bases.mjs [limit 0.5 | all] [part of a name …]
// + the street is higher and buries the foot of the wall, − it is lower and the plinth is drawn down to it.
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { relief } from './relief.mjs';

const root = process.cwd(), [first = '0.5', ...names] = process.argv.slice(2), limit = first === 'all' ? -1 : +first;
const { ground, base, openGround, buildings, footprints, groupOf, files } = await relief(root);
const open = await openGround(buildings, footprints);
/** the survey without the relief */
const raw = await readFile(join(root, 'public/data/terrain.bin')), [x0, z0, step, nx] = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + 24)), mm = new Int16Array(raw.buffer.slice(raw.byteOffset + 24, raw.byteOffset + raw.length));
const survey = (x, z) => { const u = (x - x0) / step, v = (z - z0) / step, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * nx + i; return (mm[k] * (1 - a) * (1 - b) + mm[k + 1] * a * (1 - b) + mm[k + nx] * (1 - a) * b + mm[k + nx + 1] * a * b) / 1000; };

const at = new Map(buildings.map((b, i) => [b.id, i])), models = new Map();
for (const [key, f] of files) models.set(key, { base: f.base, list: f.replaces.flatMap((id) => at.get(id) ?? []) });
const heroes = [...Object.values(JSON.parse(await readFile(join(root, 'src/geometry/replaced.json'), 'utf8'))).flat(), ...buildings.filter((b) => b.name.startsWith('Stephansdom')).map((b) => b.id)], taken = new Set([...models.values()].flatMap((m) => m.list));
for (const id of heroes) {
  const i = at.get(id);
  if (i === undefined || taken.has(i)) continue;
  const g = `hero ${groupOf(i)}`, m = models.get(g) ?? { list: [], hero: true };
  m.list.push(i), models.set(g, m);
}
const SIDES = ['E', 'SE', 'S', 'SW', 'W', 'NW', 'N', 'NE'], rows = [];
for (const [key, m] of models) {
  // houses of one landmark may have bases of their own
  const by = new Map();
  for (const i of m.list) {
    const b = buildings[i], ring = b.outer, own = base(b.id);
    if (b.minH > 2) continue;
    for (let e = 0; e < ring.length; e++) {
      const [ax, az] = ring[e], [bx, bz] = ring[(e + 1) % ring.length], len = Math.hypot(bx - ax, bz - az);
      if (len < 0.5) continue;
      const n = Math.ceil(len / 2);
      for (let k = 0; k < n; k++) {
        const x = ax + ((bx - ax) * (k + 0.5)) / n, z = az + ((bz - az) * (k + 0.5)) / n;
        for (const s of [2, -2]) {
          const [ox, oz] = [(s * (bz - az)) / len, (-s * (bx - ax)) / len];
          if (!open(x + ox, z + oz)) continue;
          const side = SIDES[(Math.round(Math.atan2(oz, ox) / (Math.PI / 4)) + 8) % 8], g = by.get(own) ?? { sides: {}, all: [], true: [], w: [] };
          (g.sides[side] ??= []).push([ground(x + ox, z + oz) - own, len / n]), g.all.push(ground(x + ox, z + oz) - own), g.true.push(survey(x, z)), by.set(own, g);
        }
      }
    }
  }
  const title = m.hero ? `${buildings[m.list[0]].name || buildings[m.list[0]].addr || ''} [${buildings[m.list[0]].id}]` : key;
  for (const [own, g] of by) {
    const s = [...g.all].sort((p, q) => p - q), t = g.true.sort((p, q) => p - q), sides = Object.entries(g.sides).map(([n, l]) => [n, l.reduce((a, [d, w]) => a + d * w, 0) / l.reduce((a, [, w]) => a + w, 0), l.reduce((a, [, w]) => a + w, 0)]).filter(([, , w]) => w > 5);
    if (!sides.length) continue;
    const worst = Math.max(...sides.map(([, d]) => Math.abs(d)));
    if (worst > limit && (!names.length || names.some((n) => title.includes(n)))) rows.push({ title: title + (m.base === undefined ? '' : ' *'), own, mid: s[s.length >> 1], low: s[0], high: s.at(-1), slope: t.at(-1) - t[0], sides, worst });
  }
}
rows.sort((p, q) => q.worst - p.worst);
const f = (v) => `${v < 0 ? '−' : '+'}${Math.abs(v).toFixed(1)}`;
console.log(`${rows.length} of ${models.size} (* has a base of its own); base, middle, lowest, highest street against the model; rise of the real street; sides with their length`);
for (const r of rows) console.log(r.title.slice(0, 44).padEnd(45), r.own.toFixed(2).padStart(6), f(r.mid), f(r.low), f(r.high), ` ${r.slope.toFixed(1)} `, r.sides.sort((p, q) => q[2] - p[2]).map(([n, d, w]) => `${n} ${f(d)} (${w.toFixed(0)})`).join(', '));
process.exit(0);
