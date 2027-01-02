import { free } from '../render/free';

/** The file that scripts/build_cover.py writes, and how it goes to the graphics card. Without three: a worker of its own does this. */
export type Box = [x0: number, z0: number, x1: number, z1: number];
export interface Cover {
  w: number;
  h: number;
  x0: number;
  z0: number;
  step: number;
  /** where a piece cut out of it begins */
  left: number;
  top: number;
  /** sRGB, 3 per entry */
  palette: Uint8Array;
  cells: Uint8Array;
}
export enum Ground {
  Plain,
  Leaves,
  Paving,
}
/** warm and pale: slabs or boards of a terrace */
export const kindOf = (r: number, g: number, b: number, i: number): Ground => (i === 1 ? Ground.Leaves : r > 112 && r - b > 9 && r - g > 3 && r - g < 21 && r - b < 58 ? Ground.Paving : Ground.Plain);

/** Slopes of green copper that the picture from the air shows as grey: the Park Hyatt, see COPPER in corrections.ts. x, z, x, z, … */
const GREEN = [
  [-159.3, -489.9, -143.6, -474.3, -110.3, -447.4, -107.5, -446.7, -106, -450, -153.4, -490.5],
  [-107.5, -446.7, -104.3, -445.9, -101.3, -446.9, -88.4, -471, -77.5, -498.6, -82.7, -500.8, -104.7, -452.9, -106, -450],
  [-141.1, -524.1, -159.3, -489.9, -153.4, -490.5, -152.1, -490.7, -138.3, -517.2],
  [-140.4, -525.4, -141.1, -524.1, -138.3, -517.2, -132.1, -518.3, -131.2, -520],
  [-126, -519.9, -127.3, -517.7, -96.3, -501.8, -95.3, -503.9, -123.1, -518.3],
];
/** the one colour the file does not use */
const SPARE = 255, COPPER = [137, 169, 158];
function turnGreen({ w, h, x0, z0, step, palette, cells }: Cover): void {
  palette.set(COPPER, SPARE * 3);
  for (const ring of GREEN) {
    const n = ring.length / 2, u = (k: number) => (ring[(k % n) * 2] - x0) / step, v = (k: number) => (ring[(k % n) * 2 + 1] - z0) / step;
    const all = Array.from({ length: n }, (_, k) => k), low = Math.max(0, Math.ceil(Math.min(...all.map(v)))), high = Math.min(h - 1, Math.floor(Math.max(...all.map(v))));
    for (let j = low; j <= high; j++) {
      // where the row enters and leaves
      const cuts = all.filter((k) => v(k) <= j !== v(k + 1) <= j).map((k) => u(k) + ((j - v(k)) / (v(k + 1) - v(k))) * (u(k + 1) - u(k))).sort((a, b) => a - b);
      for (let c = 0; c + 1 < cuts.length; c += 2)
        for (let i = Math.max(0, Math.floor(cuts[c]) - 1); i <= Math.min(w - 1, Math.ceil(cuts[c + 1]) + 1); i++) if (cells[j * w + i]) cells[j * w + i] = SPARE;
    }
  }
}

