import { inBody } from './meshSolids';
import type { Pt2 } from '../../types';
import { free } from '../../render/free';
import type { Ramp } from '../ramps';
import { terraceLevel } from '../terrace';

export const BLOCK = 1;
export const ROAD = 2;
export const TRACK = 4;
export const GRASS = 8;
export const WATER = 16;
/** a parked vehicle and a shoulder's width around it; only people mind it */
export const PARKED = 32;
/** Reserved by the crowd all year. Only the visible season stops the camera. */
export const MARKET = 64;
export const GARDEN = 128;
export const KEEP_OUT = BLOCK | ROAD | TRACK | GRASS | WATER | PARKED;

// The optional vertical extent separates street furniture from stairs or
// a quay directly underneath it. Unlevelled posts retain their old test.
type Post = [x: number, z: number, radius: number, base?: number, height?: number];
/** What a worker sends of the walk grid. */
export interface WalkCells { x0: number; z0: number; x1: number; z1: number; cells: Uint8Array; heights: Uint8Array; surf: Uint8Array; ramps: Ramp[]; posts?: Post[] }

/** 0.5 m occupancy raster of the street level: buildings, carriageways, tracks, lawns, water, monuments. */
export class WalkGrid {
  readonly res = 0.5;
  readonly ox: number;
  readonly oz: number;
  readonly w: number;
  readonly h: number;
  cells: Uint8Array;
  /** Surface height in cm (0 = unknown). */
  heights: Uint8Array;
  /** Low six bits: walkmap SURF + 1 (0 unknown). High two bits: kerb markings. */
  surf: Uint8Array;
  /** Garage ramps: carriageway that slopes below the street. */
  readonly ramps: Ramp[];

  private tw8 = 0;
  private tw16 = 0;
  private cellTiles: Int32Array | null = null;
  private cellPool: Uint8Array | null = null;
  private cellExtra: Uint8Array[] | null = null;
  private heightTiles: Int32Array | null = null;
  private heightPool: Uint8Array | null = null;
  private heightLut: Uint8Array | null = null;
  private surfTiles: Int32Array | null = null;
  private surfPool: Uint8Array | null = null;

  constructor(readonly parts: Pick<WalkCells, 'x0' | 'z0' | 'x1' | 'z1'> & Partial<WalkCells>) {
    this.ox = parts.x0;
    this.oz = parts.z0;
    this.w = Math.ceil((parts.x1 - parts.x0) / this.res);
    this.h = Math.ceil((parts.z1 - parts.z0) / this.res);
    const n = this.w * this.h;
    this.cells = parts.cells ??= new Uint8Array(n);
    this.heights = parts.heights ??= new Uint8Array(n);
    this.surf = parts.surf ??= new Uint8Array(n);
    this.ramps = parts.ramps ??= [];
  }

