import type { Pt2 } from '../../../types';
import { pilaster } from '../../heroes/eastKit';
import { Part, type Win } from '../../heroes/iconicKit';
import { frame } from '../../heroes/palaceKit';
import { gable } from './front';
import { archivolt, B, belt, column, drums, garlands, GLASS, imposts, leaves, mainOrder, nicheBlock, oak, parapet, pedestal, R, rosette, round, rustic, S, segment, smallOrder, spandrels, WOOD } from './kit';
import { mask } from '../../heroes/ringOrnament';

/** Stage part: the long sides behind the wings, the front on Löwelstraße and the corner porches (right half). */
const X = 25.9;
const Z0 = -12.17;
const GREY = '#4a4d4c';

const foot = (p: Part, x0: number, x1: number, wrap: [boolean, boolean] = [false, false], wins: Win[] = []) => {
  p.courses(S, x0 - (wrap[0] ? 0.1 : 0), x1 + (wrap[1] ? 0.1 : 0), 0.2, 0.7, 0, 0.12, 0.5, wins, 0, 0);
  rustic(p, R, x0, x1, 0.7, 1.35, 0, { d: 0.1, rough: 0.05, wrap, wins, h: 0.6 });
};
/** two rows of plain windows in the pecked ground floor, x their middles */
function ground(p: Part, x0: number, x1: number, xs: number[], wrap: [boolean, boolean] = [false, false], doors: number[] = []) {
  const wins = xs.flatMap((x): Win[] => doors.includes(x) ? [{ x, w: 1.7, lo: 0.3, hi: 3.7 }, { x, w: 1.2, lo: 5.35, hi: 7.0 }] : [{ x, w: 1.2, lo: 1.55, hi: 3.75 }, { x, w: 1.2, lo: 5.35, hi: 7.0 }]);
  for (const [a, b, list] of [[0.2, 4.6, wins.filter((w) => w.hi < 4)], [4.6, 8.76, wins.filter((w) => w.lo > 4)]] as Array<[number, number, Win[]]>) p.wall(S, x0, x1, a, b, list, 0, 0.32);
  const free = wins.map((w): Win => ({ ...w, w: w.w + 0.42, lo: w.lo - 0.2, hi: w.hi + 0.2 }));
  foot(p, x0, x1, wrap, wins.filter((w) => w.lo < 1));
  rustic(p, R, x0, x1, 1.35, 7.4, 0, { d: 0.07, rough: 0.035, wins: free, wrap, len: 1.15, h: 0.6 });
  for (const w of wins) {
    if (w.lo < 1) leaves(p, w, -0.28, 3.1);
    else p.pane(w, -0.3, GREY, 2, 0, 0.07, GLASS);
    p.surround(S, w, 0, 0.2, 0.1, w.lo < 1 ? 0 : 0.14);
    if (w.hi < 4) { p.prism(S, [[w.x - 0.16, w.hi + 0.06], [w.x + 0.16, w.hi + 0.06], [w.x + 0.24, w.hi + 0.75], [w.x - 0.24, w.hi + 0.75]], 0, 0.2); mask(p, S, w.x, w.hi + 0.46, 0.18, 0.5, true); }
  }
  p.box(B, x0, x1, 7.4, 8.77, 0, 0.1);
}

