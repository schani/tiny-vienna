import { Part } from './heroes/iconicKit';
import type { Pt2 } from '../types';

// Stephansplatz6innenhofunddurchgaenge.jpg, Wien, Dommuseum, Innenhof
// -- 2018 -- 3068.jpg. The two returns and Wollzeile use N6's surveyed
// storey heights. The upper levels are partly outside the photograph.
const trim = 'limestone#c6c1b5', sash = 'sash#dddcd3', zinc = 'metal#686764';
const rows = [[6.95, 9.4], [11.15, 13.5], [15.1, 17.2], [19.5, 21.1], [22.35, 24]];
const court: Pt2[] = [[320.36, -294.86], [308.97, -301.71], [319.52, -320.14], [331.22, -313.3]];

export function zwettlCourt(p: Part) {
  p.volume(court, 0.214, 0.234, 'slab#a19d94', trim);
  for (let i = 0; i < 4; i++) p.on(court[i], court[(i + 1) % 4], (q, w) => {
    const bays = i % 2 ? 7 : 4;
    const step = (w - 0.38) / bays;
    q.box(trim, 0, w, 5.68, 5.91, 0, 0.231, true);
    q.box('#dad6cc', 0, w, 5.87, 5.99, 0.17, 0.3, true);
    for (const y of [10.58, 18.94, 24.35]) q.box(trim, 0, w, y, y + 0.14, 0, 0.182, true);
    for (let j = 0; j < bays; j++) {
      const x = 0.19 + step * (j + 0.5);
      for (const [k, [lo, hi]] of rows.entries()) {
        const r = k < 3 ? 0.65 : 0.622;
        q.pane({ x, lo, hi, w: 2 * r }, 0.054, sash, 2, 3, 0.051, '#626b6c', (i * 17 + j * 3 + k) % 16);
        for (const s of [-1, 1]) {
          const a = x + s * (r + 0.078);
          q.box(trim, a - 0.085, a + 0.085, lo - 0.013, hi + 0.12, 0, 0.144, true);
        }
        q.box(trim, x - r - 0.212, x + r + 0.212, lo - 0.111, lo, 0, 0.245, true);
        q.box(trim, x - r - 0.17, x + r + 0.17, hi, hi + 0.17, 0, 0.18, true);
        if (k < 3) q.box(trim, x - 0.91, x + 0.91, hi + 0.17, hi + 0.265, 0, 0.276, true);
      }
      if (i % 2) {
        const r = Math.min(1.09, step * 0.37);
        q.pane({ x, lo: 0.289, hi: 4.22, w: 2 * r, arch: true }, 0.085, 'sash#3b3934', 2, 1, 0.085, '#414b49');
        q.arc(trim, x, 4.22 - r, r, r + 0.124, 0, 0.189, 0, Math.PI, 20, true);
        for (const s of [-1, 1]) q.box(trim, x + s * r - 0.07, x + s * r + 0.07, 0.23, 4.22 - r, 0, 0.169, true);
        q.box(trim, x - r, x + r, 0.23, 0.37, 0, 0.173, true);
      } else if (i === 2 && (j === 1 || j === 2)) {
        q.pane({ x, lo: 0.58, hi: 3.77, w: 1.73, arch: true }, 0.089, 'sash#675243', 2, 2, 0.077, '#4a4841');
      }
    }
    for (const x of [step + 0.19, w - step - 0.19]) {
      q.box(zinc, x - 0.057, x + 0.057, 3.69, 3.99, 0, 0.13, true);
      q.limb(zinc, [x, 3.83, 0.092], [x, 3.83, 0.412], 0.02, 0.02);
      q.lathe(zinc, [[0.128, 3.712], [0.133, 3.763], [0.028, 3.844]], x, 0.412, 10);
      q.ball('lamp#ffe2ae', [x, 3.615, 0.412], 0.114, 12);
    }
    // The cast shoe reaches into the pavement, below the zinc downpipe.
    const pipe = 0.302;
    q.lathe(zinc, [[0.098, 0.154], [0.098, 0.981], [0.119, 0.99], [0.119, 1.083], [0.073, 1.109], [0.073, 24.48]], pipe, 0.179, 10);
    for (const y of [1.85, 5.13, 9.91, 13.89, 17.76, 21.43, 24.12]) q.box(zinc, pipe - 0.092, pipe + 0.092, y, y + 0.045, 0, 0.262, true);
  });
}
