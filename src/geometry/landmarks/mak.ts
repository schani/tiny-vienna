import * as THREE from 'three';
import type { CityData } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part } from '../heroes/iconicKit';
import info from './mak.json';
import { fountain } from './mak/fountain';
import { hall } from './mak/hall';
import { modern } from './mak/modern';
import { portals } from './mak/portal';
import { roofs } from './mak/roofs';
import { school } from './mak/school';
import { backs } from '../heroes/backs';
import { museum } from './mak/museum';

/**
 * Museum of Applied Arts and University of Applied Arts (Heinrich von Ferstel, 1871 and 1877; hall by Ludwig Baumann, 1909; wing by Karl Schwanzer,
 * 1965). Drawn in map metres. Outlines, heights and roofs from the city's survey, storeys and ornament measured in photographs
 * (see reference/landmarks/mak).
 */
export default (data: CityData): HeroModuleResult => {
  const p = new Part();
  museum(p);
  portals(p);
  fountain(p);
  school(p);
  hall(p);
  modern(p);
  roofs(p);
  const group = new THREE.Group();
  group.name = 'mak';
  group.add(...backs(meshes(p, data, info.replaces[0]), 1.2));
  return { group, emissiveMaterials: litSkins(), skipIds: info.replaces };
};
