import * as THREE from 'three';
import type { CityData } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part } from '../heroes/iconicKit';
import info from './palais-lieben-auspitz.json';
import { fronts } from './palais-lieben-auspitz/fronts';
import { AT } from './palais-lieben-auspitz/plan';
import { roofs } from './palais-lieben-auspitz/roofs';
import { terrace } from './palais-lieben-auspitz/terrace';
import { keepClean } from './theseustempel/clean';

/**
 * Palais Lieben-Auspitz, Universitätsring 4, with the Café Landtmann (Carl Schumann, Ludwig Tischler, 1872–1874).
 * Outline and roof from the city's survey; southern front after the frontal photograph of 1873 (Wien Museum 163756), details of the windows and the colour
 * after photographs of 2006 to 2022 named in reference/landmarks/palais-lieben-auspitz/meta.json; terrace after the aerial photograph.
 */
export default (data: CityData): HeroModuleResult => {
  keepClean(data);
  const house = new Part();
  for (const p of [fronts(), roofs(), terrace()]) house.add(p, ...AT);
  const group = new THREE.Group();
  group.name = 'palais-lieben-auspitz';
  group.add(...meshes(house, data, info.replaces[0]));
  return { group, emissiveMaterials: litSkins(), skipIds: info.replaces };
};
