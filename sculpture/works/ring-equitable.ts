import { add, type V3 } from '../lib/math.ts';
import { drape, hoop } from '../lib/drape.ts';
import { putto } from '../lib/figure.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { cable, net, turned as wheel } from '../ornament.ts';
import { works } from '../lib/work.ts';
import { SIDES, curl, figure, lady, many, raptor, sitting, turned, type Side } from './ring-lib.ts';

/** Bronzes of the Palais Equitable at Stock-im-Eisen. */
const BRONZE = '#4b524b';
const PORTAL = '#6a5c4d';

function adler(s: Sculpt) {
  s.tone = BRONZE;
  s.nearTris = 26000;
  s.farTris = 1100;
  s.at({ scale: 1.3 }, () => raptor(s, 0.045, { turn: 74, span: 1.25, rise: 1.25 }));
}

/** seated woman, a child at her left knee */
function gruppe(s: Sculpt) {
  s.tone = PORTAL;
  s.nearTris = 40000;
  s.farTris = 1800;
  s.slab([0, 0.08, 0], [1.9, 0.16, 1.0], 0.03);
  s.at({ pos: [0, 0.16, 0.02], scale: 1.92 }, () => {
    sitting(s, 0.045, 1, {
      hair: 'bun', head: { yaw: -14, pitch: 8 }, handR: [-0.52, 0.86, 0.18], elbowR: [-1, 0.1, -0.4], handL: [0.4, 0.8, 0.22], elbowL: [1, -0.1, -0.4],
    });
  });
  s.at({ pos: [0.62, 0.16, 0.34], ry: -16, scale: 1.22 }, () => putto(s, { wings: false, hair: 'curly', head: { yaw: -34, pitch: -14 }, handR: [-0.28, 0.84, 0.1], handL: [0.2, 0.6, 0.24], footL: [0.12, 0.05, 0.04], footR: [-0.1, 0.05, 0.1] }));
}

/** woman growing out of a tapering pillar, a volute capital on her head; the outer hand holds a staff of leaves */
const herme = (sg: Side) => (s: Sculpt) => {
  s.tone = PORTAL;
  s.nearTris = 24000;
  s.farTris = 1100;
  const O = (x: number, y: number, z: number): V3 => [sg * x, y, z];
  const outer = { hand: O(0.34, 1.22, 0.26), elbow: O(0.8, -0.7, -0.1) }, inner = { hand: O(0.1, 1.04, 0.24), elbow: O(-1, -0.4, 0) };
  const [l, r] = sg > 0 ? [outer, inner] : [inner, outer];
  s.at({ pos: [0, 1.05, 0], scale: 1.35 }, () => figure(s, 0.042, {
    female: true, dress: 'nude', headScale: 1.1, hair: 'long', head: { yaw: -sg * 10, pitch: 10 }, footL: [0.05, 0.1, 0], footR: [-0.05, 0.1, 0], handL: l.hand, elbowL: l.elbow, handR: r.hand, elbowR: r.elbow, traits: { brow: 0.4 },
  }, ({ j, F }) => {
    // shaft below, sheathed in cloth from the hips
    s.tube([[0, -0.1, 0], [0, 0.4, 0], [0, 0.95, 0]], [0.13, 0.19, 0.2], { k: 0.02, folds: { n: 13, amp: 0.018, twist: 0.3 } });
    s.detail(() => {
      drape(s, [hoop([0, 1.06, 0], 0.2, 0.17, 0, 330, 12), hoop([0, 0.8, 0], 0.25, 0.22, 0, 330, 12), hoop([0, 0.36, 0.02], 0.24, 0.21, 0, 330, 12)], { closed: true, folds: 13, amp: 0.045, top: 0.6, seed: 4 + sg, hem: 0.04, drift: 1.2, thick: 0.03 });
      drape(s, [[F(-0.17, 0.4, 0.01), F(0, 0.2, 0.02), F(0.17, 0.06, 0.02)], [F(-0.17, 0.3, 0.02), F(0, 0.08, 0.03), F(0.18, -0.04, 0.03)]], { folds: 4, amp: 0.02, seed: 3 });
    }, 0.034, 0.8);
    const g = sg > 0 ? j.gripL : j.gripR;
    s.tube([add(g, [0, -0.2, 0]), g, add(g, [sg * 0.12, 0.42, 0])], 0.022, { k: 0.004 });
    for (let i = 0; i < 6; i++) for (const e of SIDES) s.tube([add(g, [sg * (0.02 + i * 0.018), 0.08 + i * 0.06, 0]), add(g, [sg * (0.02 + i * 0.018) + e * 0.08, 0.14 + i * 0.06, 0.03])], [0.022, 0.01], { k: 0.004 });
  }));
  // capital: basket, volutes, slab
  s.piece(() => {
    turned(s, [[0.2, 3.5], [0.25, 3.53], [0.23, 3.58], [0.25, 3.72], [0.35, 3.97]]);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, d = (r: number, y: number): V3 => [Math.sin(a) * r, y, Math.cos(a) * r]; s.tube([d(0.24, 3.6), d(0.28, 3.76), d(0.37, 3.84)], [0.05, 0.06, 0.03], { k: 0.008 }); }
    for (const e of SIDES) s.tube(curl([e * 0.36, 3.86, 0.24], 0.15, e > 0 ? 0.25 : 0.25, -e * 1.4), 0.05, { k: 0.008 });
    s.slab([0, 4.03, 0], [0.98, 0.13, 0.78], 0.02, { k: 0.006 });
  }, 0.04);
  s.piece(() => {
    s.slab([0, 0.28, 0], [0.52, 0.56, 0.46], 0.03, { k: 0.02 });
    s.slab([0, 0.6, 0], [0.62, 0.1, 0.56], 0.03, { k: 0.01 });
    s.ell([0, 0.32, 0.25], [0.18, 0.18, 0.08], { k: 0.02 });
    s.tube([[0, 0.66, 0], [0, 1.1, 0]], [0.21, 0.23], { k: 0.02 });
  }, 0.045);
};

