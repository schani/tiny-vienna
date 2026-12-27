import { lerp, type V3 } from '../lib/math.ts';
import { works } from '../lib/work.ts';

/** Capitals of the Riesentor after "Wien - Riesentor 1", "3" and "5" (Commons): feathered leaves that roll up at the tip, in two rows. */
const T = (-35 * Math.PI) / 180;
const at = (s: number, i: number) => {
  const [u, v] = [-32 - (0.85 - 0.42 * i), 0.8 + s * (2.42 - 0.235 * i)];
  return { x: 219.82 + u * Math.cos(T) + v * Math.sin(T), z: -275.37 - u * Math.sin(T) + v * Math.cos(T), y: 3.36, facing: (305 + s * 60.8 + 720) % 360, scale: 0.56 };
};
const [first, ...also] = [-1, 1].flatMap((s) => [0, 1, 2, 3, 4, 5].map((i) => at(s, i)));

export default works({
  id: 'dom-kapitell', name: 'Kapitell des Riesentors', place: 'Stephansdom', photo: 'stephansdom-details', fixed: true, series: 'Riesentor', artist: '', year: '13th century',
  about: 'Leaf capital of one of the shafts of the Riesentor.', ...first, also,
  build: (s) => {
    s.tone = '#a0978a';
    s.nearTris = 9000;
    s.farTris = 420;
    s.piece(() => {
      s.limb([0, 0.02, 0], [0, 0.6, 0], 0.17, 0.22, { k: 0.01 });
      s.limb([0, 0.6, 0], [0, 1.02, 0], 0.22, 0.33, { k: 0.03 });
      const leaf = (deg: number, top: number, out: number, wide: number, turn: number) =>
        s.at({ ry: deg }, () => {
          const spine: V3[] = [[0, 0.03, 0.16], [0, top * 0.35, 0.2], [0, top * 0.68, 0.27], [0, top * 0.9, out * 0.86], [0, top, out]];
          const half = [0.05, wide * 0.8, wide, wide * 0.75, wide * 0.4];
          s.sheet(spine.map((p, j): V3[] => [-1, -0.5, 0, 0.5, 1].map((q): V3 => [q * half[j], p[1] + Math.abs(q) * 0.02, p[2] - q * q * 0.055])), 0.035, { k: 0.012 });
          s.tube(spine.map(([x, y, z]): V3 => [x, y, z + 0.022]), [0.03, 0.026, 0.022, 0.02, 0.018], { k: 0.012 });
          // feathers from the rib to the rim
          for (let j = 1; j < 8; j++) {
            const t = (j / 8) * 3.4;
            const [a, b] = [lerp(spine[Math.floor(t)], spine[Math.floor(t) + 1], t % 1), Math.min(4, t + 0.55)];
            const e = lerp(spine[Math.min(3, Math.floor(b))], spine[Math.min(3, Math.floor(b)) + 1], b - Math.min(3, Math.floor(b)));
            const h = half[Math.min(3, Math.floor(b))] * (1 - (b % 1)) + half[Math.min(4, Math.floor(b) + 1)] * (b % 1);
            for (const x of [-1, 1]) s.tube([[0, a[1], a[2] + 0.02], [x * h * 0.6, (a[1] + e[1]) / 2, (a[2] + e[2]) / 2 + 0.012], [x * h * 1.1, e[1] + 0.02, e[2] - 0.035]], [0.012, 0.02, 0.014], { k: 0.01 });
          }
          // the tip rolls up forward
          const c: V3 = [0, top - 0.075, out + 0.005];
          s.at({ pos: c, rz: turn }, () => {
            for (const [x, w] of [[-0.05, 0.02], [0, 0.034], [0.05, 0.02]])
              s.tube(Array.from({ length: 13 }, (_, i): V3 => { const a = 1.9 - i * 0.62; const r = (0.088 - Math.abs(x) * 0.3) * (1 - i * 0.062); return [x * (1 + i * 0.03), Math.sin(a) * r, Math.cos(a) * r]; }), w, { k: 0.008 });
            s.ell([0, 0, 0], [0.07, 0.05, 0.05], { k: 0.01 });
          });
        });
      for (const a of [-105, -52, 0, 52, 105]) leaf(a, 0.98, 0.42, 0.1, a * 0.1);
      for (const a of [-78, -26, 26, 78]) leaf(a, 0.68, 0.38, 0.11, -a * 0.12);
      s.slab([0, 0.5, -0.45], [2, 1.4, 0.6], 0, { cut: true });
    }, 0.022);
  },
});
