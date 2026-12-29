/**
 * Four finenesses of every car baked by bake.py, packed for the page: public/data/vehicles.bin has the coarse two of all of them, vehicles/<name>.bin
 * the finer two of one. Their sizes go into src/geometry/life/carSizes.json.
 *
 *   node scripts/vehicles/shapes.mjs [name ...]
 *
 * File: length of the head, head as JSON, then the blocks in the code of meshoptimizer. Corners as in `pack` of bake.py.
 */
import { MeshoptEncoder as E, MeshoptSimplifier as S } from 'meshoptimizer';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';

await Promise.all([E.ready, S.ready]);
const WORK = `${homedir()}/.cache/tw-scratch/vehicles/`, OUT = new URL('../../public/data/', import.meta.url).pathname;
const SIZE = 20, PAINT = 1, GLASS = 2, COVER = 3, SHADE = 10, BEAM = 13, HEAD = 4, TAIL = 5, HALO = 14;
/** triangles wanted, error allowed in metres, the same for what is behind glass (share of the triangles, error), whether panes are closed */
const LODS = [
  { most: 34000, error: 0.0008, inner: 0.3, slack: 0.006 },
  { most: 7000, error: 0.005, inner: 0.16, slack: 0.03 },
  { most: 2200, error: 0.014, inner: 0, slack: 1, closed: true },
  { most: 420, error: 0.07, inner: 0, slack: 1, closed: true },
];
const bytes = (f) => { const b = readFileSync(WORK + f); return b.buffer.slice(b.byteOffset, b.byteOffset + b.length); };

function load(name) {
  const head = JSON.parse(readFileSync(`${WORK}${name}.json`)), raw = new Uint8Array(bytes(`${name}.v`)), index = new Uint32Array(bytes(`${name}.f`)), inside = new Uint8Array(bytes(`${name}.i`));
  const n = raw.length / SIZE, v = new DataView(raw.buffer), pos = new Float32Array(n * 3), att = new Float32Array(n * 8), kind = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const o = i * SIZE;
    for (let k = 0; k < 3; k++) pos[i * 3 + k] = v.getInt16(o + 2 * k, true) / 1e4;
    kind[i] = raw[o + 7];
    let x = v.getInt16(o + 8, true) / 32752, y = v.getInt16(o + 10, true) / 32752;
    const z = 1 - Math.abs(x) - Math.abs(y), t = Math.max(-z, 0);
    x += x >= 0 ? -t : t; y += y >= 0 ? -t : t;
    const l = Math.hypot(x, y, z);
    att.set([x / l, y / l, z / l, raw[o + 12] / 255, raw[o + 13] / 255, raw[o + 14] / 255, raw[o + 15] / 255, kind[i]], i * 8);
  }
  // within reach of a lamp cover
  const boxes = [], lamp = new Uint8Array(n);
  for (const [sx, sz] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
    const b = [9, 9, 9, -9, -9, -9];
    for (let i = 0; i < n; i++) if (kind[i] === COVER && pos[i * 3] * sx > 0 && pos[i * 3 + 2] * sz > 0 && pos[i * 3 + 1] > 0.5) for (let k = 0; k < 3; k++) { b[k] = Math.min(b[k], pos[i * 3 + k]); b[k + 3] = Math.max(b[k + 3], pos[i * 3 + k]); }
    boxes.push(b);
  }
  for (let i = 0; i < n; i++) if (boxes.some((b) => [0, 1, 2].every((k) => pos[i * 3 + k] > b[k] - 0.03 && pos[i * 3 + k] < b[k + 3] + 0.03))) lamp[i] = 1;
  return { head, raw, index, inside, pos, att, kind, n, lamp };
}

// the last: lamps, tyres and paint never run into each other
const WEIGHTS = [0.6, 0.6, 0.6, 0.35, 0.35, 0.35, 0.3, 3];
/** fewer triangles, until there are `most` or the error is reached; `error` in metres */
function thin({ pos, att, n }, index, most, error, flags = []) {
  if (index.length / 3 <= most && error <= 0) return index;
  const scale = S.getScale(pos, 3);
  // many small parts need more error than one skin
  for (let e = error; ; e *= 1.4) {
    const out = S.simplifyWithAttributes(index, pos, 3, att, 8, WEIGHTS, null, Math.min(index.length, Math.floor(most) * 3), e / scale, ['Prune', 'Permissive', ...flags])[0];
    if (out.length / 3 < most * 1.1 || e > error * 8) return out;
  }
}

const pick = (index, test) => { const out = []; for (let t = 0; t < index.length; t += 3) if (test(t / 3, index[t])) out.push(index[t], index[t + 1], index[t + 2]); return new Uint32Array(out); };

