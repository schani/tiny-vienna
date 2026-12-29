import * as THREE from 'three';
import type { CityData } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part } from '../heroes/iconicKit';
import { keepClean } from './theseustempel/clean';
import info from './secession.json';
import { body } from './secession/body';
import { dome } from './secession/dome';
import { entrance } from './secession/entrance';
import { AT } from './secession/plan';
import { backs } from '../heroes/backs';
import { roofs } from './secession/roofs';

/**
 * Secession, Friedrichstrasse 12: exhibition hall of Joseph Maria Olbrich, 1897/98, with reliefs by Koloman Moser.
 * Outlines, roofs and heights from the city's survey and laser model; fronts after the photographs named in reference/landmarks/secession/meta.json,
 * their heights measured with a camera fitted to the surveyed corners; the north-east side also after plate 38 of the Wiener Bauten-Album.
 */
export default (data: CityData): HeroModuleResult => {
  keepClean(data);
  const p = new Part();
  for (const draw of [body, entrance, roofs, dome]) {
    const q = new Part();
    draw(q);
    p.add(q, ...AT);
  }
  const group = new THREE.Group();
  group.name = 'secession';
  group.add(...backs(meshes(p, data, info.replaces[0])));
  return { group, emissiveMaterials: litSkins(), skipIds: info.replaces };
};
