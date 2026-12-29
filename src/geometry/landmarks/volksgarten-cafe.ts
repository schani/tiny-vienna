import * as THREE from 'three';
import { backs } from '../heroes/backs';
import type { CityData } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part } from '../heroes/iconicKit';
import { keepClean } from './theseustempel/clean';
import { bar, danceFloor, lightRing } from './volksgarten-cafe/court';
import { halls } from './volksgarten-cafe/hall';
import { pavillon } from './volksgarten-cafe/pavillon';
import { PLACE } from './volksgarten-cafe/plan';
import { colonnade, fronts, roof, walls } from './volksgarten-cafe/ring';
import info from './volksgarten-cafe.json';

/**
 * Volksgarten: the curved hall of columns that Peter von Nobile built as Corti's coffee house (1820-23), the dance halls behind it and
 * Oswald Haerdtl's pavilion of the 1950s at the gate. Plan, heights and roofs come from the city's building model, laser survey and aerial
 * photograph; the colonnade was measured with a camera fitted to a photograph of the court, the canopy and its lettering were drawn over
 * two more (reference/landmarks/volksgarten-cafe).
 */
export function cafe(): Part {
  const p = new Part();
  for (const build of [colonnade, fronts, pavillon]) build(p);
  // one room each behind all these panes: at night all of them are lit
  p.tint.forEach((m, i) => { if (m.startsWith('glass')) p.tint[i] = m.replace('glass', 'warm'); });
  for (const build of [walls, roof, halls, bar, danceFloor, lightRing]) build(p);
  return p;
}

export default (data: CityData): HeroModuleResult => {
  const house = new THREE.Group();
  const parts = backs(meshes(cafe(), data, 'volksgarten-cafe'));
  keepClean(data);
  // the court lies 0.7 m below the street: keep the walls as they are and let the ground cut them
  for (const m of parts) m.userData.rigid = true;
  house.add(...parts);
  house.position.set(PLACE.x, 0, PLACE.z);
  house.rotation.y = PLACE.ry;
  const group = new THREE.Group();
  group.add(house);
  return { group, emissiveMaterials: litSkins(), skipIds: info.replaces };
};
