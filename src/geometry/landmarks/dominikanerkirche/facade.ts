import { type Mat, Part, type V3, type Win } from '../../heroes/iconicKit';
import { scroll, smooth, spiral, strip, volute } from '../../heroes/palaceKit';
import { boss, festoon, leaf as spray, letter, scroll as curl, shell, visage, type Strand } from '../../heroes/hofburgOrnament';
import { rounded, shape } from '../../heroes/ringOrnament';
import type { Pt2 } from '../../../types';
import { carve } from './chisel';
import { gableArc, pedestal, ribboned, string } from './ornament';
import { DOOR, SHRINE } from './portal';
import { both, LOWER, LOWER_WIDE, UPPER, UPPER_WIDE } from './plan';
import { CARVED, COPPER, FOOT, GOLD, hewn, hollow, IRON, JOINT, pick, pierced, PLASTER, rake, SHADE, slab, STONE } from './skin';

/**
 * Front to the Postgasse, measured in photographs (see reference/landmarks/dominikanerkirche). The niches, the ledge and the portal stay without
 * their figures; those are listed in sculptures.json.
 */

const S = [-1, 1] as const;

export function facade(p: Part) {
  lower(p);
  entablature(p);
  attic(p);
  upper(p);
  gable(p);
  for (const s of S) wing(p, s);
  back(p);
}

// ------------------------------------------------------------ lower storey

/** half width of the gap in the foot where the portal stands */
const GAP = 2.72;

function lower(p: Part) {
  const path = both(LOWER);
  path.slice(0, -1).forEach((a, i) => {
    const b = path[i + 1];
    const mid = (a[0] + b[0]) / 2;
    const w = Math.abs(b[0] - a[0]);
    if (w < 0.01 || a[1] === -2 || b[1] === -2) {
      // returns of the pilasters and the flanks of the front
      p.on(a, b, (q, len) => { if (len > 1) hewn(q, 0, len, 4.2, 18, 0); else q.flat(STONE, 0, len, 0.2, 18, 0, 0.94); if (len > 1) hewn(q, 0, len, 0.2, 4.2, 0, 'foot'); });
      return;
    }
    const z = a[1];
    const plaster = w > 1.6;
    if (!plaster) return hewn(p, a[0], b[0], 4.2, 16.45, z);
    // plastered panel in a stone border; the zone of the capitals is stone
    const niche: Win[] = w > 2 && w < 3 ? [{ x: Math.sign(mid) * 9.85, w: 1.6, lo: 8.75, hi: 12.5, arch: true }] : [];
    pierced(p, PLASTER, a[0], b[0], 4.2, 14.9, w < 5 ? niche : [DOOR, SHRINE], z, 0.12);
    if (w < 5) p.flat(CARVED, a[0], b[0], 14.9, 16.45, z);
    else p.flat(PLASTER, a[0], b[0], 14.9, 16.45, z);
    if (niche.length) lowerNiche(p, niche[0], z);
  });
  // foot of large blocks, base mouldings; both stop at the portal
  const half: Pt2[] = [...LOWER, [-GAP, 0.22]];
  for (const o of [half, both(half).slice(half.length)]) {
    o.slice(0, -1).forEach((a, i) => {
      const b = o[i + 1];
      if (Math.abs(b[0] - a[0]) < 0.01) return p.on(a, b, (q, len) => q.flat(FOOT, -0.2, len + 0.2, 0.2, 2.6, 0.2, 0.92));
      const l = a[1] > (o[i - 1]?.[1] ?? 9) ? 0.2 : -0.2;
      const r = b[1] > (o[i + 2]?.[1] ?? 9) ? 0.2 : -0.2;
      hewn(p, a[0] - l, b[0] + r, 0.2, 2.6, a[1] + 0.2, 'foot', 0.6, 1.3);
    });
    p.run(o, [[0.2, 0.2], [0.33, 0.2], [0.33, 0.62], [0.27, 0.72], [0.2, 0.74]], FOOT);
    p.run(o, [[0.2, 2.54], [0.27, 2.6], [0.27, 2.68], [0.37, 2.74], [0.37, 2.86], [0.22, 2.95], [0.22, 3.36]], STONE);
    p.curve(() => p.run(o, [[0.22, 3.36], [0.27, 3.4], [0.31, 3.48], [0.31, 3.58], [0.27, 3.66], [0.2, 3.7]], STONE));
    p.run(o, [[0.2, 3.7], [0.2, 3.78], [0.12, 3.86], [0.11, 3.98]], STONE);
    p.curve(() => p.run(o, [[0.11, 3.98], [0.16, 4.01], [0.18, 4.07], [0.15, 4.13], [0.08, 4.16]], STONE));
    p.run(o, [[0.08, 4.16], [0.06, 4.24], [0, 4.34]], STONE);
  }
  for (const s of S) {
    capital(p, s * 11.635, 1.35, 0.3);
    capital(p, s * 7.275, 1.35, 0.6);
    capital(p, s * 3.75, 1.4, 0.75);
    // strips beside the inner pilasters carry half a capital
    halfCapital(p, s * 8.185, 0.47, 0.35, s);
    halfCapital(p, s * 4.685, 0.47, 0.45, s);
    // and the flank shows the outer pilaster once more
    p.on(s < 0 ? [-12.3, -1.35] : [12.3, 0.3], s < 0 ? [-12.3, 0.3] : [12.3, -1.35], (q, len) => capital(q, s < 0 ? len - 0.68 : 0.68, 1.3, 0));
    // garland with ribbons over the niche
    ribboned(p, s * 9.685, 0.86, 15.85, 0.1, 0.5);
    crownWithPalms(p, s * 5.76, 15.0, 0.22);
    // drain spouts and the dowels of the old scaffold
    p.detail(0.08, () => { for (const [x, y] of [[9.0, 7.1], [10.6, 5.4], [5.8, 9.2]] as Pt2[]) p.lathe(SHADE, [[0.03, y], [0.03, y + 0.06], [0, y + 0.06]], s * x, x > 8 ? 0.02 : 0.24, 6); });
  }
  boards(p);
}

