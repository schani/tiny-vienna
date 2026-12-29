import * as THREE from 'three';
import type { CityData } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part } from '../heroes/iconicKit';
import info from './dominikanerkirche.json';
import { convent } from './dominikanerkirche/convent';
import { facade } from './dominikanerkirche/facade';
import { nave } from './dominikanerkirche/nave';
import { church } from './dominikanerkirche/plan';
import { portal } from './dominikanerkirche/portal';
import { rear } from './dominikanerkirche/rear';
import { terrace } from './dominikanerkirche/terraceWalls';

/**
 * Dominican Church (1631–1634) and its priory. The church is drawn in a frame of its own (plan.ts), the priory in map metres. Outlines, heights
 * and roofs from the city's survey, the fronts measured in photographs (see reference/landmarks/dominikanerkirche).
 * Behind the choir the rest of the old bastion with its walls and steps (terrace.ts); its ground is part of the model, so the map's own is cut out (`cuts`).
 */
export default (data: CityData): HeroModuleResult => {
  const p = new Part();
  church(p, (q) => {
    facade(q);
    portal(q);
    nave(q);
    rear(q);
  });
  convent(p);
  const group = new THREE.Group();
  group.name = 'dominikanerkirche';
  group.add(...meshes(p, data, info.replaces[0]));
  // the terrace keeps its own slopes
  const low = new Part();
  terrace(low);
  for (const m of meshes(low, data, info.replaces[0])) { m.userData.rigid = true; group.add(m); }
  return { group, emissiveMaterials: litSkins(), skipIds: info.replaces };
};
