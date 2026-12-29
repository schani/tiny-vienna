import * as THREE from 'three';
import type { CityData } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part } from '../heroes/iconicKit';
import info from './urania.json';
import { ends } from './urania/ends';
import { fronts } from './urania/fronts';
import { modern } from './urania/modern';
import { roofs } from './urania/roofs';
import { backs } from '../heroes/backs';
import { cabin, tower } from './urania/tower';

/**
 * Urania, adult education centre with an observatory (Max Fabiani, 1909–1910; rebuilt after the war, cinema and café of 2002–2004). Drawn in map
 * metres. Outline and heights from the city's survey, its roof model and laser scan; storeys, stonework and the new parts measured in photographs
 * from the canal and the Uraniastraße (see reference/landmarks/urania).
 */
export default (data: CityData): HeroModuleResult => {
  const p = new Part();
  fronts(p);
  ends(p);
  tower(p);
  cabin(p);
  roofs(p);
  modern(p);
  const group = new THREE.Group();
  group.name = 'urania';
  group.add(...backs(meshes(p, data, info.replaces[0])));
  return { group, emissiveMaterials: litSkins(), skipIds: info.replaces };
};
