import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part, type Mat, type V3 } from '../heroes/iconicKit';
import { roofAt } from '../heroes/palaceKit';
import info from './moelkerbastei.json';
import { end, eyebrow, long, wing } from './moelkerbastei/dreimaederl';
import { COURT, GRAVEL, ground, LANE, PATH, pave, PAVE, ROUND, SLOPE, UNDER } from './moelkerbastei/ground';
import { arms, eight, firewall, flag, fourteen, green, lane, olive, pasqualati, pasqualatiSide, ten, twelve, yellow } from './moelkerbastei/houses';
import { FACES } from './moelkerbastei/roofs';
import { STACKS } from './moelkerbastei/stacks';
import { bastion, garden, kerb, kerbs, shrubs, steps } from './moelkerbastei/walls';
import { cover, gablets, skylight, stacks } from './schottenstift/kit';

/**
 * What is left of the Mölkerbastei: retaining wall, ramp, steps and slope of the bastion with the houses on it. Ground: surface map and laser ground model of the
 * city; roofs and chimneys: its block model and laser scan (data.wien.gv.at, CC BY 4.0); fronts: photographs in reference/landmarks/moelkerbastei.
 * The model stands on the street before the wall: the ground of the bastion is part of it, so the map's own ground must be cut out (`cuts`).
 */
const P: Record<string, Pt2> = {
  a: [-565.51, -716.19], b: [-584.13, -700.84], c: [-584.13, -700.21], d: [-572.57, -691.01], e: [-555.0, -724.92], f: [-540.7, -735.51], g: [-530.19, -743.19],
  h: [-567.99, -687.32], i: [-563.27, -683.53], j: [-548.89, -672.11], k: [-545.28, -676.96], l: [-548.2, -679.08], m: [-538.59, -690.02], n: [-536.38, -693.19],
};