/** order of the front: two scrolls with an angel's head between them, a cloth crossed below and a heavy string of fruit; y 14.9 to 16.45 */
function capital(p: Part, x: number, w: number, z: number) {
  const h = w / 2;
  p.run([[x - h, z - 0.05], [x - h, z], [x + h, z], [x + h, z - 0.05]], [[0, 14.86], [0.06, 14.88], [0.07, 14.95], [0.02, 15]], STONE);
  p.box(CARVED, x - h, x + h, 14.98, 16.2, z, z + 0.03);
  // slab with a hollow front
  const n = 10;
  const rim = Array.from({ length: n + 1 }, (_, i): Pt2 => { const t = (2 * i) / n - 1; return [x + t * (h + 0.16), z + 0.2 + 0.14 * t * t]; });
  p.curve(() => p.run([[rim[0][0], z - 0.02], ...rim, [rim[n][0], z - 0.02]], [[-0.12, 16.18], [-0.02, 16.24], [0, 16.26], [0, 16.34], [0.05, 16.39], [0.05, 16.45]], CARVED));
  const list: Strand[] = [];
  for (const s of S) {
    const c = x + s * (h - 0.06);
    const y = 15.8;
    p.arc(CARVED, c, y, 0, 0.34, z, z + 0.14, 0, Math.PI * 2, 20);
    const roll = spiral(c, y, 0.3, 0.25, s * 2.1, 40);
    strip(p, CARVED, roll, roll.map((_, i) => 0.115 - i * 0.0014), z + 0.14, 0.09);
    p.ball(CARVED, [c, y, z + 0.17], [0.07, 0.07, 0.06], 8);
    // channel from the scroll up below the slab, a leaf wrapped over the scroll's outer side
    list.push(
      { pts: [[c, 16.1, z + 0.13], [x + s * h * 0.55, 16.17, z + 0.16], [x + s * h * 0.3, 16.1, z + 0.15]], r: [0.06, 0.07, 0.04] },
      ...[0, 1, 2, 3].map((i) => boss([c + s * (0.1 - i * 0.012), 15.4 - i * 0.085, z + 0.07 - i * 0.012], 0.06 - i * 0.011, 0.06 - i * 0.009)),
      ...S.map((e) => spray([[c + s * 0.08, 15.46, z + 0.05], [c + s * 0.08 + e * 0.07, 15.36, z + 0.09], [c + s * 0.08 + e * 0.11, 15.26, z + 0.08], [c + s * 0.08 + e * 0.1, 15.17, z + 0.04]], 0.045)),
    );
    // folds of the cloth, side by side
    for (const [d, r] of [[0, 0.055], [0.085, 0.06], [-0.08, 0.045]]) list.push({ pts: [[c - s * 0.22, 15.74 + d, z + 0.08], [x + s * h * 0.3, 15.7 + d, z + 0.13], [x - s * h * 0.12, 15.56 + d, z + 0.12], [x - s * h * 0.5, 15.46 + d * 0.7, z + 0.05]], r: [r * 0.7, r, r, r * 0.5] });
  }
  carve(p, CARVED, list);
  carve(p, CARVED, visage(x, 16.0, z + 0.14, 0.22));
  string(p, x - h + 0.06, x + h - 0.06, 15.62, z + 0.12, 0.42);
}

function halfCapital(p: Part, x: number, w: number, z: number, s: number) {
  const [a, b] = [x - w / 2, x + w / 2];
  p.box(CARVED, a, b, 14.9, 15, z, z + 0.06);
  p.box(CARVED, a - (s < 0 ? 0.12 : 0), b + (s > 0 ? 0.12 : 0), 16.2, 16.45, z, z + 0.16);
  p.box(CARVED, a, b, 14.98, 16.2, z, z + 0.03);
  const c = x + s * 0.06;
  p.arc(CARVED, c, 15.8, 0, 0.3, z, z + 0.12, 0, Math.PI * 2, 18);
  const roll = spiral(c, 15.8, 0.26, 0.25, s * 2.1, 36);
  strip(p, CARVED, roll, roll.map((_, i) => 0.105 - i * 0.0014), z + 0.12, 0.08);
  carve(p, CARVED, [{ pts: [[c, 15.56, z + 0.1], [c - s * 0.02, 15.38, z + 0.1], [c + s * 0.05, 15.2, z + 0.06], [c - s * 0.03, 15.06, z + 0.03]], r: [0.04, 0.06, 0.055, 0] }, ...[0, 1, 2].map((i) => boss([c - s * 0.1, 15.5 - i * 0.1, z + 0.1], 0.06, 0.055))]);
}

function crownWithPalms(p: Part, x: number, y: number, z: number) {
  const list: Strand[] = [];
  const o = Array.from({ length: 9 }, (_, i) => (i / 8) * Math.PI);
  for (const [v, r] of [[0.34, 0.05], [0.46, 0.035]]) list.push({ pts: o.map((a): V3 => [x - Math.cos(a) * 0.3, y + v, z + Math.sin(a) * 0.12]), r: o.map(() => r) });
  o.forEach((a, i) => { if (i % 2) list.push(spray([[x - Math.cos(a) * 0.3, y + 0.46, z + Math.sin(a) * 0.12], [x - Math.cos(a) * 0.33, y + 0.6, z + Math.sin(a) * 0.14], [x - Math.cos(a) * 0.36, y + 0.7, z + Math.sin(a) * 0.12]], 0.06)); });
  // branches crossed through it
  for (const s of S) {
    const at = (t: number): V3 => [x + s * (-0.34 + 1.0 * t), y + 0.06 + 1.22 * t - 0.2 * t * t, z + 0.06 + 0.05 * Math.sin(t * 3)];
    list.push({ pts: [0, 0.33, 0.66, 1].map(at), r: [0.025, 0.03, 0.025, 0] });
    for (let i = 0; i < 8; i++) for (const e of S) {
      const c = at(0.42 + i * 0.075);
      const l = 0.26 - Math.abs(i - 3) * 0.02;
      const d: Pt2 = e * s > 0 ? [s * 0.95, 0.15] : [-s * 0.1, 0.95];
      list.push(spray([c, [c[0] + d[0] * l * 0.5, c[1] + d[1] * l * 0.5 + 0.02, c[2] + 0.03], [c[0] + d[0] * l, c[1] + d[1] * l, c[2]]], 0.032));
    }
  }
  carve(p, CARVED, list);
}

