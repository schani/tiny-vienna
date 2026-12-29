import * as THREE from 'three';
import type { CityData } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part } from '../heroes/iconicKit';
import info from './judenplatz.json';
import { pedestal } from './judenplatz/lessing';
import { memorial, platform } from './judenplatz/memorial';
import { misrachi } from './judenplatz/misrachi';

/** Judenplatz: Rachel Whiteread's memorial, the pedestal of the Lessing monument and the Misrachi-Haus with the museum. Sources stand with each part. */
export default (data: CityData): HeroModuleResult => {
  const [house, stones] = [new Part(), new Part()];
  house.add(misrachi(), 0, 0, 0);
  // middle and turn of the memorial from its surveyed corners; its door looks east-south-east
  const m = memorial();
  platform(m, -6.55, 8, -5.03, 5.03);
  stones.add(m, -40.2, 0, -621.69, -Math.atan2(5.45, 8.83));
  // the name on the pedestal faces the memorial
  stones.add(pedestal(), -11.4, 0.2, -603.3, Math.atan2(-0.83, -0.55));
  const group = new THREE.Group();
  group.name = 'judenplatz';
  group.add(...meshes(house, data, info.replaces[1]));
  const low = meshes(stones, data, info.replaces[0]);
  for (const q of low) q.userData.rigid = true;
  group.add(...low);
  return { group, emissiveMaterials: litSkins(), skipIds: info.replaces };
};
