import * as THREE from 'three';
import type { CityData } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, Part, type V3 } from '../heroes/iconicKit';
import { banks, fence, wheelField } from './water/banks';
import { liftOf, settle, settled } from './water/lift';
import { flat2, flat3, plan, waterAt, within } from './water/plan';
import { bed, sheet } from './water/sheet';
import { bridges, curls } from './wienfluss/bridges';
import json from './wienfluss/plan.json';
import { arcadeLine, basins, boxes, rocks } from './wienfluss/basins';
import { portal } from './wienfluss/portal';
import { balustrade } from './wienfluss/promenade';
import info from './wienfluss.json';

/**
 * The river Wien from its vault in the Stadtpark to the Donaukanal: bed, banks, promenades and stairs as the city's survey has them
 * (see water/plan.ts), the portal, the bridges and the railings from photographs in reference/landmarks/wienfluss.
 */
const PLAN = plan(json);
const [PLASTER, STONE] = ['#decabb', 'ashlar#cbbd9f'];
/** the ring of stairs round the head of the river, where there is a vault below */
const RING: [number, number][] = [[640, 362], [648, 366], [646, 376.4], [650, 385], [656, 388], [663, 388.5], [672, 378.5], [680, 383], [672, 392], [664, 397], [645, 395], [638, 382]];
/** what the portal draws itself: its walls, and floors the laser saw through the arch */
const HEAD: [number, number][] = [[648, 366], [644, 376.4], [641.5, 377.5], [641.5, 384.5], [648.5, 389], [653.5, 389.5], [653.5, 394.6], [666.5, 394.6], [666.5, 387.9], [672.2, 380.2], [670.5, 378.5], [651, 366.6]];
/** here the scan took creepers on the river wall for a railing */
const HEDGE: [number, number][] = [[671, 381], [668, 376], [684, 356], [693, 358], [690, 367], [676, 383]];
/** strips of pavement a hand or two wide beside the high walls north of the park: the scan mixed the street with the river below */
const pavement = (z: number, y: number) => z < -130 && z > -592 && y > (z < -400 ? -9.4 : -8.6);
/** where the U4 comes out of its tunnels */
const MOUTHS: [number, number][][] = [[[1049, -436.4], [1058, -436.4], [1058, -460], [1049, -460]], [[1075, -380.2], [1084, -380.2], [1084, -397.8], [1075, -397.8]]];
/** pieces of the survey that something else replaces, or whose height is that of the bed below them */
const unwanted = (x: number, z: number, kind: string, low = 0): boolean => {
  if (kind === 'face' || (kind === 'f' && low < -1)) if (MOUTHS.some((r) => within(x, z, r))) return true;
  if (kind === 'f') return within(x, z, RING) && low < (within(x, z, HEAD) ? -2.4 : -6);
  // one more lies so low over the arch that it would hang into the vault
  if (kind === 't') return within(x, z, RING) && (low < -3.5 || Math.hypot(x - 645.3, z - 383.6) < 0.5);
  return kind !== 'face' && kind !== 'l' && within(x, z, HEAD);
};

export default (data: CityData): HeroModuleResult => {
  const group = new THREE.Group();
  const lift = liftOf(PLAN.axis, PLAN.edge);
  const [solid, iron] = [new Part(), new Part()];
  banks(solid, PLAN, {
    floors: ['#a59f93', '#a39a8a', '#6f8748'],
    skirt: STONE,
    step: '#b3aa9b',
    // in the park the walls above the promenades are rendered
    wall: (kind, _, x, z, foot) => (kind === 'l' ? '#b0a694' : kind === 's' && z > 60 && x < 850 && foot > -5.5 ? PLASTER : STONE),
    coping: '#b5ab9a',
    mend: (_, z, y) => (pavement(z, y) ? 0.2 : y),
  }, unwanted, (x, z, y) => (within(x, z, RING) ? y - 0.25 : undefined));
  for (const [, , line] of PLAN.rails) {
    // the stairs of the portal have pillars instead
    const l = flat3(line);
    for (const part of split(l, (x, z) => (within(x, z, RING) || within(x, z, HEDGE) ? 0 : z > 120 ? 1 : z < 40 && z > -265 ? 3 : 2))) {
      if (part[0] === 1) balustrade(solid, part[1]);
      else if (part[0] === 3) fence(solid, iron, part[1], { pace: 4.2, field: 4, kerb: 0.12, stone: '#b3a797', metal: '#6f9a78', draw: curls, high: 1.4 });
      else if (part[0] === 2) fence(solid, iron, part[1], { pace: 7.6, field: 3.4, kerb: 0.12, stone: '#aba08e', metal: '#6f9a78', draw: wheelField, high: 1.15 });
    }
  }
  bridges(solid, iron, PLAN);
  portal(solid, PLAN);
  basins(solid);
  boxes(solid, PLAN);
  arcadeLine(solid);
  rocks(solid, waterAt(PLAN));
  for (const w of PLAN.water) bed(solid, w.map(flat2), waterAt(PLAN), '#6d634a');
  group.add(...settled(solid, data, lift), ...settled(iron, data, lift, true));
  for (const w of PLAN.water) group.add(settle(sheet({ rings: w.map(flat2), y: waterAt(PLAN), deep: '#4a4631', shore: '#6d634a', reach: 3, lively: 0.2, cell: 14 }), lift));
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
