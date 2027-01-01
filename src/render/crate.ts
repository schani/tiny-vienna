import type { TypedArray } from 'three';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { MeshoptEncoder } from 'meshoptimizer/encoder';
import { free } from './free';

/**
 * Turns what a worker has built into one row of bytes and back, so that the browser can keep it: numbers and texts as JSON,
 * the arrays behind it, corners and indices in the lossless code of meshoptimizer. Runs in workers.
 */

const KINDS = { Int8Array, Uint8Array, Uint8ClampedArray, Int16Array, Uint16Array, Int32Array, Uint32Array, Float32Array, Float64Array } as const;
type Kind = keyof typeof KINDS;
/** how an array lies in the crate */
interface Note { $: Kind; from: number; bytes: number; length: number; /** bytes per corner if packed */ per?: number; /** corners of triangles */ index?: true; zip?: true; /** rounded to this, see `rounded` */ step?: number; /** see `recalled` */ again?: true; /** affine 4x4 instance matrices, see `packMatrices` */ mat?: true; /** row-XOR stride for 2D byte grids */ xor?: number }

/** below this many bytes packing is not worth it */
const SMALL = 2048;
/** pictures of that many bytes and more are zipped */
const PICTURE = 16384;

/** to be waited for before the first `crate` */
export const cratesReady = Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready]);

/** Reads the arrays before it returns: they may be moved on at once. `per`: bytes per corner of those that hold corners; 0 for an index. `steps`: places that may be rounded to so much, and how many numbers make one. `xors`: row-XOR strides for 2D byte grids. */
export function crate(value: unknown, per: Map<TypedArray, number>, steps?: Map<TypedArray, { step: number; size: number }>, /** it is to be sent, zipped */ sent = false, xors?: Map<TypedArray, number>): Promise<Uint8Array> {
  const parts: Array<Uint8Array | Promise<Uint8Array>> = [];
  const notes: Note[] = [];
  const seen = new Map<object, number>();
  const text = JSON.stringify(value, (_k, v: unknown) => {
    if (typeof v === 'number' && !Number.isFinite(v)) return { $n: String(v) };
    if (!ArrayBuffer.isView(v)) return v;
    const known = seen.get(v);
    if (known !== undefined) return { $at: known };
    const a = v as TypedArray, raw = new Uint8Array(a.buffer, a.byteOffset, a.byteLength);
    const note: Note = { $: a.constructor.name as Kind, from: 0, bytes: 0, length: a.length };
    const size = per.get(a), round = steps?.get(a), short = round && rounded(a, round.step, round.size);
    const mat = !short && sent && size === 64 && a instanceof Float32Array && raw.length >= SMALL ? packMatrices(a) : null;
    const xor = !short && !mat && sent && a instanceof Uint8Array ? xors?.get(a) : undefined;
    if (short) {
      Object.assign(note, { step: round.step, per: round.size });
      parts.push(short);
    } else if (mat) {
      note.mat = true;
      parts.push(mat);
    } else if (xor) {
      note.xor = xor;
      const out = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i++) out[i] = i >= xor ? raw[i] ^ raw[i - xor] : raw[i];
      parts.push(out);
    } else if (raw.length >= SMALL && size === 0 && a.length % 3 === 0) {
      note.index = true;
      // Meshoptimizer expands short indices to 32 bits internally. Own that scratch
      // array so it can go as soon as the synchronous encoder returns.
      if (a instanceof Uint16Array && raw.byteLength > 4096) {
        const wide = new Uint32Array(a);
        parts.push(MeshoptEncoder.encodeIndexBuffer(new Uint8Array(wide.buffer), a.length, 4));
        free(wide);
      } else parts.push(MeshoptEncoder.encodeIndexBuffer(raw, a.length, a.BYTES_PER_ELEMENT));
    } else if (raw.length >= SMALL && size && size % 4 === 0 && size <= 256) {
      note.per = size;
      // colours and directions of a house are few, over and over
      if (sent && (size === 4 || size === 8) && !(a instanceof Float32Array)) {
        note.again = true;
        parts.push(recalled(raw, size));
      } else parts.push(MeshoptEncoder.encodeVertexBuffer(raw, raw.length / size, size));
    } else if (!sent && raw.length >= PICTURE) {
      note.zip = true;
      parts.push(through(raw, new CompressionStream('deflate-raw')));
    } else parts.push(raw.slice());
    seen.set(v, notes.push(note) - 1);
    return { $at: notes.length - 1 };
  });
  return join(parts, notes, text);
}

async function join(parts: Array<Uint8Array | Promise<Uint8Array>>, notes: Note[], text: string): Promise<Uint8Array> {
  const packed = await Promise.all(parts);
  let at = 0;
  packed.forEach((p, i) => {
    Object.assign(notes[i], { from: at, bytes: p.length });
    at += (p.length + 7) & ~7;
  });
  const head = new TextEncoder().encode(JSON.stringify([notes, text]));
  const start = (8 + head.length + 7) & ~7;
  const out = new Uint8Array(start + at);
  new DataView(out.buffer).setUint32(0, head.length, true);
  out.set(head, 8);
  packed.forEach((p, i) => {
    out.set(p, start + notes[i].from);
    free(p);
  });
  return out;
}

