import { add, mul, norm, sub, type V3 } from '../lib/math.ts';
import { human } from '../lib/figure.ts';
import { horse, rider } from '../lib/animals.ts';
import { works } from '../lib/work.ts';

export default works(
  {
    id: 'monumental-break',
    hidden: true,
    name: 'Monumental Break',
    place: 'Graben',
    artist: 'Julien Berthier',
    year: '2015',
    about: 'Temporary work, shown here from June to November 2015. An equestrian statue in resin made to look like bronze, taken apart: the horse stands in sections on its iron armature while its rider, a soldier in shako and braided tunic, sits on the pavement, his boots cut off at the shins.',
    x: -77.3,
    z: -351.1,
    // rider and horse face across the Graben toward its south-west side
    facing: 220,
    photo: 'monumental-break',
    clear: 4,
    build: (s) => {
      s.tone = 'bronze';
      const IR = 'iron';
      // the horse, standing in sections with the saddle part missing
      s.at({ pos: [-0.9, 0, -0.2], ry: -8, scale: 1.05 }, () => {
        s.piece(() => {
          horse(s, { pose: 'stand', neck: 0.35, nose: 80, turn: -12, tail: 'down', girth: 1.0 });
          // slice out the middle of the barrel where the rider sat
          s.slab([0, 1.25, 0.05], [1.2, 1.4, 0.55], 0.01, { cut: true, k: 0.01 });
          // and the neck from the shoulders
          s.slab([0, 1.55, 1.3], [1.2, 0.5, 0.16], 0.01, { cut: true, k: 0.01, rx: 35 });
        }, 0.045);
        // iron armature bridging the gaps
        s.piece(() => {
          for (const x of [-0.08, 0.08]) s.limb([x, 1.15, -0.35], [x, 1.15, 0.45], 0.025, 0.025, { m: IR, k: 0.004 });
          s.limb([0, 1.5, 1.05], [0, 1.75, 1.5], 0.025, 0.025, { m: IR, k: 0.004 });
          s.limb([0, 1.15, 0.05], [0, 0.0, 0.05], 0.03, 0.03, { m: IR, k: 0.004 });
          s.drum([0, 0, 0.05], [0, 0.03, 0.05], 0.18, { m: IR, k: 0.004 });
        }, 0.03);
      });
      // the dismounted rider sitting on the saddle frame on the ground
      s.at({ pos: [0.75, 0, 0.75], ry: 8, scale: 1.1 }, () => {
        s.piece(() => {
          const j = human(s, {
            dress: 'trousers', girth: 1.15, hair: 'short', hat: 'kepi', lean: 8,
            pelvis: [0, 0.4, -0.2], footL: [0.5, 0.12, 0.5], footR: [-0.4, 0.12, 0.55], kneeL: [0.6, 1, 0.2], kneeR: [-0.5, 1, 0.2],
            handL: [0.18, 0.56, 0.24], handR: [0.08, 0.56, 0.27], elbowL: [1, -0.6, 0.1], elbowR: [-1, -0.6, 0.1],
            head: { yaw: 6, pitch: 16 },
          });
          // braided hussar tunic: frogging across the chest, collar
          for (let i = 0; i < 5; i++) s.limb(add(j.chest, [-0.12, 0.12 - i * 0.07, 0.12]), add(j.chest, [0.12, 0.12 - i * 0.07, 0.12]), 0.012, 0.012, { k: 0.004 });
          s.ring(add(j.neck, [0, -0.02, 0]), 0.07, 0.022, [0, 1, 0], { k: 0.01 });
          // shako badge (double eagle) and pompom
          s.ell(add(j.head, [0, 0.2, 0.1]), [0.045, 0.05, 0.015], { k: 0.004 });
          s.ball(add(j.head, [0, 0.29, 0.07]), 0.025, { k: 0.004 });
          s.limb(add(j.head, [0.08, -0.02, 0.05]), add(j.head, [0.0, -0.13, 0.08]), 0.008, 0.008, { k: 0.003 });
          // the legs are cut off just above the ankles: hollow trouser ends
          for (const F of [j.footL, j.footR]) {
            const d = norm(sub(F, F === j.footL ? j.kneeL : j.kneeR));
            s.ball(add(F, mul(d, 0.08)), 0.15, { cut: true, k: 0.005 });
            s.limb(add(F, mul(d, -0.12)), add(F, mul(d, 0.1)), 0.045, 0.045, { cut: true, k: 0.005 });
          }
        }, 0.03);
        // trousers end in open tubes; the cut-off boots stand beyond on their iron pins
        s.piece(() => {
          for (const [f, d] of [[[0.5, 0.12, 0.5], [0.12, 0.02, 0.2]], [[-0.4, 0.12, 0.55], [-0.08, 0.02, 0.2]]] as Array<[V3, V3]>) {
            const b = add(f, d);
            const a: V3 = [b[0] + d[0] * 0.5, 0.07, b[2] + d[2] * 0.5];
            s.limb(f, b, 0.016, 0.016, { m: IR, k: 0.003 });
            s.limb(b, a, 0.06, 0.055, { k: 0.01 });
            s.limb(a, add(a, [d[0] * 0.5, -0.025, d[2] * 0.5 + 0.06]), 0.05, 0.035, { k: 0.01 });
            s.ring(b, 0.065, 0.014, norm(sub(a, b)), { k: 0.004 });
          }
          // saddle tree with stirrup irons under him
          s.slab([0, 0.26, -0.15], [0.42, 0.06, 0.5], 0.02, { m: IR, k: 0.005 });
          for (const sx of [-1, 1]) for (const sz of [-1, 1]) s.limb([sx * 0.16, 0.26, -0.15 + sz * 0.2], [sx * 0.2, 0.0, -0.15 + sz * 0.24], 0.016, 0.016, { m: IR, k: 0.003 });
        }, 0.025);
      });
    },
  },
);