/** niche in a flat stone frame with ears, swag and segmental gable */
function lowerNiche(p: Part, o: Win, z: number) {
  const x = o.x;
  hollow(p, STONE, o, z - 0.12, 0.72);
  // sunk field round the frame, as a scratched line
  p.detail(0.05, () => { for (const [a, b, c, d] of [[-1.2, 1.2, 14.42, 14.45], [-1.2, -1.17, 8, 14.42], [1.17, 1.2, 8, 14.42]]) p.flat(JOINT, x + a, x + b, c, d, z + 0.006); });
  const k = z + 0.09;
  p.wall(STONE, x - 1.05, x + 1.05, 8.1, 13.15, [o], k, 0.21);
  for (const s of S) {
    p.quad(STONE, [x + s * 1.05, 8.1, s > 0 ? k : z], [x + s * 1.05, 8.1, s > 0 ? z : k], [x + s * 1.05, 13.15, s > 0 ? z : k], [x + s * 1.05, 13.15, s > 0 ? k : z], 0.92);
    // raised outer band with a crossette
    p.box(STONE, x + s * 0.99 - 0.06, x + s * 0.99 + 0.06, 8.3, 11.4, k, k + 0.05);
    p.box(STONE, x + s * 1.12 - 0.12, x + s * 1.12 + 0.12, 11.4, 12.9, z, k + 0.05);
    p.box(STONE, x + s * 0.92 - 0.2, x + s * 0.92 + 0.2, 7.86, 8.3, z, k + 0.08);
    carve(p, CARVED, [curl(x + s * 1.14, 12.55, k + 0.07, 0.14, s > 0 ? Math.PI : 0, -s * 1.3, 0.04)]);
    for (const [y, r] of [[12.05, 0.09], [11.85, 0.07], [11.68, 0.05]]) carve(p, CARVED, [boss([x + s * 1.14, y, k + 0.06], r, r)]);
    carve(p, CARVED, [boss([x + s * 0.74, 12.5, k + 0.02], 0.09, 0.09), ...Array.from({ length: 6 }, (_, i) => boss([x + s * 0.74 + Math.cos(i * 1.047) * 0.11, 12.5 + Math.sin(i * 1.047) * 0.11, k], 0.045, 0.045))]);
  }
  p.arc(STONE, x, o.hi - 0.8, 0.8, 0.94, k, k + 0.05, 0, Math.PI, 14);
  for (const s of S) p.box(STONE, x + s * 0.87 - 0.07, x + s * 0.87 + 0.07, 8.6, o.hi - 0.8, k, k + 0.05);
  p.box(STONE, x - 0.98, x + 0.98, 8.48, 8.62, z, k + 0.16);
  // sheet of copper on the floor of the niche
  p.box('metal#7f8f86', x - 0.8, x + 0.8, 8.72, 8.77, z - 0.1, k + 0.1);
  // frieze with angel and swags, cornice, gable
  p.box(STONE, x - 0.98, x + 0.98, 12.72, 13.3, z, z + 0.14);
  string(p, x - 0.72, x - 0.16, 13.12, z + 0.17, 0.2);
  string(p, x + 0.16, x + 0.72, 13.12, z + 0.17, 0.2);
  carve(p, CARVED, visage(x, 13.02, z + 0.16, 0.13));
  p.run([[x - 1.02, z], [x - 1.02, z + 0.14], [x + 1.02, z + 0.14], [x + 1.02, z]], [[0, 13.26], [0.04, 13.3], [0.06, 13.38], [0.2, 13.42], [0.2, 13.52], [0.26, 13.58], [0, 13.6]], STONE);
  gableArc(p, x, 13.58, 1.24, 0.52, z, z + 0.38, 0.13);
  pedestal(p, x, 8.75, z - 0.36, 0.72, 0.34);
}

/** boards with the service times, plate with the street's name, flag holder */
function boards(p: Part) {
  const z = 0.2;
  p.box('#6d716f', -10.35, -9.05, 1.0, 2.15, z, z + 0.09);
  p.flat('#e9e8e2', -10.29, -9.11, 1.06, 2.09, z + 0.093);
  p.detail(0.1, () => {
    const tones: Mat[] = ['#d8c56a', '#c96f4e', '#7fa0b4', '#e8dcc0', '#9db58c', '#cfd6da'];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
      const [a, b] = [-10.24 + i * 0.38, 1.12 + j * 0.49];
      p.flat('#fbfaf6', a, a + 0.31, b, b + 0.42, z + 0.096);
      p.flat(tones[(i * 2 + j * 3) % 6], a + 0.03, a + 0.28, b + (i % 2 ? 0.22 : 0.03), b + (i % 2 ? 0.39 : 0.2), z + 0.098);
      for (let k = 0; k < 4; k++) p.flat('#77777a', a + 0.04, a + 0.16 + 0.1 * pick(k, i + j), b + (i % 2 ? 0.04 : 0.24) + k * 0.042, b + (i % 2 ? 0.05 : 0.25) + k * 0.042, z + 0.098);
    }
  });
  p.box('#e3e2dc', 9.2, 9.62, 3.5, 4.1, 0.24, 0.27);
  // the lane's name is on the flank
  p.on([-12.3, -1.95], [-12.3, 0.3], (q) => {
    q.box('#27344f', 0.75, 1.55, 5.0, 5.42, 0, 0.02);
    letter(q, '#e8e8e4', 'PREDIGER-', 1.15, 5.24, 0.1, 0.025, 0.6);
    letter(q, '#e8e8e4', 'GASSE', 1.15, 5.09, 0.1, 0.025, 0.4);
  });
  // holder with the little flag that marks a listed building over its plaque
  p.limb(IRON, [9.7, 4.75, 0], [9.7, 4.9, 0.2], 0.03, 0.03, 6);
  p.limb('#d9d5ca', [9.7, 4.8, 0.08], [10.35, 5.35, 0.75], 0.014, 0.014, 6);
  const cloth = (u: number, v: number): V3 => [9.86 + 0.49 * u, 4.935 + 0.415 * u - v * (0.62 - 0.1 * u), 0.245 + 0.505 * u + 0.05 * Math.sin(v * 5 + u * 4) * v];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 6; j++) {
    const [a, b, c, d] = [cloth(i / 3, (j + 1) / 6), cloth((i + 1) / 3, (j + 1) / 6), cloth((i + 1) / 3, j / 6), cloth(i / 3, j / 6)];
    const m: Mat = i === 1 ? '#e9e6df' : '#b3262b';
    p.quad(m, a, b, c, d);
    p.quad(m, d, c, b, a);
  }
}

// ------------------------------------------------------------ entablature with the inscription, storey of pedestals

/** line of capitals, set narrower where the letters would not fit in the width w */
function narrow(p: Part, m: Mat, line: string, x: number, y: number, h: number, z: number, w: number) {
  const q = new Part();
  letter(q, m, line, 0, 0, h, 0);
  let half = 0;
  for (let i = 0; i < q.pos.length; i += 3) half = Math.max(half, Math.abs(q.pos[i]));
  const k = Math.min(1.12, w / 2 / half);
  for (let i = 0; i < q.pos.length; i += 3) q.pos[i] *= k;
  p.add(q, x, y, z);
}

function entablature(p: Part) {
  const o = both(LOWER);
  p.run(o, [[0, 16.45], [0.05, 16.45], [0.05, 16.72], [0.09, 16.74], [0.09, 17.02], [0.14, 17.06], [0.22, 17.18], [0.22, 17.27], [0.03, 17.33], [0.03, 18.12]], STONE);
  // projecting parts; the upper steps span the strips, so they reach back to the wall
  const w = both(LOWER_WIDE);
  p.run(w, [[-0.7, 18.1], [0.06, 18.1], [0.06, 18.18], [0.18, 18.26], [0.27, 18.38], [0.27, 18.46], [0.6, 18.5], [0.6, 18.54], [0.66, 18.54], [0.66, 18.84], [0.7, 18.86], [0.78, 18.98], [0.86, 19.05], [0.86, 19.14], [0.89, 19.16]], STONE);
  p.run(w, [[0.89, 19.14], [0.9, 19.19], [0.2, 19.4], [-0.5, 19.42]], COPPER);
  const L: Mat = '#4c463c';
  const z = (i: number) => LOWER[i][1] + 0.036;
  // as it stands on the front, breaks and all; small letters over the abbreviations
  const put = (s: string, x: number, face: number, fit: number, small: [string, number][] = []) => {
    p.detail(0.09, () => {
      narrow(p, L, s, x, 17.44, 0.46, face, fit);
      for (const [t, e] of small) letter(p, L, t, x + e, 17.95, 0.1, face);
    });
  };
  put('DEO', -11.62, z(1), 1.2);
  put('MAG.MAG.', -9.7, z(3), 2.25, [['NO', -0.2], ['NAE', 0.95]]);
  put('MAT.', -7.27, z(7), 1.15, [['RI', 0.32]]);
  put('ROS.MARIAE', -5.76, z(9), 1.58, [['RY', -0.45]]);
  put('D D', -3.75, z(13), 1.0);
  put('DOMIN.CATHAR.OMN.SS.EP', 0, z(15), 5.7, [['CO', -1.3], ['SEN', 0.65], ['B', 2.0]]);
  put('EXRVV', 3.75, z(13), 1.2, [['HOC', -0.3], ['TVM', 0.35]]);
  put('VRB.PM', 5.76, z(9), 1.45, [['VIII', 0.1]]);
  put('FERD.', 7.27, z(7), 1.15, [['II', 0.2]]);
  put('REMP.XNA', 9.7, z(3), 2.2, [['IMP', -0.8]]);
  put('GVB', 11.62, z(1), 1.05);
}

