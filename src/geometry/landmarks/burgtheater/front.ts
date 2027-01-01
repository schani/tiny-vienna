import type { Pt2 } from '../../../types';
import { bend } from '../../heroes/eastKit';
import { crest } from '../../heroes/edgeKit';
import { Part, type V3, type Win } from '../../heroes/iconicKit';
import { frame, volute } from '../../heroes/palaceKit';
import { leaf, mask } from '../../heroes/ringOrnament';
import { archivolt, B, belt, BRONZE, column, drums, flatten, GLASS, GOLD, garlands, imposts, leaves, lyre, mainOrder, MARBLE, mirror, nude, nicheBlock, oak, parapet, pedestal, R, rnd, rosette, round, rustic, S, smallOrder, spandrels, spray, squareCap, stone, TABLET, trophy, WOOD, year, type Pose } from './kit';

/**
 * Front towards the Ring: three bays of the loggia, the curved arms with three bays each and the corner pavilions.
 * Bays are drawn flat, z = 0 being the line of the column plinths, and wrapped round the arc.
 */
export const AXIS = -0.14;
const LINE = 35.7;
/** middle and radius of the arc on that line */
export const ARC = { z: -3.9, r: 38.35 };
const BAY = 6.57;
const PIERS = [19.2, 29.1, 39, 48.9];
const BAYS = [24.15, 34.05, 43.95];
const rad = Math.PI / 180;
export const onArc = (deg: number, r: number): Pt2 => [Math.sin(deg * rad) * r, ARC.z + Math.cos(deg * rad) * r];

/** plane of the wall behind the columns: deep in the loggia, close on the arms */
const DEEP = -2.7;
const CLOSE = -1.25;

function bay(back: number): Part {
  const p = new Part();
  const e = 2.47;
  // doorway behind pecked columns
  const door: Win = { x: 0, w: 2.3, lo: 1, hi: 6.5, arch: true };
  p.wall(S, -2.15, 2.15, 0.66, 7.4, [door], back, 0.4);
  rustic(p, R, -2.15, 2.15, 2.06, 7.4, back, { d: 0.05, rough: 0.035, wins: [{ ...door, w: 3.1, hi: 6.9 }], len: 1 });
  archivolt(p, S, door, back, 0.38, 'mask');
  imposts(p, S, door, back, 0.36);
  leaves(p, door, back - 0.36, 5.15);
  p.box(S, -1.25, 1.25, 0.66, 0.83, back - 0.4, back + 0.75, true);
  p.box(S, -1.25, 1.25, 0.83, 1, back - 0.4, back + 0.4, true);
  for (const s of [-1, 1]) {
    const x = s * 1.75;
    p.box(S, x - 0.52, x + 0.52, 0.66, 0.84, back, 0.03);
    p.box(S, x - 0.49, x + 0.49, 0.84, 1.86, back, -0.04);
    stone(p, S, x - 0.49, x + 0.49, 0.86, 1.84, -0.05, 0.03, 0.05);
    p.on([x - s * 0.49, s > 0 ? -1.05 : -0.02], [x - s * 0.49, s > 0 ? -0.02 : -1.05], (q, l) => stone(q, S, 0.03, l - 0.03, 0.86, 1.84, 0, 0.02, 0.05));
    p.run(round(x - 0.49, x + 0.49, back, -0.04), [[0, 1.84], [0.07, 1.9], [0.07, 2.06], [0, 2.07]], S);
    drums(p, R, x, -0.6, 2.06, 7.4, 0.39);
  }
  // floor of the upper storey, its belt running into the great pilasters
  p.box(B, -2.3, 2.3, 7.4, 8.76, back, -0.2);
  belt(p, [[-e, -0.2], [e, -0.2]]);
  if (back < -2) for (const s of [-1, 0, 1]) frame(p, B, s * 1.4 - 0.62, s * 1.4 + 0.62, 7.3, 7.4, back + 0.1, 0.09, 0.02);
  for (const s of [-1, 1]) {
    pedestal(p, S, s * 1.75, 0.92, 8.78, 10.05, back < -2 ? -1.06 : back, -0.14);
    column(p, MARBLE, s * 1.75, -0.6);
  }
  p.balustrade(S, -1.29, 1.29, 8.78, 0.98, -0.6, 0.27, 0.3);
  // window with leaning figures over its arch
  const win: Win = { x: 0, w: 2.35, lo: 8.95, hi: 14.32, arch: true };
  p.wall(S, -2.15, 2.15, 8.76, 15.86, [win], back, 0.42);
  oak(p, win, back - 0.38);
  archivolt(p, S, win, back, 0.36, 'lyre');
  imposts(p, S, win, back, 0.34);
  spandrels(p, S, win, back);
  p.box(S, -2.15, 2.15, 15.5, 15.86, back, back + 0.14);
  // entablature with the poet's name, scrolled gable and the foot of the bust
  p.box(S, -e, e, 15.85, 17.0, back, -0.22);
  smallOrder(p, [[-e, -0.22], [e, -0.22]]);
  if (back < -2) for (const z of [-1.0, -1.7]) p.box(S, -2.15, 2.15, 15.68, 15.86, z - 0.12, z + 0.12, true);
  p.box(S, -1.44, 1.44, 16.02, 16.7, -0.2, -0.12);
  p.box(TABLET, -1.28, 1.28, 16.13, 16.59, -0.12, -0.1);
  frame(p, S, -1.38, 1.38, 16.05, 16.67, -0.12, 0.08, 0.05);
  for (const s of [-1, 1]) spray(p, S, s * 1.92, 16.36, 0.8, 0.52, -0.17);
  const o = Array.from({ length: 17 }, (_, i): Pt2 => { const t = i / 8 - 1; return [t * 1.62, 0.72 * Math.pow(Math.cos(t * 1.45), 0.85)]; });
  crest(p, S, 0, 17.22, o, -0.62, 0.62, 0.15, S);
  crest(p, S, 0, 17.32, o.map(([x, y]): Pt2 => [x * 0.9, y * 0.98]), -0.62, 0.7, 0.07);
  for (const s of [-1, 1] as const) {
    volute(p, S, s * 1.68, 17.42, -0.56, 0.21, s, 0.6, 1.6);
    spray(p, S, s * 0.82, 17.52, 0.85, 0.42, -0.45);
  }
  pedestal(p, S, 0, 0.62, 17.22, 18.26, -0.75, 0.04);
  lyre(p, S, 0, 17.42, 0.04, 0.55);
  // low windows behind, between little piers with masks
  const mezz: Win = { x: 0, w: 3.3, lo: 17.45, hi: 19.08 };
  p.wall(S, -2.15, 2.15, 17.2, 19.2, [mezz], -0.95, 0.22);
  p.pane(mezz, -1.17, WOOD, 3, 1, 0.09, GLASS);
  for (const s of [-1, 1]) {
    p.box(S, s * 2.11 - 0.36, s * 2.11 + 0.36, 17.2, 19.2, -0.95, -0.34);
    trophy(p, S, s * 2.11, 18.18, -0.34, 0.68, 1.6);
  }
  p.box(S, -e, e, 19.2, 19.6, -1.3, 0.4);
  return p;
}