/** lunette over a small gabled window; `order` sets columns or flat pilasters beside it */
function tier(p: Part, x: number, order: 'columns' | 'pilasters', kind: 1 | 2) {
  const col = order === 'columns';
  const c = col ? 1.95 : 1.62;
  const win: Win = { x, w: 1.25, lo: 10.15, hi: 12.4 };
  const lun: Win = { x, w: 2.5, lo: 13.75, hi: 15.05, arch: true };
  p.wall(S, x - c, x + c, 8.76, 13.6, [win], 0.06, 0.34);
  p.wall(S, x - c, x + c, 13.6, 15.95, [lun], 0.06, 0.34);
  p.pane(win, -0.24, GREY, 2, 0, 0.07, GLASS);
  p.surround(S, win, 0.06, 0.17, 0.1, 0.14);
  p.hood(S, x, 0.86, 12.72, 0.06, 1, 0.32, 0.34);
  p.box(S, x - 1.4, x + 1.4, 13.5, 13.75, 0.06, 0.24);
  p.pane({ ...lun, lo: 13.75 }, -0.2, GREY, 1, 1, 0.08, GLASS);
  for (const s of [-1, 1]) p.box(S, x + s * 0.48 - 0.12, x + s * 0.48 + 0.12, 13.75, 14.95, -0.2, 0.02);
  archivolt(p, S, lun, 0.06, 0.28);
  for (const s of [-1, 1]) rosette(p, S, x + s * (c - 0.42), 15.45, 0.08, 0.2, 0.08);
  for (const s of [-1, 1]) {
    if (col) { pedestal(p, S, x + s * c, 0.86, 8.78, 10.05, 0, 0.6); column(p, S, x + s * c, 0.2, 10.05, 15.9, 0.32); }
    else { p.box(S, x + s * c - 0.42, x + s * c + 0.42, 8.78, 10.0, 0, 0.3); pilaster(p, S, x + s * c, 0.62, 10.0, 15.9, 0.02, 0.2, 'corinthian'); }
  }
  const out = col ? 0.6 : 0.32;
  p.box(S, x - c - 0.45, x + c + 0.45, 15.9, 17.2, 0, out);
  smallOrder(p, round(x - c - 0.45, x + c + 0.45, 0, out), 15.9, 17.25, 0.4);
  if (kind === 1) gable(p, x, c + 0.4, 17.25, out, 0.95);
  else segment(p, x, c + 0.5, 17.25, out, 0.75);
  const low: Win = { x, w: 2.7, lo: 17.7, hi: 19.05 };
  p.pane(low, 0.03, GREY, 3, 1, 0.08, GLASS);
  p.surround(S, low, 0.0, 0.16, 0.1, 0);
}

/** openings the wall behind such a framed bay must leave free */
const holesOf = (x: number): Win[] => [{ x, w: 1.3, lo: 10.1, hi: 12.45 }, { x, w: 2.6, lo: 13.7, hi: 15.1, arch: true }];

/** wall of the upper floors with openings already cut by the caller's list */
const slits = (p: Part, xs: number[], w = 0.62) => {
  for (const x of xs) for (const [lo, hi] of [[10.2, 11.9], [14.0, 15.4], [17.75, 19.0]]) {
    const o: Win = { x, w, lo, hi };
    p.pane(o, -0.24, GREY, 1, 1, 0.05, GLASS);
    p.box(S, x - w / 2 - 0.03, x + w / 2 + 0.03, lo - 0.1, lo, -0.1, 0.12);
  }
};

/** the long side, x running from the wing to the rear corner */
function flank(): Part {
  const p = new Part();
  const [l, k] = [Z0 + 46.5, 24.3];
  const tiers = [2.4, 8.4, 14.4, 20.4];
  const small = [5.4, 11.4, 17.4, 23.3];
  ground(p, 0, k, [...tiers, ...small], [false, false], [8.4]);
  // upper floors between the framed bays
  const framed = tiers.flatMap(holesOf);
  const upper = small.flatMap((x): Win[] => [{ x, w: 1.15, lo: 10.15, hi: 12.4 }, { x, w: 1.15, lo: 13.9, hi: 15.35 }]);
  p.wall(S, 0, k, 8.76, 13.2, [...upper, ...framed].filter((w) => w.lo < 13), 0, 0.3);
  p.wall(S, 0, k, 13.2, 19.25, [...upper, ...framed].filter((w) => w.lo > 13), 0, 0.3);
  for (const w of upper) { p.pane(w, -0.27, GREY, 2, 0, 0.07, GLASS); p.surround(S, w, 0, 0.17, 0.09, 0.14); }
  tiers.forEach((x, i) => tier(p, x, 'pilasters', i % 2 ? 2 : 1));
  for (const x of small) { frame(p, S, x - 1.2, x + 1.2, 17.55, 19.05, 0, 0.09, 0.05); garlands(p, S, x - 0.95, x + 0.95, 18.75, 0, 2, 0.36, 0.1); rosette(p, S, x, 18.0, 0.02, 0.26); }
  // corner pavilion over the porch
  p.on([k, 0.35], [l, 0.35], (q, w) => {
    const c = w / 2;
    q.flat(S, 0, w, 0.2, 8.76, 0);
    q.wall(S, 0, w, 8.76, 13.2, holesOf(c).slice(0, 1), 0, 0.3);
    q.wall(S, 0, w, 13.2, 19.25, holesOf(c).slice(1), 0, 0.3);
    q.quad(S, [0, 0.2, -0.35], [0, 0.2, 0], [0, 19.25, 0], [0, 19.25, -0.35]);
    for (const [a, b, wrap] of [[0, c - 2.45, [true, false]], [c + 2.45, w, [false, true]]] as Array<[number, number, [boolean, boolean]]>) {
      rustic(q, R, a, b, 8.78, 15.9, 0, { d: 0.08, rough: 0.05, wrap });
      rustic(q, R, a, b, 17.28, 19.2, 0, { d: 0.07, rough: 0.03, wrap });
      rustic(q, R, a, b, 0.7, 7.4, 0, { d: 0.09, rough: 0.05, wrap });
    }
    tier(q, c, 'columns', 1);
  });
  return p;
}

