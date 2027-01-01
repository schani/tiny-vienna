import type { Pt2 } from '../../types';
import { archWall } from './hofburgArches';
import { bundle, carve, letter } from './hofburgOrnament';
import { Part, type V3, type Win } from './iconicKit';

/**
 * Äußeres Burgtor, Heldenplatz (Peter Nobile, 1824). Outline and heights from the city's LOD2.1 model, attic from the 2025
 * orthophoto, fronts from reference/streets/west/burgtor. The north-west wing mirrors the south-east one.
 */
const STONE = '#ddd3c1';
const TRIM = '#e6dccb';
const SHADE = '#cbbfab';
const JOINT = '#b3a793';
const BRICK = '#d3b193';
const IRON = '#2c2f2e';
const WREATH = 'metal#3c4a42';
const GOLD = 'metal#c9a24a';
const LETTER = '#3f3a33';
const ROOF = '#cfd2ce';

const PLASTER = 'plaster#e4d6bb';

const FLOOR = 1.15;
const CAP = 8.65;
const FRIEZE = 9.75;
const CORNICE = 11.05;
const TOP = 12.3;
/** lift of the storey over the central block */
const ATTIC = 14.9;

/** thickness of the short side, and the flights behind it: from, height, to, height */
const GATE = 1.59;
const FLIGHTS = [[1.9, 0.2, 5.8, 3.7], [10.2, 3.7, 16, 7.2], [18.2, 7.2, 22.1, 9.95]];

const NE: Pt2 = [-505, 66.9];
const N: Pt2 = [-520, 49.9];
const IN: Pt2 = [-525, 54.3];
const S: Pt2 = [-523.7, 83.5];
/** corner of the north-west wing on the Burgring, and the way along the front from there */
const S2: Pt2 = [-572.8, 28.5];
const ALONG: Pt2 = [0.6659, 0.746];

/** pitch of the arches, thickness of their wall, floor of the hall of honour */
const BAY = 5.45;
const PASSAGE = 4.6;
const REVEAL = 0.05;
// Perpendicular distance from the colonnade to the Ring front. The
// nominal 18 m attic depth left daylight between the two arch linings.
const span = Math.hypot(S[0] - S2[0], S[1] - S2[1]);
const hallDepth = ((IN[0] - S2[0]) * (S[1] - S2[1]) - (IN[1] - S2[1]) * (S[0] - S2[0])) / span;
const HONOUR = 9.95;

/** entablature with n wreaths between the triglyphs; those listed in `open` have lost their disc; `laurel`: two gilded bundles in the middle */
function doric(p: Part, len: number, n: number, open: number[] = [], laurel = false) {
  p.box(STONE, 0, len, CAP, FRIEZE - 0.12, -0.9, 0);
  p.box(TRIM, 0, len, FRIEZE - 0.12, FRIEZE, -0.9, 0.09);
  p.box(STONE, 0, len, FRIEZE, CORNICE, -0.9, 0);
  p.box(TRIM, 0, len, CORNICE - 0.12, CORNICE, 0, 0.12);
  const [w, a] = [0.72, 0.36];
  for (let i = 0; i <= n; i++) {
    const x = a + (i * (len - 2 * a)) / n;
    for (const d of [-0.25, 0, 0.25]) p.box(TRIM, x + d - 0.085, x + d + 0.085, FRIEZE, CORNICE - 0.12, 0, 0.09);
    p.box(TRIM, x - w / 2, x + w / 2, FRIEZE - 0.22, FRIEZE - 0.12, 0, 0.08);
    p.box(TRIM, x - w / 2 - 0.05, x + w / 2 + 0.05, CORNICE, CORNICE + 0.1, 0, 0.74);
    if (i === n) continue;
    const c = x + (len - 2 * a) / n / 2;
    if (laurel && i === (n - 1) / 2) {
      carve(p, GOLD, [-0.2, 0.2].flatMap((d) => bundle(c + d, FRIEZE + 0.18, 0.08, 0.9)));
      continue;
    }
    p.arc(WREATH, c, FRIEZE + 0.6, 0.3, 0.46, 0, 0.13, 0, Math.PI * 2, 24);
    if (!open.includes(i)) p.prism(WREATH, [[c - 0.12, FRIEZE + 0.36], [c + 0.12, FRIEZE + 0.36], [c + 0.19, FRIEZE + 0.6], [c + 0.12, FRIEZE + 0.84], [c - 0.12, FRIEZE + 0.84], [c - 0.19, FRIEZE + 0.6]], 0, 0.08);
  }
}

