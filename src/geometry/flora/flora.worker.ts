import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { half, squeeze } from '../../render/squeeze';
import { POINT, REACH, SHOOT, SKIN, THICKEST, type Model } from './format';

/** Unpacks the grown trees: their shoots as squares, their branches as tubes; and their pictures as blocks for the graphics card. */

export type Ask = { trees: string; models: Model[] } | { leaf: string; side: number; blocks: boolean } | { bark: string; side: number; blocks: boolean };
/** four corners to a shoot, see `leafShader.ts` */
export interface Crown { at: Int16Array; frame: Int8Array; look: Uint8Array; tau: Int8Array }
export interface Wood {
  /** x, y, z, share of the tree's branches that are thicker */
  at: Int16Array;
  /** normal and how much sky it sees */
  normal: Int8Array;
  /** way round, metres along, thickness, metres round, see SKIN */
  skin: Uint16Array;
  index: Uint16Array | Uint32Array;
  /** thickness in metres and the number of indices up to the last branch that is so thick */
  steps: number[];
  /** the same with rounder boughs drawn by few sides, for afar: where its indices begin, and its steps */
  coarse: { from: number; steps: number[] };
}
export type Answer =
  | { models: Array<{ crown: Crown; wood: Wood }>; bytes: number }
  | { look: Uint8Array[]; form: Uint8Array[]; bytes: number }
  | { error: string };

const post = (a: Answer, t: Transferable[]) => (self as unknown as Worker).postMessage(a, t);

