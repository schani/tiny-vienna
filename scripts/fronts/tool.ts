import * as fs from 'node:fs';
import { drawFront, layLines } from '../../src/geometry/fronts/build';
import { PIECES } from '../../src/geometry/fronts/pieces';
import type { FrontPlan } from '../../src/geometry/fronts/plan';
import { STREETS } from '../../src/geometry/fronts/streets';
import { parseRoofs, RoofMaterial, roofKeys } from '../../src/geometry/roofModel';
import { recordsOf } from '../../src/geometry/houseWorks';
import type { CityData } from '../../src/types';

type P = [number, number];
const json = (f: string) => JSON.parse(fs.readFileSync(f, 'utf8'));
const city = json('public/data/innere-stadt.json') as CityData, shops = json('public/data/shops.json'), facades = json('public/data/facades.json');
const replaced = new Set<string>([...json('src/geometry/replaced.json'), ...fs.readdirSync('src/geometry/landmarks').filter((f) => f.endsWith('.json')).flatMap((f) => json(`src/geometry/landmarks/${f}`).replaces ?? [])]);
const bin = fs.readFileSync('public/data/roofs.bin');
const roofs = parseRoofs(bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.length) as ArrayBuffer);
// the houses further out lie in a file of their own
const data = { buildings: recordsOf(city, json('public/data/roads-detail.json').context, json('public/data/context-meta.json'), { ...roofs, ridges: [] } as never).buildings }, keys = roofKeys(data.buildings);
const homes = new Map(Object.entries(STREETS).flatMap(([s, { fronts }]) => fronts.map((p) => [p.house, s] as const)));

const area = (o: P[]) => o.reduce((a, p, i) => a + p[0] * o[(i + 1) % o.length][1] - o[(i + 1) % o.length][0] * p[1], 0);
/** outline as the builder has it, and the number of an edge of the record there */
function laid(o: P[]) {
  const n = o.length, back = area(o) < 0;
  return { ring: back ? [...o].reverse() : o, toRing: (e: number) => (back ? (((n - 2 - e) % n) + n) % n : e), back };
}
/** `e`: edge of the record, whose order the roof model keeps; only the builder turns it round */
const tops = (i: number, e: number) => (roofs.models.get(keys[i])?.outline[0][e].spans ?? []).map((s) => (Math.abs(s.ya - s.yb) < 0.3 ? s.ya.toFixed(1) : `${s.ya.toFixed(1)}/${s.yb.toFixed(1)}`));

function houses(street: string): boolean {
  let any = false;
  data.buildings.forEach((b, i) => {
    const on = new Set<number>((shops.facades[b.id] ?? []).filter((f: [number, string]) => f[1] === street).map((f: [number]) => f[0]));
    if (!on.size) return;
    any = true;
    const o = b.outer as P[], n = o.length, { back, toRing } = laid(o), f = facades[b.id];
    const hn = [...new Set(shops.numbers.filter((q: { b: string }) => q.b === b.id).map((q: { street: string; hn: string }) => `${q.street} ${q.hn}`))].join(', ');
    console.log(`\n${b.id}  ${hn || b.address || '(no number)'}  ${b.name}  height ${b.h}  ${replaced.has(b.id) ? 'LANDMARK: has a model of its own, no front possible' : !roofs.models.has(keys[i]) ? 'NO ROOF MODEL: no front possible' : homes.has(b.id) ? `front in ${homes.get(b.id)}.ts` : 'no front yet'}`);
    if (f) console.log(`  facades.json: ${JSON.stringify(f)}`);
    // from left to right as seen from the street, edges in one straight line together
    const step = back ? 1 : -1, at = (e: number) => o[((e % n) + n) % n], left = (e: number): P => (back ? at(e) : at(e + 1)), right = (e: number): P => (back ? at(e + 1) : at(e));
    const way = (e: number) => Math.atan2(right(e)[1] - left(e)[1], right(e)[0] - left(e)[0]);
    const start = [...Array(n).keys()].find((e) => Math.abs(Math.sin((way(e) - way((e - step + n) % n)) / 2)) > 0.15) ?? 0;
    const lines: number[][] = [];
    for (let k = 0; k < n; k++) {
      const e = (((start + k * step) % n) + n) % n, l = lines[lines.length - 1];
      if (l && Math.abs(Math.sin((way(e) - way(l[l.length - 1])) / 2)) < 0.15) l.push(e);
      else lines.push([e]);
    }
    for (const l of lines) {
      if (!l.some((e) => on.has(e))) continue;
      const a = left(l[0]), z = right(l[l.length - 1]), long = Math.hypot(z[0] - a[0], z[1] - a[1]);
      if (long < 0.8) continue;
      // the street lies to the right of the way from left to right as the map shows it
      const [ux, uz] = [(z[0] - a[0]) / long, (z[1] - a[1]) / long], [nx, nz] = [-uz, ux], [mx, mz] = [(a[0] + z[0]) / 2, (a[1] + z[1]) / 2];
      console.log(`  edges [${l.join(', ')}]  ${long.toFixed(1)} m  wall tops ${l.map((e) => tops(i, e).join(' ')).join(' | ')}  look from x ${(mx + nx * 14).toFixed(0)} z ${(mz + nz * 14).toFixed(0)} az ${((Math.atan2(nx, nz) * 180) / Math.PI).toFixed(0)}`);
    }
  });
  if (!any) console.log(`No house on "${street}". Streets here: ${[...new Set(Object.values(shops.facades as Record<string, Array<[number, string]>>).flatMap((l) => l.map((f) => f[1])))].sort().join(', ')}`);
  return any;
}