/** great pilaster on its pecked pedestal, and the pier behind it */
function pier(back: number): Part {
  const p = new Part();
  p.box(S, -1.2, 1.2, 0.66, 19.25, back - 0.1, -0.35);
  for (const s of [-1, 1]) {
    rustic(p, R, s < 0 ? -1.2 : 0.95, s < 0 ? -0.95 : 1.2, 2.06, 7.4, -0.36, { d: 0.07, rough: 0.05 });
    if (back < -2) p.on(s < 0 ? [-1.2, back] : [1.2, -0.35], s < 0 ? [-1.2, -0.35] : [1.2, back], (q, l) => rustic(q, R, 0.02, l - 0.02, 2.06, 7.4, -0.01, { d: 0.06, rough: 0.05, len: 1.1 }));
  }
  const three = (w: number, f: number, y0: number, y1: number, n: number, d: number, rough: number, split = false) => {
    rustic(p, R, -w, w, y0, y1, f - d, { h: (y1 - y0) / n, len: split ? 1.02 : 9, d, rough });
    p.on([-w, -0.35], [-w, f], (q, l) => rustic(q, R, 0, l, y0, y1, -d, { h: (y1 - y0) / n, len: 9, d, rough }));
    p.on([w, f], [w, -0.35], (q, l) => rustic(q, R, 0, l, y0, y1, -d, { h: (y1 - y0) / n, len: 9, d, rough }));
    p.box(R, -w + d, w - d, y0, y1, -0.35, f - d);
  };
  p.run(round(-1.1, 1.1, -0.35, 0.83), [[0.04, 0.66], [0.04, 0.84], [0, 0.87]], S);
  three(1.1, 0.83, 0.86, 1.86, 2, 0.07, 0.06);
  p.run(round(-1.1, 1.1, -0.35, 0.83), [[0, 1.84], [0.07, 1.9], [0.07, 2.04], [-0.12, 2.08]], S);
  p.box(S, -1.09, 1.09, 1.86, 2.06, -0.35, 0.82);
  three(1.0, 0.72, 2.06, 5.02, 5, 0.09, 0.055, true);
  p.box(S, -0.98, 0.98, 5, 5.42, -0.35, 0.7);
  p.run(round(-0.98, 0.98, -0.35, 0.7), [[0, 5.0], [0.05, 5.06], [0.05, 5.2], [0.15, 5.3], [0.17, 5.4], [0, 5.44]], S);
  // Attic base and the shaft of tall slabs
  p.box(S, -0.98, 0.98, 5.42, 5.6, -0.35, 0.66);
  p.run(round(-0.83, 0.83, -0.35, 0.5), [[0.13, 5.6], [0.17, 5.66], [0.17, 5.76], [0.12, 5.82], [0.05, 5.86], [0.05, 5.93], [0.1, 5.97], [0.1, 6.04], [0.04, 6.1], [0, 6.2]], S);
  const n = 7;
  for (let i = 0; i < n; i++) {
    const at = (k: number): [number, number] => { const t = k / n; return [0.83 - 0.05 * t * t, 5.6 + (17.7 - 5.6) * t]; };
    const [[w0, y0], [w1, y1]] = [at(i), at(i + 1)];
    const l = 0.96 + 0.07 * rnd(i, back);
    const z = 0.5;
    p.quad(S, [-w0, y0, z], [w0, y0, z], [w1, y1, z], [-w1, y1, z], l);
    p.quad(S, [-w0, y0, -0.35], [-w0, y0, z], [-w1, y1, z], [-w1, y1, -0.35], l);
    p.quad(S, [w0, y0, z], [w0, y0, -0.35], [w1, y1, -0.35], [w1, y1, z], l);
  }
  p.box(S, -0.78, 0.78, 17.6, 19.2, -0.35, 0.5);
  squareCap(p, S, 1.58, 17.74, 19.2, -0.35, 0.5);
  return p;
}

