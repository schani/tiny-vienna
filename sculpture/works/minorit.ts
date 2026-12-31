import { add, type V3 } from '../lib/math.ts';
import { human, type HumanOpt, type Joints } from '../lib/figure.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works, type Work } from '../lib/work.ts';
import { inChurch } from '../churchPlaces.ts';
import { mantle } from './peter-saints.ts';
import { lobedLeaf } from './saints.ts';

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const STONE = '#d3c4a3';

/** cloth over head and shoulders, the face free */
function veil(s: Sculpt, j: Joints, long = 0.3) {
  const h = j.head;
  const arc = (y: number, rx: number, rz: number, open: number, dz = 0): V3[] => range(9).map((i) => { const a = ((i / 8) * 2 - 1) * (180 - open) * (Math.PI / 180); return add(h, [-Math.sin(a) * rx, y, dz - Math.cos(a) * rz]); });
  s.detail(() => mantle(s, [arc(0.16, 0.03, 0.05, 20), arc(0.12, 0.1, 0.11, 45), arc(0.02, 0.122, 0.135, 62), arc(-0.12, 0.13, 0.13, 66, -0.01), arc(-long, 0.19, 0.12, 70, -0.02)], { folds: 6, amp: 0.012, top: 0.1, thick: 0.02 }), 0.024);
}

/** The octagonal foot of the carving sits on the leaf console. */
function foot(s: Sculpt) {
  s.tone = STONE;
  s.stack([
    { n: 8, r: 0.224, h: 0.009 },
    { n: 8, r: 0.222, r2: 0.201, h: 0.01 },
    { n: 8, r: 0.201, h: 0.019 },
    { n: 8, r: 0.201, r2: 0.218, h: 0.007 },
    { n: 8, r: 0.218, h: 0.007 },
  ], -0.032);
}

const metal = '#485951';

function ursula(s: Sculpt) {
  foot(s);
  // Three arrows fan out below the fist. The tips overlap above it.
  for (const i of [-1, 0, 1]) {
    s.at({ pos: [-0.109 + i * 0.009, 0.814, 0.2], rz: -5 + 6 * i }, () => {
      s.lathe([[0, -0.256], [0.004, -0.256], [0.004, 0.135], [0.014, 0.131], [0, 0.195]], metal, 12);
      for (const side of [-1, 1]) {
        s.block([side * 0.011, -0.19, 0], [0.019, 0.133, 0.005], metal);
        for (const j of range(12)) {
          s.block([side * 0.011, -0.246 + j * 0.01, 0.003], [0.023, 0.002, 0.002], metal, { rz: side * -26 });
        }
      }
    });
  }
}

function margaret(s: Sculpt) {
  foot(s);
  s.at({ pos: [-0.267, 0.706, 0.21], rz: 14 }, () => {
    s.block([0, 0.051, 0], [0.129, 0.014, 0.018], metal);
    s.lathe([[0, -0.069], [0.015, -0.069], [0.009, -0.059], [0.009, 0.054], [0, 0.054]], STONE, 16);
    s.piece(() => s.tube([[0, 0.05, 0], [0, 0.39, 0], [0, 0.448, 0]], [0.014, 0.009, 0.001], { m: metal, k: 0, squash: [[0, 0, 1], 0.37] }), 0.004);
  });
}

function philip(s: Sculpt) {
  foot(s);
  s.at({ pos: [0.231, 0.87, 0.163], rz: -7, ry: 8 }, () => {
    s.block([0, 0, 0], [0.048, 0.233, 0.165], STONE);
    for (const x of [-0.028, 0.028]) s.block([x, 0, 0], [0.009, 0.25, 0.174], STONE);
  });
}

/** The trefoils on the narrow crown of the mullion statue. */
function madonna(s: Sculpt) {
  foot(s);
  s.at({ pos: [-0.035, 1.214, -0.046] }, () => {
    s.lathe([[0.047, -0.011], [0.077, -0.005], [0.076, 0.008], [0.08, 0.026], [0.083, 0.029], [0.082, 0.034], [0.066, 0.034], [0.047, -0.011]], STONE, 48);
    s.piece(() => {
      for (const i of range(6)) {
        s.at({ ry: 60 * i }, () => {
          s.limb([0, 0.028, 0.075], [0, 0.051, 0.084], 0.009, 0.007, { k: 0.002 });
          for (const j of [-1, 0, 1]) s.ell([j * 0.021, j ? 0.05 : 0.055, 0.085], [0.017, 0.014, 0.011], { k: 0.003, rz: j * 33 });
        });
      }
    }, 0.003);
  });
}

