import * as THREE from 'three';
import type { CityData } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part } from '../heroes/iconicKit';
import info from './boehmische-hofkanzlei.json';
import { fronts } from './boehmische-hofkanzlei/fronts';
import { backs } from '../heroes/backs';
import { roofs, yards } from './boehmische-hofkanzlei/roofs';

/** Böhmische Hofkanzlei between Judenplatz, Jordangasse, Fütterergasse and Wipplingerstraße. Sources stand with each part; the parts count heights from the pavement, 0.2 in the city. */
export default (data: CityData): HeroModuleResult => {
  const [all, house] = [new Part(), new Part()];
  fronts(house);
  roofs(house);
  yards(house);
  all.add(house, 0, 0.2, 0);
  const group = new THREE.Group();
  group.name = 'boehmische-hofkanzlei';
  group.add(...backs(meshes(all, data, info.replaces[0])));
  return { group, emissiveMaterials: litSkins(), skipIds: info.replaces };
};
