import * as THREE from 'three';
import type { CityData } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part } from '../heroes/iconicKit';
import info from './parlament.json';
import { body } from './parlament/body';
import { chambers } from './parlament/chambers';
import { backs } from '../heroes/backs';
import { ramp } from './parlament/ramp';

/**
 * Parliament on the Ring (Theophil Hansen, 1874–1883; renewed until 2023). The parts are drawn in the building's own frame: x along the front to the
 * north, z out to the Ring, both from the middle of the front edge of the portico. Figures stand in reference/landmarks/parlament/sculptures.json.
 */
const AT: [number, number, number, number] = [-800.203, 0, -210.275, (78.809 * Math.PI) / 180];

export default (data: CityData): HeroModuleResult => {
  const [house, court] = [new Part(), new Part()];
  for (const p of [body(), chambers()]) house.add(p, ...AT);
  court.add(ramp(), ...AT);
  const group = new THREE.Group();
  group.name = 'parlament';
  group.add(...backs(meshes(house, data, info.replaces[0]), 1.2));
  // the ramp and its steps reach below the level street and must not be bent onto the ground
  const low = meshes(court, data, info.replaces[0]);
  for (const m of low) m.userData.rigid = true;
  group.add(...low);
  return { group, emissiveMaterials: litSkins(), skipIds: info.replaces };
};
