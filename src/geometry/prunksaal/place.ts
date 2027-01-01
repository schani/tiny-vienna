import * as THREE from 'three';
import type { Place } from '../../render/indoors';
import { squareDoor, TRANSOM } from './doors';
import { HALL } from './hall';
import { PORTAL } from './stairs';
import { Rooms } from './ways';

/** The State Hall of the National Library as a place one walks into from the Josefsplatz; `at`: from its axes to the world, its ground level with the square before the portal. */
export const libraryPlace = (at: THREE.Matrix4): Place => ({
  hall: HALL,
  at,
  fetch: 90,
  forget: 190,
  far: (p) => Math.hypot(Math.max(0, -57 - p.x, p.x - 40), Math.max(0, -18 - p.z, p.z - 10)),
  // x of the door's axes goes in, toward -z
  gate: {
    at: new THREE.Matrix4().makeRotationY(Math.PI / 2).setPosition(PORTAL.x, 0, 10.1), top: TRANSOM - 0.09,
    out: [0.35, PORTAL.half + 0.05], in: [-0.1, PORTAL.half + 0.05], hole: [0.3, PORTAL.half, 0.2], gap: [0.1, PORTAL.half, 0.24], splay: 0.1, view: [0.1, 2.2], near: [-2.4, 15],
    blind: (p) => p.y > 7.5 || p.x < -33.5,
  },
  doors: squareDoor(at),
  covers: Rooms.covers,
  ways: () => new Rooms(),
  // spots on the books burn by day, too
  lamps: (m) => THREE.MathUtils.lerp(0.55, 1, m.night),
  dark: (m, lamps) => {
    const day = (m.zenith.g * 0.45 + m.horizon.g * 0.55) * (1 - 0.75 * m.night);
    return THREE.MathUtils.clamp(0.36 / (0.016 * day + 0.06 * lamps + 0.0005 * m.sunLight.g * (1 - m.night)), 1.2, 8);
  },
});
/** the outside of the library, whose axes the hall shares: see `buildHofbibliothek` */
export const LIBRARY = { x: -247.81, z: -8.1, turn: THREE.MathUtils.degToRad(127) } as const;
