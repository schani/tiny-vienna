import { add, type V3 } from '../lib/math.ts';
import { human, putto } from '../lib/figure.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works, type Work } from '../lib/work.ts';
import { inChurch } from '../churchPlaces.ts';
import { cherubHead, lobedLeaf, rosette } from './saints.ts';
import { apostle, mantle, plank } from './peter-saints.ts';

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const CREAM = '#dfd0a2';
const STONE = '#b3a38c';

/** crucifix, the body hanging heavily, skull at the foot; origin at the cross's foot */
function crucifix(s: Sculpt) {
  s.nearTris = 26000;
  s.farTris = 900;
  s.block([0, 2.65, 0], [0.24, 5.3, 0.14], '#cdbb88');
  s.piece(() => { plank(s, [-1.05, 4.52, 0.05], [1.05, 4.52, 0.05], 0.18, 0.18, 0.12, '#cdbb88'); plank(s, [-0.24, 5.02, 0.12], [0.26, 5.12, 0.12], 0.2, 0.2, 0.03, CREAM); }, 0.039);
  s.at({ pos: [0, 2.32, 0.12], scale: 1.22 }, () => s.piece(() => {
    const j = human(s, { dress: 'nude', tone: CREAM, hair: 'long', beard: 'full', age: 0.4, girth: 0.92, muscle: 1.2, pelvis: [0.06, 0.88, 0.1], side: 7, twist: -6, head: { yaw: -26, pitch: 24, tilt: -14 }, handL: [0.76, 1.79, 0.03], handR: [-0.76, 1.79, 0.03], elbowL: [0, -1, 0.3], elbowR: [0, -1, 0.3], palmL: { palm: [0, 0, 1], dir: [0.8, 0.6, 0.1], curl: 0.4 }, palmR: { palm: [0, 0, 1], dir: [-0.8, 0.6, 0.1], curl: 0.4 }, footL: [0.03, 0.07, 0.1], footR: [-0.03, 0.06, 0.16], kneeL: [0.35, 0, 1], kneeR: [-0.15, 0, 1] });
    s.focus(j.head, 0.18);
    s.tone = CREAM;
    s.detail(() => { const h = add(j.head, [0, 0.07, -0.01]); for (const q of [0, 1.05, 2.1]) s.tube(range(25).map((i): V3 => { const a = (i / 24) * 6.283; return add(h, [Math.sin(a) * 0.118, Math.sin(a * 5 + q) * 0.018, Math.cos(a) * 0.125]); }), 0.01, { k: 0.004 }); }, 0.012);
    mantle(s, [[[-0.12, 0.98, 0.1], [0.06, 0.93, 0.23], [0.22, 1.0, 0.1]], [[-0.16, 0.84, 0.1], [0.06, 0.78, 0.26], [0.25, 0.86, 0.1]], [[-0.13, 0.7, 0.11], [0.06, 0.62, 0.22], [0.24, 0.7, 0.12]]], { folds: 7, amp: 0.03 });
    mantle(s, [[[0.2, 1.0, 0.12], [0.3, 0.98, 0.08]], [[0.24, 0.8, 0.14], [0.4, 0.78, 0.08]], [[0.22, 0.52, 0.14], [0.36, 0.44, 0.08]]], { folds: 4, amp: 0.045 });
    s.limb([0.0, 0.05, 0.2], [0.0, 0.07, 0.26], 0.018, 0.026, { k: 0.004 });
  }, 0.036));
  s.piece(() => {
    s.tone = CREAM;
    s.ell([0, 0.2, 0.2], [0.13, 0.13, 0.15], { k: 0.02 });
    s.slab([0, 0.09, 0.28], [0.13, 0.09, 0.1], 0.03, { k: 0.02 });
    for (const f of [-1, 1]) s.ell([f * 0.052, 0.2, 0.345], [0.034, 0.036, 0.03], { m: '#6f6448', k: 0.004 });
    s.ell([0, 0.145, 0.355], [0.014, 0.025, 0.02], { m: '#6f6448', k: 0.004 });
    for (const f of [-1, 1]) s.limb([-f * 0.24, 0.02, 0.22], [f * 0.24, 0.09, 0.2], 0.026, 0.026, { k: 0.01 });
  }, 0.022);
}
/** child seated on the slope of the gable; f = side of the gable */
const gableChild = (f: 1 | -1) => (s: Sculpt) => s.at({ scale: 0.8 }, () => {
  s.nearTris = 9000;
  s.farTris = 350;
  s.piece(() => {
    const j = putto(s, { wings: false, tone: CREAM, hair: 'curly', girth: 1.05, pelvis: [0, 0.2, 0], side: f * 8, twist: -f * 14, head: { yaw: -f * 34, pitch: 18, tilt: f * 8 }, footL: f > 0 ? [0.34, -0.2, 0.14] : [0.12, 0.06, 0.36], footR: f > 0 ? [-0.12, 0.06, 0.36] : [-0.34, -0.2, 0.14], kneeL: [0.3, 0.8, 1], kneeR: [-0.3, 0.8, 1], handL: f > 0 ? [0.36, 0.3, 0.02] : [0.16, 0.62, 0.26], handR: f > 0 ? [-0.16, 0.62, 0.26] : [-0.36, 0.3, 0.02] });
    s.tone = CREAM;
    mantle(s, [[add(j.pelvis, [-0.16, 0.08, 0.08]), add(j.pelvis, [0, 0.02, 0.16]), add(j.pelvis, [0.16, 0.08, 0.08])], [add(j.pelvis, [-0.2, -0.1, 0.16]), add(j.pelvis, [0, -0.1, 0.24]), add(j.pelvis, [0.2, -0.1, 0.16])], [[-0.24, -0.06, 0.14], [0, -0.12, 0.2], [0.24, -0.06, 0.14]]], { folds: 5, amp: 0.03 });
  }, 0.034);
});
/** weathered saint with the child on the left arm */
function corner(s: Sculpt) {
  s.nearTris = 14000;
  s.farTris = 500;
  s.at({ scale: 0.92 }, () => s.piece(() => {
    const j = apostle(s, { tone: STONE, hair: 'long', beard: 'full', side: -5, head: { yaw: 22, pitch: 10, tilt: 6 }, footR: [-0.12, 0.07, 0.12], handL: [0.24, 1.06, 0.24], elbowL: [1, -0.5, 0], palmL: { palm: [-0.4, 0.8, 0.2], dir: [-0.3, 0.2, 0.9], curl: 0.4 }, handR: [-0.06, 1.12, 0.26], elbowR: [-1, -0.4, 0], palmR: { palm: [0.4, 0, -0.8], dir: [0.9, 0.2, 0.2], curl: 0.3 } });
    s.tone = STONE;
    mantle(s, [[[-0.22, 1.42, 0.06], [0, 1.34, 0.17], [0.2, 1.4, 0.08]], [[-0.3, 1.0, 0.12], [0, 0.94, 0.24], [0.26, 1.0, 0.12]], [[-0.3, 0.66, 0.12], [0, 0.6, 0.26], [0.3, 0.74, 0.12]]], { folds: 6, amp: 0.04 });
    for (const f of [-1, 1]) mantle(s, [[[f * 0.22, 1.46, -0.08], [f * 0.3, 1.38, 0], [f * 0.32, 1.26, 0.06]], [[f * 0.26, 0.8, -0.12], [f * 0.36, 0.76, -0.02], [f * 0.35, 0.8, 0.08]], [[f * 0.24, 0.1, -0.12], [f * 0.36, 0.08, -0.02], [f * 0.32, 0.12, 0.08]]], { folds: 4, amp: 0.045 });
    s.at({ pos: [0.27, 1.0, 0.16], ry: -14, scale: 0.5 }, () => putto(s, { wings: false, tone: STONE, hair: 'curly', dress: 'robe', pelvis: [0, 0.4, 0], head: { yaw: -20, pitch: 4 }, footL: [0.1, 0.04, 0.2], footR: [-0.1, 0.02, 0.18], handR: [-0.3, 0.8, 0.14], handL: [0.24, 0.66, 0.2] }));
  }, 0.042));
}
/** below a window: shell with drops between two scrolled brackets; origin at the wall under the hood */
function shell(s: Sculpt) {
  s.tone = CREAM;
  s.nearTris = 9000;
  s.farTris = 250;
  s.piece(() => {
    for (const i of range(9)) { const a = ((i - 4) * 19 * Math.PI) / 180, L = 0.34 - 0.006 * (i - 4) ** 2; s.tube([[Math.sin(a) * 0.05, -0.16, 0.05], [Math.sin(a) * L * 0.6, -0.16 + Math.cos(a) * L * 0.6, 0.1], [Math.sin(a) * L, -0.16 + Math.cos(a) * L, 0.13]], [0.016, 0.03, 0.036], { k: 0.012 }); }
    s.ball([0, -0.18, 0.07], 0.05, { k: 0.02 });
    for (const f of [-1, 1]) {
      s.tube([[0, -0.2, 0.05], [f * 0.14, -0.3, 0.05], [f * 0.28, -0.2, 0.05], [f * 0.4, 0.0, 0.05]], [0.02, 0.026, 0.026, 0.018], { k: 0.01 });
      for (const [x, y, r] of [[0.1, -0.27, 0.05], [0.2, -0.27, 0.045], [0.31, -0.16, 0.05], [0.37, -0.06, 0.04]]) rosette(s, [f * x, y, 0.07], r);
      s.tube([[f * 0.44, 0.0, 0.05], [f * 0.42, -0.12, 0.05], [f * 0.46, -0.2, 0.05]], [0.016, 0.014, 0.01], { k: 0.006 });
      // bracket: leaf above, double scroll below
      const x = f * 0.74;
      s.tube([[x, 0, 0.12], [x + f * 0.03, -0.16, 0.13], [x - f * 0.05, -0.36, 0.09], [x - f * 0.02, -0.56, 0.06], ...range(18).map((i): V3 => { const u = i / 17, r = 0.13 * (1 - 0.75 * u), a = Math.PI + u * 8; return [x + f * (0.11 + Math.cos(a) * r), -0.66 + Math.sin(a) * r, 0.06]; })], 0.026, { k: 0.008 });
      s.tube(range(12).map((i): V3 => { const u = i / 11, r = 0.09 * (1 - 0.7 * u), a = u * 7; return [x - f * (0.02 + Math.cos(a) * r), -0.1 + Math.sin(a) * r, 0.11]; }), 0.02, { k: 0.008 });
      for (const i of range(4)) lobedLeaf(s, [x + f * 0.01, -0.12 - i * 0.12, 0.12], 0.13, 180 + f * (i - 1) * 14);
    }
    for (const i of range(5)) rosette(s, [0, -0.3 - i * 0.085, 0.06], 0.045 - i * 0.005);
  }, 0.018);
}
/** flaming urn on the ends of the lower cornice */
function flame(s: Sculpt) {
  s.tone = CREAM;
  s.nearTris = 5000;
  s.farTris = 160;
  s.lathe([[0, 0], [0.2, 0], [0.2, 0.05], [0.12, 0.09], [0.09, 0.17], [0.12, 0.21], [0.23, 0.32], [0.27, 0.46], [0.24, 0.58], [0.15, 0.64], [0.18, 0.69], [0.12, 0.72], [0, 0.73]], CREAM, 28);
  s.piece(() => {
    for (const i of range(8)) { const a = i * 0.785; lobedLeaf(s, [Math.sin(a) * 0.24, 0.42, Math.cos(a) * 0.24], 0.12, 0); }
    for (const i of range(9)) { const a = i * 2.4, r = 0.09 * Math.sqrt(i / 9), h = 0.42 - r * 2.4; s.tube([[Math.sin(a) * r, 0.68, Math.cos(a) * r], [Math.sin(a + 0.7) * r * 1.5, 0.7 + h * 0.45, Math.cos(a + 0.7) * r * 1.5], [Math.sin(a + 1.6) * r * 0.8, 0.7 + h, Math.cos(a + 1.6) * r * 0.8]], [0.045, 0.042, 0.01], { k: 0.012 }); }
  }, 0.022);
}
const head_ = (s: Sculpt) => { s.tone = CREAM; s.nearTris = 4000; s.farTris = 100; s.piece(() => { cherubHead(s, [0, 0.16, 0.12], [0, -0.1, 1], 0.3); for (const f of [-1, 1]) mantle(s, [[[f * 0.1, 0.3, 0.05], [f * 0.24, 0.26, 0.05]], [[f * 0.12, 0.12, 0.06], [f * 0.3, 0.06, 0.05]], [[f * 0.08, -0.04, 0.05], [f * 0.2, -0.1, 0.04]]], { folds: 3, amp: 0.02 }); }, 0.024); };

