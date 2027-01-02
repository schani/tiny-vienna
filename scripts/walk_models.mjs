// The models of the landmarks as somebody on foot meets them: walls between knee and head, floors, what has a roof, and what can be reached from
// the street. For survey_walks.mjs and build_walks.mjs.
import { existsSync, rmSync } from 'node:fs';
import { mkdtemp, readFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

/** side of a square, height of the paving, radius of a body */
const RES = 0.1, STREET = 0.2, BODY = 0.4;
/** a wall stands between these heights over the floor */
const KNEE = 0.45, HEAD = 1.75;
/** what is higher than this over the street covers nobody */
const ROOF = 20;

/** as in src/geometry/heroWorks.ts */
const HEROES = { staatsoper: 'staatsoperAndAlbertina#buildStaatsoperAndAlbertina', hofburg: 'hofburgComplex#buildHofburgComplex', neueBurg: 'neueBurg#buildNeueBurg', churches: 'viennaChurches#buildViennaChurches', iconic: 'iconicBuildings#buildIconicBuildings', inner: 'landmarksInner#buildLandmarksInner', west: 'landmarksWest#buildLandmarksWest', east: 'landmarksEast#buildLandmarksEast' };

/** stands for any picture that a model paints; all the same */
const PIXELS = new Uint8ClampedArray(4 << 20);
const any = () => new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 1 : k === 'data' ? PIXELS : any()), apply: () => any(), set: () => true });

export function mockCanvas() {
  globalThis.document ??= { createElement: () => any(), createElementNS: () => any() };
  globalThis.OffscreenCanvas ??= function () { return any(); };
}

