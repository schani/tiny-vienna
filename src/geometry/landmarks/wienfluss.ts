import { shore } from './wienfluss/shore';
import { margins } from './wienfluss/channel';
import * as THREE from 'three';
import type { CityData } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, Part, type V3 } from '../heroes/iconicKit';
import { banks, fence, wheelField } from './water/banks';
import { Coat, furnished } from './water/coat';
import { creepers, type Vine } from './water/creepers';
import { liftOf, settle, settled } from './water/lift';
import { flat2, flat3, plan, waterAt, within } from './water/plan';
import { bed, sheet } from './water/sheet';
import { shrubs, type Shrub } from './water/shrubs';
import { bridges, curls } from './wienfluss/bridges';
import json from './wienfluss/plan.json';
import { HEDGE, mend, RING, unwanted } from './wienfluss/ground';
import { arcadeLine, basins, boxes } from './wienfluss/basins';
import { portal } from './wienfluss/portal';
import { balustrade } from './wienfluss/promenade';
import info from './wienfluss.json';

/**
 * The river Wien from its vault in the Stadtpark to the Donaukanal: bed, banks, promenades and stairs as the city's survey has them
 * (see water/plan.ts), the portal, the bridges and the railings from photographs in reference/landmarks/wienfluss.
 */
const PLAN = plan(json);
const [PLASTER, STONE] = ['#decabb', 'ashlar#cbbd9f'];
export default (data: CityData): HeroModuleResult => {
  const group = new THREE.Group();
  const lift = liftOf(PLAN.axis, PLAN.edge);
  const [solid, iron] = [new Part(), new Part()];
  const green: Shrub[] = [], vines: Vine[] = [];
  const [stones, wet] = [new Part(), PLAN.water.map((w) => w.map(flat2))];
  const narrow = wet.find(([r]) => r.some(([, z]) => z > 300))!;
  const sides = margins(narrow[0]);
  const bank = shore(narrow[0], sides, waterAt(PLAN));
  const coat = new Coat(lift, PLAN.axis, (x, z) => wet.some(([r, ...holes]) => within(x, z, r) && !holes.some((h) => within(x, z, h))), sides);
  banks(solid, coat, PLAN, {
    // the terraces beside the water are slabs of concrete
    floor: (kind, y) => (kind === 2 ? 'grass' : kind ? (y < -4 ? 'lining' : 'granite') : 'guss'),
    cap: '#a39a8a',
    skirt: STONE,
    step: '#b3aa9b',
    // in the park the walls above the promenades are rendered
    wall: (kind, _, x, z, foot) => (kind === 'l' ? '#b0a694' : kind === 's' && z > 60 && x < 850 && foot > -5.5 ? PLASTER : STONE),
    coping: '#b5ab9a',
    mend, apron: bank.apron,
  }, unwanted, (x, z, y) => (within(x, z, RING) ? y - 0.25 : undefined));
  for (const [, , line] of PLAN.rails) {
    // the stairs of the portal have pillars instead
    const l = flat3(line);
    for (const part of split(l, (x, z) => (within(x, z, RING) || within(x, z, HEDGE) ? 0 : z > 120 ? 1 : z < 40 && z > -265 ? 3 : 2))) {
      if (part[0] === 1) balustrade(solid, part[1], green);
      else if (part[0] === 3) fence(solid, iron, part[1], { pace: 4.2, field: 4, kerb: 0.12, stone: '#b3a797', metal: '#6f9a78', draw: curls, high: 1.4 });
      else if (part[0] === 2) fence(solid, iron, part[1], { pace: 7.6, field: 3.4, kerb: 0.12, stone: '#aba08e', metal: '#6f9a78', draw: wheelField, high: 1.15 });
    }
  }
  bridges(solid, iron, PLAN);
  portal(solid, PLAN, vines, green);
  basins(solid, green, vines);
  boxes(PLAN, green, vines);
  arcadeLine(solid);
  group.add(settle(bank.mesh(), lift));
  for (const w of PLAN.water) bed(solid, w.map(flat2), waterAt(PLAN), '#6d634a');
  group.add(...settled(solid, data, lift), ...settled(iron, data, lift, true));
  group.add(...coat.finish(stones, furnished(data)), ...settled(stones, data, () => 0));
  group.add(...shrubs(green, lift), ...creepers(vines, lift));
  const piers = PLAN.decks.flatMap((d) => d.piers.map(flat2));
  for (const rings of wet) group.add(settle(sheet({
    rings: rings === narrow ? [bank.flood, ...rings.slice(1)] : rings, y: waterAt(PLAN), axis: PLAN.axis, piers,
    margins: rings === narrow ? sides : undefined, cell: 14,
  }), lift));
  return { group, emissiveMaterials: litSkins(), skipIds: info.replaces };
};

/** runs of a line whose points share a kind */
function split(line: V3[], kind: (x: number, z: number) => number): Array<[number, V3[]]> {
  const out: Array<[number, V3[]]> = [];
  for (const q of line) {
    const k = kind(q[0], q[2]);
    const last = out[out.length - 1];
    if (last && last[0] === k) last[1].push(q);
    else {
      last?.[1].push(q);
      out.push([k, [q]]);
    }
  }
  return out.filter(([, l]) => l.length > 1);
}
