import * as THREE from 'three';
import type { CityData } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part } from '../heroes/iconicKit';
import info from './ringturm.json';
import { tower } from './ringturm/tower';
import { backs } from '../heroes/backs';
import { wings } from './ringturm/wings';

/**
 * Ringturm, Schottenring 30 (Erich Boltenstern, 1953–1955), drawn bare as it stands between two art wrappings. Own frame: x along the
 * Schottenring away from the Danube Canal, z out to the Ring, both from the middle of the tower's narrow front.
 */
const AT: [number, number, number, number] = [13.81, 0, -1230.275, -2.5392360769519766];

let green: THREE.MeshStandardMaterial | undefined;

export default (data: CityData): HeroModuleResult => {
  const [house, burning, lamps] = [new Part(), new Part(), new Part()];
  for (const p of [tower(burning), wings()]) house.add(p, ...AT);
  lamps.add(burning, ...AT);
  // the kit's lamps are all white
  green ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, emissive: new THREE.Color('#2fe86a'), emissiveIntensity: 0 });
  const lit = meshes(lamps, data, info.replaces[0]);
  for (const m of lit) m.material = green;
  const group = new THREE.Group();
  group.name = 'ringturm';
  group.add(...backs(meshes(house, data, info.replaces[0]), 1), ...lit);
  return { group, emissiveMaterials: [...litSkins(), green], skipIds: info.replaces };
};
