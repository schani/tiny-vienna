// Footpaths through the covered walks of the landmarks (`walks`, from build_walks.mjs), tied to the network of public/data/traffic.json at both ends
// and at some arches: reference/landmarks/arkaden/walk.json, which merge_ways.mjs puts into the network.
//   node scripts/build_arcade_ways.mjs && node scripts/merge_ways.mjs     (after changes to walks as well: what was merged before is taken out first)
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { landmarkWalks } from './walks.mjs';

const KEY = 'arkaden';
/** no way of its own: the network leads through already */
const LEAVE = ['west/Burgtor'];
/** step of the raster; metres to the network from an end and from an arch; distance of the arches; what a middle keeps from what the map blocks */
const R = 0.25, END = 50, ARCH = 14, EVERY = 24, KEEP = 0.45;
/** shortest walk of interest */
const LEAST = 9;
const root = process.cwd(), out = join(tmpdir(), `arcade-ways-${process.pid}.mjs`), own = join(root, 'reference/landmarks', KEY);
await build({ stdin: { resolveDir: join(root, 'src'), contents: `export { buildWalkMap } from './geometry/life/walkmap'; export { KEEP_OUT, ROAD } from './geometry/life/grid';` }, bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error' });
const { buildWalkMap, KEEP_OUT, ROAD } = await import(out);
const read = async (f) => JSON.parse(await readFile(f, 'utf8')), json = (n) => read(join(root, 'public/data', n));
const [data, T, statues, ss, rd] = await Promise.all(['innere-stadt.json', 'traffic.json', 'statues.json', 'streetscape.json', 'roads-detail.json'].map(json));

if (Array.isArray(T.waysMerged) && T.waysMerged.includes(KEY)) {
  if (T.waysMerged.at(-1) !== KEY) throw new Error(`${T.waysMerged.at(-1)} was merged after ${KEY}`);
  const old = await read(join(own, 'walk.json'));
  T.walkNodes.length = old.base.nodes;
  T.walkEdges.length -= old.edges.length;
  old.remove.map((at, i) => [at, old.removed[i]]).sort((a, b) => a[0] - b[0]).forEach(([at, e]) => T.walkEdges.splice(at, 0, e));
  if (T.walkEdges.length !== old.base.edges) throw new Error('the network is not the one that walk.json was made for');
  T.waysMerged.pop();
  await writeFile(join(root, 'public/data/traffic.json'), JSON.stringify(T));
}

const all = await landmarkWalks(root);
const grid = buildWalkMap(data, T, statues, ss, rd, Object.values(all));

const base = { nodes: T.walkNodes.length, edges: T.walkEdges.length }, nodes = [], edges = [], uses = [];
/** where new ways meet old ones: edge -> [[metres along it, node]] */
const splits = new Map(), shut = new Map();
const within = (r, x, z) => { let c = false; r.forEach((a, i) => { const b = r[(i + 1) % r.length]; if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) c = !c; }); return c; };
const len = (p) => p.reduce((s, a, i) => (i ? s + Math.hypot(a[0] - p[i - 1][0], a[1] - p[i - 1][1]) : 0), 0);
const cm = ([x, z]) => [+x.toFixed(2), +z.toFixed(2)];
const node = (p) => (nodes.push(cm(p)), base.nodes + nodes.length - 1);

for (const [key, { open }] of Object.entries(all)) {
  if (LEAVE.includes(key)) continue;
  for (const ring of open) {
    const xs = ring.map((p) => p[0]), zs = ring.map((p) => p[1]), x0 = Math.min(...xs) - END - 2, z0 = Math.min(...zs) - END - 2;
    const w = Math.ceil((Math.max(...xs) + END + 2 - x0) / R), h = Math.ceil((Math.max(...zs) + END + 2 - z0) / R), n = w * h;
    const at = (k) => [x0 + ((k % w) + 0.5) * R, z0 + (Math.floor(k / w) + 0.5) * R], cell = ([x, z]) => Math.floor((z - z0) / R) * w + Math.floor((x - x0) / R);
    const free = new Uint8Array(n), drive = new Uint8Array(n), roof = new Uint8Array(n);
    for (let k = 0; k < n; k++) { const [x, z] = at(k); free[k] = grid.free(x, z, KEEP_OUT) ? 1 : 0; drive[k] = !free[k] && grid.free(x, z, KEEP_OUT & ~ROAD) ? 1 : 0; roof[k] = within(ring, x, z) ? 1 : 0; }
    // not along the outer face: `open` reaches out over the kerb
    const deep = far(roof, w, h), room = far(free.map((v, k) => v & roof[k]), w, h), street = far(free.map((v, k) => v | drive[k]), w, h);
    // from end to end: the point furthest from anywhere, and the one furthest from that
    const seed = room.reduce((b, v, k) => (v > room[b] ? k : b), 0);
    const last = (from) => { const { cost } = ways([from], room, w, h, () => 1); let b = from; for (let k = 0; k < n; k++) if (cost[k] < Infinity && cost[k] > cost[b]) b = k; return b; };
    const a = last(seed), b = last(a), middle = (d, k) => (1 + 6 / (0.3 + d * d)) * (deep[k] < 1.1 ? 3 : 1);
    let line = back(ways([a], room, w, h, middle), b).reverse().map(at);
    if (len(line) < LEAST) continue;
    line = thin(line, 0.35);
    // stations: both ends, and arches between them
    const total = len(line), some = Math.max(1, Math.round(total / EVERY)), stops = Array.from({ length: some + 1 }, (_, i) => (total * i) / some);
    // the network around, on its own level and off the carriageways
    const net = new Map();
    T.walkEdges.forEach((e, i) => {
      if (e[2] || e[6] || closed(e)) return;
      let s = 0;
      for (let q = 0; q + 1 < e[5].length; q++) {
        const [p, o] = [e[5][q], e[5][q + 1]], d = Math.hypot(o[0] - p[0], o[1] - p[1]);
        for (let t = 0; t <= d; t += R / 2) {
          const x = p[0] + ((o[0] - p[0]) * t) / (d || 1), z = p[1] + ((o[1] - p[1]) * t) / (d || 1);
          if (x > x0 && z > z0 && x < x0 + w * R && z < z0 + h * R) { const k = cell([x, z]); if (free[k] && !net.has(k)) net.set(k, [i, s + t]); }
        }
        s += d;
      }
    });
    const ties = stops.map((s, i) => {
      const from = cell(along(line, s)), run = ways([from], street, w, h, (d, k) => (1 + 1 / (0.3 + d * d)) * (drive[k] ? 5 : 1)); // over a drive only where it must be
      let best = -1;
      for (const k of net.keys()) if (run.cost[k] < (run.cost[best] ?? Infinity)) best = k;
      if (best < 0) return null;
      const way = thin([along(line, s), ...back(run, best).reverse().slice(1).map(at)], 0.3);
      // back through the walk itself: a dead end
      const inner = Array.from({ length: 20 }, (_, q) => along(way, (len(way) * q) / 19)).filter((p) => within(ring, ...p)).length;
      if (len(way) > 5 && inner > 9) return null;
      return len(way) < (i === 0 || i === some ? END : ARCH) ? { way, to: net.get(best) } : null;
    });
    // one long way over a square is enough
    if (ties[0] && ties[some]) { const [p, q] = [len(ties[0].way), len(ties[some].way)]; if (Math.max(p, q) > 25) ties[p > q ? 0 : some] = null; }
    if (!ties.some(Boolean)) { console.log(key.padEnd(26), 'no way to', at(a).map(Math.round).join(), total.toFixed(0), 'm'); continue; }
    // as many people as beside it; few where it ends in a yard
    const dead = !ties[0] && !ties[some] ? true : len(ties[0]?.way ?? ties[some].way) < 25 && !(ties[0] && ties[some]), beside = Math.max(...ties.filter(Boolean).map((t) => T.walkEdges[t.to[0]][4])), dens = dead ? 0.4 : Math.min(2.5, Math.max(0.7, beside));
    const keep = stops.map((s, i) => i === 0 || i === some || ties[i]).map((v, i) => (v ? i : -1)).filter((i) => i >= 0), ids = new Map(keep.map((i) => [i, node(along(line, stops[i]))]));
    for (let q = 0; q + 1 < keep.length; q++) add(ids.get(keep[q]), ids.get(keep[q + 1]), dens, part(line, stops[keep[q]], stops[keep[q + 1]]), `${key}: lengthwise`);
    for (const i of keep) {
      if (!ties[i]) continue;
      const { way, to: [e, s] } = ties[i], old = T.walkEdges[e], whole = len(old[5]);
      let id = s < 1.5 ? old[0] : whole - s < 1.5 ? old[1] : -1, end = id < 0 ? along(old[5], s) : T.walkNodes[id];
      if (id < 0) {
        const near = (splits.get(e) ?? []).find(([d]) => Math.abs(d - s) < 1.5);
        if (near) [id, end] = [near[1], nodes[near[1] - base.nodes]];
        else splits.set(e, [...(splits.get(e) ?? []), [s, (id = node(end))]]);
      }
      way[way.length - 1] = end;
      if (len(way) > 0.6) add(ids.get(i), id, dens * 0.8, way, `${key}: to the way outside`);
    }
    console.log(key.padEnd(26), `${total.toFixed(0)} m, tied at ${ties.filter(Boolean).length} of ${stops.length}, density ${dens}`);
  }
}
/** as in life/people.ts: a way that leads through a building is not walked */
function closed(e, on = grid) {
  if (on === grid && shut.has(e)) return shut.get(e);
  const l = e[5], d = len(l);
  let run = 0, most = 0;
  for (let s = 0; s <= d; s += 0.5) {
    const [x, z] = along(l, s), [u, v] = along(l, Math.min(d, s + 0.2)), [p, q] = along(l, Math.max(0, s - 0.2)), m = Math.hypot(u - p, v - q) || 1, [fx, fz] = [(u - p) / m, (v - q) / m];
    run = !on.free(x, z, 1) && ![-4, -3, -2, -1, 1, 2, 3, 4].some((o) => on.free(x - fz * o, z + fx * o, KEEP_OUT)) ? run + 0.5 : 0;
    most = Math.max(most, run);
  }
  if (on === grid) shut.set(e, most >= 2);
  return most >= 2;
}
function add(a, b, dens, pts, use) { edges.push([a, b, 0, 0, +dens.toFixed(1), pts.map(cm)]); uses.push(use); }

const remove = [...splits.keys()].sort((a, b) => a - b), removed = remove.map((i) => T.walkEdges[i]);
for (const i of remove) {
  const [a, b, kind, width, dens, pts] = T.walkEdges[i], cuts = [[0, a], ...splits.get(i).sort((p, q) => p[0] - q[0]), [len(pts), b]];
  for (let q = 0; q + 1 < cuts.length; q++) { edges.push([cuts[q][1], cuts[q + 1][1], kind, width, dens, part(pts, cuts[q][0], cuts[q + 1][0]).map(cm)]); uses.push(`way ${i}, divided`); }
}
await mkdir(own, { recursive: true });
const rows = (list) => `[\n${list.map((l) => `    ${JSON.stringify(l)}`).join(',\n')}\n  ]`;
await writeFile(join(own, 'walk.json'), `{
  "about": ${JSON.stringify('Ways through the arcades and passages of the landmarks, written by scripts/build_arcade_ways.mjs for public/data/traffic.json with the ways of schottentor and donaukanal in it. Form as in ../schottentor/walk.json; removed holds the ways as they were.')},
  "base": ${JSON.stringify(base)},
  "nodes": ${rows(nodes)},
  "edges": ${rows(edges)},
  "uses": ${JSON.stringify(uses)},
  "remove": ${JSON.stringify(remove)},
  "removed": ${rows(removed)}
}\n`);
const bare = buildWalkMap(data, T, statues, ss, rd), before = T.walkEdges.filter((e) => !e[2] && !e[6] && !closed(e, bare)).length, now = T.walkEdges.filter((e) => !e[2] && !e[6] && !closed(e)).length;
console.log('ways of the network that are open without the walks', before, 'with them', now);
console.log(nodes.length, 'nodes,', edges.length, 'ways,', remove.length, 'divided');
process.exit(0);

/** metres to the nearest square that is not free */
function far(free, w, h) {
  const d = new Float32Array(w * h), D = Math.SQRT2;
  for (let k = 0; k < d.length; k++) d[k] = free[k] ? 1e6 : 0;
  const see = (k, o, s) => { if (d[o] + s < d[k]) d[k] = d[o] + s; };
  for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const k = j * w + i; see(k, k - 1, 1), see(k, k - w, 1), see(k, k - w - 1, D), see(k, k - w + 1, D); }
  for (let j = h - 2; j > 0; j--) for (let i = w - 2; i > 0; i--) { const k = j * w + i; see(k, k + 1, 1), see(k, k + w, 1), see(k, k + w + 1, D), see(k, k + w - 1, D); }
  return d.map((v) => (v > 1e5 ? 0 : v * R));
}
/** cheapest ways from some squares over what has room; `price` of a metre by the room there */
function ways(from, room, w, h, price) {
  const cost = new Float64Array(w * h).fill(Infinity), prev = new Int32Array(w * h).fill(-1), heap = [];
  const push = (c, k) => { let i = heap.push([c, k]) - 1; while (i && heap[(i - 1) >> 1][0] > heap[i][0]) { const p = (i - 1) >> 1; [heap[i], heap[p]] = [heap[p], heap[i]]; i = p; } };
  const pop = () => { const top = heap[0], end = heap.pop(); if (heap.length) { heap[0] = end; for (let i = 0; ; ) { let s = i; for (const c of [2 * i + 1, 2 * i + 2]) if (c < heap.length && heap[c][0] < heap[s][0]) s = c; if (s === i) break; [heap[i], heap[s]] = [heap[s], heap[i]]; i = s; } } return top; };
  for (const k of from) (cost[k] = 0), push(0, k);
  while (heap.length) {
    const [c, k] = pop();
    if (c > cost[k]) continue;
    const i = k % w;
    if (i < 1 || i > w - 2 || k < w || k >= w * (h - 1)) continue;
    for (const [o, s] of [[k - 1, 1], [k + 1, 1], [k - w, 1], [k + w, 1], [k - w - 1, Math.SQRT2], [k - w + 1, Math.SQRT2], [k + w - 1, Math.SQRT2], [k + w + 1, Math.SQRT2]]) {
      if (room[o] < KEEP) continue;
      const v = c + s * R * price(room[o], o);
      if (v < cost[o] - 1e-6) (cost[o] = v), (prev[o] = k), push(v, o);
    }
  }
  return { cost, prev };
}
function back({ prev }, k) { const p = [k]; while (prev[k] >= 0) p.push((k = prev[k])); return p; }
function along(p, s) {
  for (let i = 0; i + 1 < p.length; i++) { const d = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]); if (s <= d) return [p[i][0] + ((p[i + 1][0] - p[i][0]) * s) / (d || 1), p[i][1] + ((p[i + 1][1] - p[i][1]) * s) / (d || 1)]; s -= d; }
  return p.at(-1);
}
/** a line between two places on it */
function part(p, a, b) {
  const mid = [];
  let s = 0;
  p.forEach((q, i) => { if (i) s += Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]); if (s > a + 0.05 && s < b - 0.05) mid.push(q); });
  return [along(p, a), ...mid, along(p, b)];
}
function thin(l, tol) {
  if (l.length < 3) return l;
  const [a, b] = [l[0], l.at(-1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-9;
  let at = 0, most = tol;
  l.forEach((p, i) => { const e = Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / d; if (e > most) (at = i), (most = e); });
  return at ? [...thin(l.slice(0, at + 1), tol).slice(0, -1), ...thin(l.slice(at), tol)] : [a, b];
}
