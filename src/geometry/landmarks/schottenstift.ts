import { openLandmark } from '../throughHalls';
import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part, type Mat, type V3 } from '../heroes/iconicKit';
import { court, passage } from '../heroes/palaceKit';
import info from './schottenstift.json';
import { C, fence, freyung, helferstorfer, pavilion, schottengasse, yard } from './schottenstift/fronts';
import { belt, cover, doors, mould, outward, pipe, skylight, stacks } from './schottenstift/kit';
import { HOF_COURT } from './schottenstift/plan';
import { FACES } from './schottenstift/roofs';
import { backs } from '../heroes/backs';
import { STACKS } from './schottenstift/stacks';

/** Heinrich-Jasomirgott-Brunnen in the great court: eight-sided basin with swelling corner piers, bowl on a stem; the duke himself comes from the sculpture kit */
function fountain(p: Part, x: number, z: number) {
  const m = '#b5ab98';
  const ring = (r: number): Pt2[] => Array.from({ length: 8 }, (_, i): Pt2 => { const a = (i / 8) * Math.PI * 2 + 0.35; return [x + Math.sin(a) * r, z + Math.cos(a) * r]; });
  const R = 2.75;
  p.run(ring(R), [[0.2, -0.3], [0.2, 0.32], [0.12, 0.36], [0.12, 0.42], [0.02, 0.46], [0.08, 0.58], [0.07, 0.72], [-0.02, 0.86], [-0.04, 1.0], [0.05, 1.03], [0.16, 1.1], [0.18, 1.18], [0.12, 1.24], [-0.3, 1.24], [-0.3, 0.55]], m, true);
  p.volume(ring(R - 0.2), 0.3, 0.62, '#3f6473', null);
  for (const [i, c] of ring(R + 0.02).entries()) {
    const q = new Part();
    // pier at the corner, bellied like the wall
    q.box(m, -0.38, 0.38, -0.3, 0.36, -0.1, 0.32);
    q.box(m, -0.34, 0.34, 0.36, 0.44, -0.1, 0.25);
    for (const [y, d] of [[0.44, 0.16], [0.52, 0.22], [0.6, 0.24], [0.68, 0.22], [0.78, 0.15], [0.88, 0.1]]) q.box(m, -0.3 - d * 0.2, 0.3 + d * 0.2, y, y + 0.105, -0.1, d);
    q.box(m, -0.36, 0.36, 1.0, 1.1, -0.1, 0.22);
    q.box(m, -0.42, 0.42, 1.1, 1.26, -0.34, 0.3, true);
    p.add(q, c[0], 0, c[1], (i / 8) * Math.PI * 2 + 0.35);
  }
  p.curve(() => {
    p.lathe(m, [[0.62, 0.3], [0.62, 0.95], [0.5, 1.0], [0.46, 1.08], [0.3, 1.2], [0.24, 1.32], [0.27, 1.5], [0.36, 1.72], [0.4, 1.8], [0.36, 1.84], [0.62, 1.9], [0.98, 2.02], [1.14, 2.12], [1.16, 2.18], [1.06, 2.2], [0.8, 2.1], [0, 2.06]], x, z, 24);
    p.lathe(m, [[0.38, 2.06], [0.36, 2.2], [0.27, 2.3], [0.26, 2.5], [0.34, 2.56], [0.34, 2.62], [0, 2.63]], x, z, 12);
  });
  // iron lamps under the chestnuts
  for (const [a, b] of [[3.9, 1.2], [-3.8, 2.4], [1.4, -4.6]]) {
    p.curve(() => p.lathe('metal#2c2f2e', [[0.12, 0.2], [0.12, 0.34], [0.05, 0.42], [0.04, 2.35], [0.07, 2.4], [0.05, 2.46]], x + a, z + b, 8));
    p.lathe('glow#f1e6c4', [[0.09, 2.48], [0.16, 2.86]], x + a, z + b, 8);
    p.lathe('metal#2c2f2e', [[0.24, 2.86], [0.2, 2.92], [0.09, 3.06], [0.05, 3.1], [0, 3.22]], x + a, z + b, 8);
  }
}

