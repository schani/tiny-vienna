import * as THREE from 'three';
import type { Pt2 } from '../types';
import type { Hole } from './heroes/hofburgWays';
import { Kit } from './kit';
import { inHole } from './openings';
import { Instances } from './roofPieces';

/** What gathers on fire walls and in courtyards: bricked-up windows, wall anchors, vents, cables, air conditioners, dishes, gas pipes. */

export interface ClutterWall {
  p: Pt2;
  q: Pt2;
  y0: number;
  y1: number;
  building: number;
  /** a courtyard has windows: texture offset at p and window axes per metre */
  axes: [number, number] | null;
  /** ways through the building */
  gaps?: Hole[] | null;
  /** top of the ground floor */
  above?: number;
}

const IRON = '#5b5754';
const PIPE = '#8f9594';
/** a metre of pipe or cable in pieces, to follow the wall once drawn out */
const run = (t: number, off: number, color: string, level = false) => {
  const rod = (sides: number) => new THREE.CylinderGeometry(t / 2, t / 2, 1, sides, 8, true).rotateZ(level ? Math.PI / 2 : 0);
  return new Kit().add(rod(t > 0.05 ? 8 : 5), color, level ? 0.5 : 0, level ? 0 : 0.5, off, 0, 0, 0, 1, 1, 1, rod(3));
};
/** x along the wall, z out of it */
const shapes = (): Record<string, Kit> => ({
  // frame of the old opening and its bricks, smeared over
  walled: new Kit().box(1.24, 1.95, 0.03, '#a39a8c').box(1.0, 1.7, 0.012, '#9a7763', 0, 0, 0.018).box(1.4, 0.09, 0.11, '#8f877b', 0, -1.0, 0.03),
  walledPlain: new Kit().box(1.1, 1.75, 0.022, '#aaa294').box(1.26, 0.08, 0.09, '#938b7f', 0, -0.9, 0.03),
  anchor: new Kit().beam([-0.24, -0.24, 0.02], [0.24, 0.24, 0.02], 0.035, IRON).beam([-0.24, 0.24, 0.03], [0.24, -0.24, 0.03], 0.035, IRON).box(0.09, 0.09, 0.06, '#4b4745', 0, 0, 0.03),
  vent: new Kit().box(0.3, 0.3, 0.03, '#9c9f9e').box(0.24, 0.03, 0.04, '#5d6060', 0, 0.08, 0.01).box(0.24, 0.03, 0.04, '#5d6060', 0, 0.02, 0.01).box(0.24, 0.03, 0.04, '#5d6060', 0, -0.04, 0.01).box(0.24, 0.03, 0.04, '#5d6060', 0, -0.1, 0.01),
  flue: new Kit().bar([0, 0, 0], [0, 0, 0.26], 0.1, '#c3c6c4').cyl(0.075, 0.075, 0.04, '#a9adab', 0, 0, 0.27, Math.PI / 2).cyl(0.045, 0.045, 0.01, '#33322f', 0, 0, 0.291, Math.PI / 2),
  cooler: new Kit()
    .pad(0.86, 0.62, 0.32, 0.03, '#d8d8d2', 0, 0, 0.3)
    .cyl(0.23, 0.23, 0.012, '#3b3e40', -0.12, 0, 0.465, Math.PI / 2)
    .ring(0.235, 0.018, '#b9bab5', -0.12, 0, 0.472, Math.PI / 2)
    .ring(0.12, 0.012, '#b9bab5', -0.12, 0, 0.474, Math.PI / 2)
    .box(0.04, 0.05, 0.4, '#8d9190', -0.32, -0.34, 0.22)
    .box(0.04, 0.05, 0.4, '#8d9190', 0.32, -0.34, 0.22)
    .tube([[0.4, -0.15, 0.24], [0.5, -0.3, 0.1], [0.5, -0.7, 0.04]], 0.035, '#e3e1da'),
  dish: new Kit().bar([0, -0.05, 0], [0, 0, 0.3], 0.035, '#8c9092').add(new THREE.SphereGeometry(0.62, 18, 5, 0, Math.PI * 2, 0, 0.55).rotateX(-Math.PI / 2 + 0.45), '#c9cac6', 0, -0.26, 0.84).bar([0, -0.52, 0.62], [0, -0.1, 0.98], 0.02, '#8c9092').box(0.06, 0.06, 0.1, '#6b6e70', 0, -0.08, 0.98),
  meter: new Kit().pad(0.5, 0.7, 0.16, 0.015, '#b7b9b2', 0, 0, 0.08).box(0.42, 0.62, 0.012, '#a8aaa4', 0, 0, 0.165).box(0.03, 0.09, 0.02, '#55585a', 0.17, 0, 0.175),
  lamp: new Kit().bar([0, 0, 0], [0, 0.05, 0.22], 0.03, '#3a3d3e').turn([[0.12, 0.0], [0.09, 0.07], [0.03, 0.12]], '#4b5152', 0, 0.02, 0.26).sphere(0.06, '#efe6cc', 0, 0.01, 0.26),
  pipe: run(0.1, 0.09, PIPE),
  gas: run(0.032, 0.05, '#a8924f'),
  cable: run(0.022, 0.02, '#6b6964'),
  rail: run(0.022, 0.02, '#6b6964', true),
  scar: new Kit().box(1, 0.05, 0.018, '#8d867b', 0.5, 0, 0),
});