/** front on Löwelstraße from the corner to the axis; x = 0 at the corner */
function lowel(p: Part) {
  // outer bay
  const side = (q: Part, w: number, c: number, sl: number[], xs: number[], wrap: [boolean, boolean], doors: number[] = []) => {
    ground(q, 0, w, xs, wrap, doors);
    const holes = sl.flatMap((x): Win[] => [[10.2, 11.9], [14.0, 15.4], [17.75, 19.0]].map(([lo, hi]) => ({ x, w: 0.62, lo, hi })));
    for (const [y0, y1] of [[8.76, 13], [13, 16.5], [16.5, 19.25]]) q.wall(S, 0, w, y0, y1, [...holes, ...holesOf(c)].filter((h) => h.lo > y0 && h.lo < y1), 0, 0.3);
    slits(q, sl);
    for (const [a, b, r] of [[0, c - 2.4, [wrap[0], false]], [c + 2.4, w, [false, wrap[1]]]] as Array<[number, number, [boolean, boolean]]>) {
      rustic(q, R, a, b, 8.78, 15.9, 0, { d: 0.08, rough: 0.05, wins: holes, wrap: r, len: 0.95 });
      rustic(q, R, a, b, 17.28, 19.2, 0, { d: 0.07, rough: 0.03, wins: holes, wrap: r, len: 0.95 });
    }
    tier(q, c, 'columns', 1);
  };
  p.on([X + 0.35, -46.5], [17.7, -46.5], (q, w) => side(q, w, 4.35, [7.75], [2.1, 4.35, 6.6], [true, false]));
  p.on([17.7, -47.5], [8.5, -47.5], (q, w) => side(q, w, 4.6, [0.95, 8.25], [2.3, 4.6, 6.9], [true, true], [4.6]));
  for (const [a, b] of [[[17.7, -46.5], [17.7, -47.5]], [[8.5, -47.5], [8.5, -47.87]], [[5.8, -47.87], [5.8, -48.3]]] as Array<[Pt2, Pt2]>) p.on(a, b, (q, l) => { q.flat(S, 0, l, 0.2, 19.25, 0); if (l > 0.6) for (const [y0, y1] of [[1.35, 7.4], [8.78, 15.9], [17.28, 19.2]]) rustic(q, R, 0, l, y0, y1, 0, { d: 0.07, rough: 0.04 }); });
  p.on([8.5, -47.87], [5.8, -47.87], (q, w) => {
    q.flat(S, 0, w, 0.2, 19.25, 0);
    foot(q, 0, w);
    for (const [y0, y1] of [[1.35, 7.4], [8.78, 15.9], [17.28, 19.2]]) rustic(q, R, 0, w, y0, y1, 0, { d: 0.08, rough: 0.05, wrap: [true, false] });
  });
}

