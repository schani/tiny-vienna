import { add, type V3 } from '../lib/math.ts';
import { human, putto } from '../lib/figure.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works, type Work } from '../lib/work.ts';
import { inChurch } from '../churchPlaces.ts';
import { cherubHead, lobedLeaf, plumes } from './saints.ts';
import { letter, measure } from '../letters.ts';
import { apostle, halo, mantle } from './peter-saints.ts';

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const GOLD = { m: 'gold', k: 0.004 };
const near = (s: Sculpt, n: number, f: number, m: string) => { s.tone = m; s.nearTris = n; s.farTris = f; };
/** flat spiral, opening at angle a0 */
const curl = (c: V3, r: number, a0: number, turns: number, n = 22): V3[] => range(n).map((i) => { const u = i / (n - 1), a = a0 + u * turns * 6.283, q = r * (1 - 0.82 * u); return [c[0] + Math.cos(a) * q, c[1] + Math.sin(a) * q, c[2] + 0.03 * u]; });
const sprig = (s: Sculpt, stem: V3[], n: number, L: number, w: number) => {
  s.tube(stem, 0.016, { k: 0.008 });
  for (const i of range(n)) {
    const q = (i / (n - 1)) * (stem.length - 1.001), j = Math.floor(q), p = [0, 1, 2].map((c) => stem[j][c] + (stem[j + 1][c] - stem[j][c]) * (q - j)) as V3;
    const a = Math.atan2(stem[j + 1][0] - stem[j][0], stem[j + 1][1] - stem[j][1]);
    for (const f of i === n - 1 ? [0] : [-1, 1]) s.at({ pos: p, rz: (-(a + f * 0.62) * 180) / Math.PI }, () => { s.ell([0, L / 2, 0.02], [w, L / 2, 0.028], { k: 0.008 }); s.limb([0, 0, 0.04], [0, L * 0.9, 0.04], 0.007, 0.004, { k: 0.004 }); });
  }
};

