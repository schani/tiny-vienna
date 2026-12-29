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

/**
 * Dominican Church (1631–1634) and its priory. The church is drawn in a frame of its own (plan.ts), the priory in map metres. Outlines, heights
 * and roofs from the city's survey, the fronts measured in photographs (see reference/landmarks/dominikanerkirche).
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
  return { group, emissiveMaterials: litSkins(), skipIds: info.replaces };
};