/** half width of the opening with the balusters */
const BAL = 1.0;

function attic(p: Part) {
  // pedestals below the pilasters of the upper storey and the statues
  const half: Pt2[] = [[-11.95, -1.5], [-11.95, 0.12], [-10.45, 0.12], [-10.45, -0.12], [-8.1, -0.12], [-8.1, 0.18], [-7.05, 0.18], [-7.05, 0.38], [-6.0, 0.38], [-6.0, 0.12], [-3.95, 0.12], [-3.95, 0.52], [-2.45, 0.52], [-2.45, 0.2], [-1.85, 0.2], [-1.85, 0.36], [-BAL, 0.36], [-BAL, 0.1]];
  const o = both(half);
  o.slice(0, -1).forEach((a, i) => {
    const b = o[i + 1];
    if (Math.abs(b[0] - a[0]) < 0.01) return p.on(a, b, (q, len) => q.flat(STONE, 0, len, 19.3, 21.2, 0, 0.93));
    if (a[0] === -BAL) return;
    hewn(p, a[0], b[0], 19.3, 21.2, a[1]);
  });
  const [l, r] = [half.slice(0, -1), both(half).slice(half.length + 1)];
  for (const q of [l, r]) p.run(q, [[0.11, 19.3], [0.11, 19.62], [0.07, 19.7], [0.02, 19.76], [0, 19.8]], STONE);
  p.run(o, [[0, 21], [0.05, 21.03], [0.05, 21.09], [0.1, 21.14], [0.17, 21.2], [0.17, 21.32], [0.22, 21.36], [0.24, 21.42]], STONE);
  p.run(o, [[0.24, 21.41], [0.25, 21.45], [0, 21.52], [-0.45, 21.53]], COPPER);
  // balusters below the window
  p.box(STONE, -BAL, BAL, 19.3, 20.0, -0.3, 0.34);
  p.flat(SHADE, -BAL, BAL, 20, 21.1, -0.28, 0.6);
  for (const s of S) p.quad(STONE, [s * BAL, 19.3, s > 0 ? 0.36 : -0.3], [s * BAL, 19.3, s > 0 ? -0.3 : 0.36], [s * BAL, 21.2, s > 0 ? -0.3 : 0.36], [s * BAL, 21.2, s > 0 ? 0.36 : -0.3], 0.8);
  for (let i = 0; i < 5; i++) p.lathe(STONE, ([[0.1, 0], [0.1, 0.08], [0.05, 0.13], [0.06, 0.18], [0.115, 0.32], [0.12, 0.42], [0.08, 0.58], [0.045, 0.74], [0.05, 0.82], [0.09, 0.86], [0.1, 0.92], [0.1, 1]] as Pt2[]).map(([a, b]): Pt2 => [a, 20 + b * 1.05]), -0.8 + i * 0.4, 0.14, 10);
}

// ------------------------------------------------------------ upper storey

function upper(p: Part) {
  const o = both(UPPER);
  o.slice(0, -1).forEach((a, i) => {
    const b = o[i + 1];
    if (Math.abs(b[0] - a[0]) < 0.01) return p.on(a, b, (q, len) => (len > 1 ? hewn(q, 0, len, 21.4, 28, 0) : q.flat(STONE, 0, len, 21.4, 28, 0, 0.94)));
    const w = b[0] - a[0];
    if (w < 1.5) return hewn(p, a[0], b[0], 21.4, 28, a[1]);
    if (w < 3) {
      const x = Math.sign(a[0]) * 5.0;
      const n: Win = { x, w: 1.25, lo: 23.1, hi: 26.0, arch: true };
      p.wall(PLASTER, a[0], b[0], 22.6, 27.62, [n], a[1], 0.1);
      hewn(p, a[0], b[0], 21.4, 22.6, a[1]);
      hewn(p, a[0], b[0], 27.62, 28, a[1]);
      return upperNiche(p, n, a[1]);
    }
    const g: Win = { x: 0, w: 2.05, lo: 21.5, hi: 24.35, arch: true };
    p.wall(PLASTER, a[0], b[0], 21.4, 27.1, [g], a[1], 0.1);
    hewn(p, a[0], b[0], 27.1, 28, a[1]);
    p.box(STONE, a[0], b[0], 27.1, 27.2, a[1], a[1] + 0.05);
    window(p, g, a[1]);
  });
  // strips along the flanks of the pilasters, bases
  for (const q of [both(UPPER_WIDE)]) p.run(q, [[0.1, 21.5], [0.1, 21.78], [0.06, 21.84], [0.03, 21.9], [0, 21.94]], STONE);
  for (const s of S) tassels(p, s * 2.975, 27.94, 0.46);
  const w = both(UPPER_WIDE);
  p.run(w, [[-0.4, 27.92], [0.05, 27.92], [0.05, 28.02], [0.1, 28.08], [0.1, 28.12], [0.04, 28.14], [0.04, 28.5], [0.12, 28.56], [0.16, 28.62], [0.52, 28.64], [0.52, 28.7], [0.6, 28.7], [0.6, 28.9], [0.66, 28.94], [0.76, 29.06], [0.8, 29.08], [0.8, 29.14]], STONE);
  p.run(w, [[0.8, 29.13], [0.81, 29.17], [0, 29.27], [-0.4, 29.27]], COPPER);
  // brackets below the slab
  for (const [a, b, z, n] of [[-7.75, -7.05, 0.12, 1], [-7.05, -3.95, 0.32, 4], [-3.95, -2.5, 0.48, 2], [-2.5, 2.5, 0.18, 6], [2.5, 3.95, 0.48, 2], [3.95, 7.05, 0.32, 4], [7.05, 7.75, 0.12, 1]]) for (let i = 0; i < n; i++) bracket(p, a + ((i + 0.5) * (b - a)) / n, 28.64, z + 0.04);
  for (const s of S) p.on(s < 0 ? [-7.75, -1.35] : [7.75, 0.12], s < 0 ? [-7.75, 0.12] : [7.75, -1.35], (q) => { for (const x of [0.4, 1.1]) bracket(q, x, 28.64, 0.04); });
}

