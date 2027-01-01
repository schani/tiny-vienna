import * as THREE from 'three';
import type { CityData } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes } from '../heroes/iconicKit';
import info from './khm.json';
import { backs } from '../heroes/backs';
import { openLandmark } from '../throughHalls';
import { museum } from './museums/museum';

export default (data: CityData): HeroModuleResult => {
  const group = new THREE.Group();
  group.name = 'khm';
  group.add(...backs(meshes(openLandmark(museum('khm'), 'landmarks/khm'), data, info.replaces[0]), 1.2));
  return { group, emissiveMaterials: litSkins(), skipIds: info.replaces };
};
