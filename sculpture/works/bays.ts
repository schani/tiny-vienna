import { add, cross, lerp, mul, norm, sub, type V3 } from '../lib/math.ts';
import { drape } from '../lib/drape.ts';
import { human, type HumanOpt, type Joints } from '../lib/figure.ts';
import { spline } from '../lib/head.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { inscribe } from '../letters.ts';

type P2 = Array<[number, number]>;
type Pt = (x: number, y: number, z: number) => V3;
/** a figure with frames to dress it by: H = head at life size (own left, up, front), T = torso from the pelvis */
interface Fig { j: Joints; H: Pt; T: Pt }
function figure(s: Sculpt, cell: number, o: HumanOpt, extra: (f: Fig) => void) {
  return s.piece(() => {
    const j = human(s, o);
    const hX = norm(cross(j.headUp, j.look));
    const X = norm(sub(j.shoulderL, j.shoulderR));
    const Z = norm(cross(X, norm(sub(j.neck, j.pelvis))));
    const Y = cross(Z, X);
    extra({
      j,
      H: (x, y, z) => add(j.head, add(add(mul(hX, x), mul(j.headUp, y)), mul(j.look, z))),
      T: (x, y, z) => add(j.pelvis, add(add(mul(X, x), mul(Y, y)), mul(Z, z))),
    });
  }, cell);
}

