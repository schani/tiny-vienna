import { openLandmark } from '../throughHalls';
import { hands } from '../clockHands';
import type { Pt2 } from '../../types';
import { joints, quoins } from './eastKit';
import { block, type Plan } from './edgeKit';
import { DOMUS, DOMUS_COURTS, DOMUS_RING, KOLLEG, KOLLEG_COURTS, KOLLEG_RING } from './edgeRoofs';
import type { Part, Win } from './iconicKit';
import { Lean } from './westKit';

/**
 * Jesuitenkolleg of the Alte Universität, Dr.-Ignaz-Seipel-Platz 1 (1623-1627), with the large court towards the Neue Aula.
 * Front, clock turret and arcades from photographs on Wikimedia Commons (category "Jesuit College (Old University, Vienna)");
 * outline from OpenStreetMap, roofs from the city's LOD2.1 model. The number of windows on the square is reckoned from an oblique view.
 * Domus Universitatis, Sonnenfelsgasse 19 (1628), from the photographs in the category "Domus Universitatis".
 */
const WHITE = '#e9e6df';
const OCHRE = '#d3b58a';
const SASH = '#5d4636';
const COURT = '#f1f0ec';
const PIER = '#c9bba6';
const RED = 'tile#a5553c';
const SHEET = 'seam#6f7680';
const IRON = '#33353a';

const [F1, EAVE] = [5.4, 20.3];

/** front on the square */
function square(p: Part, len: number) {
  const n = 12;
  const xs = Array.from({ length: n }, (_, i) => ((i + 0.5) * len) / n);
  const door: Win = { x: xs[3], w: 1.9, lo: 0.5, hi: 3.6 };
  const low = xs.filter((_, i) => i !== 3).map((x): Win => ({ x, w: 1.05, lo: 1.7, hi: 3.7 }));
  const rows: Array<[number, number, number, number]> = [[F1, 10.2, 6.4, 8.9], [10.2, 15, 11.2, 13.4], [15, EAVE, 16.6, 18.2]];
  p.wall(WHITE, 0, len, 0.2, F1, [...low, door], 0, 0.4);
  for (const w of low) {
    p.pane(w, -0.28, IRON, 3, 5, 0.05, '#3b4147');
    p.surround(OCHRE, w, 0, 0.18, 0.06, 0.1);
  }
  // portal with a gable and an inscription
  p.pane({ ...door, lo: 2.9 }, -0.3, SASH, 2, 1, 0.08, '#4a4f50');
  for (const s of [-1, 1]) {
    p.box('#6b3426', door.x + s * 0.47 - 0.45, door.x + s * 0.47 + 0.45, 0.5, 2.9, -0.35, -0.25);
    for (const [y0, y1] of [[0.75, 1.5], [1.7, 2.7]]) p.box('#7d4233', door.x + s * 0.47 - 0.3, door.x + s * 0.47 + 0.3, y0, y1, -0.25, -0.22);
    p.box(OCHRE, door.x + s * 1.2 - 0.25, door.x + s * 1.2 + 0.25, 0.2, 3.7, 0, 0.18);
  }
  p.box('#c98f76', door.x - 1.15, door.x + 1.15, 3.7, 4.55, 0, 0.1);
  ['COLLEGIVM · ACADEMICVM', 'SOCIETATIS · IESV', 'ANNO · MDCXXIV'].forEach((t, i) => p.text('#5a3a2e', t, door.x, 4.3 - i * 0.22, 0.125, 0.1, 0.012));
  p.hood(OCHRE, door.x, 1.6, 4.5, 0, 1, 0.45, 0.85);
  for (let i = 0; i < 2; i++) p.box('#b9b2a4', door.x - 1.4, door.x + 1.4, 0.2, 0.5 - i * 0.15, 0, 0.4 + i * 0.35);
  p.box(OCHRE, 0, len, F1 - 0.2, F1 + 0.12, 0, 0.14);
  rows.forEach(([y0, y1, lo, hi], k) => {
    const wins = xs.map((x): Win => ({ x, w: 1.25, lo, hi }));
    p.wall(WHITE, 0, len, y0, y1, wins, 0, 0.3);
    for (const w of wins) {
      p.pane(w, -0.2, SASH, 2, k === 2 ? 2 : 3, 0.08);
      p.surround(OCHRE, w, 0, 0.2, 0.08, 0.16);
      if (k < 2) p.hood(OCHRE, w.x, 0.95, hi + 0.3, 0, 0, 0.38);
    }
  });
  p.box(OCHRE, 0, len, 15.4, 15.65, 0, 0.1);
  quoins(p, OCHRE, 0, 1, 0.3, 19.2, 0, 0.8, 0.5, 0.55, 0.06);
  quoins(p, OCHRE, len, -1, 0.3, 19.2, 0, 0.8, 0.5, 0.55, 0.06);
  p.run([[0, 0], [len, 0]], [[0.04, 19.3], [0.14, 19.35], [0.14, 19.7], [0.3, 19.85], [0.7, 20.1], [0.75, 20.35], [-0.6, 20.5]], [OCHRE, OCHRE, OCHRE, OCHRE, OCHRE, SHEET]);
}