/** bronze showcase for the playbill between branches */
function showcase(p: Part, x: number, z: number) {
  p.box(BRONZE, x - 0.45, x + 0.45, 2.5, 4.1, z, z + 0.14);
  p.box('#e8e6df', x - 0.27, x + 0.27, 2.76, 3.58, z + 0.14, z + 0.15);
  frame(p, BRONZE, x - 0.45, x + 0.45, 2.5, 4.1, z + 0.14, 0.1, 0.05);
  // shelf with its two ends hanging down beside the board
  p.box(BRONZE, x - 0.72, x + 0.72, 3.72, 4.02, z, z + 0.16);
  p.box(BRONZE, x - 0.76, x + 0.76, 4.02, 4.09, z, z + 0.22);
  p.arc(BRONZE, x, 3.62, 0.2, 0.28, z + 0.14, z + 0.18, 0, Math.PI, 10);
  p.detail(0.2, () => {
    for (let i = 0; i < 5; i++) { const a = (i + 0.5) * (Math.PI / 5); leaf(p, '#5d5a3c', [x, 3.62], [x + Math.cos(a) * 0.19, 3.62 + Math.sin(a) * 0.19], 0.34, z + 0.145, 0.02); }
    // printed bill
    p.box('#33373a', x - 0.22, x + 0.22, 3.3, 3.37, z + 0.15, z + 0.152);
    for (let i = 0; i < 6; i++) p.box('#a9aaa8', x - 0.15 + 0.03 * (i % 2), x + 0.15 - 0.03 * (i % 2), 2.9 + i * 0.06, 2.915 + i * 0.06, z + 0.15, z + 0.152);
    // satyr's mask on a stem, fluttering ribbons, dolphins on the shelf
    mask(p, BRONZE, x, 4.68, z + 0.08, 0.38, true);
    p.lathe(BRONZE, [[0.14, 4.09], [0.1, 4.2], [0.06, 4.3], [0.15, 4.36], [0.06, 4.42], [0.09, 4.52]], x, z + 0.08, 10);
    for (const s of [-1, 1] as const) {
      const line = (pts: Pt2[], r0: number, r1: number) => pts.slice(1).forEach((q, i) => { const t = (k: number) => r0 + ((r1 - r0) * k) / (pts.length - 1); p.limb(BRONZE, [x + s * pts[i][0], pts[i][1], z + 0.09], [x + s * q[0], q[1], z + 0.09], t(i), t(i + 1), 6); });
      line([[0.08, 4.44], [0.17, 4.44], [0.21, 4.55], [0.28, 4.58], [0.34, 4.48], [0.41, 4.47], [0.47, 4.52]], 0.024, 0.012);
      line([[0.1, 4.14], [0.16, 4.2], [0.25, 4.23], [0.34, 4.17], [0.45, 4.14], [0.56, 4.15], [0.64, 4.17]], 0.03, 0.085);
      p.ball(BRONZE, [x + s * 0.63, 4.17, z + 0.1], [0.09, 0.075, 0.08], 8);
      p.box(BRONZE, x + s * 0.63 - 0.08, x + s * 0.63 + 0.08, 3.66, 3.72, z, z + 0.14);
      // trophy hanging from a ring: crossed pipes and torches, leaves, a tambourine at the foot
      const c = x + s * 0.63;
      p.limb(BRONZE, [c, 3.68, z + 0.06], [c, 2.94, z + 0.06], 0.012, 0.012, 5);
      for (const [y, l, w] of [[3.42, 0.17, 0.02], [3.1, 0.15, 0.018]]) for (const a of [0.7, 1.15, 2.0, 2.45]) p.limb(BRONZE, [c - Math.cos(a) * l, y - Math.sin(a) * l, z + 0.07], [c + Math.cos(a) * l, y + Math.sin(a) * l, z + 0.08], w * 0.6, w, 5);
      for (const [y, n, r] of [[3.4, 6, 0.13], [3.08, 5, 0.1]]) for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + 0.3; leaf(p, BRONZE, [c, y], [c + Math.cos(a) * r, y + Math.sin(a) * r], 0.5, z + 0.08, 0.04); }
      p.arc(BRONZE, c, 2.9, 0, 0.065, z + 0.03, z + 0.1, 0, Math.PI * 2, 10);
      // scrolls of the cartouche below
      volute(p, BRONZE, x + s * 0.32, 2.42, z + 0.03, 0.12, s === 1 ? -1 : 1, 0.1);
      line([[0.32, 2.34], [0.22, 2.24], [0.1, 2.19], [0, 2.18]], 0.035, 0.05);
    }
    mask(p, BRONZE, x, 2.36, z + 0.05, 0.22);
  });
}

