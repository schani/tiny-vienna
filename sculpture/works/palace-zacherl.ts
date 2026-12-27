import { add, mul, type V3 } from '../lib/math.ts';
import { drape } from '../lib/drape.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { figure, many, place, SIDES, TAU, turned, type V2 } from './palace-lib.ts';

/** Sculpture of the Zacherlhaus, after "Erzengel Michael, Wien 1., Brandstätte Nr.6, Zacherlhaus" and "Wildpretmarkt 2-4 Ansicht 1" on Commons. */

/** Metzner's giant: head bent under a round block, both fists at the jaw, belt and laced strap, the shins cut off by the ledge */
function giant(s: Sculpt) {
  s.tone = '#4e4742';
  s.nearTris = 26000;
  s.farTris = 1000;
  s.at({ pos: [0, -0.34, 0.06], scale: 1.58 }, () => figure(s, 0.04, {
    dress: 'nude', muscle: 2, girth: 1.16, headScale: 1.05, hair: 'cropped', age: 0.4, lean: 4, head: { pitch: 48 },
    footL: [0.1, 0.07, 0], footR: [-0.1, 0.07, 0], kneeL: [0.1, 0, 1], kneeR: [-0.1, 0, 1], toes: 4,
    handL: [0.12, 1.5, 0.25], elbowL: [0.55, -1, 0.05], fistL: true, handR: [-0.12, 1.5, 0.25], elbowR: [-0.55, -1, 0.05], fistR: true,
  }, ({ j }) => {
    for (const e of SIDES) {
      // full trousers gathered below the knee
      s.tube([[e * 0.09, 0.98, 0], [e * 0.12, 0.72, 0.05], [e * 0.115, 0.5, 0.06], [e * 0.1, 0.4, 0.05]], [0.105, 0.112, 0.1, 0.066], { k: 0.03, folds: { n: 7, amp: 0.012 } });
      // deltoid in three heads, split by grooves
      for (const [x, z] of [[0.24, 0.05], [0.275, -0.01], [0.235, -0.07]]) s.ell([e * x, 1.375, z], [0.062, 0.115, 0.052], { k: 0.02 });
      s.ring([e * 0.265, 1.42, 0.09], 0.045, 0.016, [e * 0.6, 0.1, 1], { k: 0.008 });
    }
    s.ring([0, 1.0, 0], 0.2, 0.024, [0, 1, 0], { k: 0.006 });
    for (const x of [-0.045, 0.045]) s.tube([[x, 1.04, 0.19], [x, 0.85, 0.22], [x, 0.66, 0.2]], 0.018, { k: 0.004, squash: [[0, 0, 1], 0.6] });
    s.slab([0, 0.44, 0.17], [0.11, 0.46, 0.05], 0.012, { k: 0.006 });
    s.detail(() => { for (let i = 0; i < 7; i++) s.tube([[-0.035, 0.25 + i * 0.06, 0.2], [0.035, 0.28 + i * 0.06, 0.2]], 0.008, { k: 0.002 }); }, 0.024);
    // round block on the crown of the head
    const c: V3 = [0, j.head[1] + 0.06, j.head[2] - 0.03];
    s.drum(add(c, [0, 0, 0]), add(c, [0, 0.16, 0]), 0.125, { k: 0.01 });
    s.slab([0, -0.09, 0], [1.2, 0.6, 1.4], 0, { cut: true });
  }));
}