/** rusticated square pier with its moulded cap */
function pier(p: Part, x0: number, x1: number, depth = 0) {
  p.box(SHADE, x0 - 0.02, x1 + 0.02, 0.2, FLOOR, -0.4, 0.06);
  if (depth) {
    p.box(JOINT, x0, x1, FLOOR, CAP - 0.4, -depth, -0.05, true);
    for (const s of [-1, 1]) p.on(s < 0 ? [x0, -depth] : [x1, 0], s < 0 ? [x0, 0] : [x1, -depth], (q, len) => q.courses(STONE, 0.08, len - 0.08, FLOOR, CAP - 0.42, 0, 0.05, 0.61, [], 1.45, 0.045));
  }
  else p.flat(JOINT, x0, x1, FLOOR, CAP - 0.4, -0.05);
  p.courses(STONE, x0, x1, FLOOR, CAP - 0.42, -0.05, 0.07, 0.61, [], 1.45, 0.045);
  p.box(TRIM, x0 - 0.05, x1 + 0.05, CAP - 0.42, CAP - 0.3, -depth, 0.07, true);
  p.box(TRIM, x0 - 0.14, x1 + 0.14, CAP - 0.3, CAP, -depth, 0.16, true);
}

function ashlar(p: Part, x0: number, x1: number, wins: Win[] = []) {
  p.wall(JOINT, x0, x1, 0.2, CAP, wins, -0.05, 0.4);
  p.box(SHADE, x0, x1, 0.2, FLOOR, -0.4, 0.06);
  p.courses(STONE, x0, x1, FLOOR, CAP - 0.05, -0.05, 0.07, 0.61, wins, 1.45, 0.045);
}

function column(p: Part, x: number, z: number) {
  const n = 20;
  const shaft: Pt2[] = [[0.61, FLOOR], [0.59, FLOOR + 2.4], [0.5, CAP - 0.62]];
  for (let j = 0; j + 1 < shaft.length; j++) {
    const at = ([r, y]: Pt2, i: number, k: number) => {
      const a = (i / n) * 2 * Math.PI;
      return [x + Math.sin(a) * r * k, y, z + Math.cos(a) * r * k] as [number, number, number];
    };
    for (let i = 0; i < n; i++) {
      p.quad(STONE, at(shaft[j], i, 1), at(shaft[j], i + 0.5, 0.94), at(shaft[j + 1], i + 0.5, 0.94), at(shaft[j + 1], i, 1));
      p.quad(TRIM, at(shaft[j], i + 0.5, 0.94), at(shaft[j], i + 1, 1), at(shaft[j + 1], i + 1, 1), at(shaft[j + 1], i + 0.5, 0.94));
    }
  }
  p.lathe(TRIM, [[0.5, CAP - 0.62], [0.52, CAP - 0.52], [0.53, CAP - 0.45], [0.78, CAP - 0.24]], x, z, 28);
  p.box(TRIM, x - 0.8, x + 0.8, CAP - 0.24, CAP, z - 0.8, z + 0.8, true);
}