/**
 * Schottenstift: the Schottenhof round its great court (Joseph Kornhaeusel, 1826-32), convent and school behind it. The church is a model of its own.
 * Plan, roofs and chimneys: the city's survey and laser scan (data.wien.gv.at, CC BY 4.0). Fronts on Freyung and Schottengasse: photographs in reference/landmarks/schottenstift;
 * the great court: photographs of its northern end; the sides nobody photographed freely follow the same storeys in plainer dress.
 */
export default (data: CityData): HeroModuleResult => {
  const p = new Part();
  const S: [Pt2, Pt2] = [[-472, -756.8], [-427.2, -664.8]];
  const F: [Pt2, Pt2] = [[-427.2, -664.8], [-399.65, -669.3]];
  const H: Pt2[] = [[-427, -778.9], [-449.2, -768], [-472, -756.8]];
  p.on(...S, (q, len) => schottengasse(q, len, 37.2, 70.3));
  p.on(...F, freyung);
  p.on(H[0], H[1], (q, len) => helferstorfer(q, len, 0));
  p.on(H[1], H[2], (q, len) => helferstorfer(q, len, 1));
  p.on([-432.4, -786.2], [-467.95, -759.4], pavilion);

  // ways into the great court: from the Freyung and from the Schottengasse
  const at = (a: Pt2, b: Pt2, t: number, d = 0): Pt2 => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); const [u, v] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return [a[0] + u * t - v * d, a[1] + v * t + u * d]; };
  passage(p, at(...F, 13.95, -0.42), [-416, -682.25], 3, 4.95, '#d6ceb6', 'slab#8f8b82');
  passage(p, at(...S, 53.75, -0.42), [-435.5, -714.8], 3, 4.6, '#d6ceb6', 'slab#8f8b82');
  const gates: Array<[Pt2, number, number]> = [[[-416, -682.25], 3, 4.95], [[-435.5, -714.8], 3, 4.6]];
  court(p, HOF_COURT, (q, len, a, b) => {
    const on = gates.map(([g, w, h]): [number, number, number] | null => {
      const s = ((g[0] - a[0]) * (b[0] - a[0]) + (g[1] - a[1]) * (b[1] - a[1])) / len;
      return Math.abs((g[0] - a[0]) * (b[1] - a[1]) - (g[1] - a[1]) * (b[0] - a[0])) / len < 1.5 && s > 1 && s < len - 1 ? [s, w, h] : null;
    }).find(Boolean) ?? undefined;
    yard(q, len, len > 60 ? [3, 11, 18] : len > 20 ? [2] : [], on);
  });

  fountain(p, -422.67, -731.6);
  fence(p, outward([[-441.2, -744.7], [-441, -743], [-438.5, -738.2], [-421.8, -704.2], [-419.7, -697.2], [-418.6, -697.4], [-411.7, -699.4], [-412.2, -706.4], [-412.9, -751.9], [-417.2, -752.5], [-421.4, -752.7], [-425.6, -752.3], [-429.7, -751.5], [-434.4, -750], [-439.2, -747.9], [-440.6, -746.5]]));

  const mid = (f: V3[]): Pt2 => [f.reduce((s, v) => s + v[0], 0) / f.length, f.reduce((s, v) => s + v[1], 0) / f.length];
  const skin = (f: V3[], s: number): Mat => {
    const [x, z] = mid(f);
    const high = Math.max(...f.map((v) => v[2]));
    if (x < -386.5) return s > 0.1 || high > 20 ? 'seam#4b4e51' : 'metal#8f9491';
    // glass roof over the corridor to the church
    if (z > -677 && high < 12) return 'glass#6d7c80';
    if (z < -757 && x < -344) return 'seam#4a5450';
    if (x > -358 && x < -344 && z < -738 && z > -757) return 'seam#565451';
    if (x > -346 && z < -738) return high < 9 ? 'rub#6b7250' : 'seam#4f6a5e';
    if (high < 7) return 'seam#4d5a54';
    if (x < -366 && z < -735 && high < 25) return 'seam#7fae92';
    if (x < -366 && z > -689 && high < 19) return 'seam#9b9070';
    return 'seam#525f5b';
  };
  const wall = (x: number, z: number): Mat => (x < -386 ? '#d5ccb3' : z < -744 ? '#dcd6c6' : z > -677.6 ? '#d9cda8' : '#ddd2ae');
  const storeys = (x: number, z: number, top: number): Pt2[] => {
    if (top > 26 && x > -387) return [[1.3, 3.9], [5.7, 8.3], [10.1, 12.7], [14.5, 17.1], [18.9, 21.4], [23, 25.3]];
    if (top > 21.5) return [[1.3, 3.4], [6.2, 8.2], [10.6, 12.9], [15, 17.1], [19.2, 20.95]];
    return [[1.5, 3.9], [6, 8.4], [10.2, 12.6], [14.3, 16.2]];
  };
  cover(p, FACES, {
    base: 0.2, tile: skin, flat: 'metal#8c908d', side: '#d5ccb3', cap: 'metal#5c6062', valley: 'metal#6f7475', ridge: 0.09,
    walls: {
      wall, rows: storeys, w: 1.25, pitch: 3.2, trim: '#e4dcc6',
      look: { frame: '#e6dfca', sash: C.sash, w: 0.13, d: 0.04, deep: 0.12, sill: 0.12 },
      fronts: [S, F, [H[0], H[1]], [H[1], H[2]], [[-467.8, -759.2], [-432.4, -786]], ...HOF_COURT.map((a, i): [Pt2, Pt2] => [a, HOF_COURT[(i + 1) % HOF_COURT.length]])],
      // the abbey leans on the church there
      blind: [[[-399.7, -670.9], [-385.7, -677.2]], [[-395.4, -671], [-366, -671]]],
      more: (q, len, foot, eaves) => {
        if (foot > 1 || len < 1.5) return;
        q.box(C.plinth, 0, len, -0.8, 0.85, 0, 0.07);
        if (eaves > 9) mould(q, '#e4dcc6', 0, len, belt(4.7, 4.95, 0.12));
        if (len > 12) pipe(q, C.tin, len - 0.5, 0.3, eaves - 0.5, 0.12);
      },
    },
  });
  stacks(p, STACKS.filter((s) => s[0] < -386.5), '#dcd8cd');
  stacks(p, STACKS.filter((s) => s[0] >= -386.5), '#9a6c56');
  // lights in the slope of the school roof, as the aerial photograph shows them
  for (const [x, z, t, w, h] of [[-382.8, -761.9, 0, 0.9, 1.1], [-377.6, -761.8, 0, 0.9, 1.1], [-372.4, -761.6, 0, 0.9, 1.1], [-367.2, -761.5, 0, 0.9, 1.1], [-362, -761.4, 0, 0.9, 1.1], [-349.6, -758.3, 0, 1.2, 1.3], [-347.6, -758.3, 0, 1.2, 1.3]]) skylight(p, FACES, x, z, t, w, h);
  // doors of convent and school in their courts
  for (const [a, b, x] of [[[-354.8, -724.7], [-354.4, -691], 17], [[-367.1, -741.1], [-385.9, -740.7], 5]] as Array<[Pt2, Pt2, number]>) p.on(a, b, (q) => {
    const o = { x, w: 1.7, lo: 0.2, hi: 3.3 };
    q.box('#4b3524', x - 0.95, x + 0.95, 0.2, 3.45, 0.02, 0.06);
    doors(q, o, 0.08, C.wood, { transom: 2.6 });
    q.surround(C.trim, o, 0.02, 0.2, 0.16, 0);
    q.box('slab#a49d8f', x - 1.4, x + 1.4, -0.6, 0.32, 0, 1);
  });

  const group = new THREE.Group();
  group.name = 'schottenstift';
  group.add(...backs(meshes(openLandmark(p, 'landmarks/schottenstift'), data, info.replaces[0]), 1.2));
  return { group, emissiveMaterials: litSkins(), skipIds: info.replaces };
};
