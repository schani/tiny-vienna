import { add, lerp, mul, norm, type V3 } from '../lib/math.ts';
import { human } from '../lib/figure.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works, type Work } from '../lib/work.ts';
import { onWall } from '../churchPlaces.ts';
import { apostle, mantle } from './peter-saints.ts';
import { angel } from './peter.ts';
import { lobedLeaf, plumes, rosette } from './saints.ts';

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const STONE = '#b9b3aa';
const GOLD = { m: 'gold', k: 0.004 };

/** angel on the apex holding a tall cross before them, its head gilt */
function crossAngel(s: Sculpt) {
  s.at({ scale: 1.2 }, () => {
    s.piece(() => {
      const j = apostle(s, { tone: STONE, beard: undefined, hair: 'curly', girth: 0.96, side: -5, twist: 14, head: { yaw: -30, pitch: -16 }, footR: [-0.15, 0.07, 0.12], footL: [0.12, 0.07, -0.02], kneeR: [-0.2, 0.1, 1], handL: [0.02, 1.06, 0.34], elbowL: [1, -0.5, 0], fistL: true, handR: [-0.1, 1.42, 0.32], elbowR: [-1, -0.2, 0], fistR: true });
      s.tone = STONE;
      mantle(s, [[[-0.2, 1.06, 0.08], [0, 1.0, 0.17], [0.2, 1.08, 0.08]], [[-0.3, 0.8, 0.12], [0, 0.7, 0.24], [0.28, 0.82, 0.12]], [[-0.36, 0.56, 0.06], [0, 0.5, 0.24], [0.34, 0.6, 0.06]]], { folds: 7, amp: 0.05 });
      mantle(s, [[[-0.2, 0.92, -0.06], [-0.28, 0.9, 0.04], [-0.28, 0.88, 0.12]], [[-0.34, 0.5, -0.12], [-0.46, 0.48, 0], [-0.4, 0.5, 0.12]], [[-0.26, 0.14, -0.12], [-0.4, 0.12, 0], [-0.32, 0.16, 0.12]]], { folds: 4, amp: 0.05 });
      const w = add(j.chest, [0, 0.06, -0.12]);
      plumes(s, [add(w, [-0.06, 0, 0]), add(w, [-0.42, 0.34, -0.12]), add(w, [-0.9, 0.72, -0.16])], [0.1, -1, 0], [-0.7, -0.4, 0], 0.62, { n: 9, r: 0.09 });
      plumes(s, [add(w, [0.06, 0, 0]), add(w, [0.5, 0.16, -0.12]), add(w, [1.06, 0.24, -0.16])], [-0.1, -1, 0], [0.7, -0.5, 0], 0.62, { n: 9, r: 0.09 });
    }, 0.047);
    s.block([-0.04, 0.86, 0.36], [0.13, 1.6, 0.13], STONE);
    s.block([-0.04, 2.24, 0.36], [0.12, 1.2, 0.12], 'gold');
    s.block([-0.04, 2.42, 0.36], [0.62, 0.12, 0.12], 'gold');
  });
}
/** Pope Gregory with gilt tiara and triple cross, book on his hip */
function gregory(s: Sculpt) {
  s.at({ scale: 1.24 }, () => s.piece(() => {
    const j = human(s, { dress: 'robe', tone: STONE, hair: 'short', beard: 'full', age: 0.8, headScale: 1.04, twist: 8, side: -5, head: { yaw: 16, pitch: 4 }, footL: [0.15, 0.07, 0.04], footR: [-0.12, 0.07, 0.14], kneeR: [-0.1, 0.1, 1], handR: [-0.28, 1.2, 0.24], elbowR: [-1, -0.4, 0], palmR: { palm: [0, -0.6, 0.6], dir: [-0.2, -0.4, 0.8], curl: 0.5 }, handL: [0.34, 1.0, 0.24], elbowL: [1, -0.4, -0.2], holdL: [0.02, 1, -0.02], gripRadius: 0.018 });
    s.nearTris = 26000;
    s.farTris = 1100;
    s.focus(j.head, 0.2);
    s.tone = STONE;
    mantle(s, [[[-0.2, 1.5, 0.02], [0, 1.42, 0.14], [0.2, 1.5, 0.02]], [[-0.3, 1.3, 0.08], [0, 1.22, 0.2], [0.3, 1.3, 0.08]], [[-0.36, 1.12, 0.1], [0, 1.02, 0.2], [0.36, 1.12, 0.1]]], { folds: 8, amp: 0.025 });
    mantle(s, [[[-0.3, 1.0, 0.1], [0, 0.88, 0.24], [0.26, 1.0, 0.14]], [[-0.32, 0.84, 0.14], [0, 0.72, 0.28], [0.28, 0.9, 0.14]]], { folds: 6, amp: 0.03 });
    mantle(s, [[[-0.22, 0.86, 0.12], [0, 0.78, 0.22], [0.2, 0.86, 0.12]], [[-0.24, 0.5, 0.2], [-0.04, 0.46, 0.28], [0.2, 0.5, 0.16]], [[-0.28, 0.14, 0.2], [-0.06, 0.12, 0.26], [0.2, 0.16, 0.16]]], { folds: 6, amp: 0.05, drift: 0.6 });
    for (const f of [-1, 1]) mantle(s, [[[f * 0.23, 1.44, -0.08], [f * 0.31, 1.36, 0], [f * 0.34, 1.24, 0.07]], [[f * 0.28, 0.8, -0.14], [f * 0.4, 0.76, -0.02], [f * 0.38, 0.8, 0.08]], [[f * 0.26, 0.08, -0.14], [f * 0.4, 0.06, -0.02], [f * 0.34, 0.1, 0.08]]], { folds: 5, amp: 0.05 });
    s.slab([-0.27, 1.02, 0.24], [0.17, 0.26, 0.07], 0.01, { rz: 10, ry: -20 });
    s.at({ pos: add(j.head, [0, 0.09, 0]), rx: -4 }, () => {
      s.lathe([[0.1, 0], [0.118, 0.01], [0.118, 0.035], [0.112, 0.04], [0.124, 0.1], [0.13, 0.11], [0.13, 0.135], [0.122, 0.14], [0.122, 0.2], [0.126, 0.21], [0.12, 0.235], [0.108, 0.24], [0.08, 0.3], [0.03, 0.335], [0, 0.34]], 'gold', 28);
      s.ball([0, 0.35, 0], 0.022, GOLD);
      s.detail(() => { for (const [y, r] of [[0.04, 0.12], [0.14, 0.128], [0.238, 0.118]]) for (const i of range(8)) { const a = i * 0.785; s.ell([Math.sin(a) * r, y + 0.022, Math.cos(a) * r], [0.018, 0.028, 0.01], GOLD); } }, 0.012);
    });
    s.detail(() => {
      const x = 0.36, z = 0.27;
      s.limb([x + 0.02, 0.02, z], [x, 0.98, z], 0.014, 0.014, { k: 0 });
      s.limb([x, 0.98, z], [x - 0.01, 1.86, z], 0.013, 0.013, GOLD);
      for (const [y, w] of [[1.5, 0.15], [1.61, 0.115], [1.72, 0.08]]) { s.limb([x - w, y, z], [x + w, y, z], 0.012, 0.012, GOLD); for (const f of [-1, 1]) s.ball([x + f * w, y, z], 0.02, GOLD); }
      s.ball([x - 0.01, 1.87, z], 0.02, GOLD);
    }, 0.012);
  }, 0.044));
}
/** Saint Benedict: cowl with hanging sleeves, crozier aslant, book */
function benedict(s: Sculpt) {
  s.at({ scale: 1.24 }, () => s.piece(() => {
    const j = apostle(s, { tone: STONE, hair: 'bald', beard: 'long', age: 0.9, twist: -6, side: 4, head: { yaw: -4, pitch: 2 }, footR: [-0.16, 0.07, 0.16], footL: [0.14, 0.07, 0.02], handR: [-0.06, 1.18, 0.28], elbowR: [-1, -0.3, 0], fistR: true, handL: [0.3, 1.04, 0.24], elbowL: [1, -0.5, -0.2], palmL: { palm: [-0.4, 0, -1], dir: [-0.4, -0.6, 0.6], curl: 0.5 } });
    s.tone = STONE;
    s.tube(range(9).map((i): V3 => { const a = ((i / 8) * 2 - 1) * 2.5; return add(j.neck, [-Math.sin(a) * 0.13, 0.03 - 0.05 * Math.cos(a), -Math.cos(a) * 0.11]); }), 0.045, { k: 0.02 });
    s.ell(add(j.neck, [0, -0.08, -0.14]), [0.11, 0.15, 0.06], { k: 0.03 });
    // wide sleeves
    for (const [e, h, x] of [[j.elbowR, j.handR, -1], [j.elbowL, j.handL, 1]] as Array<[V3, V3, number]>) mantle(s, [[lerp(e, h, -0.1), lerp(e, h, 0.4), lerp(e, h, 0.8)], [[x * 0.42, 0.8, 0.02], [x * 0.38, 0.78, 0.1], [x * 0.28, 0.86, 0.2]], [[x * 0.4, 0.52, 0.02], [x * 0.37, 0.48, 0.08], [x * 0.3, 0.54, 0.16]]], { folds: 4, amp: 0.035 });
    s.slab([0.24, 0.96, 0.31], [0.17, 0.24, 0.05], 0.01, { rz: -24, ry: 16 });
    s.detail(() => {
      const foot: V3 = [0.14, 0.04, 0.3], hand: V3 = [-0.07, 1.18, 0.32], top: V3 = [-0.15, 1.62, 0.3];
      s.limb(foot, hand, 0.018, 0.018, { k: 0 });
      s.limb(hand, top, 0.014, 0.014, GOLD);
      s.ball(top, 0.026, GOLD);
      const c = add(top, [-0.05, 0.15, 0]);
      s.tube(range(22).map((i): V3 => { const u = i / 21, a = -1.1 + u * 9, r = 0.115 * (1 - 0.72 * u); return add(c, [Math.cos(a) * r, Math.sin(a) * r, 0]); }), range(22).map((i) => 0.015 - i * 0.0003), GOLD);
      s.limb(top, add(c, [Math.cos(-1.1) * 0.115, Math.sin(-1.1) * 0.115, 0]), 0.014, 0.015, GOLD);
    }, 0.012);
  }, 0.044));
}
/** Virgin with the child in the niche over the door */
function virgin(s: Sculpt) {
  s.at({ scale: 1.1 }, () => {
    s.piece(() => {
      const j = human(s, { sex: 'f', dress: 'gown', tone: STONE, hair: 'long', hat: 'crown', side: -6, head: { yaw: 12, pitch: 8 }, footR: [-0.12, 0.07, 0.12], handL: [0.18, 1.08, 0.24], elbowL: [1, -0.5, 0], palmL: { palm: [-0.2, 1, 0], dir: [-0.5, 0, 0.9], curl: 0.4 }, handR: [-0.26, 0.98, 0.26], elbowR: [-1, -0.4, 0] });
      s.focus(j.head, 0.17);
      s.nearTris = 20000;
      s.farTris = 800;
      s.tone = STONE;
      mantle(s, [[[-0.2, 1.08, 0.08], [0, 1.0, 0.18], [0.22, 1.08, 0.08]], [[-0.28, 0.74, 0.14], [0, 0.62, 0.26], [0.28, 0.78, 0.14]], [[-0.28, 0.36, 0.14], [0, 0.28, 0.27], [0.3, 0.46, 0.14]]], { folds: 7, amp: 0.045 });
      for (const f of [-1, 1]) mantle(s, [[[f * 0.22, 1.46, -0.08], [f * 0.3, 1.38, 0], [f * 0.33, 1.26, 0.07]], [[f * 0.27, 0.8, -0.14], [f * 0.38, 0.76, -0.02], [f * 0.36, 0.8, 0.1]], [[f * 0.24, 0.1, -0.14], [f * 0.36, 0.08, -0.02], [f * 0.32, 0.12, 0.1]]], { folds: 5, amp: 0.045 });
    }, 0.044);
    s.at({ pos: [0.2, 0.94, 0.2], ry: -16, scale: 0.44 }, () => angel(s, { tone: STONE, pelvis: [0, 0.46, 0], head: { yaw: -10, pitch: -4 }, footL: [0.14, 0.14, 0.3], footR: [-0.12, 0.1, 0.24], kneeL: [0.2, 0.6, 1], kneeR: [-0.2, 0.6, 1], handR: [-0.3, 1.0, 0.24], handL: [0.24, 0.84, 0.28] }));
  });
}
/** arms of the abbey: gilt oval between scrolls, mitre and crozier, garlands of flowers; origin at the foot on the wall */
function arms(s: Sculpt) {
  s.tone = STONE;
  s.nearTris = 45000;
  s.farTris = 1600;
  const C: V3 = [0, 1.5, 0.2];
  s.piece(() => {
    s.ell([0, 1.5, 0.04], [0.86, 1.12, 0.14], { k: 0.03 });
    s.ell(C, [0.5, 0.74, 0.12], { k: 0.01 });
    s.tube(range(41).map((i): V3 => { const a = (i / 40) * 6.2832; return [Math.sin(a) * 0.5, 1.5 + Math.cos(a) * 0.74, 0.24]; }), 0.028, GOLD);
    for (const i of range(30)) { const a = i * 0.20944; s.ball([Math.sin(a) * 0.5, 1.5 + Math.cos(a) * 0.74, 0.265], 0.026, GOLD); }
    s.block([0, 1.5, 0.31], [0.014, 1.3, 0.02], STONE);
    s.block([0, 1.42, 0.31], [0.86, 0.014, 0.02], STONE);
    for (const f of [-1, 1]) {
      s.tube([[f * 0.3, 0.5, 0.2], [f * 0.52, 0.66, 0.22], [f * 0.78, 1.06, 0.2], [f * 0.86, 1.5, 0.18]], [0.03, 0.06, 0.07, 0.03], GOLD);
      s.tube([[f * 0.36, 0.42, 0.18], [f * 0.7, 0.72, 0.16], [f * 0.96, 1.2, 0.14], [f * 1.0, 1.7, 0.14], [f * 0.88, 2.06, 0.18], [f * 0.66, 2.22, 0.22], [f * 0.52, 2.1, 0.24], [f * 0.62, 1.98, 0.26]], [0.05, 0.08, 0.08, 0.09, 0.1, 0.09, 0.06, 0.035], { k: 0.02 });
      s.tube([[f * 0.08, 2.4, 0.2], [f * 0.3, 2.42, 0.22], [f * 0.42, 2.26, 0.24], [f * 0.3, 2.16, 0.26]], [0.07, 0.07, 0.055, 0.03], { k: 0.02 });
      s.tube([[f * 0.3, 2.34, 0.28], [f * 0.42, 2.2, 0.29], [f * 0.5, 2.3, 0.28]], 0.026, GOLD);
      s.tube([[f * 0.28, 0.5, 0.18], [f * 0.42, 0.3, 0.2], [f * 0.6, 0.24, 0.2], [f * 0.62, 0.38, 0.2]], [0.07, 0.07, 0.05, 0.03], { k: 0.02 });
      // garland from the cartouche to the edge of its panel
      const pts: V3[] = [[f * 0.6, 0.3, 0.12], [f * 0.95, 0.34, 0.14], [f * 1.3, 0.62, 0.12], [f * 1.5, 1.0, 0.1], [f * 1.7, 1.24, 0.1]];
      for (const i of range(17)) { const q = (i / 16) * 3.999, k = Math.floor(q), p = add(lerp(pts[k], pts[k + 1], q - k), [Math.sin(i * 2.4) * 0.07, Math.cos(i * 3.1) * 0.07, 0]); if (i % 3 === 1) lobedLeaf(s, p, 0.3, i * 77); else rosette(s, p, 0.11 + 0.03 * Math.sin(i * 5)); }
      for (const i of range(6)) rosette(s, [f * (1.62 + 0.05 * Math.sin(i * 3)), 1.0 - i * 0.16, 0.1], 0.1);
    }
    // charges of the quarters
    for (const [x, y] of [[-0.22, 1.84], [0.22, 1.84]]) { s.limb([x, y - 0.2, 0.31], [x, y + 0.14, 0.31], 0.022, 0.022, GOLD); for (const f of [-1, 1]) s.tube([[x, y - 0.06, 0.31], [x + f * 0.09, y, 0.32], [x + f * 0.08, y + 0.12, 0.31]], 0.02, GOLD); s.ball([x, y + 0.18, 0.31], 0.035, GOLD); }
    s.tube([[-0.34, 1.2, 0.31], [-0.22, 1.28, 0.32], [-0.1, 1.2, 0.31]], 0.022, GOLD);
    s.tube([[-0.34, 1.1, 0.31], [-0.22, 1.18, 0.32], [-0.1, 1.1, 0.31]], 0.022, GOLD);
    for (const y of [1.08, 1.2]) s.tube([[0.08, y, 0.31], [0.16, y + 0.05, 0.31], [0.24, y, 0.31], [0.32, y + 0.05, 0.31], [0.38, y, 0.31]], 0.016, { k: 0.004 });
  }, 0.029);
  s.at({ pos: [-0.26, 2.5, 0.22], rz: 12 }, () => { s.ell([0, 0.26, 0], [0.24, 0.36, 0.12], { m: 'gold', k: 0 }); s.block([0, 0.26, 0.12], [0.05, 0.6, 0.02], 'gold'); s.drum([0, 0.0, 0], [0, 0.07, 0], 0.22, { m: 'gold' }); });
  s.piece(() => s.tube([[0.12, 2.3, 0.2], [0.2, 2.56, 0.2], ...range(20).map((i): V3 => { const u = i / 19, a = 3.6 - u * 8.4, r = 0.24 * (1 - 0.7 * u); return [0.42 + Math.cos(a) * r, 2.78 + Math.sin(a) * r, 0.2]; })], 0.034, GOLD), 0.019);
}

