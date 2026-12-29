import * as THREE from 'three';
import type { Pt2 } from '../../types';
import type { CityData } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part } from '../heroes/iconicKit';
import { ceiling, chains, chamber, gable, pedestal, ramp, roof, steps } from './theseustempel/body';
import { keepClean } from './theseustempel/clean';
import { light, litWalls } from './theseustempel/glow';
import { A, AX, AZ, B, BED, column, entablature, GUTTER, mutules, W } from './theseustempel/order';
import info from './theseustempel.json';

/**
 * Theseustempel in the Volksgarten, by Peter von Nobile, 1819-23. Plan, eaves and ridge from the city's building model and laser survey;
 * the order was measured with a camera fitted to a photograph (reference/landmarks/theseustempel): six by ten columns 5.74 m high,
 * nearly those of the Hephaisteion in Athens. The front with the door looks south.
 */
/** what stands inside the colonnade; at night it is lit from below */
function inner(): Part {
  const p = new Part();
  chamber(p);
  ceiling(p);
  return p;
}

/** the temple in its own frame: +z is the front with the door, +x its right-hand side */
function outer(): Part {
  const p = new Part();
  const one = new Part();
  column(one, 0, 0);
  AZ.forEach((z, j) => AX.forEach((x, i) => { if (i === 0 || i === 5 || j === 0 || j === 9) p.add(one, x, 0, z, ((i * 7 + j * 3) % 20) * (Math.PI / 10)); }));
  steps(p);
  const ring: Pt2[] = [[-A, B], [A, B], [A, -B], [-A, -B]];
  ring.forEach((a, i) => p.on(a, ring[(i + 1) % 4], (q, l) => { const n = i % 2 ? 18 : 10; entablature(q, l, n); mutules(q, l, n); }));
  p.run(ring, BED, W, true);
  // level top of the cornice at the gables, gutter moulding on the long sides
  for (const s of [1, -1]) {
    p.on([-s * A, s * B], [s * A, s * B], (q, l) => { const g = new Part(); gable(g); q.add(g, l / 2, 0, 0); q.quad(W, [-0.515, 9.06, 0.515], [l + 0.515, 9.06, 0.515], [l + 0.515, 9.06, -0.05], [-0.515, 9.06, -0.05]); });
    const rows = GUTTER.map(([out, y]) => [[s * (A + out), y, s * (B + out)], [s * (A + out), y, -s * (B + out)]] as const);
    p.curve(() => { for (let j = 0; j + 1 < rows.length; j++) p.quad(W, [...rows[j][0]], [...rows[j][1]], [...rows[j + 1][1]], [...rows[j + 1][0]]); });
  }
  roof(p);
  ramp(p);
  pedestal(p);
  chains(p);
  return p;
}

/** all of it, for a look from the command line */
export function temple(): Part {
  const p = outer();
  p.add(inner(), 0, 0, 0);
  return p;
}

export default (data: CityData): HeroModuleResult => {
  const group = new THREE.Group();
  keepClean(data);
  const walls = meshes(inner(), data, 'theseustempel');
  light(walls);
  const temple = new THREE.Group();
  temple.add(...meshes(outer(), data, 'theseustempel'), ...walls);
  temple.position.set(-616.115, 0, -257.0575);
  temple.rotation.y = Math.atan2(0.1864, 0.9825);
  group.add(temple);
  return { group, emissiveMaterials: [...litSkins(), litWalls()], skipIds: info.replaces };
};
