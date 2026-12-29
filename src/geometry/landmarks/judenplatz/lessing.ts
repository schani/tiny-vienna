import type { Pt2 } from '../../../types';
import { Part, type Mat } from '../../heroes/iconicKit';
import { letters } from './letters';

/**
 * Pedestal of the Lessing monument (Siegfried Charoux, 1965–1968): rough blocks shifted against each other on a low round step. From Panoramax 79a7739f (2026);
 * the height from the laser survey, 6.3 m with the bronze. x to the right of one who reads the name, z toward that person, the middle under the figure.
 */
export const PEDESTAL = 2.96;
export function pedestal(): Part {
  const p = new Part();
  const [dark, mid, pale]: Mat[] = ['#968f84', '#a39c90', '#b5aea1'];
  p.lathe('#a8a396', [[1.86, -0.4], [1.86, 0.1], [1.83, 0.12]], 0, 0, 48);
  p.lathe('#9c978b', [[1.83, 0.12], [0, 0.12]], 0, 0, 48);
  /** block with its edges broken by a centimetre */
  const block = (m: Mat, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => {
    const at = (d: number): Pt2[] => [[x0 + d, z1 - d], [x1 - d, z1 - d], [x1 - d, z0 + d], [x0 + d, z0 + d]];
    p.run(at(0), [[-0.012, y0], [0, y0 + 0.012], [0, y1 - 0.012], [-0.012, y1]], m, true);
    p.volume(at(0.012), y1 - 0.02, y1, m, null);
  };
  block(pale, -0.72, 0.65, 0.12, 0.38, -0.88, 0.7);
  block(pale, -0.6, 0.6, 0.38, 1.42, -0.88, 0.6);
  block(mid, 0.2, 0.65, 0.38, 0.92, -0.885, 0.2);
  block(mid, -0.92, 0.6, 1.42, 1.88, -0.57, 0.6);
  block(dark, -0.6, 0.6, 1.88, 2.94, -0.6, 0.6);
  // plate of the bronze
  p.box('metal#3f4a44', -0.55, 0.55, 2.94, 2.96, -0.55, 0.55, true);
  letters(p, '#23211e', 'LESSING', 0.2, (x, y) => [x - 0.16, 1.55 + y, 0.604], 0.14, 0.3);
  // rain has washed pale and black runs down the upper blocks
  p.detail(0.05, () => {
    const run = (side: 0 | 1, a: number, w: number, top: number, bottom: number, m: Mat, face: number) => {
      const o: Pt2[] = [[a - w, top], [a - w * 0.55, (top + bottom) / 2], [a - w * 0.2, bottom], [a + w * 0.35, bottom + 0.06], [a + w * 0.7, (top + bottom) / 2], [a + w, top]];
      for (let i = 1; i + 1 < o.length; i++) {
        const v = (q: Pt2): [number, number, number] => (side ? [face, q[1], -q[0]] : [q[0], q[1], face]);
        p.tri(m, v(o[0]), v(o[i]), v(o[i + 1]));
      }
    };
    // many narrow ones of uneven length, close to the stone's own colour
    const rain = (side: 0 | 1, top: number, low: number, dark: Mat, light: Mat) => {
      for (let i = 0; i < 15; i++) { const k = Math.sin(i * 12.9 + side * 4.1 + top) * 43758.5, q = k - Math.floor(k); run(side, -0.54 + i * 0.077, 0.018 + 0.03 * q, top - 0.015, low + (top - low) * 0.75 * q, q > 0.72 ? light : dark, 0.602); }
    };
    rain(0, 2.94, 1.95, '#857e74', '#a69f93');
    rain(1, 2.94, 1.95, '#867f75', '#a49d91');
    rain(0, 1.88, 1.45, '#938c81', '#aba498');
  });
  return p;
}
