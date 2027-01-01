import type { Vector3 } from 'three';
import type { Ways } from '../../render/indoors';
import type { V2 } from '../heroes/churchKit';
import { FLOOR } from './kit';
import { BAY, BEAM, BLOCK, COLUMN, onOval, taken } from './plan';
import { LINK, PORCH, PORTAL, RISE, WELL } from './stairs';

/** Where one can walk between the square and the end of the hall: two rasters of 10 cm, one for what lies on the level of the street, one for that of the hall; the stairs are on both. Heights from the street. */
const CELL = 0.1, X0 = -57, Z0 = -18, W = 970, H = 360;
/** room for one's shoulders, and between the lower level and the upper one */
const BODY = 0.3, BETWEEN = 6.2;
export const STREET = 0.24, HALF = FLOOR + (STREET - FLOOR) / 2;

class Raster {
  private readonly open = new Uint8Array(W * H);
  fill(p: readonly V2[], value = 1): this {
    const zs = p.map((q) => q[1]);
    const [from, to] = [Math.max(0, Math.floor((Math.min(...zs) - Z0) / CELL)), Math.min(H - 1, Math.ceil((Math.max(...zs) - Z0) / CELL))];
    for (let j = from; j <= to; j++) {
      const z = Z0 + (j + 0.5) * CELL, cut: number[] = [];
      for (let i = 0; i < p.length; i++) {
        const [a, b] = [p[i], p[(i + 1) % p.length]];
        if (a[1] > z !== b[1] > z) cut.push(a[0] + ((z - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
      }
      cut.sort((a, b) => a - b);
      for (let c = 0; c + 1 < cut.length; c += 2) this.open.fill(value, j * W + Math.max(0, Math.ceil((cut[c] - X0) / CELL - 0.5)), j * W + Math.max(0, Math.min(W, Math.ceil((cut[c + 1] - X0) / CELL - 0.5))));
    }
    return this;
  }
  rect(x0: number, x1: number, z0: number, z1: number, value = 1): this { return this.fill([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], value); }
  round(x: number, z: number, r: number, value = 0): this { return this.fill(Array.from({ length: 40 }, (_, i): V2 => [x + r * Math.cos((i / 40) * 6.2832), z + r * Math.sin((i / 40) * 6.2832)]), value); }
  at(x: number, z: number): boolean { const i = Math.floor((x - X0) / CELL), j = Math.floor((z - Z0) / CELL); return i >= 0 && i < W && j >= 0 && j < H && this.open[j * W + i] === 1; }
}

const { low, high } = RISE;
const wide = (v: number, a: number, b: number) => v > a && v < b;

export class Rooms implements Ways {
  private readonly street = new Raster();
  private readonly hall = new Raster();

  constructor() {
    const b = BODY, s = this.street, h = this.hall;
    // passage, the way through, the room under the stairs with its arcade
    s.rect(PORTAL.x - PORTAL.half + b, PORTAL.x + PORTAL.half - b, PORCH.z1 - 0.6, 11).rect(PORCH.x0 + b, PORCH.x1 - b, PORCH.z0 + b, PORCH.z1 - b);
    s.rect(LINK.x0 - 0.6, LINK.x1 + 0.6, LINK.z0 + b, LINK.z1 - b);
    s.rect(RISE.x1 + 0.45 + b, WELL.x1 - b, WELL.z0 + b, high.z0 + 0.1);
    s.rect(RISE.x1 - 0.3, RISE.x1 + 1, low.z0 + 0.35 + b, low.z1 - 0.4 - b).rect(RISE.x1 - 0.3, RISE.x1 + 1, low.z1 + 0.4 + b, high.z0 - 0.4 - b);
    s.rect(RISE.x0 + 1.0, RISE.x1 + 0.1, low.z1 + 0.55 + b, high.z0 - 0.4 - b);
    // Roman reliefs project from the stairwell wall beside the first flight.
    s.rect(RISE.x1, WELL.x1, WELL.z0, WELL.z0 + b + 0.2, 0);
    for (const r of [s, h]) {
      r.rect(RISE.x0 - 0.2, RISE.x1 + 0.1, low.z0 + b + 0.25, low.z1 - 0.55).rect(WELL.x0 + b, RISE.x0 - 0.85, WELL.z0 + b, WELL.z1 - b);
      // the balustrade of the landing is open where the flights begin
      r.rect(RISE.x0 - 1, RISE.x0 + 0.2, low.z0 + b, low.z1 - 0.65).rect(RISE.x0 - 1, RISE.x1 + 0.3, high.z0 + 0.6, high.z1 - b);
    }
    h.rect(RISE.x1 + 0.6 + b, WELL.x1 - 0.55, WELL.z0 + b, WELL.z1 - b).rect(RISE.x1 - 0.1, RISE.x1 + 1, high.z0 + 0.7, high.z1 - b);
    // through the door, 2.7 wide
    h.rect(WELL.x1 - 0.8, -38, -0.8, 0.8);
    for (const e of [-1, 1]) {
      const rect = (x0: number, x1: number, z: number) => h.rect(Math.min(e * x0, e * x1), Math.max(e * x0, e * x1), -z, z);
      rect(BLOCK.x1 + 0.75, 38.6 - b - 0.25, 5.6 - b - 0.1);
      // into the niches of the windows
      for (const [x, w] of [[29.7, 1.25], [17.3, 0.62]]) rect(x - w + b, x + w - b, 6.9);
      // walls beside the columns, then these with their plinths
      for (const z of [-1, 1]) {
        h.fill([[18.0, 5.6], [19.2, 4.72], [21.0, 4.72], [22.2, 5.6]].map(([x, d]): V2 => [e * x, z * d]), 0);
        h.rect(e * COLUMN.x - 1.08, e * COLUMN.x + 1.08, z * COLUMN.z - 1.05, z * COLUMN.z + 1.05, 0).rect(e * COLUMN.x - 1.08, e * COLUMN.x + 1.08, z * 4.9 - 0.85, z * 4.9 + 0.85, 0);
        h.fill([[36.9, 5.6], [38.4, 4.6], [38.7, 5.6]].map(([x, d]): V2 => [e * x, z * d]), 0);
      }
      rect(BLOCK.x0 - 1.2, BLOCK.x1 + 0.9, BLOCK.z - b - 0.2);
    }
    // the oval inside its cases, and its two bays
    h.fill(Array.from({ length: 96 }, (_, i): V2 => { const [x, z] = onOval((i / 96) * 360); return [x * (1 - 1.15 / 8.75), z * (1 - 1.15 / 14.2)]; }));
    h.rect(-BAY.half + b + 0.1, BAY.half - b - 0.1, -BAY.z + 0.9, BAY.z - 0.9);
    // the double pillars that carry its galleries
    for (const e of [-1, 1]) for (const z of [-1, 1]) for (const p of [[[3.5, 6.5], [4.0, 7.2], [4.8, 7.4], [5.6, 5.5], [5.1, 4.7], [4.2, 4.8], [3.85, 5.8]], [[1.0, 10.4], [1.9, 11.35], [2.95, 10.55], [3.4, 9.7], [2.5, 8.85], [1.3, 9.8]]]) h.fill(p.map(([x, d]): V2 => [e * x, z * d]), 0);
    // what stands about, with room for one's shoulders
    const r = b + CELL / 2;
    for (const [[x0, z0], , [x1, z1]] of taken()) h.rect(Math.min(x0, x1) - r, Math.max(x0, x1) + r, Math.min(z0, z1) - r, Math.max(z0, z1) + r, 0);
    // the emperor on his step
    h.round(0, 0, 1.24 + 0.22);
  }

  private static covers(x: number, z: number): boolean {
    return wide(x, WELL.x0 - 0.5, WELL.x1 + 1) && wide(z, WELL.z0 - 0.6, WELL.z1 + 0.6) || wide(x, WELL.x1, 39.9) && Math.abs(z) < 9.6 || Math.abs(x) < (Math.abs(z) < 15.3 ? 8.6 : 7.8) && Math.abs(z) < 17.6 || (Math.abs(x - PORTAL.x) < PORTAL.half + 0.2 && wide(z, 9, 10.1));
  }
  covers({ x, y, z }: Vector3): boolean { return y < 40 && Rooms.covers(x, z); }
  under({ x, z }: Vector3): boolean { return Rooms.covers(x, z) || (Math.abs(x - PORTAL.x) < PORTAL.half && wide(z, 10, 10.9)); }
  free({ x, z }: Vector3, { x: fx, y, z: fz }: Vector3): boolean | null {
    const d = Math.abs(x - PORTAL.x);
    // the square before the portal, which the city takes for a wall
    if (z > 10.9 && y < BETWEEN) return d < 2.6 && z < 12.4 && wide(fz, 9, 15) ? true : null;
    if (z > PORCH.z1 - BODY && y < BETWEEN) return z > 10.6 && d > PORTAL.half ? null : d < PORTAL.half - BODY && (Rooms.covers(fx, fz) || Math.abs(fx - PORTAL.x) < 2.8);
    if (!this.under({ x: fx, z: fz } as Vector3)) return null;
    return (y < BETWEEN && !(x < RISE.x1 + 0.35 && z > high.z0) && !(fx < RISE.x1 + 0.3 && y > HALF + 0.2) ? this.street : this.hall).at(x, z);
  }
  floor({ x, y, z }: Vector3): number {
    if (x < RISE.x1 && x > WELL.x0 - 0.5) {
      const up = Math.max(0, Math.min(1, (RISE.x1 - x) / (RISE.x1 - RISE.x0)));
      if (z < low.z1) return STREET + (HALF - STREET) * up;
      if (z > high.z0) return FLOOR + (HALF - FLOOR) * up;
      return x < RISE.x0 ? HALF : STREET;
    }
    if (y < BETWEEN) return STREET;
    const r = Math.hypot(x, z);
    return r < 1.24 ? FLOOR + 0.166 : FLOOR;
  }
}
