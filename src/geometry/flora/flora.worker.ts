import { maybeGunzip, need } from '../../need';
import { half, squeeze } from '../../render/squeeze';
import { fold, JOINT, LONGEST, packJoints, POINT, REACH, SHOOT, stemScale, THICKEST, WIDE, type Model } from './format';

/** Unpacks the grown trees into lists that the shaders read, and their pictures into blocks for the graphics card. */

export type Ask = { trees: string; models?: Model[] } | { leaf: string; bare: boolean; needle: boolean; side: number; blocks: boolean } | { bark: string; side: number; blocks: boolean } | { boughs: string | Blob; from?: number; kinds: Array<{ bare: number; needle: boolean }>; blocks: boolean };
/** Where a model lies in the lists of all, and how much of it is needed. */
export interface Grown {
  shoots: { from: number; count: number };
  /** the points of its trunks come first; `steps`: thickness in metres and the number of points up to the last branch that is so thick */
  points: { from: number; trunks: number; steps: number[] };
  joints: { from: number; count: number };
}
/** Four whole numbers to a shoot and to a point of a branch, as the shaders read them, see `materials.ts`. */
export interface Lists { shoots: Uint32Array; points: Uint32Array; joints: Float32Array; models: Grown[] }
export type Answer =
  | (Lists & { bytes: number })
  | { look: Uint8Array[]; form: Uint8Array[]; bytes: number }
  /** the same for every kind */
  | { boughs: Array<{ look: Uint8Array[]; form: Uint8Array[] }>; bytes: number }
  | { error: string };

const post = (a: Answer, t: Transferable[]) => (self as unknown as Worker).postMessage(a, t);
const four = (a: number, b: number, c: number, d: number) => ((a & 255) | ((b & 255) << 8) | ((c & 255) << 16) | (d << 24)) >>> 0;
const two = (a: number, b: number) => ((a & 0xffff) | (b << 16)) >>> 0;

