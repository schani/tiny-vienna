import * as THREE from 'three';
import type { CityData } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes } from '../heroes/iconicKit';
import info from './nhm.json';
import { museum } from './museums/museum';

export default (data: CityData): HeroModuleResult => {
  const group = new THREE.Group();
  group.name = 'nhm';
  group.add(...meshes(museum('nhm'), data, info.replaces[0]));
  return { group, emissiveMaterials: litSkins(), skipIds: info.replaces };
};