/** The banded stone shaft sits on the projecting balcony course. The
 * crocket fringe and lantern are metal (Palais Equitable, Ansicht 1/2). */
function gehaeuse(s: Sculpt, y: number, h: number) {
  const t = y + h, stone = '#b8a99b', trim = '#c1b3a3';
  const copper = '#536059', dark = '#373f3c';
  const metal = { m: copper, front: null }, origin: V3 = [0, 0, 0];
  const radial = (a: number, r: number, y: number): V3 => [r * Math.sin(a), y, r * Math.cos(a)];
  // Cantilever and the two wall cramps. The corner returns are deeper
  // than the face of a pier when seen along its bisector.
  s.block([0, -0.021, -0.235], [0.83, 0.19, 1.3], stone);
  s.block([0, -0.167, -0.295], [0.72, 0.11, 1.26], stone);
  s.block([0, y - 0.1, -0.475], [0.48, 0.13, 0.84], stone);
  s.block([0, t + 0.12, -0.49], [0.48, 0.14, 0.8], dark);
  s.turned([
    [0.40, 0.07, 0], [0.40, 0.132, 20], [0.36, 0.166, 52], [0.33, 0.2, 20],
    [0.275, 0.31, 32], [0.25, 0.38, 0], [0.30, 0.401, -50], [0.31, 0.43, 0],
    [0.30, 0.473, 23], [0.25, 0.51, 56], [0.229, 0.525, 0],
  ], [[0.4, 0.07, 0], [0.38, 0.16, 35], [0.26, 0.37, 10], [0.29, 0.45, 0], [0.23, 0.53, 50]], stone, 24);
  // Follow each flute along the helix, so the arrises stay continuous.
  net(s, Array.from({ length: 13 }, (_, j) => Array.from({ length: 81 }, (_, i) => {
    const u = j / 12, a = Math.PI * i / 40 + 1.98 * u;
    const r = j === 0 || j === 12 ? 0.244 : 0.229 + 0.008 * Math.sin(Math.PI * u) + 0.0085 * Math.cos(i * Math.PI / 2);
    return radial(a, r, 0.51 + (y - 0.91) * u);
  })), { front: null, m: trim, crease: 77 });
  s.farOnly(() => wheel(s, origin, [[0.232, 0.51], [0.233, y - 0.4]], 12, { front: null, far: true, m: trim }));
  s.turned([
    [0.23, y - 0.414, 0], [0.262, y - 0.397, -50], [0.268, y - 0.37, 0],
    [0.25, y - 0.346, 38], [0.27, y - 0.26, -15], [0.349, y - 0.19, -40],
    [0.382, y - 0.177, -56], [0.405, y - 0.146, -20], [0.414, y - 0.106, 0],
    [0.4, y - 0.083, 45], [0.415, y - 0.07, -25], [0.413, y - 0.012, 0],
    [0.392, y, 78], [0, y, 90],
  ], [[0.24, y - 0.42, 0], [0.27, y - 0.28, -20], [0.41, y - 0.15, -25], [0.41, y, 0], [0, y, 90]], trim, 24);
  const tau = Math.PI * 2;
  for (let i = 0; i < 14; i++) {
    const a = tau * i / 14;
    for (const [base, r, dir] of [[0.38, 0.268, -1], [y - 0.35, 0.265, 1]]) {
      cable(s, [radial(a, r - 0.022, base), radial(a, r + 0.032, base + dir * 0.072),
        radial(a, r + 0.083, base + dir * 0.111), radial(a, r + 0.071, base + dir * 0.162)],
      u => 0.016 + 0.044 * Math.sin(Math.PI * u), { ...metal, n: 5 });
    }
  }
  // Shallow bell with a hollow soffit and a pierced lantern.
  wheel(s, origin, [[0, t + 0.37], [0.27, t + 0.31], [0.47, t + 0.17], [0.49, t + 0.05],
    [0.55, t + 0.05], [0.55, t + 0.14], [0.5, t + 0.16], [0.465, t + 0.248],
    [0.37, t + 0.345], [0.19, t + 0.415], [0.18, t + 0.48], [0, t + 0.48]], 20, { ...metal, far: true });
  wheel(s, origin, [[0, t + 0.735], [0.195, t + 0.735], [0.19, t + 0.79],
    [0.083, t + 0.85], [0.045, t + 0.931], [0, t + 0.983]], 10, { ...metal, far: true });
  for (let i = 0; i < 8; i++) {
    const a = tau * i / 8;
    cable(s, [radial(a, 0.14, t + 0.46), radial(a, 0.14, t + 0.76)], 0.03, { ...metal, n: 5, far: true });
    cable(s, [radial(a, 0.16, t + 0.466), radial(a, 0.39, t + 0.35), radial(a, 0.5, t + 0.24),
      radial(a, 0.535, t + 0.15), radial(a, 0.548, t - 0.141)], 0.024, { ...metal, n: 6 });
    for (let j = 0; j < 4; j++) {
      const b = a + j * tau / 32;
      cable(s, Array.from({ length: 7 }, (_, k) => {
        const u = (j + k / 6) / 4;
        return radial(b + k * tau / 192, 0.53, t - 0.092 + 0.14 * Math.sin(Math.PI * u) + 0.038 * Math.sin(Math.PI * k / 6));
      }), 0.013, { ...metal, n: 5 });
    }
    cable(s, Array.from({ length: 11 }, (_, j) => radial(a + tau * j / 80, 0.524,
      t - 0.08 + 0.195 * Math.sin(Math.PI * j / 10))), 0.022, { ...metal, n: 5 });
  }
}
/** young woman holding her mantle and a book */
function eckfrau(s: Sculpt) {
  s.tone = BRONZE;
  s.nearTris = 30000;
  s.farTris = 2450;
  gehaeuse(s, 1.72, 2.72);
  s.at({ pos: [0, 1.72, 0.02], scale: 1.36 }, () => lady(s, 0.045, 1, { head: { yaw: -16, pitch: 12 }, handR: [0.02, 1.2, 0.24], elbowR: [-1, -0.5, 0], handL: [0.27, 0.94, 0.16], elbowL: [1, 0, -0.4] }, { seed: 7 }, () => s.slab([-0.02, 1.22, 0.28], [0.2, 0.26, 0.06], 0.01, { k: 0.006, rz: 14 })));
}
/** bearded man in a doublet, arms crossed over a sword hilt */
function eckmann(s: Sculpt) {
  s.tone = BRONZE;
  s.nearTris = 30000;
  s.farTris = 2450;
  gehaeuse(s, 1.72, 2.72);
  s.at({ pos: [0, 1.72, 0.02], scale: 1.36 }, () => figure(s, 0.045, {
    dress: 'tunic', hem: 0.62, beard: 'full', hat: 'cap', headScale: 1.1, side: -5, head: { yaw: 18, pitch: 10 }, footR: [-0.12, 0.07, 0], footL: [0.17, 0.07, 0.14],
    handR: [0.1, 1.2, 0.22], elbowR: [-1, -0.4, 0], handL: [0.24, 0.92, 0.18], elbowL: [1, 0, -0.4], cloak: { hem: 0.3, wide: 0.3 },
  }, ({ j }) => s.tube([add(j.gripL, [-0.02, 0.1, 0]), add(j.gripL, [0.06, -0.8, 0.02])], [0.022, 0.016], { k: 0.004 })));
}