/** side of the large court: arcade on piers, three storeys of paired round-headed windows */
function arcade(p: Part, len: number) {
  const n = Math.max(1, Math.round(len / 4.3));
  const xs = Array.from({ length: n }, (_, i) => ((i + 0.5) * len) / n);
  const w = len / n;
  const arches = xs.map((x): Win => ({ x, w: w - 1.15, lo: 0.2, hi: 4.7, arch: true }));
  p.wall(COURT, 0, len, 0.2, 6.2, arches, 0, 0.8);
  p.flat('#8f938f', 0, len, 0.2, 4.8, -0.78);
  for (let i = 0; i <= n; i++) p.box(PIER, Math.max(0, i * w - 0.62), Math.min(len, i * w + 0.62), 0.2, 4.7 - (w - 1.15) / 2, -0.05, 0.06);
  xs.forEach((x) => p.box('#4c4a45', x - 0.8, x + 0.8, 0.25, 2.6, -0.76, -0.7));
  p.box(COURT, 0, len, 6.1, 6.3, 0, 0.1);
  for (const [y0, y1, lo, hi] of [[6.2, 11, 7.5, 9.6], [11, 15.6, 12, 14.1], [15.6, EAVE, 16.6, 18.6]]) {
    const wins = xs.flatMap((x) => [-0.8, 0.8].map((d): Win => ({ x: x + d, w: 1.1, lo, hi, arch: true })));
    p.wall(COURT, 0, len, y0, y1, wins, 0, 0.3);
    for (const o of wins) p.pane(o, -0.22, '#4b5257', 2, 3, 0.07);
    xs.forEach((x) => p.box('#dedbd3', x - 1.5, x + 1.5, lo - 0.12, lo, 0, 0.12));
  }
  p.run([[0, 0], [len, 0]], [[0.02, 19.7], [0.35, 20], [0.4, 20.3], [-0.5, 20.45]], [COURT, COURT, SHEET]);
}

