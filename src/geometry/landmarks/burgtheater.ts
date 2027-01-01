import * as THREE from 'three';
import type { CityData } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part } from '../heroes/iconicKit';
import { AXIS, entranceSteps, half, middle, names } from './burgtheater/front';
import { mirror } from './burgtheater/kit';
import { rear, rearMiddle } from './burgtheater/rear';
import { auditorium, lowRoofs, stage } from './burgtheater/stage';
import { lettering, wing } from './burgtheater/wings';
import { backs } from '../heroes/backs';
import info from './burgtheater.json';

/**
 * Burgtheater, by Gottfried Semper and Carl von Hasenauer, 1874-88. Plan and heights from the city's building model and laser survey,
 * members measured on the photographs in reference/landmarks/burgtheater. The house is the same on both sides of its axis, so one half
 * is drawn and mirrored; lettering and what stands on the axis come on top.
 */
/** the whole house in its own frame: +z out to the Ring, +x towards the Volksgarten */
export function house(): Part {
  const right = new Part();
  for (const p of [half(), wing(), rear()]) right.add(p, 0, 0, 0);
  const own = new Part();
  own.add(right, 0, 0, 0);
  own.add(mirror(right), 0, 0, 0);
  for (const p of [middle(), names(), auditorium(), stage(), lowRoofs()]) own.add(p, 0, 0, 0);
  own.add(rearMiddle(), 0, 0, -48.3, Math.PI);
  lettering(own, 1);
  lettering(own, -1);
  return own;
}

export default (data: CityData): HeroModuleResult => {
  const [c, n] = [-0.1911, -0.9816];
  const p = new Part();
  p.add(house(), -637.88 + AXIS * c, 0, -467.5 - AXIS * n, Math.atan2(n, c));
  const group = new THREE.Group();
  group.add(...backs(meshes(p, data, 'burgtheater'), 1.2));
  const low = new Part(), steps = entranceSteps();
  for (const side of [steps, mirror(steps)]) low.add(side, -637.88 + AXIS * c, 0, -467.5 - AXIS * n, Math.atan2(n, c));
  for (const m of meshes(low, data, info.replaces[0])) {
    m.userData.rigid = true;
    group.add(m);
  }
  return { group, emissiveMaterials: litSkins(), skipIds: info.replaces };
};