export default (data: CityData): HeroModuleResult => {
  const p = new Part();
  type Front = [Pt2, Pt2, (q: Part, len: number, g0: number, g1: number) => void, number?];
  /** ground just before a front, at both its ends */
  const before = (a: Pt2, b: Pt2): Pt2 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); const [x, z] = [(-(b[1] - a[1]) / l) * 0.7, ((b[0] - a[0]) / l) * 0.7]; return [ground(a[0] + x, a[1] + z), ground(b[0] + x, b[1] + z)]; };
  const S: Pt2[] = [[-554.93, -676.49], [-540.53, -678.92], [-537.45, -671.43], [-534.27, -665.8], [-526.98, -658.38], [-534.81, -684.74], [-537.63, -683.39]];
  const fronts: Front[] = [
    [P.a, P.b, pasqualati, 25.5], [P.b, P.c, (q, l, g) => arms(q, l, g), 25.4], [P.c, P.d, pasqualatiSide, 25.5],
    [P.e, P.a, ten, 26.2], [P.f, P.e, twelve, 26.2], [P.g, P.f, fourteen, 29.6],
    [P.d, P.h, olive, 14.4], [P.h, P.i, yellow, 14.5],
    [[-556.6, -685.12], [-545.96, -695.15], (q, l) => firewall(q, l, 31.95), 31.6],
    // the fronts of no. 10 and 12 on the lane behind
    [[-534.86, -700.59], [-551.47, -719.09], (q, l, a, b) => lane(q, l, a, b, { wall: '#e0cf9c', eave: 26.35, bays: 8, door: 2 }), 26.1],
    [[-536.38, -693.19], [-534.41, -697.44], (q, l, a, b) => lane(q, l, a, b, { wall: '#e0cf9c', eave: 26.35, bays: 1 }), 26.1],
    [[-534.41, -697.44], [-534.86, -700.59], (q, l, a, b) => lane(q, l, a, b, { wall: '#e0cf9c', eave: 26.35, bays: 1 }), 26.1],
    [[-547.6, -717.24], [-533.36, -724.2], (q, l, a, b) => lane(q, l, a, b, { wall: '#d8c9a4', eave: 26.4, bays: 5, door: 2 }), 26.2],
    // Schreyvogelgasse 8, bent round the end of the ramp, and its green neighbour
    [S[1], S[2], (q, l, a, b) => eight(q, l, a, b, 4, 3), 13.9], [S[2], S[3], (q, l, a, b) => eight(q, l, a, b, 3), 13.9], [S[3], S[4], green, 14.1],
    [S[5], S[6], (q, l, a, b) => eight(q, l, a, b, 1), 13.9], [S[6], S[1], (q, l, a, b) => eight(q, l, a, b, 2), 13.9],
    // Dreimäderlhaus: the long front bends by a hair in the middle, which nobody sees
    [P.i, P.j, long, 11.2], [P.j, P.k, end, 11.2], [P.k, P.l, (q, l) => { q.flat('#e2dccf', 0, l, 3, 11.35, 0); q.box('#cbb288', 0, l, 3, 4.45, -0.02, 0.05); }, 11.2],
  ];
  for (const [a, b, draw] of fronts) p.on(a, b, (q, l) => draw(q, l, ...before(a, b)));
  wing(p, P.l, P.m, P.n, ground);

  // dormers the laser took for chimneys
  const isEyebrow = (s: (typeof STACKS)[number]) => s[0] < -537 && s[0] > -559 && s[1] > -693 && s[2] < 0.9 && s[3] < 0.6;
  const isGable = (s: (typeof STACKS)[number]) => s[0] < -576 || (s[1] > -677 && s[0] > -538 && s[2] < 1.2);
  stacks(p, STACKS.filter((s) => !isEyebrow(s) && !isGable(s)), '#d8d3c8');
  for (const [x, z] of STACKS.filter(isEyebrow)) eyebrow(p, x, roofAt(FACES, x, z) + 0.3, z, x > -546 ? 0.848 : -0.71);
  /** small gabled dormer of the Pasqualatihaus */
  const dormer = (x: number, z: number, turn: number) => {
    const q = new Part();
    const [w, h] = [0.5, 1.05];
    for (const s of [-1, 1]) q.box('#d5d1c8', s < 0 ? -w - 0.12 : w - 0.12, s < 0 ? -w + 0.12 : w + 0.12, -0.6, h, -1.6, 0);
    q.box('#d5d1c8', -w, w, -0.6, 0, -0.3, 0); q.prism('#d5d1c8', [[-w - 0.12, h], [w + 0.12, h], [0, h + 0.42]], -0.2, 0);
    q.pane({ x: 0, w: w * 1.76, lo: 0, hi: h }, -0.08, '#efece4', 2, 2, 0.05);
    for (const s of [-1, 1]) { const o: V3[] = [[s * 0.76, h - 0.06, 0.14], [0, h + 0.5, 0.14], [0, h + 0.5, -2.1], [s * 0.76, h - 0.06, -2.1]]; q.up('metal#4d4b48', o[0], o[1], o[2]); q.up('metal#4d4b48', o[0], o[2], o[3]); const u = o.map(([a, b, c]): V3 => [a, b - 0.07, c]); if (s > 0) q.quad('#c9c4b8', u[0], o[0], o[1], u[1]); else q.quad('#c9c4b8', o[0], u[0], u[1], o[1]); }
    p.add(q, x, roofAt(FACES, x, z) + 0.15, z, turn);
  };
  const facing = (a: Pt2, b: Pt2) => Math.atan2(-(b[1] - a[1]), b[0] - a[0]);
  const along = (a: Pt2, b: Pt2, t: number, back: number): Pt2 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); const [ux, uz] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return [a[0] + ux * t + uz * back, a[1] + uz * t - ux * back]; };
  for (const t of [4.9, 7.6, 11.2]) dormer(...along(P.c, P.d, t, 1.7), facing(P.c, P.d));
  for (const t of [4.2, 10.4, 16.4, 21]) dormer(...along(P.a, P.b, t, 1.7), facing(P.a, P.b));
  dormer(...along(P.d, P.h, 3.0, 1.2), facing(P.d, P.h));
  dormer(...along(S[1], S[2], 5.6, 2.3), facing(S[1], S[2])); dormer(...along(S[2], S[3], 4.6, 2.3), facing(S[2], S[3]));

  // walls the city's roofs leave open: tall white firewalls and yards
  const shingle = (f: V3[]) => f.every(([x, , y]) => x > -564 && y < 14.6 && y > 11) && f.some(([, z]) => z > -696);
  const tile = (f: V3[], s: number): Mat => {
    if (s < 0.1) return 'metal#8a8c88';
    if (shingle(f)) return 'scale#6d6861';
    const [x, z] = [f.reduce((a, v) => a + v[0], 0) / f.length, f.reduce((a, v) => a + v[1], 0) / f.length];
    if (x > -540 && z > -688) return 'tile#7a4a3b';
    if (f[0][2] > 0 && Math.max(...f.map((v) => v[2])) < 21) return 'tile#4c4643';
    // no. 10 and the slopes towards the court are red, the outer slopes of the Pasqualatihaus nearly black
    if (z < -722) return 'seam#54565a';
    return x > -563 || (x > -571 && z < -698 && z > -711) ? 'tile#8f5041' : 'tile#5b4a44';
  };
  const wall = (x: number, z: number): Mat => (x > -541.5 && z > -688 ? '#e4e1d9' : z > -694 && x < -556 ? '#e3e0d9' : x > -553 && z < -696 ? '#dfd2ab' : '#e3e0d9');
  cover(p, FACES, {
    base: 0.2, tile, flat: 'metal#8a8c88', side: '#e3e0d9', cap: '#6d463b', valley: 'metal#6f7472', ridge: 0.11,
    walls: {
      base: ground, wall,
      rows: (x, z, eaves) => { const g = ground(x, z); const n = Math.max(1, Math.floor((eaves - g - 0.4) / 3.5)); return Array.from({ length: n }, (_, i): Pt2 => [g + i * 3.5 + 1.2, g + i * 3.5 + 2.85]); },
      w: 1, pitch: 3.6, look: { frame: '#e6e0d0', sash: '#e9e6dc', w: 0.1, d: 0.03, sill: 0.1 },
      fronts: [...fronts.map(([a, b, , h]): [Pt2, Pt2, number?] => [a, b, h]), [P.l, P.m, 11.2], [P.m, P.n, 11.2]],
      blind: [[P.d, [-569.3, -695.0]], [[-569.3, -695.0], [-556.6, -685.1]], [[-541.89, -698.99], P.n]],
    },
  });
  gablets(p, FACES, '#d9cfb8', '#e4dcc8', '#efece4');
  skylight(p, FACES, -575.6, -696.2, -141, 0.8, 1.1);

  bastion(p);
  kerbs(p);
  steps(p);
  garden(p);
  pave(p, [UNDER], 'rub#8f887b', -0.03);
  pave(p, LANE, 'rub#8f887b'); pave(p, ROUND, 'rub#827b70');
  pave(p, PAVE, 'rub#a39b8c', 0.1);
  pave(p, GRAVEL, '#6d6b67'); pave(p, PATH, '#7d7a72', 0.02);
  pave(p, SLOPE, '#5b5f3c');
  // yard and garden lie level behind the brick wall
  const flat = (r: Pt2[], m: Mat, y: number) => { const s = THREE.ShapeUtils.triangulateShape(r.map(([x, z]) => new THREE.Vector2(x, z)), []); for (const [i, j, k] of s) p.up(m, [r[i][0], y, r[i][1]], [r[j][0], y, r[j][1]], [r[k][0], y, r[k][1]]); };
  COURT.forEach((r, i) => flat(r, i ? '#8d877b' : '#5b5f3c', 6.08));
  // pavement of setts before the houses on the Ring side
  const strip: Pt2[] = [P.g, P.f, P.e, P.a, P.b];
  const out = strip.map(([x, z]): Pt2 => [x - 0.63 * 1.9, z - 0.776 * 1.9]);
  for (let i = 0; i + 1 < strip.length; i++) pave(p, [[strip[i], out[i], out[i + 1], strip[i + 1]]], 'rub#a39b8c', 0.1);
  kerb(p, out);
  // where the ground of the bastion stands above the street around it, its edge is closed down to below the paving
  const rim = info.cuts[0] as Pt2[];
  rim.forEach((a, i) => { const b = rim[(i + 1) % rim.length]; const [u, v] = [Math.min(ground(...a), 3.5) - 0.02, Math.min(ground(...b), 3.5) - 0.02]; if (Math.max(u, v) < 0.2) return; const o: V3[] = [[a[0], -0.6, a[1]], [b[0], -0.6, b[1]], [b[0], Math.max(-0.5, v), b[1]], [a[0], Math.max(-0.5, u), a[1]]]; p.quad('rub#827b70', o[0], o[1], o[2], o[3]); p.quad('rub#827b70', o[3], o[2], o[1], o[0]); });
  pave(p, [[[-522.2, -726.3], [-518.2, -726.3], [-518.2, -724.2], [-522.2, -724.2]]], 'rub#8f887b', -0.02);
  p.up('rub#8f887b', [-597.4, 0.19, -704], [-595.1, 0.19, -698.4], [-597.4, 0.19, -698.4]); p.up('rub#8f887b', [-597.4, 0.19, -704], [-595.1, 0.19, -704], [-595.1, 0.19, -698.4]);
  shrubs(p, [...SLOPE, COURT[0]]);
  // flag of the Republic on the Dreimäderlhaus
  p.on(P.i, P.j, (q) => flag(q, 5.2, 7.5));

  const group = new THREE.Group();
  group.name = 'moelkerbastei';
  group.add(...meshes(p, data, info.replaces[0]));
  return { group, emissiveMaterials: litSkins(), skipIds: info.replaces };
};