const w = { place: 'Stock-im-Eisen-Platz 3', artist: 'unknown', year: '1891', photo: 'equitable', fixed: true, wall: 'w110548909' };
export default works(
  { ...w, id: 'equitable-adler', name: 'Bronze eagle', about: 'Eagle of the Equitable insurance company on the dormers of the dome.', ...many([{ x: 111.63, y: 35.25, z: -205.22, facing: 12.8 }, { x: 104.64, y: 35.02, z: -201.93, facing: 282.8 }, { x: 116.51, y: 35.02, z: -199.24, facing: 102.8 }]), build: adler },
  { ...w, id: 'equitable-gruppe', name: 'Seated woman with child', about: 'Group over the portal.', x: 111.95, y: 7.7, z: -206.6, facing: 12.8, build: gruppe },
  { ...w, id: 'equitable-herme-l', name: 'Herm', about: 'Herm beside the portal.', x: 110.59, y: 1.5, z: -207.06, facing: 12.8, build: herme(-1) },
  { ...w, id: 'equitable-herme-r', name: 'Herm', about: 'Herm beside the portal.', x: 113.36, y: 1.5, z: -206.44, facing: 12.8, build: herme(1) },
  { ...w, id: 'equitable-eckfrau', name: 'Corner bronze', about: 'Bronze figure under a canopy at the corners of the first floor.', ...many([{ x: 104.84, y: 12.53, z: -208.13, facing: 354.3 }, { x: 118.92, y: 12.53, z: -204.97, facing: 12.6 }]), build: eckfrau },
  { ...w, id: 'equitable-eckmann', name: 'Corner bronze', about: 'Bronze figure under a canopy at the corners of the first floor.', ...many([{ x: 99.1, y: 12.53, z: -207.99, facing: 323.2 }, { x: 123.33, y: 12.53, z: -202.56, facing: 48.2 }]), build: eckmann },
);
