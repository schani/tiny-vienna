import * as THREE from 'three';
import type { CityData } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, Part } from '../heroes/iconicKit';
import { AFLOAT } from './donaukanal/afloat';
import { bridges } from './donaukanal/bridges';
import { ships } from './donaukanal/ships';
import { station } from './donaukanal/station';
import { dress, planting } from './donaukanal/walls';
import json from './donaukanal/plan.json';
import info from './donaukanal.json';
import { banks, barField, fence, ringField } from './water/banks';
import { Coat, furnished } from './water/coat';
import { liftOf, settle, settled } from './water/lift';
import { flat2, flat3, plan, waterAt, within } from './water/plan';
import { bed, sheet } from './water/sheet';
import { shrubs } from './water/shrubs';

/**
 * Donaukanal along the 1st district, from the north corner to the mouth of the Wien.
 * Quays, stairs, walls and bridges in plan from the city's survey, heights from its laser scan (data.wien.gv.at, CC BY 4.0; see water/bake);
 * bridges, ships, the station's gallery, railings and graffiti from the photographs in reference/landmarks/donaukanal.
 */
const PLAN = plan(json);
const farRail: typeof barField = (iron, solid, a, b, m, last) => barField(iron, solid, a, b, m, last, 1.05, 0.34);
export default (data: CityData): HeroModuleResult => {
  const group = new THREE.Group();
  const lift = liftOf(PLAN.axis, PLAN.edge);
  const [solid, iron] = [new Part(), new Part()];
  const [stones, wet] = [new Part(), PLAN.water.map((w) => w.map(flat2))];
  const coat = new Coat(lift, PLAN.axis, (x, z) => wet.some(([r, ...holes]) => within(x, z, r) && !holes.some((h) => within(x, z, h))));
  banks(solid, coat, PLAN, { floor: (kind) => (['asphalt', 'granite', 'grass'] as const)[kind], cap: '#a59f94', skirt: 'ashlar#b7afa0', step: '#b4ac9e', wall: (k) => (k === 'l' ? '#b2ab9d' : 'ashlar#bcb4a5'), coping: '#b9b1a2' }, (x, z, kind) => kind === 'f' && AFLOAT.some((r) => within(x, z, r)));
  for (const [side, , line] of PLAN.rails) fence(solid, iron, flat3(line), !side ? { pace: 9.6, field: 2.4, kerb: 0.1, stone: '#a59f94', metal: '#8fb083', draw: farRail, piers: false } : { pace: 7.2, field: 1.65, kerb: 0.24, stone: '#b3aa98', metal: '#5d7a57', draw: ringField });
  bridges(solid, iron, PLAN);
  ships(solid, waterAt(PLAN));
  const settledLamps = station(solid, -6.2);
  for (const lamp of settledLamps) lamp.y += lift(lamp.x, lamp.y, lamp.z);
  dress(solid, PLAN);
  for (const w of PLAN.water) bed(solid, w.map(flat2), waterAt(PLAN), '#4b5638');
  group.add(...coat.finish(stones, furnished(data)), ...settled(stones, data, () => 0));
  group.add(...settled(solid, data, lift), ...settled(iron, data, lift, true));
  group.add(...shrubs(planting(PLAN), lift));
  for (const w of PLAN.water) group.add(settle(sheet({ rings: w.map(flat2), y: waterAt(PLAN), axis: PLAN.axis, piers: PLAN.decks.flatMap((d) => d.piers.map(flat2)), canal: true, cell: 15 }), lift));
  return { group, settledLamps, emissiveMaterials: litSkins(), skipIds: info.replaces };
};
