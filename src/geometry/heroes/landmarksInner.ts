import * as THREE from 'three';
import type { BuildingRecord, CityData } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { backs } from './backs';
import { litSkins, meshes, type Part } from './iconicKit';
import { buildAnkerHaus } from './ankerHaus';
import { buildErzbischof } from './erzbischoeflichesPalais';
import { buildLobkowitz } from './palaisLobkowitz';
import { buildPalffy } from './palaisPalffy';
import { buildPallavicini } from './palaisPallavicini';
import { buildFuerstenbergPortal, buildNeupauerPortal } from './portals';
import { buildWinterpalais } from './winterpalais';
import { buildZacherl } from './zacherlhaus';

/** Palaces and houses of the inner streets; each entry lists the records a building is made of, the named one first. */
const LANDMARKS: Array<[string[], (...b: BuildingRecord[]) => Part]> = [
  [['r1540898', 'w108526987'], buildLobkowitz],
  [['r1541444'], buildPallavicini],
  [['r2302029'], buildPalffy],
  [['r2509778'], buildWinterpalais],
  [['r1541660'], buildErzbischof],
  [['w93791686'], buildZacherl],
  [['w135593627'], buildAnkerHaus],
];

/** portals before houses that stay as they are */
const PORTALS: Array<[string, (b: BuildingRecord) => Part]> = [
  ['w185196000', buildNeupauerPortal],
  ['r1615597', buildFuerstenbergPortal],
];

/** `only`: one of them, by the first of its records */
export function buildLandmarksInner(data: CityData, only?: string): HeroModuleResult {
  const group = new THREE.Group();
  group.name = 'hero-landmarks-inner';
  const skipIds: string[] = [];
  const byId = new Map(data.buildings.map((b) => [b.id, b]));
  for (const [ids, build] of LANDMARKS) {
    const records = ids.flatMap((id) => byId.get(id) ?? []);
    if (records.length < ids.length) continue;
    skipIds.push(...ids);
    if (!only || ids[0] === only) group.add(...backs(meshes(build(...records), data, ids[0]), ids[0] === 'r1540898' ? 0.12 : undefined));
  }
  for (const [id, build] of PORTALS) {
    const b = byId.get(id);
    if (b && (!only || id === only)) group.add(...meshes(build(b), data, id));
  }
  return { group, emissiveMaterials: litSkins(), skipIds };
}
