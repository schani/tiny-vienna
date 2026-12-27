import type { Pt2 } from '../../types';
import { joints, voussoirs } from './eastKit';
import { block, crest, type Plan } from './edgeKit';
import { SCHUBLAD, SCHUBLAD_RING } from './edgeRoofs';
import type { Part, Win } from './iconicKit';
import { scroll, shell, swag, volute } from './palaceKit';
import { Lean } from './westKit';

/**
 * Schubladkastenhaus, Freyung 7.
 * Front measured from Commons "Schubladkastenhaus" and "Wien I Freyung 7 (2024-08-01)"; outline from OpenStreetMap, roof and heights from
 * the city's LOD2.1 model. The Renngasse side repeats the front's rows; the back is plain.
 */
const WALL = '#dfe0de';
const TRIM = '#ebebe7';
const JOINT = '#b9bbb8';
const STONE = '#b9b0a0';
const OAK = '#6b3d28';
const SASH = '#5a4033';
const TILE = 'tile#54483f';
const LEAD = '#77797a';

const STRING = 5.9;
const NOBLE = 11.3;
const EAVES = 21.8;
const AXES = [-11.5, -9, -6.45, -3.05, 0, 3.05, 6.45, 9, 11.5];
/** sill, top and width of the windows, and the storey they light */
const ROWS: Array<[number, number, number, number]> = [[7.7, 9.7, STRING, NOBLE], [12.1, 14.3, NOBLE, 15.4], [16, 17.8, 15.4, 18.7], [19.3, 20.6, 18.7, EAVES - 0.7]];

function storeys(p: Part, len: number, xs: number[], mid = -1) {
  ROWS.forEach(([lo, hi, y0, y1], r) => {
    const wins = xs.map((x): Win => ({ x, w: r === 3 ? 1.12 : 1.22, lo, hi }));
    p.wall(WALL, 0, len, y0, y1, wins, 0, 0.22);
    wins.forEach((w, i) => {
      const middle = Math.abs(i - mid) < 2 && mid >= 0;
      p.pane(w, -0.16, SASH, 2, 0, 0.09);
      p.surround(TRIM, w, 0, 0.13, 0.06, r === 3 ? 0 : 0.14);
      if (r === 0) return;
      if (r < 3) {
        p.box(TRIM, w.x - 0.5, w.x + 0.5, lo - 0.55, lo - 0.14, 0, 0.07);
        for (const s of [-1, 1]) p.box(TRIM, w.x + s * 0.72 - 0.08, w.x + s * 0.72 + 0.08, hi + 0.12, hi + 0.45, 0, 0.2);
        p.box(TRIM, w.x - 0.55, w.x + 0.55, hi + 0.16, hi + 0.42, 0, 0.08);
        p.hood(TRIM, w.x, 0.86, hi + 0.42, 0, r === 1 && middle ? (i === mid ? 1 : 2) : 0, 0.34, 0.3);
      }
    });
  });
  joints(p, JOINT, 0, len, STRING + 0.3, NOBLE - 0.3, 0.42, 0, xs.map((x): Win => ({ x, w: 1.6, lo: 7.5, hi: 9.9 })));
  p.box(TRIM, 0, len, STRING - 0.12, STRING + 0.18, 0, 0.14);
  p.box(TRIM, 0, len, NOBLE - 0.18, NOBLE + 0.14, 0, 0.18);
}