/** Consumes a private crate. All decoded arrays have independent storage. */
export async function uncrate<T>(buffer: ArrayBuffer): Promise<T> {
  await cratesReady;
  const length = new DataView(buffer).getUint32(0, true), start = (8 + length + 7) & ~7;
  const [notes, text] = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 8, length))) as [Note[], string];
  const arrays = await Promise.all(
    notes.map(async ({ $, from, bytes, length: n, per, index, zip, step, again, mat, xor }) => {
      const raw = new Uint8Array(buffer, start + from, bytes), Of = KINDS[$];
      if (zip) return new Of((await through(raw, new DecompressionStream('deflate-raw'))).buffer as ArrayBuffer);
      if (step) return unrounded(raw, n, step, per!);
      if (mat) return unpackMatrices(raw, n);
      const out = new Of(n), into = new Uint8Array(out.buffer);
      if (xor) {
        into.set(raw);
        for (let i = xor; i < into.length; i++) into[i] ^= into[i - xor];
      } else if (again) recall(raw, out.buffer, n * Of.BYTES_PER_ELEMENT, per!);
      else if (index) MeshoptDecoder.decodeIndexBuffer(into, n, Of.BYTES_PER_ELEMENT, raw);
      else if (per) MeshoptDecoder.decodeVertexBuffer(into, into.length / per, per, raw);
      else into.set(raw);
      return out;
    })
  );
  free(new Uint8Array(buffer));
  return JSON.parse(text, (_k, v) => (v && typeof v === 'object' ? ('$at' in v ? arrays[v.$at] : '$n' in v ? Number(v.$n) : v) : v)) as T;
}

async function through(raw: Uint8Array, way: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  return new Uint8Array(await new Response(new Blob([raw as BlobPart]).stream().pipeThrough(way as unknown as ReadableWritablePair<Uint8Array, Uint8Array>)).arrayBuffer());
}

/**
 * Places as whole steps, each of them once, and for every corner which one it has: a wall's corner belongs to several faces. Numbers go as the difference
 * to the one before, first all their low bytes, then the next ones: made to be zipped. Null if the numbers are too large for that.
 */
function rounded(a: TypedArray, step: number, size: number): Uint8Array | null {
  const count = a.length / size, seen = new Map<string, number>(), places: number[] = [], which = new Uint32Array(count);
  let next = 0;
  for (let i = 0; i < count; i++) {
    let key = '';
    for (let k = 0; k < size; k++) {
      const v = Math.round(a[i * size + k] / step);
      // also what is no number
      if (!(Math.abs(v) < 1 << 21)) return null;
      key += `${v} `;
    }
    let at = seen.get(key);
    if (at === undefined) {
      seen.set(key, (at = next++));
      for (let k = 0; k < size; k++) places.push(Math.round(a[i * size + k] / step));
      which[i] = 0;
    } else which[i] = next - at;
  }
  const out = new Uint8Array(4 + 3 * count + 3 * size * next);
  new DataView(out.buffer).setUint32(0, next, true);
  const put = (from: number, n: number, i: number, v: number) => {
    out[from + i] = v;
    out[from + n + i] = v >>> 8;
    out[from + 2 * n + i] = v >>> 16;
  };
  for (let i = 0; i < count; i++) put(4, count, i, which[i]);
  for (let k = 0; k < size; k++)
    for (let i = 0, last = 0; i < next; i++) {
      const v = places[i * size + k], d = v - last;
      put(4 + 3 * count + 3 * next * k, next, i, (d << 1) ^ (d >> 31));
      last = v;
    }
  free(which);
  return out;
}
function unrounded(raw: Uint8Array, length: number, step: number, size: number): Float32Array {
  const count = length / size, own = new DataView(raw.buffer, raw.byteOffset).getUint32(0, true), places = new Float32Array(own * size), out = new Float32Array(length);
  for (let k = 0; k < size; k++) {
    const from = 4 + 3 * count + 3 * own * k;
    for (let i = 0, last = 0; i < own; i++) {
      const d = raw[from + i] | (raw[from + own + i] << 8) | (raw[from + 2 * own + i] << 16);
      last += (d >>> 1) ^ -(d & 1);
      places[i * size + k] = last * step;
    }
  }
  for (let i = 0, next = 0; i < count; i++) {
    const back = raw[4 + i] | (raw[4 + count + i] << 8) | (raw[4 + 2 * count + i] << 16), at = (back ? next - back : next++) * size;
    for (let k = 0; k < size; k++) out[i * size + k] = places[at + k];
  }
  free(places);
  return out;
}

/** so many are remembered, those used last first */
const RECENT = 255;
/**
 * Four or eight bytes a corner, of which there are few different ones: for each corner its place among those used last, from 1, or 0 for a new one.
 * The new ones follow, first all their first bytes, as the difference to the one before. Made to be zipped, too.
 */