function pierFoot(s: Sculpt) {
  s.at({ scale: 1.23 }, () => foot(s));
}

function annunciationMary(s: Sculpt) {
  pierFoot(s);
  s.at({ pos: [0.184, 0.999, 0.226], rz: 12, ry: -12 }, () => {
    s.block([0, 0, 0], [0.156, 0.128, 0.074], STONE);
    for (const z of [-0.042, 0.042]) s.block([0, 0, z], [0.17, 0.139, 0.012], STONE);
  });
}

/** Crucifixion over the mullion, mourning women left, the centurion's group right; origin at the lintel's middle */
function tympanum(s: Sculpt) {
  s.tone = STONE;
  s.nearTris = 36000;
  s.farTris = 2200;
  // crucified
  s.at({ pos: [0, 1.66, 0.17], scale: 0.67 }, () => {
    s.block([0, 0.95, 0.0], [0.11, 1.95, 0.09], STONE);
    s.block([0, 1.6, 0.0], [1.72, 0.1, 0.09], STONE);
    s.block([0.01, 1.87, 0.05], [0.42, 0.16, 0.07], STONE);
    s.piece(() => {
      const j = human(s, { dress: 'nude', tone: STONE, hair: 'long', beard: 'short', girth: 0.9, pelvis: [0.02, 0.86, 0.13], side: 3, head: { yaw: -10, pitch: 28, tilt: 10 }, handL: [0.76, 1.6, 0.09], handR: [-0.76, 1.6, 0.09], elbowL: [0, -1, 0.2], elbowR: [0, -1, 0.2], palmL: { palm: [0, 0, 1], dir: [1, 0.3, 0] }, palmR: { palm: [0, 0, 1], dir: [-1, 0.3, 0] }, footL: [0.03, 0.08, 0.13], footR: [-0.03, 0.07, 0.17], kneeL: [0.3, 0, 1], kneeR: [-0.1, 0, 1] });
      mantle(s, [[[-0.16, 0.98, 0.11], [0, 0.94, 0.25], [0.18, 1.0, 0.11]], [[-0.19, 0.82, 0.13], [0, 0.78, 0.28], [0.2, 0.84, 0.13]], [[-0.18, 0.66, 0.13], [0.02, 0.6, 0.25], [0.24, 0.62, 0.13]]], { folds: 6, amp: 0.025 });
      void j;
    }, 0.039);
  });
  const person = (x: number, k: number, ry: number, o: HumanOpt, z = 0.08, extra: (j: Joints) => void = () => {}) => s.at({ pos: [x * 1.04, 0.05, z], ry, scale: k * 1.14 }, () => s.piece(() => {
    s.tone = STONE;
    const j = human(s, { dress: 'robe', tone: STONE, girth: 0.92, headScale: 1.12, ...o });
    if (!o.dress) {
      mantle(s, [[[-0.22, 1.42, 0.06], [0, 1.34, 0.17], [0.22, 1.42, 0.06]], [[-0.28, 0.9, 0.12], [0, 0.84, 0.24], [0.28, 0.98, 0.12]], [[-0.27, 0.46, 0.12], [0, 0.4, 0.25], [0.29, 0.62, 0.12]]], { folds: 6, amp: 0.035 });
      mantle(s, [[[0.22, 1.1, 0.12], [0.3, 1.08, 0.02]], [[0.25, 0.7, 0.16], [0.34, 0.66, 0.02]], [[0.26, 0.34, 0.16], [0.35, 0.28, 0.02]]], { folds: 3, amp: 0.04 });
    }
    extra(j);
  }, 0.042));
  const halo = (j: Joints) => s.at({ pos: add(j.head, [0, 0.02, -0.1]), rx: 90 }, () => s.lathe([[0, -0.01], [0.2, -0.01], [0.21, 0.01], [0.19, 0.016], [0, 0.0]], STONE, 28));
  const fold: HumanOpt = { handR: [0.04, 1.14, 0.25], elbowR: [-1, -0.5, 0], handL: [-0.04, 1.08, 0.26], elbowL: [1, -0.5, 0] };
  person(-1.4, 0.6, 14, { female: true, hair: 'long', head: { yaw: 10, pitch: 10 }, ...fold }, 0.06, (j) => veil(s, j, 0.3));
  person(-1.14, 0.61, 6, { female: true, hair: 'long', head: { yaw: -6, pitch: 8 }, ...fold }, 0.05, (j) => { halo(j); veil(s, j, 0.4); });
  person(-0.86, 0.6, -8, { female: true, hair: 'long', side: 12, head: { yaw: -26, pitch: 20, tilt: -12 }, handR: [-0.34, 0.92, 0.2], handL: [0.36, 0.96, 0.16] }, 0.14, (j) => { halo(j); veil(s, j, 0.26); });
  person(-0.62, 0.6, -20, { female: true, hair: 'long', side: 6, head: { yaw: 24, pitch: 14 }, handR: [-0.2, 0.96, 0.26], handL: [0.12, 1.06, 0.26] }, 0.08, (j) => veil(s, j, 0.3));
  person(-0.4, 0.62, -14, { hair: 'curly', head: { yaw: -8, pitch: 10 }, handR: [-0.1, 1.3, 0.2], handL: [0.2, 1.0, 0.2] }, 0.03, halo);
  person(0.52, 0.58, 10, { female: true, hair: 'long', head: { yaw: 8, pitch: 6, tilt: 8 }, handR: [-0.08, 1.42, 0.16], elbowR: [-1, -0.8, 0.2], handL: [0.12, 1.02, 0.26] }, 0.07, (j) => veil(s, j, 0.3));
  person(0.82, 0.62, -4, { dress: 'cuirass', hair: 'short', beard: 'full', hat: 'helmet', head: { yaw: -16, pitch: -8 }, handR: [-0.4, 1.84, 0.12], elbowR: [-1, 0, 0.2], palmR: { palm: [0, 0, 1], dir: [-0.2, 1, 0], curl: 0.4 }, handL: [0.3, 1.02, 0.2], fistL: true, footL: [0.16, 0.07, 0.1] }, 0.12, () => s.limb([0.33, 0.04, 0.24], [0.32, 1.04, 0.24], 0.028, 0.034, { k: 0, squash: [[0, 0, 1], 0.5] }));
  person(1.08, 0.61, -8, { dress: 'cuirass', hair: 'short', hat: 'helmet', head: { yaw: -10, pitch: 2 }, handL: [0.24, 0.94, 0.2], handR: [-0.2, 1.1, 0.24], fistR: true }, 0.03, () => { s.limb([-0.2, 0.9, 0.12], [-0.2, 2.24, 0.02], 0.018, 0.018, { k: 0 }); s.sheet([[[-0.2, 2.16, 0.02], [0.02, 2.14, 0.03], [0.22, 2.18, 0.02]], [[-0.2, 1.98, 0.02], [0.02, 1.96, 0.03], [0.22, 2.0, 0.02]]], 0.02, { k: 0 }); });
  person(1.34, 0.6, -14, { hair: 'curly', head: { yaw: 14, pitch: 6 }, ...fold }, 0.08);
}

