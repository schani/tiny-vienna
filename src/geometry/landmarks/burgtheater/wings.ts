import type { Pt2 } from '../../../types';
import { Part, type V3, type Win } from '../../heroes/iconicKit';
import { frame, scrollwork } from '../../heroes/palaceKit';
import { gable, storey } from './front';
import { archivolt, B, belt, column, COPPER, drums, garlands, gate, GLASS, GOLD, imposts, IRON, leaves, LEAD, mirror, nicheBlock, nude, oak, pedestal, R, rustic, S, seam, segment, shellCrest, smallOrder, spandrels, TABLET } from './kit';

/** The staircase wings: x is the distance from the axis, the long fronts are alike, the end is the carriage entrance. */
const PAIRS = [40.8, 45.8, 50.8, 55.7, 60.7];
const LIGHTS = [43.3, 48.3, 53.25, 58.2];
const NEAR = 36.25;
const FAR = 65.2;
/** wall planes of the two long fronts and of the end */
const [ZF, ZB, END] = [11.55, -3.2, 68.2];
const STEP = 0.68;
const MID = 4.18;

const plinth = (p: Part, x0: number, x1: number, z: number, wins: Win[] = [], wrap: [boolean, boolean] = [false, false]) => {
  p.courses(S, x0 - (wrap[0] ? 0.1 : 0), x1 + (wrap[1] ? 0.1 : 0), 0.2, 0.86, z, 0.12, 0.66, wins, 0, 0);
  rustic(p, R, x0, x1, 0.86, 1.86, z, { d: 0.09, rough: 0.05, wins, wrap });
  p.courses(S, x0 - (wrap[0] ? 0.13 : 0), x1 + (wrap[1] ? 0.13 : 0), 1.86, 2.06, z, 0.14, 0.2, wins, 0, 0);
};