/** globe lamp on a bronze shaft over a stone block */
export function lantern(p: Part, x: number, z: number) {
  p.box(S, x - 0.62, x + 0.62, 0.2, 0.72, z - 0.62, z + 0.62, true);
  p.box(S, x - 0.5, x + 0.5, 0.72, 0.84, z - 0.5, z + 0.5, true);
  p.lathe(BRONZE, [[0.42, 0.84], [0.42, 0.94], [0.3, 1.02], [0.24, 1.2], [0.3, 1.36], [0.2, 1.5], [0.12, 1.62], [0.17, 1.72], [0.1, 1.84], [0.085, 2.6], [0.13, 2.68], [0.08, 2.78], [0.07, 3.5], [0.14, 3.58], [0.1, 3.68], [0.2, 3.84], [0.22, 3.9]], x, z, 16);
  for (let i = 0; i < 4; i++) {
    const a = (i + 0.5) * Math.PI * 0.5;
    p.limb(BRONZE, [x + Math.sin(a) * 0.22, 1.35, z + Math.cos(a) * 0.22], [x + Math.sin(a) * 0.46, 0.98, z + Math.cos(a) * 0.46], 0.07, 0.05, 6);
    p.ball(BRONZE, [x + Math.sin(a) * 0.46, 0.95, z + Math.cos(a) * 0.46], 0.08, 7);
  }
  p.ball('glow#f3ecdc', [x, 4.16, z], 0.29, 16);
  p.lathe(BRONZE, [[0.15, 4.4], [0.16, 4.46], [0.06, 4.54], [0.05, 4.62], [0, 4.72]], x, z, 12);
}

/** feast of Bacchus and Ariadne over the main cornice */
function feast(p: Part, x0: number, x1: number, y: number, z: number, h: number) {
  const q = new Part();
  const poses: Pose[] = [
    { lean: 0.03, arms: [[-0.3, -0.42], [0.18, 0.3]], legs: [[-0.02, -0.09], [0.12, 0]], robe: true },
    { lean: 0.06, arms: [[0.3, 0.42], [0.22, 0.4]], legs: [[-0.08, -0.14], [0.1, -0.02]], robe: true },
    { lean: -0.05, arms: [[-0.2, -0.4], [0.08, 0.25]], legs: [[-0.13, -0.02], [0.05, -0.04]], robe: true },
    { lean: 0.02, arms: [[-0.12, 0.2], [0.35, 0.45]], legs: [[-0.02, -0.02], [0.14, -0.05]], child: true, wings: true },
    { lean: -0.12, arms: [[-0.25, -0.2], [0.2, 0.2]], legs: [[0.2, 0.05], [0.17, 0.1]], robe: true },
  ];
  const n = 26;
  for (let i = 0; i < n; i++) {
    const x = x0 + ((i + 0.5) * (x1 - x0)) / n;
    const g = poses[(i * 3 + (i >> 2)) % poses.length];
    const turn = (k: number, by = 0.16) => (rnd(i, k) - 0.5) * by;
    const o: Pose = { ...g, lean: (g.lean ?? 0) + turn(1, 0.12), arms: g.arms.map(([a, b], k) => [a + turn(2 + k), b + turn(4 + k, 0.24)]) as Pose['arms'], legs: g.legs.map(([a, b], k) => [a + turn(6 + k, 0.1), b + turn(8 + k, 0.1)]) as Pose['legs'] };
    const b = new Part();
    nude(b, S, 0, 0, 0, h * (o.child ? 0.72 : 0.95) * (0.94 + 0.1 * rnd(i, 3)), { ...o, fat: 1.2 }, 1.05);
    q.add(i % 3 === 1 ? mirror(b) : b, x, y + (o.child ? h * 0.24 * rnd(i, 8) : 0.02), z + 0.02);
  }
  // the car with its wheels, beasts before it, vines and thyrsi between the dancers
  const c = (x0 + x1) / 2 + 0.6;
  for (const x of [c - 0.45, c + 0.75]) {
    q.arc(S, x, y + 0.34, 0.25, 0.32, z, z + 0.16, 0, Math.PI * 2, 14);
    for (let i = 0; i < 4; i++) q.limb(S, [x + Math.cos(i * 0.785) * 0.27, y + 0.34 + Math.sin(i * 0.785) * 0.27, z + 0.08], [x - Math.cos(i * 0.785) * 0.27, y + 0.34 - Math.sin(i * 0.785) * 0.27, z + 0.08], 0.022, 0.022, 5);
  }
  q.limb(S, [c - 0.9, y + 0.66, z + 0.04], [c + 1.1, y + 0.58, z + 0.04], 0.11, 0.13, 7);
  for (const [x, s] of [[c - 1.9, -1], [c - 2.6, -1], [c + 3.5, 1]] as const) {
    q.limb(S, [x - 0.36, y + 0.52, z + 0.06], [x + 0.36, y + 0.55, z + 0.06], 0.16, 0.15, 7);
    q.ball(S, [x + s * 0.55, y + 0.72, z + 0.1], [0.15, 0.13, 0.12], 7);
    for (const u of [-0.32, -0.2, 0.22, 0.36]) q.limb(S, [x + u, y + 0.46, z + 0.06], [x + u * 1.25, y + 0.03, z + 0.05], 0.055, 0.035, 5);
  }
  for (let i = 0; i < 26; i++) {
    const x = x0 + 0.2 + ((x1 - x0 - 0.4) * i) / 25;
    q.ball(S, [x, y + h * (0.78 + 0.16 * rnd(i, 5)), z], [0.12, 0.09, 0.07], 6);
    q.limb(S, [x - 0.1, y + h * 0.05, z], [x + 0.35 * (rnd(i, 2) - 0.5), y + h * 0.9, z + 0.02], 0.022, 0.02, 4);
  }
  p.add(flatten(q, 1), 0, 0, 0);
}