/** x along the annexe's street front, z out of it */
const at = (x: number, y: number, z: number, ry = 0) => inChurch('minorit', -20 - z, y, x, ry - 90);
const place = 'Minoritenkirche';
const part = (id: string, name: string, about: string, p: ReturnType<typeof at>, build: Work['build'], also?: Array<ReturnType<typeof at>>): Work => ({ id: `annexe-${id}`, name, about, place, series: place, photo: 'minoriten', artist: '', year: '', fixed: true, ...p, build, ...(also ? { also } : {}) });

export default works(
  part('kruzifix', 'Kruzifix am Anbau', 'Crucifix in the open gable over the side door.', at(7.9, 8.1, -0.18), crucifix),
  part('putto-l', 'Putto am Giebel links', 'Child seated on the gable over the crucifix.', at(6.72, 13.42, 0.05), gableChild(-1)),
  part('putto-r', 'Putto am Giebel rechts', 'Child seated on the gable over the crucifix.', at(9.08, 13.42, 0.05), gableChild(1)),
  part('ecke', 'Heiliger mit Kind', 'Weathered figure with a child in the corner niche.', inChurch('minorit', -18.9, 8.32, 21.12), corner),
  part('muschel', 'Muschelkonsolen', 'Shell and scrolls under the windows.', at(14.6, 7.02, 0), shell, [at(18.9, 7.02, 0)]),
  part('flammen', 'Flammenvasen', 'Flaming urns on the lower cornice.', at(4.1, 6.4, 0.4), flame, [at(11.7, 6.4, 0.4)]),
  part('kopf', 'Engelskopf', 'Cherub under the crucifix.', at(7.9, 6.75, 0.05), head_),
);
