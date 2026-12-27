import { add, type V3 } from '../lib/math.ts';
import { human } from '../lib/figure.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works, type Work } from '../lib/work.ts';
import { onWall } from '../churchPlaces.ts';
import { apostle, mantle } from './peter-saints.ts';
import { lobedLeaf } from './saints.ts';

const STONE = '#bfb8ab';
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const near = (s: Sculpt, n: number, f: number) => { s.tone = STONE; s.nearTris = n; s.farTris = f; };

/** cloth garland hung between a and b, swelling toward its middle */
function festoon(s: Sculpt, a: V3, b: V3, sag: number, r: number) {
  const n = 11;
  const at = (u: number): V3 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + 0.05 * Math.sin(u * Math.PI)];
  s.tube(range(n).map((i) => at(i / (n - 1))), range(n).map((i) => r * (0.45 + 0.75 * Math.sin((i / (n - 1)) * Math.PI))), { k: 0.012 });
  for (const i of range(9)) for (const f of [-1, 1]) s.ball(add(at((i + 0.5) / 9), [0, f * r * 0.5, r * 0.55]), r * 0.48, { k: 0.01 });
}
/** hanging cluster of leaves */
function drop(s: Sculpt, p: V3, h: number, w: number) {
  for (const i of range(5)) {
    const y = -(i / 5) * h, k = 1 - i * 0.14;
    for (const f of [-1, 1]) s.tube([add(p, [0, y, 0.03]), add(p, [f * w * 0.32 * k, y - h * 0.1, 0.09]), add(p, [f * w * 0.5 * k, y - h * 0.26, 0.03])], [0.05, 0.075 * k, 0.025], { k: 0.012 });
    s.ball(add(p, [0, y - h * 0.12, 0.1]), 0.055 * k, { k: 0.012 });
  }
  s.tube([add(p, [0, -h * 0.8, 0.05]), add(p, [0, -h * 1.12, 0.04])], [0.06, 0.02], { k: 0.01 });
}
const spiral = (c: V3, r: number, from: number, turn: number): V3[] => range(18).map((i) => { const u = i / 17, a = from + turn * u * 7.2, q = r * (1 - 0.72 * u); return [c[0] + Math.cos(a) * q, c[1] + Math.sin(a) * q, c[2]]; });