/** everything on the axis: the middle bay, the attic with its relief, banners and lettering */
export function middle(): Part {
  const p = new Part();
  p.add(bay(DEEP), 0, 0, LINE);
  const z = 35.6;
  const w = 10.7;
  // attic: foot, relief between the end piers, cornice, balustrade with the great pedestal
  p.box(S, -w, w, 22.75, 28.72 - 1.3, 32.6, z, true);
  p.run(round(-w, w, 32.6, z), [[0.28, 22.8], [0.28, 23.5], [0.2, 23.6], [0.2, 23.86], [0.06, 24.0], [0, 24.1]], S);
  p.run(round(-w, w, 32.6, z), [[0, 26.62], [0.07, 26.66], [0.07, 26.8], [0.14, 26.88], [0.36, 26.96], [0.36, 27.16], [0.46, 27.36], [0.48, 27.42], [0, 27.44]], S);
  p.on([-w, z + 0.05], [w, z + 0.05], (q, l) => q.dentils(S, 0, l, 26.78, 26.92, 0, 0.2, 0.26, 0.14));
  frame(p, S, -8.75, 8.75, 24.2, 26.3, z, 0.12, 0.16);
  feast(p, -8.55, 8.55, 24.36, z, 1.72);
  for (const s of [-1, 1]) {
    p.box(S, s * 9.86 - 0.85, s * 9.86 + 0.85, 23.9, 27.4, z, z + 0.2);
    trophy(p, S, s * 9.86, 25.25, z + 0.2, 1.3, 2.2);
    p.run(round(s * 9.86 - 0.85, s * 9.86 + 0.85, z, z + 0.2), [[0, 26.62], [0.07, 26.66], [0.07, 26.8], [0.14, 26.88], [0.36, 26.96], [0.36, 27.16], [0.46, 27.36], [0.48, 27.42], [0, 27.44]], S);
  }
  p.on([-w, z], [w, z], (q, l) => {
    const c = l / 2;
    parapet(q, l, [[0.85, 1.6], [l - 0.85, 1.6], [c, 3.1], ...[-7.3, -4.4, 4.4, 7.3].map((u): [number, number] => [c + u, 0.62])], { y: 27.42, wall: 0, h: 1.36, z: -0.3 });
  });
  for (const s of [-1, 1]) {
    p.box(S, s * 9.86 - 0.62, s * 9.86 + 0.62, 28.7, 29.05, z - 0.9, z + 0.1, true);
    rosette(p, S, s * 9.86, 28.05, z + 0.08, 0.3);
  }
  p.box(S, -1.65, 1.65, 28.7, 29.3, z - 1.9, z + 0.12, true);
  p.box(S, -1.55, 1.55, 27.42, 28.8, z - 1.8, z - 0.2, true);
  p.box(TABLET, -1.3, 1.3, 27.62, 28.5, z + 0.07, z + 0.1);
  frame(p, S, -1.42, 1.42, 27.52, 28.6, z + 0.07, 0.11, 0.09);
  p.text(GOLD, 'ERRICHTET', 0, 28.24, 0.17, z + 0.1, 0.015, 6.4, true);
  p.text(GOLD, 'KAISER FRANZ JOSEPH I.', 0, 27.97, 0.17, z + 0.1, 0.015, 6.2, true);
  year(p, GOLD, '1888', 0, 27.71, 0.17, z + 0.1, 0.015);
  // name on red marble in the great frieze
  const f = LINE + 0.45;
  p.box(TABLET, -8.6, 8.6, 20.34, 21.12, f, f + 0.03);
  frame(p, S, -8.72, 8.72, 20.3, 21.17, f, 0.07, 0.07);
  p.text(GOLD, 'K·K·HOFBURGTHEATER', 0, 20.5, 0.47, f + 0.03, 0.05, 7.6, true);
  for (const s of [-1, 1]) {
    p.arc(GOLD, s * 6.9, 20.73, 0.24, 0.3, f + 0.03, f + 0.08, 0, Math.PI * 2, 18);
    p.detail(0.1, () => { for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; p.ball(GOLD, [s * 6.9 + Math.cos(a) * 0.15, 20.73 + Math.sin(a) * 0.15, f + 0.05], [0.055, 0.055, 0.04], 6); } });
    p.ball(GOLD, [s * 6.9, 20.73, f + 0.06], 0.07, 8);
    for (const u of [5.85, 8.1]) p.ball(GOLD, [s * u, 20.73, f + 0.05], 0.05, 8);
    spray(p, S, s * 9.7, 20.73, 1.5, 0.7, f);
  }
  for (let i = -3; i < 4; i++) mask(p, S, i * 3.42, 22.42, f + 1.3, 0.46, true);
  // banners over the doors, letters of the house in black
  ['BURG', 'GTHE', 'ATER'].forEach((t, i) => {
    const x = (i - 1) * BAY;
    p.box('#f2f1ec', x - 1.28, x + 1.28, 5.0, 6.32, LINE - 1.02, LINE - 1.0, true);
    p.text('#17181a', t, x, 5.42, 0.74, LINE - 1.0, 0.004, 5.7);
    p.text('#17181a', 'BURGTHEATER', x, 5.1, 0.17, LINE - 1.0, 0.004, 6);
    for (const s of [-1, 1]) p.limb('#8b8d8c', [x + s * 1.2, 6.32, LINE - 1.01], [x + s * 1.2, 7.4, LINE - 1.01], 0.01, 0.01, 4);
  });
  return p;
}

