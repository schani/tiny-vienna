import { openLandmark } from '../throughHalls';
import * as THREE from 'three';
import type { CityData } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part } from '../heroes/iconicKit';
import info from './altes-rathaus.json';
import { chapel, choir } from './altes-rathaus/chapel';
import { court } from './altes-rathaus/court';
import { lanes } from './altes-rathaus/lanes';
import { street as along } from './altes-rathaus/plan';
import { roofs } from './altes-rathaus/roofs';
import { street } from './altes-rathaus/street';
import { backs } from '../heroes/backs';
import { surfaces } from './maria-am-gestade/kit';

/** Old Town Hall between Wipplingerstraße, Stoß im Himmel and Salvatorgasse with St. Salvator. Sources stand with each part; the parts count heights from the pavement, 0.2 in the city. */
export default (data: CityData): HeroModuleResult => {
  const [all, house, fixed, step] = [new Part(), new Part(), new Part(), new Part()];
  street(house);
  court(house, along(5.8, -0.9));
  lanes(house);
  chapel(house, step);
  roofs(house);
  all.add(house, 0, 0.2, 0);
  fixed.add(step, 0, 0.2, 0);
  const group = new THREE.Group();
  group.name = 'altes-rathaus';
  group.add(...backs(meshes(openLandmark(all, 'landmarks/altes-rathaus'), data, info.replaces[0])));
  // the chapel's portal keeps its steps where the lane falls away under it
  for (const m of meshes(fixed, data, info.replaces[0])) { m.userData.rigid = true; group.add(m); }
  const id = data.buildings.findIndex((b) => b.id === info.replaces[0]) + 1;
  for (const m of choir().meshes(surfaces())) {
    if (id) m.geometry.setAttribute('aBld', new THREE.BufferAttribute(new Uint16Array(m.geometry.getAttribute('position').count).fill(id), 1));
    m.position.y = 0.2;
    group.add(m);
  }
  return { group, emissiveMaterials: litSkins(), skipIds: info.replaces };
};