/** clock turret with an onion dome behind the square front */
function turret(p: Part) {
  const [x, z, ry] = [575.3, -295.2, Math.atan2(-0.868, -0.497)];
  const q = new Lean();
  for (let i = 0; i < 4; i++) {
    const f = new Lean();
    f.wall(WHITE, -1.75, 1.75, 18, 24.9, [], 1.75);
    f.box(OCHRE, -1.8, -1.45, 21, 24.6, 1.75, 1.82);
    f.box(OCHRE, 1.45, 1.8, 21, 24.6, 1.75, 1.82);
    f.box('#2c2b29', -1.25, 1.25, 21.6, 24.1, 1.75, 1.83);
    f.arc('#e5d9b8', 0, 22.85, 0.72, 1.12, 1.83, 1.86, 0, Math.PI * 2, 20);
    f.arc('#d9c89b', 0, 22.85, 0, 0.5, 1.83, 1.85, 0, Math.PI * 2, 14);
    for (let k = 0; k < 12; k++) f.limb('#2c2b29', [Math.cos((k * Math.PI) / 6) * 0.8, 22.85 + Math.sin((k * Math.PI) / 6) * 0.8, 1.87], [Math.cos((k * Math.PI) / 6) * 1.05, 22.85 + Math.sin((k * Math.PI) / 6) * 1.05, 1.87], 0.035, 0.035, 3);
    hands(f, '#c9a24f', 0, 22.85, 1.89, 1.1);
    f.hood(OCHRE, 0, 1.75, 24.6, 1.4, 1, 0.75, 1);
    f.quad(SHEET, [-1.9, 24.95, 2.1], [0, 26.05, 2.1], [0, 26.05, 0], [-1.9, 24.95, 0]);
    f.quad(SHEET, [0, 26.05, 2.1], [1.9, 24.95, 2.1], [1.9, 24.95, 0], [0, 26.05, 0]);
    q.add(f, 0, 0, 0, (i * Math.PI) / 2);
  }
  q.lathe(IRON, [[1.45, 25], [1.45, 26.6], [1.75, 26.7], [1.75, 26.95], [1.4, 27.1], [1.75, 27.7], [1.85, 28.3], [1.5, 29.1], [0.85, 29.6], [0.55, 29.9], [0.5, 30.6], [0.75, 30.7], [0.7, 31], [0.25, 31.5], [0.14, 32]], 0, 0, 8);
  q.ball(IRON, [0, 32.3, 0], 0.36, 8);
  q.limb(IRON, [0, 32.5, 0], [0, 33.8, 0], 0.07, 0.02, 5);
  p.add(q, x, 0, z, ry);
}

export function buildJesuitenkolleg(): Part {
  const p = new Lean();
  const r = KOLLEG_RING;
  const plan: Plan = { wall: '#ebe9e4', sash: '#e6e2d8', rows: [[1.8, 3.8, 1.2], [6.4, 8.8, 1.25], [11, 13.2, 1.25], [15.4, 17.3, 1.2]], bay: 4, trim: '#d9d6cd' };
  block(p, {
    ring: r, courts: KOLLEG_COURTS, faces: KOLLEG, tile: (_f, s) => (s > 0.15 ? RED : undefined), flat: SHEET, wall: WHITE, base: 14,
    parapet: [[[r[26], r[27]], 0.3]],
    fronts: [18, 19, 20, 21, 26], blank: [0, 27, 31], street: plan, yard: plan,
  });
  p.on(r[26], r[27], square);
  for (const i of [19, 20, 21]) p.on(r[i], r[i + 1], arcade);
  p.on(r[18], r[19], (q, l) => q.flat(COURT, 0, l, 0.2, EAVE, 0));
  turret(p);
  return openLandmark(p, 'east/Jesuitenkolleg');
}

const PALE = '#e6ded7';
const JOINT = '#bdb3ab';
const STONE = '#cbbfb4';
const BLUE = '#4d6675';
const GREEN = '#24483a';
/** string course and eaves of the Domus */
const [STRING, CORNICE] = [3.4, 11.6];

/** three storeys of windows over the ground floor */
function lodgings(p: Part, len: number, xs: number[], door = -1) {
  for (const [y0, y1, lo, hi] of [[STRING, 6.2, 4.1, 5.7], [6.2, 8.85, 6.8, 8.25], [8.85, CORNICE - 0.4, 9.3, 10.6]]) {
    const wins = xs.map((x, i): Win => ({ x, w: 1.1, lo: y0 === STRING && i === door ? STRING + 0.1 : lo, hi }));
    p.wall(PALE, 0, len, y0, y1, wins, 0, 0.25);
    for (const w of wins) {
      p.pane(w, -0.16, BLUE, 2, 3, 0.09);
      p.surround(STONE, w, 0, 0.12, 0.05, w.lo === lo ? 0.14 : 0);
      if (y0 < 8) p.hood(STONE, w.x, 0.8, hi + 0.18, 0, 0, 0.3);
      if (y0 > 4) p.arc(STONE, w.x, lo - 0.42, 0.2, 0.25, 0, 0.03, 0, Math.PI * 2, 8);
    }
  }
}