/** glazed door behind bars, straight hood on consoles, fan of wedge stones above */
function opening(p: Part, x: number, z: number, door: boolean) {
  const o: Win = { x, w: 1.5, lo: FLOOR, hi: 5.05 };
  if (door) {
    p.flat('#241d18', x - 0.75, x + 0.75, FLOOR, o.hi, z - 0.35);
    p.box('#3a2c20', x - 0.72, x - 0.02, FLOOR, 4.3, z - 0.35, z - 0.28);
    p.box('#3a2c20', x + 0.02, x + 0.72, FLOOR, 4.3, z - 0.35, z - 0.28);
  } else {
    p.pane({ ...o, hi: 4.4 }, z - 0.35, '#8f918a', 3, 4, 0.07, '#20282b');
    p.flat('#1d2222', x - 0.75, x + 0.75, 4.4, o.hi, z - 0.35);
  }
  for (let i = 0; i < 8; i++) p.box(IRON, x - 0.7 + i * 0.2, x - 0.66 + i * 0.2, door ? 4.4 : 4.45, o.hi, z - 0.3, z - 0.27);
  for (const s of [-1, 1]) {
    p.box(TRIM, x + s * 0.98 - 0.2, x + s * 0.98 + 0.2, 4.5, 5.12, z, z + 0.36);
    p.box(TRIM, x + s * 0.98 - 0.15, x + s * 0.98 + 0.15, 4.1, 4.5, z, z + 0.2);
  }
  p.box(TRIM, x - 1.4, x + 1.4, 5.12, 5.36, z, z + 0.5);
  for (let i = 0; i < 7; i++) {
    const at = (k: number, r: number) => x + (k / 7 - 0.5) * r;
    p.prism(i === 3 ? TRIM : STONE, [[at(i, 1.9) + 0.02, 5.4], [at(i + 1, 1.9) - 0.02, 5.4], [at(i + 1, 3.3) - 0.03, 6.62], [at(i, 3.3) + 0.03, 6.62]], z, z + 0.09);
  }
}

/** height of the stair, m metres in from the short side */
function stair(m: number) {
  let y = 0.2;
  for (const [m0, y0, m1, y1] of FLIGHTS) if (m > m0) y = y0 + (y1 - y0) * Math.min(1, (m - m0) / (m1 - m0));
  return y;
}

/** iron gate leaf in front of the piers */
function gate(p: Part, x0: number, x1: number) {
  const n = 16;
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    p.box(IRON, x - 0.022, x + 0.022, 0.3, 4.2, 0.12, 0.16, true);
    p.prism(IRON, [[x - 0.035, 4.2], [x + 0.035, 4.2], [x, 4.4]], 0.12, 0.16);
  }
  for (const [y0, y1] of [[0.26, 0.6], [2.35, 2.42], [3.95, 4.03]]) p.box(IRON, x0, x1, y0, y1, 0.11, 0.17, true);
}

/** the part mirrored across the middle of the building */
function mirror(p: Part): Part {
  const out = new Part();
  const [mx, mz] = [(S[0] + S2[0]) / 2, (S[1] + S2[1]) / 2];
  const v = (i: number): V3 => {
    const [x, y, z] = [p.pos[i], p.pos[i + 1], p.pos[i + 2]];
    const d = 2 * ((x - mx) * ALONG[0] + (z - mz) * ALONG[1]);
    return [x - d * ALONG[0], y, z - d * ALONG[1]];
  };
  p.tint.forEach((m, i) => out.tri(m, v(i * 9), v(i * 9 + 6), v(i * 9 + 3), p.light[i]));
  return out;
}

const across = ([x, z]: Pt2): Pt2 => {
  const d = 2 * ((x - (S[0] + S2[0]) / 2) * ALONG[0] + (z - (S[1] + S2[1]) / 2) * ALONG[1]);
  return [x - d * ALONG[0], z - d * ALONG[1]];
};

/** half-round window in a fan of wedge stones */
function lunette(p: Part, x: number) {
  const [y, z] = [FLOOR + 0.9, -0.1];
  p.arc('#d9d0bf', x, y, 1.25, 2.9, z, z + 0.14, 0, Math.PI, 26);
  for (let i = 1; i < 13; i++) {
    const a = (i / 13) * Math.PI;
    p.quad(JOINT, [x + Math.cos(a - 0.012) * 1.3, y + Math.sin(a - 0.012) * 1.3, z + 0.15], [x + Math.cos(a - 0.005) * 2.86, y + Math.sin(a - 0.005) * 2.86, z + 0.15], [x + Math.cos(a + 0.005) * 2.86, y + Math.sin(a + 0.005) * 2.86, z + 0.15], [x + Math.cos(a + 0.012) * 1.3, y + Math.sin(a + 0.012) * 1.3, z + 0.15]);
  }
  p.arc('glass#2b3438', x, y, 0, 1.25, z, z + 0.02, 0, Math.PI, 26);
  for (const a of [0.2, 0.4, 0.6, 0.8]) p.limb('#8f918a', [x, y, z + 0.05], [x + Math.cos(a * Math.PI) * 1.22, y + Math.sin(a * Math.PI) * 1.22, z + 0.05], 0.03, 0.03, 4);
  p.box('#8f918a', x - 1.25, x + 1.25, y - 0.04, y + 0.05, z, z + 0.08);
}