/** polygonal canopy of small gabled arches over a statue; origin on the wall at its lower edge, 0.7 high */
function canopy(s: Sculpt) {
  s.tone = STONE;
  s.nearTris = 8000;
  s.farTris = 120;
  s.stack([{ n: 6, r: 0.27, h: 0.05, m: STONE }], 0.62);
  s.stack([{ n: 6, r: 0.23, h: 0.42, m: STONE }], 0.2);
  s.piece(() => {
    for (const i of range(5)) {
      const a = ((i - 2) * 60 * Math.PI) / 180, R = 0.235, c: V3 = [Math.sin(a) * R, 0, Math.cos(a) * R], t: V3 = [Math.cos(a), 0, -Math.sin(a)];
      const p = (u: number, y: number, d = 0): V3 => [c[0] + t[0] * u + Math.sin(a) * d, y, c[2] + t[2] * u + Math.cos(a) * d];
      s.tube([p(-0.12, 0.02), p(-0.11, 0.16), p(-0.05, 0.25), p(0, 0.3)], 0.016, { k: 0.004 });
      s.tube([p(0.12, 0.02), p(0.11, 0.16), p(0.05, 0.25), p(0, 0.3)], 0.016, { k: 0.004 });
      for (const f of [-1, 1]) { s.tube([p(f * 0.1, 0.12), p(f * 0.05, 0.1), p(f * 0.045, 0.17)], 0.011, { k: 0.004 }); s.limb(p(f * 0.13, 0.2, 0.01), p(0, 0.5, 0.02), 0.013, 0.013, { k: 0.004 }); }
      s.limb(p(0.135, -0.02), p(0.135, 0.56), 0.02, 0.016, { k: 0.004 });
      s.limb(p(-0.135, -0.02), p(-0.135, 0.56), 0.02, 0.016, { k: 0.004 });
      for (const f of [-1, 1]) s.ball(p(f * 0.135, 0.58), 0.026, { k: 0.004 });
      s.ball(p(0, 0.53, 0.02), 0.03, { k: 0.006 });
      for (const f of [-1, 1]) for (const u of [0.35, 0.7]) s.ball(p(f * 0.13 * (1 - u), 0.2 + 0.3 * u, 0.035), 0.017, { k: 0.004 });
    }
  }, 0.022);
}
/** leaf console under a statue; origin on the wall at its top */
function console_(s: Sculpt) {
  s.tone = STONE;
  s.nearTris = 7000;
  s.farTris = 120;
  s.stack([{ n: 6, r: 0.22, h: 0.05, m: STONE }, { n: 6, r: 0.25, h: 0.05, m: STONE }], -0.1);
  s.lathe([[0, -0.52], [0.05, -0.5], [0.07, -0.44], [0.1, -0.3], [0.17, -0.1], [0, -0.1]], STONE, 16);
  s.piece(() => { for (const [y, n, r, L] of [[-0.18, 8, 0.16, 0.2], [-0.34, 7, 0.11, 0.17]]) for (const i of range(n)) { const a = (i / n) * 360; s.at({ pos: [Math.sin((a * Math.PI) / 180) * r, y, Math.cos((a * Math.PI) / 180) * r], ry: a, rx: 24 }, () => lobedLeaf(s, [0, 0, 0.02], L, 0)); } }, 0.022);
}
const CX = -2.24, SPRING = 5;
/** cross-flower of two tiers of four leaves on the stem x, y */
export function flower(s: Sculpt, y: number, x: number, k: number) {
  s.limb([x, y - 0.3 * k, 0], [x, y + 0.42 * k, 0], 0.05 * k, 0.04 * k, { k: 0.02 });
  s.ell([x, y + 0.47 * k, 0], [0.06 * k, 0.1 * k, 0.06 * k], { k: 0.02 });
  for (const [h, r, t] of [[0, 0.24, 0], [0.24, 0.17, 0.785]]) for (const i of range(4)) {
    const a = i * 1.571 + t, d = (u: number, v: number, e = 0): V3 => [x + (Math.sin(a) * u + Math.cos(a) * e) * k, y + (h + v) * k, (Math.cos(a) * u - Math.sin(a) * e) * k];
    s.tube([d(0.02, -0.06), d(r * 0.6, 0.05), d(r, 0.03), d(r * 1.12, -0.05)], [0.045 * k, 0.05 * k, 0.06 * k, 0.03 * k], { k: 0.015 });
    for (const f of [-1, 1]) s.tube([d(r * 0.5, 0.03), d(r * 0.8, 0.07, f * 0.09), d(r * 0.85, 0, f * 0.13)], [0.03 * k, 0.045 * k, 0.02 * k], { k: 0.012 });
  }
}
/** crockets climbing the outer arch, its finial, and the flowers of the two pinnacles; origin on the wall plane at the ground, 1.3 before it */
function crockets(s: Sculpt) {
  s.tone = STONE;
  s.nearTris = 22000;
  s.farTris = 700;
  const crocket = (p: V3, deg: number, m: number) => s.at({ pos: p, rz: deg, scale: 1.6 }, () => {
    // leaf creeping up the arch, its head curled over between two side lobes
    s.tube([[m * -0.16, 0.0, 0], [m * -0.04, 0.05, 0.02], [m * 0.04, 0.15, 0.02], [m * 0.13, 0.19, 0.03], [m * 0.18, 0.13, 0.05]], [0.035, 0.05, 0.05, 0.06, 0.045], { k: 0.015 });
    for (const f of [-1, 1]) {
      s.tube([[m * 0.02, 0.1, f * 0.03], [m * 0.02, 0.18, f * 0.1], [m * 0.07, 0.17, f * 0.16]], [0.035, 0.05, 0.025], { k: 0.015, squash: [[m, 0.4, 0], 0.6] });
      s.tube([[m * 0.1, 0.17, f * 0.03], [m * 0.19, 0.2, f * 0.09], [m * 0.24, 0.13, f * 0.11]], [0.03, 0.045, 0.02], { k: 0.012 });
    }
    for (const [x, y, u, v] of [[-0.02, 0.1, -0.1, 0.2], [0.03, 0.16, 0.01, 0.29], [0.1, 0.18, 0.14, 0.28], [0.15, 0.15, 0.27, 0.2], [0.02, 0.07, 0.13, 0.03]]) s.tube([[m * x, y, 0.03], [m * (x + u) * 0.5, (y + v) * 0.5 + 0.02, 0.075], [m * u, v, 0.04]], [0.03, 0.048, 0.026], { k: 0.01 });
    s.tube([[m * -0.34, 0.01, 0], [m * -0.22, 0.05, 0.03], [m * -0.12, 0.01, 0.04]], [0.02, 0.035, 0.02], { k: 0.015 });
  });
  s.piece(() => {
    const R = 4.4 - CX;
    const top = Math.acos(-CX / R);
    for (const f of [-1, 1]) for (const i of range(7)) { const a = 0.4 + (i / 7) * (top - 0.4); crocket([f * (CX + Math.cos(a) * R), SPRING + Math.sin(a) * R, 0], f * ((a * 180) / Math.PI - 90), -f); }
    flower(s, SPRING + Math.sqrt(R * R - CX * CX) + 0.5, 0, 1.7);
    for (const f of [-1, 1]) { flower(s, 12.3, f * 4.62, 1.25); for (const y of [11.4, 11.75, 12.05]) for (const i of range(4)) { const a = i * 1.571 + 0.785; s.ball([f * 4.62 + Math.sin(a) * (0.2 - (y - 11.4) * 0.13), y, Math.cos(a) * (0.2 - (y - 11.4) * 0.13) - 0.3], 0.055, { k: 0.02 }); } }
  }, 0.039);
}