/** long front with four windows between coupled columns and a gabled pavilion at either end; `open` makes the outer arch a gateway */
function long(): Part {
  const p = new Part();
  const [x0, x1] = [39.15, 62.25];
  // ground floor
  const low = LIGHTS.map((x): Win => ({ x, w: 1.27, lo: 2.35, hi: 4.5 }));
  const cellar = LIGHTS.map((x): Win => ({ x, w: 1.0, lo: 0.95, hi: 1.55 }));
  p.wall(S, x0, x1, 0.2, 8.76, [...low], 0, 0.42);
  plinth(p, x0, x1, 0, cellar);
  LIGHTS.forEach((x, i) => {
    p.pane(low[i], -0.4, '#3a2a22', 2, 4, 0.07, GLASS);
    p.flat('#1b1c1c', x - 0.5, x + 0.5, 0.95, 1.55, 0.012);
    for (let k = 0; k < 7; k++) p.box(IRON, x - 0.42 + k * 0.14 - 0.012, x - 0.42 + k * 0.14 + 0.012, 0.95, 1.55, 0.02, 0.05);
    // basket grille before the window
    scrollwork(p, IRON, x - 0.62, x + 0.62, 2.36, 4.48, -0.12, 0.42);
    p.surround(S, low[i], 0, 0.2, 0.12, 0);
    p.box(S, x - 0.92, x + 0.92, 2.06, 2.35, 0, 0.3);
    p.hood(S, x, 0.92, 4.74, 0, 1, 0.36, 0.52);
    for (const s of [-1, 1]) p.box(S, x + s * 0.8 - 0.08, x + s * 0.8 + 0.08, 4.35, 4.76, 0, 0.24);
    const blind: Win = { x, w: 2.44, lo: 2.06, hi: 6.5, arch: true };
    archivolt(p, S, blind, 0, 0.3, 'mask', 0.12);
    imposts(p, S, blind, 0, 0.24, 0.1);
  });
  const blinds = LIGHTS.map((x): Win => ({ x, w: 3.02, lo: 2.06, hi: 6.8, arch: true }));
  rustic(p, R, x0, x1, 2.06, 7.4, 0, { d: 0.05, rough: 0.012, wins: blinds, len: 1.0, h: 0.6 });
  for (const x of PAIRS) {
    p.box(S, x - 1.0, x + 1.0, 2.06, 7.4, 0, 0.16);
    rustic(p, R, x - 1.05, x + 1.05, 2.06, 7.0, 0.14, { d: 0.12, rough: 0.03, len: 1.05, wrap: [true, true], h: 0.6 });
    p.box(S, x - 1.12, x + 1.12, 7.02, 7.4, 0, 0.32);
  }
  p.box(B, x0, x1, 7.4, 8.77, 0, 0.3);
  belt(p, [[x0, 0.3], [x1, 0.3]]);
  // first floor
  const high = LIGHTS.map((x): Win => ({ x, w: 2.15, lo: 9.1, hi: 14.6, arch: true }));
  p.wall(S, x0, x1, 8.76, 15.95, high, 0, 0.4);
  LIGHTS.forEach((x, i) => {
    oak(p, high[i], -0.32);
    archivolt(p, S, high[i], 0, 0.3);
    imposts(p, S, high[i], 0, 0.27);
    p.balustrade(S, x - 1.36, x + 1.36, 8.78, 0.95, 0.24, 0.25, 0.26);
    garlands(p, S, x - 1.42, x + 1.42, 15.62, 0, 2, 0.34, 0.12);
  });
  for (const x of PAIRS) {
    p.box(S, x - 1.12, x + 1.12, 8.78, 15.9, 0, 0.06);
    for (const s of [-0.62, 0.62]) {
      pedestal(p, S, x + s, 0.86, 8.78, 10.1, 0, 0.55);
      column(p, S, x + s, 0.16, 10.1, 15.9, 0.31, true);
    }
  }
  p.box(S, x0, x1, 15.9, 17.1, 0, 0.44);
  smallOrder(p, [[x0, 0.44], [x1, 0.44]], 15.9, 17.3, 0.46);
  // parapet with the shells
  p.box(S, x0, x1, 17.28, 17.5, -0.1, 0.48, true);
  PAIRS.forEach((x, i) => {
    p.box(S, x - 0.78, x + 0.78, 17.5, 18.5, -0.12, 0.5, true);
    p.box(S, x - 0.84, x + 0.84, 18.42, 18.58, -0.18, 0.56, true);
    frame(p, S, x - 0.6, x + 0.6, 17.62, 18.36, 0.5, 0.07, 0.03);
    p.arc(S, x, 17.99, 0.24, 0.29, 0.5, 0.55, 0, Math.PI * 2, 14);
    p.text(S, 'FJ I', x, 17.86, 0.26, 0.5, 0.035, 6);
    shellCrest(p, x, 18.58, 0.2);
    if (i) p.balustrade(S, PAIRS[i - 1] + 0.78, x - 0.78, 17.5, 0.94, 0.2, 0.36, 0.3);
  });
  p.box(S, x0, PAIRS[0] - 0.78, 17.5, 18.44, -0.05, 0.45, true);
  p.box(S, PAIRS[4] + 0.78, x1, 17.5, 18.44, -0.05, 0.45, true);
  for (const c of [NEAR, FAR]) pavilion(p, c);
  return p;
}

