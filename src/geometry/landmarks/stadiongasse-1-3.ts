import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part } from '../heroes/iconicKit';
import { backs } from '../heroes/backs';
import { face, lid, rears, turn } from './arkaden/block';
import { clearStamps } from './palais-ephrussi/kit';
import { COURTS, FACES, PIERS, REAR } from './stadiongasse-1-3/plan';
import { attic, long, side, tower } from './stadiongasse-1-3/front';
import { dress } from './stadiongasse-1-3/vault';
import { passage, pier, type Kind } from './stadiongasse-1-3/walk';
import { LOW, SLATE, WALL } from './stadiongasse-1-3/paint';

/**
 * Doblhoffgasse 2 and Stadiongasse 1-3, one front with an arcade of ten arches between two corner towers, opposite the Parliament.
 * Piers, walls, roofs: city survey and building model (data.wien.gv.at). Front after "Reichsratsstraße 05" and "07" (Buchhändler) and
 * "Wien - Reichsratstrasse - View SW" on Wikimedia Commons, axes and heights measured against the surveyed piers.
 */
const SE: Pt2 = [-932.09, -245.58];
const NE: Pt2 = [-919.05, -311.76];
const L = Math.hypot(NE[0] - SE[0], NE[1] - SE[1]);
/** point x along the street and d behind its line */
const at = (x: number, d: number): Pt2 => { const [u, v] = [(NE[0] - SE[0]) / L, (NE[1] - SE[1]) / L]; return [SE[0] + u * x + v * d, SE[1] + v * x - u * d]; };
/** faces of the towers before the line, depth of the block, ends of the towers in the side streets */
const OUT = -0.23, DEEP = 26.3, END = 7.0;

export default (data: CityData): HeroModuleResult => {
  clearStamps();
  const p = new Part();
  const gaps = PIERS.slice(0, -1).map((a, i) => ({ c: (a.x1 + PIERS[i + 1].x0) / 2, r: (PIERS[i + 1].x0 - a.x1) / 2 }));
  const kinds: Kind[] = gaps.map((_, i) => (i === 0 || i === 2 || i === 7 || i === 9 ? 'portal' : 'balcony'));
  p.on(SE, NE, (q) => {
    for (const v of PIERS) pier(q, v);
    passage(q, PIERS, gaps.map((g, i) => ({ ...g, kind: kinds[i] })), L);
  });
  const [t0, t1] = [7.29, 60.07];
  face(p, SE, NE, t0, t1, 0.17, (q, l) => long(q, l, gaps.slice(1, 9).map((g) => ({ c: g.c - t0, r: g.r })), PIERS.slice(1, 10).map((v, i) => (i === 0 ? 0.52 : i === 8 ? l - 0.52 : (v.x0 + v.x1) / 2 - t0))));
  face(p, SE, NE, 0, t0, OUT, (q, l) => tower(q, l, gaps[0].c, gaps[0].r, 0));
  face(p, SE, NE, t1, L, OUT, (q, l) => tower(q, l, gaps[9].c - t1, gaps[9].r, 1));
  for (const x of [t0, t1]) turn(p, SE, NE, x, OUT, 0.2, 4.85, 26.3, WALL);
  // Doblhoffgasse, seen from the street: the tower on the right; Stadiongasse: on the left
  const [w0, w1, n0, n1] = [at(0, DEEP), at(0, OUT), at(L, OUT), at(L, DEEP)];
  const s = DEEP - OUT;
  const e = END - OUT;
  face(p, w0, w1, s - e, s, 0, (q, l) => tower(q, l, l + OUT - 3.37, 1.74, 1, false));
  face(p, n0, n1, 0, e, 0, (q, l) => tower(q, l, 3.44 - OUT, 1.67, 0, false));
  face(p, w0, w1, 0, s - e, 0.2, (q, l) => side(q, l, Array.from({ length: 8 }, (_, i) => l - 1.3 - i * 2.4), 3));
  face(p, n0, n1, e, s, 0.2, (q, l) => side(q, l, Array.from({ length: 7 }, (_, i) => 1.45 + i * 2.75), 0));
  turn(p, w0, w1, s - e, 0, 0.22, 0.1, 26.3, LOW); turn(p, n0, n1, e, 0, 0.22, 0.1, 26.3, LOW);
  p.on(SE, NE, (q) => { attic(q, 0.55, 6.75, 0.32, 6.45, 0); attic(q, L - 6.75, L - 0.55, 0.32, 6.45, 2); });
  lid(p, FACES, 26.4, SLATE, 'metal#8b9596', '#a5a29a', [[at(0, DEEP), at(0, 0), at(L, 0), at(L, DEEP)], ...COURTS]);
  rears(p, REAR, [[1.3, 3.4], [5.4, 7.4], [9.3, 11.4], [13.8, 16.4], [19.0, 20.9], [23.4, 25.0]], '#d5d1c4', '#cbc6b8', '#dcd7cb');
  for (const c of COURTS) p.volume(c, 0, c === COURTS[1] ? 4.6 : 0.24, c === COURTS[1] ? 'metal#8b9596' : '#a29c90', null);
  const group = new THREE.Group();
  group.name = 'stadiongasse-1-3';
  group.add(...backs(meshes(p, data, 'context-1148', dress)));
  clearStamps();
  return { group, emissiveMaterials: litSkins(), skipIds: [] };
};