/** middle of that front: gate, great window and niches between four columns; x = 0 on the axis */
export function rearMiddle(): Part {
  const p = new Part();
  const h = 5.8;
  const door: Win = { x: 0, w: 2.7, lo: 0.25, hi: 5.9, arch: true };
  const low = [-3.55, 3.55].map((x): Win => ({ x, w: 1.2, lo: 1.55, hi: 3.75 }));
  p.wall(S, -h, h, 0.2, 8.76, [door, ...low], 0, 0.45);
  foot(p, -h, h, [true, true], [{ ...door, w: 3.4 }]);
  rustic(p, R, -h, h, 1.35, 7.4, 0, { d: 0.07, rough: 0.05, wins: [{ ...door, w: 3.4, hi: 6.25 }, ...low.map((w) => ({ ...w, w: 1.6, lo: 1.35, hi: 3.95 }))], wrap: [true, true] });
  leaves(p, door, -0.4, 4.2);
  archivolt(p, S, door, 0, 0.34, 'mask');
  imposts(p, S, door, 0, 0.32);
  for (const w of low) { p.pane(w, -0.4, GREY, 2, 0, 0.07, GLASS); p.surround(S, w, 0, 0.2, 0.1); }
  p.box(B, -h, h, 7.4, 8.77, 0, 0.75);
  belt(p, round(-h, h, -0.4, 0.75));
  const win: Win = { x: 0, w: 2.7, lo: 9.9, hi: 14.75, arch: true };
  p.wall(S, -h, h, 8.76, 19.25, [win], 0, 0.45);
  oak(p, win, -0.38, 4);
  archivolt(p, S, win, 0, 0.32, 'mask');
  imposts(p, S, win, 0, 0.28);
  spandrels(p, S, win, 0, 1.25);
  garlands(p, S, -1.3, 1.3, 9.6, 0, 2, 0.32, 0.12);
  for (const x of [-4.75, -2.05, 2.05, 4.75]) {
    pedestal(p, S, x, 0.98, 8.78, 10.1, 0, 0.85);
    column(p, S, x, 0.36, 10.1, 15.9, 0.35);
  }
  for (const x of [-3.4, 3.4]) {
    const n: Win = { x, w: 1.0, lo: 10.5, hi: 13.1, arch: true };
    nicheBlock(p, n, 0.78, 10.2, 13.5, 0, 0.36);
    p.arc(S, x, 14.55, 0, 0.5, 0, 0.05, 0, Math.PI * 2, 20);
    p.arc(S, x, 14.55, 0.5, 0.64, 0, 0.13, 0, Math.PI * 2, 20);
    mask(p, S, x, 14.55, 0.05, 0.7);
  }
  p.box(S, -h, h, 15.9, 17.2, 0, 0.2);
  p.box(S, -5.25, 5.25, 15.9, 17.2, 0, 0.84);
  smallOrder(p, [[-h, -0.4], [-h, 0.2], [-5.25, 0.2], [-5.25, 0.84], [5.25, 0.84], [5.25, 0.2], [h, 0.2], [h, -0.4]], 15.9, 17.25, 0.44);
  segment(p, 0, 2.65, 17.25, 0.84, 1.15);
  for (const s of [-1, 1]) {
    p.box(S, s * 4.75 - 0.5, s * 4.75 + 0.5, 17.25, 18.5, 0, 0.9, true);
    p.box(S, s * 4.75 - 0.58, s * 4.75 + 0.58, 18.4, 18.58, 0, 0.98, true);
    p.balustrade(S, s < 0 ? -4.25 : 2.7, s < 0 ? -2.7 : 4.25, 17.25, 1.1, 0.6, 0.3, 0.3);
  }
  const low2: Win = { x: 0, w: 2.7, lo: 17.6, hi: 19.05 };
  p.pane(low2, 0.03, WOOD, 3, 1, 0.08, GLASS);
  // the end faces of the projection
  for (const s of [-1, 1]) rustic(p, R, s < 0 ? -h : 5.3, s < 0 ? -5.3 : h, 8.78, 15.9, 0, { d: 0.06, rough: 0.03 });
  return p;
}

