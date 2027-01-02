import * as THREE from 'three';
import { AXIS } from '../heroes/domRoof';
import type { Tint, V2 } from '../heroes/churchKit';
import { FLOOR, InKit } from './insideKit';
import { Hung } from './hung';
import { DOOR_TOP } from './shell';

/** The two leaves of the Riesentor, oak with a glazed upper part. Held inward even from the far side of the square. */

const OAK: Tint = 'wood:#35281f', RAIL: Tint = 'wood:#241a13', IRON: Tint = 'iron:#1f1d1b', BRASS: Tint = 'brass:#a8843c';
/** half the width of the opening, and where the leaves hang along the church */
const HALF = 1.05, AT = -30.42;
export const OPEN = 1.72;

/** one leaf, hinged at the origin, reaching along x to -s * width; +z outside */
function leaf(k: InKit, s: number) {
  const [y0, y1] = [FLOOR + 0.012, DOOR_TOP - 0.02], w = HALF - 0.008;
  const X = (v: number) => -s * v;
  const box = (t: Tint, a: number, b: number, c: number, d: number, z: number) => k.box(t, Math.min(X(a), X(b)), Math.max(X(a), X(b)), c, d, -z, z);
  const [mid, foot, head] = [1.45, 0.3, 0.2];
  box(OAK, 0, 0.13, y0, y1, 0.035);
  box(OAK, w - 0.13, w, y0, y1, 0.035);
  box(OAK, 0.13, w - 0.13, y0, y0 + foot, 0.035);
  box(OAK, 0.13, w - 0.13, mid - 0.12, mid + 0.12, 0.035);
  box(OAK, 0.13, w - 0.13, y1 - head, y1, 0.035);
  box(RAIL, 0.13, w - 0.13, y0 + foot, mid - 0.12, 0.018);
  box('glass:#aab2b0', 0.13, w - 0.13, mid + 0.12, y1 - head, 0.004);
  for (let i = 1; i < 4; i++) box(RAIL, 0.13 + (i * (w - 0.26)) / 4 - 0.013, 0.13 + (i * (w - 0.26)) / 4 + 0.013, mid + 0.12, y1 - head, 0.022);
  for (let i = 1; i < 6; i++) box(RAIL, 0.13, w - 0.13, mid + 0.12 + (i * (y1 - head - mid - 0.12)) / 6 - 0.013, mid + 0.12 + (i * (y1 - head - mid - 0.12)) / 6 + 0.013, 0.022);
  for (const f of [0, Math.PI]) k.at(X(w / 2), 0, 0, f, () => {
    const h = w / 2 - 0.13, p: V2[] = [[-h + 0.07, y0 + foot + 0.07], [h - 0.07, y0 + foot + 0.07], [h - 0.07, mid - 0.19], [-h + 0.07, mid - 0.19], [-h + 0.07, y0 + foot + 0.07]];
    k.bars(OAK, [{ p, w: 0.05, d: 0.02 }], 0, 0, 0.018);
    k.box(BRASS, -w / 2, w / 2, y0, y0 + 0.16, 0.035, 0.038);
  });
  for (const z of [-1, 1]) {
    k.limb(BRASS, [X(w - 0.07), 1.0, z * 0.035], [X(w - 0.07), 1.0, z * 0.1], 0.012, 0.012, 7);
    k.limb(BRASS, [X(w - 0.07), 1.34, z * 0.035], [X(w - 0.07), 1.34, z * 0.1], 0.012, 0.012, 7);
    k.limb(BRASS, [X(w - 0.07), 0.95, z * 0.1], [X(w - 0.07), 1.39, z * 0.1], 0.016, 0.016, 9);
  }
  for (const y of [0.7, 2.4, y1 - 0.5]) k.box(IRON, -0.02, 0.02, y, y + 0.16, -0.05, 0.05);
}
/** both leaves, turned inward by `a` */
export function leaves(k: InKit, a: number): void {
  k.at(AT, 0, AXIS, -Math.PI / 2, () => {
    for (const s of [-1, 1]) k.at(s * HALF, 0, 0, -s * a, () => leaf(k, s));
  });
}

/** The same for the map and for who stands outside, with the wall over them, between the lintel outside and the arch inside. */
export const westDoor = (place: THREE.Matrix4) => new Hung(place, {
  at: new THREE.Matrix4().makeRotationY(-Math.PI / 2).setPosition(AT, 0, AXIS), half: HALF, open: OPEN, leaf, heldOpen: true,
  // Fill the reveal from the inside wall (-30.20) to just behind the tympanum (-30.58).
  lintel: [2.6, 0.36, 0.34, DOOR_TOP + 0.16, -0.05], dark: [2.2, DOOR_TOP, -0.12],
});
