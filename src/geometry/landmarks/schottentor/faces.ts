import earcut from 'earcut';
import type { Pt2 } from '../../../types';
import type { V3 } from '../../heroes/iconicKit';

/** a wall somebody walks into: [x0, z0, x1, z1, foot, top] */
export type Block = [x0: number, z0: number, x1: number, z1: number, y0: number, y1: number];
/** the opening in the street, and houses: no surfaces, only told apart */
export const CUT = -1, HOUSE = -2;
const CELL = 2;
/** 2^WIDE squares each way are filled together, at the first visit */
const WIDE = 3;
/** numbers for each triangle: origin, two rows that give the shares of the second and third corner, height there and its rise towards both */
const ROW = 9;

/**
 * Triangles seen from above, sorted into squares: which surfaces lie over a point, and how high. Plain numbers for level.ts here and on the Mölkerbastei.
 * The triangles of a place are made when somebody first comes near.
 */
export class Faces {
  private readonly kinds: number[] = [];
  private readonly at: number[] = [];
  private readonly cells: Array<number[] | undefined>;
  private readonly waiting: Array<Array<{ make?: () => void }> | undefined>;
  private readonly nx: number;
  private readonly nz: number;
  private readonly wide: number;
  /** what the last look found: whether in an opening, in a house, and the surface; kind below 0: none */
  inside = false;
  house = false;
  kind = -1;
  y = 0;

  constructor(private readonly x0: number, private readonly z0: number, x1: number, z1: number) {
    [this.nx, this.nz] = [Math.ceil((x1 - x0) / CELL), Math.ceil((z1 - z0) / CELL)];
    this.wide = (this.nx >> WIDE) + 1;
    this.cells = new Array(this.nx * this.nz).fill(undefined);
    this.waiting = new Array(this.wide * ((this.nz >> WIDE) + 1)).fill(undefined);
  }
  /** what lies within the box of these points is added by `make`, once it is needed; with `split` each square of 16 m by itself, make is told which */
  later(points: Pt2[], make: (box: number[]) => void, split = false): void {
    let [x0, z0, x1, z1] = [Infinity, Infinity, -Infinity, -Infinity];
    for (const [x, z] of points) [x0, z0, x1, z1] = [Math.min(x0, x), Math.min(z0, z), Math.max(x1, x), Math.max(z1, z)];
    const all = { make: () => make([x0, z0, x1, z1]) };
    const W = CELL << WIDE;
    const own = (i: number, j: number) => { const [x, z] = [this.x0 + i * W, this.z0 + j * W]; return { make: () => make([x, z, x + W, z + W]) }; };
    const [i0, i1, j0, j1] = [this.cell(x0 - 1, this.x0, this.nx), this.cell(x1 + 1, this.x0, this.nx), this.cell(z0 - 1, this.z0, this.nz), this.cell(z1 + 1, this.z0, this.nz)].map((c) => c >> WIDE);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) (this.waiting[j * this.wide + i] ??= []).push(split ? own(i, j) : all);
  }
  private cell(v: number, from: number, n: number): number {
    return Math.max(0, Math.min(n - 1, Math.floor((v - from) / CELL)));
  }
  tri(kind: number, a: V3, b: V3, c: V3): void {
    const [e, f, g, h] = [b[0] - a[0], b[2] - a[2], c[0] - a[0], c[2] - a[2]];
    const area = e * h - g * f;
    if (Math.abs(area) < 1e-6) return;
    const k = this.kinds.push(kind) - 1;
    this.at.push(a[0], a[2], h / area, -g / area, -f / area, e / area, a[1], b[1] - a[1], c[1] - a[1]);
    const i0 = this.cell(Math.min(a[0], b[0], c[0]), this.x0, this.nx), i1 = this.cell(Math.max(a[0], b[0], c[0]), this.x0, this.nx);
    const j0 = this.cell(Math.min(a[2], b[2], c[2]), this.z0, this.nz), j1 = this.cell(Math.max(a[2], b[2], c[2]), this.z0, this.nz);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) (this.cells[j * this.nx + i] ??= []).push(k);
  }
  quad(kind: number, a: V3, b: V3, c: V3, d: V3): void {
    this.tri(kind, a, b, c);
    this.tri(kind, a, c, d);
  }
  /** triangles, three corners after three */
  list(kind: number, t: V3[]): void {
    for (let i = 0; i < t.length; i += 3) this.tri(kind, t[i], t[i + 1], t[i + 2]);
  }
  flat(kind: number, ring: Pt2[], y: number, hole?: Pt2[]): void {
    const all = hole ? [...ring, ...hole] : ring;
    this.list(kind, earcut(all.flat(), hole ? [ring.length] : undefined).map((i): V3 => [all[i][0], y, all[i][1]]));
  }

  /** the highest surface up to `most`, or failing that the lowest */
  look(x: number, z: number, most: number): boolean {
    this.inside = this.house = false;
    this.kind = -1;
    const i = Math.floor((x - this.x0) / CELL), j = Math.floor((z - this.z0) / CELL);
    if (!(i >= 0 && j >= 0 && i < this.nx && j < this.nz)) return false;
    const w = (j >> WIDE) * this.wide + (i >> WIDE), near = this.waiting[w];
    if (near) {
      this.waiting[w] = undefined;
      for (const p of near) { p.make?.(); p.make = undefined; }
    }
    const { kinds, at } = this;
    for (const k of this.cells[j * this.nx + i] ?? []) {
      const o = k * ROW;
      const dx = x - at[o], dz = z - at[o + 1];
      const s = dx * at[o + 2] + dz * at[o + 3];
      if (s < -1e-7 || s > 1.0000001) continue;
      const r = dx * at[o + 4] + dz * at[o + 5];
      if (r < -1e-7 || s + r > 1.0000001) continue;
      const kind = kinds[k];
      if (kind === CUT) this.inside = true;
      else if (kind === HOUSE) this.house = true;
      else {
        const y = at[o + 6] + s * at[o + 7] + r * at[o + 8];
        if (this.kind < 0 || (y <= most ? y > this.y || this.y > most : y < this.y)) [this.kind, this.y] = [kind, y];
      }
    }
    return this.kind >= 0;
  }
  /** as look(), and past the hair cracks between neighbouring pieces */
  find(x: number, z: number, most: number): boolean {
    if (this.look(x, z, most)) return true;
    const { inside, house } = this;
    if (inside && !house) for (const [u, v] of NEAR) if (this.look(x + u, z + v, most)) break;
    [this.inside, this.house] = [inside, house];
    return this.kind >= 0;
  }
}
const NEAR = [0.1, 0.3, 0.6].flatMap((r) => Array.from({ length: 8 }, (_, i): Pt2 => [Math.cos((i * Math.PI) / 4) * r, Math.sin((i * Math.PI) / 4) * r]));

/** walls along a line of points, open or closed */
export const walls = (line: Pt2[], y0: number, y1: number, closed = false): Block[] =>
  line.flatMap((a, i): Block[] => { const b = line[i + 1] ?? (closed ? line[0] : undefined); return b ? [[a[0], a[1], b[0], b[1], y0, y1]] : []; });