export async function openModels(root, plugins = []) {
  mockCanvas();
  const json = async (n) => JSON.parse(await readFile(join(root, 'public/data', n), 'utf8'));
  const [data, roads, meta] = await Promise.all(['innere-stadt.json', 'roads-detail.json', 'context-meta.json'].map(json));
  const tmp = await mkdtemp(join(tmpdir(), 'walks-'));
  // 45 MB at each run: a day of checks left gigabytes behind
  process.on('exit', () => rmSync(tmp, { recursive: true, force: true }));
  const load = async (name, contents) => {
    const outfile = join(tmp, `${name.replace(/\W+/g, '_')}.mjs`);
    await build({ plugins, stdin: { resolveDir: join(root, 'src/geometry'), contents }, bundle: true, format: 'esm', platform: 'node', outfile, logLevel: 'error' });
    return import(outfile);
  };
  const { contextRecords } = await load('context', `export { contextRecords } from './context';`);
  const all = [...data.buildings, ...contextRecords(roads.context, meta)];
  const dir = join(root, 'src/geometry/landmarks');
  const city = {
    data, roads, all,
  };

  /** the group a module makes, and the records it stands for */
  async function raw(key) {
    const own = existsSync(join(dir, `${key}.ts`));
    const [name, only] = key.split('/'), [file, fn] = own ? [] : HEROES[name].split('#');
    const { make } = await load(own ? key : name, own ? `export { default as make } from './landmarks/${key}';` : `export { ${fn} as make } from './heroes/${file}';`);
    const { group, skipIds, skipPredicate } = make({ ...data, buildings: own ? all : data.buildings }, only);
    const ids = new Set([...skipIds, ...(own ? JSON.parse(await readFile(join(dir, `${key}.json`), 'utf8')).replaces : [])]);
    group.updateMatrixWorld(true);
    return { group, ids, skipPredicate };
  }

  /** `yards`: points in yards that no way leads to in the model; `only3d`: nothing but the triangles up to ROOF */
  async function model(key, yards = [], only3d = false, head = HEAD) {
    const { group, ids, skipPredicate } = await raw(key);
    // triangles that come near the ground, and those over it
    const some = [];
    let part = new Float32Array(9 << 14), used = 0;
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    const t = new Float64Array(9);
    group.traverse((o) => {
      const p = o.geometry?.attributes.position, idx = o.geometry?.index;
      if (!p || !o.visible) return;
      const many = o.isInstancedMesh ? o.count : 1, e = o.matrixWorld.elements;
      for (let q = 0; q < many; q++) {
        const f = o.isInstancedMesh ? mul(e, o.instanceMatrix.array.subarray(q * 16, q * 16 + 16)) : e;
        const n = idx ? idx.count : p.count, xyz = p.array, step = p.isInterleavedBufferAttribute || p.normalized ? 0 : p.itemSize, id = idx?.array;
        for (let i = 0; i + 2 < n; i += 3) {
          let low = Infinity;
          for (let v = 0; v < 3; v++) {
            const k = id ? id[i + v] : i + v, [x, y, z] = step ? [xyz[k * step], xyz[k * step + 1], xyz[k * step + 2]] : [p.getX(k), p.getY(k), p.getZ(k)];
            (t[v * 3] = f[0] * x + f[4] * y + f[8] * z + f[12]), (t[v * 3 + 1] = f[1] * x + f[5] * y + f[9] * z + f[13]), (t[v * 3 + 2] = f[2] * x + f[6] * y + f[10] * z + f[14]);
            if (t[v * 3 + 1] < low) low = t[v * 3 + 1];
          }
          if (low > ROOF) continue;
          if (used === part.length) some.push(part), (part = new Float32Array(9 << 14)), (used = 0);
          part.set(t, used), (used += 9);
          for (let v = 0; v < 9; v += 3) if (t[v + 1] < 12) (x0 = Math.min(x0, t[v])), (x1 = Math.max(x1, t[v])), (z0 = Math.min(z0, t[v + 2])), (z1 = Math.max(z1, t[v + 2]));
        }
      }
    });
    some.push(part.subarray(0, used));
    const tris = { *[Symbol.iterator]() { for (const p of some) for (let i = 0; i < p.length; i += 9) yield [[p[i], p[i + 1], p[i + 2]], [p[i + 3], p[i + 4], p[i + 5]], [p[i + 6], p[i + 7], p[i + 8]]]; } };
    group.traverse((o) => o.geometry?.dispose());
    (x0 -= 4), (z0 -= 4), (x1 += 4), (z1 += 4);
    if (only3d) return { x0, z0, x1, z1, tris, ids };
    const w = Math.ceil((x1 - x0) / RES), h = Math.ceil((z1 - z0) / RES), n = w * h;
    const wall = new Uint8Array(n), cover = new Uint8Array(n), floor = new Float32Array(n).fill(STREET);
    // floors first: walls count from the floor there
    for (const t of tris) {
      const up = Math.abs((t[1][0] - t[0][0]) * (t[2][2] - t[0][2]) - (t[1][2] - t[0][2]) * (t[2][0] - t[0][0]));
      if (up < 1e-5) continue;
      const low = Math.min(t[0][1], t[1][1], t[2][1]), high = Math.max(t[0][1], t[1][1], t[2][1]);
      if (low > 2.2) { if (low < ROOF) fill(t, w, h, x0, z0, (k) => (cover[k] = 1)); }
      else if (high < 0.6 && high > 0) fill(t, w, h, x0, z0, (k, y) => (floor[k] = Math.max(floor[k], y)));
    }
    const [a, b] = [STREET + KNEE, STREET + head];
    for (const t of tris) {
      const p = cut(cut(t, a, 1), b, -1);
      if (p.length < 2) continue;
      // edges and what is between them, a square apart
      for (let i = 0; i < p.length; i++) line(p[i], p[(i + 1) % p.length], w, h, x0, z0, wall);
      for (let i = 1; i + 1 < p.length; i++) fill([p[0], p[i], p[i + 1]], w, h, x0, z0, (k) => (wall[k] = 1));
    }
    // the houses around
    const others = new Uint8Array(n);
    for (const b of all) {
      if (b.minH > 2.5 || !b.h || ids.has(b.id) || skipPredicate?.(b) || !b.outer.some(([x, z]) => x > x0 - 60 && x < x1 + 60 && z > z0 - 60 && z < z1 + 60)) continue;
      inside([b.outer, ...(b.holes ?? [])], w, h, x0, z0, (k) => (others[k] = wall[k] = 1));
    }
    // middle of a body, let in from the edge of the picture
    const near = grow(wall, w, h, BODY / RES), seen = new Uint8Array(n), list = [];
    const put = (k) => { if (!near[k] && !seen[k]) (seen[k] = 1), list.push(k); };
    for (let i = 0; i < w; i++) put(i), put((h - 1) * w + i);
    for (let j = 0; j < h; j++) put(j * w), put(j * w + w - 1);
    const spread = () => { while (list.length) {
      const k = list.pop(), i = k % w;
      if (i) put(k - 1);
      if (i < w - 1) put(k + 1);
      if (k >= w) put(k - w);
      if (k < n - w) put(k + w);
    } };
    spread();
    for (const [x, z] of yards) put(Math.floor((z - z0) / RES) * w + Math.floor((x - x0) / RES));
    spread();
    const reach = grow(seen, w, h, BODY / RES);
    for (let k = 0; k < n; k++) if (wall[k]) reach[k] = 0;
    return { w, h, x0, z0, RES, wall, cover, floor, reach, stand: seen, others, tris };
  }
  return { tmp, load, model, raw, city };
}

