import { drape, type DrapeOpt } from '../lib/drape.ts';
import { human, type HumanOpt, type Joints } from '../lib/figure.ts';
import { add, mul, norm, sub, type V3 } from '../lib/math.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works, type Work } from '../lib/work.ts';

/**
 * Six types of late Gothic saints for the canopied niches on towers, buttresses and porches of St. Stephen's.
 * The photographs show that figures stand there and how they are draped, not who each of them is.
 */
/** world x, height, world z, compass bearing, scale; from the niches drawn in src/geometry/heroes/dom*.ts */
type Place = [number, number, number, number, number];
const AT: Record<string, Place[]> = {
  buch: [
  [259.23, 4.65, -286.59, 35, 0.618], [261.95, 8.95, -287.81, 35, 0.602], [228.03, 24.7, -229.4, 170, 1.022], [224.44, 45.2, -249.81, 350, 1.022], [207.2, 9, -311.75, 35, 1.129], [224.0, 4.4, -300.82, 52, 0.806],
  [207.18, 12.6, -256.18, 215, 1.129], [226.48, 8, -226.1, 170, 0.968], [223.5, 8, -228.31, 170, 0.968], [237.32, 8, -235.44, 80, 0.968]],
  heilige: [
  [264.56, 8.95, -286.21, 35, 0.602], [234.73, 63.2, -241.56, 80, 1.022], [224.28, 24.7, -250.69, 350, 1.022], [180.02, 8.6, -276.99, 305, 1.129], [224.01, 4.4, -298.48, 81.9, 0.806],
  [199.07, 12.6, -261.86, 215, 1.129], [228.73, 8, -227.79, 170, 0.968], [214.09, 8, -243.72, 305, 0.968], [219.45, 8, -250.39, 350, 0.968],
  [223.05, 3.89, -227.86, 215, 0.914]],
  bischof: [
  [267.13, 8.55, -284.41, 35, 0.753], [235.91, 45.2, -241.77, 80, 1.022], [217.58, 63.2, -238.54, 260, 1.022], [203.76, 8.6, -310.9, 305, 1.129], [240.76, 12.6, -286.8, 35, 1.129],
  [189.99, 9, -266.76, 215, 1.129], [198.62, 4.4, -262.23, 168.1, 0.806], [211.68, 8, -240.93, 305, 0.968], [218.13, 3.89, -231.3, 215, 0.914],
  [220.59, 3.89, -229.58, 215, 0.914]],
  schwert: [
  [259.45, 8.95, -289.56, 35, 0.602], [236.8, 24.7, -241.92, 80, 1.022], [216.4, 45.2, -238.33, 260, 1.022], [224.5, 12.6, -298.18, 35, 1.129], [232.61, 12.6, -292.51, 35, 1.129],
  [185.03, 9, -270.23, 215, 1.129], [196.42, 4.4, -261.42, 198, 0.806], [213.61, 8, -238.25, 260, 0.968], [215.68, 3.89, -233.02, 215, 0.914]],
  koenig: [
  [257.05, 8.95, -291.46, 35, 0.602], [227.67, 63.2, -231.47, 170, 1.022], [215.51, 24.7, -238.17, 260, 1.022], [216.78, 9, -305.04, 35, 1.129], [218.97, 4.4, -302.00, 348.1, 0.806],
  [180.41, 9, -273.47, 215, 1.129], [193.59, 4.4, -263.41, 232, 0.806], [212.9, 8, -235.55, 260, 0.968], [231.93, 8, -226.85, 125, 0.968]],
  moench: [
  [254.48, 8.55, -293.26, 35, 0.753], [227.87, 45.2, -230.29, 170, 1.022], [224.65, 63.2, -248.62, 350, 1.022], [211.83, 9, -308.51, 35, 1.129], [221.17, 4.4, -302.8, 18, 0.806],
  [215.33, 12.6, -250.47, 215, 1.129], [193.58, 4.4, -265.75, 261.9, 0.806], [216.0, 8, -233.51, 260, 0.968], [233.93, 8, -229.95, 125, 0.968]],
};

const [LIGHT, OCHRE] = ['#b0aaa0', '#a99f90'];
const cloth = (s: Sculpt, rails: V3[][], o: DrapeOpt = {}) => drape(s, rails, { thick: 0.04, amp: 0.035, top: 0.35, hem: 0.02, ...o });
const hoop = (y: number, a: number, b: number): V3[] => Array.from({ length: 14 }, (_, i): V3 => { const t = (i / 14) * Math.PI * 2; return [Math.sin(t) * a, y, 0.02 + Math.cos(t) * b]; });