/** scrolls, garlands and leaf drops about a chapel window; origin on the wall at the foot of the drops */
function windowOrnament(s: Sculpt) {
  near(s, 26000, 600);
  const Y = 4.5;
  s.piece(() => {
    for (const f of [-1, 1]) {
      drop(s, [f * 1.59, 5.6 - Y, 0.03], 0.75, 0.5);
      // shoulders
      s.tube([[f * 1.72, 7.35 - Y, 0.12], [f * 1.86, 7.75 - Y, 0.14], [f * 1.8, 8.3 - Y, 0.14], ...spiral([f * 1.72, 8.72 - Y, 0.14], 0.17, f > 0 ? -0.6 : 3.74, f)], 0.05, { k: 0.01 });
      s.tube([[f * 1.6, 9.02 - Y, 0.12], [f * 1.3, 9.2 - Y, 0.13], [f * 1.08, 9.6 - Y, 0.13], [f * 0.98, 10.05 - Y, 0.12]], 0.045, { k: 0.01 });
      // swags of the frieze and the apron
      festoon(s, [f * 0.24, 10.08 - Y, 0.16], [f * 0.86, 10.08 - Y, 0.14], 0.2, 0.06);
      festoon(s, [f * 0.12, 6.62 - Y, 0.15], [f * 0.78, 6.62 - Y, 0.15], 0.2, 0.06);
      festoon(s, [f * 0.78, 6.62 - Y, 0.15], [f * 1.36, 6.62 - Y, 0.15], 0.2, 0.06);
      drop(s, [f * 0.78, 6.6 - Y, 0.12], 0.32, 0.2);
      s.slab([f * 1.59, 6.3 - Y, 0.16], [0.36, 0.8, 0.12], 0.02);
      s.tube(spiral([f * 1.59, 6.5 - Y, 0.24], 0.13, 1.57, -f), 0.036, { k: 0.008 });
      s.tube([[f * 1.59, 6.32 - Y, 0.24], [f * 1.59, 6.1 - Y, 0.25], [f * 1.59, 5.94 - Y, 0.22]], [0.05, 0.07, 0.03], { k: 0.01 });
      // broken scroll hood of the upper pair
      s.tube([[f * 1.6, 13.02 - Y, 0.1], [f * 1.3, 13.1 - Y, 0.12], [f * 1.05, 13.28 - Y, 0.12], ...spiral([f * 0.78, 13.26 - Y, 0.12], 0.15, f > 0 ? 0.3 : 2.84, f)], 0.048, { k: 0.01 });
      s.tube([[f * 0.5, 10.76 - Y, 0.14], [f * 0.25, 10.86 - Y, 0.16], [0, 10.7 - Y, 0.17]], [0.03, 0.055, 0.06], { k: 0.012 });
    }
    s.ell([0, 10.72 - Y, 0.15], [0.17, 0.12, 0.08], { k: 0.02 });
    s.tube([[-0.16, 6.22 - Y, 0.14], [0, 6.42 - Y, 0.18], [0.16, 6.22 - Y, 0.14]], [0.04, 0.07, 0.04], { k: 0.01 });
  }, 0.036);
}
/** cartouche and palm over the chapel door */
function doorOrnament(s: Sculpt) {
  near(s, 9000, 250);
  s.piece(() => {
    s.ell([0, 0.32, 0.1], [0.3, 0.4, 0.12], { k: 0.02 });
    for (const f of [-1, 1]) { s.tube([[f * 0.18, 0, 0.12], [f * 0.42, 0.18, 0.14], [f * 0.4, 0.5, 0.14], ...spiral([f * 0.32, 0.72, 0.14], 0.12, f > 0 ? 0 : 3.14, f)], 0.05, { k: 0.012 }); s.tube([[f * 0.1, 0.02, 0.12], [f * 0.5, 0.0, 0.12], [f * 0.85, 0.1, 0.08]], [0.07, 0.08, 0.03], { k: 0.015 }); }
    for (const i of range(5)) for (const f of [-1, 1]) s.tube([[0, 0.72 + i * 0.15, 0.08], [f * (0.12 - i * 0.012), 0.86 + i * 0.15, 0.13], [f * (0.17 - i * 0.022), 0.98 + i * 0.15, 0.06]], [0.05, 0.055, 0.02], { k: 0.012 });
    s.limb([0, 0.7, 0.07], [0, 1.62, 0.07], 0.05, 0.03, { k: 0.02 });
  }, 0.036);
}
/** stone vase of two bellies and a leafy cone; origin at its foot */
function vase(s: Sculpt) {
  near(s, 12000, 400);
  s.lathe([[0.36, 0], [0.38, 0.05], [0.36, 0.1], [0.2, 0.2], [0.17, 0.3], [0.24, 0.36], [0.44, 0.5], [0.54, 0.7], [0.52, 0.86], [0.36, 1.0], [0.2, 1.08], [0.17, 1.24], [0.26, 1.3], [0.27, 1.36], [0.16, 1.42], [0.2, 1.5], [0.33, 1.66], [0.36, 1.8], [0.27, 1.94], [0.16, 2.0]], STONE, 32);
  s.piece(() => {
    for (const i of range(12)) { const a = (i / 12) * 6.283, p = (r: number, y: number): V3 => [Math.sin(a) * r, y, Math.cos(a) * r]; s.tube([p(0.28, 0.4), p(0.47, 0.54), p(0.54, 0.7)], [0.03, 0.07, 0.03], { k: 0.01 }); }
    s.ell([0, 2.2, 0], [0.17, 0.3, 0.17], { k: 0.02 });
    for (const j of range(4)) for (const i of range(7)) { const a = ((i + (j % 2) / 2) / 7) * 6.283, r = 0.2 - j * 0.035, y = 2.02 + j * 0.12; s.tube([[Math.sin(a) * r * 0.7, y, Math.cos(a) * r * 0.7], [Math.sin(a) * r * 1.15, y + 0.08, Math.cos(a) * r * 1.15], [Math.sin(a) * r * 1.02, y + 0.17, Math.cos(a) * r * 1.02]], [0.04, 0.05, 0.018], { k: 0.012 }); }
  }, 0.036);
}

