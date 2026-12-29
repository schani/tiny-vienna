import * as THREE from 'three';
import type { CityData } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import info from './ruprechtskirche.json';
import { surfaces } from './maria-am-gestade/kit';
import { church } from './ruprechtskirche/church';
import { RubbleKit } from './ruprechtskirche/kit';

/** Ruprechtskirche, drawn in map metres; what it is taken from stands in ruprechtskirche/church.ts. */
export default (data: CityData): HeroModuleResult => {
  const group = new THREE.Group();
  group.name = 'ruprechtskirche';
  const id = data.buildings.findIndex((b) => b.id === info.replaces[0]) + 1;
  const k = new RubbleKit();
  church(k);
  for (const m of k.meshes(surfaces())) {
    if (id) m.geometry.setAttribute('aBld', new THREE.BufferAttribute(new Uint16Array(m.geometry.getAttribute('position').count).fill(id), 1));
    group.add(m);
  }
  return { group, emissiveMaterials: [], skipIds: info.replaces };
};