function groundFloor(p: Part, len: number, xs: number[], doors: number[]) {
  const wins = xs.map((x, i): Win => ({ x, w: 1.55, lo: doors.includes(i) ? 0.2 : 1, hi: 4.25 }));
  p.wall(WALL, 0, len, 0.2, STRING, wins, 0, 0.35);
  p.box(STONE, 0, len, 0.2, 0.75, 0, 0.1);
  joints(p, JOINT, 0, len, 0.95, STRING - 0.15, 0.42, 0, wins.map((w) => ({ ...w, w: 1.95, hi: 5.3 })));
  wins.forEach((w, i) => {
    p.pane(w, -0.3, '#2c2b29', doors.includes(i) ? 2 : 1, doors.includes(i) ? 0 : 1, 0.08, '#4b5a60');
    // shell in the blind arch
    p.arc(TRIM, w.x, 4.3, 0, 0.78, 0, 0.03, 0, Math.PI, 10);
    shell(p, JOINT, w.x, 4.34, 0.02, 0.6);
    p.arc(TRIM, w.x, 4.3, 0.78, 0.96, 0, 0.09, 0, Math.PI, 10);
    p.box(TRIM, w.x - 0.96, w.x + 0.96, 4.18, 4.32, 0, 0.09);
    if (doors.includes(i)) for (let k = 0; k < 3; k++) p.box(STONE, w.x - 1 - k * 0.1, w.x + 1 + k * 0.1, 0.2, 0.5 - k * 0.1, 0, 0.5 + k * 0.3);
  });
}