function pavilion(o: Part, c: number) {
  const p = new Part();
  const far = c === FAR;
  const h = 3.0;
  const arch: Win = { x: 0, w: far ? 3.0 : 2.5, lo: 0.25, hi: 6.6, arch: true };
  p.wall(S, -h, h, 0.2, 7.4, [arch], 0, 0.55);
  const jamb: Win = { ...arch, w: arch.w + 0.7, hi: arch.hi + 0.35 };
  rustic(p, R, -h, h, 2.06, 7.4, 0, { d: 0.08, rough: 0.05, wins: [jamb], wrap: [true, true], len: 1 });
  plinth(p, -h, h, 0, [jamb], [true, true]);
  archivolt(p, S, arch, 0, 0.34, 'mask', 0.15);
  imposts(p, S, arch, 0, 0.32, 0.14);
  if (!far) leaves(p, { ...arch, lo: 0.4 }, -0.42, 4.7);
  for (const s of [-1, 1]) {
    pedestal(p, S, s * 2.18, 0.9, 0.2, 2.06, 0, 0.62);
    drums(p, R, s * 2.18, 0.2, 2.06, 7.4, 0.36);
  }
  p.box(B, -h, h, 7.4, 8.77, 0, 0.3);
  p.box(B, -2.66, 2.66, 7.4, 8.77, 0, 0.6);
  belt(p, [[-h - 0.05, -STEP], [-h - 0.05, 0.3], [-2.66, 0.3], [-2.66, 0.6], [2.66, 0.6], [2.66, 0.3], [h + 0.05, 0.3], [h + 0.05, -STEP]]);
  storey(p, 0, 2.14, 0.58);
  for (const s of [-1, 1]) {
    p.flat(S, s < 0 ? -h : 2.4, s < 0 ? -2.4 : h, 8.76, 15.95, 0);
    rustic(p, R, s < 0 ? -h : 2.5, s < 0 ? -2.5 : h, 8.78, 15.9, 0, { d: 0.07, rough: 0.03, wrap: [s < 0, s > 0] });
    p.on(s < 0 ? [-h, -STEP] : [h, 0], s < 0 ? [-h, 0] : [h, -STEP], (q, l) => { q.flat(S, 0, l, 0.2, 18, 0); rustic(q, R, 0, l, 2.06, 7.4, 0, { d: 0.08, rough: 0.05 }); rustic(q, R, 0, l, 8.78, 15.9, 0, { d: 0.07, rough: 0.03 }); });
  }
  garlands(p, S, -1.7, 1.7, 15.6, 0.1, 2, 0.3, 0.1);
  p.box(S, -h, h, 15.9, 17.2, -STEP, 0.3);
  p.box(S, -2.62, 2.62, 15.9, 17.2, 0, 0.58);
  smallOrder(p, [[-h, -STEP], [-h, 0.3], [-2.62, 0.3], [-2.62, 0.58], [2.62, 0.58], [2.62, 0.3], [h, 0.3], [h, -STEP]], 15.9, 17.3, 0.46);
  gable(p, 0, 2.6, 17.3, 0.58, 1.15);
  p.box(S, -h, h, 17.28, 18.42, -0.4, 0.2, true);
  p.box(S, -h - 0.06, h + 0.06, 18.36, 18.52, -0.46, 0.26, true);
  // foot of the group on the gable
  p.box(S, -0.75, 0.75, 18.42, 18.86, -0.35, 0.8, true);
  o.add(p, c, 0, STEP);
}

