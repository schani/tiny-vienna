import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import { levelOf } from '../terrain';
import { buildSheets, RINGS } from './water';
import { poolSheets } from './pools';

/** Pond of the Burggarten, with rings behind the ducks and ice in winter. */

const WATER_Y = 0.26;
/** one ring behind each duck in this many seconds */
const EVERY = 0.42;
/** the boulders round the statue of Hercules */
const ROCKS: [number, number, number] = [-309.7, 182.1, 1.75];

export const isPond = (ring: Pt2[]) => ring.some(([x, z]) => Math.hypot(x + 309.9, z - 189.2) < 25);

export interface Pond {
  mesh: THREE.Mesh | null;
  setIce: (frozen: boolean) => void;
  setWind: (wind: number) => void;
  update: (dt: number, ducks: THREE.InstancedMesh | null) => void;
}

export function buildPond(data: CityData): Pond {
  const ring = data.water.map((w) => w.outer).find(isPond);
  if (!ring) return { mesh: null, setIce: () => {}, setWind: () => {}, update: () => {} };
  const { mesh, uniforms: u } = buildSheets([{ ring, y: WATER_Y + levelOf(ring), shallow: '#5a5a38', deep: '#1f2618', lively: 0.3, islands: [ROCKS] }, ...poolSheets()], 128, { uAround: { value: new THREE.Color('#8c9270') } });
  mesh.name = 'pond';

  const rings = u.uRings.value;
  let next = 0;
  let since = 0;
  const drop = (x: number, z: number) => {
    rings[next].set(x, z, 0);
    next = (next + 1) % RINGS;
  };
  return {
    mesh,
    setIce: (frozen) => {
      if (u.uIce.value === (frozen ? 1 : 0)) return;
      u.uIce.value = frozen ? 1 : 0;
      for (const r of rings) r.z = -1;
    },
    setWind: (wind) => {
      u.uGust.value = Math.min(1.2, wind);
    },
    update: (dt, ducks) => {
      if (u.uIce.value) return;
      u.uFlow.value = (u.uFlow.value + dt) % 3600;
      u.uRinged.value = RINGS;
      for (const r of rings) if (r.z >= 0) r.z = r.z + dt > 2.6 ? -1 : r.z + dt;
      since += dt;
      if (since < EVERY) return;
      since = 0;
      if (!ducks) return;
      const m = ducks.instanceMatrix.array;
      for (let i = 0; i < Math.min(5, ducks.count); i++) drop(m[i * 16 + 12] - m[i * 16 + 8] * 0.2, m[i * 16 + 14] - m[i * 16 + 10] * 0.2);
    },
  };
}