/** the front on the Burgring with the five arches, and the attic over it */
function ringFront(p: Part, len: number) {
  const c = len / 2;
  const arches = [-2, -1, 0, 1, 2].map((k): Win => ({ x: c + k * BAY, w: 3.7, lo: 0.2, hi: 7, arch: true }));
  const [stone, corner] = [16.1, 7.3];
  archWall(p, JOINT, stone, len - stone, 0.2, CAP, arches, -REVEAL, PASSAGE);
  p.courses(STONE, stone, len - stone, 0.2, CAP - 0.05, -0.05, 0.07, 0.61, arches, 1.6, 0.045);
  for (const o of arches) {
    p.arc(STONE, o.x, o.hi - o.w / 2, o.w / 2, o.w / 2 + 1, -0.05, 0.06, 0, Math.PI, 22);
    for (let i = 1; i < 13; i++) {
      const t = (Math.PI * i) / 13;
      const q = (r: number, e: number): V3 => [o.x + Math.cos(t) * r - Math.sin(t) * e, o.hi - o.w / 2 + Math.sin(t) * r + Math.cos(t) * e, 0.064];
      p.quad(JOINT, q(o.w / 2, -0.02), q(o.w / 2 + 1, -0.02), q(o.w / 2 + 1, 0.02), q(o.w / 2, 0.02));
    }
    for (const s of [-1, 1]) p.box(TRIM, o.x + s * 2.18 - 0.42, o.x + s * 2.18 + 0.42, o.hi - o.w / 2 - 0.36, o.hi - o.w / 2, -0.4, 0.12);
    p.prism(TRIM, [[o.x - 0.25, o.hi - 0.05], [o.x + 0.25, o.hi - 0.05], [o.x + 0.36, o.hi + 1.1], [o.x - 0.36, o.hi + 1.1]], -0.05, 0.14);
  }
  for (const k of [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5]) p.box(SHADE, c + k * BAY - 0.84, c + k * BAY + 0.84, 0.2, 0.75, -0.3, 0.1);
  for (const s of [0, 1]) {
    const at = (x: number) => (s ? len - x : x);
    const span = (a: number, b: number): Pt2 => [Math.min(at(a), at(b)), Math.max(at(a), at(b))];
    pier(p, ...span(0, corner));
    p.box(BRICK, ...span(corner, stone), 0.2, CAP, -0.5, -0.12);
    p.box(STONE, ...span(corner, stone), 0.2, FLOOR, -0.5, 0);
    lunette(p, at(11.7));
  }
  doric(p, len, 39, [], true);
  letter(p, LETTER, 'LAVRVM. MILITIBVS. LAVRO. DIGNIS. MDCCCCXVI.', c, CAP + 0.28, 0.5, 0.02, 4 * BAY + 3);
}

