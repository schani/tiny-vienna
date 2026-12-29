import * as THREE from 'three';
import type { CityData } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part } from '../heroes/iconicKit';
import info from './boerse.json';
import { mirrored } from './parlament/order';
import { middle } from './boerse/middle';
import { half } from './boerse/sides';
import { roofs } from './boerse/roofs';
import { backs } from '../heroes/backs';
import { base } from './boerse/base';

const AT: [number, number, number, number] = [-271.935, 0, -1035.24, -2.538903544589597];

export default (data: CityData): HeroModuleResult => {
  const house = new Part();
  const drawn = new Part();
  drawn.add(middle(24, false), 0, 0, 0);
  drawn.add(middle(25, true), 0, 0, -96.3, Math.PI);
  drawn.add(half(false, true), 0, 0, 0);
  drawn.add(mirrored(half(true, false)), 0, 0, 0);
  drawn.add(roofs(), 0, 0, 0);
  house.add(drawn, ...AT);
  const low = new Part();
  low.add(base(), ...AT);
  const group = new THREE.Group();
  group.name = 'boerse';
  group.add(...backs(meshes(house, data, info.replaces[0]), 1.2));
  // steps and area walls run on below the level street and must not be bent onto the ground
  const stiff = meshes(low, data, info.replaces[0]);
  for (const m of stiff) m.userData.rigid = true;
  group.add(...stiff);
  return { group, emissiveMaterials: litSkins(), skipIds: info.replaces };
};
