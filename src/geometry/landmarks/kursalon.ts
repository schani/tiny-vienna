import * as THREE from 'three';
import type { CityData } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part } from '../heroes/iconicKit';
import info from './kursalon.json';
import { flights, ramps, terrace } from './kursalon/court';
import { garden, hall, porch, roofs, tops, wings } from './kursalon/house';

/**
 * Kursalon in the Stadtpark (Johann Garben, 1865–1867). Drawn in the building's own frame: x along the house from north-west to south-east,
 * z out to Johannesgasse, −z to the garden. Plan from the city's survey (FMZK), heights from its roof model, terraces and ramps from the laser scan
 * and the aerial photograph, storeys and members from photographs of both long sides (reference/landmarks/kursalon). The garden terrace is shown
 * as it was before the building works of 2025. Statues stand in sculptures.json.
 */
const TURN = (34.5 * Math.PI) / 180;
const AT: [number, number, number, number] = [593, 0, 302, -TURN];

export default (data: CityData): HeroModuleResult => {
  const group = new THREE.Group();
  group.name = 'kursalon';
  const place = (draws: Array<(p: Part) => void>): THREE.Mesh[] => {
    const all = new Part();
    for (const draw of draws) {
      const p = new Part();
      draw(p);
      all.add(p, ...AT);
    }
    return meshes(all, data, info.replaces[0]);
  };
  group.add(...place([garden, wings, porch, hall, tops, roofs]));
  // terraces, steps and ramps are level or sloped on purpose and must not be bent onto the ground
  const low = place([terrace, ramps, flights]);
  for (const m of low) m.userData.rigid = true;
  group.add(...low);
  return { group, emissiveMaterials: litSkins(), skipIds: info.replaces };
};