/** Heldenplatz side of the gate: rows of columns before the arches, beamed ceiling */
function hall(p: Part, len: number, depth: number) {
  const c = len / 2;
  doric(p, len, 15);
  for (const row of [0, 1, 2]) {
    const z = -1.05 - row * 4.6;
    for (const k of [-1.5, -0.5, 0.5, 1.5]) {
      p.box(STONE, c + k * BAY - 0.85, c + k * BAY + 0.85, 0.2, 0.42, z - 0.85, z + 0.85, true);
      p.lathe(STONE, [[0.67, 0.42], [0.64, 3.2], [0.54, CAP - 0.62]], c + k * BAY, z, 28);
      p.lathe(TRIM, [[0.54, CAP - 0.62], [0.57, CAP - 0.5], [0.82, CAP - 0.26]], c + k * BAY, z, 28);
      p.box(TRIM, c + k * BAY - 0.86, c + k * BAY + 0.86, CAP - 0.26, CAP, z - 0.86, z + 0.86, true);
    }
    if (row) p.box(STONE, 0, len, CAP, CAP + 0.5, z - 0.6, z + 0.6, true);
  }
  const end = depth - PASSAGE - REVEAL;
  const top = CAP + 0.55;
  p.quad('#b9ae9b', [0, top, -end], [len, top, -end], [len, top, 0], [0, top, 0]);
  p.box(STONE, 0, len, CAP, top, -end, -end + 0.4, true);
  // Close the returns above the two door heads, up to the soffit.
  for (const x of [0, len]) p.box(TRIM, x - 0.19, x + 0.19, CAP, top, -end, 0, true);
  // the back of the wall with the arches
  const arches = [-2, -1, 0, 1, 2].map((k): Win => ({ x: c + k * BAY, w: 3.7, lo: 0.2, hi: 7, arch: true }));
  archWall(p, STONE, 0, len, 0.2, CAP, arches, -end, 0.05);
  p.courses(STONE, 0, len, 0.2, CAP - 0.05, -end, 0.05, 0.61, arches, 1.6, 0.045);
  for (const o of arches) {
    // The glass tapers to a closed iron foot under a pitched cap.
    // reference/streets/west/burgtor/u_eres_Burgtor_Maria_Theresien_Denkmal_MuseumsQuartier_Stif.jpg
    const z = -end / 2;
    p.limb(IRON, [o.x, top, z], [o.x, 6.64, z], 0.018, 0.018);
    p.lathe(IRON, [[0.11, top - 0.08], [0.18, top - 0.03], [0.18, top]], o.x, z);
    p.lathe(IRON, [[0, 5.77], [0.17, 5.82], [0.17, 5.86]], o.x, z);
    p.lathe('warm#e9dcae', [[0.16, 5.85], [0.28, 6.4]], o.x, z);
    p.lathe(IRON, [[0.27, 6.39], [0.33, 6.4], [0.33, 6.45], [0.06, 6.64], [0, 6.69]], o.x, z);
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3, at = (r: number, y: number): V3 => [o.x + r * Math.sin(a), y, z + r * Math.cos(a)];
      p.limb(IRON, at(0.16, 5.85), at(0.28, 6.4), 0.014, 0.014, 4);
    }
  }
  // side walls with a barred door each
  for (const [a, b] of [[[0, 0], [0, -end]], [[len, -end], [len, 0]]] as Array<[Pt2, Pt2]>)
    p.on(a, b, (q, l) => {
      const door: Win = { x: l / 2, w: 2.4, lo: 0.2, hi: 4.6 };
      q.wall(STONE, 0, l, 0.2, CAP, [door], 0, 0.5);
      q.courses(STONE, 0, l, 0.2, CAP - 0.05, 0, 0.05, 0.61, [door], 1.5, 0.045);
      q.flat('#22282a', door.x - 1.2, door.x + 1.2, 0.2, door.hi, -0.48);
      q.railing(IRON, door.x - 1.2, door.x + 1.2, 0.2, 4.3, -0.2, 0.2, 0.05);
      q.hood(TRIM, door.x, 1.7, 4.9, 0.05, 0, 0.5);
    });
}