const west = onWall([-399.7, -670.9], [-398.1, -643.1]);
const M = Math.hypot(1.6, 27.8) / 2;
const Z = 0.35;
const place = 'Schottenkirche';
const part = (id: string, name: string, about: string, at: ReturnType<typeof west>, build: Work['build']): Work => ({ id: `schotten-${id}`, name, about, place, series: place, photo: 'schottenkirche', artist: '', year: '', fixed: true, ...at, build });

export default works(
  part('engel', 'Engel mit Kreuz', 'Angel on the apex of the west front, holding a cross with gilt head.', west(M, 32.1, Z), crossAngel),
  part('gregor', 'Heiliger Gregor', 'Pope with gilt tiara and triple cross in the left niche.', west(M - 4.7, 19.42, Z - 0.2), gregory),
  part('benedikt', 'Heiliger Benedikt', 'Saint Benedict with crozier and book in the right niche.', west(M + 4.7, 19.42, Z - 0.2), benedict),
  part('madonna', 'Madonna über dem Portal', 'The Virgin with the child over the west door.', west(M, 7.25, Z + 0.22), virgin),
  part('wappen', 'Wappen des Schottenstifts', 'Arms of the abbey in the gable with mitre, crozier and garlands.', west(M, 26.86, Z + 0.06), arms),
);