/** door between two columns under a cornice that swings back in the middle; sides of the gable hollow, ending in volutes */
function portal(p: Part, x: number) {
  const box = (s: number, d: number, w: number, y0: number, y1: number, z0: number, z1: number, m = STONE) => p.box(m, x + s * d - w, x + s * d + w, y0, y1, z0, z1, true);
  for (let i = 0; i < 4; i++) p.box(STONE, x - 1.32, x + 1.32, 0.2, 0.95 - i * 0.19, 0, 0.75 + i * 0.3);
  const door: Win = { x, w: 2.3, lo: 0.95, hi: 4.82, arch: true };
  p.wall(STONE, x - 1.4, x + 1.4, 0.95, 5.9, [door], 0.45, 0.18);
  // stepped reveal
  for (const [r0, r1, z] of [[0.87, 1, 0.1], [1, 1.16, 0.27]]) {
    p.arc(STONE, x, 3.67, r0, r1, 0.02, z, 0, Math.PI, 24);
    for (const s of [-1, 1]) p.box(STONE, x + s * (r0 + r1) / 2 - (r1 - r0) / 2, x + s * (r0 + r1) / 2 + (r1 - r0) / 2, 0.95, 3.67, 0.02, z);
  }
  p.arc(STONE, x, 3.67, 1.15, 1.36, 0.45, 0.54, 0, Math.PI, 24);
  p.flat('#1f2326', x - 0.88, x + 0.88, 3.83, 4.6, 0.03);
  p.box(OAK, x - 0.88, x + 0.88, 3.7, 3.85, 0.02, 0.12);
  p.text('#d9dad6', '3', x, 4.02, 0.2, 0.04, 0);
  p.box(OAK, x - 0.88, x + 0.88, 0.95, 3.7, 0.02, 0.05);
  for (const s of [-1, 1]) {
    for (const [y0, y1] of [[1.12, 1.68], [1.84, 3.5]]) {
      box(s, 0.45, 0.31, y0, y1, 0.05, 0.075, '#5a3120');
      box(s, 0.45, 0.24, y0 + 0.07, y1 - 0.07, 0.075, 0.1, '#7a4730');
    }
    box(s, 1.25, 0.2, 3.56, 3.7, 0.3, 0.53);
    for (const y of [1.3, 2.4]) box(s, 1.25, 0.08, y, y + 0.8, 0.45, 0.48, '#c4bcad');
    // pedestal, pier and column
    box(s, 1.75, 0.46, 0.2, 0.62, 0, 1.2);
    box(s, 1.75, 0.4, 0.62, 1.32, 0, 1.12);
    box(s, 1.75, 0.47, 1.32, 1.5, 0, 1.2);
    box(s, 1.75, 0.38, 1.5, 5.25, 0, 0.42);
    p.column(STONE, x + s * 1.75, 0.76, 1.5, 5.25, 0.25, 12, 0.3);
    box(s, 1.75, 0.37, 5.25, 5.92, 0, 1.06);
    p.limb('#3a3a38', [x + s * 1.05, 2.02, 0.5], [x + s * 1.24, 1.15, 1.75], 0.02, 0.02, 6);
    swag(p, STONE, x + s * 0.2, x + s * 1.24, 5.62, 0.45, 0.4, 0.06, 6);
    // volute with a fluted ball on it
    p.box(STONE, x + s * 1.75 - 0.3, x + s * 1.75 + 0.3, 6.2, 6.34, 0.25, 0.95, true);
    volute(p, STONE, x + s * 1.62, 6.52, 0.42, 0.32, s as 1 | -1, 0.16, 1.7);
    p.lathe(STONE, [[0.24, 6.34], [0.26, 6.5], [0.2, 6.72], [0.08, 6.82], [0.06, 6.9], [0.13, 6.96], [0.18, 7.06], [0.17, 7.16], [0.09, 7.26], [0, 7.29]], x + s * 1.8, 0.6, 14);
  }
  scroll(p, STONE, x, 5.12, 5.9, 0.45, 0.45, 0.4);
  shell(p, STONE, x, 4.98, 0.5, 0.2);
  p.box(STONE, x - 1.4, x + 1.4, 5.85, 6.1, 0, 0.5);
  const bend = [0, 0.25, 0.5, 0.75, 1].map((t): Pt2 => [1.28 - Math.sin(t * Math.PI * 0.5) * 0.36, 0.52 + Math.cos(t * Math.PI * 0.5) * 0.52]);
  const line: Pt2[] = [[2.16, 0], [2.16, 1.04], ...bend];
  p.run([...line.map(([u, z]): Pt2 => [x - u, z]), ...[...line].reverse().map(([u, z]): Pt2 => [x + u, z])], [[0, 5.88], [0.05, 5.92], [0.08, 6], [0.2, 6.06], [0.24, 6.12], [0.26, 6.2], [-0.5, 6.24]], STONE);
  // gable: height over the distance from the middle
  const side: Pt2[] = [[0.86, 7.66], [0.9, 7.3], [1, 6.96], [1.16, 6.7], [1.38, 6.52], [1.6, 6.44]];
  p.box(STONE, x - 0.86, x + 0.86, 6.2, 7.66, 0.02, 0.3);
  p.box(STONE, x - 0.92, x + 0.92, 7.62, 7.72, 0.02, 0.38);
  for (const s of [-1, 1]) for (let i = 0; i + 1 < side.length; i++) {
    const [[a, h], [b, k]] = s > 0 ? [side[i], side[i + 1]] : [side[i + 1], side[i]];
    p.prism(STONE, [[x + s * a, 6.2], [x + s * b, 6.2], [x + s * b, k], [x + s * a, h]], 0.02, 0.3);
    const [da, db] = s > 0 ? [i, i + 1] : [i + 1, i];
    const n = (q: number): Pt2 => { const [u, v] = [side[Math.max(0, q - 1)], side[Math.min(side.length - 1, q + 1)]]; const l = Math.hypot(v[0] - u[0], v[1] - u[1]); return [(s * (u[1] - v[1]) * 0.09) / l, ((v[0] - u[0]) * 0.09) / l]; };
    const [na, nb] = [n(da), n(db)];
    p.prism(STONE, [[x + s * a, h], [x + s * b, k], [x + s * b + nb[0], k + nb[1]], [x + s * a + na[0], h + na[1]]], 0.02, 0.38);
  }
}