function gate(p: Part, x: number) {
  p.box(GREEN, x - 1.05, x + 1.05, 0.2, 2.95, -0.5, -0.4);
  for (const s of [-1, 1]) for (const [a, b] of [[0.35, 0.95], [1.1, 1.85], [2, 2.3]]) p.surround('#34604e', { x: x + s * 0.52, w: 0.62, lo: a, hi: b }, -0.4, 0.05, 0.04, 0);
  p.box('#1b382d', x - 0.06, x + 0.06, 0.2, 2.9, -0.4, -0.32);
  p.arc(STONE, x, 1.9, 1.05, 1.24, 0, 0.12, 0, Math.PI, 12);
  for (const s of [-1, 1]) {
    p.box(STONE, x + s * 1.45 - 0.2, x + s * 1.45 + 0.2, 0.2, 0.55, 0, 0.3);
    p.box(STONE, x + s * 1.45 - 0.16, x + s * 1.45 + 0.16, 0.55, 3.05, 0, 0.2);
    p.box(STONE, x + s * 1.45 - 0.22, x + s * 1.45 + 0.22, 2.95, 3.15, 0, 0.3);
  }
  p.run([[x - 1.7, 0], [x - 1.7, 0.1], [x + 1.7, 0.1], [x + 1.7, 0]], [[0, 3.15], [0.08, 3.18], [0.08, 3.4], [0.3, 3.5], [0.36, 3.64], [-0.1, 3.68]], STONE);
  p.box('#b9a083', x - 0.5, x + 0.5, 3.02, 3.4, 0.1, 0.24);
  for (const y of [3.09, 3.19, 3.29]) p.box('#6b5745', x - 0.36, x + 0.36, y, y + 0.05, 0.24, 0.25);
}

function lodgingFloor(p: Part, len: number, wins: number[], gates: number[]) {
  const low = wins.map((x): Win => ({ x, w: 1.1, lo: 1.15, hi: 2.65 }));
  const doors = gates.map((x): Win => ({ x, w: 2.1, lo: 0.2, hi: 2.95, arch: true }));
  p.wall(PALE, 0, len, 0.2, STRING, [...low, ...doors], 0, 0.4);
  joints(p, JOINT, 0, len, 0.95, STRING - 0.1, 0.35, 0, [...low, ...gates.map((x): Win => ({ x, w: 3.4, lo: 0, hi: 4 }))]);
  for (const w of low) {
    p.pane(w, -0.3, GREEN, 2, 3, 0.07, '#2f3b3a');
    p.surround(STONE, w, 0, 0.12, 0.05, 0.1);
    for (let i = 0; i < 6; i++) p.box(IRON, w.x - 0.5 + i * 0.2 - 0.015, w.x - 0.5 + i * 0.2 + 0.015, 1.1, 2.7, 0.08, 0.11);
    for (const y of [1.3, 1.9, 2.5]) p.box(IRON, w.x - 0.58, w.x + 0.58, y, y + 0.04, 0.08, 0.11);
  }
  gates.forEach((x) => gate(p, x));
  const stops = [0, ...gates.flatMap((x) => [x - 1.7, x + 1.7]), len];
  for (let i = 0; i < stops.length; i += 2) p.box(STONE, stops[i], stops[i + 1], STRING - 0.08, STRING + 0.06, 0, 0.1);
}