  // A raster cell plus the shoulder probes would close the gaps between
  // bollards. Index their true centres only for the first-person walker.
  private posts?: Map<number, Post[]>;
  clearOfPosts(x: number, z: number, floor?: number): boolean {
    if (inBody(x, z, floor ?? this.height(x, z))) return false;
    if (!this.posts) {
      this.posts = new Map();
      for (const post of this.parts.posts ?? []) {
        const [px, pz] = post;
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
          const key = (Math.floor(px / 2) + i) * 4096 + Math.floor(pz / 2) + j;
          const group = this.posts.get(key);
          if (group) group.push(post);
          else this.posts.set(key, [post]);
        }
      }
    }
    const near = this.posts.get(Math.floor(x / 2) * 4096 + Math.floor(z / 2));
    return !near || near.every(([u, v, r, base, height = 1.3]) =>
      (u - x) ** 2 + (v - z) ** 2 >= (r + 0.32) ** 2 ||
      (base !== undefined && floor !== undefined && (floor + 1.85 < base || floor > base + height)));
  }

  private cellIJ(i: number, j: number): number {
    if (!this.cellTiles) return this.cells[j * this.w + i];
    const idx = this.cellTiles[(j >> 3) * this.tw8 + (i >> 3)];
    if (idx >= 0) return this.cellPool![idx + ((j & 7) << 3) + (i & 7)];
    return idx >= -256 ? -1 - idx : this.cellExtra![-257 - idx][((j & 7) << 3) + (i & 7)];
  }

  private heightIJ(i: number, j: number): number {
    if (!this.heightTiles) return this.heights[j * this.w + i];
    const idx = this.heightTiles[(j >> 3) * this.tw8 + (i >> 3)];
    if (idx < 0) return -1 - idx;
    const off = ((j & 7) << 3) + (i & 7);
    if (this.heightLut) {
      const b = this.heightPool![idx + (off >> 1)];
      return this.heightLut[off & 1 ? b >> 4 : b & 15];
    }
    return this.heightPool![idx + off];
  }

  private surfBitsIJ(i: number, j: number): number {
    if (!this.surfTiles) {
      const v = this.surf[j * this.w + i];
      return (v & 63 ? 1 : 0) | (v & 128 ? 2 : 0);
    }
    const idx = this.surfTiles[(j >> 4) * this.tw16 + (i >> 4)];
    if (idx < 0) return -1 - idx;
    const off = ((j & 15) << 4) + (i & 15);
    return (this.surfPool![idx + (off >> 2)] >> ((off & 3) << 1)) & 3;
  }

  /** Replace the three dense 0.5 m rasters with sparse tile pools once traffic and crowd setup finish. */
  compact(): void {
    if (this.cellTiles || !this.cells.length) return;
    const { w, h, cells, heights, surf } = this;
    const tw8 = (w + 7) >> 3, th8 = (h + 7) >> 3;
    const tw16 = (w + 15) >> 4, th16 = (h + 15) >> 4;
    this.tw8 = tw8;
    this.tw16 = tw16;

    // 1. cells: 8x8 tiles (negative entry = uniform byte -1 - v, non-negative = offset into pool)
    const cTiles = new Int32Array(tw8 * th8);
    let cMixed = 0;
    for (let tj = 0; tj < th8; tj++) {
      const y0 = tj << 3, y1 = Math.min(h, y0 + 8);
      for (let ti = 0; ti < tw8; ti++) {
        const x0 = ti << 3, x1 = Math.min(w, x0 + 8), first = cells[y0 * w + x0];
        let same = true;
        outer: for (let y = y0; y < y1; y++) {
          const row = y * w;
          for (let x = x0; x < x1; x++) if (cells[row + x] !== first) { same = false; break outer; }
        }
        cTiles[tj * tw8 + ti] = same ? -1 - first : cMixed++ << 6;
      }
    }
    const cPool = new Uint8Array(cMixed << 6);
    for (let tj = 0; tj < th8; tj++) {
      const y0 = tj << 3, y1 = Math.min(h, y0 + 8);
      for (let ti = 0; ti < tw8; ti++) {
        const base = cTiles[tj * tw8 + ti];
        if (base < 0) continue;
        const x0 = ti << 3, x1 = Math.min(w, x0 + 8);
        for (let y = y0; y < y1; y++) {
          const row = y * w, dst = base + ((y - y0) << 3);
          for (let x = x0; x < x1; x++) cPool[dst + (x - x0)] = cells[row + x];
        }
      }
    }

    // 2. heights: 8x8 tiles, 4-bit nibbles when <= 16 unique values (exact 16-entry LUT), else 8-bit
    const seen = new Uint8Array(256);
    let unique = 0;
    for (let i = 0; i < heights.length; i++) {
      const v = heights[i];
      if (!seen[v]) { seen[v] = 1; unique++; }
    }
    const use4 = unique <= 16;
    let lut: Uint8Array | null = null, inv: Uint8Array | null = null;
    if (use4) {
      lut = new Uint8Array(unique);
      inv = new Uint8Array(256);
      for (let v = 0, k = 0; v < 256; v++) if (seen[v]) { lut[k] = v; inv[v] = k++; }
    }
    const hShift = use4 ? 5 : 6;
    const hTiles = new Int32Array(tw8 * th8);
    let hMixed = 0;
    for (let tj = 0; tj < th8; tj++) {
      const y0 = tj << 3, y1 = Math.min(h, y0 + 8);
      for (let ti = 0; ti < tw8; ti++) {
        const x0 = ti << 3, x1 = Math.min(w, x0 + 8), first = heights[y0 * w + x0];
        let same = true;
        outer: for (let y = y0; y < y1; y++) {
          const row = y * w;
          for (let x = x0; x < x1; x++) if (heights[row + x] !== first) { same = false; break outer; }
        }
        hTiles[tj * tw8 + ti] = same ? -1 - first : hMixed++ << hShift;
      }
    }
    const hPool = new Uint8Array(hMixed << hShift);
    for (let tj = 0; tj < th8; tj++) {
      const y0 = tj << 3, y1 = Math.min(h, y0 + 8);
      for (let ti = 0; ti < tw8; ti++) {
        const base = hTiles[tj * tw8 + ti];
        if (base < 0) continue;
        const x0 = ti << 3, x1 = Math.min(w, x0 + 8);
        if (inv) {
          for (let y = y0; y < y1; y++) {
            const row = y * w, dy = (y - y0) << 3;
            for (let x = x0; x < x1; x++) {
              const off = dy + (x - x0);
              hPool[base + (off >> 1)] |= inv[heights[row + x]] << ((off & 1) << 2);
            }
          }
        } else {
          for (let y = y0; y < y1; y++) {
            const row = y * w, dst = base + ((y - y0) << 3);
            for (let x = x0; x < x1; x++) hPool[dst + (x - x0)] = heights[row + x];
          }
        }
      }
    }

    // 3. surf: 16x16 tiles, 2 bits per cell (bit 0 = surveyed surface, bit 1 = CROSSING)
    const sTiles = new Int32Array(tw16 * th16);
    let sMixed = 0;
    for (let tj = 0; tj < th16; tj++) {
      const y0 = tj << 4, y1 = Math.min(h, y0 + 16);
      for (let ti = 0; ti < tw16; ti++) {
        const x0 = ti << 4, x1 = Math.min(w, x0 + 16);
        const f = surf[y0 * w + x0], first = (f & 63 ? 1 : 0) | (f & 128 ? 2 : 0);
        let same = true;
        outer: for (let y = y0; y < y1; y++) {
          const row = y * w;
          for (let x = x0; x < x1; x++) {
            const v = surf[row + x];
            if (((v & 63 ? 1 : 0) | (v & 128 ? 2 : 0)) !== first) { same = false; break outer; }
          }
        }
        sTiles[tj * tw16 + ti] = same ? -1 - first : sMixed++ << 6;
      }
    }
    const sPool = new Uint8Array(sMixed << 6);
    for (let tj = 0; tj < th16; tj++) {
      const y0 = tj << 4, y1 = Math.min(h, y0 + 16);
      for (let ti = 0; ti < tw16; ti++) {
        const base = sTiles[tj * tw16 + ti];
        if (base < 0) continue;
        const x0 = ti << 4, x1 = Math.min(w, x0 + 16);
        for (let y = y0; y < y1; y++) {
          const row = y * w, dy = (y - y0) << 4;
          for (let x = x0; x < x1; x++) {
            const v = surf[row + x], bits = (v & 63 ? 1 : 0) | (v & 128 ? 2 : 0);
            if (!bits) continue;
            const off = dy + (x - x0);
            sPool[base + (off >> 2)] |= bits << ((off & 3) << 1);
          }
        }
      }
    }

    this.cellTiles = cTiles;
    this.cellPool = cPool;
    this.cellExtra = [];
    this.heightTiles = hTiles;
    this.heightPool = hPool;
    this.heightLut = lut;
    this.surfTiles = sTiles;
    this.surfPool = sPool;

    free(cells);
    free(heights);
    free(surf);
    this.cells = this.parts.cells = new Uint8Array(0);
    this.heights = this.parts.heights = new Uint8Array(0);
    this.surf = this.parts.surf = new Uint8Array(0);
  }

  surfAt(x: number, z: number): number {
    const i = Math.floor((x - this.ox) / this.res);
    const j = Math.floor((z - this.oz) / this.res);
    if (i < 0 || j < 0 || i >= this.w || j >= this.h) return 0;
    return this.surfTiles ? this.surfBitsIJ(i, j) & 1 : this.surf[j * this.w + i] & 63;
  }

  crossing(x: number, z: number): boolean {
    const i = Math.floor((x - this.ox) / this.res);
    const j = Math.floor((z - this.oz) / this.res);
    return i >= 0 && j >= 0 && i < this.w && j < this.h && !!(this.surfBitsIJ(i, j) & 2);
  }

  heightAt(k: number): number {
    if (!this.heightTiles) return this.heights[k];
    const i = k % this.w;
    return this.heightIJ(i, (k - i) / this.w);
  }

  height(x: number, z: number, fallback = 0.2): number {
    const raised = terraceLevel(x, z);
    if (raised !== null) return raised;
    const i = Math.floor((x - this.ox) / this.res);
    const j = Math.floor((z - this.oz) / this.res);
    if (i < 0 || j < 0 || i >= this.w || j >= this.h) return fallback;
    const h = this.heightIJ(i, j);
    return h ? h / 100 : fallback;
  }

  /** height of the paving under a wheel; it rolls up a kerb over half a metre */
  paving(x: number, z: number): number {
    const u = (x - this.ox) / this.res - 0.5, v = (z - this.oz) / this.res - 0.5;
    const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j;
    const at = (p: number, q: number) => (p < 0 || q < 0 || p >= this.w || q >= this.h ? 0 : this.heightIJ(p, q)) || 20;
    return ((at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b) / 100;
  }

  /** Cell under a point, -1 off the map. */
  index(x: number, z: number): number {
    const i = Math.floor((x - this.ox) / this.res);
    const j = Math.floor((z - this.oz) / this.res);
    return i < 0 || j < 0 || i >= this.w || j >= this.h ? -1 : j * this.w + i;
  }

  get(x: number, z: number): number {
    const i = Math.floor((x - this.ox) / this.res);
    const j = Math.floor((z - this.oz) / this.res);
    const bits = i < 0 || j < 0 || i >= this.w || j >= this.h ? BLOCK : this.cellIJ(i, j);
    return bits & (MARKET | GARDEN) ? bits | BLOCK : bits;
  }

  winter = false;
  canWalk(x: number, z: number): boolean {
    const i = Math.floor((x - this.ox) / this.res);
    const j = Math.floor((z - this.oz) / this.res);
    return i >= 0 && j >= 0 && i < this.w && j < this.h && !(this.cellIJ(i, j) & (BLOCK | WATER | PARKED | (this.winter ? MARKET : GARDEN)));
  }

  clearBit(k: number, flag: number): void {
    if (!this.cellTiles) {
      this.cells[k] &= ~flag;
      return;
    }
    const i = k % this.w, j = (k - i) / this.w;
    const t = (j >> 3) * this.tw8 + (i >> 3), idx = this.cellTiles[t], off = ((j & 7) << 3) + (i & 7);
    if (idx >= 0) this.cellPool![idx + off] &= ~flag;
    else if (idx < -256) this.cellExtra![-257 - idx][off] &= ~flag;
    else {
      const v = -1 - idx;
      if (!(v & flag)) return;
      const tile = new Uint8Array(64).fill(v);
      tile[off] &= ~flag;
      this.cellTiles[t] = -257 - (this.cellExtra!.push(tile) - 1);
    }
  }

  free(x: number, z: number, mask = KEEP_OUT): boolean {
    return (this.get(x, z) & mask) === 0;
  }

  /** True if a disc of radius r around (x,z) is clear (centre + 4 rim samples). */
  clearDisc(x: number, z: number, r: number, mask = KEEP_OUT): boolean {
    return (
      this.free(x, z, mask) && this.free(x + r, z, mask) && this.free(x - r, z, mask) && this.free(x, z + r, mask) && this.free(x, z - r, mask)
    );
  }

  /** Clear along the whole oriented rectangle (vehicle footprints). */
  clearRect(x: number, z: number, yaw: number, halfL: number, halfW: number, mask: number): boolean {
    const fx = Math.sin(yaw), fz = Math.cos(yaw);
    for (let a = -halfL; a <= halfL + 1e-6; a += Math.max(0.5, halfL / 3)) {
      for (const b of [-halfW, 0, halfW]) {
        if (!this.free(x + fx * a + fz * b, z + fz * a - fx * b, mask)) return false;
      }
    }
    return true;
  }

  fillPoly(pts: Pt2[], flag: number): void {
    this.fillRings([pts], (i) => (this.cells[i] |= flag));
  }

  /** Even-odd scanline fill over all rings (holes included); fn gets the cell index. */
  fillRings(rings: Pt2[][], fn: (i: number) => void): void {
    let minZ = Infinity, maxZ = -Infinity;
    for (const r of rings) for (const p of r) {
      minZ = Math.min(minZ, p[1]);
      maxZ = Math.max(maxZ, p[1]);
    }
    if (minZ === Infinity) return;
    const j0 = Math.max(0, Math.floor((minZ - this.oz) / this.res));
    const j1 = Math.min(this.h - 1, Math.ceil((maxZ - this.oz) / this.res));
    const xs: number[] = [];
    for (let j = j0; j <= j1; j++) {
      const z = this.oz + (j + 0.5) * this.res;
      xs.length = 0;
      for (const pts of rings) {
        if (pts.length < 3) continue;
        for (let k = 0, n = pts.length; k < n; k++) {
          const a = pts[k], b = pts[(k + 1) % n];
          if ((a[1] <= z && b[1] > z) || (b[1] <= z && a[1] > z)) {
            xs.push(a[0] + ((z - a[1]) / (b[1] - a[1])) * (b[0] - a[0]));
          }
        }
      }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const i0 = Math.max(0, Math.ceil((xs[k] - this.ox) / this.res - 0.5));
        const i1 = Math.min(this.w - 1, Math.floor((xs[k + 1] - this.ox) / this.res - 0.5));
        const row = j * this.w;
        for (let i = i0; i <= i1; i++) fn(row + i);
      }
    }
  }

  stampLine(pts: Pt2[], width: number, flag: number): void {
    const r = width / 2;
    for (let k = 0; k + 1 < pts.length; k++) {
      const [x1, z1] = pts[k];
      const [x2, z2] = pts[k + 1];
      const dx = x2 - x1, dz = z2 - z1;
      const L2 = dx * dx + dz * dz || 1e-6;
      const i0 = Math.max(0, Math.floor((Math.min(x1, x2) - r - this.ox) / this.res));
      const i1 = Math.min(this.w - 1, Math.ceil((Math.max(x1, x2) + r - this.ox) / this.res));
      const j0 = Math.max(0, Math.floor((Math.min(z1, z2) - r - this.oz) / this.res));
      const j1 = Math.min(this.h - 1, Math.ceil((Math.max(z1, z2) + r - this.oz) / this.res));
      for (let j = j0; j <= j1; j++) {
        const z = this.oz + (j + 0.5) * this.res;
        for (let i = i0; i <= i1; i++) {
          const x = this.ox + (i + 0.5) * this.res;
          const t = Math.max(0, Math.min(1, ((x - x1) * dx + (z - z1) * dz) / L2));
          const ex = x1 + t * dx - x, ez = z1 + t * dz - z;
          if (ex * ex + ez * ez <= r * r) this.cells[j * this.w + i] |= flag;
        }
      }
    }
  }

  stampCircle(x: number, z: number, r: number, flag: number): void {
    this.stampLine([[x, z], [x, z + 1e-3]], r * 2, flag);
  }

  /** the squares a rectangle touches: `half` long and `side` wide each way from its middle, turned to `yaw` */
  stampBox(x: number, z: number, yaw: number, half: number, side: number, flag: number, added?: number[]): void {
    const s = Math.sin(yaw), c = Math.cos(yaw), step = this.res / 2;
    const n = Math.ceil(half / step), m = Math.ceil(side / step);
    for (let i = -n; i <= n; i++)
      for (let j = -m; j <= m; j++) {
        const a = (half * i) / n, b = (side * j) / m;
        const u = Math.floor((x + s * a + c * b - this.ox) / this.res), v = Math.floor((z + c * a - s * b - this.oz) / this.res);
        if (u >= 0 && v >= 0 && u < this.w && v < this.h) {
          const k = v * this.w + u;
          if (!this.cellTiles) {
            if (added && !(this.cells[k] & flag)) added.push(k);
            this.cells[k] |= flag;
          } else {
            const t = (v >> 3) * this.tw8 + (u >> 3), idx = this.cellTiles[t], off = ((v & 7) << 3) + (u & 7);
            if (idx >= 0) {
              if (added && !(this.cellPool![idx + off] & flag)) added.push(k);
              this.cellPool![idx + off] |= flag;
            } else if (idx < -256) {
              const tile = this.cellExtra![-257 - idx];
              if (added && !(tile[off] & flag)) added.push(k);
              tile[off] |= flag;
            } else {
              const prev = -1 - idx;
              if (prev & flag) continue;
              if (added) added.push(k);
              const tile = new Uint8Array(64).fill(prev);
              tile[off] |= flag;
              this.cellTiles[t] = -257 - (this.cellExtra!.push(tile) - 1);
            }
          }
        }
      }
  }

  clear(flag: number, pts: Pt2[], width: number): void {
    const r = width / 2;
    for (let k = 0; k + 1 < pts.length; k++) {
      const [x1, z1] = pts[k];
      const [x2, z2] = pts[k + 1];
      const dx = x2 - x1, dz = z2 - z1;
      const L2 = dx * dx + dz * dz || 1e-6;
      const i0 = Math.max(0, Math.floor((Math.min(x1, x2) - r - this.ox) / this.res));
      const i1 = Math.min(this.w - 1, Math.ceil((Math.max(x1, x2) + r - this.ox) / this.res));
      const j0 = Math.max(0, Math.floor((Math.min(z1, z2) - r - this.oz) / this.res));
      const j1 = Math.min(this.h - 1, Math.ceil((Math.max(z1, z2) + r - this.oz) / this.res));
      for (let j = j0; j <= j1; j++) {
        const z = this.oz + (j + 0.5) * this.res;
        for (let i = i0; i <= i1; i++) {
          const x = this.ox + (i + 0.5) * this.res;
          const t = Math.max(0, Math.min(1, ((x - x1) * dx + (z - z1) * dz) / L2));
          const ex = x1 + t * dx - x, ez = z1 + t * dz - z;
          if (ex * ex + ez * ez <= r * r) this.cells[j * this.w + i] &= ~flag;
        }
      }
    }
  }
}