/** Some servers unpack the file on the way. */
export async function read(packed: ArrayBuffer): Promise<Cover> {
  const raw = new Uint8Array(packed, 0, 2)[0] === 0x1f ? await new Response(new Response(packed).body!.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : packed;
  const head = new DataView(raw);
  const [w, h] = [head.getUint16(0, true), head.getUint16(2, true)];
  const cover: Cover = { w, h, x0: head.getFloat32(4, true), z0: head.getFloat32(8, true), step: head.getFloat32(12, true), left: 0, top: 0, palette: new Uint8Array(raw, 16, 768), cells: new Uint8Array(raw, 784, w * h) };
  turnGreen(cover);
  return cover;
}
/** rows of tiles that go to the graphics card at once */
export const STRIP = 16;
/** pixels of the patches in one of the soft picture for afar */
export const COARSE = 8;
/** cells along a tile of the picture, and tiles in a row of it */
export const TILE = 16, ROW = 256;

/** `strips`: rows of tiles; `table`: `wide` half floats by four, see below; `soft`: the picture for afar, `across` wide */
export interface Packed { box: [x0: number, z0: number, step: number]; w: number; h: number; palette: Uint8Array; strips: Uint8Array[]; table: Uint16Array; wide: number; soft: Uint8Array; across: number }

/** Most of the city is street or one large roof: only tiles with a border in them are kept, and one of each plain kind. `where`: the tiles in their places */
function tiled({ w, h, cells }: Cover): { tiles: Uint8Array; count: number; where: Uint32Array; across: number; down: number } {
  const [across, down] = [Math.ceil(w / TILE), Math.ceil(h / TILE)], where = new Uint32Array(across * down), plain = new Map<number, number>();
  let tiles = new Uint8Array(TILE * TILE * 4096), count = 0;
  const add = (): number => {
    if ((count + 1) * TILE * TILE > tiles.length) {
      const more = new Uint8Array(tiles.length * 2);
      more.set(tiles);
      free(tiles);
      tiles = more;
    }
    return count++;
  };
  const aligned = (w & 3) === 0 && (cells.byteOffset & 3) === 0;
  const cells32 = aligned ? new Uint32Array(cells.buffer, cells.byteOffset, (w * h) >> 2) : null;
  const w32 = w >> 2;
  // the first is empty: whatever lies outside
  plain.set(0, add());
  for (let j = 0; j < down; j++) for (let i = 0; i < across; i++) {
    const from = j * TILE * w + i * TILE, wide = Math.min(TILE, w - i * TILE), high = Math.min(TILE, h - j * TILE), first = cells[from];
    let same = wide === TILE && high === TILE;
    if (same && cells32) {
      const f32 = Math.imul(first, 0x01010101) >>> 0;
      let row = j * TILE * w32 + i * 4;
      for (let v = 0; v < TILE; v++, row += w32) {
        if (cells32[row] !== f32 || cells32[row + 1] !== f32 || cells32[row + 2] !== f32 || cells32[row + 3] !== f32) {
          same = false;
          break;
        }
      }
    } else {
      for (let v = 0; same && v < high; v++) for (let u = 0; u < wide; u++) if (cells[from + v * w + u] !== first) { same = false; break; }
    }
    let n = same ? plain.get(first) : undefined;
    if (n === undefined) {
      n = add();
      for (let v = 0; v < high; v++) tiles.set(cells.subarray(from + v * w, from + v * w + wide), (n * TILE + v) * TILE);
      if (same) plain.set(first, n);
    }
    where[j * across + i] = n;
  }
  return { tiles, count, where, across, down };
}

const float = new Float32Array(1), bits = new Uint32Array(float.buffer);
/** as a half float; for 0 and what is above 1/16384 */
const half = (v: number): number => {
  if (!v) return 0;
  float[0] = v;
  return ((((bits[0] >>> 23) & 0xff) - 112) << 10) | ((bits[0] & 0x7fffff) >> 13);
};
const linear = (c: number): number => (c < 0.04045 ? c * 0.0773993808 : Math.pow(c * 0.9478672986 + 0.0521327014, 2.4));

export function pack(cover: Cover): Packed {
  const { w, h, palette, cells, x0, z0, step } = cover, pal = palette.slice(), { tiles, count, where, across, down } = tiled(cover), row = ROW * TILE, strips: Uint8Array[] = [];
  for (let n = 0; n < count; n += ROW * STRIP) {
    const high = Math.min(STRIP, Math.ceil((count - n) / ROW)), picture = new Uint8Array(row * high * TILE);
    for (let k = n; k < Math.min(count, n + ROW * high); k++) {
      const to = (((k - n) / ROW) | 0) * TILE * row + (k % ROW) * TILE;
      for (let v = 0; v < TILE; v++) picture.set(tiles.subarray((k * TILE + v) * TILE, (k * TILE + v + 1) * TILE), to + v * row);
    }
    strips.push(picture);
  }
  free(tiles);

  // the colours in the first row, below them column and row of the tile for each place
  const wide = Math.max(256, across), table = new Uint16Array(wide * (down + 1) * 4);
  for (let i = 0; i < 256; i++) {
    const [r, g, b] = [pal[i * 3], pal[i * 3 + 1], pal[i * 3 + 2]];
    table.set([linear(r / 255), linear(g / 255), linear(b / 255), kindOf(r, g, b, i)].map(half), i * 4);
  }
  const small = Array.from({ length: Math.max(ROW, Math.ceil(count / ROW)) }, (_, i) => half(i));
  where.forEach((n, i) => {
    const o = (((i / across) | 0) + 1) * wide + (i % across);
    table[o * 4] = small[n % ROW];
    table[o * 4 + 1] = small[(n / ROW) | 0];
  });
  free(where);

  const [fw, fh] = [Math.floor(w / COARSE), Math.floor(h / COARSE)];
  const soft = new Uint8Array(fw * fh * 4);
  for (let j = 0; j < fh; j++) for (let i = 0; i < fw; i++) {
    let r = 0, g = 0, b = 0, n = 0;
    for (let v = 1; v < COARSE; v += 2)
      for (let u = 1; u < COARSE; u += 2) {
        const k = cells[(j * COARSE + v) * w + i * COARSE + u];
        if (!k) continue;
        r += pal[k * 3];
        g += pal[k * 3 + 1];
        b += pal[k * 3 + 2];
        n++;
      }
    if (n) {
      const o = (j * fw + i) * 4;
      soft[o] = r / n;
      soft[o + 1] = g / n;
      soft[o + 2] = b / n;
      soft[o + 3] = 255;
    }
  }
  free(cells);
  // colour runs over the eaves, or streets would darken them in the smaller pictures
  const had = new Uint8Array(soft.length);
  const soft32 = new Uint32Array(soft.buffer, soft.byteOffset, fw * fh);
  const had32 = new Uint32Array(had.buffer, had.byteOffset, fw * fh);
  const alphaMask = new Uint8Array(new Uint32Array([1]).buffer)[0] === 1 ? 0xff000000 : 0x000000ff;
  for (let round = 0; round < 6; round++) {
    had32.set(soft32);
    for (let j = 1; j < fh - 1; j++) {
      const base = j * fw;
      for (let i = 1; i < fw - 1; i++) {
        const p = base + i;
        if (had32[p] & alphaMask) continue;
        // Preserve overwrite priority of [p-1, p+1, p-fw, p+fw] (last non-zero alpha wins).
        let q = had32[p + fw];
        if (q & alphaMask) { soft32[p] = q; continue; }
        q = had32[p - fw];
        if (q & alphaMask) { soft32[p] = q; continue; }
        q = had32[p + 1];
        if (q & alphaMask) { soft32[p] = q; continue; }
        q = had32[p - 1];
        if (q & alphaMask) soft32[p] = q;
      }
    }
  }
  free(had);
  return { box: [x0, z0, step], w, h, palette: pal, strips, table, wide, soft, across: fw };
}