/** gown to the feet and a mantle drawn across the front in hanging bowls; side = the arm that gathers it */
function robes(s: Sculpt, j: Joints, side: 1 | -1, seed: number, slim = 1) {
  cloth(s, [hoop(1.1, 0.17 * slim, 0.14), hoop(0.9, 0.2 * slim, 0.17), hoop(0.45, 0.24 * slim, 0.2), hoop(0.03, 0.27, 0.22)], { closed: true, folds: 14, seed });
  const [near, far, elbow, other] = side > 0 ? [j.shoulderL, j.shoulderR, j.elbowL, j.elbowR] : [j.shoulderR, j.shoulderL, j.elbowR, j.elbowL];
  cloth(s, [
    [add(near, [0, 0.06, 0.09]), add(near, [side * 0.05, 0.05, -0.05]), add(j.neck, [0, -0.02, -0.12]), add(far, [-side * 0.05, 0.05, -0.05]), add(far, [0, 0.06, 0.09])],
    [add(elbow, [side * 0.06, 0.02, 0.08]), add(elbow, [side * 0.08, 0, -0.08]), [0, 1.1, -0.23], add(other, [-side * 0.08, 0, -0.08]), add(other, [-side * 0.06, 0.02, 0.06])],
    [[side * 0.35, 0.62, 0.14], [side * 0.36, 0.62, -0.08], [0, 0.6, -0.26], [-side * 0.34, 0.62, -0.08], [-side * 0.33, 0.62, 0.08]],
    [[side * 0.34, 0.2, 0.14], [side * 0.36, 0.12, -0.08], [0, 0.08, -0.27], [-side * 0.35, 0.12, -0.08], [-side * 0.33, 0.14, 0.06]],
  ], { folds: 13, amp: 0.04, seed: seed + 1 });
  cloth(s, [
    [[-side * 0.27, 1.02, 0.08], [-side * 0.06, 1.02, 0.2], [side * 0.12, 1.06, 0.22], add(elbow, [-side * 0.02, 0.02, 0.12])],
    [[-side * 0.31, 0.82, 0.1], [-side * 0.08, 0.7, 0.25], [side * 0.12, 0.74, 0.27], add(elbow, [side * 0.02, -0.18, 0.12])],
    [[-side * 0.33, 0.62, 0.1], [-side * 0.1, 0.38, 0.27], [side * 0.12, 0.42, 0.29], [side * 0.31, 0.6, 0.18]],
    [[-side * 0.33, 0.48, 0.1], [-side * 0.08, 0.2, 0.27], [side * 0.14, 0.24, 0.29], [side * 0.33, 0.36, 0.17]],
  ], { folds: 6, amp: 0.055, drift: 0.6, top: 0.5, seed: seed + 4 });
}
const volume = (s: Sculpt, p: V3, r: { rx?: number; ry?: number; rz?: number }) => {
  s.slab(p, [0.2, 0.27, 0.07], 0.01, { k: 0.003, ...r });
  s.slab(p, [0.18, 0.25, 0.085], 0.004, { k: 0.002, ...r });
};

const saint = (key: string, name: string, about: string, tone: string, pose: HumanOpt, dress: (s: Sculpt, j: Joints) => void): Work => {
  const [first, ...also] = AT[key].map(([x, y, z, facing, scale]) => ({ x, y, z, facing, scale }));
  return {
    id: 'dom-heilige-' + key, name, place: 'Stephansdom', photo: 'stephansdom-details', series: 'Stephansdom', fixed: true, artist: '', year: '', about, ...first, also,
    build: (s) => {
      s.tone = tone;
      s.nearTris = 17000;
      s.farTris = 320;
      s.lathe([[0, -0.02], [0.3, -0.02], [0.3, 0.03], [0.28, 0.05], [0, 0.05]], tone, 10);
      s.at({ pos: [0, 0.05, 0] }, () => s.piece(() => {
        const j = human(s, { dress: 'robe', toes: 14, footL: [0.12, 0.08, 0.12], footR: [-0.12, 0.08, 0.05], headScale: 1.1, side: 3, ...pose });
        dress(s, j);
      }, 0.031));
    },
  };
};
const [L_UP, R_UP]: Array<Partial<HumanOpt>> = [
  { handL: [0.16, 1.16, 0.24], elbowL: [1, -0.6, 0], palmL: { palm: [0, 0.2, -1], dir: [-0.5, 0.8, 0.2], curl: 0.4 } },
  { handR: [-0.24, 1.18, 0.24], elbowR: [-1, -0.6, 0], holdR: [0, 1, 0] },
];

