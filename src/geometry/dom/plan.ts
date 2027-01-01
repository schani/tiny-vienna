import type { Vector3 } from 'three';
import type { Ways } from '../../render/indoors';
import { APSES } from '../heroes/domApses';
import { AXIS } from '../heroes/domRoof';
import { FLOOR, type Solid } from './insideKit';
import { APSE, NAVE, STEPS, WALL, WEST_END } from './shell';

/** Where one can walk in the cathedral, in its own axes: a raster of 10 cm. */
const CELL = 0.1, X0 = -31, Z0 = -32, W = 1040, H = 660;

const within = (p: readonly (readonly [number, number])[], x: number, z: number) => p.reduce((odd, [ax, az], i) => {
  const [bx, bz] = p[(i + 1) % p.length];
  return az > z !== bz > z && x < ax + ((z - az) / (bz - az)) * (bx - ax) ? !odd : odd;
}, false);

export class Plan implements Ways {
  private readonly open = new Uint8Array(W * H);

  constructor(solids: Solid[]) {
    const z = (d: number) => AXIS + d;
    const rect = (x0: number, x1: number, d0: number, d1: number) => this.fill([[x0, z(d0)], [x1, z(d0)], [x1, z(d1)], [x0, z(d1)]], 1);
    rect(-30.2, WEST_END + 0.5, -NAVE, NAVE);
    rect(WEST_END, 59.6, -WALL, WALL);
    for (const s of [-1, 1]) {
      this.fill([[59.5, z(0)], [59.5, z(s * WALL)], [63.4, z(s * 13.9)], [63.4, z(0)]], 1);
      rect(21.4, 29.6, s > 0 ? WALL - 0.5 : -31, s > 0 ? 31 : -WALL + 0.5);
    }
    this.fill([[62, z(-5.75)], ...APSE.map(([x, d]): [number, number] => [x, z(d)]).reverse(), [62, z(5.75)]], 1);
    // benches along the walls
    for (const s of [-1, 1]) this.fill([[WEST_END, z(s * WALL)], [21.4, z(s * WALL)], [21.4, z(s * (WALL - 0.4))], [WEST_END, z(s * (WALL - 0.4))]], 0);
    for (const p of solids) this.fill(p, 0);
  }

  private fill(p: Solid, value: number): void {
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
  }

  /** whether this place is under the vaults or in the walls around them */
  static covers(x: number, z: number): boolean {
    const d = Math.abs(z - AXIS);
    // round the three apses by their outer walls: the corners between them belong to the square. Their outline begins at 60.1 on
    // one side and 60.2 on the other; taking it from 60 left a strip across the choir that counted as the street.
    if (x > 60.25) return within(APSES, x, z);
    return x > -30.7 && d < (x < WEST_END ? NAVE + 0.4 : x > 20.8 && x < 30.2 ? 31.2 : WALL + 0.6);
  }
  covers({ x, y, z }: Vector3): boolean {
    return y < 28 && Plan.covers(x, z);
  }
  /** in the porch or in the church */
  under({ x, z }: Vector3): boolean {
    return Plan.covers(x, z) || (x > -33.9 && x <= -30.7 && Math.abs(z - AXIS) < 1);
  }
  free({ x, z }: Vector3, from: Vector3): boolean | null {
    const d = z - AXIS;
    if (x < -35.8 || (x < -30.25 && Math.abs(d) > 1.7)) return null;
    // the square just before the porch, which the city takes for a wall, then porch and door
    if (x < -33.9) return true;
    if (x < -30.25) return Math.abs(d) < 0.98;
    if (!this.under(from)) return null;
    if (x < X0 + W * CELL && Math.abs(z - Z0 - (H * CELL) / 2) < (H * CELL) / 2) return this.open[Math.floor((z - Z0) / CELL) * W + Math.floor((x - X0) / CELL)] === 1 || (x < -29.6 && Math.abs(d) < 0.98);
    return null;
  }
  floor({ x, z }: Vector3): number {
    const d = Math.abs(z - AXIS);
    if (d < NAVE + 0.9) for (const s of [...STEPS].reverse()) if (x > s.x) return s.y;
    // platform of the altar in the crossing
    const u = Math.abs(x - 28.6);
    if (u < 2.75 && d < 4.05) return FLOOR + 0.3;
    if (u < 3.1 && d < 4.4) return FLOOR + 0.15;
    return FLOOR;
  }
}
