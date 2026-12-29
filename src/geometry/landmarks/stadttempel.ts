import * as THREE from 'three';
import type { CityData } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part } from '../heroes/iconicKit';
import info from './stadttempel.json';
import { front } from './stadttempel/front';
import { backs } from '../heroes/backs';
import { back, hall, roof } from './stadttempel/temple';

/** Stadttempel: house to Seitenstettengasse and the oval hall behind it. What each part is taken from stands in its own file; zero there is the pavement at the gate, 0.2 in the city. */
export default (data: CityData): HeroModuleResult => {
  const [all, house] = [new Part(), new Part()];
  front(house);
  back(house);
  roof(house);
  hall(house);
  all.add(house, 0, 0.2, 0);
  const group = new THREE.Group();
  group.name = 'stadttempel';
  // the lane falls by 2.6 m along the front: walls and doors reach down that far themselves, so nothing is draped
  for (const m of backs(meshes(all, data, info.replaces[0]))) { m.userData.rigid = true; group.add(m); }
  return { group, emissiveMaterials: litSkins(), skipIds: info.replaces };
};
