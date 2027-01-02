import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { promisify } from 'node:util';
import { gzip } from 'node:zlib';

const zip = promisify(gzip);

/** Each corner either repeats a nearby RGBA word or contributes one
 * literal. Red and blue follow green closely on stone. Difference their
 * offsets from green, the green itself and the material flag separately.
 * Prefix zero distinguishes this stream from meshopt's 0xa0/0xa1. */
function paint(colors) {
  const n = colors.length, refs = Buffer.alloc(n), fresh = new Uint32Array(n);
  const last = new Int32Array(65536).fill(-256);
  let count = 0;
  for (let i = 0; i < n; i++) {
    const x = colors[i], h = Math.imul(x, 0x9e3779b1) >>> 16, j = last[h];
    if (i - j < 256 && colors[j] === x) refs[i] = i - j;
    else fresh[count++] = x;
    last[h] = i;
  }
  const out = Buffer.alloc(1 + n + count * 4);
  refs.copy(out, 1);
  let r = 0, g = 0, b = 0, a = 0;
  for (let i = 0; i < count; i++) {
    const x = fresh[i], green = (x >>> 8) & 255, red = (x & 255) - green, blue = ((x >>> 16) & 255) - green, alpha = x >>> 24;
    const k = 1 + n + i;
    out[k] = red - r;
    out[k + count] = green - g;
    out[k + count * 2] = blue - b;
    out[k + count * 3] = alpha - a;
    r = red; g = green; b = blue; a = alpha;
  }
  return out;
}

/** Only switch when both the wire size and the inflated size improve.
 * Update the near record's offsets before publishing the catalogue. */
export async function packStatue(raw, lod) {
  const original = zip(raw, { level: 9 });
  if (!lod || lod.n < 256) return original;
  await MeshoptDecoder.ready;
  const from = lod.len[0] + lod.len[1], to = from + lod.len[2];
  const colors = new Uint32Array(lod.n);
  MeshoptDecoder.decodeVertexBuffer(new Uint8Array(colors.buffer), lod.n, 4, raw.subarray(from, to));
  const stream = paint(colors);
  if (stream.length >= lod.len[2]) return original;
  const next = await zip(Buffer.concat([raw.subarray(0, from), stream, raw.subarray(to)]), { level: 9 });
  if (next.length >= (await original).length) return original;
  lod.len[2] = stream.length;
  return next;
}