export default works(
  saint('buch', 'Heiliger mit Buch', 'Bearded saint with a book, in a canopied niche on the outside of the cathedral.', LIGHT,
    { ...L_UP, hair: 'wavy', beard: 'long', age: 0.7, handR: [-0.1, 1.1, 0.26], elbowR: [-1, -0.6, 0], palmR: { palm: [0.6, 0, -1], dir: [0.6, 0.6, 0.2], curl: 0.3 }, head: { yaw: 10, pitch: 10 } },
    (s, j) => { robes(s, j, 1, 3); s.detail(() => volume(s, add(j.handL, [-0.06, 0.08, 0.05]), { rx: -10, ry: -12 }), 0.013); }),
  saint('heilige', 'Gekrönte Heilige', 'Crowned female saint with a palm branch, in a canopied niche on the outside of the cathedral.', OCHRE,
    { ...L_UP, female: true, hair: 'long', hat: 'crown', age: 0, handR: [-0.24, 1.14, 0.22], elbowR: [-1, -0.6, 0], holdR: [0.1, 1, 0.05], side: -5, head: { yaw: -10, pitch: 8, tilt: 5 } },
    (s, j) => {
      robes(s, j, 1, 8, 0.92);
      s.detail(() => {
        volume(s, add(j.handL, [-0.03, 0.09, 0.05]), { rx: -8, ry: -14 });
        const g = j.gripR;
        s.limb(add(g, [-0.02, -0.16, -0.01]), add(g, [0.05, 0.5, 0.03]), 0.014, 0.01, { k: 0.004 });
        for (let i = 0; i < 7; i++) for (const e of [-1, 1]) s.limb(add(g, [0.012 + i * 0.006, 0.1 + i * 0.055, 0.012]), add(g, [0.012 + i * 0.006 + e * 0.07, 0.2 + i * 0.055, 0.02]), 0.016, 0.006, { k: 0.004 });
      }, 0.018);
    }),
  saint('bischof', 'Heiliger Bischof', 'Bishop with mitre and crozier, in a canopied niche on the outside of the cathedral.', LIGHT,
    { ...L_UP, ...R_UP, hair: 'short', hat: 'mitre', age: 0.6, handR: [-0.3, 1.2, 0.2], head: { yaw: 6, pitch: 8 } },
    (s, j) => {
      cloth(s, [hoop(1.1, 0.17, 0.14), hoop(0.7, 0.23, 0.18), hoop(0.03, 0.28, 0.22)], { closed: true, folds: 17, amp: 0.03, seed: 5 });
      // chasuble: falls to a point in front and lies over the forearms
      cloth(s, [
        [add(j.shoulderR, [-0.04, 0.06, 0.02]), add(j.neck, [-0.06, -0.02, 0.1]), add(j.neck, [0.06, -0.02, 0.1]), add(j.shoulderL, [0.04, 0.06, 0.02])],
        [add(j.elbowR, [-0.08, 0.06, 0.08]), [-0.1, 1.16, 0.23], [0.1, 1.16, 0.23], add(j.elbowL, [0.08, 0.06, 0.08])],
        [add(j.elbowR, [-0.08, -0.22, 0.06]), [-0.1, 0.82, 0.27], [0.1, 0.82, 0.27], add(j.elbowL, [0.08, -0.22, 0.06])],
        [[-0.3, 0.72, 0.12], [-0.07, 0.42, 0.26], [0.07, 0.42, 0.26], [0.3, 0.72, 0.12]],
      ], { folds: 6, amp: 0.045, seed: 11 });
      cloth(s, [[add(j.shoulderL, [0.02, 0.06, -0.04]), add(j.neck, [0, 0, -0.12]), add(j.shoulderR, [-0.02, 0.06, -0.04])], [[0.34, 0.9, -0.04], [0, 0.95, -0.24], [-0.34, 0.9, -0.04]], [[0.3, 0.46, -0.06], [0, 0.4, -0.27], [-0.3, 0.46, -0.06]]], { folds: 9, amp: 0.03, seed: 13 });
      s.detail(() => {
        volume(s, add(j.handL, [-0.04, 0.08, 0.05]), { rx: -10, ry: -12 });
        const x = j.gripR[0], z = j.gripR[2];
        s.limb([x, 0.02, z], [x, 1.72, z], 0.018, 0.018, { k: 0.002 });
        s.ball([x, 1.72, z], 0.035, { k: 0.004 });
        s.tube(Array.from({ length: 13 }, (_, i): V3 => { const a = -Math.PI / 2 + i * 0.62; const r = 0.105 - i * 0.006; return [x + Math.cos(a) * r * 1, 1.86 + Math.sin(a) * r, z]; }), 0.018, { k: 0.002 });
      }, 0.018);
    }),
  saint('schwert', 'Heiliger mit Schwert', 'Bald, bearded saint leaning on a sword, in a canopied niche on the outside of the cathedral.', LIGHT,
    { ...L_UP, hair: 'balding', beard: 'long', age: 0.8, handR: [-0.2, 1.0, 0.26], elbowR: [-1, -0.3, 0], holdR: [0, 1, 0], head: { yaw: -12, pitch: 10 } },
    (s, j) => {
      robes(s, j, 1, 12);
      s.detail(() => {
        volume(s, add(j.handL, [-0.05, 0.08, 0.05]), { rx: -10, ry: -12 });
        const [x, y, z] = j.gripR;
        s.limb([x, y - 0.1, z], [x, y + 0.1, z], 0.02, 0.02, { k: 0.002 });
        s.ball([x, y + 0.13, z], 0.035, { k: 0.003 });
        s.limb([x - 0.13, y - 0.1, z], [x + 0.13, y - 0.1, z], 0.02, 0.02, { k: 0.003 });
        s.slab([x, y / 2 - 0.04, z], [0.06, y - 0.12, 0.028], 0.008, { k: 0.002 });
      }, 0.018);
    }),
  saint('koenig', 'Heiliger König', 'Crowned saint with a sceptre, in a canopied niche on the outside of the cathedral.', OCHRE,
    { ...R_UP, hair: 'long', beard: 'full', hat: 'crown', age: 0.4, handL: [0.24, 1.06, 0.24], elbowL: [1, -0.5, 0], palmL: { palm: [0, 1, 0], dir: [-0.3, 0.1, 1], curl: 0.5 }, head: { yaw: 12, pitch: 8 } },
    (s, j) => {
      robes(s, j, -1, 17);
      s.detail(() => {
        s.ball(add(j.gripL, [0, 0.05, 0.02]), 0.068, { k: 0.003 });
        const d = norm(sub(add(j.gripR, [0, 1, 0]), j.gripR));
        s.limb(add(j.gripR, mul(d, -0.16)), add(j.gripR, mul(d, 0.36)), 0.017, 0.015, { k: 0.002 });
        for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2; s.tube([add(j.gripR, [0, 0.36, 0]), add(j.gripR, [Math.cos(a) * 0.05, 0.42, Math.sin(a) * 0.05]), add(j.gripR, [Math.cos(a) * 0.02, 0.48, Math.sin(a) * 0.02])], [0.018, 0.022, 0.012], { k: 0.006 }); }
      }, 0.018);
    }),
  saint('moench', 'Heiliger im Diakongewand', 'Young saint with a tonsure, his hands joined, in a canopied niche on the outside of the cathedral.', LIGHT,
    { hair: 'tonsure', age: 0.2, handL: [0.035, 1.26, 0.26], elbowL: [1, -0.6, 0], palmL: { palm: [-1, 0, 0.1], dir: [0, 1, 0.3] }, handR: [-0.035, 1.26, 0.26], elbowR: [-1, -0.6, 0], palmR: { palm: [1, 0, 0.1], dir: [0, 1, 0.3] }, head: { yaw: 8, pitch: 14 }, side: -4 },
    (s, j) => {
      cloth(s, [hoop(1.3, 0.17, 0.13), hoop(0.9, 0.22, 0.17), hoop(0.4, 0.25, 0.2), hoop(0.03, 0.28, 0.23)], { closed: true, folds: 17, amp: 0.034, seed: 21 });
      cloth(s, [hoop(1.34, 0.19, 0.15), hoop(1, 0.25, 0.2), hoop(0.6, 0.28, 0.23), hoop(0.34, 0.3, 0.24)], { closed: true, folds: 13, amp: 0.03, seed: 22 });
      for (const [E, H, x] of [[j.elbowL, j.handL, 1], [j.elbowR, j.handR, -1]] as Array<[V3, V3, number]>) cloth(s, [[add(E, [x * 0.04, 0.08, 0]), add(H, [x * 0.02, 0, -0.05])], [add(E, [x * 0.05, -0.14, 0]), add(H, [x * 0.04, -0.16, -0.05])], [add(E, [x * 0.05, -0.44, 0.02]), add(H, [x * 0.07, -0.4, -0.04])]], { folds: 5, amp: 0.028, seed: 24 });
    }),
);
