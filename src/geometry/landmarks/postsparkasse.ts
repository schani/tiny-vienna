import * as THREE from 'three';
import type { CityData } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part } from '../heroes/iconicKit';
import info from './postsparkasse.json';
import { entrance } from './postsparkasse/entrance';
import { fronts } from './postsparkasse/fronts';
import { backs } from '../heroes/backs';
import { roofs } from './postsparkasse/roofs';

/**
 * Österreichische Postsparkasse (Otto Wagner, 1904–1906, extended 1910–1912). Drawn in map metres. Plan and heights from the city's survey, storeys, slabs
 * and bolts counted in photographs and in Wagner's own plates (see reference/landmarks/postsparkasse). The two winged women of the
 * attic stand in sculptures.json.
 */
export default (data: CityData): HeroModuleResult => {
  const p = new Part();
  fronts(p);
  entrance(p);
  roofs(p);
  const group = new THREE.Group();
  group.name = 'postsparkasse';
  group.add(...backs(meshes(p, data, info.replaces[0]), 1.2));
  return { group, emissiveMaterials: litSkins(), skipIds: info.replaces };
};
