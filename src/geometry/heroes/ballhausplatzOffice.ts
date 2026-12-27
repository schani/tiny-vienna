import type { Pt2 } from '../../types';
import { Part, type V3, type Win } from './iconicKit';
import { bands, roof, roofAt } from './palaceKit';
import { Lean } from './westKit';
import { OFFICE } from './westRoofs';

/**
 * Government office block between Ballhausplatz, Bruno-Kreisky-Gasse and Minoritenplatz: stone grid of paired slits
 * under a rounded metal roof. Fronts from reference/streets/west/bundeskanzleramt, roof from the LOD2.1 model and the 2025 orthophoto.
 */
const STONE = '#dcd5c4';
const TRIM = '#e6dfcf';
const SHADE = '#c4bcab';
const SASH = '#d8d5cc';
const RAIL = '#4b4c4a';
const METAL = 'seam#aebcc0';
const EAVES = 21.8;

/** storeys: sill, top, slits evenly spaced or in pairs, courses between them */
const ROWS: Array<[number, number, boolean, boolean]> = [
  [0.7, 4.9, true, false],
  [6.1, 8.3, true, true],
  [9.8, 11.9, false, true],
  [13, 15.1, false, true],
  [16.4, 18.4, false, false],
];

function front(p: Part, len: number, bays: number, dormers = true, tall = true) {
  const bay = len / bays;
  const w = Math.min(0.95, bay * 0.22);
  const slits = (even: boolean) => Array.from({ length: bays * 2 }, (_, i) => (even ? (i + 0.5) * (bay / 2) : (Math.floor(i / 2) + 0.5) * bay + (i % 2 ? 1 : -1) * w * 0.82));
  const levels = [0.2, 5.5, 9.1, 12.4, 15.7, 19.2];
  ROWS.forEach(([lo, hi, even, cut], r) => {
    const wins = slits(even).map((x): Win => ({ x, w: even ? w * 1.05 : w, lo: r || tall ? lo : 1, hi: r || tall ? hi : 4.4 }));
    p.wall(STONE, 0, len, levels[r], levels[r + 1], wins, 0, 0.55);
    if (cut) bands(p, TRIM, 0, len, lo - 0.1, hi, 0, 0.05, 0.42, wins.map((o) => ({ ...o, w: o.w + (even ? 0.12 : 0.24), lo: 0, hi: 99 })), 0.07);
    for (const o of wins) {
      p.pane(o, -0.5, SASH, 1, r ? 0 : 3, 0.08, '#33393b');
      p.box(TRIM, o.x - o.w / 2 - 0.06, o.x + o.w / 2 + 0.06, o.lo - 0.12, o.lo, -0.3, 0.09);
      if (r) p.railing(RAIL, o.x - o.w / 2, o.x + o.w / 2, o.lo + 0.05, 0.42, -0.2, 0.3, 0.05);
      else for (let k = 0; k < 4; k++) p.box(RAIL, o.x - o.w / 2 + 0.1 + (k * (o.w - 0.2)) / 3 - 0.02, o.x - o.w / 2 + 0.1 + (k * (o.w - 0.2)) / 3 + 0.02, o.lo, o.hi, -0.3, -0.26);
    }
  });
  for (const y of [5.25, 8.75, 9.3]) p.box(TRIM, 0, len, y, y + 0.22, 0, 0.16);
  p.dentils(SHADE, 0, len, 5.0, 5.25, 0, 0.1, bay / 2, w);
  // set-back top storey: short piers in front of a dark band
  p.box(TRIM, 0, len, 19.05, 19.3, 0, 0.12);
  p.flat('glass#4a5358', 0, len, 19.6, 21.3, -0.5);
  p.quad(SHADE, [0, 19.6, 0], [len, 19.6, 0], [len, 19.6, -0.5], [0, 19.6, -0.5]);
  p.flat(STONE, 0, len, 19.2, 19.6, 0);
  p.dentils(STONE, 0, len, 19.6, 21.3, -0.5, -0.02, bay / 2, 0.62);
  p.box(STONE, 0, len, 21.3, 21.5, -0.5, 0.06);
  p.run([[0, 0], [len, 0]], [[0, 21.42], [0.55, 21.5], [0.7, 21.62], [0.7, EAVES], [0.5, EAVES + 0.12], [-0.05, EAVES + 0.16]], ['#8f9698', METAL, METAL, METAL, METAL]);
  p.box(SHADE, 0, len, 0.2, 0.62, 0, 0.08);
  if (dormers) for (let i = 0; i < bays; i++) dormer(p, (i + 0.5) * bay);
}