const LIME = '#a8a196';
/** hooded saint, hands at the breast, open halo */
const hooded = (s: Sculpt) => { near(s, 13000, 500, LIME); s.at({ scale: 1.32 }, () => s.piece(() => {
  const j = apostle(s, { tone: LIME, hair: 'short', headScale: 1.04, side: 3, head: { yaw: -14, pitch: 6 }, footL: [0.12, 0.07, 0.1], handR: [-0.04, 1.2, 0.25], elbowR: [-1, -0.5, 0], palmR: { palm: [0.2, 0, -1], dir: [0.8, 0.5, 0], curl: 0.3 }, handL: [0.08, 1.12, 0.27], elbowL: [1, -0.5, 0], palmL: { palm: [0, 0, -1], dir: [-0.8, 0.4, 0], curl: 0.3 } });
  s.tone = LIME;
  const h = j.head;
  s.detail(() => mantle(s, [[0.17, 0.03, 0.05, 20], [0.12, 0.11, 0.12, 48], [0, 0.13, 0.14, 62], [-0.14, 0.14, 0.13, 64], [-0.26, 0.22, 0.14, 70]].map(([y, rx, rz, open]) => range(9).map((i): V3 => { const a = ((i / 8) * 2 - 1) * (180 - open) * (Math.PI / 180); return add(h, [-Math.sin(a) * rx, y, -Math.cos(a) * rz]); })), { folds: 4, amp: 0.012, top: 0.1, thick: 0.022 }), 0.024);
  for (const f of [-1, 1]) { mantle(s, [[[f * 0.2, 1.46, -0.08], [f * 0.3, 1.38, 0], [f * 0.33, 1.26, 0.06]], [[f * 0.27, 0.8, -0.14], [f * 0.38, 0.76, -0.02], [f * 0.36, 0.8, 0.1]], [[f * 0.26, 0.1, -0.14], [f * 0.38, 0.08, -0.02], [f * 0.33, 0.12, 0.1]]], { folds: 4, amp: 0.045 }); mantle(s, [[[f * 0.1, 1.22, 0.24], [f * 0.24, 1.14, 0.16]], [[f * 0.12, 0.96, 0.24], [f * 0.32, 0.86, 0.14]], [[f * 0.14, 0.76, 0.22], [f * 0.32, 0.68, 0.12]]], { folds: 3, amp: 0.035 }); }
  s.tube([[-0.03, 0.98, 0.24], [0.02, 0.7, 0.26], [0, 0.4, 0.25]], 0.014, { k: 0.006 });
  halo(s, j, 0.2, 0.215);
}, 0.044)); };
/** crowned saint in a mantle with a sceptre */
const crowned = (s: Sculpt) => { near(s, 13000, 500, LIME); s.at({ scale: 1.3 }, () => s.piece(() => {
  const j = apostle(s, { tone: LIME, hair: 'long', beard: 'full', headScale: 1.04, side: -4, head: { yaw: 14, pitch: 2 }, footR: [-0.12, 0.07, 0.12], handL: [0.34, 1.12, 0.2], elbowL: [1, -0.4, 0], fistL: true, handR: [-0.06, 1.16, 0.26], elbowR: [-1, -0.5, 0], palmR: { palm: [0.2, 0, -1], dir: [0.8, 0.4, 0], curl: 0.3 } });
  s.tone = LIME;
  s.at({ pos: add(j.head, [0, 0.09, 0]) }, () => { s.lathe([[0.1, 0], [0.12, 0.01], [0.12, 0.05], [0.112, 0.06], [0.125, 0.14], [0.105, 0.22], [0.05, 0.27], [0, 0.28]], LIME, 24); for (const i of range(8)) { const a = i * 0.785; s.ell([Math.sin(a) * 0.125, 0.085, Math.cos(a) * 0.125], [0.022, 0.045, 0.014], { k: 0.008 }); } s.limb([0, 0.27, 0], [0, 0.4, 0], 0.012, 0.012, { k: 0 }); s.limb([-0.05, 0.35, 0], [0.05, 0.35, 0], 0.012, 0.012, { k: 0 }); });
  s.limb([0.36, 0.86, 0.22], [0.33, 1.7, 0.2], 0.014, 0.012, { k: 0 });
  s.ball([0.33, 1.72, 0.2], 0.035, { k: 0.006 });
  mantle(s, [[[-0.22, 1.42, 0.06], [0, 1.34, 0.17], [0.22, 1.42, 0.06]], [[-0.3, 1.04, 0.12], [0, 0.96, 0.24], [0.28, 1.02, 0.12]], [[-0.32, 0.7, 0.12], [0, 0.6, 0.25], [0.3, 0.78, 0.12]]], { folds: 6, amp: 0.045 });
  for (const f of [-1, 1]) mantle(s, [[[f * 0.22, 1.46, -0.08], [f * 0.31, 1.38, 0], [f * 0.34, 1.26, 0.06]], [[f * 0.27, 0.8, -0.14], [f * 0.39, 0.76, -0.02], [f * 0.37, 0.8, 0.1]], [[f * 0.26, 0.1, -0.14], [f * 0.4, 0.08, -0.02], [f * 0.34, 0.12, 0.1]]], { folds: 5, amp: 0.05 });
}, 0.044)); };