function lod(m, { most, error, inner, slack, closed }) {
  const clear = (i) => m.kind[i] === GLASS || (m.kind[i] === COVER && !closed);
  if (closed) {
    // covers in front are left out, those behind become the lamps under them
    const raw = m.raw.slice(), kind = m.kind.slice(), att = m.att.slice();
    for (let i = 0; i < m.n; i++) if (kind[i] === COVER && m.pos[i * 3 + 2] < 0) {
      kind[i] = raw[i * SIZE + 7] = TAIL;
      [92, 14, 18, 255, 40, 0].forEach((v, k) => { raw[i * SIZE + 12 + k] = v; if (k < 4) att[i * 8 + 3 + k] = v / 255; });
      att[i * 8 + 7] = TAIL;
    }
    m = { ...m, raw, kind, att, index: pick(m.index, (_t, i) => kind[i] !== COVER), inside: m.inside.filter((_v, t) => kind[m.index[t * 3]] !== COVER) };
  }
  const own = [
    pick(m.index, (t, i) => !m.inside[t] && !clear(i)),
    pick(m.index, (t, i) => m.inside[t] && !clear(i)),
    pick(m.index, (_t, i) => clear(i)),
  ];
  // lamps are what one looks at first: up close they keep their curves
  const near = error < 0.002, lamp = (i) => near && m.lamp[i], skin = (i) => near && m.kind[i] === PAINT && !m.lamp[i], rest = pick(own[0], (_t, i) => !lamp(i) && !skin(i));
  // and the skin mirrors every flaw
  const lamps = join(thin(m, pick(own[0], (_t, i) => lamp(i)), most * 0.2, 0.0002), thin(m, pick(own[0], (_t, i) => skin(i)), most * 0.5, 0.0002));
  const outer = join(thin(m, rest, Math.max(most * 0.3, most * (1 - inner) * 0.94 - lamps.length / 3), error), lamps), within = inner ? thin(m, own[1], most * inner, slack) : new Uint32Array(0), panes = thin(m, own[2], most * 0.06 + 60, error);
  // far away the panes are part of the body
  const solid = join(outer, within, ...(closed ? [panes] : [])), glass = closed ? new Uint32Array(0) : panes;
  return finish(m, solid, glass, shade(m.head.shade, closed ? 2 : 1, m), closed ? core(m, most > 1000 ? 14 : 6) : null);
}
const join = (...all) => { const out = new Uint32Array(all.reduce((s, a) => s + a.length, 0)); let at = 0; for (const a of all) { out.set(a, at); at += a.length; } return out; };

/** Something dark inside the body: skins this coarse gape at the edges, and nobody may see the street through them. */
function core(m, parts) {
  if (m.head.half < 0.3) return null;
  const { lo, hi, track, R, front, rear } = m.head, z0 = lo[2] + 0.16, z1 = hi[2] - 0.16, corners = [], index = [];
  const among = (test, of, none) => { let best = -9; for (let i = 0; i < m.n; i++) if (!m.raw[i * SIZE + 6] && test(m.pos[i * 3], m.pos[i * 3 + 1], m.pos[i * 3 + 2])) best = Math.max(best, of(m.pos[i * 3], m.pos[i * 3 + 1])); return best < -8 ? none : best; };
  for (let k = 0; k < parts; k++) {
    const z = z0 + ((z1 - z0) * k) / (parts - 1), arch = Math.min(Math.abs(z - front), Math.abs(z - rear)) < R + 0.12;
    const slices = [-0.1, 0, 0.1].map((d) => z + d);
    const top = Math.min(...slices.flatMap((c) => [0, 0.2, 0.4, 0.6].map((at) => among((x, _y, q) => Math.abs(Math.abs(x) - at) < 0.1 && Math.abs(q - c) < 0.09, (_x, y) => y, 0.7)))) - 0.09;
    const wide = (y) => Math.max(0.05, Math.min(...slices.map((c) => among((x, h, q) => Math.abs(q - c) < 0.09 && Math.abs(h - y) < 0.1 && Math.abs(x) < m.head.half, (x) => Math.abs(x), 0.5))) - 0.06);
    const belt = Math.min(0.86, top - 0.05), wheel = 2 * R + 0.06;
    const ring = [[0.24, 0], [Math.min(wheel, belt - 0.04), 0], [Math.min(wheel, belt - 0.04) + 0.02, 1], [belt, 1], [top, 1]].map(([y, over], n) => [n === 4 ? Math.max(0.05, wide(y - 0.03) - 0.16) : arch && !over ? Math.min(wide(y), track - 0.16) : wide(y), y]);
    for (const [w, y] of [...ring, ...ring.map(([w, y]) => [-w, y]).reverse()]) {
      const b = new DataView(new ArrayBuffer(SIZE));
      [w, y, z].forEach((v, a) => b.setInt16(a * 2, Math.round(v * 1e4), true));
      b.setInt16(10, 32752, true);
      [5, 5, 6, 30, 230].forEach((v, a) => b.setUint8(12 + a, v));
      corners.push(new Uint8Array(b.buffer));
    }
  }
  const N = 10;
  for (let k = 0; k + 1 < parts; k++) for (let a = 0; a < N; a++) { const p = k * N + a, q = k * N + ((a + 1) % N); index.push(p, q, q + N, p, q + N, p + N); }
  for (const k of [0, parts - 1]) for (let a = 1; a + 1 < N; a++) index.push(k * N, k * N + (k ? a : a + 1), k * N + (k ? a + 1 : a));
  // seen from outside whichever way round they are
  return { corners, index };
}

