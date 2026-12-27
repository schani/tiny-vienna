import { add, type V3 } from '../lib/math.ts';
import { crag } from '../lib/animals.ts';
import { drape } from '../lib/drape.ts';
import { putto, type HumanOpt } from '../lib/figure.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works, type Work } from '../lib/work.ts';
import { acanthus, bowCrown, cartouche, festoon, flip, lady, many, place, raptor, reclining, roll, SIDES, sitting, visage, type Side, type V2 } from './palace-lib.ts';

/** Sculpture of the old university hall; subjects of the gable groups are kept general, as no close photograph under a free licence was found. */
const STONE = '#efece4';

/** woman with a book or a globe on the attic posts */
function science(s: Sculpt, k: number) {
  s.tone = STONE;
  s.nearTris = 26000;
  s.farTris = 1400;
  s.at({ pos: [0, 0.12, 0], scale: 1.18 }, () => {
    s.block([0, -0.05, 0.02], [0.56, 0.1, 0.5]);
    const o: HumanOpt = k
      ? { hair: 'long', head: { yaw: -20, pitch: 6 }, handR: [-0.22, 1.08, 0.22], elbowR: [-1, 0, 0], handL: [0.3, 1.24, 0.18], elbowL: [1, -0.5, 0] }
      : { hair: 'bun', head: { yaw: 18, pitch: 8 }, handL: [0.14, 1.16, 0.26], elbowL: [1, -0.2, 0], handR: [-0.3, 1.0, 0.08], elbowR: [-1, 0, -0.3] };
    lady(s, 0.046, k ? 1 : -1, o, { seed: 5 + k }, ({ j }) => {
      if (k) s.ball(add(j.handR, [0.02, 0.13, 0.05]), 0.12, { k: 0.006 });
      else for (const e of SIDES) s.slab(add(j.handL, [e * 0.07, 0.08, 0.02 - e * 0.01]), [0.14, 0.2, 0.03], 0.006, { k: 0.003, ry: e * 14, rx: -30 });
    });
  });
}

/** group on the gables of the square front: seated woman between boys, two women leaning on the slopes */
function gable(s: Sculpt) {
  s.tone = STONE;
  s.nearTris = 110000;
  s.farTris = 6000;
  s.piece(() => { crag(s, [0, 0.36, -0.05], [0.8, 0.4, 0.34], { seed: 5 }); for (const e of SIDES) crag(s, [e * 0.95, 0.1, 0], [0.7, 0.24, 0.32], { seed: 8 + e }); }, 0.06);
  s.at({ pos: [0, 0.56, 0.08], scale: 1.08 }, () => sitting(s, 0.046, 1, { head: { yaw: 14, pitch: 4 }, handL: [0.3, 1.0, 0.24], elbowL: [1, 0, 0], handR: [-0.3, 0.86, 0.2], elbowR: [-1, 0, 0] }, ({ j }) => {
    s.slab(add(j.handL, [0.04, 0.1, 0.02]), [0.22, 0.28, 0.05], 0.01, { k: 0.006, rz: -12 });
  }));
  for (const e of SIDES) {
    s.at({ pos: [e * 1.0, 0.18, 0.1], scale: 1.05 }, () => reclining(s, 0.046, e, { handL: e > 0 ? [0.4, 0.66, 0.26] : [0.3, 0.44, 0.1], handR: e > 0 ? [-0.3, 0.44, 0.1] : [-0.4, 0.66, 0.26], elbowL: [1, 0, 0], elbowR: [-1, 0, 0] }));
    s.at({ pos: [e * 0.66, 0.74, -0.08], ry: e * 16, scale: 0.78 }, () => putto(s, { wings: false, pelvis: [0, 0.4, 0], head: { yaw: -e * 24, pitch: 8 }, footL: [0.12, 0.04, 0.2], footR: [-0.1, 0.04, 0.06], handL: [0.22, 0.6, 0.24], handR: [-0.22, 0.62, 0.24] }));
  }
}

/** arms of the empire between two eagles */
function arms(s: Sculpt) {
  s.tone = STONE;
  s.nearTris = 90000;
  s.farTris = 5000;
  s.at({ pos: [0, 0.2, 0], scale: 1.75 }, () => cartouche(s, 0.034, () => {
    for (const e of SIDES) for (let i = 0; i < 4; i++) s.tube([[e * 0.04, 0.58, 0.155], [e * (0.13 + i * 0.012), 0.64 - i * 0.06, 0.155], [e * 0.18, 0.58 - i * 0.08, 0.14]], [0.018, 0.02, 0.008], { k: 0.005 });
    s.tube([[0, 0.34, 0.15], [0, 0.5, 0.165], [0, 0.62, 0.155]], [0.03, 0.055, 0.03], { k: 0.008 });
  }));
  s.at({ pos: [0, 1.98, 0.04] }, () => s.piece(() => bowCrown(s, 0.4, STONE, STONE), 0.032));
  for (const e of SIDES) s.at({ pos: [e * 1.55, 0.02, -0.02], ry: -e * 10, scale: 1.12 }, () => raptor(s, 0.045, { turn: -e * 70, span: 0.95, rise: 0.7 }));
  s.piece(() => { for (const e of SIDES) festoon(s, [e * 0.72, 1.3, 0.1], [e * 1.25, 0.5, 0.18], 0.16, 0.11); }, 0.034);
}

