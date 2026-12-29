import * as THREE from 'three';
import { backs } from '../heroes/backs';
import type { CityData } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import info from './maria-am-gestade.json';
import { chapel, choir, nave } from './maria-am-gestade/body';
import { StoneKit, surfaces } from './maria-am-gestade/kit';
import { stairs } from './maria-am-gestade/stairs';
import { stiege } from './maria-am-gestade/stiege';
import { tower } from './maria-am-gestade/tower';
import { west } from './maria-am-gestade/west';

/** Maria am Gestade. Drawn in map metres; what each part is taken from stands in its own file. */
export default (data: CityData): HeroModuleResult => {
  const group = new THREE.Group();
  group.name = 'maria-am-gestade';
  const id = data.buildings.findIndex((b) => b.id === info.replaces[0]) + 1;
  const [k, low] = [new StoneKit(), new StoneKit()];
  west(k);
  nave(k);
  chapel(k);
  choir(k);
  tower(k);
  stairs(low);
  stiege(low);
  for (const [kit, rigid] of [[k, false], [low, true]] as const)
    for (const m of backs(kit.meshes(surfaces()))) {
      if (id) m.geometry.setAttribute('aBld', new THREE.BufferAttribute(new Uint16Array(m.geometry.getAttribute('position').count).fill(id), 1));
      if (rigid) m.userData.rigid = true;
      group.add(m);
    }
  return { group, emissiveMaterials: [], skipIds: info.replaces };
};
