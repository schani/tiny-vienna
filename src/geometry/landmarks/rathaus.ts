import * as THREE from 'three';
import type { CityData } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part } from '../heroes/iconicKit';
import info from './rathaus.json';
import { courts } from './rathaus/courts';
import { outer } from './rathaus/outer';
import { park, steps } from './rathaus/loggia';
import { mids } from './rathaus/mids';
import { roofs } from './rathaus/roofs';

/**
 * Wiener Rathaus, Friedrich von Schmidt, 1872–83.
 * Plan and roofs after the city's surface maps and roof model, fronts after photographs on Wikimedia Commons (see reference/landmarks/rathaus).
 * The parts are drawn in the building's own frame: x along the park front to the right, z out towards the park; the tower stands at x -0.35, z 0.
 */
const [OX, OZ, TURN] = [-871, -514, (78.92 * Math.PI) / 180];

export default (data: CityData): HeroModuleResult => {
  const own = new Part();
  outer(own);
  roofs(own);
  mids(own);
  courts(own);
  const [low, world, under] = [new Part(), new Part(), new Part()];
  park(own, low);
  steps(low);
  world.add(own, OX, 0, OZ, TURN);
  under.add(low, OX, 0, OZ, TURN);
  const group = new THREE.Group();
  group.name = 'rathaus';
  group.add(...meshes(world, data, 'context-1190'));
  // stairs that reach below the level street keep their shape instead of being bent onto the ground
  const deep = meshes(under, data, 'context-1190');
  for (const m of deep) m.userData.rigid = true;
  group.add(...deep);
  return { group, emissiveMaterials: litSkins(), skipIds: info.replaces };
};