/** St Michael in beaten copper: folded wings like a shell behind him, sword in his right hand, on the head of the monster */
function michael(s: Sculpt) {
  const green = '#5f8f7c', dark = '#40544c';
  s.tone = dark;
  s.nearTris = 130000;
  s.farTris = 6500;
  s.at({ scale: 2.5 }, () => {
    s.piece(() => {
      // two fans of pleated feathers on each side, scalloped along the edge
      for (const e of SIDES) for (const [cx, cy, r, a0, a1, n] of [[0.03, 1.2, 0.44, -0.42, 1.15, 10], [0.02, 1.0, 0.46, -1.42, -0.1, 10]] as const) {
        for (let i = 0; i < n; i++) {
          const a = a0 + ((a1 - a0) * i) / (n - 1), q = r * (1 - 0.14 * Math.max(0, Math.sin(a) - 0.5)), d: V3 = [Math.cos(a) * e, Math.sin(a), 0];
          const p = (t: number, z: number): V3 => add([e * cx, cy, z], mul(d, q * t));
          s.tube([p(0.1, -0.12), p(0.6, -0.14), p(0.94, -0.12), p(1, -0.115)], [0.015, 0.034, 0.042, 0.03], { m: i % 3 ? dark : green, k: 0.006, squash: [[0, 0, 1], 0.55] });
          s.tube([p(0.3, -0.1), p(0.92, -0.095)], [0.005, 0.009], { m: green, k: 0.003 });
        }
      }
    }, 0.036);
    figure(s, 0.045, {
      dress: 'nude', muscle: 0.3, girth: 0.98, headScale: 1.18, hair: 'none', head: { pitch: 26, yaw: 4 }, traits: { brow: 0.6 },
      footL: [0.11, 0.07, 0.05], footR: [-0.1, 0.07, 0.05], kneeL: [0.05, 0, 1], kneeR: [-0.05, 0, 1], toes: 12, level: 1,
      handR: [-0.3, 1.36, 0.24], elbowR: [-0.6, -1, 0], holdR: [0.02, 1, 0.02], handL: [0.31, 1.36, 0.22], elbowL: [0.6, -1, 0], palmL: { palm: [0, 0, 1], dir: [0, 1, 0], curl: 0.05, spread: 0.2 },
    }, ({ j, F }) => {
      // kilt in close pleats
      turned(s, [[0.165, 1.06], [0.2, 0.9], [0.215, 0.72], [0.23, 0.54]], { k: 0.01 });
      for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU, p = (r: number, y: number): V3 => [Math.sin(a) * r, y, Math.cos(a) * r]; s.tube([p(0.165, 1.06), p(0.205, 0.9), p(0.22, 0.72), p(0.235, 0.53)], [0.012, 0.018, 0.022, 0.026], { m: i % 2 ? green : dark, k: 0.005 }); }
      // scale armour, belt, chain
      s.detail(() => {
        s.tube([[0, 1.08, 0.02], [0, 1.24, 0.025], [0, 1.4, 0.01]], [0.165, 0.185, 0.19], { k: 0.01, squash: [[0, 0, 1], 0.8], bump: { size: 0.032, amp: 0.005 } });
        for (const e of SIDES) s.tube([F(e * 0.07, 0.42, 0.006), F(e * 0.075, 0.28, 0.008), F(e * 0.05, 0.12, 0.008)], 0.01, { m: green, k: 0.004 });
        for (let i = 0; i < 5; i++) s.ball(F(0, 0.16 + i * 0.07, 0.006), 0.014, { m: green, k: 0.003 });
      }, 0.03);
      s.ring([0, 1.07, 0], 0.172, 0.018, [0, 1, 0.1], { m: green, k: 0.004 });
      s.ring([j.neck[0], j.neck[1] + 0.01, j.neck[2] + 0.01], 0.085, 0.016, [0, 1, 0.35], { m: green, k: 0.004 });
      for (const e of SIDES) {
        const sh = e > 0 ? j.shoulderL : j.shoulderR, el = e > 0 ? j.elbowL : j.elbowR;
        // pleated cape falling over the upper arm
        s.detail(() => drape(s, [
          [add(sh, [-e * 0.12, 0.08, 0.05]), add(sh, [e * 0.02, 0.09, 0]), add(sh, [-e * 0.08, 0.07, -0.08])],
          [add(sh, [-e * 0.06, -0.06, 0.15]), add(sh, [e * 0.14, -0.06, 0.04]), add(sh, [-e * 0.02, -0.06, -0.12])],
          [add(el, [-e * 0.1, -0.03, 0.12]), add(el, [e * 0.09, 0.0, 0.06]), add(el, [-e * 0.02, -0.04, -0.14])],
          [add(el, [-e * 0.09, -0.13, 0.1]), add(el, [e * 0.1, -0.08, 0.05]), add(el, [-e * 0.02, -0.14, -0.13])],
        ], { folds: 11, amp: 0.03, top: 0.5, seed: 4 + e, m: green, thick: 0.024 }), 0.032, 0.8);
        // greaves with a rim
        s.tube([[e * 0.105, 0.44, 0.03], [e * 0.11, 0.3, 0.02], [e * 0.11, 0.12, 0.03]], [0.068, 0.066, 0.05], { k: 0.01 });
        s.ring([e * 0.11, 0.12, 0.03], 0.05, 0.01, [0, 1, 0], { m: green, k: 0.004 });
      }
      // sword with a slanting guard rope
      s.detail(() => {
        const g = j.gripR;
        s.tube([add(g, [0, -0.07, 0]), add(g, [0, 0.09, 0])], 0.02, { k: 0.004 });
        s.ball(add(g, [0, -0.09, 0]), 0.028, { k: 0.004 });
        s.tube([add(g, [-0.07, 0.1, 0]), add(g, [0.07, 0.1, 0])], 0.015, { k: 0.004 });
        s.tube([add(g, [0, 0.1, 0]), add(g, [0.02, 0.4, 0]), add(g, [0.03, 0.72, 0])], [0.026, 0.024, 0.01], { m: green, k: 0.004, squash: [[0, 0, 1], 0.5] });
      }, 0.024);
      // hair combed up and out like a cap of flames
      s.detail(() => {
        const u = j.headUp, h = add(j.head, mul(u, 0.05));
        for (let r = 0; r < 3; r++) for (let i = 0; i < 15; i++) {
          const a = -0.35 + (i / 14) * (Math.PI + 0.7), k = [0.06, 0.0, -0.07][r];
          const d: V3 = [Math.cos(a), Math.sin(a) * 0.9, 0];
          const b: V3 = add(h, [0, 0, k - 0.02]);
          s.tube([add(b, mul(d, 0.07)), add(b, add(mul(d, 0.13), [0, 0.02, -0.01])), add(b, add(mul(d, 0.17 + 0.012 * (i % 2)), [0, d[1] > 0.4 ? 0.0 : -0.03, 0.015]))], [0.026, 0.028, 0.012], { m: green, k: 0.006 });
        }
        s.ell(add(h, [0, 0.02, -0.05]), [0.12, 0.12, 0.1], { m: green, k: 0.02 });
      }, 0.026);
    });
    // monster: bald head seen from above, brow folds, curled ears, paws clasping the angel's feet, tail like a flame
    s.piece(() => {
      s.ell([0, -0.16, 0.03], [0.19, 0.18, 0.17], { k: 0.02 });
      s.ell([0, -0.25, 0.13], [0.12, 0.09, 0.1], { k: 0.04 });
      for (let i = -3; i <= 3; i++) s.tube([[i * 0.018, 0.0, 0.1], [i * 0.045, -0.08, 0.19 - Math.abs(i) * 0.012], [i * 0.05, -0.18, 0.21 - Math.abs(i) * 0.015]], [0.014, 0.026, 0.012], { m: i % 2 ? green : dark, k: 0.006 });
      for (const e of SIDES) {
        s.ell([e * 0.08, -0.2, 0.19], [0.036, 0.024, 0.024], { k: 0.006 });
        s.tube([[e * 0.14, -0.13, 0.08], [e * 0.2, -0.2, 0.09], [e * 0.17, -0.27, 0.12], [e * 0.13, -0.24, 0.15]], [0.03, 0.036, 0.028, 0.014], { k: 0.008 });
        s.tube([[e * 0.02, -0.29, 0.19], [e * 0.08, -0.3, 0.17], [e * 0.13, -0.27, 0.12]], 0.013, { m: green, k: 0.006 });
        s.tube([[e * 0.17, -0.12, 0.0], [e * 0.22, -0.02, 0.02], [e * 0.19, 0.05, 0.06]], [0.045, 0.05, 0.04], { k: 0.012 });
        for (const q of [-1, 0, 1]) s.tube([[e * 0.2, 0.05, 0.05 + q * 0.035], [e * 0.17, 0.075, 0.09 + q * 0.035], [e * 0.14, 0.05, 0.12 + q * 0.03]], [0.02, 0.018, 0.008], { m: green, k: 0.005 });
      }
      for (const [x, h] of [[-0.03, 0.24], [0.025, 0.33], [0.06, 0.2]]) s.tube([[x * 0.6, 0, -0.03], [x, h * 0.5, -0.03], [x * 0.6 + 0.01, h, -0.04]], [0.05, 0.04, 0.006], { m: '#7b7064', k: 0.012 });
      s.tube([[0, -0.3, 0], [0, -0.42, -0.02]], [0.1, 0.05], { k: 0.03 });
    }, 0.036);
  });
}

