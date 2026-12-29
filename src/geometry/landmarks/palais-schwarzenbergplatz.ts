import * as THREE from 'three';
import type { CityData } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part } from '../heroes/iconicKit';
import info from './palais-schwarzenbergplatz.json';
import { annexes, porch, square } from './palais-schwarzenbergplatz/square';
import { ring, roofs, tops } from './palais-schwarzenbergplatz/ring';

/**
 * Palais Wertheim, Schwarzenbergplatz 17 / Kärntner Ring 18 (Heinrich von Ferstel, 1864–1868), the counterpart of Palais Erzherzog Ludwig Viktor.
 * Plan from the city's survey (FMZK), roofs from its building model, eaves from the laser scan. Main front after Commons "Wien Palais Wertheim"
 * and "Schwarzenbergplatz 17 Ansicht 1/2" (Thomas Ledl), side to the Ring after "Kärntner Ring 18"; ground floor to the side street and the
 * courtyard are not seen on any of them. All in map coordinates. The group over the cornice stands in sculptures.json.
 */
export default (data: CityData): HeroModuleResult => {
  const group = new THREE.Group();
  group.name = 'palais-schwarzenbergplatz';
  const all = new Part();
  for (const draw of [square, porch, annexes, ring, tops, roofs]) draw(all);
  group.add(...meshes(all, data, info.replaces[0]));
  return { group, emissiveMaterials: litSkins(), skipIds: info.replaces };
};
