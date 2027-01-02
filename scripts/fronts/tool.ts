import { audit } from './roofAudit';
import * as fs from 'node:fs';
import { drawFront, layLines } from '../../src/geometry/fronts/build';
import { PASSAGE_PAVING } from '../../src/geometry/fronts/streets/herrengassePieces';
import { PIECES } from '../../src/geometry/fronts/pieces';
import type { FrontPlan } from '../../src/geometry/fronts/plan';
import { STREETS } from '../../src/geometry/fronts/streets';
import { parseRoofs, RoofMaterial, roofKeys } from '../../src/geometry/roofModel';
import { recordsOf } from '../../src/geometry/houseWorks';
import { axisLayout, type ShopPoi } from '../../src/geometry/shopfronts';
import { resolveShopStyle } from '../../src/geometry/shopStyles';
import { groundedModels } from '../../src/geometry/onGround';
import { indexFootprints } from '../../src/geometry/footprints';
import { baseOf, groundHeight, layFoundations, loadTerrain, trueGroundUnder } from '../../src/geometry/terrain';
import { groupBuildings } from '../../src/landmarks';
import type { CityData } from '../../src/types';

type P = [number, number];
const json = (f: string) => JSON.parse(fs.readFileSync(f, 'utf8'));
const city = json('public/data/innere-stadt.json') as CityData, shops = json('public/data/shops.json'), facades = json('public/data/facades.json');
const replaced = new Set<string>([...Object.values(json('src/geometry/replaced.json')).flat(), ...fs.readdirSync('src/geometry/landmarks').filter((f) => f.endsWith('.json')).flatMap((f) => json(`src/geometry/landmarks/${f}`).replaces ?? [])]);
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

/** lays the terrain and the foundations as main.ts does, but for the level places under statues */
async function layGround(): Promise<void> {
  const real = globalThis.fetch;
  globalThis.fetch = (async (u: string) => new Response(fs.readFileSync(`public/${u.replace('./', '')}`) as never)) as typeof fetch;
  await loadTerrain();
  globalThis.fetch = real;
  const prints = indexFootprints(data.buildings), groupOf = groupBuildings(data.buildings, prints.at);
  const files = fs.readdirSync('src/geometry/landmarks').filter((f) => f.endsWith('.json')).map((f) => [f.slice(0, -5), json(`src/geometry/landmarks/${f}`)] as Parameters<typeof groundedModels>[0][number]);
  trueGroundUnder(groundedModels(files, [...replaced], data.buildings, groupOf));
  await layFoundations(data.buildings, prints, groupOf);
}
/** the street is drawn this high above the ground of the model, whose zero is the foot of a level house */
const STREET = 0.2;
/** height of the pavement over the foot of the house at `n` + 1 places along a line */
function pavement(house: string, a: P, b: P, n: number): number[] {
  return Array.from({ length: n + 1 }, (_, k) => groundHeight(a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n) - baseOf(house) + STREET);
}