/** carriage entrance: three arches between four columns, window and niches above, x from -8.4 to 8.4 */
function end(): Part {
  const p = new Part();
  const e = 8.06;
  const [w1, w2, wall] = [2.1, 5.0, 0.35];
  const mid: Win = { x: 0, w: 2.9, lo: 0.25, hi: 6.6, arch: true };
  const small = [-3.55, 3.55].map((x): Win => ({ x, w: 1.35, lo: 0.3, hi: 4.3, arch: true }));
  p.wall(S, -5.95, 5.95, 0.2, 7.4, [mid, ...small], wall, 0.75);
  const jambs = [{ ...mid, w: 3.6, hi: 6.95 }, ...small.map((w) => ({ ...w, w: 1.85, hi: 4.55 }))];
  rustic(p, R, -5.95, 5.95, 2.06, 7.4, wall, { d: 0.06, rough: 0.04, wins: [...jambs, ...[-3.55, 3.55].map((x): Win => ({ x, w: 1.7, lo: 5.02, hi: 6.72 }))] });
  archivolt(p, S, mid, wall, 0.34, 'mask', 0.15);
  imposts(p, S, mid, wall, 0.32, 0.14);
  gate(p, -1.42, 1.42, 0.3, 3.5, wall - 0.4);
  for (const w of small) {
    archivolt(p, S, w, wall, 0.25, 'plain', 0.12);
    imposts(p, S, w, wall, 0.24, 0.1);
    gate(p, w.x - 0.66, w.x + 0.66, 0.3, 2.9, wall - 0.4);
    // children in round frames
    p.arc(R, w.x, 5.87, 0, 0.62, wall, wall + 0.03, 0, Math.PI * 2, 24);
    p.arc(S, w.x, 5.87, 0.62, 0.72, wall, wall + 0.14, 0, Math.PI * 2, 24);
    p.arc(S, w.x, 5.87, 0.72, 0.83, wall, wall + 0.09, 0, Math.PI * 2, 24);
    for (const s of [-1, 1]) { const q = new Part(); nude(q, S, 0, 0, 0, 0.98, { lean: 0.05, arms: [[0.18, 0.3], [0.3, 0.42]], legs: [[-0.08, -0.16], [0.12, 0.02]], child: true, wings: true }); p.add(s > 0 ? q : mirror(q), w.x + s * 0.2, 5.36, wall + 0.03); }
  }
  // rusticated outer bays with showcases
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-e, -5.9] : [5.9, e];
    p.flat(S, a, b, 0.2, 18, 0);
    const wrap: [boolean, boolean] = [s < 0, s > 0];
    plinth(p, a, b, 0, [], wrap);
    rustic(p, R, a, b, 2.06, 7.4, 0, { d: 0.09, rough: 0.06, wrap });
    rustic(p, R, a, b, 8.78, 15.9, 0, { d: 0.08, rough: 0.035, wrap });
    const c = (a + b) / 2;
    for (const u of [-0.5, 0.5]) { p.box('#1f2223', c + u - 0.45, c + u + 0.45, 1.2, 2.7, 0.1, 0.24); p.flat('#d9d7cf', c + u - 0.36, c + u + 0.36, 1.3, 2.6, 0.245); p.flat('#5b6a78', c + u - 0.25, c + u + 0.25, 1.75, 2.45, 0.25); }
  }
  for (const x of [-w2, -w1, w1, w2]) {
    pedestal(p, S, x, 1.18, 0.2, 2.06, 0, 2.02);
    drums(p, R, x, 1.42, 2.06, 7.4, 0.45);
  }
  // belt with the columns' blocks
  const ressaut = (f: number, k: number): Pt2[] => [[-e, 0.3], [-5.72, 0.3], ...[-w2, -w1, w1, w2].flatMap((x): Pt2[] => [[x - k, f - 0.2], [x - k, f], [x + k, f], [x + k, f - 0.2]]), [5.72, 0.3], [e, 0.3]];
  const line = ressaut(1.95, 0.6);
  line.splice(2, 1, [-5.72, 1.75], [-w2 - 0.6, 1.75]);
  line.splice(line.length - 3, 1, [w2 + 0.6, 1.75], [5.72, 1.75]);
  const full: Pt2[] = [[-e - 0.05, -0.4], [-e - 0.05, 0.3], ...line.slice(1, -1), [e + 0.05, 0.3], [e + 0.05, -0.4]];
  p.box(B, -e, e, 7.4, 8.77, 0, 0.3);
  p.box(B, -5.72, 5.72, 7.4, 8.77, 0, 1.75);
  for (const x of [-w2, -w1, w1, w2]) p.box(B, x - 0.6, x + 0.6, 7.4, 8.77, 1, 1.95);
  belt(p, full);
  // first floor
  const win: Win = { x: 0, w: 2.3, lo: 8.85, hi: 14.55, arch: true };
  p.wall(S, -5.95, 5.95, 8.76, 15.95, [win], wall, 0.45);
  for (const x of [-3.55, 3.55]) {
    const n: Win = { x, w: 1.15, lo: 10.2, hi: 13.2, arch: true };
    nicheBlock(p, n, 0.98, 9.9, 13.65, wall, wall + 0.42);
    p.box(TABLET, x - 0.62, x + 0.62, 14.0, 14.36, wall, wall + 0.09);
    frame(p, S, x - 0.7, x + 0.7, 13.92, 14.44, wall, 0.08, 0.12);
    garlands(p, S, x - 0.86, x + 0.86, 15.0, wall, 2, 0.24, 0.08);
    garlands(p, S, x - 0.9, x + 0.9, 15.66, wall, 1, 0.26, 0.13);
  }
  oak(p, win, wall - 0.38, 5);
  archivolt(p, S, win, wall, 0.34, 'mask');
  imposts(p, S, win, wall, 0.3);
  spandrels(p, S, win, wall, 1.3);
  for (const x of [-w2, -w1, w1, w2]) {
    pedestal(p, S, x, 1.05, 8.78, 10.1, wall, 1.94);
    column(p, S, x, 1.42, 10.1, 15.9, 0.38);
    p.box(S, x - 0.36, x + 0.36, 10.1, 15.9, wall, wall + 0.16);
  }
  p.balustrade(S, -1.55, 1.55, 8.78, 0.98, 1.6, 0.27, 0.3);
  for (const s of [-1, 1]) p.box(S, s * 3.55 - 0.92, s * 3.55 + 0.92, 8.78, 9.95, wall, 0.95);
  p.box(S, -e, e, 15.9, 17.2, 0, 0.3);
  p.box(S, -5.72, 5.72, 15.9, 17.2, 0, 1.75);
  for (const x of [-w2, w2]) p.box(S, x - 0.55, x + 0.55, 15.9, 17.2, 1, 1.95);
  p.box(S, -w1 - 0.55, w1 + 0.55, 15.9, 17.2, 1, 1.95);
  smallOrder(p, [[-e, -0.4], [-e, 0.3], [-5.72, 0.3], [-5.72, 1.75], [-5.55, 1.75], [-5.55, 1.95], [-4.45, 1.95], [-4.45, 1.75], [-w1 - 0.55, 1.75], [-w1 - 0.55, 1.95], [w1 + 0.55, 1.95], [w1 + 0.55, 1.75], [4.45, 1.75], [4.45, 1.95], [5.55, 1.95], [5.55, 1.75], [5.72, 1.75], [5.72, 0.3], [e, 0.3], [e, -0.4]], 15.9, 17.3, 0.46);
  for (const x of [-w2, -w1, w1, w2]) p.on([x - 0.3, 1.99], [x + 0.3, 1.99], (q) => { q.arc(S, 0.3, 16.6, 0.1, 0.2, 0, 0.08, 0, Math.PI * 2, 12); q.ball(S, [0.3, 16.6, 0.03], 0.08, 8); });
  segment(p, 0, 2.75, 17.3, 1.95, 1.2);
  p.box(S, -1.7, 1.7, 18.3, 18.8, 0.7, 2.1, true);
  // parapet: balusters beside the gable, blocks under the figures, plain pieces to the corners
  p.box(S, -5.72, 5.72, 17.28, 17.5, 0.9, 1.75, true);
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-4.35, -2.3] : [2.3, 4.35];
    p.balustrade(S, a, b, 17.5, 1.0, 1.4, 0.3, 0.32);
    p.box(S, s * w2 - 0.66, s * w2 + 0.66, 17.28, 18.7, 0.5, 1.85, true);
    p.box(S, s * w2 - 0.74, s * w2 + 0.74, 18.55, 18.75, 0.42, 1.93, true);
    const [c, d] = s < 0 ? [-e, -5.6] : [5.6, e];
    p.box(S, c, d, 17.28, 18.42, -0.5, 0.3, true);
    p.box(S, c - 0.05, d + 0.05, 18.36, 18.52, -0.56, 0.36, true);
  }
  return p;
}
/** hall behind the three gates, seen through its arches */
function hall(p: Part) {
  const [x0, x1, z0, z1, top] = [62.7, 67.75, ZB - STEP + 0.55, ZF + STEP - 0.55, 7.0];
  const m = '#d8cfbe';
  p.volume([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], 0, 0.24, '#8d877c', null);
  const side: Win = { x: 0, w: 3.0, lo: 0.25, hi: 6.6, arch: true };
  // walls seen from inside, left to right: towards the stairs, the Ring, the end, the rear
  p.on([x0, z1], [x0, z0], (q, l) => {
    const door: Win = { x: l / 2, w: 2.3, lo: 0.3, hi: 5.6, arch: true };
    q.wall(m, 0, l, 0.2, top, [door], 0, 0.4);
    leaves(q, door, -0.35, 4.0);
    archivolt(q, S, door, 0, 0.3);
    imposts(q, S, door, 0, 0.28);
    for (const u of [2.6, l - 2.6]) {
      q.pilaster(S, u, .6, .3, top-.16, 0, .12);
      q.ball('glow#f3ecdc', [u,3.4,.35], .17, 12);
      q.limb(IRON, [u,3.08,.1], [u,3.25,.35], .03, .03, 6);
      q.lathe(IRON, [[.033,3.20],[.10,3.24],[.10,3.26]],u,.35,10);
    }
  });
  const lining = (q: Part, l: number, gates: Win[]) => {
    q.wall(m,0,l,.2,top,gates,0,0);
    for (const gate of gates) {
      archivolt(q,S,gate,0,.21,'',.095);
      imposts(q,S,gate,0,.21,.085);
    }
  };
  p.on([x1,z0],[x1,z1],(q,l) => lining(q,l,[
    {...side, x:l/2, w:2.9},
    ...[-3.55,3.55].map((u): Win => ({x:l/2+u,w:1.35,lo:.3,hi:4.3,arch:true})),
  ]));
  p.on([x1,z1],[x0,z1],(q,l) => lining(q,l,[{...side,x:x1-FAR}]));
  p.on([x0,z0],[x1,z0],(q,l) => lining(q,l,[{...side,x:FAR-x0}]));
  p.run([[x0,z0],[x1,z0],[x1,z1],[x0,z1]],
    [[-.01,6.82],[.078,6.82],[.08,6.87],[.15,6.924],[.19,6.924],[.2,7.01]], S,true);
  p.quad(m, [x0, top, z0], [x1, top, z0], [x1, top, z1], [x0, top, z1], 0.85);
  // C. von Hasenauer, Hofburgtheater, Unterfahrten für den a. h. Hof,
  // sheet 412, lower left. Adapt the three centres and the two narrow
  // cross panels to the as-built spacing of these gates.
  // https://sammlungenonline.albertina.at/objects/122978/wien-i-burgtheater-unterfahrt-fur-den-allerhochsten-hof-g
  const centre = (x0+x1)/2, mid = (z0+z1)/2;
  const lime = '#e5dcc9', shade = '#b8ac9c';
  const rim = (x: number, z: number, w: number, h: number, depth = .12) => {
    const corners: Pt2[] = [[x-w,z-h],[x-w,z+h],[x+w,z+h],[x+w,z-h]];
    p.run(corners, [[0,top+.01],[.025,top-depth*.52],[.06,top-depth*.56],
      [.082,top-depth],[.119,top-depth],[.145,top-depth*.53],[.16,top+.01]],
      [shade,lime,m,lime,m,shade],true);
  };
  const flower = (x: number, z: number, r: number) => {
    p.lathe(lime, [[0,6.81],[.17*r,6.84],[.23*r,6.899],[.78*r,6.93],[.86*r,6.9],
      [.93*r,6.9],[r,6.96],[r,7.01]],x,z,20);
    p.detail(.12, () => {
      for (let k=0;k<12;k++) {
        const a = k*Math.PI/6;
        const pt = (u: number, v: number, y: number): V3 =>
          [x+r*(Math.cos(a)*u-Math.sin(a)*v),y,z+r*(Math.sin(a)*u+Math.cos(a)*v)];
        const root = pt(.16,0,6.88), fold = pt(.53,0,6.836), tip = pt(.8,0,6.913);
        const left = pt(.56,-.133,6.924), right = pt(.56,.133,6.924);
        p.quad(lime,root,left,tip,fold);
        p.quad(lime,root,fold,tip,right);
      }
    });
  };
  rim(centre,mid,2.29,(z1-z0)/2-.24,.18);
  for (const s of [-1,1]) {
    const z = mid+s*4.44;
    rim(centre,z,1.35,1.04);
    rim(centre,z,1.12,.82,.065);
    flower(centre,z,.45);
    rim(centre,mid+s*2.53,1.49,.31,.09);
    for (const e of [-1,1]) {
      rim(centre+e*1.87,z,.235,.52,.065);
      rim(centre+e*1.97,mid+s*2.53,.15,.23,.055);
      rim(centre+e*1.91,mid+s*6.39,.23,.45,.065);
    }
    rim(centre,mid+s*6.39,1.43,.48,.08);
    rim(centre+s*1.93,mid,.18,.93,.075);
  }
  rim(centre,mid,1.47,1.84,.14);
  rim(centre,mid,1.23,1.59,.08);
  flower(centre,mid,.64);
  for (const u of [-1,1]) for (const v of [-1,1]) flower(centre+u*.84,mid+v*1.08,.18);
}

