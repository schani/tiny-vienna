import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part } from '../heroes/iconicKit';
import info from './schottenring.json';
import { centre, corner, portal, wing } from './schottenring/fronts';
import { dormer, eyebrow, inside, roofs } from './schottenring/roof';

/**
 * Haus am Schottentor, the former seat of the Wiener Bankverein (Ernst Gotthilf and Alexander Neumann, 1909-12). Plan, courts and roof heights: the city's survey
 * (data.wien.gv.at); fronts on Schottengasse and Ring: photographs in reference/landmarks/schottenring; the two back fronts repeat the wings.
 */
const PITCH = 3.8;
/** bays of a wing counted from its inner end */
const bays = (len: number, n: number, left: boolean): number[] => {
  const m = (len - n * PITCH) / 2;
  const list = Array.from({ length: n }, (_, i) => m + (i + 0.5) * PITCH + (left ? 0.35 : -0.35) * (n === 4 ? 1 : 0));
  return list;
};

export default (data: CityData): HeroModuleResult => {
  const p = new Part();
  /** dormers over the bays of a front, given as points on the eaves */
  const lofts = (a: Pt2, b: Pt2, xs: number[]) => p.on(a, b, (q) => {
    for (const x of xs) dormer(q, x);
    xs.slice(1).forEach((x, i) => { if (xs.length < 6 || i % 2 === 0) eyebrow(q, (x + xs[i]) / 2); });
  });
  const wings = (a: Pt2, b: Pt2, n: number, seed: number, left = true) => p.on(a, b, (q, len) => wing(q, len, bays(len, n, left), seed));

  // Schottengasse, right to the corner of the Ring
  const S: Pt2[] = [[-527.6, -858.8], [-518.1, -844.7], [-505.2, -825.8], [-495.8, -811.8]];
  wings(S[0], S[1], 4, 1, true);
  wings(S[2], S[3], 4, 2, false);
  p.on(S[1], S[2], (q, len) => { centre(q, len, 5, 3, ['HAUS AM SCHOTTENTOR', 'MMXXI'], true); portal(q, len, len / 2, 12.5, 1.2); });
  p.on(S[0], S[1], (_, len) => lofts(S[0], S[1], bays(len, 4, true)));
  p.on(S[2], S[3], (_, len) => lofts(S[2], S[3], bays(len, 4, false)));
  // Hohenstaufengasse: the middle as on the Ring
  const at = (a: Pt2, b: Pt2, t: number): Pt2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const [h0, h1]: Pt2[] = [[-495.8, -811.8], [-426.6, -867.3]];
  const [m0, m1] = [at(h0, h1, 28.5 / 88.7), at(h0, h1, 60.2 / 88.7)];
  wings(h0, m0, 7, 11);
  p.on(m0, m1, (q, len) => centre(q, len, 7, 12, []));
  wings(m1, h1, 7, 13);
  p.on(h0, m0, (_, len) => lofts(h0, m0, bays(len, 7, true)));
  p.on(m1, h1, (_, len) => lofts(m1, h1, bays(len, 7, true)));
  // Hessgasse
  const [g0, g1]: Pt2[] = [[-426.6, -867.3], [-455.3, -908.7]];
  wings(g0, g1, 13, 21);
  p.on(g0, g1, (_, len) => lofts(g0, g1, bays(len, 13, true)));
  // Ring: corner blocks stand half a metre out, the middle a metre
  const R: Pt2[] = [[-455.5, -909], [-463.2, -903.6], [-478.4, -893.1], [-504.8, -875.1], [-519.7, -864.5], [-527.6, -859]];
  p.on(R[0], R[1], (q, len) => corner(q, len));
  wings([-463.1, -903.2], [-478.2, -892.8], 5, 31);
  p.on([-478.9, -893.8], [-505.1, -875.7], (q, len) => centre(q, len, 7, 32, ['HAUS AM SCHOTTENTOR']));
  wings([-504.5, -874.7], [-519.6, -864.3], 5, 33);
  p.on(R[4], R[5], (q, len) => corner(q, len));
  lofts([-463.1, -903.2], [-478.2, -892.8], bays(18.4, 5, true));
  lofts([-504.5, -874.7], [-519.6, -864.3], bays(18.4, 5, true));
  p.on(R[0], R[1], (q, len) => { dormer(q, len / 2 - 0.4); });
  p.on(R[4], R[5], (q, len) => { dormer(q, len / 2 + 0.4); });
  // the middle parts are blocks of their own above the wings
  for (const [a, b] of [[S[1], S[2]], [m0, m1], [[-478.9, -893.8], [-505.1, -875.7]]] as Pt2[][]) p.on(a, b, (q, len) => {
    for (const [x, s] of [[0, 1], [len, -1]]) q.quad('#d6cebf', [x, 26, s > 0 ? -8 : 0.3], [x, 26, s > 0 ? 0.3 : -8], [x, 31.3, s > 0 ? 0.3 : -8], [x, 31.3, s > 0 ? -8 : 0.3]);
    q.quad('seam#93b8a0', [0, 31, -0.5], [len, 31, -0.5], [len, 31.25, -8.2], [0, 31.25, -8.2]);
    q.quad('#d6cebf', [len, 26, -8.2], [0, 26, -8.2], [0, 31.25, -8.2], [len, 31.25, -8.2]);
  });
  const D = (a: Pt2, b: Pt2) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  roofs(p, [[17, 39.8], [28.5, 60.2], null, [D(R[0], [-478.6, -893.4]), D(R[0], [-504.9, -875.4])]]);
  inside(p);

  const group = new THREE.Group();
  group.name = 'schottenring';
  group.add(...meshes(p, data, info.replaces[0]));
  return { group, emissiveMaterials: litSkins(), skipIds: info.replaces };
};
