import * as THREE from 'three';
import type { Place } from '../../render/indoors';
import { AXIS } from '../heroes/domRoof';
import { westDoor } from './doors';
import { DOM } from './hall';
import { Plan } from './plan';
import { DOOR_TOP } from './shell';

/** The cathedral as a hall one walks into by the west door; `at`: from its axes to the world, its floor level with the square before the door. */
export const cathedralPlace = (at: THREE.Matrix4): Place => ({
  hall: DOM,
  at,
  fetch: 150,
  forget: 330,
  far: (p) => Math.hypot(Math.max(0, -31 - p.x, p.x - 60), p.z - AXIS),
  gate: { at: new THREE.Matrix4().makeTranslation(-30.62, 0, AXIS), top: DOOR_TOP, out: [0.42, 1.12], in: [-0.13, 1.12], hole: [0.28, 1.05, 0.2], gap: [0.12, 1.05, 0.24], splay: 0.56, view: [0.12, 2.2], near: [-2.38, 20] },
  doors: westDoor(at),
  covers: Plan.covers,
  ways: (solids) => new Plan(solids),
  lamps: (m) => THREE.MathUtils.lerp(0.07, 0.34, m.night),
  dark: (m, lamps) => {
    const day = (m.zenith.g * 0.45 + m.horizon.g * 0.55) * (1 - 0.75 * m.night);
    return THREE.MathUtils.clamp(0.16 / (0.027 * day + 0.17 * lamps + 0.00035 * m.sunLight.g * (1 - m.night)), 1.2, 7);
  },
});