/** Duke in the shell niche of an aedicule; laid out in pixels of a front view, 200 to the metre (bay of 5.8 m on the survey) */
function jasomirgott(s: Sculpt) {
  const st = '#cfcac0', dk = '#b9b3a8', fig = '#bdb6aa';
  s.nearTris = 90000;
  s.farTris = 11000;
  const X = (p: number) => (p - 640) / 200, Y = (p: number) => (1600 - p) / 200;
  const box = (x0: number, x1: number, y0: number, y1: number, z: number, m = st, z0 = -0.05) => s.block([(X(x0) + X(x1)) / 2, (Y(y0) + Y(y1)) / 2, (z0 + z) / 2], [X(x1) - X(x0), Y(y1) - Y(y0), z - z0], m);
  const both = (x0: number, x1: number, y0: number, y1: number, z: number, m = st, z0 = -0.05) => { box(x0, x1, y0, y1, z, m, z0); box(1280 - x1, 1280 - x0, y0, y1, z, m, z0); };
  /** outline seen from the front, y in pixels, from z0 to z1 */
  const plate = (o: P2, z0: number, z1: number, m = st) => s.at({ rx: 90 }, () => { const q = o.map(([x, y]): [number, number] => [X(x), -Y(y)]); s.frustum(q, q, z0, z1, m); });
  // plinth, pedestal storey and its cornice
  box(510, 775, 1600, 1440, 0.26, dk);
  both(300, 512, 1600, 1450, 0.36, dk); both(362, 512, 1600, 1450, 0.44, dk);
  both(318, 508, 1450, 1425, 0.4); both(380, 508, 1450, 1425, 0.47);
  box(480, 800, 1440, 1165, 0.24);
  both(338, 480, 1425, 1165, 0.3); both(404, 480, 1425, 1165, 0.38);
  for (const [a, b, d] of [[1212, 1206, 0.02], [1168, 1155, 0.05], [1155, 1143, 0.1]]) { box(480, 800, a, b, 0.24 + d); both(338 - d * 180, 480, a, b, 0.3 + d); both(404 - d * 130, 480 + d * 130, a, b, 0.38 + d); }
  // tablet in its eared frame; the fourth line, not legible in the photographs, is left out
  box(532, 752, 1392, 1254, 0.27); both(512, 552, 1402, 1366, 0.275); both(512, 552, 1280, 1244, 0.275);
  box(541, 741, 1370, 1276, 0.285, '#4c535a');
  for (const [x, y] of [[532, 1384], [532, 1262], [748, 1384], [748, 1262]]) s.at({ pos: [X(x), Y(y), 0.275], rx: 90 }, () => s.lathe([[0.03, 0], [0.026, 0.012], [0.01, 0.018], [0, 0.018]], st, 10));
  inscribe(s, [['DEM BABENBERGER HERZOG', 0.03, Y(1287), -0.68], ['HEINRICH JASOMIRGOTT', 0.05, Y(1306), -0.7], ['STIFTER DER SCHOTTENABTEI', 0.03, Y(1324), -0.68], ['ABT ERNEST HAUSWIRTH MDCCCXCIII', 0.032, Y(1359), -0.7]], 0.2875, '#c49a4a', { fat: 0.02 });
  // palmette cartouche under the bowl
  s.piece(() => {
    for (const q of [-1, 1]) s.tube([[0, Y(1246), 0.26], [q * 0.13, Y(1238), 0.27], [q * 0.25, Y(1212), 0.27], [q * 0.34, Y(1222), 0.27], [q * 0.3, Y(1206), 0.27], [q * 0.38, Y(1182), 0.26]], [0.022, 0.026, 0.026, 0.022, 0.02, 0.022], { m: st, k: 0.01 });
    for (let i = -4; i <= 4; i++) { const a = i * 0.34; s.tube([[0, Y(1232), 0.26], [Math.sin(a) * 0.08, Y(1232) + Math.cos(a) * 0.1, 0.29], [Math.sin(a) * 0.12, Y(1232) + Math.cos(a) * 0.17, 0.27]], [0.012, 0.022, 0.012], { m: st, k: 0.006 }); }
  }, 0.014);
  // fluted bowl on a moulded foot
  s.lathe([[0.5, Y(1165)], [0.5, Y(1150)], [0.4, Y(1143)], [0.43, Y(1118)], [0.56, Y(1100)], [0.72, Y(1082)], [0.77, Y(1070)], [0.74, Y(1062)], [0.78, Y(1052)], [0, Y(1052)]], st, 40, 0, 0.02, 1, 0.72);
  s.piece(() => { for (let i = -8; i <= 8; i++) { const a = (i / 8) * 1.45; const P = (r: number, y: number): V3 => [Math.sin(a) * r, Y(y), 0.02 + Math.cos(a) * r * 0.72]; s.tube([P(0.44, 1118), P(0.6, 1096), P(0.745, 1078)], [0.03, 0.045, 0.05], { m: st, k: 0.008 }); } }, 0.018);
  box(485, 795, 1052, 1046, 0.62, '#5b5a56'); box(512, 768, 1046, 1022, 0.58); box(518, 762, 1022, 1002, 0.55);
  // side volutes, bases, pilasters, capitals and scrolled consoles
  both(352, 480, 1143, 1062, 0.26); both(408, 476, 1143, 1062, 0.34);
  both(350, 480, 1062, 1048, 0.3); both(402, 484, 1062, 1048, 0.4);
  both(386, 412, 1062, 640, 0.16); both(414, 472, 1048, 1022, 0.34); both(420, 468, 1022, 690, 0.3);
  both(468, 524, 1048, 690, 0.12); both(468, 524, 690, 665, 0.16);
  both(410, 480, 690, 680, 0.34); both(404, 484, 680, 660, 0.38); both(424, 470, 660, 552, 0.28);
  s.piece(() => {
    for (const q of [-1, 1]) {
      const c: V3 = [q * X(902), Y(1020), 0.16];
      s.tube(Array.from({ length: 26 }, (_, i): V3 => { const a = i * 0.5, r = 0.17 - i * 0.0062; return [c[0] + q * Math.sin(a) * r, c[1] - Math.cos(a) * r * 0.95, 0.17]; }), 0.022, { m: st, k: 0.006 });
      s.drum([c[0], c[1], -0.05], [c[0], c[1], 0.12], 0.17, { m: st, k: 0.01 });
      run2(s, [[c[0] + q * 0.13, c[1] + 0.12, 0.14], [c[0] - q * 0.02, c[1] + 0.32, 0.14], [c[0] - q * 0.05, c[1] + 0.6, 0.14]], 0.04, st);
      for (let i = 0; i < 4; i++) s.tube([[c[0] - q * 0.08, c[1] + 0.16 + i * 0.05, 0.17], [c[0] + q * (0.02 + i * 0.01), c[1] + 0.22 + i * 0.06, 0.2], [c[0] - q * 0.01, c[1] + 0.29 + i * 0.05, 0.17]], [0.02, 0.03, 0.008], { m: st, k: 0.006 });
      // garland and fruit on the pilaster
      const px = q * X(842);
      s.tube([[px - 0.08, Y(735), 0.31], [px, Y(765), 0.34], [px + 0.08, Y(735), 0.31]], 0.016, { m: st, k: 0.006 });
      for (let i = 0; i < 8; i++) s.ball([px + 0.035 * Math.sin(i * 2.4), Y(785 + i * 9), 0.315], 0.034 - i * 0.0018, { m: st, k: 0.008 });
      // console between impost and entablature, fluted
      for (let i = -1; i <= 1; i++) s.tube([[q * X(842) + i * 0.055, Y(655), 0.3], [q * X(842) + i * 0.055, Y(620), 0.34], [q * X(842) + i * 0.055, Y(565), 0.38], [q * X(842) + i * 0.055, Y(556), 0.33]], [0.03, 0.034, 0.036, 0.03], { m: st, k: 0.006 });
    }
  }, 0.016);
  // entablature and gable
  both(416, 474, 552, 508, 0.42); both(410, 480, 508, 500, 0.46); both(420, 470, 500, 455, 0.44); both(396, 488, 455, 436, 0.52);
  box(480, 800, 470, 458, 0.36); box(486, 794, 455, 440, 0.44);
  const gable = (y: number, w: number, t: number, z: number, m = st) => { for (const q of [-1, 1]) plate((q > 0 ? [[640, y], [640 + w, y + w * 0.43], [640 + w, y + w * 0.43 + t], [640, y + t]] : [[640, y + t], [640 - w, y + w * 0.43 + t], [640 - w, y + w * 0.43], [640, y]]) as P2, -0.05, z, m); };
  gable(286, 268, 5, 0.68, '#4a4845'); gable(291, 260, 18, 0.65); gable(309, 246, 14, 0.56); gable(323, 236, 12, 0.48);
  plate([[640, 335], [860, 436], [420, 436]], -0.05, 0.2);
  // front of the arch: spandrels, archivolt with its keystone, foliage
  const arc = (r: number, a: number): [number, number] => [640 + Math.cos(a) * r, 680 - Math.sin(a) * r];
  for (const q of [-1, 1]) for (let i = 0; i < 10; i++) {
    const [a, b] = [(i / 10) * (Math.PI / 2), ((i + 1) / 10) * (Math.PI / 2)].map((v) => (q > 0 ? v : Math.PI - v));
    const o: P2 = [arc(128, a), [Math.min(812, Math.max(468, arc(128, a)[0])), 470], [arc(128, b)[0], 470], arc(128, b)];
    plate(q > 0 ? o : [...o].reverse(), 0.02, 0.18);
    const v: P2 = [arc(128, a), arc(162, a), arc(162, b), arc(128, b)];
    plate(q > 0 ? v : [...v].reverse(), 0.02, 0.3);
  }
  plate([[618, 470], [662, 470], [656, 532], [624, 532]], 0.02, 0.42);
  for (const q of [-1, 1]) for (let i = 0; i < 16; i++) { const t = i / 15; const c: V3 = [q * (0.36 + t * 0.44), Y(488 + 100 * t * t + 10 * Math.sin(i * 2.3)), 0.19]; s.block(c, [0.05, 0.022, 0.03], dk, { rz: i * 71 }); }
  // niche: flat back, shell of ribs in the half dome
  const D = 0.02;
  box(512, 768, 1002, 690, D, dk);
  both(512, 530, 1002, 690, 0.2);
  s.piece(() => {
    s.shape((x, y, z) => { const [u, v, w] = [x, y - Y(680), z - 0.22]; const r = Math.hypot(u, v, w * 2.6); return Math.max(0.6 - r, z - 0.2, Y(692) - y, Math.hypot(u, v) - 0.74, -0.06 - z) * 0.5; }, [0, Y(600), 0.08], 1, { m: st, k: 0.004 });
    for (let i = 0; i <= 12; i++) { const a = (i / 12) * Math.PI; const P = (r: number, z: number): V3 => [Math.cos(a) * r, Y(676) + Math.sin(a) * r, z]; s.tube([P(0.1, 0.01), P(0.36, 0.045), P(0.6, 0.18)], [0.01, 0.022, 0.03], { m: st, k: 0.004 }); }
  }, 0.02);

  // the duke: gilt crown and belt, right hand raised, the left drawing his mantle over a kneeling youth
  const y0 = Y(1002);
  s.tone = fig;
  s.at({ pos: [-0.02, y0, 0.29], scale: 0.98 }, () => figure(s, 0.018, {
    dress: 'tunic', hem: 0.24, hair: 'long', headScale: 1.08, age: 0.2, side: 2, head: { yaw: 48, pitch: 14 },
    footR: [-0.2, 0.08, 0.13], footL: [0.1, 0.08, 0.0], kneeR: [-0.4, 0, 1], toes: 20,
    handR: [-0.44, 1.5, 0.17], elbowR: [-0.7, -0.9, 0], palmR: { palm: [0.5, 0.1, 1], dir: [0.05, 1, 0.1], curl: 0.5 },
    handL: [0.52, 1.16, 0.16], elbowL: [0.6, 0.4, -0.2], palmL: { palm: [0, -1, 0.1], dir: [1, -0.1, 0.2], curl: 0.3 },
  }, (f) => {
    // fall of the tunic below the belt
    for (let i = 0; i < 9; i++) {
      const a = -1.25 + i * 0.31, sw = 0.05 * Math.sin(i * 2.1), P = (r: number, y: number, b = a): V3 => [Math.sin(b) * r * 1.12, y, Math.cos(b) * r * 0.9 + 0.01];
      s.tube([P(0.15, 0.98), P(0.17, 0.78, a + sw), P(0.2, 0.52, a + sw * 1.6), P(0.215, 0.2 + 0.03 * Math.sin(i * 1.7), a + sw)], [0.012, 0.026, 0.034, 0.042], { m: fig, k: 0.022 });
    }
    // shoulder cape and mantle
    drape(s, [
      [f.T(-0.1, 0.55, 0.08), f.T(-0.17, 0.52, 0), f.T(-0.09, 0.56, -0.1), f.T(0.09, 0.56, -0.1), f.T(0.17, 0.52, 0), f.T(0.1, 0.55, 0.08)],
      [f.T(-0.2, 0.4, 0.12), f.T(-0.27, 0.36, 0), f.T(-0.13, 0.36, -0.17), f.T(0.13, 0.36, -0.17), f.T(0.29, 0.38, 0), f.T(0.22, 0.4, 0.12)],
    ], { folds: 7, amp: 0.016, thick: 0.03, top: 0.4, hem: 0.01 });
    drape(s, [
      [add(f.j.elbowR, [0.05, 0.04, 0.06]), add(f.j.elbowR, [-0.05, 0.04, 0]), add(f.j.elbowR, [0.02, 0.02, -0.08]), f.T(-0.05, 0.4, -0.15)],
      [[-0.4, 0.86, 0.12], [-0.5, 0.86, 0.02], [-0.42, 0.84, -0.12], [-0.12, 0.8, -0.18]],
      [[-0.34, 0.42, 0.1], [-0.47, 0.42, 0.02], [-0.4, 0.4, -0.14], [-0.12, 0.38, -0.2]],
      [[-0.32, 0.08, 0.04], [-0.42, 0.1, 0.0], [-0.38, 0.06, -0.14], [-0.12, 0.06, -0.2]],
    ], { folds: 7, amp: 0.035, thick: 0.03, top: 0.5, hem: 0.05 });
    drape(s, [
      [f.T(0.17, 0.48, 0.07), add(f.j.elbowL, [0, 0.06, 0.05]), add(f.j.handL, [0, 0.05, 0.03]), add(f.j.handL, [0.06, 0.04, -0.03])],
      [f.T(0.2, 0.2, 0.0), [0.36, 0.98, 0.04], [0.54, 1.0, 0.04], [0.64, 1.0, -0.04]],
      [[0.2, 0.5, -0.12], [0.36, 0.55, -0.12], [0.52, 0.6, -0.1], [0.64, 0.64, -0.12]],
      [[0.18, 0.05, -0.16], [0.34, 0.05, -0.17], [0.5, 0.05, -0.17], [0.62, 0.05, -0.18]],
    ], { folds: 6, amp: 0.024, thick: 0.03, top: 0.4, hem: 0.02 });
    s.detail(() => {
      const r = 0.185;
      s.sheet([0.05, -0.02].map((y) => Array.from({ length: 21 }, (_, i): V3 => { const a = (i / 20) * Math.PI * 2; return f.T(Math.sin(a) * r * 1.06, y - 0.02 * Math.cos(a), Math.cos(a) * r * 0.92); })), 0.03, { m: 'gold', k: 0.002 });
      const C = (a: number, q: number, y: number) => f.H(Math.sin(a) * q, y, Math.cos(a) * q * 1.1 - 0.012);
      s.sheet([0.075, 0.125].map((y) => Array.from({ length: 21 }, (_, i) => C((i / 20) * Math.PI * 2, 0.094 + (y - 0.075) * 0.3, y))), 0.018, { m: 'gold', k: 0.002 });
      for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; s.limb(C(a, 0.108, 0.12), C(a, 0.118, 0.17), 0.014, 0.008, { m: 'gold', k: 0.003 }); s.ball(C(a, 0.119, 0.172), 0.011, { m: 'gold', k: 0.002 }); }
      for (const q of [0, Math.PI / 2]) s.tube([C(q, 0.1, 0.125), C(q, 0.075, 0.19), f.H(0, 0.21, -0.012), C(q + Math.PI, 0.075, 0.19), C(q + Math.PI, 0.1, 0.125)], 0.009, { m: 'gold', k: 0.003 });
      s.ball(f.H(0, 0.235, -0.012), 0.018, { m: 'gold', k: 0.003 });
    }, 0.011, 0.7);
  }));
  // youth on his knees, seen from behind his left side
  s.at({ pos: [0.42, y0, 0.27], ry: -72, scale: 0.86 }, () => figure(s, 0.017, {
    dress: 'tunic', hem: 0.12, hair: 'wavy', headScale: 1.06, age: 0.05, pelvis: [0, 0.5, -0.02], lean: 8, head: { pitch: -14, yaw: 10 },
    footL: [0.12, 0.1, -0.42], footR: [-0.12, 0.1, -0.4], kneeL: [0.1, -0.7, 1], kneeR: [-0.1, -0.7, 1],
    handL: [0.05, 0.92, 0.34], handR: [-0.05, 0.92, 0.34], elbowL: [0.8, -0.7, -0.2], elbowR: [-0.8, -0.7, -0.2],
  }, () => {
    drape(s, [[[-0.2, 0.42, 0.12], [0, 0.42, 0.24], [0.2, 0.42, 0.12]], [[-0.26, 0.2, 0.2], [0, 0.2, 0.34], [0.26, 0.2, 0.2]], [[-0.3, 0.02, 0.16], [0, 0.02, 0.36], [0.3, 0.02, 0.16]]], { folds: 6, amp: 0.028, thick: 0.03, top: 0.4 });
  }));
  // little church tower at his right foot
  box(524, 551, 1002, 940, 0.4, fig, 0.24);
  s.frustum([[X(522), 0.23], [X(553), 0.23], [X(553), 0.41], [X(522), 0.41]], [[X(537), 0.31], [X(538), 0.31], [X(538), 0.33], [X(537), 0.33]], Y(940), Y(922), fig);
  for (const x of [533, 542]) box(x - 2.5, x + 2.5, 965, 951, 0.403, '#6e6a62', 0.39);
}
const run2 = (s: Sculpt, c: V3[], r: number, m: string) => s.tube(spline(c, 4), r, { m, k: 0.01 });

