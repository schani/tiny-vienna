import type { Pt2 } from '../../../types';
import { type Mat, type Part, type Win } from '../../heroes/iconicKit';
import { hash } from '../palais-ephrussi/kit';
import { CONCRETE, DARK, LOWER, rounded, SOFFIT, STOREY } from './skin';

/** What stands on the ground at the Juridicum: four concrete towers, the glazed stairs between them at both ends, the glass wall of the foyer. */

const FRAME: Mat = 'metal#2b303a';
const CLEAR = '#5c6a68';
/** inner and outer face of the towers along the house, their inner and outer face across it */
export const TOWER = { u0: 25.95, u1: 33.5, v0: 4.85, v1: 9.85 };
/** face of the glazed stairs */
export const STAIR = 36.45;

/** concrete tower with rounded edges; joints where the pours met, holes of the ties, and rain marks left to the light */
export function tower(p: Part, su: number, sv: number, grille: boolean): void {
  const { u0, u1, v0, v1 } = TOWER;
  const o: Array<[number, number, number]> = [[u0, v0, 0.12], [u1, v0, 0.12], [u1, v1, 1.05], [u0, v1, 0.3]];
  const flip = su * sv < 0;
  const ring = rounded((flip ? [...o].reverse() : o).map(([u, v, r]) => [su * u, sv * v, r]), true, 0.18);
  const n = ring.length;
  p.curve(() => { for (let i = 0; i < n; i++) { const [a, b] = [ring[(i + 1) % n], ring[i]]; for (const [y0, y1] of [[0, 0.4], [0.4, SOFFIT]]) p.quad(`ashlar${CONCRETE}`, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]); } });
  for (let i = 0; i < n; i++) p.on(ring[(i + 1) % n], ring[i], (q, l) => {
    for (const y of [SOFFIT - STOREY, SOFFIT - 2 * STOREY, SOFFIT - 3 * STOREY]) { q.flat('#85785f', 0, l, y - 0.014, y + 0.014, 0.004); q.flat('#b5a78c', 0, l, y + 0.014, y + 0.03, 0.004); }
    if (l < 2) return;
    // stains and patches of other pours, very faint; holes left by the shuttering
    q.detail(0.1, () => { for (let k = 0; k < l * 1.2; k++) { const [x, y] = [0.3 + hash(k, l) * (l - 0.6), 1.2 + hash(k * 2.7, l + su) * 12.4]; q.flat('#8b7e66', x - 0.02, x + 0.02, y - 0.02, y + 0.02, 0.005); } });
  });
  const face = (a: Pt2, b: Pt2, draw: (q: Part, l: number) => void): void => p.on(a, b, draw);
  if (grille) face(sv > 0 ? [Math.min(su * u0, su * u1), v1] : [Math.max(su * u0, su * u1), -v1], sv > 0 ? [Math.max(su * u0, su * u1), v1] : [Math.min(su * u0, su * u1), -v1], (q, l) => {
    const x = su * sv > 0 ? l - 2.2 : 2.2;
    const [y0, y1] = [SOFFIT - 5.9, SOFFIT - 3.75];
    q.box(DARK, x - 0.72, x + 0.72, y0, y1, 0, 0.02);
    for (const s of [-1, 1]) q.box('#6f675a', x + s * 0.75 - 0.05, x + s * 0.75 + 0.05, y0 - 0.05, y1 + 0.05, 0, 0.09);
    for (const y of [y0, y1]) q.box('#6f675a', x - 0.8, x + 0.8, y - 0.05, y + 0.05, 0, 0.09);
    for (let i = 0; i < 15; i++) { const y = y0 + 0.08 + (i * (y1 - y0 - 0.1)) / 15; q.quad('#7a7163', [x - 0.7, y, 0.09], [x + 0.7, y, 0.09], [x + 0.7, y + 0.1, 0.02], [x - 0.7, y + 0.1, 0.02]); }
  });
}