const OAK = '#8a4f35';
/** winged child's head on a door leaf */
const doorCherub = (s: Sculpt) => {
  near(s, 10000, 250, OAK);
  s.piece(() => {
    cherubHead(s, [0, 0.03, 0.06], [0, -0.05, 1], 0.17);
    for (const f of [-1, 1]) {
      s.tube([[f * 0.06, -0.02, 0.02], [f * 0.13, 0.05, 0.03], ...curl([f * 0.21, 0.0, 0.02], 0.085, f > 0 ? 2.4 : 0.74, -f * 1.1, 16)], [0.03, 0.032, ...range(16).map((i) => 0.026 - i * 0.0011)], { k: 0.008 });
      s.tube([[f * 0.12, 0.06, 0.02], [f * 0.2, 0.1, 0.025], [f * 0.29, 0.07, 0.015]], [0.02, 0.022, 0.008], { k: 0.008 });
      plumes(s, [[f * 0.02, -0.06, 0.03], [f * 0.08, -0.03, 0.035], [f * 0.13, 0.02, 0.03]], [f * 0.2, -1, 0], [f * 0.8, -0.5, 0], 0.1, { n: 6, r: 0.016 });
    }
  }, 0.009);
};
const PLASTER = '#d6d7d5';
/** round field between curls and laurel in the gable */
const wreath = (s: Sculpt) => {
  near(s, 12000, 300, PLASTER);
  s.piece(() => { s.tone = PLASTER; s.ell([0, 0, -0.01], [0.5, 0.5, 0.05], { k: 0.004 }); s.ring([0, 0, 0.04], 0.49, 0.04, [0, 0, 1], { k: 0.004 }); s.ring([0, 0, 0.03], 0.41, 0.018, [0, 0, 1], { k: 0.004 }); }, 0.022);
  s.piece(() => {
    for (const f of [-1, 1]) {
      s.tube([[f * 0.5, 0.1, 0.05], [f * 0.6, 0.3, 0.06], ...curl([f * 0.52, 0.46, 0.05], 0.11, f > 0 ? -0.4 : 3.54, f * 1.4, 18)], 0.03, { k: 0.01 });
      sprig(s, [[f * 0.12, -0.6, 0.05], [f * 0.55, -0.5, 0.05], [f * 0.84, -0.18, 0.05], [f * 0.92, 0.2, 0.04]], 8, 0.27, 0.06);
    }
    for (const f of [-1, 1]) s.slab([f * 0.09, -0.58, 0.09], [0.13, 0.14, 0.08], 0.01, { rz: f * 12 });
  }, 0.022);
};
const GREY = '#c4c3bc';
/** wide cartouche with scrolled ears and leaves */
const cartouche = (s: Sculpt) => {
  near(s, 14000, 350, GREY);
  s.piece(() => {
    s.ell([0, 0.05, 0.02], [0.72, 0.46, 0.12], { k: 0.03 });
    s.ell([0, 0.08, 0.1], [0.5, 0.32, 0.12], { k: 0.01 });
    s.tube(range(33).map((i): V3 => { const a = (i / 32) * 6.283; return [Math.sin(a) * 0.55, 0.07 + Math.cos(a) * 0.36, 0.13]; }), 0.035, { k: 0.01 });
    for (const f of [-1, 1]) {
      s.tube([[f * 0.1, 0.5, 0.1], [f * 0.4, 0.5, 0.12], ...curl([f * 0.66, 0.42, 0.1], 0.13, f > 0 ? 2 : 1.14, -f * 1.4, 18)], 0.05, { k: 0.015 });
      s.tube([[f * 0.66, 0.2, 0.08], [f * 0.78, 0, 0.08], ...curl([f * 0.7, -0.22, 0.08], 0.12, f > 0 ? 0.6 : 2.54, -f * 1.3, 18)], 0.045, { k: 0.015 });
      s.tube([[f * 0.6, -0.3, 0.06], [f * 1.0, -0.1, 0.06], [f * 1.4, -0.24, 0.05]], [0.05, 0.05, 0.02], { k: 0.02 });
      for (const [x, y, d, L] of [[0.9, -0.12, 30, 0.3], [1.1, -0.12, 60, 0.32], [1.3, -0.2, 95, 0.28], [1.0, -0.2, 130, 0.22], [1.2, -0.22, 140, 0.2]]) lobedLeaf(s, [f * x, y, 0.07], L, f * d);
      s.tube([[f * 0.05, -0.34, 0.1], [f * 0.2, -0.45, 0.1], [f * 0.12, -0.6, 0.1]], [0.04, 0.04, 0.02], { k: 0.015 });
    }
    for (const d of [-26, 0, 26]) lobedLeaf(s, [d * 0.004, -0.36, 0.11], 0.32, 180 + d);
  }, 0.023);
};
const PALE = '#ddd2bb';
/** sunflower with a face over a ribbed shield with a cross, scroll below */
const sunflower = (s: Sculpt) => {
  near(s, 16000, 400, PALE);
  s.block([0, 0.05, 0.12], [1.0, 0.1, 0.22], PALE);
  s.piece(() => {
    const c: V3 = [0, 1.18, 0.12];
    for (const [n, r, o] of [[17, 0.34, 0], [17, 0.3, 0.18]]) for (const i of range(n)) { const a = (i / n) * 6.283 + o; s.tube([add(c, [Math.sin(a) * 0.17, Math.cos(a) * 0.17, 0.02]), add(c, [Math.sin(a) * 0.26, Math.cos(a) * 0.26, 0.045]), add(c, [Math.sin(a) * r, Math.cos(a) * r, 0.01])], [0.028, 0.036, 0.006], { k: 0.006 }); }
    s.ell(c, [0.2, 0.2, 0.08], { k: 0.01 });
    s.ring(add(c, [0, 0, 0.05]), 0.17, 0.018, [0, 0, 1], { k: 0.006 });
    s.detail(() => { for (const f of [-1, 1]) { s.ell(add(c, [f * 0.05, 0.035, 0.08]), [0.026, 0.012, 0.014], { k: 0.006 }); s.ell(add(c, [f * 0.055, 0.07, 0.074]), [0.034, 0.008, 0.012], { k: 0.006 }); } s.limb(add(c, [0, 0.05, 0.08]), add(c, [0, -0.015, 0.1]), 0.012, 0.018, { k: 0.01 }); s.ell(add(c, [0, -0.06, 0.078]), [0.036, 0.011, 0.014], { k: 0.006 }); }, 0.01);
    // shield tapering downwards
    for (const i of range(9)) { const y = 0.84 - i * 0.062, w = 0.21 - i * 0.012; s.tube([[-w, y, 0.1], [0, y - 0.012, 0.2], [w, y, 0.1]], 0.036, { k: 0.008 }); }
    s.slab([0, 0.62, 0.23], [0.045, 0.34, 0.03], 0.006); s.slab([0, 0.7, 0.23], [0.17, 0.045, 0.03], 0.006);
    for (const f of [-1, 1]) sprig(s, [[f * 0.12, 0.3, 0.1], [f * 0.27, 0.5, 0.1], [f * 0.3, 0.9, 0.1]], 6, 0.17, 0.04);
    for (const f of [-1, 1]) { s.tube([[f * 0.42, 0.3, 0.12], [f * 0.52, 0.36, 0.14], [f * 0.5, 0.2, 0.14]], [0.03, 0.05, 0.04], { k: 0.01, squash: [[0, 0, 1], 0.7] }); }
    s.sheet([0.36, 0.17].map((y) => range(9).map((i): V3 => { const u = i / 4 - 1; return [u * 0.44, y - 0.09 * (1 - u * u), 0.17 + 0.09 * (1 - u * u)]; })), 0.03, { k: 0.008 });
  }, 0.017);
  const word = 'TENUI NEC DIMITTAM';
  const all = measure(word, 1);
  for (const i of range(word.length)) { const u = ((measure(word.slice(0, i + 1), 1) - (word[i] === ' ' ? 0 : measure(word[i], 1) / 2)) / all) * 1.8 - 0.9; if (word[i] !== ' ') s.at({ pos: [u * 0.44, 0.26 - 0.09 * (1 - u * u), 0.19 + 0.09 * (1 - u * u)], ry: u * 22, rz: u * 21 }, () => letter(s, word[i], [0, 0, 0.004], 0.9 / all, undefined, '#7d725d')); }
};
/** Saint Anne with Mary and the child, in the niche */
const anne = (s: Sculpt) => { const m = '#a5977b'; near(s, 12000, 400, m); s.at({ scale: 0.76 }, () => s.piece(() => {
  const j = human(s, { dress: 'robe', female: true, hair: 'long', tone: m, side: -4, head: { yaw: 12, pitch: 14 }, handR: [-0.2, 1.0, 0.26], elbowR: [-1, -0.4, 0], handL: [0.24, 1.06, 0.24], elbowL: [1, -0.4, 0] });
  s.tone = m;
  const h = j.head;
  s.detail(() => mantle(s, [[0.16, 0.03, 0.05, 20], [0.12, 0.1, 0.11, 48], [0, 0.125, 0.135, 62], [-0.16, 0.15, 0.13, 66], [-0.32, 0.24, 0.12, 72]].map(([y, rx, rz, open]) => range(9).map((i): V3 => { const a = ((i / 8) * 2 - 1) * (180 - open) * (Math.PI / 180); return add(h, [-Math.sin(a) * rx, y, -Math.cos(a) * rz]); })), { folds: 4, amp: 0.012, top: 0.1, thick: 0.02 }), 0.024);
  for (const f of [-1, 1]) mantle(s, [[[f * 0.22, 1.42, 0], [f * 0.3, 1.3, 0.06]], [[f * 0.28, 0.8, 0.02], [f * 0.36, 0.8, 0.12]], [[f * 0.26, 0.1, 0.02], [f * 0.36, 0.1, 0.12]]], { folds: 4, amp: 0.045 });
  s.at({ pos: [0.24, 0.98, 0.18], ry: -16, scale: 0.46 }, () => putto(s, { wings: false, tone: m, hair: 'curly', pelvis: [0, 0.36, 0], footL: [0.1, 0, 0.24], footR: [-0.1, 0, 0.22], kneeL: [0.2, 0.6, 1], kneeR: [-0.2, 0.6, 1], handR: [-0.28, 0.74, 0.14], handL: [0.22, 0.66, 0.2] }));
  s.at({ pos: [-0.24, 0, 0.24], ry: 16, scale: 0.6 }, () => human(s, { dress: 'gown', female: true, hair: 'long', tone: m, head: { yaw: 10, pitch: -8 }, handL: [0.02, 1.16, 0.26], handR: [-0.02, 1.16, 0.26], elbowL: [1, -0.5, 0], elbowR: [-1, -0.5, 0] }));
}, 0.039)); };
/** gilt name of Jesus in rays over a shield, on the grille above the door */
const grille = (s: Sculpt) => {
  near(s, 6000, 160, 'gold');
  s.piece(() => {
    for (const i of range(16)) { const a = i * 0.3927; s.limb([Math.sin(a) * 0.09, 0.5 + Math.cos(a) * 0.09, 0], [Math.sin(a) * (i % 2 ? 0.15 : 0.19), 0.5 + Math.cos(a) * (i % 2 ? 0.15 : 0.19), 0], 0.01, 0.003, GOLD); }
    s.ring([0, 0.5, 0], 0.095, 0.01, [0, 0, 1], GOLD);
    for (const f of [-1, 1]) s.limb([f * 0.035, 0.45, 0.01], [f * 0.035, 0.55, 0.01], 0.008, 0.008, GOLD);
    s.limb([-0.035, 0.5, 0.01], [0.035, 0.5, 0.01], 0.008, 0.008, GOLD); s.limb([0, 0.5, 0.01], [0, 0.57, 0.01], 0.007, 0.007, GOLD);
    s.tube([[-0.14, 0.27, 0], [-0.14, 0.1, 0], [0, -0.06, 0], [0.14, 0.1, 0], [0.14, 0.27, 0], [0, 0.25, 0], [-0.14, 0.27, 0]], 0.012, GOLD);
    s.limb([0, 0.0, 0], [0, 0.22, 0], 0.01, 0.01, GOLD); s.limb([-0.06, 0.15, 0], [0.06, 0.15, 0], 0.01, 0.01, GOLD);
    for (const f of [-1, 1]) s.tube(curl([f * 0.21, 0.2, 0], 0.07, f > 0 ? 2.6 : 0.54, -f * 1.2, 14), 0.009, GOLD);
    s.tube([[-0.2, -0.04, 0], [0, -0.13, 0.01], [0.2, -0.04, 0]], 0.018, GOLD);
  }, 0.009);
};