/** wing towards the Neue Burg with the stair to the hall of honour */
function wing(): Part {
  const all = new Part();
  const porch = 4.6;

  // Heldenplatz: four columns between corner piers
  all.on(NE, N, (p, len) => {
    const bay = 3.57;
    const cols = [-1.5, -0.5, 0.5, 1.5].map((k) => len / 2 + k * bay);
    pier(p, 0, 2.75, 2.75);
    pier(p, len - 2.75, len, porch);
    cols.forEach((x) => column(p, x, -0.95));
    doric(p, len, 12, [1, 6, 7, 10, 11]);
    const doors = [-2, -1, 0, 1, 2].map((k): Win => ({ x: len / 2 + k * bay, w: 1.5, lo: FLOOR, hi: 5.05 }));
    const back = new Part();
    ashlar(back, 0, len, doors);
    doors.forEach((d, i) => opening(back, d.x, 0, i === 2));
    p.add(back, 0, 0, -porch);
    p.flat(TRIM, 0, len, CAP - 0.05, CAP + 0.4, -porch + 0.02);
    p.quad(SHADE, [0, CAP, -porch], [len, CAP, -porch], [len, CAP, 0], [0, CAP, 0]);
    for (const x of cols) p.box(STONE, x - 0.45, x + 0.45, CAP - 0.3, CAP, -porch, -1.4);
    // floor and three steps between low blocks
    p.box(SHADE, 0, len, 0.2, FLOOR, -porch, 0.02, true);
    for (let i = 0; i < 3; i++) p.box(TRIM, 2.9, len - 2.9, 0.2, FLOOR - (i + 1) * 0.24, 0, 0.42 * (i + 1));
    for (const x of [-0.3, len - 2.9]) p.box(STONE, x, x + 3.2, 0.2, FLOOR, -0.2, 1.3);
  });

  // short side towards the Neue Burg: two gated openings to the stair, the porch open at its end
  all.on(S, NE, (p, len) => {
    pier(p, len - 2.75, len);
    pier(p, 0, 4.3);
    const wall = len - porch - 0.6;
    ashlar(p, 4.3, 4.6);
    ashlar(p, 13.75, wall);
    for (const [a, b] of [[4.6, 5.85], [8.35, 9.95], [12.45, 13.75]]) pier(p, a, b, GATE);
    p.quad(SHADE, [5.85, CAP, -GATE], [12.45, CAP, -GATE], [12.45, CAP, 0], [5.85, CAP, 0]);
    gate(p, 5.35, 8.4);
    gate(p, 9.9, 12.95);
    p.box(STONE, wall - 0.5, wall, FLOOR, CAP, -0.6, 0);
    doric(p, len, 13);
    p.box(SHADE, wall, len, 0.2, FLOOR, -0.4, 0.04);
  });
  all.on(N, IN, (p, len) => {
    pier(p, 0, 2.75);
    ashlar(p, 2.75, len);
    doric(p, len, 3);
  });

  // white roof round the open court
  const ring: Pt2[] = [S, NE, N, IN, [-538.3, 66.1]];
  const court: Pt2[] = [[-529, 58.6], [-515.4, 74], [-520.4, 78.5], [-534, 63]];
  all.volume(ring, 6, TOP - 0.35, ROOF, null, [court]);
  // walls beside the stair, two doors in each; the heads over them are the statues `burgtor-kopf-a` and `-b`
  for (const [from, to, side] of [[court[2], court[3], 1], [court[0], court[1], 0]] as Array<[Pt2, Pt2, number]>) {
    all.on(from, to, (p, len) => {
      const at = (m: number) => (side ? m - GATE : len + GATE - m);
      const doors = [8.6, 19.5].map((m): Win => ({ x: at(m), w: 1.3, lo: stair(m), hi: stair(m) + 2.05 }));
      p.wall(PLASTER, 0, len, 0.2, TOP - 0.1, doors, 0, 0.3);
      doors.forEach((d) => p.flat('#4a4640', d.x - 0.65, d.x + 0.65, d.lo, d.hi, -0.3));
      for (let y = 1.5; y < TOP - 0.5; y += 1.22) p.flat('#d3c4a8', 0, len, y, y + 0.04, 0.01);
      p.box('#d9d9d3', 0, len, TOP - 0.1, TOP, -0.4, 0.05, true);
    });
  }
  all.run([court[1], court[2]], [[0, CAP], [0, TOP], [-0.4, TOP], [-0.4, TOP - 0.35]], [STONE, '#d9d9d3', STONE]);

  // two flights up to the hall of honour over the passages
  const along = (m: number, side: number): Pt2 => {
    const [a, b] = side ? [court[2], court[3]] : [court[1], court[0]];
    const t = (m - GATE) / Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  };
  const tread = (m0: number, m1: number, y: number) => all.volume([along(m0, 0), along(m1, 0), along(m1, 1), along(m0, 1)], 0.2, y, '#cdc6b8', '#a9a294');
  for (const [m0, y0, m1, y1] of FLIGHTS) {
    const n = Math.round((y1 - y0) / 0.17);
    for (let i = 0; i < n; i++) tread(m0 + ((m1 - m0) * i) / n, m0 + ((m1 - m0) * (i + 1)) / n, y0 + ((y1 - y0) * (i + 1)) / n);
  }
  tread(FLIGHTS[0][2], FLIGHTS[1][0], FLIGHTS[1][1]);
  tread(FLIGHTS[1][2], FLIGHTS[2][0], FLIGHTS[1][3]);

  return all;
}

