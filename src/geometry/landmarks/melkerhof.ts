import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import type { HeroModuleResult } from '../heroTypes';
import { litSkins, meshes, Part, type Mat, type V3 } from '../heroes/iconicKit';
import { passage } from '../heroes/palaceKit';
import info from './melkerhof.json';
import { C, creeper, GATES, girdles, nook, north, schottengasse, south, west } from './melkerhof/fronts';
import { FACES } from './melkerhof/roofs';
import { STACKS } from './melkerhof/stacks';
import { backs } from '../heroes/backs';
import { belt, cover, doors, gablets, mould, pipe, skylight, stacks } from './schottenstift/kit';

/**
 * Melkerhof (Joseph Gerl, 1770-74): house of the abbey of Melk between Schottengasse and bastion, round four courts. Plan, roofs with their dormers and chimneys:
 * the city's survey and laser scan (data.wien.gv.at, CC BY 4.0); fronts: photographs in reference/landmarks/melkerhof. The courts repeat the storeys without ornament.
 */
export default (data: CityData): HeroModuleResult => {
  const p = new Part();
  const E: [Pt2, Pt2] = [[-449.64, -690.6], [-478.47, -746.46]];
  const N: [Pt2, Pt2] = [E[1], [-526.76, -721.86]];
  const W: Array<[Pt2, Pt2]> = [[N[1], [-536.62, -715.92]], [[-536.62, -715.92], [-524.13, -685.88]], [[-524.64, -685.11], [-519.32, -670.74]], [[-518.38, -670.42], [-511.63, -652.17]]];
  const S: [Pt2, Pt2] = [[-462.47, -683.09], [-450.61, -688.06]];
  p.on(...E, schottengasse);
  p.on(...N, north);
  // the lane behind the house climbs the old bastion
  const LANE: Pt2[] = [[6.2, 6.3], [6.3, 4.1], [4.1, 3.1], [3, 0.3]];
  W.forEach(([a, b], i) => p.on(a, b, (q, l) => west(q, l, ...LANE[i])));
  p.on(...S, south);
  const nooks: Array<[Pt2, Pt2]> = [[S[1], [-451.43, -689.7]], [[-451.43, -689.7], E[0]], [W[1][1], W[2][0]], [W[2][1], W[3][0]]];
  nooks.forEach(([a, b], i) => p.on(a, b, (q, l) => nook(q, l, i > 1)));
  girdles(p, [S[0], S[1], nooks[0][1], ...E, N[1], ...W.slice(0, 2).map((w) => w[1]), ...W.slice(2).flat()], 4);

  // Schottengasse 3, looking through the first yard into the next one.
  // commons:Schottengasse_06.JPG and Schottengasse_06a.JPG. Stations
  // along the two axes are intersections with the surveyed eaves.
  const len = Math.hypot(E[1][0]-E[0][0], E[1][1]-E[0][1]);
  const [ux, uz] = [(E[1][0]-E[0][0])/len, (E[1][1]-E[0][1])/len];
  const ends: Pt2[] = [];
  for (const [gate, start, end] of [[GATES[0],.42,9.23], [GATES[1],.42,14.41], [GATES[0],22.43,31.54]]) {
    const at = (d: number): Pt2 => [E[0][0]+ux*gate+uz*d, E[0][1]+uz*gate-ux*d];
    if (start > 1) ends.push(at(start));
    ends.push(at(end));
    passage(p, at(start), at(end), 2.7, 3.9, '#e0d7c4', 'slab#8a867d');
    // Broad transverse plaster arches on pilasters, no pendant in the
    // entrance photograph. Leave the central carriage track clear.
    const bays = Math.round((end-start)/4.5);
    for (let i=1;i<bays;i++) {
      const d = start+(end-start)*i/bays;
      const q = new Part();
      q.arc(C.trim,0,2.55,1.21,1.37,-.21,.21);
      for (const s of [-1,1]) {
        const x = s*1.285;
        q.box(C.trim,x-.075,x+.075,.22,2.55,-.21,.21,true);
        q.box(C.stone,x-.09,x+.09,.22,.51,-.23,.23,true);
      }
      const [x,z] = at(d);
      p.add(q,x,0,z,Math.atan2(-uz,ux));
    }
  }

  // the slope towards the square is covered in dark tiles, the others in red ones
  const dark = (f: V3[]) => f.every(([x, z]) => (x - N[1][0]) * 0.4539 + (z - N[1][1]) * 0.891 < 8.5) && f.some(([x, z]) => (x - N[1][0]) * 0.4539 + (z - N[1][1]) * 0.891 < 0.6);
  const skin = (f: V3[], s: number): Mat => (s > 0.12 ? (dark(f) ? 'tile#5f5551' : 'tile#a9583f') : Math.max(...f.map((v) => v[2])) > 20 ? 'metal#8e8f8a' : '#a7a196');
  cover(p, FACES, {
    base: 0.2, tile: skin, flat: 'metal#8e8f8a', side: '#d9c9a4', cap: '#a4583f', valley: 'metal#7e8482', ridge: 0.12,
    walls: {
      rows: [[1.4, 3.3], [5.4, 7.6], [10, 12], [13.75, 15.45], [17.45, 19.1]], w: 1.15, pitch: 3.4, trim: C.trim,
      look: { frame: '#e6dabb', sash: C.sash, w: 0.13, d: 0.04, deep: 0.1, sill: 0.12 },
      fronts: [E, N, ...W, ...nooks, [...S, 20.9]],
      arches: (a,b) => {
        const dx = b[0]-a[0], dz = b[1]-a[1], l = Math.hypot(dx,dz);
        return ends.flatMap(([x,z]) => {
          const u = ((x-a[0])*dx+(z-a[1])*dz)/l;
          const off = Math.abs((x-a[0])*dz-(z-a[1])*dx)/l;
          return off < .35 && u>1.5 && u<l-1.5 ? [{x:u,w:2.7,lo:-.2,hi:3.9,arch:true}] : [];
        });
      },
      // the neighbours lean on these
      blind: [[[-511.63, -652.17], [-479.37, -669.86]], [[-479.37, -669.86], [-467.18, -676.03]], [[-467.18, -676.03], [-469.13, -679.74]], [[-469.13, -679.74], [-462.47, -683.09]]],
      more: (q, len, foot, eaves, wins) => {
        if (foot > 1 || len < 1.5) return;
        const gate = wins.find(o=>o.arch && o.lo<0);
        if (gate) {
          const x = gate.x;
          for (const [l,r] of [[0,x-1.35],[x+1.35,len]]) q.box('slab#b3aa96',l,r,-.8,.75,0,.06);
          q.arc(C.trim,x,2.55,1.35,1.56,0,.12);
          for (const s of [-1,1]) q.box(C.trim,x+s*1.455-.105,x+s*1.455+.105,.2,2.55,0,.12);
          q.box(C.trim,x-.14,x+.14,3.88,4.14,0,.145,true);
        } else q.box('slab#b3aa96', 0, len, -0.8, 0.75, 0, 0.06);
        // joints of the banded ground floor, creeper on a trellis here and there
        q.detail(0.05, () => { for (let y = 1.2; y < 4; y += 0.47) { let x = 0; for (const w of [...wins.filter((o) => o.lo < y && o.hi > y - 0.1), { x: len + 9, w: 18, lo: 0, hi: 0 }]) { const e = w.x - w.w / 2 - 0.16; if (e > x) q.flat('#a48f66', x, Math.min(e, len), y, y + 0.035, 0.006); x = Math.max(x, w.x + w.w / 2 + 0.16); } } });
        if (!gate && len > 8) creeper(q, len, wins.filter((o) => o.lo < 2));
        if (eaves > 9) for (const y of [4.1, 8.7]) mould(q, C.trim, 0, len, belt(y, y + 0.24, 0.12));
        if (len > 12) pipe(q, C.tin, len - 0.5, 0.3, eaves - 0.5, 0.12);
        if (!gate && len > 9) { const x = (Math.round(len / 3.4) * 0.5 - 0.0) % 1 ? len / 2 + 1.7 : len / 2; const o = { x, w: 1.4, lo: 0.2, hi: 2.95 }; q.box('#3a2c20', x - 0.78, x + 0.78, 0.2, 3.05, 0.01, 0.05); doors(q, o, 0.07, '#e8e4d8', { transom: 2.3, glass: true }); q.surround(C.trim, o, 0.01, 0.17, 0.14, 0); }
      },
    },
  });
  gablets(p, FACES, '#d9c9a4', C.trim, C.sash);
  stacks(p, STACKS, '#cfc8ba');
  // hatches the aerial photograph shows
  for (const [x, z, t] of [[-519.4, -701.6, 63], [-518.6, -699.9, 63], [-517.8, -698.2, 63], [-476.6, -715.6, 63], [-475.8, -714, 63], [-516.4, -715.6, 153], [-467.5, -704.6, 153]]) skylight(p, FACES, x, z, t, 0.8, 1.1);

  const group = new THREE.Group();
  group.name = 'melkerhof';
  group.add(...backs(meshes(p, data, info.replaces[0])));
  return { group, emissiveMaterials: litSkins(), skipIds: info.replaces };
};
