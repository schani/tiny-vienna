import { MeshoptDecoder } from 'meshoptimizer/decoder';

export interface StatueLod {
  /** where it begins in its file, and how long its four parts are there: places, directions, colours, indices */
  off: number;
  /** Stored length of a separately deflated far mesh, if smaller. */
  packed?: number;
  /** Largest projected span in device pixels tested for this far mesh. */
  px?: number;
  len: [number, number, number, number];
  n: number;
  i: number;
  wide: boolean;
  c: [number, number, number];
  s: number;
  lo: [number, number, number];
  hi: [number, number, number];
}

/** Invert scripts/pack_statue_paint.mjs directly into the material
 * attribute. The fourth byte identifies letters, reliefs and finishes. */
function readPaint(raw: Uint8Array, into: Uint8Array): void {
  const n = into.length / 4, count = (raw.length - n - 1) / 4;
  const colors = new Uint32Array(into.buffer, into.byteOffset, n);
  let k = n + 1, r = 0, g = 0, b = 0, a = 0;
  for (let i = 0; i < n; i++) {
    const back = raw[i + 1];
    if (back) { colors[i] = colors[i - back]; continue; }
    r += raw[k]; g += raw[k + count]; b += raw[k + count * 2]; a += raw[k + count * 3];
    k++;
    colors[i] = ((r + g) & 255) | ((g & 255) << 8) | (((b + g) & 255) << 16) | (a << 24);
  }
}

/** One shape as it lies in memory: places, directions, colours, indices one after the other. `coded`: its bytes in the file (sculpture/bake.ts). */
export function statueBytes(coded: Uint8Array, l: StatueLod): ArrayBuffer {
  const size = l.wide ? 4 : 2, into = new Uint8Array(l.n * 16 + l.i * size);
  let from = 0, to = 0;
  for (const [k, bytes] of [8, 4, 4, size].entries()) {
    const count = k < 3 ? l.n : l.i, part = coded.subarray(from, (from += l.len[k])), room = into.subarray(to, (to += count * bytes));
    if (!count) continue;
    if (k === 2 && part[0] === 0) readPaint(part, room);
    else if (k < 3) MeshoptDecoder.decodeVertexBuffer(room, count, bytes, part);
    else MeshoptDecoder.decodeIndexBuffer(room, count, bytes, part);
  }
  return into.buffer;
}

// The stored channels are bytes. Round to the very same unsigned short
// once per possible input rather than taking four powers per vertex.
const LINEAR = Uint16Array.from({ length: 256 }, (_, x) => Math.pow(x / 255, 2.2) * 65535);
export function linearPaint(rgb: Uint8Array): Uint16Array {
  const lin = new Uint16Array(rgb.length);
  for (let i = 0; i < rgb.length; i++) lin[i] = LINEAR[rgb[i]];
  return lin;
}

/** Retain the original switch for works that have not yet been measured. */
export function statueSwitchPixels(far: StatueLod): number {
  return far.px ?? (far.n ? 2.4 * Math.sqrt(far.n) : 32);
}