const bracket = (p: Part, x: number, top: number, z: number) => {
  p.box(STONE, x - 0.12, x + 0.12, top - 0.24, top, z, z + 0.42);
  p.quad(STONE, [x - 0.12, top - 0.24, z + 0.42], [x + 0.12, top - 0.24, z + 0.42], [x + 0.12, top - 0.12, z + 0.47], [x - 0.12, top - 0.12, z + 0.47]);
  p.box(STONE, x - 0.15, x + 0.15, top - 0.08, top, z, z + 0.48);
};

/** cloth with four tassels, triangles below */
function tassels(p: Part, x: number, y: number, z: number) {
  p.box(CARVED, x - 0.38, x + 0.38, y - 0.14, y - 0.02, z, z + 0.1);
  for (let i = 0; i < 4; i++) {
    const c = x + (i - 1.5) * 0.19;
    p.lathe(CARVED, [[0.03, y - 1.18], [0.085, y - 1.08], [0.05, y - 0.86], [0.085, y - 0.74], [0.09, y - 0.62], [0.045, y - 0.46], [0.08, y - 0.36], [0.09, y - 0.26], [0.04, y - 0.12]], c, z + 0.07, 8);
  }
  p.box(CARVED, x - 0.4, x + 0.4, y - 1.3, y - 1.2, z, z + 0.12);
  for (const s of S) p.prism(CARVED, s < 0 ? [[x - 0.36, y - 1.52], [x - 0.02, y - 1.52], [x - 0.19, y - 1.3]] : [[x + 0.02, y - 1.52], [x + 0.36, y - 1.52], [x + 0.19, y - 1.3]], z, z + 0.08);
  p.box(CARVED, x - 0.4, x + 0.4, y - 1.58, y - 1.51, z, z + 0.1);
}

function upperNiche(p: Part, o: Win, z: number) {
  const { x } = o;
  hollow(p, STONE, o, z - 0.1, 0.6);
  p.detail(0.05, () => { for (const [a, b, c, d] of [[-0.98, 0.98, 27.5, 27.56], [-0.98, 0.98, 22.62, 22.66], [-0.98, -0.94, 22.66, 27.5], [0.94, 0.98, 22.66, 27.5]]) p.box(STONE, x + a, x + b, c, d, z, z + 0.04); });
  const k = z + 0.07;
  p.wall(STONE, x - 0.86, x + 0.86, 22.75, 26.2, [o], k, 0.17);
  for (const s of S) {
    p.quad(STONE, [x + s * 0.86, 22.75, s > 0 ? k : z], [x + s * 0.86, 22.75, s > 0 ? z : k], [x + s * 0.86, 26.2, s > 0 ? z : k], [x + s * 0.86, 26.2, s > 0 ? k : z], 0.92);
    p.box(STONE, x + s * 0.79 - 0.05, x + s * 0.79 + 0.05, 22.85, 26.1, k, k + 0.05);
    p.box(STONE, x + s * 0.67 - 0.045, x + s * 0.67 + 0.045, 23.0, 25.37, k, k + 0.04);
    carve(p, CARVED, [boss([x + s * 0.66, 25.92, k + 0.03], 0.1, 0.1), curl(x + s * 0.66, 25.92, k + 0.02, 0.13, 0, s * 1.0, 0.03)]);
    carve(p, CARVED, [curl(x + s * 0.92, 26.62, z + 0.24, 0.12, s > 0 ? Math.PI : 0, -s * 1.2, 0.05), curl(x + s * 0.42, 26.68, z + 0.2, 0.13, s > 0 ? 0 : Math.PI, s * 1.2, 0.05, [[x + s * 0.86, 26.56, z + 0.2], [x + s * 0.7, 26.62, z + 0.2]])]);
  }
  p.arc(STONE, x, 25.375, 0.625, 0.715, k, k + 0.04, 0, Math.PI, 14);
  p.box(STONE, x - 0.75, x + 0.75, 22.92, 23.02, z, k + 0.12);
  p.box('metal#7fa08f', x - 0.66, x + 0.66, 23.06, 23.12, z - 0.1, k + 0.12);
  // keystone, straight cornice, shell between scrolls
  scroll(p, CARVED, x, 25.85, 26.2, k, 0.16, 0.24);
  p.run([[x - 0.86, z], [x - 0.86, z + 0.07], [x + 0.86, z + 0.07], [x + 0.86, z]], [[0, 26.18], [0.04, 26.2], [0.06, 26.28], [0.16, 26.32], [0.16, 26.4], [0.21, 26.46], [0, 26.5]], STONE);
  carve(p, CARVED, shell(x, 26.6, z + 0.14, 0.32));
  pedestal(p, x, 23.1, z - 0.3, 0.6, 0.36);
}

