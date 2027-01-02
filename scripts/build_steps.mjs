// Outdoor stairs, ramps and terraces of the landmarks, taken from the models themselves: what somebody who comes from the street can step on, higher
// than the street. Into public/data/steps.bin for src/geometry/steps.ts, and their outlines, which the map of the streets shuts, into
// `raised` of src/geometry/heroes/walks.json.
//   node scripts/build_steps.mjs                          all of PLACES; run it again when stairs change
//   node scripts/build_steps.mjs --look <folder> [key …]   only a file each into the folder
//   node scripts/build_steps.mjs --from <folder>           puts together what is in the folder
import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { deflateRawSync } from 'node:zlib';
import { relief } from './relief.mjs';
import { ORIGIN, RAMPS, SQUARE_FOOT, TURN } from '../src/geometry/heroes/neueBurgSite.ts';
import { openModels } from './walk_models.mjs';

/** Landmarks; `record`: whose base they stand on, if not that of the first they replace; `shut`: circles [x, z, r] nobody gets into, as doors of a hollow model; `top`: highest floor; `west`: only what lies west of this x. */
const PLACES = {
  staatsoper: { record: 'w1039289518', top: 8.12, crop: { x0: -240, z0: 76, x1: -86, z1: 215 } },
  neueBurg: { record: 'w1105055548', top: 3 },
  // Drive under the Johannesgasse porch and the two ramps, including their walls.
  kursalon: { top: 2.4, crop: { x0: 556, z0: 308, x1: 599, z1: 342 } },
  rathaus: { record: 'context-1190', top: 0.7, crop: { x0: -894, z0: -568, x1: -848, z1: -460 } },
  parlament: {}, universitaet: {}, khm: {}, nhm: {}, justizpalast: {}, burgtheater: {}, boerse: {},
  // the bastion behind it has a level of its own
  dominikanerkirche: { west: 670 },
  // the module replaces other buildings as well
  'west/Akademie der bildenden Künste': { record: 'context-161' },
};
/** side of a square; squares of a tile; a step up or down; room over the floor; how far over the street a floor is one of its own; stairs reach down to here; as far as one jumps down */
const RES = 0.125, N = 32, STEP = 0.3, KNEE = 0.38, HEAD = 1.75, OVER = 0.055, DEEP = -8, JUMP = 1.1;
/** codes: street that stays open beside stairs, wall, and from here on centimetres over 20 m under the datum of the model */
const OPEN = 1, WALL = 2, CM = 10, DATUM = 20;
const argv = process.argv.slice(2), look = argv[0] === '--look' ? argv.splice(0, 2)[1] : null, given = argv[0] === '--from' ? argv.splice(0, 2)[1] : null;
const root = process.cwd(), keys = argv.length ? argv : Object.keys(PLACES);
const plain = (key) => `${key.replace(/\W+/g, '_')}.json`;
if (!look) {
  if (argv.length) throw new Error('the file holds all of them: run it without a key');
  await writeAll();
  process.exit(0);
}
const { ground, base } = await relief(root), { model } = await openModels(root);
await mkdir(look, { recursive: true });

