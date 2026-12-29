import * as THREE from 'three';
import type { CityData } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, Part } from '../heroes/iconicKit';
import { bridges } from './donaukanal/bridges';
import { ships } from './donaukanal/ships';
import { station } from './donaukanal/station';
import { dress, planting } from './donaukanal/walls';
import json from './donaukanal/plan.json';
import info from './donaukanal.json';
import { banks, barField, fence, ringField } from './water/banks';
import { liftOf, settle, settled } from './water/lift';
import { flat2, flat3, plan, waterAt, within } from './water/plan';
import { bed, sheet } from './water/sheet';

/**
 * Donaukanal along the 1st district, from the north corner to the mouth of the Wien.
 * Quays, stairs, walls and bridges in plan from the city's survey, heights from its laser scan (data.wien.gv.at, CC BY 4.0; see water/bake);
 * bridges, ships, the station's gallery, railings and graffiti from the photographs in reference/landmarks/donaukanal.
 */
const PLAN = plan(json);
/** landing stages: ships.ts draws them, the survey has them as paved ground */
const AFLOAT: Array<[number, number][]> = [
  [[528, -697], [534, -704], [566, -691], [607, -674], [605, -668.5], [575, -679.5], [562, -684], [540, -694]],
  [[688, -648], [742, -640], [742, -637], [688, -638.4]], [[752, -638], [779, -636], [779, -627.5], [752, -629.5]],
  [[806, -642], [911, -642], [911, -627.3], [806, -628.5]], [[919, -634], [944, -636], [944, -624.8], [919, -624]],
];
const farRail: typeof barField = (iron, solid, a, b, m, last) => barField(iron, solid, a, b, m, last, 1.05, 0.34);
export default (data: CityData): HeroModuleResult => {
  const group = new THREE.Group();
  const lift = liftOf(PLAN.axis, PLAN.edge);
  const [solid, iron] = [new Part(), new Part()];
  banks(solid, PLAN, { floors: ['#8d8981', '#a59f94', '#76884e'], skirt: 'ashlar#b7afa0', step: '#b4ac9e', wall: (k) => (k === 'l' ? '#b2ab9d' : 'ashlar#bcb4a5'), coping: '#b9b1a2' }, (x, z, kind) => kind === 'f' && AFLOAT.some((r) => within(x, z, r)));
  for (const [side, , line] of PLAN.rails) fence(solid, iron, flat3(line), !side ? { pace: 9.6, field: 2.4, kerb: 0.1, stone: '#a59f94', metal: '#8fb083', draw: farRail, piers: false } : { pace: 7.2, field: 1.65, kerb: 0.24, stone: '#b3aa98', metal: '#5d7a57', draw: ringField });
  bridges(solid, iron, PLAN);
  ships(solid, waterAt(PLAN));
  station(solid, -6.2);
  dress(solid, PLAN);
  planting(solid, PLAN);
  for (const w of PLAN.water) bed(solid, w.map(flat2), waterAt(PLAN), '#4b5638');
  group.add(...settled(solid, data, lift), ...settled(iron, data, lift, true));
  for (const w of PLAN.water) group.add(settle(sheet({ rings: w.map(flat2), y: waterAt(PLAN), deep: '#4b5638', shore: '#5f6748', reach: 6, lively: 0.22, cell: 15 }), lift));
  return { group, emissiveMaterials: litSkins(), skipIds: info.replaces };
};