/** big window with its hood, leaded panes behind iron bars */
function window(p: Part, o: Win, z: number) {
  const r = o.w / 2;
  const top = o.hi - r;
  const k = z + 0.12;
  // stone frame, its inner edge splayed
  p.wall(STONE, -1.72, 1.72, 21.5, 25.15, [o], k, 0.5);
  for (const s of S) p.quad(STONE, [s * 1.72, 21.5, s > 0 ? k : z], [s * 1.72, 21.5, s > 0 ? z : k], [s * 1.72, 25.15, s > 0 ? z : k], [s * 1.72, 25.15, s > 0 ? k : z], 0.92);
  p.arc(STONE, 0, top, r + 0.05, r + 0.2, k, k + 0.07, 0, Math.PI, 18);
  for (const s of S) p.box(STONE, s * (r + 0.125) - 0.075, s * (r + 0.125) + 0.075, 21.5, top, k, k + 0.07);
  const g = k - 0.4;
  p.pane(o, g, '#4d4f4c', 1, 1, 0.05, '#4e575a');
  p.detail(0.05, () => {
    // small round panes in lead, saddle bars before them
    for (let y = 21.72; y < o.hi - 0.1; y += 0.24) { const w = y > top ? Math.sqrt(Math.max(0, r * r - (y - top) ** 2)) : r; p.box('#3c3e3c', -w, w, y - 0.016, y + 0.016, g, g + 0.05); }
    for (const x of [-0.36, 0.36]) p.box('#3c3e3c', x - 0.02, x + 0.02, 21.5, top + Math.sqrt(r * r - x * x), g, g + 0.06);
    for (let i = 1; i < 16; i++) { const x = -r + (o.w * i) / 16; const h = top + Math.sqrt(r * r - x * x); p.flat('#6a7070', x - 0.006, x + 0.006, 21.55, h, g + 0.012); }
  });
  for (const s of S) {
    // corbel pilasters: capital with fruit, fluted block, drops
    const x = s * 1.98;
    p.box(STONE, x - 0.3, x + 0.3, 21.5, 23.15, z, z + 0.08);
    p.box(STONE, x - 0.3, x + 0.3, 24.55, 25.1, z, z + 0.24);
    p.box(CARVED, x - 0.34, x + 0.34, 24.98, 25.12, z, z + 0.32);
    p.box(CARVED, x - 0.33, x + 0.33, 24.5, 24.58, z, z + 0.28);
    carve(p, CARVED, [...[-0.2, 0, 0.2].map((e) => boss([x + e, 24.78, z + 0.27], 0.09, 0.09)), ...[-0.1, 0.1].map((e) => boss([x + e, 24.9, z + 0.27], 0.07, 0.07)), curl(x - 0.26, 24.84, z + 0.27, 0.1, Math.PI, -1.2, 0.03), curl(x + 0.26, 24.84, z + 0.27, 0.1, 0, 1.2, 0.03)]);
    scroll(p, STONE, x, 23.65, 24.5, z, 0.3, 0.46);
    for (const e of [-0.14, 0, 0.14]) p.lathe(CARVED, [[0, 23.35], [0.045, 23.45], [0.03, 23.66]], x + e, z + 0.1, 6);
    p.box(CARVED, x - 0.24, x + 0.24, 23.66, 23.72, z, z + 0.2);
    // wings and hanging fruit on either side of the angel's head
    const wing: Strand[] = [];
    for (let i = 0; i < 6; i++) wing.push(spray([[s * 0.16, 24.86 + 0.02 * i, k + 0.12], [s * (0.42 + 0.05 * i), 24.98 - 0.04 * i, k + 0.16], [s * (0.72 + 0.06 * i), 24.92 - 0.1 * i + 0.012 * i * i, k + 0.1], [s * (0.86 + 0.02 * i), 24.8 - 0.09 * i, k + 0.06]], 0.055));
    carve(p, CARVED, wing);
    carve(p, CARVED, festoon(s > 0 ? 0.42 : -1.3, s > 0 ? 1.3 : -0.42, 24.66, k + 0.1, 0.2, 0.12, 0.42));
  }
  carve(p, CARVED, visage(0, 24.84, k + 0.14, 0.21));
  // entablature broken forward over the corbels, curved gable covered with copper
  const path: Pt2[] = both([[-2.3, z], [-2.3, z + 0.3], [-1.66, z + 0.3], [-1.66, z + 0.14]]);
  p.run(path, [[0, 25.1], [0.03, 25.12], [0.03, 25.24], [0.06, 25.26], [0.02, 25.3], [0.02, 25.44], [0.1, 25.5], [0.22, 25.52], [0.22, 25.6], [0.28, 25.66], [0, 25.7]], STONE);
  gableArc(p, 0, 25.66, 2.55, 0.92, z, z + 0.58, 0.19, COPPER);
  // cloth with a coat between ribbons in the gable
  p.box(CARVED, -0.2, 0.2, 25.92, 26.22, z + 0.06, z + 0.16);
  carve(p, CARVED, S.flatMap((s) => [
    { pts: [[s * 0.2, 26.18, z + 0.12], [s * 0.55, 25.98, z + 0.18], [s * 0.95, 26.02, z + 0.16], [s * 1.25, 25.96, z + 0.1]] as V3[], r: [0.04, 0.09, 0.07, 0] },
    { pts: [[s * 0.22, 26.0, z + 0.12], [s * 0.6, 25.84, z + 0.16], [s * 1.05, 25.84, z + 0.12]] as V3[], r: [0.03, 0.07, 0] },
  ]));
}

// ------------------------------------------------------------ gable with shield, vases and the patriarchal cross

const APEX = 32.2;
const EDGE = 8.55;
/** underside of the raking cornice at x */
const slope = (x: number) => 29.24 + ((APEX - 29.24) * (EDGE - Math.abs(x))) / EDGE;

function gable(p: Part) {
  // field, its middle part stands forward with the cornice below
  p.prism(STONE, [[-7.75, 29.1], [7.75, 29.1], [7.75, slope(7.75) + 0.1], [0, slope(0) + 0.1], [-7.75, slope(7.75) + 0.1]], -1.3, 0.14);
  p.prism(STONE, [[-3.95, 29.1], [3.95, 29.1], [3.95, slope(3.95) + 0.05], [0, slope(0) + 0.08], [-3.95, slope(3.95) + 0.05]], 0.1, 0.24);
  p.prism(STONE, [[-2.5, 29.1], [2.5, 29.1], [2.5, slope(2.5)], [0, slope(0)], [-2.5, slope(2.5)]], 0.2, 0.2 + 0.001);
  const prof = (z: number, up = 0): Pt2[] => [[z, -0.12 + up], [z + 0.1, -0.06 + up], [z + 0.16, 0.02 + up], [z + 0.5, 0.04 + up], [z + 0.6, 0.04 + up], [z + 0.6, 0.24 + up], [z + 0.7, 0.34 + up], [z + 0.8, 0.42 + up], [z + 0.8, 0.48 + up], [z + 0.82, 0.5 + up]];
  for (const s of S) {
    const at = (x: number): Pt2 => [s * x, slope(x)];
    const parts: [number, number, number, number][] = [[EDGE + 0.02, 3.98, 0.3, 0], [3.98, 0, 0.46, 0.02]];
    for (const [a, b, z, up] of parts) {
      rake(p, STONE, at(a), at(b), prof(z - 0.16, up), -1.4);
      rake(p, COPPER, at(a + (up ? 0.03 : 0.05)), at(b), [[z + 0.68, 0.49 + up], [z + 0.7, 0.53 + up], [-1.45, 0.55 + up]]);
      // brackets stand upright below the sloping slab
      const n = Math.round((a - b) / 0.92);
      for (let i = 0; i < n; i++) {
        const x = b + ((i + 0.5) * (a - b)) / n;
        if (x > 7.4) continue;
        const [l, r] = [s * x - 0.12, s * x + 0.12];
        const [yl, yr] = [slope(l), slope(r)];
        p.prism(STONE, [[l, yl - 0.2 + up], [r, yr - 0.2 + up], [r, yr + 0.05 + up], [l, yl + 0.05 + up]], z - 0.16, z + 0.3);
      }
    }
    // end of the slab at the eaves
    p.box(STONE, Math.min(s * 7.7, s * (EDGE + 0.02)), Math.max(s * 7.7, s * (EDGE + 0.02)), 29.1, 29.27, -1.35, 0.9);
    vase(p, s * 6.55, slope(6.55) + 0.45, -0.45);
    // scroll under the end of the cornice
    p.on(s < 0 ? [-7.75, -1.2] : [7.75, 0], s < 0 ? [-7.75, 0] : [7.75, -1.2], (q, len) => q.box(STONE, 0, len, 27.1, 27.95, 0, 0.06));
    volute(p, STONE, s * 8.02, 27.62, -0.1, 0.34, s, 0.16, 1.8);
    p.arc(STONE, s * 8.02, 27.62, 0, 0.335, -1.0, 0, 0, Math.PI * 2, 18);
    p.box(STONE, Math.min(s * 7.7, s * 8.0), Math.max(s * 7.7, s * 8.0), 27.7, 27.96, -1, -0.02);
  }
  shield(p, 0.24);
  cross(p);
}

