import * as THREE from 'three';
import type { CityData } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part } from '../heroes/iconicKit';
import info from './parkring.json';
import { colloredo } from './parkring/colloredo';
import { dumba } from './parkring/dumba';
import { henckel } from './parkring/henckel';
import { leitenberger } from './parkring/leitenberger';
import { backs } from '../heroes/backs';
import { wilhelm } from './parkring/wilhelm';

/**
 * Five palaces along Parkring: Leitenberger (16), Henckel von Donnersmarck (14), Archduke Wilhelm (8), Colloredo-Mansfeld (6) and Dumba (4).
 * Plans and heights from the city's survey, laser scan and roof model; fronts squared up from the photographs "Parkring 16", "Palais Henckel von
 * Donnersmarck 001/002", "Palais Henckel v Donnersm-Weihburgg 32", "Vienna. Palace of Archduke William LCCN91732212", "Parkring 8 Ansicht 1/3",
 * "Parkring 6", "Colloredo-Mansfeld Zedlitzg 8", "Parkring 4", "Parkring 4 Palais Dumba" and "Palais Dumba Zedlitzgasse" on Wikimedia Commons.
 */
export default (data: CityData): HeroModuleResult => {
  const group = new THREE.Group();
  group.name = 'parkring';
  const all = new Part();
  for (const draw of [leitenberger, henckel, colloredo, wilhelm, dumba]) draw(all);
  group.add(...backs(meshes(all, data, info.replaces[0]), 0.8));
  return { group, emissiveMaterials: litSkins(), skipIds: info.replaces };
};