/** The dark on the road under a car: a grid of corners, `step` of the baked ones apart; those where nothing is dark are left out. */
function shade({ x, z, nx, nz, open }, step, m) {
  const corners = [], index = [], at = new Map(), xs = [], zs = [];
  for (let i = 0; i < nx; i += step) xs.push(i);
  for (let j = 0; j < nz; j += step) zs.push(j);
  if (xs.at(-1) !== nx - 1) xs.push(nx - 1);
  if (zs.at(-1) !== nz - 1) zs.push(nz - 1);
  const dark = (i, j) => (i === 0 || j === 0 || i === nx - 1 || j === nz - 1 ? 0 : Math.max(0, 0.97 - open[j * nx + i]));
  const corner = (i, j) => {
    const key = j * nx + i;
    if (!at.has(key)) {
      at.set(key, corners.length);
      const b = new DataView(new ArrayBuffer(SIZE));
      [x[0] + ((x[1] - x[0]) * i) / (nx - 1), 0.012, z[0] + ((z[1] - z[0]) * j) / (nz - 1)].forEach((v, k) => b.setInt16(k * 2, Math.round(v * 1e4), true));
      b.setUint8(7, SHADE);
      b.setInt16(10, 32752, true);
      b.setUint8(15, Math.round(dark(i, j) * 255));
      corners.push(new Uint8Array(b.buffer));
    }
    return at.get(key);
  };
  for (let b = 0; b + 1 < zs.length; b++) for (let a = 0; a + 1 < xs.length; a++) {
    const [i, k, j, l] = [xs[a], xs[a + 1], zs[b], zs[b + 1]];
    if (Math.max(dark(i, j), dark(k, j), dark(i, l), dark(k, l)) < 0.02) continue;
    index.push(corner(i, j), corner(i, l), corner(k, l), corner(i, j), corner(k, l), corner(k, j));
  }
  // light of the lamps, seven times smaller than it will be
  const put = (px, pz) => { const b = new DataView(new ArrayBuffer(SIZE)); [px, 0.03, pz].forEach((v, k) => b.setInt16(k * 2, Math.round(v * 1e4), true)); b.setUint8(7, BEAM); b.setInt16(10, 32752, true); return corners.push(new Uint8Array(b.buffer)) - 1; };
  for (let k = 0, last; k < 6; k++) {
    const pz = (z[1] - 0.3 + 20 * (k / 5) ** 1.5) / 7, w = (2.2 + 0.7 * k) / 7, row = [put(-w, pz), put(w, pz)];
    if (last) index.push(last[0], row[0], row[1], last[0], row[1], last[1]);
    last = row;
  }
  // a glow round every lamp: four corners in one place, set apart on the screen
  for (const [kind, end] of [[HEAD, 1], [TAIL, -1]]) for (const side of m.head.half < 0.5 ? [0] : [1, -1]) {
    const at = [0, 0, 0];
    let n = 0;
    for (let i = 0; i < m.n; i++) if (m.kind[i] === kind && (side ? m.pos[i * 3] * side > 0.3 && m.pos[i * 3 + 1] > 0.5 && m.pos[i * 3 + 1] < 1.3 && m.pos[i * 3 + 2] * end > 1.2 : m.pos[i * 3 + 2] * end > 0.2)) { n++; for (let k = 0; k < 3; k++) at[k] += m.pos[i * 3 + k]; }
    if (!n) { console.log(`${m.head.name}: no lamps of kind ${kind}`); continue; }
    const c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => {
      const v = new DataView(new ArrayBuffer(SIZE));
      at.forEach((p, k) => v.setInt16(k * 2, Math.round((p / n) * 1e4), true));
      v.setUint8(7, end > 0 ? HALO : HALO + 1);
      v.setInt16(8, a * 32752, true);
      v.setInt16(10, b * 32752, true);
      return corners.push(new Uint8Array(v.buffer)) - 1;
    });
    index.push(c[0], c[1], c[2], c[0], c[2], c[3]);
  }
  return { corners, index };
}

