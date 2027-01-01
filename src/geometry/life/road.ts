import type { Pt2 } from '../../types';
import { covered } from '../landmarks/hohe-bruecke/level';
import type { Path } from './path';

/**
 * Who may be where. Before it moves on, everything on wheels claims the ground it is about to cover, in squares of half a metre, and gives it
 * back behind it; nobody drives over ground that is taken.
 */

const CELL = 0.5;
/** claims are this much wider than the body, so that two bodies never touch between the middles of squares */
export const MARGIN = 0.36;
/** and this much when it squeezes past somebody who stands */
export const TIGHT = 0.12;

export interface Body {
  id: number;
  v: number;
  x: number;
  z: number;
  fx: number;
  fz: number;
  rails: boolean;
  path: Path;
  /** seconds it has been standing */
  wait: number;
  /** what holds it up */
  why: string;
  /** the squares its body takes here and as far as it has claimed */
  solid: () => Set<number>;
  /** the squares its body takes here */
  under: () => Set<number>;
}

export const cellOf = (x: number, z: number): number => (Math.floor(x / CELL) + 8192) * 16384 + Math.floor(z / CELL) + 8192;

/** squares under a rectangle from `back` to `front` of (x, z) along f, `half` wide to each side */
export function cover(out: number[], x: number, z: number, fx: number, fz: number, front: number, back: number, half: number): void {
  const ex = Math.max(Math.abs(fx) * front, Math.abs(fx) * back) + Math.abs(fz) * half, ez = Math.max(Math.abs(fz) * front, Math.abs(fz) * back) + Math.abs(fx) * half;
  for (let i = Math.floor((x - ex) / CELL); i <= Math.floor((x + ex) / CELL); i++)
    for (let j = Math.floor((z - ez) / CELL); j <= Math.floor((z + ez) / CELL); j++) {
      const dx = (i + 0.5) * CELL - x, dz = (j + 0.5) * CELL - z;
      const a = dx * fx + dz * fz, b = dx * fz - dz * fx;
      if (a <= front && a >= -back && Math.abs(b) <= half) out.push((i + 8192) * 16384 + j + 8192);
    }
}

/** the same square of the street below a bridge */
export const sunk = (cell: number): number => (covered((Math.floor(cell / 16384) - 8191.5) * CELL, ((cell % 16384) - 8191.5) * CELL) ? cell + 2 ** 28 : cell);

const SPAN = 65536;
export const CYCLE = 44;

export class Road {
  /** seconds */
  time = 0;
  /** squares: owner, and the last sample of the owner's way that needs it */
  private readonly taken = new Map<number, number>();
  readonly bodies = new Map<number, Body>();
  /** is someone on foot within r of (x, z), or will be within t seconds? */
  people: ((x: number, z: number, r: number, t?: number) => boolean) | null = null;
  /** Paint under the wheels, shared by rail and road vehicles. */
  crossing: (x: number, z: number) => boolean = () => false;
  /** streets that trams may cross */
  readonly streets: Array<{ a: Pt2; b: Pt2; lights: boolean }> = [];
  /** middle lines of the tracks */
  readonly tracks: Array<{ a: Pt2; b: Pt2 }> = [];
  /** direction of the Ring; streets along it are green together */
  axis = 0;
  private ids = 1;

  reset(): void {
    this.time = 0;
    this.taken.clear();
    this.bodies.clear();
    this.people = null;
    this.streets.length = this.tracks.length = 0;
  }
  newId(): number {
    return this.ids++;
  }

  groupOf(heading: number): 0 | 1 {
    return Math.abs(Math.cos(heading - this.axis)) > 0.7 ? 0 : 1;
  }
  green(group: 0 | 1): boolean {
    const t = this.time % CYCLE;
    return group === 0 ? t < 19 : t >= 22 && t < 41;
  }

  owner(cell: number): number {
    const v = this.taken.get(cell);
    return v === undefined ? 0 : Math.floor(v / SPAN);
  }
  /** would someone on foot at (x, z) walk into a vehicle, or right before one, at (ax, az)? */
  bars(x: number, z: number, ax: number, az: number): boolean {
    const c = cellOf(ax, az), o = this.owner(c), b = o ? this.bodies.get(o) : undefined;
    return !!b && (b.under().has(c) || (b.v > 0.3 && this.owner(cellOf(x, z)) !== o));
  }
  /** is a vehicle right here? */
  on(x: number, z: number): boolean {
    const c = cellOf(x, z), o = this.owner(c);
    return !!o && !!this.bodies.get(o)?.under().has(c);
  }
  /** which way to step for someone in the way of a vehicle; null where nothing comes */
  aside(x: number, z: number): number | null {
    const c = cellOf(x, z), o = this.owner(c), b = o ? this.bodies.get(o) : undefined;
    if (!b || (b.wait > 20 && b.why !== 'person')) return null;
    const { path } = b, j = Math.min(this.sample(c), path.n - 1), fx = path.fx[j], fz = path.fz[j];
    const left = (x - path.x[j]) * fz - (z - path.z[j]) * fx > 0 ? 1 : -1;
    return Math.atan2(left * fz, -left * fx);
  }
  /** sample of its owner's way that needs a square */
  sample(cell: number): number {
    return (this.taken.get(cell) ?? 0) % SPAN;
  }
  take(cell: number, id: number, sample: number): void {
    this.taken.set(cell, id * SPAN + sample);
  }
  /** gives back what sample was the last to need */
  leave(cell: number, id: number, sample: number): void {
    if (this.taken.get(cell) === id * SPAN + sample) this.taken.delete(cell);
  }
}

/** shared by streets and rails */
export const road = new Road();