/** right half of the front, up to the corner pavilion */
export function half(): Part {
  const p = new Part();
  p.add(bay(DEEP), BAY, 0, LINE);
  const [inner, outer] = [pier(DEEP), pier(CLOSE)];
  p.add(inner, BAY / 2, 0, LINE);
  p.add(inner, BAY * 1.5, 0, LINE);
  showcase(p, BAY / 2, LINE + 0.8);
  const arm = bay(CLOSE);
  for (const a of BAYS) bend(p, arm, 0, ARC.z, ARC.r, a * rad, 2.3);
  for (const a of PIERS) p.add(outer, ...([onArc(a, ARC.r)].map(([x, z]) => [x, 0, z] as V3)[0]), a * rad);

  // stepped corner of the middle block
  const face = 35.3;
  const [cx, sx] = [11.0, 11.65];
  const back = onArc(17.6, 36.6)[1];
  p.quad(S, [cx, 0.5, face], [sx, 0.5, face], [sx, 19.3, face], [cx, 19.3, face]);
  p.quad(S, [sx, 0.5, face], [sx, 0.5, back], [sx, 19.3, back], [sx, 19.3, face]);
  const corner: Pt2[] = [[cx, face], [sx, face], [sx, back]];
  const blocks = (a: Pt2, b: Pt2, wrap: [boolean, boolean]) => p.on(a, b, (q, l) => {
    for (const [y0, y1, d, rough] of [[0.86, 1.86, 0.09, 0.05], [2.06, 7.4, 0.08, 0.07], [8.78, 15.85, 0.07, 0.03], [17.24, 19.2, 0.06, 0.02]]) rustic(q, R, 0, l, y0, y1, 0, { d, rough, wrap, len: 1.1 });
    q.box(S, 0, l + (wrap[1] ? 0.06 : 0), 0.5, 0.86, 0, 0.12);
  });
  blocks(corner[0], corner[1], [false, true]);
  blocks(corner[1], corner[2], [true, false]);
  p.run(corner, [[0.05, 1.84], [0.14, 1.9], [0.14, 2.04], [0, 2.08]], S);
  belt(p, corner);
  smallOrder(p, corner);

  // corner pavilion
  const [x0, x1, z1] = [29.2, 32.2, 20.5];
  const edge: Pt2[] = [[x0, z1], [x1, z1], [x1, 18.45]];
  p.flat(S, x0, x1, 0.2, 19.3, z1);
  p.on(edge[1], [x1, -12.17], (q, l) => {
    // left open where the framed bays bring their own walls
    const own = [15.85, -7.45].map((c) => z1 - c);
    q.flat(S, 0, l, 17.2, 19.3, 0);
    [0, ...own.map((c) => c + 2.2)].forEach((a, i) => q.flat(S, a, [...own.map((c) => c - 2.2), l][i], 0.2, 17.2, 0));
  });
  const quoin = (a: Pt2, b: Pt2, wrap: [boolean, boolean]) => p.on(a, b, (q, l) => {
    for (const [y0, y1, d, rough] of [[0.86, 1.86, 0.1, 0.05], [2.06, 7.4, 0.09, 0.07], [8.78, 15.85, 0.08, 0.035], [17.24, 19.2, 0.07, 0.02]]) rustic(q, R, 0, l, y0, y1, 0, { d, rough, wrap, len: 1.15 });
    q.box(S, -(wrap[0] ? 0.12 : 0), l + (wrap[1] ? 0.12 : 0), 0.2, 0.86, 0, 0.12);
  });
  quoin(edge[0], edge[1], [false, true]);
  quoin(edge[1], edge[2], [true, false]);
  quoin([x1, 13.35], [x1, 12.3], [false, false]);
  quoin([x1, -4.3], [x1, -4.95], [false, false]);
  quoin([x1, -9.95], [x1, -12.17], [false, true]);
  const flank: Pt2[] = [[x0, z1], [x1, z1], [x1, -12.17], [25.9, -12.17]];
  p.run(flank, [[0.08, 1.84], [0.15, 1.9], [0.15, 2.04], [0, 2.08]], S);
  belt(p, flank);
  smallOrder(p, flank);
  for (const c of [15.85, -7.45]) p.on([x1, c + 2.55], [x1, c - 2.55], (q) => aedicula(q, 2.55));

  // great cornice in one sweep, with the parapet over it
  const plane = LINE + 0.45;
  const sweep = Array.from({ length: 21 }, (_, i): Pt2 => onArc(18.0 + (i * (50.72 - 18.0)) / 20, ARC.r + 0.45));
  const [first] = sweep;
  mainOrder(p, [[0, plane], [10.78, plane], [10.78, face + 0.2], [sx + 0.1, face + 0.2], [sx + 0.1, first[1]], ...sweep.slice(1), [x1 + 0.12, z1 + 0.12], [x1 + 0.12, -12.17 - 0.12], [x1 + 0.1, -12.17 - 0.12]]);
  for (let i = 0; i + 1 < PIERS.length; i++) {
    const front = new Part();
    const l = 9.9 * rad * ARC.r;
    parapet(front, l, [[0, 1.5], [l, 1.5], [l / 2, 0.85]], { z: 0 });
    const c = new Part();
    c.add(front, -l / 2, 0, -0.1);
    bend(p, c, 0, ARC.z, ARC.r, BAYS[i] * rad, 2.3);
  }
  // lower post beside the attic with its two children, and the turn of the parapet on the pavilion
  p.box(S, 10.7, 12.6, 22.8, 24.5, 32.2, 35.1, true);
  p.box(S, 10.7, 12.7, 24.5, 24.66, 32.1, 35.2, true);
  const [ex, ez] = onArc(48.9, ARC.r - 0.1);
  p.on([ex, ez], [31.9, 20.2], (q, l) => parapet(q, l, [[l, 1.6]], { z: 0 }));
  p.on([31.9, 20.2], [31.9, -12.5], (q, l) => parapet(q, l, [[0, 1.6], [4.35, 1.3], [7.3, 0.7], [10.4, 0.7], [13.5, 0.7], [16.6, 0.7], [19.7, 0.7], [22.8, 0.7], [27.65, 1.3], [l, 1.6]], { z: 0 }));

  lantern(p, 12.75, LINE + 1.35);
  return p;
}