/** two dark steel hooks facing each other across a narrow gap */
function exekutive(s: Sculpt) {
  s.nearTris = 9000;
  s.farTris = 900;
  s.tone = '#3b3c3d';
  s.piece(() => {
    for (const q of [-1, 1]) s.shape((x, y, z) => {
      const u = q * x;
      const b = (c: V3, h: V3) => { const d: V3 = [Math.abs(u - c[0]) - h[0] + 0.045, Math.abs(y - c[1]) - h[1] + 0.045, Math.abs(z - c[2]) - h[2] + 0.045]; return Math.hypot(Math.max(d[0], 0), Math.max(d[1], 0), Math.max(d[2], 0)) + Math.min(Math.max(...d), 0) - 0.045; };
      return Math.min(b([0.885, 0.83, 0], [0.845, 0.44, 0.45]), b([1.28, 0.63, 0], [0.45, 0.64, 0.45]));
    }, [q * 0.88, 0.63, 0], 1.3, { k: 0 });
  }, 0.045);
}

export default works(
  {
    id: 'jasomirgott',
    name: 'Heinrich II. Jasomirgott',
    place: 'Schottenkirche, Freyung',
    artist: 'Josef Breitner',
    year: '1893',
    about: 'Duke Heinrich II, founder of the Schottenstift, in gilt crown and belt under a shell niche on the wall of its church. He draws his mantle over a kneeling youth.',
    x: -363,
    z: -646.05,
    facing: 177.6,
    photo: 'jasomirgott',
    clear: 1,
    build: jasomirgott,
  },
  {
    id: 'exekutive',
    name: 'Denkmal der Exekutive',
    place: 'Heldenplatz, beside the Äußeres Burgtor',
    artist: 'Florian Schaumberger',
    year: '2002',
    about: 'Two dark hook-shaped blocks reach toward each other and leave a narrow gap.',
    x: -578.4,
    z: 8.7,
    facing: 229,
    photo: 'exekutive',
    clear: 3,
    build: exekutive,
  }
);