/** head with festoons over an arch */
function mask(s: Sculpt) {
  s.tone = STONE;
  s.nearTris = 22000;
  s.farTris = 800;
  s.at({ pos: [0, -0.34, 0.02], scale: 2 }, () => visage(s, 0.034, { female: true, hair: 'wavy' }));
  s.piece(() => {
    for (const e of SIDES) {
      festoon(s, [e * 0.26, 0.2, 0.08], [e * 1.12, 0.26, 0.06], 0.26, 0.1);
      s.ell([e * 1.16, 0.28, 0.05], [0.1, 0.1, 0.08], { k: 0.01 });
      drape(s, flip(e, [[[1.08, 0.24, 0.04], [1.16, 0.24, 0.08], [1.26, 0.24, 0.03]], [[1.1, -0.1, 0.05], [1.18, -0.12, 0.1], [1.28, -0.1, 0.03]], [[1.12, -0.5, 0.03], [1.18, -0.56, 0.07], [1.25, -0.5, 0.02]]]), { folds: 4, amp: 0.03, seed: 4, clear: false, thick: 0.03 });
    }
    for (let i = -2; i <= 2; i++) s.tube([[i * 0.03, 0.34, 0.08], [i * 0.1, 0.5 - i * i * 0.012, 0.12], [i * 0.14, 0.6 - i * i * 0.03, 0.05]], [0.03, 0.05, 0.02], { k: 0.008 });
  }, 0.032);
}

/** cartouche with sprays in the hoods of the windows */
function spray(s: Sculpt) {
  s.tone = STONE;
  s.nearTris = 9000;
  s.farTris = 260;
  s.piece(() => {
    s.ell([0, 0.02, 0.02], [0.16, 0.2, 0.09], { k: 0.008 });
    s.ring([0, 0.02, 0.07], 0.15, 0.025, [0, 0, 1], { k: 0.006 });
    for (const e of SIDES) {
      roll(s, [e * 0.19, 0.2, 0.05], 0.07, e > 0 ? 0.55 : 0.95, -e * 1.2, 0.02);
      acanthus(s, [[e * 0.18, 0, 0.05], [e * 0.4, 0.02, 0.08], [e * 0.64, -0.12, 0.03]], 0.17);
      s.tube([[e * 0.66, -0.08, 0.05], [e * 0.7, -0.4, 0.07], [e * 0.68, -0.7, 0.03]], [0.05, 0.07, 0.025], { k: 0.01, folds: { n: 5, amp: 0.008 } });
    }
    for (let i = -2; i <= 2; i++) s.tube([[i * 0.02, 0.18, 0.05], [i * 0.05, 0.3 - i * i * 0.008, 0.08]], [0.02, 0.035], { k: 0.006 });
  }, 0.024);
}

const S0: V2 = [472.1, -327.9], S1: V2 = [530, -293.1], N0: V2 = [544.1, -315.9], N1: V2 = [489.1, -349.8];
const L = (a: V2, b: V2) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const Q = place(S1, N0), q = L(S1, N0), E = 6.6, step = (q - 2 * E) / 3;
const bays = (x0: number, x1: number, n: number) => Array.from({ length: n }, (_, i) => x0 + ((i + 0.5) * (x1 - x0)) / n);
const sides: Array<[ReturnType<typeof place>, number, number, number, number]> = [[place(S0, S1), L(S0, S1), L(S0, S1) / 2, 7, 7], [place(N0, N1), L(N0, N1), 33.8, 7, 6]];
const west = place(N1, S0), wl = L(N1, S0);
const au = (w: Omit<Work, 'artist' | 'year' | 'photo' | 'fixed' | 'about' | 'place'>): Work => ({ place: 'Dr.-Ignaz-Seipel-Platz 2', artist: 'Unknown', year: '1753–1755', photo: 'neue-aula', fixed: true, about: 'Sculpture of the assembly hall that Jean Nicolas Jadot built for the university.', ...w });

export default works(
  ...[0, 1].map((k) => au({ id: `aula-science-${k + 1}`, name: 'Figure on the attic', ...many((k ? [E + step, q - E - 0.55] : [E + 0.55, q - E - step]).map((x) => Q(x, 16.3, 0.02))), build: (s: Sculpt) => science(s, k) })),
  au({ id: 'aula-gable', name: 'Group on the gable', ...many([E / 2, q - E / 2].map((x) => Q(x, 15.95, 0.62))), build: gable }),
  au({ id: 'aula-arms', name: 'Imperial arms', ...Q(q / 2, 21.28, -0.5), build: arms }),
  au({ id: 'aula-mask', name: 'Mask over an arch', ...many([...bays(E, q - E, 3).map((x) => Q(x, 6.15, 0.04)), ...sides.flatMap(([f, , c]) => [-6.425, 6.425].map((d) => f(c + d, 6.05, 0.19)))]), build: mask }),
  au({ id: 'aula-spray', name: 'Ornament over a window', ...many([
    ...sides.flatMap(([f, l, c, a, b]) => [...[...bays(0, c - 9.05, a), ...bays(c + 9.05, l, b)].map((x) => f(x, 12.2, 0.04)), ...[-6.425, 6.425].map((d) => f(c + d, 13.05, 0.17)), ...[-2.15, 0, 2.15].map((d) => f(c + d, 12.5, 0.77)), { ...f(c, 16.1, 0.8), scale: 1.5 }]),
    ...bays(0, wl, 8).map((x) => west(x, 12.2, 0.04)), ...bays(E, q - E, 3).map((x) => Q(x, 12.45, -0.92)),
  ]), build: spray }),
);