export function buildWallClutter(walls: ClutterWall[]): THREE.Group {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide });
  const kinds = shapes();
  const all = new Map<string, Instances>();
  const base = new THREE.Matrix4();
  const m = new THREE.Matrix4();
  for (const { p, q, y0, y1, building, axes, gaps, above = y0 } of walls) {
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (L < 2.5 || y1 - y0 < 5) continue;
    const [ux, uz] = [(q[0] - p[0]) / L, (q[1] - p[1]) / L];
    let seed = Math.floor(Math.abs(p[0] * 73.1 + p[1] * 179.7 + y1 * 31)) + building * 7;
    const chance = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    base.set(-ux, 0, uz, p[0], 0, 1, 0, 0, -uz, 0, -ux, p[1], 0, 0, 0, 1);
    const put = (kind: string, along: number, y: number, tint = 0.86 + chance() * 0.22, sx = 1, sy = 1) => {
      if (gaps?.some((g) => inHole(g, p[0] + ux * along, p[1] + uz * along, y, 0.7))) return;
      let of = all.get(kind);
      if (!of) all.set(kind, (of = new Instances(kinds[kind].shape(), mat)));
      of.add(building, base.clone().multiply(m.makeScale(sx, sy, 1).setPosition(-along, y, 0.01)), new THREE.Color(tint, tint, tint * 0.98));
    };
    const anywhere = () => 0.8 + chance() * (L - 1.6);
    if (axes) {
      // piers between the windows
      const piers: number[] = [];
      for (let k = Math.ceil(axes[0]); (k - axes[0]) / axes[1] < L - 0.25; k++) if ((k - axes[0]) / axes[1] > 0.25) piers.push((k - axes[0]) / axes[1]);
      const pier = () => (piers.length ? piers[Math.floor(chance() * piers.length)] : 0.3);
      for (let k = 0; k < piers.length; k += 3 + Math.floor(chance() * 3)) {
        put('pipe', piers[k], y0, 0.95, 1, y1 - y0 - 0.25);
        // cables hide behind the downpipe
        if (chance() < 0.3) put('cable', piers[k] + 0.11, y0 + 2.6, 1, 1, y1 - y0 - 2.9);
      }
      if (chance() < 0.4) put('meter', pier() + 0.2, y0 + 1.4);
      if (chance() < 0.3) put('gas', pier() - 0.18, y0, 1, 1, 1.6 + chance() * 1.6);
      // below that windows and doors stand elsewhere than above
      const from = Math.max(y0 + 3.4, above + 0.5);
      for (let n = Math.floor(chance() * (1 + L / 9)); n > 0; n--) {
        const [x, y] = [pier(), from + chance() * (y1 - 1.2 - from)];
        if (from > y1 - 1.2) continue;
        put(['cooler', 'vent', 'flue', 'cooler', 'dish', 'flue'][Math.floor(chance() * 6)], x, y);
      }
      if (chance() < 0.5) put('lamp', pier(), y0 + 2.7);
      if (L > 6 && chance() < 0.35) put('rail', L - 0.4, y0 + 3 + 0.3 * chance(), 1, L - 0.8);
      continue;
    }
    // fire walls stand free only near the top
    const low = Math.max(y0 + 1, y1 - 11);
    if (L > 5 && chance() < 0.55) {
      const x = 1.2 + chance() * (L - 2.4);
      const kind = chance() < 0.5 ? 'walled' : 'walledPlain';
      for (let y = y1 - 2.4 - chance(); y > low + 1; y -= 3.4) if (chance() < 0.75) put(kind, x, y);
    }
    if (L > 6 && chance() < 0.5) {
      const y = y1 - 1.6 - chance() * 1.5;
      const n = Math.max(2, Math.round(L / 3.4));
      for (let k = 0; k < n; k++) put('anchor', ((k + 0.5) / n) * L, y);
    }
    if (chance() < 0.5) {
      const x = anywhere();
      put('pipe', x, low, 0.9, 1, y1 - low + 0.6);
      if (chance() < 0.5) put('cable', x + 0.11, low, 1, 1, y1 - low);
    }
    // where a lower roof once leaned against it
    if (L > 5 && chance() < 0.35) put('scar', L - 0.3, y1 - 3 - chance() * 4, 0.95, L - 0.6);
    for (let n = Math.floor(chance() * 3.4); n > 0; n--) put(['vent', 'flue', 'vent', 'cooler', 'dish'][Math.floor(chance() * 5)], anywhere(), y1 - 1 - chance() * 5);
  }
  const g = new THREE.Group();
  g.name = 'wall-clutter';
  for (const i of all.values()) i.build(g);
  return g;
}