for (const key of keys) {
  const { shut = [], top = 14, west = Infinity, record } = PLACES[key], t0 = performance.now();
  // The two fronts of the Neue Burg differ in level by more than a metre.
  // Sample the entire width before importing the model, including the flared ends.
  if (key === 'neueBurg') {
    const feet = {}, c = Math.cos(TURN), s = Math.sin(TURN);
    for (const [name, x, z, w] of [['garden', 0, 58.8, 10.4], ['west', -40.3, 50, 2.7], ['east', 40.3, 50, 2.7], ['square', 0, SQUARE_FOOT, 9.4]]) {
      const levels = Array.from({ length: 41 }, (_, i) => {
        const u = x + (i / 20 - 1) * w;
        return ground(ORIGIN[0] + u * c + z * s, ORIGIN[1] - u * s + z * c) - base(record) + 0.2;
      });
      feet[name] = [Math.min(...levels), Math.max(...levels)].map((v) => +v.toFixed(3));
    }
    for (const { side, sections } of RAMPS) {
      feet[side < 0 ? 'rampWest' : 'rampEast'] = sections.at(-1).map(([u, v]) =>
        +(ground(ORIGIN[0] + u * c + v * s, ORIGIN[1] - u * s + v * c) - base(record) + 0.2).toFixed(3));
    }
    await writeFile(join(root, 'src/geometry/heroes/neueBurgFeet.json'), JSON.stringify(feet) + '\n');
  }
  const { tris, ids, ...bounds } = await model(key, [], true), foot = record ?? [...ids][0];
  // Omit the distant wings and courtyards beyond the two terraces.
  const { x0, z0, x1, z1 } = key === 'neueBurg' ? { x0: -435, z0: 21, x1: -290, z1: 158 } : PLACES[key].crop ?? bounds;
  const w = Math.ceil((x1 - x0) / RES / N) * N, h = Math.ceil((z1 - z0) / RES / N) * N, tw = w / N, th = h / N, size = N * RES;
  /** street outside, where the model stands on a slope */
  const own = base(foot), streets = new Float32Array(w * h).fill(NaN);
  const street = (k) => { if (streets[k] !== streets[k]) streets[k] = ground(x0 + ((k % w) + 0.5) * RES, z0 + (Math.floor(k / w) + 0.5) * RES) - own + 0.2; return streets[k]; };
  // triangles by tile
  const by = Array.from({ length: tw * th }, () => []);
  for (const t of tris) {
    if (Math.min(t[0][1], t[1][1], t[2][1]) > top + 2 || Math.max(t[0][1], t[1][1], t[2][1]) < DEEP) continue;
    const xs = t.map((p) => p[0]), zs = t.map((p) => p[2]);
    const [i0, i1, j0, j1] = [Math.min(...xs) - x0, Math.max(...xs) - x0, Math.min(...zs) - z0, Math.max(...zs) - z0].map((v) => Math.floor(v / size));
    for (let j = Math.max(0, j0); j <= Math.min(th - 1, j1); j++) for (let i = Math.max(0, i0); i <= Math.min(tw - 1, i1); i++) by[j * tw + i].push(t);
  }
  /** floors and everything there is, by square: heights */
  const tiles = new Map();
  const tile = (n) => {
    let q = tiles.get(n);
    if (q) return q;
    q = { floors: Array.from({ length: N * N }, () => []), all: Array.from({ length: N * N }, () => []) };
    const ox = x0 + (n % tw) * size, oz = z0 + Math.floor(n / tw) * size;
    for (const t of by[n]) {
      const [a, b, c] = t, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const nx = u[1] * v[2] - u[2] * v[1], ny = u[2] * v[0] - u[0] * v[2], nz = u[0] * v[1] - u[1] * v[0], l = Math.hypot(nx, ny, nz);
      if (l < 1e-9) continue;
      if (Math.abs(ny) / l > 0.75) {
        const area = u[0] * v[2] - u[2] * v[0];
        const [bx, bz] = [[a[0], b[0], c[0]], [a[2], b[2], c[2]]].map((e, k) => [Math.min(...e), Math.max(...e)].map((m) => (m - (k ? oz : ox)) / RES - 0.5));
        for (let j = Math.max(0, Math.ceil(bz[0])); j <= Math.min(N - 1, bz[1]); j++) for (let i = Math.max(0, Math.ceil(bx[0])); i <= Math.min(N - 1, bx[1]); i++) {
          const px = ox + (i + 0.5) * RES - a[0], pz = oz + (j + 0.5) * RES - a[2], s = (px * v[2] - pz * v[0]) / area, r = (u[0] * pz - u[2] * px) / area;
          if (s < -1e-6 || r < -1e-6 || s + r > 1 + 1e-6) continue;
          const y = a[1] + u[1] * s + v[1] * r;
          q.floors[j * N + i].push(y), q.all[j * N + i].push(y);
        }
        continue;
      }
      // steep: points on what lies in the tile
      let p = t;
      for (const [k, at, side] of [[0, ox, 1], [0, ox + size, -1], [2, oz, 1], [2, oz + size, -1], [1, DEEP, 1], [1, top + 2, -1]]) if ((p = cut(p, k, at, side)).length < 3) break;
      for (let k = 1; k + 1 < p.length; k++) {
        const [A, B, C] = [p[0], p[k], p[k + 1]], m = Math.max(1, Math.ceil(Math.max(dist(A, B), dist(A, C), dist(B, C)) / (RES * 0.8)));
        for (let e = 0; e <= m; e++) for (let g = 0; g + e <= m; g++) {
          const [s, r] = [e / m, g / m], x = A[0] + (B[0] - A[0]) * s + (C[0] - A[0]) * r, y = A[1] + (B[1] - A[1]) * s + (C[1] - A[1]) * r, z = A[2] + (B[2] - A[2]) * s + (C[2] - A[2]) * r;
          const i = Math.min(N - 1, Math.max(0, Math.floor((x - ox) / RES))), j = Math.min(N - 1, Math.max(0, Math.floor((z - oz) / RES)));
          q.all[j * N + i].push(y);
        }
      }
    }
    tiles.set(n, q);
    return q;
  };
  /** the highest floor that one can step on from `from`, or NaN */
  const step = (k, from, street) => {
    const i = k % w, j = (k - i) / w, x = x0 + (i + 0.5) * RES, z = z0 + (j + 0.5) * RES;
    if (x > west || shut.some(([sx, sz, r]) => Math.hypot(x - sx, z - sz) < r)) return NaN;
    const q = tile(Math.floor(j / N) * tw + Math.floor(i / N)), c = (j % N) * N + (i % N), all = q.all[c], low = street(k);
    let best = NaN;
    // what lies under the street is not seen
    for (const y of [low, ...q.floors[c]]) if (y >= low && Math.abs(y - from) <= STEP && y <= top && !(best >= y) && !all.some((o) => o > y + KNEE && o < y + HEAD)) best = y;
    return best;
  };
  const flood = (street) => {
    const at = new Float32Array(w * h).fill(NaN), list = [];
    // of two floors over one another the upper one counts, whichever is found first
    const go = (k, from) => { if (from < at[k] + 1) return; const y = step(k, from, street); if (y === y && !(y < at[k] + 1)) (at[k] = y), list.push(k); };
    for (let i = 0; i < w; i++) for (const k of [i, (h - 1) * w + i]) go(k, street(k));
    for (let j = 0; j < h; j++) for (const k of [j * w, j * w + w - 1]) go(k, street(k));
    for (let n = 0; n < list.length; n++) {
      const k = list[n], i = k % w;
      if (i) go(k - 1, at[k]);
      if (i < w - 1) go(k + 1, at[k]);
      if (k >= w) go(k - w, at[k]);
      if (k < w * (h - 1)) go(k + w, at[k]);
    }
    return at;
  };
  const at = flood(street);
  // stairs that end too high over a sloping street: nobody gets up, but nobody walks through them either
  const level = flood(() => 0.2);
  let lost = 0;
  for (let k = 0; k < at.length; k++) if (!(at[k] > street(k) + OVER) && level[k] > Math.max(0.2, street(k)) + OVER) {
    // On the surveyed terraces only keep routes actually reached from outside.
    if (key !== 'kursalon' && key !== 'neueBurg' && key !== 'burgtheater' && key !== 'staatsoper') at[k] = level[k];
    lost++;
  }
  // where there is room for a body, and parts of some size
  const near = (m, r) => { const d = far(m, w, h); return m.map((_, k) => (d[k] <= r / RES ? 1 : 0)); };
  const high = Uint8Array.from(at, (y, k) => (y > street(k) + OVER ? 1 : 0));
  // The terrain survey sometimes includes the landing itself. Classifying
  // by clearance alone punches a street-shaped hole through a single slab
  // (Justizpalast, OSM 337691245). Follow the model's horizontal surface
  // from its exposed edge across the flush part. Require both floods:
  // the actual relief must still admit a body and the flat-datum pass must
  // see the same floor. Never bridge a wall, a missing slab or a riser.
  const flush = [];
  const connect = (k, y) => {
    if (high[k] || !(Math.abs(at[k] - y) <= OVER && Math.abs(level[k] - y) < 0.005)) return;
    high[k] = 1;
    flush.push(k);
  };
  const spread = (k) => {
    const y = level[k], i = k % w;
    if (!(y > 0.2 + OVER)) return;
    if (i) connect(k - 1, y);
    if (i < w - 1) connect(k + 1, y);
    if (k >= w) connect(k - w, y);
    if (k + w < high.length) connect(k + w, y);
  };
  for (let k = 0; k < high.length; k++) if (high[k] && Math.abs(at[k] - level[k]) < 0.005) spread(k);
  for (let n = 0; n < flush.length; n++) spread(flush[n]);
  if (flush.length) console.log(key, flush.length, 'flush landing samples');
  const core = near(near(high.map((v, k) => (v || at[k] === at[k] ? 0 : 1)), 0.3).map((v, k) => (v || !high[k] ? 0 : 1)), 0.45);
  const raised = high.map((v, k) => v & core[k]);
  let area = 0, most = 0;
  for (const cells of parts(raised, w, h)) {
    if (cells.length * RES * RES < 1.5) { for (const k of cells) raised[k] = 0; continue; }
    area += cells.length * RES * RES;
    for (const k of cells) most = Math.max(most, at[k]);
  }
  // beside them: walls and the open street, unless that lies deep below
  const lowest = (k) => {
    const i = k % w, j = (k - i) / w, R = Math.ceil(0.6 / RES);
    let y = Infinity;
    for (let v = Math.max(0, j - R); v <= Math.min(h - 1, j + R); v++) for (let u = Math.max(0, i - R); u <= Math.min(w - 1, i + R); u++) if (raised[v * w + u]) y = Math.min(y, at[v * w + u]);
    return y;
  };
  const beside = near(raised, 0.6), code = new Uint16Array(w * h);
  for (let k = 0; k < code.length; k++) code[k] = raised[k] ? CM + Math.round((at[k] + DATUM) * 100) : !beside[k] ? 0 : at[k] <= street(k) + OVER && lowest(k) < street(k) + JUMP ? OPEN : WALL;
  // the ground plan for the map: with the walls around, but not the street
  const plan = Uint8Array.from(code, (v) => (v > OPEN ? 1 : 0));
  const raisedRings = outlines(plan, w, h).filter((o) => sum(o) * RES * RES > 1).map((o) => thin(o, 0.12 / RES).map(([i, j]) => [+(x0 + i * RES).toFixed(1), +(z0 + j * RES).toFixed(1)]));
  let [i0, i1, j0, j1] = [w, -1, h, -1];
  for (let k = 0; k < code.length; k++) if (code[k]) { const i = k % w, j = (k - i) / w; (i0 = Math.min(i0, i)), (i1 = Math.max(i1, i)), (j0 = Math.min(j0, j)), (j1 = Math.max(j1, j)); }
  console.log(key.padEnd(36), `${area.toFixed(0)} m², up to ${most.toFixed(2)} m, out of reach ${(lost * RES * RES).toFixed(0)} m²`, 'rings', raisedRings.length, `${((performance.now() - t0) / 1000).toFixed(1)} s`);
  if (i1 < 0) continue;
  const cw = i1 - i0 + 1, ch = j1 - j0 + 1, cells = new Uint16Array(cw * ch);
  for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) cells[j * cw + i] = code[(j + j0) * w + i + i0];
  const e = { key, record: foot, x: +(x0 + i0 * RES).toFixed(3), z: +(z0 + j0 * RES).toFixed(3), res: RES, w: cw, h: ch };
  await writeFile(join(look, plain(key)), JSON.stringify({ ...e, raised: raisedRings, cells: Buffer.from(cells.buffer).toString('base64') }));
}
process.exit(0);

