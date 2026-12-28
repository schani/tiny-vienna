import type { Raw } from '../heroes/churchKit';
import type { Level } from '../heroes/domKit';
import { STUFF } from './insideKit';

/** The inside as the graphics card gets it: whole numbers, corners shared, cut into cells. */

/** corner of the box that places are counted from, and how many steps a metre has */
export const FROM = [-34, -1, -36] as const, STEP = 512;
/** side of the cells, metres */
const CELL = 12;

export interface Piece {
  /** 'all' is drawn at any distance, one of the others by distance */
  level: Level | 'all';
  /** middle and half size, in the cathedral's axes */
  mid: [number, number, number];
  half: [number, number, number];
  /** x, y, z in steps from `FROM`, and the stuff */
  at: Uint16Array;
  nor: Int8Array;
  /** square roots of the linear colour */
  col: Uint8Array;
  uv: Uint16Array;
  index: Uint32Array | Uint16Array;
  /** windows and candle flames let the sun through */
  clear?: boolean;
  /** the open leaves of the west door, drawn only for who stands inside */
  door?: boolean;
}

/** pictures need their place on the sheet, everything else its place in the room */
const SHEETS = new Set(['paint', 'script', 'stained']);

export function encode(layers: Array<{ level: Level | 'all'; parts: Array<Raw & { finish: string }> }>): Piece[] {
  const out: Piece[] = [];
  for (const { level, parts } of layers) {
    const cells = new Map<string, Array<[number, number]>>();
    parts.forEach(({ pos, finish }, q) => {
      const clear = finish === 'glass' || finish === 'stained';
      for (let i = 0; i < pos.length; i += 9) {
        const key = `${Math.floor((pos[i] + pos[i + 3] + pos[i + 6]) / 3 / CELL)},${Math.floor((pos[i + 2] + pos[i + 5] + pos[i + 8]) / 3 / CELL)},${pos[i + 1] > 13 ? 1 : 0}${clear ? 'c' : ''}`;
        const list = cells.get(key);
        if (list) list.push([q, i / 9]);
        else cells.set(key, [[q, i / 9]]);
      }
    });
    parts.forEach((p) => { if (!(STUFF as readonly string[]).includes(p.finish)) throw new Error(`no such stuff: ${p.finish}`); });
    for (const [key, tris] of cells) {
      const most = tris.length * 3;
      const [at, nor, col, uv] = [new Uint16Array(most * 4), new Int8Array(most * 4), new Uint8Array(most * 4), new Uint16Array(most * 2)];
      const index = new Uint32Array(most);
      const size = 1 << Math.ceil(Math.log2(most * 1.6 + 2));
      const head = new Int32Array(size).fill(-1), next = new Int32Array(most);
      let n = 0, m = 0;
      const lo = [9e9, 9e9, 9e9], hi = [-9e9, -9e9, -9e9];
      for (const [q, t] of tris) {
        const { pos, nor: N, col: C, uv: U, finish } = parts[q];
        const stuff = STUFF.indexOf(finish as never), sheet = SHEETS.has(finish);
        const three: number[] = [];
        for (let c = t * 3; c < t * 3 + 3; c++) {
          for (let a = 0; a < 3; a++) {
            const v = pos[c * 3 + a];
            if (v < lo[a]) lo[a] = v;
            if (v > hi[a]) hi[a] = v;
            at[n * 4 + a] = Math.min(65535, Math.max(0, Math.round((v - FROM[a]) * STEP)));
            nor[n * 4 + a] = Math.round(N[c * 3 + a] * 127);
            col[n * 4 + a] = Math.round(Math.sqrt(Math.min(1, C[c * 3 + a])) * 255);
          }
          at[n * 4 + 3] = stuff;
          for (let a = 0; a < 2; a++) uv[n * 2 + a] = sheet ? Math.round(Math.min(1, Math.max(0, U[c * 2 + a])) * 65535) : 0;
          let h = 0;
          for (let a = 0; a < 4; a++) h = Math.imul(h ^ at[n * 4 + a], 16777619) ^ (nor[n * 4 + a] * 31 + col[n * 4 + a]);
          h = (h ^ (h >>> 15)) & (size - 1);
          let e = head[h];
          for (; e >= 0; e = next[e]) {
            let same = uv[e * 2] === uv[n * 2] && uv[e * 2 + 1] === uv[n * 2 + 1];
            for (let a = 0; same && a < 4; a++) same = at[e * 4 + a] === at[n * 4 + a] && nor[e * 4 + a] === nor[n * 4 + a] && col[e * 4 + a] === col[n * 4 + a];
            if (same) break;
          }
          if (e < 0) { e = n; next[n] = head[h]; head[h] = n++; }
          three.push(e);
        }
        if (three[0] !== three[1] && three[1] !== three[2] && three[0] !== three[2]) for (const e of three) index[m++] = e;
      }
      if (!m) continue;
      out.push({
        level,
        mid: [0, 1, 2].map((a) => (lo[a] + hi[a]) / 2) as Piece['mid'],
        half: [0, 1, 2].map((a) => (hi[a] - lo[a]) / 2) as Piece['half'],
        at: at.slice(0, n * 4), nor: nor.slice(0, n * 4), col: col.slice(0, n * 4), uv: uv.slice(0, n * 2),
        index: n < 65536 ? Uint16Array.from(index.subarray(0, m)) : index.slice(0, m),
        clear: key.endsWith('c') || undefined,
      });
    }
  }
  return out;
}