/** framed bay on the flank: relief niche below, window between columns under a gable above; w is half its width */
export function aedicula(p: Part, w: number, niche = true) {
  const x = w;
  const [a, b] = [x - 1.95, x + 1.95];
  p.box(S, 0, 2 * w, 0.2, 0.9, 0, 0.5);
  for (const c of [a, b]) {
    pedestal(p, S, c, 0.92, 0.66, 2.06, 0, 0.55);
    drums(p, R, c, 0.12, 2.06, 7.4, 0.37);
  }
  const arch: Win = { x, w: 1.9, lo: 1.9, hi: 6.2, arch: true };
  p.wall(R, 0, 2 * w, 0.66, 7.4, [arch], 0.06, 0.5);
  p.flat(S, x - 0.95, x + 0.95, 1.9, 6.2, -0.44);
  archivolt(p, S, arch, 0.06, 0.32, 'mask');
  imposts(p, S, arch, 0.06, 0.3);
  if (niche) {
    // stone framed niche with a gable, waiting for its figure over a basin
    const n: Win = { x, w: 0.95, lo: 2.35, hi: 4.5, arch: true };
    nicheBlock(p, n, 0.75, 1.9, 4.75, -0.44, -0.12);
    p.hood(S, x, 0.78, 4.72, -0.42, 1, 0.5, 0.34);
    p.lathe(S, [[0.2, 1.9], [0.24, 2.0], [0.62, 2.3], [0.66, 2.4], [0.5, 2.4], [0, 2.34]], x, -0.05, 14, -Math.PI / 2, Math.PI / 2);
    garlands(p, S, x - 0.65, x + 0.65, 5.75, -0.44, 1, 0.24, 0.08);
  }
  p.box(B, 0, 2 * w, 7.4, 8.76, 0, 0.5);
  belt(p, round(0.05, 2 * w - 0.05, 0, 0.5));
  storey(p, x, 1.95, 0.5, S);
  smallOrder(p, round(0.05, 2 * w - 0.05, 0, 0.5));
  gable(p, x, w - 0.02, 17.2, 0.5, 1.35);
  const mezz: Win = { x, w: 2.6, lo: 17.55, hi: 19.05 };
  p.box(S, x - 1.75, x + 1.75, 17.2, 19.2, 0, 0.1);
  p.pane(mezz, 0.11, WOOD, 3, 1, 0.09, GLASS);
  p.surround(S, mezz, 0.1, 0.16, 0.09);
}