const part = (place: string, id: string, name: string, about: string, photo: string, p: ReturnType<typeof inChurch> & Pick<Work, 'wall'>, build: Work['build'], also?: Array<ReturnType<typeof inChurch>>): Work => ({ id, name, about, place, series: place, photo, artist: '', year: '', fixed: true, ...p, build, ...(also ? { also } : {}) });

export default works(
  part('Franziskanerkirche', 'franz-kapuze', 'Heiliger mit Kapuze', 'Hooded saint on the left shoulder of the gable.', 'franziskaner', { ...inChurch('franz', -7.95, 22.12, -0.35, -6), wall: 'w1272026724' }, hooded),
  part('Franziskanerkirche', 'franz-krone', 'Gekrönter Heiliger', 'Crowned saint with a sceptre on the right shoulder of the gable.', 'franziskaner', { ...inChurch('franz', 7.95, 22.12, -0.35, 6), wall: 'w1272026724' }, crowned),
  part('Ursulinenkirche', 'ursula-tor', 'Engelsköpfe am Tor', 'Cherub heads on the leaves of the door.', 'ursula', inChurch('ursula', -0.48, 2.86, -0.26), doorCherub, [inChurch('ursula', 0.48, 2.86, -0.26)]),
  part('Lutherische Stadtkirche', 'luther-kranz', 'Kranz im Giebel', 'Round field with laurel in the gable.', 'luther-reform', inChurch('luther', 0, 15.6, 0.25), wreath),
  part('Reformierte Stadtkirche', 'reform-kartusche', 'Kartusche im Giebel', 'Scrolled cartouche in the segmental gable.', 'luther-reform', inChurch('reform', 0, 14.35, 0.12), cartouche),
  part('Annakirche', 'anna-sonnenblume', 'Sonnenblume', 'Sunflower and shield with the words TENUI NEC DIMITTAM over the side door.', 'annakirche', inChurch('annaSide', -3.2, 3.3, 0), sunflower),
  part('Annakirche', 'anna-selbdritt', 'Heilige Anna', 'Saint Anne with Mary and the child in the niche of the portal.', 'annakirche', inChurch('annaPorch', 0, 5.36, -0.22), anne),
  part('Annakirche', 'anna-gitter', 'Gitter über dem Tor', 'Gilt name of Jesus and shield on the grille.', 'annakirche', inChurch('annaPorch', 0, 3.6, -0.26), grille),
);
