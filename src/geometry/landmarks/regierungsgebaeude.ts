import * as THREE from 'three';
import type { CityData } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part } from '../heroes/iconicKit';
import info from './regierungsgebaeude.json';
import { forecourt } from './regierungsgebaeude/forecourt';
import { fronts } from './regierungsgebaeude/fronts';
import { backs } from '../heroes/backs';
import { roofs } from './regierungsgebaeude/roofs';

/**
 * Regierungsgebäude, the former Imperial and Royal Ministry of War (Ludwig Baumann, 1909–1913). Drawn in map metres. Outline, courts and roofs
 * from the city's survey, storeys and ornament measured in photographs of the front on the Stubenring (see reference/landmarks/regierungsgebaeude).
 * The great eagle, the bronze groups and the seated warriors stand in sculptures.json.
 */
export default (data: CityData): HeroModuleResult => {
  const p = new Part();
  fronts(p);
  roofs(p);
  forecourt(p);
  const group = new THREE.Group();
  group.name = 'regierungsgebaeude';
  group.add(...backs(meshes(p, data, info.replaces[0]), 1.2));
  return { group, emissiveMaterials: litSkins(), skipIds: info.replaces };
};