/** round-headed window in the slope */
function dormer(p: Part, x: number) {
  const o: Win = { x, w: 1.1, lo: 23.05, hi: 25, arch: true };
  const z = -0.85;
  const r = 0.72;
  p.pane(o, z, '#5b6669', 2, 0, 0.09, '#39444a');
  const n = 7;
  const ring: V3[] = [[x + r, 22.85, z], ...Array.from({ length: n + 1 }, (_, i): V3 => [x + Math.cos((i / n) * Math.PI) * r, 24.42 + Math.sin((i / n) * Math.PI) * r, z]), [x - r, 22.85, z]];
  for (let i = 0; i + 1 < ring.length; i++) {
    const [a, b] = [ring[i], ring[i + 1]];
    p.quad(METAL, a, [a[0], a[1], -3.2], [b[0], b[1], -3.2], b);
    const inner = (v: V3): V3 => [x + (v[0] - x) * 0.76, 23.05 + (v[1] - 22.85) * 0.92, z + 0.01];
    p.quad('#8f9a9d', a, b, inner(b), inner(a));
  }
}

export function buildOffice(): Part {
  const p = new Lean();
  const at: Pt2[] = [
    [-378.01, -255.46], [-411.7, -259.46], [-420.98, -274.13], [-409.52, -318.66], [-383.69, -340.19 + 0.36], [-383.69, -340.69], [-376.16, -345.09],
  ];
  const [s0, sw, w, nw] = at;
  const n: Pt2 = [-380.33, -334.82];
  p.on(sw, s0, (q, len) => front(q, len, 8));
  p.on(w, sw, (q, len) => front(q, len, 4));
  p.on(nw, w, (q, len) => front(q, len, 11));
  p.on(n, nw, (q, len) => front(q, len, 8));
  // the short wing that closes the corner of Minoritenplatz
  p.on([-383.69, -340.69], n, (q, len) => front(q, len, 2, false));
  p.on([-376.16, -345.09], [-383.69, -340.69], (q, len) => front(q, len, 2, false));
  p.on(s0, [-371.09, -254.64], (q, len) => front(q, len, 2, false));

  // courtyards and party walls
  const walls: Array<[Pt2, Pt2, number]> = [
    [[-371.09, -254.64], [-368.03, -266.49], 26.9], [[-368.03, -266.49], [-366.85, -271.46], 26.9], [[-366.85, -271.46], [-380, -274.69], 26.9], [[-380, -274.69], [-371.89, -307.53], 22.5],
    [[-371.89, -307.53], [-358.21, -304.13], 27.4], [[-358.21, -304.13], [-352.43, -324.67], 27.4], [[-352.43, -324.67], [-366.31, -328.15], 27.4], [[-366.31, -328.15], [-376.16, -345.09], 26.8],
    [[-395.47, -309.93], [-387.75, -296.63], 27.4], [[-387.75, -296.63], [-391.27, -283.05], 21.4], [[-391.27, -283.05], [-404.51, -286.58], 26.9], [[-404.51, -286.58], [-399.56, -307.44], 21.6], [[-399.56, -307.44], [-395.47, -309.93], 21.6],
  ];
  for (const [a, b, h] of walls) p.on(a, b, (q, len) => {
    q.flat('#e2ddd1', 0, len, 0.2, h, 0);
    const k = Math.floor((len - 1) / 2.4);
    for (let y = 1.4; y + 2 < h; y += 3.3) for (let i = 0; i < k; i++) q.pane({ x: len / 2 + (i - (k - 1) / 2) * 2.4, w: 1, lo: y, hi: y + 1.9 }, 0.03, SASH, 1, 0, 0.09, '#3a4143');
  });
  const RED = 'tile#a9574c';
  const inner = (x: number, z: number) => x > -403.5 && x < -370 && z > -311 && z < -274;
  roof(p, OFFICE, 21, (f, s) => {
    const [x, z] = [0, 1].map((k) => f.reduce((sum, v) => sum + v[k], 0) / f.length);
    return s < 0.1 ? undefined : inner(x, z) ? RED : METAL;
  }, '#b3aa97', '#d9d4c6');
  // plant and stair heads on the terraces
  const y = (x: number, z: number) => roofAt(OFFICE, x, z);
  for (const [x, z, a, d, h] of [[-404, -267.5, 9, 5, 2.4], [-398, -270.5, 5, 6, 1.8], [-391, -271, 3, 5, 2.4], [-374.5, -262, 3.4, 4, 2], [-362, -311, 5, 8.6, 2.6], [-366.8, -311.5, 3, 4, 1.4], [-377, -308.5, 6, 2.2, 2], [-385, -318, 4, 3, 1.2]] as Array<[number, number, number, number, number]>) {
    const q = new Lean();
    const b = Math.max(26.7, y(x, z));
    q.box('#c3c8c6', -a / 2, a / 2, 0, h, -d / 2, d / 2, true);
    p.add(q, x, b, z, 0.25);
  }
  p.plant(-394, -265.5, 26.7, 5, 2.4, 0.25, 4, 2);
  p.plant(-382.5, -264.5, 26.95, 2.2, 3, 0.25, 2, 3, 1);
  return p;
}