function shield(p: Part, z: number) {
  const y = 30.5;
  const ring = (rx: number, ry: number, n = 32) => Array.from({ length: n }, (_, i): Pt2 => { const a = (i / n) * 2 * Math.PI; return [Math.cos(a) * rx, y + Math.sin(a) * ry]; });
  p.prism(CARVED, ring(0.66, 0.92), z - 0.05, z + 0.16);
  p.prism('#c4b9a2', ring(0.52, 0.77), z, z + 0.165);
  const list: Strand[] = [];
  // rope round the oval
  const o = ring(0.6, 0.85, 34);
  o.forEach(([u, v]) => list.push(boss([u, v, z + 0.17], 0.06, 0.06)));
  for (const s of S) {
    list.push(
      curl(s * 0.78, y + 0.8, z + 0.12, 0.27, s > 0 ? Math.PI : 0, -s * 1.3, 0.09),
      curl(s * 0.68, y - 0.86, z + 0.12, 0.21, s > 0 ? Math.PI : 0, s * 1.2, 0.08),
      { pts: [[s * 0.9, y + 0.6, z + 0.05], [s * 0.95, y + 0.1, z + 0.12], [s * 0.85, y - 0.4, z + 0.1], [s * 0.58, y - 0.85, z + 0.05]], r: [0.07, 0.1, 0.09, 0.05] },
      spray([[s * 0.4, y - 0.98, z + 0.05], [s * 0.2, y - 1.14, z + 0.12], [s * 0.02, y - 1.26, z + 0.04]], 0.1),
      // cords with tassels
      { pts: [[s * 1.02, y + 0.7, z + 0.05], [s * 1.18, y + 0.2, z + 0.08], [s * 1.1, y - 0.3, z + 0.08], [s * 1.14, y - 0.7, z + 0.04]], r: [0.035, 0.04, 0.04, 0.03] },
      { pts: [[s * 1.14, y - 0.68, z + 0.05], [s * 1.14, y - 0.8, z + 0.07], [s * 1.14, y - 1.02, z + 0.05]], r: [0.03, 0.08, 0.06] },
      // crossed keys on the shield
      { pts: [[-s * 0.3, y - 0.42, z + 0.2], [s * 0.28, y + 0.4, z + 0.2]], r: [0.035, 0.035] },
      curl(-s * 0.35, y - 0.5, z + 0.2, 0.085, 0, s, 0.025),
      { pts: [[s * 0.16, y + 0.32, z + 0.2], [s * 0.05, y + 0.42, z + 0.2]], r: [0.045, 0.045] },
      { pts: [[s * 0.22, y + 0.4, z + 0.2], [s * 0.12, y + 0.5, z + 0.2]], r: [0.045, 0.045] },
    );
  }
  carve(p, CARVED, list);
  // papal tiara: three crowns and a small orb
  p.lathe(CARVED, [[0.27, y + 0.92], [0.33, y + 1.02], [0.29, y + 1.06], [0.31, y + 1.2], [0.35, y + 1.24], [0.29, y + 1.28], [0.27, y + 1.4], [0.3, y + 1.44], [0.22, y + 1.48], [0.13, y + 1.6], [0, y + 1.66]], 0, z + 0.14, 14);
  p.ball(CARVED, [0, y + 1.7, z + 0.14], 0.06, 8);
  for (const s of S) carve(p, CARVED, festoon(s > 0 ? 1.3 : -2.75, s > 0 ? 2.75 : -1.3, 29.92, z + 0.1, 0.2, 0.24, 0.3));
}

/** stone vase with a flame on its own pedestal above the slope */
function vase(p: Part, x: number, y: number, z: number) {
  const o: Pt2[] = [[x - 0.46, z - 0.46], [x - 0.46, z + 0.46], [x + 0.46, z + 0.46], [x + 0.46, z - 0.46]];
  p.run(o, [[0, y - 1], [0, y + 0.72], [0.05, y + 0.76], [0.14, y + 0.86], [0.14, y + 0.96], [-0.12, y + 1.14]], STONE, true);
  p.volume([[x - 0.34, z - 0.34], [x - 0.34, z + 0.34], [x + 0.34, z + 0.34], [x + 0.34, z - 0.34]], y, y + 1.14, STONE, null);
  const v = y + 1.12;
  p.lathe(STONE, [[0.3, v], [0.3, v + 0.08], [0.13, v + 0.18], [0.12, v + 0.28], [0.2, v + 0.34], [0.5, v + 0.5], [0.62, v + 0.68], [0.6, v + 0.8], [0.42, v + 0.98], [0.24, v + 1.06], [0.15, v + 1.18], [0.17, v + 1.32], [0.24, v + 1.42], [0.18, v + 1.46]], x, z, 22);
  const list: Strand[] = [];
  for (let i = 0; i < 5; i++) { const a = i * 1.2566; const [c, s] = [Math.cos(a), Math.sin(a)]; list.push(spray([[x + c * 0.1, v + 1.4, z + s * 0.1], [x + c * 0.2, v + 1.58, z + s * 0.2], [x + c * 0.12, v + 1.74, z + s * 0.12], [x + c * 0.2, v + 1.98 - 0.05 * i, z + s * 0.2]], 0.1)); }
  carve(p, STONE, list, 1, true);
}

function cross(p: Part) {
  const [y, z] = [APEX + 0.3, -0.35];
  const o: Pt2[] = [[-0.62, z - 0.55], [-0.62, z + 0.55], [0.62, z + 0.55], [0.62, z - 0.55]];
  p.run(o, [[0.06, y - 0.6], [0.06, y + 0.3], [0, y + 0.36], [0, y + 0.95], [0.05, y + 1], [0.17, y + 1.1], [0.17, y + 1.2], [-0.2, y + 1.32]], STONE, true);
  p.volume([[-0.42, z - 0.35], [-0.42, z + 0.35], [0.42, z + 0.35], [0.42, z - 0.35]], y, y + 1.32, STONE, null);
  p.lathe(STONE, [[0.42, y + 1.3], [0.4, y + 1.42], [0.24, y + 1.56], [0.1, y + 1.62], [0.06, y + 1.7]], 0, z, 16);
  const B: Mat = '#b9a77d';
  const [h, t] = [y + 1.6, 37.55];
  p.limb(B, [0, h, z], [0, t, z], 0.07, 0.055, 8);
  p.ball(B, [0, t + 0.05, z], 0.1, 8);
  for (const [v, w] of [[t - 1.15, 1.0], [t - 0.45, 0.65]]) {
    p.limb(B, [-w, v, z], [w, v, z], 0.05, 0.05, 8);
    for (const s of S) { p.ball(B, [s * w, v, z], 0.09, 8); p.ball(GOLD, [s * (w - 0.14), v, z], 0.065, 6); }
  }
  // stay towards the roof
  p.limb(IRON, [0, t - 1.6, z], [0, 33.2, z - 2.6], 0.018, 0.018, 4);
}

// ------------------------------------------------------------ scrolls beside the upper storey, pedestals of the two saints