/** x y, z size sky, along and face, optical depths */
function packShoots(d: Uint8Array, n: number, to: Uint32Array): void {
  const v = new DataView(d.buffer, d.byteOffset, d.byteLength);
  // Shuffle ties within each grid cell before stratifying the list.
  const order = Uint32Array.from({ length: n }, (_, i) => i);
  let seed = n;
  for (let i = n - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((seed / 4294967296) * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  // Sort on a Morton curve and visit the indices in bit-reversed order.
  // Short prefixes still sample all parts of the crown.
  const spread = (x: number) => {
    let a = (x + 32768) >>> 6;
    a = (a | a << 16) & 0x030000ff;
    a = (a | a << 8) & 0x0300f00f;
    a = (a | a << 4) & 0x030c30c3;
    return (a | a << 2) & 0x09249249;
  };
  const key = Uint32Array.from(order, (_, i) => {
    const get = (k: number) => spread(v.getInt16(i * SHOOT + k, true));
    return get(0) | get(2) << 1 | get(4) << 2;
  });
  const sorted = order.sort((a, b) => key[a] - key[b]).slice();
  const width = 1 << Math.ceil(Math.log2(n)), offset = seed % n;
  let j = 0, count = 0;
  for (let i = 0; i < width; i++) {
    if (j < n) order[count++] = sorted[(j + offset) % n];
    let bit = width >> 1;
    while (j & bit) { j ^= bit; bit >>= 1; }
    j |= bit;
  }
  for (let i = 0; i < n; i++) {
    const o = order[i] * SHOOT;
    // the joint it hangs on lies in the lowest bits of its place and size
    const j = v.getUint8(o + 17);
    to[i * 4] = (v.getUint32(o, true) & 0xfffcfffc | (j & 3) | (((j >> 2) & 3) << 16)) >>> 0;
    to[i * 4 + 1] = ((v.getUint16(o + 4, true) & 0xfffc) | ((j >> 4) & 3) | (((v.getUint8(o + 6) & 0xfc) | (j >> 6)) << 16) | (v.getUint8(o + 16) << 24)) >>> 0;
    to[i * 4 + 2] = v.getUint32(o + 8, true);
    to[i * 4 + 3] = v.getUint32(o + 12, true);
  }
}

type V3 = [number, number, number];
const unit = (a: V3): V3 => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

/** x y, z thickness, metres along with the thickness of the branch, the sky it sees and whether it is the last of its branch or of a trunk, its direction and the way its bark begins */
function packPoints(d: Uint8Array, model: Model, to: number[]): Grown['points'] {
  const v = new DataView(d.buffer, d.byteOffset, d.byteLength), from = to.length / 4, steps: number[] = [];
  let first = 0, trunks = 0, standing = true;
  const scale = stemScale(model, v);
  for (const count of model.branches) {
    let line = Array.from({ length: count }, (_, k) => {
      const o = (first + k) * POINT, s = REACH / 32767;
      const r = (v.getUint16(o + 6, true) / 65535) * THICKEST;
      // Correct the wood continuously through the forks, keeping twigs intact.
      const factor = 1 + (scale - 1) * Math.min(1, Math.max(0, (r - 0.012) / 0.085));
      return { p: [v.getInt16(o, true) * s, v.getInt16(o + 2, true) * s, v.getInt16(o + 4, true) * s] as V3, r: r * factor, sky: v.getUint8(o + 8) / 255 };
    });
    const trunk = v.getUint8(first * POINT + 9) === 0, j = v.getUint8(first * POINT + 10), thick = line[Math.min(1, count - 1)].r;
    first += count;
    // the foot of the trunk spreads into its roots
    if (trunk) {
      const { p: a } = line[0], { p: b } = line[1], rise = Math.max(0.1, b[1] - a[1]);
      const foot = [-0.4, 0, 0.07, 0.18, 0.36, 0.7].map((y) => ({ ...line[0], p: [a[0] + ((b[0] - a[0]) * Math.max(0, y)) / rise, a[1] + y, a[2] + ((b[2] - a[2]) * Math.max(0, y)) / rise] as V3 }));
      line = [...foot, ...line.filter((q) => q.p[1] > a[1] + 0.95)];
    }
    // it ends as thin as its last twig
    line[line.length - 1].r = Math.min(line[line.length - 1].r, 0.0015);
    let u: V3 = [1, 0, 0], along = 0;
    line.forEach((q, k) => {
      const a = line[Math.max(0, k - 1)].p, z = line[Math.min(line.length - 1, k + 1)].p, t = unit([z[0] - a[0], z[1] - a[1], z[2] - a[2]]);
      // the ring turns as little as it can from one to the next
      const s = u[0] * t[0] + u[1] * t[1] + u[2] * t[2];
      u = unit([u[0] - t[0] * s, u[1] - t[1] * s, u[2] - t[2] * s]);
      if (k) along += Math.hypot(q.p[0] - a[0], q.p[1] - a[1], q.p[2] - a[2]);
      const [x, y, h] = q.p.map((m) => Math.round((m / REACH) * 32767)), last = k === line.length - 1 ? 1 : 0;
      to.push(
        two((x & ~3) | (j & 3), (y & ~3) | ((j >> 2) & 3)),
        two((h & ~3) | ((j >> 4) & 3), (Math.round(Math.min(1, q.r / THICKEST) * 65535) & ~3) | (j >> 6)),
        (Math.round(Math.min(1, along / LONGEST) * 16383) | (Math.round(Math.sqrt(Math.min(1, thick / THICKEST)) * 511) << 14) | (Math.round(q.sky * 127) << 23) | (last << 30) | ((trunk ? 1 : 0) << 31)) >>> 0,
        four(...(([...fold(t), ...fold(u)].map((m) => Math.round(m * 127))) as [number, number, number, number]))
      );
    });
    standing &&= trunk;
    if (standing) trunks = to.length / 4 - from;
    steps.push(thick, to.length / 4 - from);
  }
  return { from, trunks, steps };
}

/** from afar as much of every quarter shall be leaf as close by */
function keepFull(a: Uint8ClampedArray, n: number, want: Array<number | null>, filtered: boolean): void {
  const h = n >> 1;
  if (!h) return void (a[3] = 255);
  if (filtered && h <= 32 && h > 1) {
    // Solve for all four cells together. Bilinear filtering across
    // the edge also depends on the scales of adjacent cells.
    const stride = 64;
    const bins = new Uint16Array(256);
    for (let pass = 0; pass < (h < 8 ? 3 : 1); pass++) for (let q = 0; q < 4; q++) {
      const goal = want[q];
      if (goal === null || goal <= 0) continue;
      const x0 = (q % 2) * h, y0 = (q >> 1) * h;
      bins.fill(0);
      for (let y = 0; y < stride; y++) {
        const v = y0 + (y + 0.5) * h / stride - 0.5, j = Math.floor(v), dy = v - j;
        const t = Math.max(j, 0) * n * 4 + 3, b = Math.min(j + 1, n - 1) * n * 4 + 3;
        for (let x = 0; x < stride; x++) {
          const u = x0 + (x + 0.5) * h / stride - 0.5, i = Math.floor(u), dx = u - i;
          const l = Math.max(0, i) * 4, r = Math.min(n - 1, i + 1) * 4;
          const left = a[t + l] * (1 - dy) + a[b + l] * dy;
          const right = a[t + r] * (1 - dy) + a[b + r] * dy;
          bins[Math.round(left * (1 - dx) + right * dx)]++;
        }
      }
      let threshold = 255, need = goal * stride * stride;
      while (threshold > 1 && (need -= bins[threshold]) > 0) threshold--;
      const gain = Math.min(12, 128 / threshold);
      for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + h; x++) {
        const k = (y * n + x) * 4 + 3;
        a[k] *= gain;
      }
    }
    return;
  }
  for (let q = 0; q < 4; q++) {
    const x0 = (q % 2) * h, y0 = (q >> 1) * h, share = (gain: number) => {
      let s = 0;
      for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + h; x++) if (a[(y * n + x) * 4 + 3] * gain > 127.5) s++;
      return s / (h * h);
    };
    const goal = want[q];
    // of bare twigs so much stays as there is: they are drawn as thin as that
    if (goal === null) continue;
    let lo = 0.4, hi = 12;
    for (let k = 0; k < 9; k++) {
      const g = Math.sqrt(lo * hi);
      if (share(g) < goal) lo = g;
      else hi = g;
    }
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + h; x++) a[(y * n + x) * 4 + 3] = Math.min(255, a[(y * n + x) * 4 + 3] * hi);
  }
}
const coverage = (a: Uint8ClampedArray, n: number) => [0, 1, 2, 3].map((q) => {
  const h = n >> 1;
  let s = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < h; x++) s += a[((y + (q >> 1) * h) * n + x + (q % 2) * h) * 4 + 3] / 255;
  return s / (h * h);
});