/** the models one after the other, each in a process of its own: together they need too much memory */
async function writeAll() {
  const dir = given ?? (await mkdtemp(join(tmpdir(), 'steps-'))), found = [];
  for (const key of keys) {
    if (!given) process.stdout.write((await promisify(execFile)(process.execPath, ['--max-old-space-size=1700', process.argv[1], '--look', dir, key])).stdout);
    const { raised, cells, ...e } = JSON.parse(await readFile(join(dir, plain(key)), 'utf8')), b = Buffer.from(cells, 'base64');
    found.push([e, new Uint16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), raised]);
  }
  if (!given) await rm(dir, { recursive: true });
  // rows as differences: treads repeat
  const body = Buffer.concat(found.map(([{ w }, c]) => Buffer.from(c.map((v, k) => v - (k >= w ? c[k - w] : 0)).buffer)));
  const head = Buffer.from(JSON.stringify(found.map(([e]) => e))), packed = deflateRawSync(body, { level: 9 }), size = Buffer.alloc(4);
  size.writeUInt32LE(head.length);
  await writeFile(join(root, 'public/data/steps.bin'), Buffer.concat([size, head, packed]));
  const file = join(root, 'src/geometry/heroes/walks.json'), lines = (await readFile(file, 'utf8')).trimEnd().split('\n').slice(1, -1).map((l) => l.replace(/,$/, '')).filter((l) => !l.startsWith('  "steps/'));
  await writeFile(file, `{\n${[...lines, ...found.map(([{ key }, , raised]) => `  ${JSON.stringify(`steps/${key}`)}: ${JSON.stringify({ y: 0.27, open: [], piers: [], raised })}`)].join(',\n')}\n}\n`);
  console.log(`steps.bin ${((4 + head.length + packed.length) / 1024).toFixed(0)} kB`);
}
function dist(a, b) { return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); }
/** part of a polygon on one side of a plane across an axis */
function cut(p, axis, v, side) {
  const out = [];
  for (let i = 0; i < p.length; i++) {
    const [a, b] = [p[i], p[(i + 1) % p.length]], [da, db] = [(a[axis] - v) * side, (b[axis] - v) * side];
    if (da >= 0) out.push(a);
    if (da >= 0 !== db >= 0) { const t = da / (da - db); out.push([0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * t)); }
  }
  return out;
}
/** squares to the nearest that is set */
function far(m, w, h) {
  const d = Float32Array.from(m, (v) => (v ? 0 : 1e6));
  for (let k = 0; k < d.length; k++) { const i = k % w; if (i) d[k] = Math.min(d[k], d[k - 1] + 1); if (k >= w) { d[k] = Math.min(d[k], d[k - w] + 1); if (i) d[k] = Math.min(d[k], d[k - w - 1] + 1.414); if (i < w - 1) d[k] = Math.min(d[k], d[k - w + 1] + 1.414); } }
  for (let k = d.length - 1; k >= 0; k--) { const i = k % w; if (i < w - 1) d[k] = Math.min(d[k], d[k + 1] + 1); if (k < d.length - w) { d[k] = Math.min(d[k], d[k + w] + 1); if (i) d[k] = Math.min(d[k], d[k + w - 1] + 1.414); if (i < w - 1) d[k] = Math.min(d[k], d[k + w + 1] + 1.414); } }
  return d;
}
/** squares that hang together */
function parts(m, w, h) {
  const seen = new Uint8Array(m.length), all = [];
  for (let s = 0; s < m.length; s++) {
    if (!m[s] || seen[s]) continue;
    const list = [s];
    seen[s] = 1;
    for (let q = 0; q < list.length; q++) {
      const k = list[q], i = k % w;
      for (const [ok, o] of [[i > 0, k - 1], [i < w - 1, k + 1], [k >= w, k - w], [k < (h - 1) * w, k + w]]) if (ok && m[o] && !seen[o]) (seen[o] = 1), list.push(o);
    }
    all.push(list);
  }
  return all;
}
/** outlines and holes, along the sides of the squares */
function outlines(m, w, h) {
  const at = (i, j) => (i >= 0 && j >= 0 && i < w && j < h ? m[j * w + i] : 0), next = new Map(), all = [];
  const add = (a, b, c, d) => { const k = b * (w + 1) + a; next.set(k, [...(next.get(k) ?? []), [c, d]]); };
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    if (!at(i, j)) continue;
    if (!at(i, j - 1)) add(i, j, i + 1, j);
    if (!at(i + 1, j)) add(i + 1, j, i + 1, j + 1);
    if (!at(i, j + 1)) add(i + 1, j + 1, i, j + 1);
    if (!at(i - 1, j)) add(i, j + 1, i, j);
  }
  for (const [k, ways] of next) while (ways.length) {
    const ring = [[k % (w + 1), Math.floor(k / (w + 1))]];
    for (let p = ways.pop(); p && p[1] * (w + 1) + p[0] !== k; p = next.get(p[1] * (w + 1) + p[0])?.pop()) ring.push(p);
    all.push(ring);
  }
  return all;
}
function sum(o) { let s = 0; for (let i = 0; i < o.length; i++) { const [a, b] = [o[i], o[(i + 1) % o.length]]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; }
/** leaves out points less than `tol` off the line */
function thin(o, tol) {
  const far = o.reduce((b, p, i) => (Math.hypot(p[0] - o[0][0], p[1] - o[0][1]) > Math.hypot(o[b][0] - o[0][0], o[b][1] - o[0][1]) ? i : b), 0);
  const run = (l) => {
    if (l.length < 3) return l;
    const [a, b] = [l[0], l.at(-1)], len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-9;
    let at = 0, d = tol;
    l.forEach((p, i) => { const e = Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / len; if (e > d) (at = i), (d = e); });
    return at ? [...run(l.slice(0, at + 1)).slice(0, -1), ...run(l.slice(at))] : [a, b];
  };
  return [...run(o.slice(0, far + 1)).slice(0, -1), ...run([...o.slice(far), o[0]]).slice(0, -1)];
}
