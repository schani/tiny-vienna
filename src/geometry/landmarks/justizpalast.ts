import * as THREE from 'three';
import type { CityData } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part } from '../heroes/iconicKit';
import info from './justizpalast.json';
import { fronts } from './justizpalast/fronts';
import { portico } from './justizpalast/portico';
import { roofs } from './justizpalast/roofs';
import { steps } from './justizpalast/steps';

/**
 * Justizpalast on the Schmerlingplatz (Alexander von Wielemans, 1875–1881; top storey 1931). The parts are drawn in the building's own frame:
 * x along the front to the north-west, z out to the square, both from the middle of the front of the corner pavilions.
 * Figures stand in reference/landmarks/justizpalast/sculptures.json.
 */
const AT: [number, number, number, number] = [-916.16, 0, -65.805, 2.296178844979287];

export default (data: CityData): HeroModuleResult => {
  const [house, low] = [new Part(), new Part()];
  for (const p of [fronts(), portico(), roofs()]) house.add(p, ...AT);
  low.add(steps(), ...AT);
  const group = new THREE.Group();
  group.name = 'justizpalast';
  group.add(...meshes(house, data, info.replaces[0]));
  // steps and drive run on below the level street and must not be bent onto the ground
  const stiff = meshes(low, data, info.replaces[0]);
  for (const m of stiff) m.userData.rigid = true;
  group.add(...stiff);
  return { group, emissiveMaterials: litSkins(), skipIds: info.replaces };
};