function front(p: Part, len: number) {
  const m = 13.3;
  const xs = AXES.map((a) => m + a);
  // the door takes the place of the fifth shop window
  groundFloor(p, len, xs.filter((_, i) => i !== 4), [1, 6, 7]);
  portal(p, m);
  p.text('#24231f', 'APOTHEKE', m - 8.7, STRING + 0.32, 0.62, 0.02, 0.1, 6.6);
  p.text('#2f5a45', 'KRÄUTERHAUS', m + 8.9, STRING + 0.32, 0.62, 0.02, 0.1, 6.6);
  storeys(p, len, xs, 4);
  xs.forEach((x) => voussoirs(p, TRIM, x, 1.22, 9.72, 0.4, 0, 0.06));
  // middle bays between flat piers, under the gable
  for (const a of [-4.7, -1.55, 1.55, 4.7]) {
    p.box(TRIM, m + a - 0.36, m + a + 0.36, NOBLE + 0.14, 18, 0, 0.12);
    p.box(TRIM, m + a - 0.46, m + a + 0.46, 18, 18.6, 0, 0.24);
    p.box(TRIM, m + a - 0.24, m + a + 0.24, 19.1, 20.9, 0, 0.16);
    scroll(p, TRIM, m + a, 19.9, 20.85, 0.16, 0.26, 0.4);
  }
  p.box(TRIM, 0, len, 18.6, 18.8, 0, 0.18);
  p.prism(WALL, [[m - 4.9, EAVES], [m + 4.9, EAVES], [m, EAVES + 2]], -0.4, 0.15);
  crest(p, TRIM, m, EAVES, [[-5.2, 0], [0, 2.05], [5.2, 0]], -0.4, 1, 0.22);
  p.prism(LEAD, [[m - 5.2, EAVES + 0.2], [m + 5.2, EAVES + 0.2], [m, EAVES + 2.27]], -2.6, -0.4);
  p.dentils(TRIM, m - 4.6, m + 4.6, EAVES + 0.02, EAVES + 0.16, 0.15, 0.45, 0.34);
}

export function buildSchubladkasten(): Part {
  const p = new Lean();
  const r = SCHUBLAD_RING;
  const plan: Plan = { wall: WALL, sash: SASH, rows: [[1.3, 3.8, 1.2], ...ROWS.map(([lo, hi]): [number, number, number] => [lo, hi, 1.15])], bay: 3 };
  block(p, { ring: r, faces: SCHUBLAD, tile: (_f, s) => (s > 0.15 ? TILE : undefined), flat: LEAD, wall: WALL, base: 14, fronts: [0, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23], blank: [1, 2, 4, 5, 6, 7], street: plan, yard: plan, parapet: [[[r[12], r[21]], 0.35]] });
  p.on(r[12], r[21], front);
  // rounded corners and the sides
  p.on(r[8], r[9], (q, l) => { groundFloor(q, l, [2, 5.6], []); storeys(q, l, [2, 5.6]); });
  p.on(r[0], r[1], (q, l) => { groundFloor(q, l, [1.9, 5.4], []); storeys(q, l, [1.9, 5.4]); });
  for (const i of [9, 10, 11, 21, 22, 23]) p.on(r[i], r[(i + 1) % 24], (q, l) => {
    const xs = l > 2 ? [l / 2] : [];
    groundFloor(q, l, xs, []);
    storeys(q, l, xs);
  });
  const eave = [r[8], r[9], r[10], r[11], r[12], r[21], r[22], r[23], r[0], r[1]];
  p.run(eave, [[0, EAVES - 0.75], [0.12, EAVES - 0.7], [0.16, EAVES - 0.4], [0.5, EAVES - 0.2], [0.62, EAVES], [-0.3, EAVES + 0.15]], [TRIM, TRIM, TRIM, TRIM, LEAD]);
  // white chimneys with two rows of vents
  for (const x of [-324.2, -318, -311.8]) {
    p.box(WALL, x - 1.5, x + 1.5, 29, 33, -652, -651.1, true);
    p.box(TRIM, x - 1.6, x + 1.6, 33, 33.2, -652.1, -651, true);
    for (const y of [32, 32.5]) for (let i = 0; i < 8; i++) p.flat('#4c4a47', x - 1.3 + i * 0.35, x - 1.13 + i * 0.35, y, y + 0.18, -651.09);
  }
  for (const x of [-324.7, -311.3]) p.box(WALL, x - 0.5, x + 0.5, 24, 31, -657.4, -654.7, true);
  return p;
}
