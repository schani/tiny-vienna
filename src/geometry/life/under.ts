import { belowAt, belowWall } from '../below';
import { brink } from '../landmarks/hohe-bruecke/level';
import { groundHeight } from '../terrain';
import { BLOCK, GRASS, KEEP_OUT, PARKED, ROAD, TRACK, WATER, type WalkGrid } from './grid';

/** squares of a tile each way */
const N = 16;
/** this far below the street is another storey */
const STOREY = 1.2;
const STAIRS = new Set(['stairs', 'escalator', 'steps', 'ramp']);

interface Tile { flags: Uint8Array; heights: Float32Array }

/**
 * Where people walk off the streets: quays, subways, the bastion, and the stairs there from the street. Same squares as the map of the streets,
 * worked out as somebody comes by; beyond the models it is the street.
 */
export class Under {
  private readonly tiles = new Map<number, Tile>();

  constructor(private readonly street: WalkGrid) {}

  paving(x: number, z: number): number {
    const y = this.street.height(x, z);
    return y + (y > 1 ? 0 : groundHeight(x, z));
  }

  private tile(p: number, q: number): Tile {
    const key = p * 65536 + q, known = this.tiles.get(key);
    if (known) return known;
    const { street: { res, ox, oz }, street } = this;
    const t: Tile = { flags: new Uint8Array(N * N), heights: new Float32Array(N * N) };
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const x = ox + (p * N + i + 0.5) * res, z = oz + (q * N + j + 0.5) * res;
        const top = this.paving(x, z), high = belowAt(x, z);
        // something spans it, or the street does; the head of a flight of stairs is no roof for the hall it leads to
        const low = !high || (high.y > top - STOREY && !STAIRS.has(high.kind)) ? belowAt(x, z, top - 2.5) : null;
        const at = low && low.y < top - STOREY ? low : high;
        const k = j * N + i;
        t.heights[k] = at ? at.y : top;
        t.flags[k] = !at ? street.get(x, z) & (brink(x, z) ? ~PARKED : ~0) : at.kind === 'water' ? WATER : at.kind === 'wall' ? BLOCK : at.kind === 'lawn' || at.kind === 'island' ? GRASS : at.kind === 'track' ? TRACK : at.kind === 'road' ? ROAD : 0;
        // what stands on a quay under the open sky is on the map of the streets
        if (at && at === high && at.kind !== 'wall') t.flags[k] |= street.get(x, z) & (high.river ? BLOCK : 0);
        if (belowWall(x, z, t.heights[k], 0.38)) t.flags[k] |= BLOCK;
      }
    this.tiles.set(key, t);
    return t;
  }

  private look<T>(x: number, z: number, from: (t: Tile, k: number) => T, none: T): T {
    const { res, ox, oz, w, h } = this.street;
    const i = Math.floor((x - ox) / res), j = Math.floor((z - oz) / res);
    if (i < 0 || j < 0 || i >= w || j >= h) return none;
    return from(this.tile(Math.floor(i / N), Math.floor(j / N)), (j % N) * N + (i % N));
  }

  get(x: number, z: number): number {
    return this.look(x, z, (t, k) => t.flags[k], BLOCK);
  }
  free(x: number, z: number, mask = KEEP_OUT): boolean {
    return (this.get(x, z) & mask) === 0;
  }
  /** what a foot treads on, terrain included */
  floor(x: number, z: number): number {
    const about = this.look(x, z, (t, k) => t.heights[k], 0.2);
    const y = belowAt(x, z, about + 0.3)?.y;
    return y !== undefined && Math.abs(y - about) < 0.7 ? y : about;
  }
  /** a storey below ground, with the street on top? */
  covered(x: number, z: number): boolean {
    const high = belowAt(x, z);
    return !high || high.y > this.paving(x, z) - 0.5;
  }
  /** can one step over to the street here? A kerb or a tread at most */
  meets(x: number, z: number): boolean {
    return Math.abs(this.floor(x, z) - this.paving(x, z)) < 0.25;
  }
}