function crownOf(d: Uint8Array, n: number): Crown {
  const v = new DataView(d.buffer, d.byteOffset, d.byteLength);
  const at = new Int16Array(n * 16), frame = new Int8Array(n * 16), look = new Uint8Array(n * 16), tau = new Int8Array(n * 16);
  // any beginning of the list stands for the whole crown
  const order = Uint32Array.from({ length: n }, (_, i) => i);
  let seed = n;
  for (let i = n - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((seed / 4294967296) * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  for (let i = 0; i < n; i++) {
    const o = order[i] * SHOOT;
    for (let c = 0; c < 4; c++) {
      const q = (i * 4 + c) * 4;
      for (let k = 0; k < 3; k++) at[q + k] = v.getInt16(o + k * 2, true);
      at[q + 3] = ((i + 0.5) / n) * 32767;
      for (let k = 0; k < 4; k++) {
        frame[q + k] = v.getInt8(o + 8 + k);
        tau[q + k] = v.getInt8(o + 12 + k);
      }
      look[q] = v.getUint8(o + 6);
      look[q + 1] = v.getUint8(o + 7);
      look[q + 2] = v.getUint8(o + 16);
      look[q + 3] = c * 85;
    }
  }
  return { at, frame, look, tau };
}

type V3 = [number, number, number];
const unit = (a: V3): V3 => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

function woodOf(d: Uint8Array, branches: number[]): Wood {
  const v = new DataView(d.buffer, d.byteOffset, d.byteLength);
  const at: number[] = [], normal: number[] = [], skin: number[] = [], index: number[] = [], steps: number[] = [], rough: number[] = [], roughSteps: number[] = [];
  let first = 0;
  const read = (i: number) => {
    const o = i * POINT, s = REACH / 32767;
    return { p: [v.getInt16(o, true) * s, v.getInt16(o + 2, true) * s, v.getInt16(o + 4, true) * s] as V3, r: (v.getUint16(o + 6, true) / 65535) * THICKEST, sky: v.getUint8(o + 8) / 255, order: v.getUint8(o + 9) };
  };
  const tube = (raw: ReturnType<typeof read>[], b: number, coarse: boolean) => {
    const count = raw.length;
    let line = raw;
    const trunk = line[0].order === 0, thick = line[Math.min(1, count - 1)].r;
    // between the points thick wood bends in a curve
    if (!coarse && thick > 0.02 && count > 2) {
      const fine: typeof line = [];
      for (let k = 0; k + 1 < count; k++) {
        const [a, p, q, z] = [line[Math.max(0, k - 1)], line[k], line[k + 1], line[Math.min(count - 1, k + 2)]];
        fine.push(p);
        const mid = [0, 1, 2].map((i) => (9 * (p.p[i] + q.p[i]) - a.p[i] - z.p[i]) / 16) as V3;
        fine.push({ p: mid, r: (p.r + q.r) / 2, sky: (p.sky + q.sky) / 2, order: p.order });
      }
      fine.push(line[count - 1]);
      line = fine;
    }
    // the foot of the trunk spreads into its roots
    if (trunk) {
      const y0 = line[0].p[1], more = (coarse ? [-0.4, 0, 0.3, 0.8] : [-0.4, 0, 0.05, 0.12, 0.22, 0.36, 0.55, 0.8]).map((y) => ({ ...line[0], p: [line[0].p[0] + ((line[1].p[0] - line[0].p[0]) * Math.max(0, y)) / Math.max(0.1, line[1].p[1] - y0), y0 + y, line[0].p[2]] as V3 }));
      line = [...more, ...line.filter((q) => q.p[1] > y0 + 0.95)];
    }
    const n = line.length, sides = coarse ? (trunk ? 8 : thick > 0.09 ? 5 : 4) : trunk ? 26 : thick > 0.09 ? 10 : thick > 0.045 ? 7 : thick > 0.014 ? 5 : 3;
    const base = at.length / 4, rootings = trunk ? 4 + ((branches.length + count) % 3) : 0, turn = (b * 1.7) % 6.283;
    let u: V3 = [1, 0, 0], along = 0;
    for (let k = 0; k < n; k++) {
      const p = line[k], a = line[Math.max(0, k - 1)].p, z = line[Math.min(n - 1, k + 1)].p;
      const d = unit([z[0] - a[0], z[1] - a[1], z[2] - a[2]]);
      // the ring turns as little as it can from one to the next
      const s = u[0] * d[0] + u[1] * d[1] + u[2] * d[2];
      u = unit([u[0] - d[0] * s, u[1] - d[1] * s, u[2] - d[2] * s]);
      const w = cross(d, u);
      if (k) along += Math.hypot(p.p[0] - line[k - 1].p[0], p.p[1] - line[k - 1].p[1], p.p[2] - line[k - 1].p[2]);
      const y = p.p[1], swell = trunk ? Math.exp(-Math.max(0, y) / (0.14 + thick * 0.6)) : 0;
      for (let i = 0; i <= sides; i++) {
        const q = (i / sides) * 6.28318, lobe = trunk ? 0.5 + 0.5 * Math.cos(q * rootings + turn + 0.7 * Math.sin(q * 2 + turn)) : 0;
        // old trunks are not round
        const uneven = trunk || thick > 0.09 ? 1 + 0.045 * Math.sin(q * 3 + turn + along * 0.7) + 0.03 * Math.sin(q * 5 + along * 1.9) : 1;
        const r = p.r * uneven * (1 + swell * (0.3 + 0.42 * lobe));
        const m: V3 = [u[0] * Math.cos(q) + w[0] * Math.sin(q), u[1] * Math.cos(q) + w[1] * Math.sin(q), u[2] * Math.cos(q) + w[2] * Math.sin(q)];
        for (let c = 0; c < 3; c++) at.push(((p.p[c] + m[c] * r) / REACH) * 32767);
        at.push((b / branches.length) * 32767);
        const lean = swell * 0.55, nn = unit([m[0], m[1] + lean, m[2]]);
        normal.push(nn[0] * 127, nn[1] * 127, nn[2] * 127, p.sky * 127);
        skin.push(i / sides, along, p.r, thick * 6.283);
      }
    }
    const list: number[] = [];
    for (let k = 0; k + 1 < n; k++)
      for (let i = 0; i < sides; i++) {
        const [a, c] = [base + k * (sides + 1) + i, base + (k + 1) * (sides + 1) + i];
        list.push(a, c + 1, c, a, a + 1, c + 1);
      }
    return { thick, list };
  };
  branches.forEach((count, b) => {
    const raw = Array.from({ length: count }, (_, k) => read(first + k)), fine = tube(raw, b, false);
    first += count;
    index.push(...fine.list);
    steps.push(fine.thick, index.length);
    // thin ones are the same in both
    rough.push(...(fine.thick > 0.014 ? tube(raw, b, true) : fine).list);
    roughSteps.push(fine.thick, rough.length);
  });
  const all = index.concat(rough);
  return { at: Int16Array.from(at), normal: Int8Array.from(normal), skin: Uint16Array.from(skin, (v, i) => Math.min(1, v / SKIN[i % 4]) * 65535), index: at.length / 4 < 65536 ? Uint16Array.from(all) : Uint32Array.from(all), steps, coarse: { from: index.length, steps: roughSteps } };
}

/** from afar as much of every quarter shall be leaf as close by */
function keepFull(a: Uint8ClampedArray, n: number, want: number[]): void {
  const h = n >> 1;
  if (!h) return void (a[3] = 255);
  for (let q = 0; q < 4; q++) {
    const x0 = (q % 2) * h, y0 = (q >> 1) * h, share = (gain: number) => {
      let s = 0;
      for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + h; x++) if (a[(y * n + x) * 4 + 3] * gain > 127.5) s++;
      return s / (h * h);
    };
    let lo = 0.4, hi = 12;
    for (let k = 0; k < 9; k++) {
      const g = Math.sqrt(lo * hi);
      if (share(g) < want[q]) lo = g;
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

function sizes(a: Uint8ClampedArray, side: number, blocks: boolean, full = false): Uint8Array[] {
  const out: Uint8Array[] = [], want = full ? coverage(a, side) : [];
  let true_ = a;
  for (let n = side; ; n >>= 1) {
    if (full && n < side) {
      a = true_.slice();
      keepFull(a, n, want);
    } else a = true_;
    out.push(blocks ? squeeze(a, n, true) : new Uint8Array(a));
    if (n === 1) return out;
    true_ = (full ? half : mean)(true_, n);
  }
}

self.onmessage = async ({ data: q }: MessageEvent<Ask>) => {
  try {
    const url = 'trees' in q ? q.trees : 'leaf' in q ? q.leaf : q.bark, r = await fetch(url);
    if (!r.ok) throw new Error(`${r.status} for ${url}`);
    if ('trees' in q) {
      await MeshoptDecoder.ready;
      const buf = await r.arrayBuffer();
      const models = q.models.map((m) => {
        const s = new Uint8Array(m.shoots * SHOOT), p = new Uint8Array(m.points * POINT);
        MeshoptDecoder.decodeVertexBuffer(s, m.shoots, SHOOT, new Uint8Array(buf, m.at[0], m.at[1]));
        MeshoptDecoder.decodeVertexBuffer(p, m.points, POINT, new Uint8Array(buf, m.at[2], m.at[3]));
        return { crown: crownOf(s, m.shoots), wood: woodOf(p, m.branches) };
      });
      const arrays = models.flatMap(({ crown: c, wood: w }) => [c.at, c.frame, c.look, c.tau, w.at, w.normal, w.skin, w.index]);
      return post({ models, bytes: buf.byteLength }, arrays.map((a) => a.buffer));
    }
    const blob = await r.blob(), map = await createImageBitmap(blob, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
    const cut = (x: number, y: number, size: number, side: number) => {
      const c = new OffscreenCanvas(side, side), g = c.getContext('2d', { willReadFrequently: true })!;
      g.imageSmoothingQuality = 'high';
      g.drawImage(map, x, y, size, size, 0, 0, side, side);
      return g.getImageData(0, 0, side, side).data as Uint8ClampedArray;
    };
    let look: Uint8Array[], form: Uint8Array[];
    if ('leaf' in q) {
      const H = map.height, a = cut(0, 0, H, q.side), gaps = cut(H, 0, H, q.side), f = cut(H * 2, 0, H / 2, q.side / 2), deep = cut(H * 2, H / 2, H / 2, q.side / 2);
      for (let i = 0; i < a.length; i += 4) a[i + 3] = gaps[i + 1];
      // light through, y, depth; x where it is kept best
      for (let i = 0; i < f.length; i += 4) [f[i + 2], f[i + 3]] = [deep[i + 1], f[i + 2]];
      [look, form] = [sizes(a, q.side, q.blocks, true), sizes(f, q.side / 2, q.blocks)];
    } else {
      const W = map.width, a = cut(0, 0, W, q.side), f = cut(0, W, W, q.side);
      // height goes with the colour, the slopes by themselves
      for (let i = 0; i < a.length; i += 4) a[i + 3] = f[i + 2];
      for (let i = 0; i < f.length; i += 4) f[i + 3] = f[i];
      [look, form] = [sizes(a, q.side, q.blocks), sizes(f, q.side, q.blocks)];
    }
    map.close();
    post({ look, form, bytes: blob.size }, [...look, ...form].map((a) => a.buffer));
  } catch (e) {
    post({ error: String(e) }, []);
  }
};