export function buildBurgtor(): Part {
  const all = new Part();
  const side = wing();
  all.add(side, 0, 0, 0);
  all.add(mirror(side), 0, 0, 0);
  const depth = 18;
  all.on(S2, S, ringFront);
  all.on(IN, across(IN), (p, len) => hall(p, len, hallDepth));

  const ring: Pt2[] = [S, NE, N, IN, ...[IN, N, NE, S].map(across)];
  all.run(ring, [[0, CORNICE], [0.14, CORNICE + 0.04], [0.2, CORNICE + 0.12], [0.82, CORNICE + 0.14], [0.86, CORNICE + 0.42], [0.98, CORNICE + 0.52], [1.02, CORNICE + 0.66], [0, CORNICE + 0.74]], TRIM, true);
  all.run(ring, [[0, CORNICE + 0.7], [0, TOP - 0.1], [0.06, TOP - 0.1], [0.06, TOP], [-0.5, TOP], [-0.5, TOP - 0.35]], [STONE, TRIM, TRIM, '#d9d9d3', STONE], true);

  // attic round the open hall of honour; its long walls run on over the wings
  all.on(S2, S, (p, len) => {
    const c = len / 2;
    const ground = (x0: number, x1: number, z0: number, z1: number): Pt2[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
    p.volume(ground(c - 14.2, c + 14.2, -depth, 0), TOP - 0.4, ATTIC - 0.2, ROOF, STONE, [ground(c - 9.5, c + 9.5, -12.8, -4.7)]);
    p.box(STONE, c - 19.8, c + 19.8, TOP - 0.4, ATTIC - 0.2, -1.1, 0, true);
    p.box(STONE, c - 16.7, c + 16.7, TOP - 0.4, ATTIC - 0.2, -depth, -depth + 1.1, true);
    for (const [half, z0, z1] of [[19.8, -1.1, 0], [16.7, -depth, -depth + 1.1]] as V3[]) {
      p.box(TRIM, c - half - 0.12, c + half + 0.12, TOP - 0.05, TOP + 0.2, z0 - 0.12, z1 + 0.12, true);
      p.box(TRIM, c - half - 0.12, c + half + 0.12, ATTIC - 0.6, ATTIC - 0.45, z0 - 0.12, z1 + 0.12, true);
      p.box(TRIM, c - half - 0.3, c + half + 0.3, ATTIC - 0.45, ATTIC - 0.2, z0 - 0.3, z1 + 0.3, true);
      p.box(ROOF, c - half - 0.1, c + half + 0.1, ATTIC - 0.2, ATTIC, z0 - 0.1, z1 + 0.1, true);
    }
    p.box(TRIM, c - 9.6, c + 9.6, 9.75, HONOUR, -12.9, -4.6, true);
    // walls of the hall of honour
    for (const [a, b] of [[[-9.5, -4.7], [9.5, -4.7]], [[9.5, -4.7], [9.5, -12.8]], [[9.5, -12.8], [-9.5, -12.8]], [[-9.5, -12.8], [-9.5, -4.7]]] as Array<[Pt2, Pt2]>)
      p.on([c + b[0], b[1]], [c + a[0], a[1]], (q, l) => {
        q.flat(STONE, 0, l, HONOUR, ATTIC - 0.2, 0.01);
        if (l < 10) q.flat('#5a5348', l / 2 - 1.7, l / 2 + 1.7, HONOUR, HONOUR + 3.2, 0.03);
        for (let y = HONOUR + 0.61; y < ATTIC - 0.4; y += 0.61) q.flat(JOINT, 0, l, y, y + 0.03, 0.02);
      });
    letter(p, GOLD, 'FRANCISCVS. I. IMPERATOR. AVSTRIAE. MDCCCXXIV.', c, TOP + 0.75, 0.62, 0.03);
    for (const x of [c - 18.9, c + 18.9]) p.limb('#c9ccca', [x, ATTIC, -0.5], [x, ATTIC + 7.6, -0.5], 0.07, 0.04, 6);
    p.limb('#c9ccca', [c, ATTIC, -0.5], [c, ATTIC + 8.4, -0.5], 0.08, 0.05, 6);
  });
  all.on(IN, across(IN), (p, len) => letter(p, GOLD, 'IVSTITIA. REGNORVM. FVNDAMENTVM.', len / 2, TOP + 0.75, 0.62, 0.03));
  return all;
}