function heights(name: string): boolean {
  for (const plan of STREETS[name].fronts) {
    const i = data.buildings.findIndex((b) => b.id === plan.house), m = roofs.models.get(keys[i])!, { ring, toRing } = laid(data.buildings[i].outer as P[]);
    console.log(`\n${plan.house}  ${plan.photos[0]}  top ${plan.top}${plan.clear ? ` clear ${plan.clear}` : ''}`);
    layLines(plan, ring, toRing).forEach((l, k) => {
      const [ux, uz] = [(l.b[0] - l.a[0]) / l.length, (l.b[1] - l.a[1]) / l.length];
      console.log(`  line ${k}  ${l.length.toFixed(1)} m  wall tops ${plan.lines[k].edges.map((e) => tops(i, e).join(' ')).join(' | ')}`);
      if (l.length > 6) for (const f of m.faces) {
        const s = f.rings[0].map((p) => (p[0] - l.a[0]) * ux + (p[1] - l.a[1]) * uz), t = f.rings[0].map((p) => Math.abs((p[0] - l.a[0]) * uz - (p[1] - l.a[1]) * ux)), y = f.rings[0].map((p) => f.y(p[0], p[1]));
        if (Math.min(...t) < 3 && Math.max(...s) > 0 && Math.min(...s) < l.length && Math.max(...y) > plan.top + 1.2) console.log(`    behind: ${RoofMaterial[f.material]} from ${Math.min(...s).toFixed(1)} to ${Math.max(...s).toFixed(1)} m along, ${Math.min(...t).toFixed(1)} to ${Math.max(...t).toFixed(1)} m back, ${Math.min(...y).toFixed(1)} to ${Math.max(...y).toFixed(1)} m high`);
      }
    });
  }
  return true;
}

