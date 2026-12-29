import * as THREE from 'three';
import type { CityData } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part } from '../heroes/iconicKit';
import { keepClean } from './theseustempel/clean';
import info from './zeughaus.json';
import { front } from './zeughaus/front';
import { AT } from './zeughaus/plan';
import { station } from './zeughaus/station';
import { backs } from '../heroes/backs';
import { wings } from './zeughaus/wings';

/**
 * Bürgerliches Zeughaus, Am Hof 10 (Anton Ospel, 1731/32, carvings by Lorenzo Mattielli), and the central fire station, Am Hof 9.
 * Outlines and heights from the city's survey, laser model and aerial photograph; the front measured on a frontal photograph of 2025 and one of about 1900
 * (Wien Museum 635597), the Färbergasse after one of the 1930s (146989); all named in reference/landmarks/zeughaus/meta.json.
 */
export default (data: CityData): HeroModuleResult => {
  keepClean(data);
  const house = new Part();
  for (const draw of [front, wings, station]) {
    const p = new Part();
    draw(p);
    house.add(p, ...AT);
  }
  const group = new THREE.Group();
  group.name = 'zeughaus';
  group.add(...backs(meshes(house, data, info.replaces[0])));
  return { group, emissiveMaterials: litSkins(), skipIds: info.replaces };
};