/** first-floor window between two columns with leaning figures and a garland; `out` is the plane of the columns' foot */
export function storey(p: Part, x: number, c: number, out: number, m = S, w = 2.15) {
  const win: Win = { x, w, lo: 9.75, hi: 14.55, arch: true };
  p.wall(S, x - c - 0.3, x + c + 0.3, 8.76, 15.86, [win], 0.08, 0.36);
  oak(p, win, -0.26);
  archivolt(p, S, win, 0.08, 0.32, 'plain');
  imposts(p, S, win, 0.08, 0.28);
  spandrels(p, S, win, 0.08, 1.2, 0.3);
  p.box(S, x - w / 2 - 0.3, x + w / 2 + 0.3, 8.78, 8.9, 0, out);
  p.balustrade(S, x - c + 0.42, x + c - 0.42, 8.8, 0.95, out - 0.22, 0.25, 0.26);
  p.box(S, x - w / 2, x + w / 2, 8.8, 9.76, 0, 0.16);
  for (const s of [-1, 1]) {
    pedestal(p, S, x + s * c, 0.86, 8.78, 10.05, 0, out);
    column(p, m, x + s * c, out - 0.42, 10.05, 15.85, 0.32);
  }
}

/** triangular gable on top of a cornice */
export function gable(p: Part, x: number, hw: number, y: number, z: number, rise: number) {
  p.prism(S, [[x - hw - 0.25, y], [x + hw + 0.25, y], [x, y + rise - 0.12]], 0, z + 0.06);
  for (const s of [-1, 1]) {
    for (const [t, d] of [[0.14, 0.24], [0.28, 0.46]]) {
      const o: Pt2[] = [[x + s * (hw + 0.42), y - 0.02 + t - 0.14], [x + s * (hw + 0.42), y + t], [x, y + rise + t], [x, y + rise + t - 0.14]];
      p.prism(S, s > 0 ? o : [...o].reverse(), 0, z + d);
    }
  }
}

/** names of the poets under their busts, left to right */
export function names(): Part {
  const p = new Part();
  const put = (t: string, place: (q: Part) => void) => { const q = new Part(); q.text(GOLD, t, 0, 16.25, t.length > 9 ? 0.2 : 0.24, -0.1, 0.02, 6.8, true); place(q); };
  ['LESSING', 'GOETHE', 'SCHILLER'].forEach((t, i) => put(t, (q) => p.add(q, (i - 1) * BAY, 0, LINE)));
  ['CALDERON', 'SHAKESPEARE', 'MOLIERE'].forEach((t, i) => put(t, (q) => bend(p, q, 0, ARC.z, ARC.r, -BAYS[2 - i] * rad)));
  ['HEBBEL', 'GRILLPARZER', 'FRIEDRICH HALM'].forEach((t, i) => put(t, (q) => bend(p, q, 0, ARC.z, ARC.r, BAYS[i] * rad)));
  return p;
}

/** Three exposed courses at the high end. Continue the same profile below
 * model zero down to the Ring instead of stretching its first riser. */
export function entranceSteps(): Part {
  const p = new Part();
  const foot = (d: number): Pt2[] => [[0, LINE + 0.95 + d], [12.2 + d * 0.8, LINE + 0.95 + d], ...Array.from({ length: 13 }, (_, i): Pt2 => onArc(20.5 + i * 2.6, ARC.r + 0.95 + d)), [32.35, 20.9 + d * 0.4]];
  for (let i = -6; i < 3; i++) {
    const [y0, y1] = [0.2 + i * 0.153, 0.2 + (i + 1) * 0.153];
    const o = foot(1.35 - i * 0.42);
    const q = foot(i === 2 ? -3.5 : 1.35 - (i + 1) * 0.42);
    for (let k = 0; k + 1 < o.length; k++) {
      p.quad(S, [o[k][0], y0, o[k][1]], [o[k + 1][0], y0, o[k + 1][1]], [o[k + 1][0], y1 - 0.018, o[k + 1][1]], [o[k][0], y1 - 0.018, o[k][1]], 0.97 + 0.04 * rnd(k, i));
      const lip = (j: number): V3 => [o[j][0] * 1.0004, y1, o[j][1] + 0.013];
      p.quad(S, [o[k][0], y1 - 0.018, o[k][1]], [o[k + 1][0], y1 - 0.018, o[k + 1][1]], lip(k + 1), lip(k));
      p.quad(S, lip(k), lip(k + 1), [q[k + 1][0], y1, q[k + 1][1]], [q[k][0], y1, q[k][1]], 0.97 + 0.04 * rnd(k, i + 4));
    }
  }
  return p;
}