/** half as wide and high, every channel by itself */
function mean(a: Uint8ClampedArray, n: number): Uint8ClampedArray {
  const m = n >> 1, o = new Uint8ClampedArray(m * m * 4);
  for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) for (let k = 0; k < 4; k++) {
    const i = (y * 2 * n + x * 2) * 4 + k;
    o[(y * m + x) * 4 + k] = (a[i] + a[i + 4] + a[i + n * 4] + a[i + n * 4 + 4]) / 4;
  }
  return o;
}

/** `full`: for each quarter whether it keeps its share of leaf, or its twigs their share of the dot */
function sizes(a: Uint8ClampedArray, side: number, blocks: boolean, full: boolean[] | null = null, needle = false): Uint8Array[] {
  const out: Uint8Array[] = [], want = full ? coverage(a, side).map((v, q) => (full[q] ? v : null)) : [];
  let true_ = a;
  for (let n = side; ; n >>= 1) {
    if (full && n < side) {
      a = true_.slice();
      // A small low-pass filter rounds the groups of needles before the
      // coverage correction. Never borrow from another atlas quadrant.
      if (needle && n >= 8 && n <= 128) {
        const stride = 4 * n, half = n / 2;
        for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) {
          if (x === half || y === half || x === half - 1 || y === half - 1) continue;
          const i = (y * n + x) * 4 + 3;
          const sides = true_[i - stride] + true_[i + stride] + true_[i - 4] + true_[i + 4];
          const corners = true_[i - stride - 4] + true_[i - stride + 4] + true_[i + stride - 4] + true_[i + stride + 4];
          a[i] = (4 * true_[i] + 2 * sides + corners) / 16;
        }
      }
      keepFull(a, n, want, !needle);
    } else a = true_;
    out.push(blocks ? squeeze(a, n, true) : new Uint8Array(a));
    if (n === 1) return out;
    true_ = (full ? half : mean)(true_, n);
  }
}