/** glass wall with a clear pane, a hand rail and a dark band at every floor; `door` leaves the lowest storey out */
function storeys(p: Part, l: number, cols: number, seed: number, foot: number, door: boolean): void {
  for (let k = 0; k < 4; k++) {
    const y1 = SOFFIT - k * STOREY;
    const y0 = k === 3 ? foot : y1 - STOREY + 0.83;
    if (k === 3 && door) break;
    // lit all night, like the stairs behind
    const s = l / cols;
    for (let i = 0; i < cols; i++) p.pane({ x: (i + 0.5) * s, w: s, lo: y0, hi: y1, } as Win, -0.03 - 0.0001 * ((seed * 7 + i * 3 + k) % 9), FRAME, 1, 1, 0.045, CLEAR);
    p.box(FRAME, 0, l, y0 + 0.78, y0 + 0.83, -0.02, 0.04);
    p.limb('metal#c9a23a', [0, y0 + 1.0, -0.028], [l, y0 + 1.0, -0.028], 0.02, 0.02, 5);
  }
  for (let k = 1; k < 4; k++) { const y = SOFFIT - k * STOREY; p.flat('sky#3e4c60', 0, l, y, y + 0.83, -0.02); for (const h of [y, y + 0.83]) p.box(FRAME, 0, l, h - 0.045, h + 0.045, -0.03, 0.06); }
  for (let i = 0; i <= cols; i++) p.box(FRAME, (i * l) / cols - 0.035, (i * l) / cols + 0.035, door ? SOFFIT - 3 * STOREY : foot, SOFFIT, -0.03, 0.07);
}
/** row of glazed double doors under a glass band */
function doors(p: Part, l: number, foot: number): void {
  const n = 5;
  const s = l / n;
  const [h, y1] = [foot + 2.35, SOFFIT - 3 * STOREY];
  for (let i = 0; i < n; i++) {
    const x = i * s;
    p.pane({ x: x + s / 2, w: s, lo: h + 0.08, hi: y1 }, -0.06, FRAME, 1, 1, 0.05, CLEAR);
    p.pane({ x: x + s / 2, w: s, lo: foot, hi: h }, -0.08, FRAME, 1, 1, 0.05, CLEAR);
    p.box(FRAME, x - 0.05, x + 0.05, foot, y1, -0.08, 0.05);
    for (const [a, b] of [[x + 0.07, x + s / 2 - 0.01], [x + s / 2 + 0.01, x + s - 0.07]]) {
      for (const [c, d, e, f] of [[a, a + 0.07, foot + 0.02, h], [b - 0.07, b, foot + 0.02, h], [a, b, foot + 0.02, foot + 0.2], [a, b, h - 0.09, h]]) p.box(FRAME, c, d, e, f, -0.08, -0.01);
      const g = b > x + s / 2 + 0.1 ? a + 0.11 : b - 0.11;
      p.limb('metal#c3c6c8', [g, foot + 0.75, 0.05], [g, foot + 1.55, 0.05], 0.018, 0.018, 6);
      for (const y of [foot + 0.8, foot + 1.5]) p.limb('metal#c3c6c8', [g, y, -0.02], [g, y, 0.05], 0.014, 0.014, 5);
    }
  }
  p.box(FRAME, 0, l, h, h + 0.08, -0.08, 0.06);
  p.box(FRAME, l - 0.05, l + 0.05, foot, y1, -0.08, 0.05);
}

/** glazed stairs at one end, seen as a front from its left side to its right; own frame: x across the house, z out of its end, 0 at the face of the towers */
export function stairs(p: Part, foot: number): void {
  const h = 4.85;
  const d = STAIR - TOWER.u1;
  const line = rounded([[-h, 0, 0], [-h, d, 1.05], [h, d, 1.05], [h, 0, 0]], false, 0.42);
  line.slice(0, -1).forEach((a, i) => p.on(a, line[i + 1], (q, l) => {
    const front = l > 4;
    storeys(q, l, front ? 4 : 1, i, foot, front);
    if (front) doors(q, l, foot);
  }));
  // edge where the glass meets the ceiling
  p.run(line, [[-0.02, SOFFIT - 0.12], [0.08, SOFFIT - 0.12], [0.08, SOFFIT + 0.01]], FRAME);
}

/** glass wall of the foyer along points left to right: three rows of large panes under the ceiling */
export function foyer(p: Part, line: Pt2[], foot: number): void {
  const cuts = [foot, foot + (LOWER - foot) * 0.43, foot + (LOWER - foot) * 0.63, LOWER - 0.1];
  line.slice(0, -1).forEach((a, i) => p.on(a, line[i + 1], (q, l) => {
    const n = Math.max(1, Math.round(l / 1.65));
    const s = l / n;
    for (let k = 0; k < n; k++) for (let r = 0; r < 3; r++) q.pane({ x: (k + 0.5) * s, w: s, lo: cuts[r], hi: cuts[r + 1] }, -0.03, FRAME, 1, 1, 0.04, CLEAR);
    for (let k = l > 1.2 || i % 3 === 0 ? 0 : 1; k <= n; k++) q.box(FRAME, k * s - 0.035, k * s + 0.035, foot, LOWER, -0.03, 0.08);
    for (const y of cuts.slice(1)) q.box(FRAME, 0, l, y - 0.035, y + 0.035, -0.03, 0.06);
    q.box(`ashlar${CONCRETE}`, -0.02, l + 0.02, 0, foot, -0.1, 0.12);
  }));
}