const at = (x: number, y: number, z: number, ry = 0) => inChurch('minorit', x, y, z + 20.6, ry);
const place = 'Minoritenkirche';
const part = (id: string, name: string, about: string, p: ReturnType<typeof at>, build: Work['build'], also?: Array<ReturnType<typeof at> & { scale?: number }>): Work => ({ id: `minorit-${id}`, name, about, place, series: place, photo: 'minoriten', artist: '', year: 'um 1350', fixed: true, ...p, build, ...(also ? { also } : {}) });
/** jamb figures stand before the splay, x from the axis and z of each hollow */
export const JAMB: Array<[number, number]> = [[2.08, -0.02], [2.82, 0.46], [3.56, 0.94]];
const FOOT = 3.2;
const jamb = (i: number, f: number, y: number, d = 0): ReturnType<typeof at> => at(f * JAMB[i][0], y, JAMB[i][1] + d, -f * 24);
const spots: Array<ReturnType<typeof at>> = [at(0, 0, 0.12), ...[-1, 1].flatMap((f) => [0, 1, 2].map((i) => jamb(i, f, 0)))];
const on = (y: number) => { const [a, ...b] = spots.map((p) => ({ ...p, y })); return [a, b] as const; };
const [c0, c1] = on(4.55);
const [k0, k1] = on(FOOT);
const big = (y: number, scale: number) => [-1, 1].map((f) => ({ ...at(f * 4.62, y, 1.12), scale }));