const mul = (a, b) => Array.from({ length: 16 }, (_, k) => { const [c, r] = [k >> 2, k & 3]; return a[r] * b[c * 4] + a[r + 4] * b[c * 4 + 1] + a[r + 8] * b[c * 4 + 2] + a[r + 12] * b[c * 4 + 3]; });
/** part of a polygon over (side 1) or under (side -1) a height */
function cut(p, y, side) {
  const out = [];
  for (let i = 0; i < p.length; i++) {
    const [a, b] = [p[i], p[(i + 1) % p.length]], [da, db] = [(a[1] - y) * side, (b[1] - y) * side];
    if (da >= 0) out.push(a);
    if (da >= 0 !== db >= 0) { const t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, y, a[2] + (b[2] - a[2]) * t]); }
  }
  return out;
}
function fill([a, b, c], w, h, x0, z0, put) {
  const [ax, az, bx, bz, cx, cz] = [(a[0] - x0) / RES, (a[2] - z0) / RES, (b[0] - x0) / RES, (b[2] - z0) / RES, (c[0] - x0) / RES, (c[2] - z0) / RES];
  const area = (bx - ax) * (cz - az) - (bz - az) * (cx - ax);
  if (Math.abs(area) < 1e-9) return;
  const i0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 0.5)), i1 = Math.min(w - 1, Math.floor(Math.max(ax, bx, cx) - 0.5));
  const j0 = Math.max(0, Math.ceil(Math.min(az, bz, cz) - 0.5)), j1 = Math.min(h - 1, Math.floor(Math.max(az, bz, cz) - 0.5));
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const x = i + 0.5, z = j + 0.5, u = ((x - ax) * (cz - az) - (z - az) * (cx - ax)) / area, v = ((bx - ax) * (z - az) - (bz - az) * (x - ax)) / area;
    if (u >= -1e-6 && v >= -1e-6 && u + v <= 1 + 1e-6) put(j * w + i, a[1] + (b[1] - a[1]) * u + (c[1] - a[1]) * v);
  }
}
function line(a, b, w, h, x0, z0, into) {
  const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / (RES / 2)));
  for (let k = 0; k <= n; k++) {
    const i = Math.floor((a[0] + ((b[0] - a[0]) * k) / n - x0) / RES), j = Math.floor((a[2] + ((b[2] - a[2]) * k) / n - z0) / RES);
    if (i >= 0 && j >= 0 && i < w && j < h) into[j * w + i] = 1;
  }
}
/** squares in a ring and out of its holes */
export function inside(rings, w, h, x0, z0, put) {
  const zs = rings[0].map((p) => p[1]), xs = [];
  for (let j = Math.max(0, Math.floor((Math.min(...zs) - z0) / RES)); j < Math.min(h, (Math.max(...zs) - z0) / RES); j++) {
    const z = z0 + (j + 0.5) * RES;
    xs.length = 0;
    for (const r of rings) r.forEach((a, k) => { const b = r[(k + 1) % r.length]; if (a[1] <= z !== b[1] <= z) xs.push(a[0] + ((z - a[1]) / (b[1] - a[1])) * (b[0] - a[0])); });
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2) for (let i = Math.max(0, Math.ceil((xs[k] - x0) / RES - 0.5)); i < w && x0 + (i + 0.5) * RES < xs[k + 1]; i++) put(j * w + i);
  }
}
/** everything within r squares of what is set */
export function grow(from, w, h, r) {
  const out = new Uint8Array(from.length), R = Math.floor(r), spans = Array.from({ length: 2 * R + 1 }, (_, d) => Math.floor(Math.sqrt(r * r - (d - R) ** 2)));
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const k = j * w + i;
    // only the rim of an area reaches further
    if (!from[k]) continue;
    out[k] = 1;
    if (i && j && i < w - 1 && j < h - 1 && from[k - 1] && from[k + 1] && from[k - w] && from[k + w]) continue;
    for (let d = -R; d <= R; d++) {
      const q = j + d;
      if (q < 0 || q >= h) continue;
      out.fill(1, q * w + Math.max(0, i - spans[d + R]), q * w + Math.min(w - 1, i + spans[d + R]) + 1);
    }
  }
  return out;
}
