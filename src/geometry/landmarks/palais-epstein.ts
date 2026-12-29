import * as THREE from 'three';
import type { CityData } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part } from '../heroes/iconicKit';
import info from './palais-epstein.json';
import { palace } from './palais-epstein/palace';

/** Palais Epstein (Theophil Hansen, 1868–1871). Drawn with x along the Ring from Bellariastrasse to Schmerlingplatz, z out to the Ring. */
export default (data: CityData): HeroModuleResult => {
  const p = new Part();
  p.add(palace(), -750.18, 0, -38.45, (131.47 * Math.PI) / 180);
  const group = new THREE.Group();
  group.name = 'palais-epstein';
  group.add(...meshes(p, data, info.replaces[0]));
  return { group, emissiveMaterials: litSkins(), skipIds: info.replaces };
};
