import * as THREE from 'three';
import type { CityData } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { meshes } from '../heroes/iconicKit';
import { monument } from './museums/monument';

/** granite of the monument between the two museums; stands in museums/ because it shares their mouldings and ornament */
export default (data: CityData): HeroModuleResult => {
  const group = new THREE.Group();
  group.name = 'maria-theresia';
  group.add(...meshes(monument(), data));
  return { group, emissiveMaterials: [], skipIds: [] };
};