export interface Polyline {
  pts: Pt2[];
  cum: Float32Array;
  len: number;
}

export function polyline(pts: Pt2[]): Polyline {
  const cum = new Float32Array(pts.length);
  for (let i = 1; i < pts.length; i++) cum[i] = cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return { pts, cum, len: cum[pts.length - 1] || 0 };
}

/** Position, unit forward (fx,fz) at distance d (clamped). */
export function sampleAt(p: Polyline, d: number, out: { x: number; z: number; fx: number; fz: number }): void {
  const n = p.pts.length;
  if (d <= 0) d = 0;
  if (d >= p.len) d = p.len;
  let lo = 0, hi = n - 1;
  while (lo < hi - 1) {
    const mid = (lo + hi) >> 1;
    if (p.cum[mid] <= d) lo = mid;
    else hi = mid;
  }
  const seg = p.cum[hi] - p.cum[lo] || 1e-6;
  const t = (d - p.cum[lo]) / seg;
  const a = p.pts[lo], b = p.pts[hi];
  const dx = b[0] - a[0], dz = b[1] - a[1];
  const L = Math.hypot(dx, dz) || 1;
  out.x = a[0] + dx * t;
  out.z = a[1] + dz * t;
  out.fx = dx / L;
  out.fz = dz / L;
}