/** cleric in cassock and lace surplice, holding a child or book before his chest */
function surplice(s: Sculpt) {
  s.at({ scale: 1.16 }, () => s.piece(() => {
    const j = apostle(s, { tone: STONE, hair: 'short', beard: 'short', side: 4, twist: 12, head: { yaw: 26, pitch: 6 }, footL: [0.14, 0.07, 0.12], footR: [-0.13, 0.07, 0.02], kneeL: [0.16, 0.1, 1], handR: [0.08, 1.16, 0.3], elbowR: [-1, -0.3, 0.1], palmR: { palm: [0.4, 0.4, -0.6], dir: [0.8, 0.2, 0.3], curl: 0.5 }, handL: [0.24, 1.02, 0.3], elbowL: [1, -0.4, 0], palmL: { palm: [-0.2, 0.8, -0.3], dir: [-0.7, 0, 0.5], curl: 0.5 } });
    s.tone = STONE;
    mantle(s, [[[-0.24, 1.42, 0.02], [0, 1.34, 0.16], [0.24, 1.42, 0.02]], [[-0.34, 1.16, 0.08], [0, 1.08, 0.2], [0.34, 1.16, 0.08]]], { folds: 6, amp: 0.02 });
    mantle(s, [[[-0.2, 1.04, 0.1], [0, 1.0, 0.17], [0.2, 1.04, 0.1]], [[-0.29, 0.8, 0.12], [0, 0.76, 0.24], [0.29, 0.8, 0.12]], [[-0.34, 0.54, 0.12], [0, 0.5, 0.27], [0.34, 0.54, 0.12]]], { folds: 11, amp: 0.035 });
    s.slab(add(j.chest, [0.12, -0.02, 0.26]), [0.2, 0.28, 0.07], 0.01, { rz: -14, ry: 14 });
  }, 0.044));
}
/** saint gathering a wide cloak, one hand held out */
function cloaked(s: Sculpt) {
  s.at({ scale: 1.16 }, () => s.piece(() => {
    apostle(s, { tone: STONE, hair: 'curly', beard: 'full', side: -6, twist: -12, head: { yaw: -30, pitch: 2 }, footL: [0.17, 0.07, 0.06], footR: [-0.12, 0.07, 0.14], kneeR: [-0.18, 0.1, 1], handR: [-0.1, 1.24, 0.27], elbowR: [-1, -0.3, 0], palmR: { palm: [0, 0, -1], dir: [0.8, 0.4, 0], curl: 0.3 }, handL: [0.42, 0.96, 0.18], elbowL: [1, -0.2, -0.2], palmL: { palm: [0, 1, 0.2], dir: [0.7, 0, 0.6], curl: 0.3, spread: 0.3 } });
    s.tone = STONE;
    mantle(s, [[[-0.24, 1.46, 0.04], [0, 1.3, 0.17], [0.22, 1.14, 0.16]], [[-0.32, 1.14, 0.1], [0, 0.96, 0.23], [0.3, 0.9, 0.18]], [[-0.36, 0.76, 0.12], [-0.02, 0.62, 0.28], [0.32, 0.7, 0.18]], [[-0.34, 0.4, 0.12], [-0.04, 0.3, 0.27], [0.26, 0.48, 0.18]]], { folds: 8, amp: 0.05 });
    mantle(s, [[[0.24, 1.42, -0.04], [0.32, 1.32, 0.02], [0.34, 1.2, 0.08]], [[0.32, 0.98, -0.1], [0.46, 0.94, 0.02], [0.42, 0.98, 0.14]], [[0.3, 0.34, -0.12], [0.48, 0.32, 0], [0.4, 0.4, 0.12]]], { folds: 5, amp: 0.05 });
  }, 0.044));
}
/** saint wrapped in a mantle, hands joined at the chest */
function wrapped(s: Sculpt) {
  s.at({ scale: 1.16 }, () => s.piece(() => {
    apostle(s, { tone: STONE, hair: 'long', beard: 'short', side: 3, twist: -8, head: { yaw: 22, pitch: 12, tilt: 6 }, footL: [0.12, 0.07, 0.12], footR: [-0.14, 0.07, 0.02], kneeL: [0.14, 0.1, 1], handR: [-0.03, 1.28, 0.25], elbowR: [-1, -0.5, 0.1], palmR: { palm: [1, 0, 0], dir: [0.2, 0.9, 0.2], curl: 0.15 }, handL: [0.05, 1.26, 0.26], elbowL: [1, -0.5, 0.1], palmL: { palm: [-1, 0, 0], dir: [-0.1, 0.9, 0.2], curl: 0.15 } });
    s.tone = STONE;
    mantle(s, [[[-0.22, 1.12, 0.08], [0, 1.02, 0.2], [0.24, 1.1, 0.1]], [[-0.3, 0.82, 0.12], [0, 0.66, 0.27], [0.32, 0.86, 0.12]], [[-0.32, 0.48, 0.14], [0.02, 0.26, 0.29], [0.34, 0.6, 0.12]]], { folds: 7, amp: 0.05, drift: 0.5 });
    for (const f of [-1, 1]) mantle(s, [[[f * 0.22, 1.46, -0.06], [f * 0.31, 1.36, 0], [f * 0.34, 1.22, 0.08]], [[f * 0.28, 0.8, -0.12], [f * 0.42, 0.76, 0], [f * 0.38, 0.8, 0.1]], [[f * 0.26, 0.14, -0.12], [f * 0.4, 0.12, 0], [f * 0.34, 0.16, 0.1]]], { folds: 5, amp: 0.05 });
  }, 0.044));
}
/** group of the niche: a man in a broad hat with a cloak gathered over his arm, a bare man on one knee at his side */
function group(s: Sculpt) {
  near(s, 42000, 1500);
  s.at({ pos: [-0.24, 0, 0.0], scale: 1.68 }, () => s.piece(() => {
    const j = human(s, { dress: 'cuirass', tone: STONE, hair: 'long', beard: 'full', hat: 'widehat', side: -6, twist: 14, head: { yaw: 20, pitch: 14 }, footL: [0.12, 0.07, 0.1], footR: [-0.2, 0.07, 0.04], kneeR: [-0.2, 0.1, 1], handR: [-0.24, 1.0, 0.14], elbowR: [-1, 0.1, -0.1], fistR: true, handL: [0.4, 1.18, 0.2], elbowL: [1, -0.4, 0], fistL: true });
    s.focus(j.head, 0.2);
    s.tone = STONE;
    for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 2.7; s.limb([Math.sin(a) * 0.16, 0.95, Math.cos(a) * 0.14], [Math.sin(a) * 0.21, 0.62, Math.cos(a) * 0.2], 0.036, 0.042, { k: 0.012 }); }
    mantle(s, [[[-0.2, 1.5, -0.06], [0, 1.5, -0.12], [0.22, 1.48, -0.06]], [[-0.34, 0.8, -0.14], [0, 0.8, -0.2], [0.36, 0.9, -0.1]], [[-0.32, 0.05, -0.12], [0, 0.04, -0.2], [0.3, 0.06, -0.14]]], { folds: 8, amp: 0.05 });
    mantle(s, [[[0.2, 1.5, 0.06], [0.34, 1.46, 0.02], [0.42, 1.36, -0.04]], [[0.26, 1.22, 0.24], [0.42, 1.24, 0.2], [0.5, 1.18, 0.06]], [[0.32, 0.9, 0.2], [0.44, 0.86, 0.16], [0.5, 0.9, 0.04]]], { folds: 6, amp: 0.05 });
  }, 0.036));
  s.at({ pos: [0.46, 0, 0.3], ry: -62, scale: 1.4 }, () => s.piece(() => {
    human(s, { dress: 'nude', tone: STONE, hair: 'short', pelvis: [0, 0.5, -0.02], lean: 16, head: { yaw: 0, pitch: 16 }, footL: [0.12, 0.08, -0.4], footR: [-0.12, 0.06, 0.24], kneeL: [0.12, -0.3, 1], kneeR: [-0.12, 0.5, 1], handR: [-0.12, 0.86, 0.38], elbowR: [-1, -0.6, 0], handL: [0.08, 0.9, 0.38], elbowL: [1, -0.6, 0] });
    s.tone = STONE;
    mantle(s, [[[-0.17, 0.6, 0.06], [0, 0.6, 0.14], [0.17, 0.6, 0.04]], [[-0.2, 0.42, 0.16], [0, 0.4, 0.26], [0.2, 0.4, 0.12]], [[-0.2, 0.3, 0.2], [0, 0.2, 0.24], [0.22, 0.16, 0.1]]], { folds: 6, amp: 0.04 });
  }, 0.036));
}
/** leaves above the inscription */
function monumentOrnament(s: Sculpt) {
  near(s, 9000, 300);
  s.piece(() => { for (const f of [-1, 1]) { lobedLeaf(s, [f * 0.05, 0.1, 0.04], 0.6, f * 74); s.tube([[0, 0.06, 0.06], [f * 0.18, 0.3, 0.1], ...spiral([f * 0.32, 0.38, 0.09], 0.13, f > 0 ? 3.14 : 0, -f)], 0.045, { k: 0.012 }); } s.ell([0, 0.26, 0.08], [0.12, 0.2, 0.08], { k: 0.02 }); }, 0.036);
}