const A: V2 = [103.87, -424.73], B: V2 = [132.73, -404.33];
const L = Math.hypot(B[0] - A[0], B[1] - A[1]);
const long = place(A, B), side = place([114.67, -443.38], A);
const W = Math.hypot(114.67 - A[0], -443.38 - A[1]);
const Y = 22.0;
const bend = ([a, b]: [V2, V2]) => place(a, b)(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2, Y, 0);

export default works(
  {
    id: 'zacherl-giants', name: 'Giants under the cornice', place: 'Brandstätte 6', artist: 'Franz Metzner', year: '1905', photo: 'zacherlhaus', fixed: true,
    about: 'Franz Metzner made the row of glazed clay giants that carry the cornice of the Zacherlhaus.',
    ...many([
      ...Array.from({ length: 13 }, (_, i) => long(((i + 1) * L) / 14, Y, 0)),
      ...[2.4, 5.1, W - 5.1, W - 2.4].map((u) => side(u, Y, 0)),
      bend([[133.99, -403.5], [135.16, -403.15]]), bend([[137.55, -402.97], [138.8, -403.03]]),
    ]),
    build: giant,
  },
  {
    id: 'zacherl-michael', name: 'Archangel Michael', place: 'Brandstätte 6', artist: 'Ferdinand Andri', year: '1909', photo: 'zacherlhaus', fixed: true,
    about: 'Beaten copper figure by Ferdinand Andri on the front of the house that Jože Plečnik built for Johann Evangelist Zacherl.',
    ...long((L * 6) / 7, 9.05, 0.42), build: michael,
  },
);
