import * as THREE from 'three';
import type { CityData } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part } from '../heroes/iconicKit';
import info from './musikverein.json';
import { backs } from '../heroes/backs';
import { middle, nave, steps, wings } from './musikverein/house';

/**
 * Musikverein (Theophil Hansen, 1867–1870). Drawn in the building's own frame: x along the front to Musikvereinsplatz from north to south,
 * z out to the square, both from the middle of the front. Plan from the city's survey (FMZK), heights from its roof model and laser scan,
 * storeys and members read off photographs on Wikimedia Commons (reference/landmarks/musikverein). Statues stand in sculptures.json.
 */
const TURN = (108.22 * Math.PI) / 180;
const AT: [number, number, number, number] = [180.64 + 10.95 * Math.cos(TURN), 0, 603.84 + 10.95 * Math.sin(TURN), -TURN];

export default (data: CityData): HeroModuleResult => {
  const house = new Part();
  for (const draw of [wings, middle, nave]) {
    const p = new Part();
    draw(p);
    house.add(p, ...AT);
  }
  const group = new THREE.Group();
  group.name = 'musikverein';
  group.add(...backs(meshes(house, data, info.replaces[0])));
  const p = new Part();
  steps(p);
  const court = new Part();
  court.add(p, ...AT);
  // steps and ramp are level or sloped on purpose and must not be bent onto the ground
  const low = meshes(court, data, info.replaces[0]);
  for (const m of low) m.userData.rigid = true;
  group.add(...low);
  return { group, emissiveMaterials: litSkins(), skipIds: info.replaces };
};
