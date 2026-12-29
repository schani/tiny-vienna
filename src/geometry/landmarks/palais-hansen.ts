import * as THREE from 'three';
import type { CityData } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part } from '../heroes/iconicKit';
import info from './palais-hansen.json';
import { fronts } from './palais-hansen/fronts';
import { backs } from '../heroes/backs';
import { roofs } from './palais-hansen/roofs';

/**
 * Palais Hansen, Schottenring 20–26 (Theophil Hansen and Heinrich Förster, 1869–1873). Drawn in the house's own frame: x along the
 * Schottenring to the north-east, z out to the Ring, both from the middle of the wings' front.
 * Figures stand in reference/landmarks/palais-hansen/sculptures.json.
 */
const AT: [number, number, number, number] = [-119.77, 0, -1140.01, -2.53752782612249];

export default (data: CityData): HeroModuleResult => {
  const house = new Part();
  for (const p of [fronts(), roofs()]) house.add(p, ...AT);
  const group = new THREE.Group();
  group.name = 'palais-hansen';
  group.add(...backs(meshes(house, data, info.replaces[0]), 1));
  return { group, emissiveMaterials: litSkins(), skipIds: info.replaces };
};