function wing(p: Part, s: 1 | -1) {
  const [cx, cy, r] = [9.12, 22.68, 1.16];
  const from = Math.PI * 0.6;
  const ring = Array.from({ length: 25 }, (_, i): Pt2 => { const a = -Math.PI / 2 + ((from + Math.PI / 2) * i) / 24; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
  const curve = rounded([[8.5, 24.12], [8.18, 24.5], [7.92, 25.1], [7.78, 25.9], [7.72, 26.7]], false, 5);
  const o: Pt2[] = [[7.7, 21.45], [cx, 21.45], ...ring, [8.5, 23.86], ...curve];
  const flip = (l: Pt2[]): Pt2[] => (s > 0 ? l : l.map(([x, y]): Pt2 => [-x, y]).reverse());
  const out = flip(o);
  slab(p, STONE, out, -0.85, 0.06, (z) => shape(p, STONE, out, z));
  // back of the slab
  const b = out.map(([x, y]): Pt2 => [-x, y]).reverse();
  p.on([1, -0.85], [-1, -0.85], (q) => shape(q, STONE, b.map(([x, y]): Pt2 => [x + 1, y]), 0));
  // copper on the curve
  const lid = flip([...ring.slice(8), [8.5, 23.86], ...curve]);
  p.curve(() => { for (let i = 0; i + 1 < lid.length; i++) { const [a, c] = s > 0 ? [lid[i + 1], lid[i]] : [lid[i + 1], lid[i]]; p.quad(COPPER, [a[0], a[1] + 0.03, 0.1], [c[0], c[1] + 0.03, 0.1], [c[0], c[1] + 0.03, -0.89], [a[0], a[1] + 0.03, -0.89]); p.quad(COPPER, [a[0], a[1] - 0.03, 0.1], [c[0], c[1] - 0.03, 0.1], [c[0], c[1] + 0.03, 0.1], [a[0], a[1] + 0.03, 0.1]); } });
  // the rolled band, its eye and the acanthus spray that fills the corner
  const at = (l: Pt2[]) => l.map(([x, y]): Pt2 => [s * x, y]);
  const roll = at(spiral(cx, cy, r - 0.1, 0.25, -2.3, 60));
  strip(p, STONE, roll, roll.map((_, i) => 0.2 - i * 0.0018), 0.06, 0.1);
  p.ball(STONE, [s * cx, cy, 0.08], [0.2, 0.16, 0.14], 14);
  const edge = at(smooth([[8.62, 23.76], [8.32, 24.16], [8.02, 24.62], [7.9, 25.4], [7.84, 26.4]], 5));
  strip(p, STONE, edge, edge.map(() => 0.09), 0.06, 0.06);
  const list: Strand[] = [{ pts: [[s * 7.95, 22.5, 0.08], [s * 7.98, 23.1, 0.16], [s * 8.1, 23.7, 0.14], [s * 8.02, 24.3, 0.06]], r: [0.05, 0.08, 0.06, 0] }];
  for (let i = 0; i < 6; i++) for (const e of S) {
    const y = 22.6 + i * 0.27;
    const x = 7.96 + i * 0.022;
    const l = (e > 0 ? 0.4 : 0.2) * (1 - i * 0.09);
    list.push(spray([[s * x, y, 0.1], [s * (x + e * l * 0.6), y + 0.12, 0.17], [s * (x + e * l), y + 0.32, 0.12], [s * (x + e * l * 0.85), y + 0.44, 0.06]], 0.085));
  }
  carve(p, CARVED, list);
  // pedestal with the saint's name
  const x = s * 11.15;
  const g: Pt2[] = [[x - 0.6, -0.95], [x - 0.6, 0.12], [x + 0.6, 0.12], [x + 0.6, -0.95]];
  p.run(g, [[0.1, 21.5], [0.1, 21.72], [0.04, 21.8], [-0.03, 21.86], [-0.05, 22.6], [0, 22.66], [0.09, 22.72], [0.09, 22.82], [-0.06, 22.9], [-0.06, 23.0]], STONE, true);
  p.volume([[x - 0.54, -0.89], [x - 0.54, 0.06], [x + 0.54, 0.06], [x + 0.54, -0.89]], 21.5, 23.0, STONE, null);
  letter(p, '#6d6456', s < 0 ? 'S.ALBERTVS' : 'S.THOMAS', x, 22.34, 0.13, 0.085, 0.9);
  letter(p, '#6d6456', s < 0 ? 'MAGNVS' : 'AQVINAS', x, 22.12, 0.13, 0.085, 0.66);
  p.volume([[x - 0.85, -1.5], [x - 0.85, 0.3], [x + 0.85, 0.3], [x + 0.85, -1.5]], 21.4, 21.53, 'metal#6f9c88', null);
}

/** plain rear of the front where it rises above the roofs */
function back(p: Part) {
  // the front stands wider than the aisles: its mouldings are cut off square where it ends, seen from the lane
  const foot: Pt2[] = [[0.2, 0.2], [0.33, 0.2], [0.33, 0.62], [0.27, 0.72], [0.2, 0.74], [0.2, 2.54], [0.27, 2.6], [0.27, 2.68], [0.37, 2.74], [0.37, 2.86], [0.22, 2.95], [0.22, 3.36], [0.27, 3.4], [0.31, 3.48], [0.31, 3.58], [0.27, 3.66], [0.2, 3.7], [0.2, 3.78], [0.12, 3.86], [0.11, 3.98], [0.16, 4.01], [0.18, 4.07], [0.15, 4.13], [0.08, 4.16], [0.06, 4.24], [0, 4.34]];
  const top: Pt2[] = [[0, 16.45], [0.05, 16.45], [0.05, 16.72], [0.09, 16.74], [0.09, 17.02], [0.14, 17.06], [0.22, 17.18], [0.22, 17.27], [0.03, 17.33], [0.03, 18.1], [0.06, 18.1], [0.06, 18.18], [0.18, 18.26], [0.27, 18.38], [0.27, 18.46], [0.6, 18.5], [0.66, 18.54], [0.66, 18.84], [0.7, 18.86], [0.78, 18.98], [0.86, 19.05], [0.86, 19.14], [0.89, 19.16], [0.2, 19.4]];
  p.on([12.3, -2], [-12.3, -2], (q) => {
    for (const s of S) {
      const at = (o: number, y: number): Pt2 => [s < 0 ? 24.6 + o : -o, y];
      shape(q, STONE, [at(-0.8, 0.2), ...foot.map(([o, y]) => at(o, y)), at(0, 16.45), ...top.slice(1).map(([o, y]) => at(o, y)), at(-0.8, 19.4)], 0);
    }
  });
  p.on([12.3, -1.6], [-12.3, -1.6], (q, len) => {
    q.flat(PLASTER, 0, len, 14, 19.4, 0, 0.95);
    q.box(COPPER, 0.35, len - 0.35, 21.4, 21.5, 0, 0.1);
    q.flat(PLASTER, 0.35, len - 0.35, 19.4, 21.45, 0.06, 0.95);
  });
  p.on([7.75, -1.35], [-7.75, -1.35], (q, len) => q.flat(PLASTER, 0, len, 21.4, 29.2, 0, 0.95));
  p.box(COPPER, -12.3, 12.3, 19.3, 19.44, -1.6, -0.2);
  p.box(COPPER, -11.95, 11.95, 21.44, 21.5, -1.55, 0);
  p.quad(STONE, [7.75, 29.1, -1.32], [-7.75, 29.1, -1.32], [0, slope(0) + 0.3, -1.32], [0, slope(0) + 0.3, -1.32]);
}