/** what is wrong with a plan; with ? where it may be meant so */
function faults(plan: FrontPlan, home: string): string[] {
  const out: string[] = [], i = data.buildings.findIndex((b) => b.id === plan.house);
  if (i < 0) return ['no such building'];
  if (replaced.has(plan.house)) out.push('is a landmark: this front is never drawn');
  if (!roofs.models.has(keys[i])) return [...out, 'has no roof model: this front is never drawn'];
  if (homes.get(plan.house) !== home) out.push(`also in ${homes.get(plan.house)}.ts`);
  const { ring, toRing } = laid(data.buildings[i].outer as P[]), n = ring.length;
  for (const [k, l] of plan.lines.entries()) {
    if (l.edges.some((e) => e < 0 || e >= n)) return [...out, `line ${k}: the outline has only edges 0 to ${n - 1}`];
    const top = Math.max(...l.edges.flatMap((e) => roofs.models.get(keys[i])!.outline[0][e].spans.flatMap((s) => [s.ya, s.yb])));
    if (top - plan.top > 2.5 && !plan.clear) out.push(`? line ${k}: walls of the roof model go on to ${top.toFixed(1)}, ${(top - plan.top).toFixed(1)} m above top`);
    if (plan.top - top > 2.5 && !(plan.back && [plan.back.line].flat().includes(k) && plan.back.down > plan.top - top)) out.push(`? line ${k}: top is ${(plan.top - top).toFixed(1)} m above the walls of the roof model (${top.toFixed(1)}): nothing behind it`);
  }
  const lines = layLines(plan, ring, toRing);
  lines.slice(1).forEach((l, k) => { const gap = Math.hypot(l.a[0] - lines[k].b[0], l.a[1] - lines[k].b[1]); if (gap > 0.6) out.push(`lines ${k} and ${k + 1} are ${gap.toFixed(1)} m apart: wrong order, or an edge is missing`); });
  // below `shop` the wall follows the outline, the front runs straight from end to end
  lines.forEach((l, k) => {
    const edges = plan.lines[k].edges, ux = (l.b[0] - l.a[0]) / l.length, uz = (l.b[1] - l.a[1]) / l.length;
    if (!plan.bare?.some((e) => edges.includes(typeof e === 'number' ? e : e[0]))) return;
    const bends = [...new Set(edges.flatMap((e) => [ring[toRing(e)], ring[(toRing(e) + 1) % n]]))].map((q) => [q[0] - l.a[0], q[1] - l.a[1]]).map(([x, z]) => [x * ux + z * uz, z * ux - x * uz]).filter(([, z]) => Math.abs(z) > 0.04).sort((a, b) => a[0] - b[0]);
    if (bends.length) out.push(`? line ${k}: on the ground the wall does not run straight, [x, z] of its corners: ${bends.map(([x, z]) => `[${x.toFixed(2)}, ${z.toFixed(2)}]`).join(', ')}; see "follow" in README.md`);
  });
  lines.forEach((l, k) => {
    plan.rows.forEach((r, j) => {
      if (l.rows?.[j] === null || (r.lines && !r.lines.includes(k))) return;
      const own = { ...r, ...l.rows?.[j] }, axes = own.at?.map((t) => t * l.length) ?? l.axes;
      const wins = axes.flatMap((x, a) => { const b = own.bays?.[a]; return b === null ? [] : [{ a, x, w: b?.w ?? own.w ?? 1.2, lo: b?.lo ?? own.lo ?? own.y[0] + 0.9, hi: b?.hi ?? own.hi ?? own.y[1] - 0.8 }]; });
      wins.forEach((w, q) => {
        if (w.x - w.w / 2 < 0 || w.x + w.w / 2 > l.length) out.push(`line ${k} storey ${j} axis ${w.a}: window goes over the end of the front`);
        if (q && w.x - w.w / 2 < wins[q - 1].x + wins[q - 1].w / 2 + 0.1) out.push(`line ${k} storey ${j}: windows ${wins[q - 1].a} and ${w.a} touch`);
        if (w.lo < own.y[0] || w.hi > own.y[1] || w.hi - w.lo < 0.4) out.push(`line ${k} storey ${j} axis ${w.a}: window ${w.lo} to ${w.hi} does not fit into the storey ${own.y}`);
      });
    });
    const rows = plan.rows.filter((r) => !r.lines || r.lines.includes(k)).sort((a, b) => a.y[0] - b.y[0]);
    if (rows[0].y[0] > plan.shop + 0.05 && !plan.open) out.push(`line ${k}: hole between shop (${plan.shop}) and the first storey (${rows[0].y[0]})`);
    rows.slice(1).forEach((r, j) => { const d = r.y[0] - rows[j].y[1]; if (d > 0.05 && !(plan.open && !j && rows[0].y[1] <= 0)) out.push(`line ${k}: hole between ${rows[j].y[1]} and ${r.y[0]}`); if (d < -0.05) out.push(`line ${k}: storeys overlap between ${r.y[0]} and ${rows[j].y[1]}`); });
  });
  for (const o of plan.members) {
    if (o.is === 'piece' && !PIECES[o.name]) out.push(`no piece called ${o.name}`);
    for (const k of [o.line ?? 0].flat()) if (!plan.lines[k]) out.push(`${o.is}: no line ${k}`);
  }
  return out;
}

function check(only?: string): boolean {
  let good = true, all = 0;
  const names = new Map<string, string>();
  for (const [street, { fronts, pieces }] of Object.entries(STREETS)) {
    for (const p of Object.keys(pieces)) { if (names.has(p)) { good = false; console.log(`piece ${p} is in ${names.get(p)}.ts and in ${street}.ts`); } names.set(p, street); }
    if (only && only !== street) continue;
    let sum = 0;
    for (const plan of fronts) {
      const wrong = faults(plan, street);
      let note = '';
      if (!wrong.some((w) => /no such|no roof|has only|no piece|no line/.test(w))) {
        const { ring, toRing } = laid(data.buildings.find((b) => b.id === plan.house)!.outer as P[]), p = drawFront(plan, ring, toRing);
        if (p.pos.some((v) => !Number.isFinite(v))) wrong.push('corners that are no numbers');
        sum += p.tint.length;
        note = `${p.tint.length} triangles, ${p.slim.filter((w) => !w || w >= 0.17).length} from afar`;
      }
      good &&= wrong.every((w) => w[0] === '?');
      console.log(`${street}  ${plan.house}  ${note}${wrong.map((w) => `\n    ${w[0] === '?' ? '' : '! '}${w}`).join('')}`);
    }
    console.log(`${street}: ${fronts.length} fronts, ${sum} triangles`);
    all += sum;
  }
  console.log(`${good ? 'no mistakes found' : 'MISTAKES, see !'}, ${all} triangles`);
  return good;
}

export function run(what?: string, name?: string): boolean {
  if (what === 'houses' && name) return houses(name);
  if ((what === 'roofs' || what === 'check') && name && !STREETS[name]) { console.log(`no such file; there are ${Object.keys(STREETS).join(', ')}`); return false; }
  if (what === 'roofs' && name) return heights(name);
  if (what === 'check') return check(name);
  console.log('houses "<street>" | roofs <file> | check [file]');
  return false;
}