function ground(name: string): boolean {
  for (const plan of STREETS[name].fronts) {
    const b = data.buildings.find((q) => q.id === plan.house)!, { ring, toRing } = laid(b.outer as P[]);
    console.log(`\n${plan.house}  ${plan.photos[0]}${plan.drop ? `  drop ${plan.drop.join(' up to ')}` : ''}`);
    layLines(plan, ring, toRing).forEach((l, k) => { const n = Math.max(1, Math.round(l.length / 5)); console.log(`  line ${k}  ${l.length.toFixed(1)} m  pavement over the foot of the house, from left to right: ${pavement(plan.house, l.a as P, l.b as P, n).map((h) => h.toFixed(2)).join(' ')}`); });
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
  const measured = roofs.models.get(keys[i])!;
  const model = plan.roof?.(measured) ?? measured;
  for (const [k, l] of plan.lines.entries()) {
    if (l.edges.some((e) => e < 0 || e >= n)) return [...out, `line ${k}: the outline has only edges 0 to ${n - 1}`];
    const top = Math.max(...l.edges.flatMap((e) => model.outline[0][e].spans.flatMap((s) => [s.ya, s.yb])));
    if (top - plan.top > 2.5 && !plan.clear) out.push(`? line ${k}: walls of the roof model go on to ${top.toFixed(1)}, ${(top - plan.top).toFixed(1)} m above top`);
    if (plan.top - top > 2.5 && !(plan.back && [plan.back.line].flat().includes(k) && plan.back.down > plan.top - top)) out.push(`? line ${k}: top is ${(plan.top - top).toFixed(1)} m above the walls of the roof model (${top.toFixed(1)}): nothing behind it`);
  }
  // such a row is a blank wall at the front's plane: it stands before the doors and shops that the pieces draw
  if (plan.open) for (const [k, r] of plan.rows.entries()) if (!r.lines && r.y[0] < 1 && r.y[1] > 1 && r.at?.length === 0) out.push(`row ${k}: a wall without windows from ${r.y[0]} to ${r.y[1]} m closes the ground floor; let the row end below the pavement`);
  const lines = layLines(plan, ring, toRing);
  const low = -Math.min(0, ...lines.filter((l) => l.length > 3).flatMap((l) => pavement(plan.house, l.a as P, l.b as P, 4)));
  if (low - (plan.drop?.[0] ?? 0) > 0.6) out.push(`? the pavement lies up to ${low.toFixed(1)} m below the foot of this house${plan.drop ? `, drop is only ${plan.drop[0]}` : ''}: see "drop" in README.md`);
  lines.slice(1).forEach((l, k) => { const gap = Math.hypot(l.a[0] - lines[k].b[0], l.a[1] - lines[k].b[1]); if (gap > 0.6) out.push(`${lines.some((o) => Math.hypot(o.a[0] - lines[k].b[0], o.a[1] - lines[k].b[1]) < 0.6) ? '' : '? '}lines ${k} and ${k + 1} are ${gap.toFixed(1)} m apart: wrong order, or an edge is missing (a house with fronts on two streets may have such a gap)`); });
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

/** ends of the ground floor where nothing at all stands: the city leaves its wall out there, so one would look into the house (in the middle of a front it is a window or a shop, whose room is drawn elsewhere) */
function gaps(plan: FrontPlan, pos: ArrayLike<number>): string[] {
  const b = data.buildings.find((q) => q.id === plan.house)!, { ring, toRing } = laid(b.outer as P[]), out: string[] = [], at = 1.217, step = 0.05;
  if (!plan.open) return out;
  // cut through all triangles at that height, seen from above
  const cut: Array<[P, P]> = [];
  for (let i = 0; i < pos.length; i += 9) {
    const v = [0, 3, 6].map((k) => [pos[i + k], pos[i + k + 1], pos[i + k + 2]]);
    if (Math.min(v[0][1], v[1][1], v[2][1]) > at || Math.max(v[0][1], v[1][1], v[2][1]) < at) continue;
    const c = v.flatMap((p, k): P[] => { const q = v[(k + 1) % 3]; if ((p[1] - at) * (q[1] - at) >= 0) return []; const t = (at - p[1]) / (q[1] - p[1]); return [[p[0] + (q[0] - p[0]) * t, p[2] + (q[2] - p[2]) * t]]; });
    if (c.length === 2) cut.push([c[0], c[1]]);
  }
  layLines(plan, ring, toRing).forEach((l, k) => {
    if ((plan.shop > 0 && !plan.lines[k].edges.every((e) => plan.bare?.includes(e))) || l.length < 0.15) return;
    const ux = (l.b[0] - l.a[0]) / l.length, uz = (l.b[1] - l.a[1]) / l.length, full = new Uint8Array(Math.ceil(l.length / step));
    for (const c of cut) {
      const [s, t] = c.map((q) => (q[0] - l.a[0]) * ux + (q[1] - l.a[1]) * uz), [m, n] = c.map((q) => (q[0] - l.a[0]) * uz - (q[1] - l.a[1]) * ux);
      if (Math.max(Math.abs(m), Math.abs(n)) < 2.5 && Math.max(s, t) > 0 && Math.min(s, t) < l.length) full.fill(1, Math.max(0, Math.floor(Math.min(s, t) / step)), Math.max(0, Math.ceil(Math.max(s, t) / step)));
    }
    // A doorway can be open. A blank return with upper storeys and no
    // ground-floor piece needs its own wall. A neighbouring shop reveal
    // can hide the last few decimetres at a corner in this projection.
    const blank = !l.axes.length && plan.rows.some((r, i) => {
      const row = { ...r, ...l.rows?.[i] };
      // Custom pieces sometimes span several plots. Only a regular upper
      // storey actually drawn here establishes a blank wall over the gap.
      return row.y[0] > 2 && !row.at && (!row.lines || row.lines.includes(k));
    });
    for (let i = 0; i < full.length; i++) {
      if (full[i]) continue;
      let j = i;
      while (j < full.length && !full[j]) j++;
      const width = (j - i) * step;
      const missing = blank && width > 0.9 && width > l.length - 0.45;
      if (width > 0.9 || (width > 0.09 && (i < 2 || j > full.length - 2))) {
        out.push(`${missing ? 'blank return' : '?'} line ${k}: nothing stands on the ground from ${(i * step).toFixed(2)} to ${Math.min(j * step, l.length).toFixed(2)} m`);
      }
      i = j;
    }
  });
  return out;
}

/** parts of a front that stand in the signs of the shops the shop builder sets below it; the stretches are shared out as in buildShopfronts */
function hidden(plan: FrontPlan, pos: ArrayLike<number>): string[] {
  const b = data.buildings.find((q) => q.id === plan.house)!, o = b.outer as P[], n = o.length, { ring, toRing } = laid(o), out: string[] = [];
  if (plan.shop < 3) return out;
  const on = (e: number, t: number): P => [0, 1].map((c) => o[e][c] + (o[(e + 1) % n][c] - o[e][c]) * t) as P;
  layLines(plan, ring, toRing).forEach((l, k) => {
    const ux = (l.b[0] - l.a[0]) / l.length, uz = (l.b[1] - l.a[1]) / l.length, along = (q: P) => (q[0] - l.a[0]) * ux + (q[1] - l.a[1]) * uz;
    const signs: Array<{ name: string; x0: number; x1: number; y0: number; y1: number }> = [];
    for (const e of plan.lines[k].edges) {
      if (plan.bare?.includes(e)) continue;
      const [e0, e1] = [along(on(e, 0)), along(on(e, 1))].sort((p, q) => p - q), cuts = (plan.bare ?? []).flatMap((c) => (typeof c !== 'number' && c[0] === e ? [[e0 + c[1], e0 + c[2]]] : [])).sort((p, q) => p[0] - q[0]);
      [e0, ...cuts.map((c) => c[1])].forEach((from, j) => {
        const to = [...cuts.map((c) => c[0]), e1][j], grid = axisLayout(to - from);
        if (!grid) return;
        const { margin, n: count, w } = grid, owner: number[] = Array(count).fill(-1), bay = (x: number) => Math.min(count - 1, Math.max(0, Math.floor((x - from - margin) / w))), within = (x: number) => x >= from && x <= to;
        const door = (shops.entrances as Array<{ b: string; e: number; t: number; kind: string }>).find((d) => d.b === b.id && d.e === e && d.kind === 'main' && within(along(on(d.e, d.t))));
        if (door && w >= 2.2) owner[bay(along(on(door.e, door.t)))] = -2;
        const pois = (shops.pois as ShopPoi[]).filter((q) => q.b === b.id && q.e === e).map((poi) => ({ poi, x: along(on(poi.e, poi.t)), st: resolveShopStyle(poi, (shops.facades[b.id] ?? []).find((f: [number, string]) => f[0] === e)?.[1] ?? '', 0, 0, undefined) })).filter((q) => within(q.x)).sort((p, q) => p.x - q.x);
        const span = pois.map(({ x }, i) => { const want = bay(x), got = [want, want - 1, want + 1, want - 2, want + 2].find((c) => owner[c] === -1); if (got === undefined) return 0; owner[got] = i; return 1; });
        for (let round = 0; round < 3; round++) pois.forEach(({ st }, i) => {
          if (!span[i] || span[i] >= st.maxSpan) return;
          const next = [owner.lastIndexOf(i) + 1, owner.indexOf(i) - 1].find((c) => owner[c] === -1);
          if (next !== undefined) { owner[next] = i; span[i]++; }
        });
        const shopTop = Math.min(plan.shop - 0.55, 3.75);
        pois.forEach(({ poi, st }, i) => {
          if (!span[i] || !st.label || st.letters === 'none' || st.letters === 'sill') return;
          const x0 = from + margin + owner.indexOf(i) * w + 0.14, x1 = from + margin + (owner.lastIndexOf(i) + 1) * w - 0.14, low = Math.min(shopTop - 0.45, plan.shop - 0.92);
          const [y0, y1] = st.frame === 'modern' ? [low + 0.1, low + 0.8] : st.letters === 'wall' ? [shopTop + 0.14, Math.min(plan.shop - 0.08, shopTop + 0.94)] : [shopTop - Math.min(0.9, Math.max(0.55, shopTop * 0.23)), shopTop + 0.1];
          // the name goes where the front leaves most room between its columns
          const [n0, n1] = (plan.names ?? []).filter((c) => c[0] === e).map((c) => [Math.max(x0, e0 + c[1]), Math.min(x1, e0 + c[2])]).filter(([p, q]) => q - p > 0.8).sort((p, q) => q[1] - q[0] - (p[1] - p[0]))[0] ?? [x0, x1];
          signs.push({ name: poi.name, x0: n0, x1: n1, y0, y1 });
        });
      });
    }
    for (const g of signs) {
      const spots: Array<[number, number]> = [];
      for (let i = 0; i < pos.length; i += 9) {
        const c = [0, 3, 6].map((j) => [along([pos[i + j], pos[i + j + 2]]), pos[i + j + 1], (pos[i + j] - l.a[0]) * -uz + (pos[i + j + 2] - l.a[1]) * ux]), lo = [0, 1, 2].map((a) => Math.min(...c.map((q) => q[a]))), hi = [0, 1, 2].map((a) => Math.max(...c.map((q) => q[a])));
        // 3 cm of overlap do no harm, and what is flat on the wall lies behind the board
        if (hi[2] > 0.05 && hi[2] < 3 && hi[0] > g.x0 + 0.03 && lo[0] < g.x1 - 0.03 && hi[1] > g.y0 + 0.03 && lo[1] < g.y1 - 0.03) spots.push([Math.max(lo[0], g.x0), Math.min(hi[0], g.x1)]);
      }
      const runs: Array<[number, number]> = [];
      for (const r of spots.sort((p, q) => p[0] - q[0])) { const z = runs[runs.length - 1]; if (z && r[0] < z[1] + 0.05) z[1] = Math.max(z[1], r[1]); else runs.push([...r]); }
      if (runs.length) out.push(`? line ${k}: the front stands in the sign "${g.name}" (${g.x0.toFixed(1)} to ${g.x1.toFixed(1)} m, ${g.y0.toFixed(1)} to ${g.y1.toFixed(1)} high) at ${runs.map((r) => `${r[0].toFixed(1)}-${r[1].toFixed(1)}`).join(', ')} m`);
    }
  });
  return out;
}

/** The individual house fronts, before several buildings share a city tile. */
export async function* elevations() {
  await layGround();
  for (const [street, { fronts }] of Object.entries(STREETS)) for (const plan of fronts) {
    if (process.env.FILTER && !new RegExp(process.env.FILTER).test(street + '/' + plan.house)) continue;
    const { ring, toRing } = laid(data.buildings.find((b) => b.id === plan.house)!.outer as P[]);
    const lines = layLines(plan, ring, toRing);
    yield {
      id: street + '/' + plan.house, base: baseOf(plan.house),
      part: drawFront(plan, ring, toRing, facades[plan.house]?.kind),
      angles: lines.map(({ a, b }) => Math.atan2(a[1] - b[1], b[0] - a[0])),
    };
  }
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
        const { ring, toRing } = laid(data.buildings.find((b) => b.id === plan.house)!.outer as P[]), p = drawFront(plan, ring, toRing, facades[plan.house]?.kind);
        if (p.pos.some((v) => !Number.isFinite(v))) wrong.push('corners that are no numbers');
        wrong.push(...hidden(plan, p.pos), ...gaps(plan, p.pos));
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

/** The paving quad of way() after all rotations, shifts and cuts to fit the
 * house. Keep both ends, since these vestibules have a closed rear wall.
 * Rebuild with node scripts/fronts/run.mjs passages after editing fronts. */
function passages(): boolean {
  const floors: number[][] = [];
  for (const { fronts } of Object.values(STREETS)) for (const plan of fronts) {
    if (!plan.open || replaced.has(plan.house)) continue;
    const house = data.buildings.find((b) => b.id === plan.house);
    if (!house) continue;
    const { ring, toRing } = laid(house.outer as P[]);
    const p = drawFront(plan, ring, toRing, facades[plan.house]?.kind);
    const pos = p.pos;
    for (let i = 0; i < p.tint.length; i++) {
      if (p.tint[i] !== PASSAGE_PAVING || p.tint[i + 1] !== PASSAGE_PAVING || p.light[i] !== 0.75) continue;
      const [a, b, c, d] = [0, 3, 6, 15].map((j) => pos.subarray(9 * i + j, 9 * i + j + 3));
      const w = Math.hypot(b[0] - a[0], b[2] - a[2]);
      if (w < 0.9 || Math.hypot(c[0] - b[0], c[2] - b[2]) < 1 || Math.abs(a[1] - b[1]) > 0.01) continue;
      const mid = (u: Float32Array, v: Float32Array) => [(u[0] + v[0]) / 2, (u[2] + v[2]) / 2];
      floors.push([...mid(a, b), ...mid(c, d), w].map((v) => +v.toFixed(2)));
      i++;
    }
    p.free();
  }
  fs.writeFileSync('src/geometry/life/vestibules.json', '[\n' + floors.map((r) => JSON.stringify(r)).join(',\n') + '\n]\n');
  console.log(floors.length, 'vaulted entrances');
  return !!floors.length;
}

export async function run(what?: string, name?: string): Promise<boolean> {
  if (what === 'passages') return passages();
  if (what === 'houses' && name) return houses(name);
  if (what === 'audit-roofs' && name) {
    const args = process.argv.slice(4);
    return audit(name, (id) => {
      const i = data.buildings.findIndex(b => b.id === id);
      return { ...laid(data.buildings[i].outer as P[]), kind: facades[id]?.kind, model: roofs.models.get(keys[i])! };
    }, args.find(x => x !== '--sheets'), args.includes('--sheets'));
  }
  if ((what === 'roofs' || what === 'check' || what === 'ground') && name && !STREETS[name]) { console.log(`no such file; there are ${Object.keys(STREETS).join(', ')}`); return false; }
  if (what === 'roofs' && name) return heights(name);
  if (what === 'ground' && name) { await layGround(); return ground(name); }
  if (what === 'check') { await layGround(); return check(name); }
  console.log('houses "<street>" | roofs <file> | ground <file> | check [file] | passages');
  return false;
}