export default works(
  part('tympanon', 'Kreuzigung', 'Relief over the west door: Christ on the cross, mourning women and the centurion.', at(0, 5.04, -0.3), tympanum),
  part('madonna', 'Madonna am Mittelpfeiler', 'Crowned Virgin with the child on the mullion.', at(0, FOOT, 0.14), madonna),
  part('johannes-ev', 'Johannes der Evangelist', 'Saint John with the chalice.', jamb(0, -1, FOOT), foot),
  part('taeufer', 'Johannes der Täufer', 'The Baptist with the lamb on a disc.', jamb(1, -1, FOOT), foot),
  part('apostel', 'Apostel Philippus', 'Saint Philip with book and cross.', jamb(2, -1, FOOT), philip),
  part('heilige', 'Heilige Ursula', 'Saint Ursula with arrows.', jamb(0, 1, FOOT), ursula),
  part('margarete', 'Heilige Margarete', 'Saint Margaret with sword and dragon.', jamb(1, 1, FOOT), margaret),
  part('philippus', 'Heilige Helena', 'Saint Helena with the cross.', jamb(2, 1, FOOT), foot),
  part('links', 'Erzengel Gabriel', 'The Annunciation, Gabriel on the left pier.', at(-4.62, 5.5, 1.12, 14), pierFoot),
  part('rechts', 'Maria', 'The Annunciation, Mary with a book on the right pier.', at(4.62, 5.5, 1.12, -14), annunciationMary),
  part('baldachin', 'Baldachine', 'Canopies over the figures of the portal.', c0, canopy, [...c1, ...big(7.7, 1.5)]),
  part('konsole', 'Konsolen', 'Leaf consoles under the figures of the portal.', k0, console_, [...k1, ...big(5.5, 1.3)]),
  part('krabben', 'Krabben und Kreuzblumen', 'Crockets and finials of the portal.', at(0, 0, 1.3), crockets),
);