/** right wing without lettering */
export function wing(): Part {
  const p = new Part();
  const f = long();
  p.add(f, 0, 0, ZF);
  p.add(mirror(f), 0, 0, ZB, Math.PI);
  p.add(end(), END, 0, MID, Math.PI / 2);
  hall(p);
  // copper roofs behind the parapets
  const [a, b, c, d] = [32.3, 62.2, ZB + 0.15, ZF - 0.15];
  const ridge = (c + d) / 2;
  const slope = (x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, h0: number, h1: number) => {
    const list: V3[][] = [
      [[x0, z1, y0], [x1, z1, y0], [x1 - h1, ridge, y1], [x0 + h0, ridge, y1]],
      [[x1, z0, y0], [x0, z0, y0], [x0 + h0, ridge, y1], [x1 - h1, ridge, y1]],
      ...(h1 ? [[[x1, z1, y0], [x1, z0, y0], [x1 - h1, ridge, y1]] as V3[]] : []),
      ...(h0 ? [[[x0, z0, y0], [x0, z1, y0], [x0 + h0, ridge, y1]] as V3[]] : []),
    ];
    p.faces(list, () => COPPER, y0 - 0.3, COPPER);
  };
  slope(a, b, c, d, 17.55, 19.9, 0, 0);
  slope(61.9, END - 0.3, ZB - STEP + 0.3, ZF + STEP - 0.3, 17.6, 20.65, 2.6, 2.6);
  slope(33.0, 39.4, ZB - STEP + 0.3, ZF + STEP - 0.3, 17.6, 20.2, 2.4, 2.4);
  p.detail(0.16, () => {
    for (let x = 39.8; x < 61.9; x += 0.62) { seam(p, [x, 17.57, d], [x, 19.92, ridge]); seam(p, [x, 17.57, c], [x, 19.92, ridge]); }
    for (const [l, r, y1, h] of [[61.9, END - 0.3, 20.65, 2.6], [33.0, 39.4, 20.2, 2.4]]) for (let x = l + 0.5; x < r; x += 0.62) for (const e of [ZF + STEP - 0.3, ZB - STEP + 0.3]) { const t = Math.min(1, (x - l) / h, (r - x) / h); seam(p, [x, 17.62, e], [x, 17.6 + (y1 - 17.6) * t + 0.02, e + (ridge - e) * t]); }
    p.box(COPPER, a + 6, b, 19.86, 19.98, ridge - 0.12, ridge + 0.12, true);
    // skylights and vents along the ridge
    for (const x of [46, 52, 58]) for (const s of [-1, 1]) {
      const q = new Part();
      q.box(LEAD, -0.6, 0.6, 0, 0.14, -0.45, 0.45, true);
      q.quad('sky#5d7078', [-0.5, 0.15, 0.36], [0.5, 0.15, 0.36], [0.5, 0.15, -0.36], [-0.5, 0.15, -0.36]);
      p.add(q, x, 18.75, ridge + s * 3.4);
    }
    for (const x of [44, 55]) p.lathe(COPPER, [[0.14, 19.5], [0.14, 20.3], [0.26, 20.32], [0, 20.5]], x, ridge + 0.6, 10);
  });
  return p;
}

/** lettering of one wing, drawn unmirrored; s = 1 for the southern one */
export function lettering(p: Part, s: 1 | -1) {
  const board = new Part();
  board.box(TABLET, -1.75, 1.75, 7.98, 8.34, 0, 0.04);
  board.text(GOLD, s > 0 ? 'ANFAHRT RECHTS' : 'ANFAHRT LINKS', 0, 8.06, 0.21, 0.04, 0.02, 7, true);
  p.add(board, s * FAR, 0, ZF + STEP + 0.62);
  const words = s > 0 ? ['HEROISMUS.', 'EGOISMUS.'] : ['LIEBE', 'HASS'];
  const q = new Part();
  words.forEach((t, i) => q.text(GOLD, t, i ? 3.55 : -3.55, 14.1, 0.16, 0.44, 0.015, 6.8, true));
  p.add(q, s * END, 0, MID, (s * Math.PI) / 2);
}