function recalled(raw: Uint8Array, size: number): Uint8Array {
  const from = new Uint32Array(raw.slice().buffer), wide = size / 4, n = raw.length / size, code = new Uint8Array(n), fresh = new Uint32Array(from.length), recent = new Uint32Array(RECENT * wide);
  let have = 0, news = 0;
  for (let i = 0; i < n; i++) {
    const a = from[i * wide], b = from[i * wide + wide - 1];
    let at = 0;
    while (at < have && (recent[at * wide] !== a || recent[at * wide + wide - 1] !== b)) at++;
    if (at < have) code[i] = at + 1;
    else {
      fresh[news * wide] = a;
      fresh[news * wide + wide - 1] = b;
      news++;
      at = have < RECENT ? have++ : RECENT - 1;
    }
    recent.copyWithin(wide, 0, at * wide);
    recent[0] = a;
    recent[wide - 1] = b;
  }
  const bytes = new Uint8Array(fresh.buffer), out = new Uint8Array(n + news * size);
  out.set(code);
  for (let k = 0; k < size; k++) for (let i = 0; i < news; i++) out[n + k * news + i] = bytes[i * size + k] - (i ? bytes[(i - 1) * size + k] : 0);
  free(from);
  free(code);
  free(fresh);
  return out;
}
function recall(raw: Uint8Array, into: ArrayBuffer, length: number, size: number): void {
  const n = length / size, news = (raw.length - n) / size, wide = size / 4, fresh = new Uint8Array(news * size);
  for (let k = 0; k < size; k++) for (let i = 0, last = 0; i < news; i++) fresh[i * size + k] = last = (last + raw[n + k * news + i]) & 255;
  const words = new Uint32Array(fresh.buffer), out = new Uint32Array(into, 0, n * wide), recent = new Uint32Array(RECENT * wide);
  let have = 0, next = 0;
  for (let i = 0; i < n; i++) {
    let at = raw[i] - 1;
    if (!at) {
      out[i * wide] = recent[0];
      out[i * wide + wide - 1] = recent[wide - 1];
      continue;
    }
    const found = at > 0, from = found ? recent : words, w = (found ? at : next++) * wide, a = from[w], b = from[w + wide - 1];
    if (!found) at = have < RECENT ? have++ : RECENT - 1;
    recent.copyWithin(wide, 0, at * wide);
    recent[0] = out[i * wide] = a;
    recent[wide - 1] = out[i * wide + wide - 1] = b;
  }
}

/** Column-major affine 4x4 instance matrices: bottom row is [0,0,0,1], 3x3 quantized to 1/4096, translation to 1/512 m, zigzag byte-planes per channel. */
const MAT_CH = [0, 1, 2, 4, 5, 6, 8, 9, 10, 12, 13, 14] as const;
const MAT_LIN = 1 / 4096, MAT_POS = 1 / 512;
function packMatrices(a: Float32Array): Uint8Array | null {
  const n = a.length / 16;
  if (!n || a.length % 16) return null;
  for (let i = 0; i < n; i++) {
    const o = i * 16;
    if (a[o + 3] !== 0 || a[o + 7] !== 0 || a[o + 11] !== 0 || a[o + 15] !== 1) return null;
  }
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (let k = 0; k < MAT_CH.length; k++) {
    const ch = MAT_CH[k], step = ch >= 12 ? MAT_POS : MAT_LIN;
    const ds = new Uint32Array(n);
    let last = 0, mx = 0;
    for (let i = 0; i < n; i++) {
      const q = Math.round(a[i * 16 + ch] / step);
      if (!(Math.abs(q) < 1 << 21)) return null;
      const d = q - last;
      if (!(Math.abs(d) < 1 << 21)) return null;
      const zz = ((d << 1) ^ (d >> 31)) >>> 0;
      ds[i] = zz;
      if (zz > mx) mx = zz;
      last = q;
    }
    const b = mx < 256 ? 1 : mx < 65536 ? 2 : 3;
    const c = new Uint8Array(1 + b * n);
    c[0] = b;
    for (let p = 0; p < b; p++) for (let i = 0; i < n; i++) c[1 + p * n + i] = (ds[i] >>> (8 * p)) & 255;
    chunks.push(c);
    total += c.length;
  }
  const out = new Uint8Array(total);
  for (let i = 0, at = 0; i < chunks.length; i++) {
    out.set(chunks[i], at);
    at += chunks[i].length;
  }
  return out;
}
function unpackMatrices(raw: Uint8Array, length: number): Float32Array {
  const n = length / 16, out = new Float32Array(length);
  for (let i = 0; i < n; i++) out[i * 16 + 15] = 1;
  let at = 0;
  for (let k = 0; k < MAT_CH.length; k++) {
    const ch = MAT_CH[k], step = ch >= 12 ? MAT_POS : MAT_LIN, b = raw[at++];
    for (let i = 0, last = 0; i < n; i++) {
      let zz = raw[at + i];
      if (b > 1) zz |= raw[at + n + i] << 8;
      if (b > 2) zz |= raw[at + 2 * n + i] << 16;
      last += (zz >>> 1) ^ -(zz & 1);
      out[i * 16 + ch] = last * step;
    }
    at += b * n;
  }
  return out;
}