const chapel = onWall([-389.8, -645], [-368.9, -645.8]);
const transept = onWall([-368.9, -645.7], [-356.2, -646.3]);
const [W, M] = [Math.hypot(20.9, 0.8) / 3, Math.hypot(12.7, 0.6) / 2];
const place = 'Schottenkirche';
const part = (id: string, name: string, about: string, at: ReturnType<typeof chapel>, build: Work['build'], also?: Array<ReturnType<typeof chapel>>): Work => ({ id: `schotten-${id}`, name, about, place, series: place, photo: 'schottenkirche', artist: '', year: '', fixed: true, ...at, build, ...(also ? { also } : {}) });

export default works(
  part('chorrock', 'Heiliger im Chorrock', 'Cleric in a surplice on the balustrade of the chapels.', chapel(W * 0.5, 15.46, -0.15), surplice),
  part('umhang', 'Heiliger im Umhang', 'Saint with a wide cloak on the balustrade of the chapels.', chapel(W * 1.5, 15.46, -0.15), cloaked),
  part('betend', 'Heiliger mit gefalteten Händen', 'Saint wrapped in a mantle on the balustrade of the chapels.', chapel(W * 2.5, 15.46, -0.15), wrapped),
  part('vase', 'Vasen der Kapellen', 'Stone vases on the buttress piers.', chapel(W, 17.2, -0.27), vase, [chapel(W * 2, 17.2, -0.27)]),
  part('fenster', 'Fensterschmuck der Kapellen', 'Scrolls, garlands and leaf drops of the chapel windows.', chapel(W * 0.5, 4.5, 0), windowOrnament, [chapel(W * 1.5, 4.5, 0), chapel(W * 2.5, 4.5, 0)]),
  part('tuer', 'Türschmuck der Kapellen', 'Cartouche over the side door.', chapel(W * 1.5, 4.42, 0.3), doorOrnament),
  part('gruppe', 'Figurengruppe am Querschiff', 'Man in a broad hat and a bare man on one knee, in the shell niche of the transept.', transept(M, 3.76, 0.02), group),
  part('denkmal', 'Schmuck des Denkmals', 'Leaves over the inscription.', transept(M, 2.12, 0.72), monumentOrnament),
);