self.onmessage = async ({ data: q }: MessageEvent<Ask>) => {
  try {
    if ('trees' in q) {
      const [{ MeshoptDecoder }, catalogueMod] = await Promise.all([
        import('meshoptimizer/decoder'),
        q.models ? Promise.resolve(null) : import('./models.json'),
      ]);
      await MeshoptDecoder.ready;
      const models = q.models ?? (catalogueMod!.default.models as unknown as Model[]);
      const buf = await need(q.trees, (r) => r.arrayBuffer().then(maybeGunzip));
      // whole rows of the textures they go into
      const rows = (n: number) => Math.ceil(n / WIDE) * WIDE * 4;
      const shoots = new Uint32Array(rows(models.reduce((n, m) => n + m.shoots, 0))), points: number[] = [], grownModels: Grown[] = [], joints = new Float32Array(rows(models.reduce((n, m) => n + m.joints * 2, 0)));
      let from = 0, hung = 0;
      for (const m of models) {
        const s = new Uint8Array(m.shoots * SHOOT), p = new Uint8Array(m.points * POINT), j = new Uint8Array(m.joints * JOINT);
        MeshoptDecoder.decodeVertexBuffer(s, m.shoots, SHOOT, new Uint8Array(buf, m.at[0], m.at[1]));
        MeshoptDecoder.decodeVertexBuffer(p, m.points, POINT, new Uint8Array(buf, m.at[2], m.at[3]));
        MeshoptDecoder.decodeVertexBuffer(j, m.joints, JOINT, new Uint8Array(buf, m.at[4], m.at[5]));
        packJoints(new DataView(j.buffer), m.joints, joints, hung);
        packShoots(s, m.shoots, shoots.subarray(from * 4));
        grownModels.push({ shoots: { from, count: m.shoots }, points: packPoints(p, m, points), joints: { from: hung, count: m.joints } });
        from += m.shoots;
        hung += m.joints;
      }
      const lines = new Uint32Array(rows(points.length / 4));
      lines.set(points);
      return post({ shoots, points: lines, joints, models: grownModels, bytes: buf.byteLength }, [shoots.buffer, lines.buffer, joints.buffer]);
    }
    let bytes = 0;
    const map = 'boughs' in q && q.boughs instanceof Blob
      ? ((bytes = q.boughs.size), await createImageBitmap(q.boughs, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }))
      : await need('leaf' in q ? q.leaf : 'boughs' in q ? (q.boughs as string) : q.bark, async (r) => {
          const blob = await r.blob();
          bytes = blob.size;
          return createImageBitmap(blob, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
        });
    const cut = (x: number, y: number, size: number, side: number) => {
      const c = new OffscreenCanvas(side, side), g = c.getContext('2d', { willReadFrequently: true })!;
      g.imageSmoothingQuality = 'high';
      g.drawImage(map, x, y, size, size, 0, 0, side, side);
      return g.getImageData(0, 0, side, side).data as Uint8ClampedArray;
    };
    if ('boughs' in q) {
      // four pictures in a row for each kind: colour, gaps, form, depth; here two by two
      const N = map.width / 16, two = (part: number, row: number, side: number) => {
        const all = new Uint8ClampedArray(side * side * 4), h = side / 2;
        for (let i = 0; i < 4; i++) {
          const one = cut((part * 4 + i) * N, row * N, N, h);
          for (let y = 0; y < h; y++) all.set(one.subarray(y * h * 4, (y + 1) * h * 4), ((y + (i >> 1) * h) * side + (i % 2) * h) * 4);
        }
        return all;
      };
      const from = q.from ?? 0;
      const boughs = q.kinds.map(({ bare, needle }, idx) => {
        const row = from + idx;
        const a = two(0, row, N * 2), gaps = two(1, row, N * 2), f = two(2, row, N), deep = two(3, row, N);
        for (let i = 0; i < a.length; i += 4) a[i + 3] = gaps[i + 1];
        for (let i = 0; i < f.length; i += 4) [f[i + 2], f[i + 3]] = [deep[i + 1], f[i + 2]];
        return { look: sizes(a, N * 2, q.blocks, [true, true, !bare, !bare], needle), form: sizes(f, N, q.blocks) };
      });
      map.close();
      return post({ boughs, bytes }, boughs.flatMap((b) => [...b.look, ...b.form].map((a) => a.buffer)));
    }
    let look: Uint8Array[], form: Uint8Array[];
    if ('leaf' in q) {
      const H = map.height, a = cut(0, 0, H, q.side), gaps = cut(H, 0, H, q.side), f = cut(H * 2, 0, H / 2, q.side / 2), deep = cut(H * 2, H / 2, H / 2, q.side / 2);
      for (let i = 0; i < a.length; i += 4) a[i + 3] = gaps[i + 1];
      // light through, y, depth; x where it is kept best
      for (let i = 0; i < f.length; i += 4) [f[i + 2], f[i + 3]] = [deep[i + 1], f[i + 2]];
      [look, form] = [sizes(a, q.side, q.blocks, [true, true, true, !q.bare], q.needle), sizes(f, q.side / 2, q.blocks)];
    } else {
      const W = map.width, a = cut(0, 0, W, q.side), f = cut(0, W, W, q.side);
      // height goes with the colour, the slopes by themselves
      for (let i = 0; i < a.length; i += 4) a[i + 3] = f[i + 2];
      for (let i = 0; i < f.length; i += 4) f[i + 3] = f[i];
      [look, form] = [sizes(a, q.side, q.blocks), sizes(f, q.side, q.blocks)];
    }
    map.close();
    post({ look, form, bytes }, [...look, ...form].map((a) => a.buffer));
  } catch (e) {
    post({ error: String(e) }, []);
  }
};
