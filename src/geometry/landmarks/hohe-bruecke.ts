import * as THREE from 'three';
import type { CityData } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, Part, type V3 } from '../heroes/iconicKit';
import { landmarkLift } from '../terrain';
import info from './hohe-bruecke.json';
import { ground } from './hohe-bruecke/ground';
import { front, iron } from './hohe-bruecke/iron';
import { lift } from './hohe-bruecke/level';
import { AT, low, mid, NF, SF } from './hohe-bruecke/plan';
import { rail } from './hohe-bruecke/rail';
import { stone } from './hohe-bruecke/stone';
import { vault } from './hohe-bruecke/vault';
import { keepClean } from './theseustempel/clean';
import { settled } from './water/lift';
import { moved } from './zeughaus/plan';

/**
 * Hohe Brücke over the Tiefer Graben (Josef Hackhofer and Karl Christl, 1903/04, ironwork by Anton Biró, masonry by Heinz Gerl, as its own tablet says).
 * Heights, walls, posts and kerbs from the city's survey and aerial photograph; the arch after a photograph of 1904, everything else after
 * photographs of 2008 to 2019, all named in reference/landmarks/hohe-bruecke/meta.json.
 */
export default (data: CityData): HeroModuleResult => {
  keepClean(data);
  const all = new Part();
  ground(all, Part);
  iron(all);
  rail(all);
  stone(all);
  // the passage leans with the walls beside it
  const lean = ([x, y, z]: V3): V3 => [x + mid(z), y, z];
  const floor = low(0, 0) + 0.12;
  moved(all, (q) => vault(q, floor), lean);
  moved(all, (q) => front(q, floor), ([x, y, z]) => lean([x, y, SF + z]));
  moved(all, (q) => front(q, floor), ([x, y, z]) => lean([-x, y, NF - z]));
  const city = new Part();
  city.add(all, ...AT);
  const group = new THREE.Group();
  group.name = 'hohe-bruecke';
  // the city raises it in one piece by its `base`; towards the ends it follows the ground
  const whole = landmarkLift('hohe-bruecke') ?? 0;
  group.add(...settled(city, data, (x, _y, z) => lift(x, z) - whole));
  return { group, emissiveMaterials: litSkins(), skipIds: info.replaces };
};