/** corners in the order of their first use, solid triangles before the clear ones */
function finish(m, solid, glass, under, inner) {
  const a = join(solid, glass), order = new Map(), index = new Uint32Array(a.length);
  // triangles in an order that suits the cache, both parts by themselves
  const tidy = (part) => { if (!part.length) return part; const copy = new Uint32Array(part), [remap] = E.reorderMesh(copy, true, true), back = new Uint32Array(m.n).fill(0xffffffff); part.forEach((v) => { if (remap[v] !== 0xffffffff) back[remap[v]] = v; }); return copy.map((v) => back[v]); };
  const s = tidy(solid), g = tidy(glass), all = join(s, g);
  all.forEach((v, k) => { if (!order.has(v)) order.set(v, order.size); index[k] = order.get(v); });
  const n = order.size, kern = inner?.corners ?? [], count = n + under.corners.length + kern.length, corners = new Uint8Array(count * SIZE);
  for (const [v, k] of order) corners.set(m.raw.subarray(v * SIZE, v * SIZE + SIZE), k * SIZE);
  under.corners.forEach((c, k) => corners.set(c, (n + k) * SIZE));
  kern.forEach((c, k) => corners.set(c, (n + under.corners.length + k) * SIZE));
  // spokes that ran into one are as dark as they were with the gaps between them
  if (inner) for (let k = 0; k < n; k++) { const o = k * SIZE; if ((corners[o + 6] === 1 || corners[o + 6] === 2) && corners[o + 17] > 60) { for (let c = 12; c < 15; c++) corners[o + c] *= 0.6; corners[o + 16] = Math.max(corners[o + 16], 110); corners[o + 17] = 90; } }
  const first = n + under.corners.length, black = new Uint32Array((inner?.index ?? []).map((k) => k + first));
  // the road comes before the panes
  const full = join(index.subarray(0, s.length), black, new Uint32Array(under.index.map((k) => k + n)), index.subarray(s.length));
  return { corners, index: count < 65536 ? new Uint16Array(full) : full, count, solid: s.length + black.length, glass: g.length + under.index.length };
}

function pack(file, parts) {
  const notes = [], blocks = [];
  let at = 0;
  const add = (b) => { const o = at; blocks.push(b); at += (b.length + 3) & ~3; return [o, b.length]; };
  for (const { name, info, lods } of parts) notes.push({ name, ...info, lods: lods.map((l) => ({ count: l.count, solid: l.solid, clear: l.glass, v: add(E.encodeVertexBuffer(l.corners, l.count, SIZE)), i: add(E.encodeIndexBuffer(new Uint8Array(l.index.buffer), l.index.length, l.index.BYTES_PER_ELEMENT)) })) });
  let head = JSON.stringify(notes);
  head += ' '.repeat((4 - (Buffer.byteLength(head) & 3)) & 3);
  const h = Buffer.from(head), out = Buffer.alloc(4 + h.length + at);
  out.writeUInt32LE(h.length, 0);
  h.copy(out, 4);
  let o = 4 + h.length;
  for (const b of blocks) { out.set(b, o); o += (b.length + 3) & ~3; }
  writeFileSync(file, out);
  return out.length;
}

const names = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync(WORK).filter((f) => f.endsWith('.json') && f !== 'coarse.json').map((f) => f.slice(0, -5)).sort();
mkdirSync(`${OUT}vehicles`, { recursive: true });
const all = [], SIZES = new URL('../../src/geometry/life/carSizes.json', import.meta.url).pathname, sizes = existsSync(SIZES) ? JSON.parse(readFileSync(SIZES)) : {};
for (const name of names) {
  const m = load(name), lods = LODS.map((l) => lod(m, l));
  const near = pack(`${OUT}vehicles/${name}.bin`, [{ name, info: {}, lods: lods.slice(0, 2) }]);
  const { front, rear, R, track, half, lo, hi } = m.head, short = (v) => +v.toFixed(3);
  sizes[name] = { front: short(front), rear: short(rear), R: short(R), track: short(track), half: short(half ?? hi[0] - 0.12), lo: lo.map(short), hi: hi.map(short) };
  all.push({ name, info: {}, lods: lods.slice(2) });
  console.log(name, lods.map((l) => `${(l.solid + l.glass) / 3} (${l.glass / 3}) / ${l.count}`).join(' | '), 'near', near);
}
writeFileSync(SIZES, `${JSON.stringify(sizes).replace(/\},/g, '},\n')}\n`);
if (!process.argv[2] || !existsSync(`${OUT}vehicles.bin`)) console.log('coarse', pack(`${OUT}vehicles.bin`, all));