export function buildDomus(): Part {
  const p = new Lean();
  const r = DOMUS_RING;
  const plan: Plan = { wall: '#ded7cc', sash: '#e6e2d8', rows: [[1.1, 2.6, 1.1], [4.1, 5.7, 1.1], [6.8, 8.3, 1.1], [9.3, 10.6, 1.1]], bay: 3.6, trim: STONE };
  block(p, { ring: r, courts: DOMUS_COURTS, faces: DOMUS, tile: (_f, s) => (s > 0.15 ? 'tile#6b5348' : undefined), flat: SHEET, wall: PALE, base: 8, fronts: [2, 3], blank: [5, 6, 7], street: plan, yard: plan });
  p.on(r[2], r[3], (q, l) => {
    const xs = [0, 1, 2, 3, 4].map((i) => 2.2 + i * 4.05);
    lodgingFloor(q, l, [xs[0], xs[1], xs[3]], [xs[2], xs[4]]);
    lodgings(q, l, xs, 3);
    quoins(q, STONE, 0, 1, 0.3, CORNICE - 0.4, 0, 0.7, 0.45, 0.35, 0.04);
    // wrought-iron balcony
    q.box(STONE, xs[3] - 1.05, xs[3] + 1.05, STRING - 0.12, STRING + 0.08, 0, 0.85, true);
    for (const s of [-1, 1]) q.box(STONE, xs[3] + s * 0.75 - 0.14, xs[3] + s * 0.75 + 0.14, STRING - 0.55, STRING - 0.12, 0, 0.6);
    q.railing(IRON, xs[3] - 1, xs[3] + 1, STRING + 0.08, 0.95, 0.78, 0.16, 0.03);
    for (const s of [-1, 1]) for (const x of [0.3, 0.75]) q.arc(IRON, xs[3] + s * x, STRING + 0.55, 0.14, 0.18, 0.76, 0.8, 0, Math.PI * 2, 7);
    for (const s of [-1, 1]) q.box(IRON, xs[3] + s - 0.02, xs[3] + s + 0.02, STRING + 0.08, STRING + 1.05, 0, 0.8);
  });
  p.on(r[3], r[4], (q, l) => {
    lodgingFloor(q, l, [1.1, 4.6], []);
    lodgings(q, l, [1.1, 4.6]);
    quoins(q, STONE, l, -1, 0.3, CORNICE - 0.4, 0, 0.7, 0.45, 0.35, 0.04);
  });
  // vault over the entrance of the Jesuitengasse, built against the church
  const end: Pt2 = [546.5, -321.96];
  p.on(r[4], end, (q, l) => {
    const arch: Win = { x: l / 2, w: l - 0.7, lo: 0.2, hi: 6.3, arch: true };
    q.wall(PALE, 0, l, 0.2, 6.6, [arch], 0, 6.2);
    for (const [y0, y1, lo, hi] of [[6.6, 8.85, 7, 8.35], [8.85, CORNICE - 0.4, 9.35, 10.6]]) {
      const w: Win = { x: l / 2, w: 1.1, lo, hi };
      q.wall(PALE, 0, l, y0, y1, [w], 0, 0.25);
      q.pane(w, -0.16, BLUE, 2, 3, 0.09);
      q.surround(STONE, w, 0, 0.12, 0.05, 0.14);
      if (y0 < 8) q.hood(STONE, w.x, 0.8, hi + 0.18, 0, 0, 0.3);
    }
    q.on([l, -6.2], [0, -6.2], (b, w) => b.wall(PALE, 0, w, 0.2, CORNICE - 0.3, [arch], 0, 0));
    q.quad('tile#6b5348', [0, CORNICE, 0], [l, CORNICE, 0], [l, CORNICE + 2.4, -3.1], [0, CORNICE + 2.4, -3.1]);
    q.quad('tile#6b5348', [l, CORNICE, -6.2], [0, CORNICE, -6.2], [0, CORNICE + 2.4, -3.1], [l, CORNICE + 2.4, -3.1]);
  });
  p.run([r[2], r[3], r[4], end], [[0.02, CORNICE - 0.45], [0.12, CORNICE - 0.4], [0.18, CORNICE - 0.2], [0.42, CORNICE - 0.08], [0.48, CORNICE + 0.1], [-0.4, CORNICE + 0.3]], [STONE, STONE, STONE, STONE, SHEET]);
  return p;
}