/** open porch at the corner: arches between coupled columns under a terrace */
function porch(p: Part) {
  const [x0, x1, za, zb] = [X + 0.35, 32.5, -36.9, -45.7];
  const face = (a: Pt2, b: Pt2, w: number, wrap: [boolean, boolean]) => p.on(a, b, (q, l) => {
    const c = l / 2;
    const arch: Win = { x: c, w, lo: 0.25, hi: 6.35, arch: true };
    q.wall(S, 0, l, 0.2, 7.2, [arch], 0, 0.8);
    const jamb: Win = { ...arch, w: w + 0.66, hi: 6.68 };
    foot(q, 0, l, wrap, [jamb]);
    rustic(q, R, 0, l, 1.35, 7.2, 0, { d: 0.07, rough: 0.045, wins: [jamb], wrap });
    archivolt(q, S, arch, 0, 0.32, 'mask', 0.14);
    imposts(q, S, arch, 0, 0.3, 0.12);
    const n = (l / 2 - w / 2 - 0.35);
    for (const s of [-1, 1]) for (const u of n > 1.9 ? [0.55, 1.6] : [0.55]) {
      const x = s < 0 ? u : l - u;
      pedestal(q, S, x, 0.84, 0.2, 1.7, 0, 0.6);
      drums(q, R, x, 0.2, 1.7, 7.2, 0.34);
    }
    // the wall behind, seen from within the porch
    const back = new Part();
    back.wall('#d9d0c0', -l, 0, 0.2, 7.2, [{ ...arch, x: -c }], 0, 0);
    q.add(back, 0, 0, -0.8, Math.PI);
  });
  face([x0, za], [x1, za], 2.6, [false, true]);
  // the first and the last face look along the street, so their left end differs
  void 0;
  face([x1, za], [x1, zb], 3.3, [true, true]);
  face([x1, zb], [x0, zb], 2.6, [true, false]);
  const rim: Pt2[] = [[x0, za], [x1, za], [x1, zb], [x0, zb]];
  p.run(rim, [[0.0, 7.2], [0.62, 7.21], [0.62, 7.4], [0.66, 7.42], [0.66, 7.62], [0.6, 7.66], [0.6, 8.05], [0.7, 8.12], [0.95, 8.2], [1.0, 8.42], [0, 8.5]], B);
  p.volume(rim, 7.1, 8.5, '#a9a59b', null);
  p.quad(S, [x0, 7.2, za - 0.7], [x1 - 0.7, 7.2, za - 0.7], [x1 - 0.7, 7.2, zb + 0.7], [x0, 7.2, zb + 0.7], 0.85);
  p.volume(rim, 0, 0.26, '#8d877c', null);
  for (let i = 0; i < 3; i++) p.on(rim[i], rim[i + 1], (q, l) => {
    q.box(S, 0, l, 8.45, 8.7, -0.05, 0.4, true);
    for (const x of [0.2, l / 2, l - 0.2]) { q.box(S, x - 0.35, x + 0.35, 8.7, 9.62, -0.1, 0.45, true); q.box(S, x - 0.4, x + 0.4, 9.52, 9.68, -0.15, 0.5, true); }
    for (const [a, b] of [[0.55, l / 2 - 0.35], [l / 2 + 0.35, l - 0.55]]) q.balustrade(S, a, b, 8.7, 0.86, 0.17, 0.32, 0.3);
  });
}

export function rear(): Part {
  const p = new Part();
  p.on([32.2, Z0], [X, Z0], (q, l) => {
    q.flat(S, 0, l, 0.2, 19.3, 0);
    foot(q, 0, l, [true, false]);
    rustic(q, R, 0, l, 1.35, 7.4, 0, { d: 0.09, rough: 0.05, wrap: [true, false] });
    rustic(q, R, 0, l, 8.78, 15.85, 0, { d: 0.08, rough: 0.035, wrap: [true, false] });
    rustic(q, R, 0, l, 17.28, 19.2, 0, { d: 0.07, rough: 0.02, wrap: [true, false] });
  });
  p.add(flank(), X, 0, Z0, Math.PI / 2);
  lowel(p);
  porch(p);
  const o = 0.12;
  const rim: Pt2[] = [[32.3, Z0 - o], [X + o, Z0 - o], [X + o, -36.47], [X + 0.35 + o, -36.47], [X + 0.35 + o, -46.5 - o], [17.7 + o, -46.5 - o], [17.7 + o, -47.5 - o], [8.5 + o, -47.5 - o], [8.5 + o, -47.87 - o], [5.8 + o, -47.87 - o], [5.8 + o, -48.3 - o], [0, -48.3 - o]];
  mainOrder(p, rim);
  // the two lower mouldings run on round every corner, up to the middle projection
  const low = rim.slice(1, -2).concat([[5.7, -47.87 - o]]);
  belt(p, low);
  smallOrder(p, low, 15.9, 17.25, 0.4);
  const line = (a: Pt2, b: Pt2, posts: Array<[number, number]>) => p.on(a, b, (q, l) => parapet(q, l, posts.map(([t, w]) => [t < 0 ? l + t + 1 : t, w]), { z: 0 }));
  line([31.9, -12.0], [X - 0.2, -12.0], [[0, 1.4], [-1, 1.4]]);
  line([X - 0.2, -12.0], [X - 0.2, -46.3], [[0, 1.4], [5.6, 0.7], [11.6, 0.7], [17.6, 0.7], [23.9, 1.3], [29.2, 0.7], [-1, 1.5]]);
  line([X - 0.2, -46.3], [17.4, -46.3], [[0, 1.5], [4.2, 0.7], [-1, 1.2]]);
  line([17.4, -47.3], [8.2, -47.3], [[0, 1.2], [3.1, 0.7], [6.2, 0.7], [-1, 1.2]]);
  line([8.2, -47.7], [0.2, -47.7], [[0, 0.6], [2.6, 1.2], [5.3, 0.7]]);
  p.box(S, 17.1, 17.7, 22.8, 25.1, -47.5, -46.1, true);
  return p;
}
