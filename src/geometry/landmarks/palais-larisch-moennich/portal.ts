import type { Pt2 } from '../../../types';
import { Part, type V3, type Win } from '../../heroes/iconicKit';
import { festoon, leaf, mask, palmette, rosette } from '../../heroes/ringOrnament';
import { scroll } from '../../heroes/palaceKit';
import { archivolt, frame, tendril } from '../arkaden/kit';
import { bevel, bracket, stamp, teeth } from '../palais-ephrussi/kit';
import { forged, lyre } from '../laenderbank/kit';
import { arms, candelabra, field, GOLD, panel, pierced, pilaster, rail, SASH, SHADE, tall, TRIM, WALL, worm } from './parts';

/** The three middle axes in the Johannesgasse: gate under a deep segment gable, balcony, triple window, loggia. x = 0 is the middle, z = 0 the wall of the house; `H` is half the way to the piers. */
export const H = 3.79;
const OAK = '#2c2521';

/** drum of the gate's columns: smooth and thicker by turns */
function post(q: Part, x: number): void {
  stamp(q, 'gate post', x, 0, 0.5, (c) => {
    c.box(TRIM, -0.72, 0.72, -0.4, 0.62, -0.5, 0.72, true);
    c.lathe(TRIM, [[0.7, 0.62], [0.72, 0.74], [0.66, 0.86], [0.6, 0.94], [0.58, 1.02], [0.6, 1.12], [0.54, 1.2], [0.52, 1.46], [0.58, 1.48], [0.6, 1.52], [0.6, 2.08], [0.58, 2.12], [0.52, 2.14], [0.52, 3.38], [0.57, 3.4], [0.59, 3.44], [0.59, 3.86], [0.57, 3.9], [0.51, 3.92], [0.51, 4.74], [0.56, 4.76], [0.58, 4.8], [0.58, 5.22], [0.56, 5.26], [0.5, 5.28], [0.49, 6.1], [0.54, 6.14], [0.54, 6.2], [0.49, 6.24], [0.49, 6.4], [0.62, 6.52], [0.64, 6.58]], 0, 0, 28);
    c.box(TRIM, -0.68, 0.68, 6.58, 6.74, -0.5, 0.68, true);
    // block with grooves that carries the gable
    c.box(TRIM, -0.58, 0.58, 6.74, 7.5, -0.5, 0.58); c.box(TRIM, -0.6, 0.6, 6.74, 6.84, -0.5, 0.6);
    c.detail(0.05, () => { c.box(TRIM, -0.26, 0.26, 6.92, 7.42, 0.58, 0.62); for (const u of [-0.13, 0, 0.13]) c.box(SHADE, u - 0.025, u + 0.025, 6.96, 7.38, 0.62, 0.624); });
  });
}

/** leaf of the gate with its panels */
function wing(q: Part, a: number, b: number, z: number): void {
  q.box(OAK, a, b, 0.24, 5.2, z - 0.1, z);
  for (const [y0, y1] of [[0.4, 1.25], [1.42, 2.1], [2.28, 4.0], [4.18, 5.02]]) {
    q.box(OAK, a + 0.14, b - 0.12, y0, y1, z, z + 0.05); q.box('#3a312b', a + 0.24, b - 0.22, y0 + 0.1, y1 - 0.1, z + 0.05, z + 0.085);
    q.detail(0.05, () => { if (y1 - y0 > 1) { rosette(q, OAK, (a + b) / 2, (y0 + y1) / 2, z + 0.085, 0.2, 0.05); leaf(q, OAK, [(a + b) / 2, y1 - 0.55], [(a + b) / 2, y1 - 0.18], 0.5, z + 0.085, 0.04); leaf(q, OAK, [(a + b) / 2, y0 + 0.55], [(a + b) / 2, y0 + 0.18], 0.5, z + 0.085, 0.04); } });
  }
}

export function portal(q: Part): void {
  const gate: Win = { x: 0, w: 2.6, lo: 0.24, hi: 6.62, arch: true };
  const r = gate.w / 2;
  const spring = gate.hi - r;
  const deep = 1.15;
  q.wall(WALL, -H, H, -0.4, 10.98, [gate], 0, deep);
  q.box('#a8a49a', -r - 0.5, r + 0.5, -0.4, 0.24, -deep - 0.1, 0.32);
  // mouldings of the arch, wedges beside the key, strips with bands behind the columns
  archivolt(q, TRIM, 0, spring, [[r - 0.01, r + 0.12, 0.05], [r + 0.12, r + 0.36, 0.1], [r + 0.36, r + 0.44, 0.16]], 0, 0, Math.PI, 24);
  for (const s of [-1, 1]) {
    q.box(TRIM, s * (r + 0.17) - 0.18, s * (r + 0.17) + 0.18, 0.24, spring, 0, 0.1); q.box(TRIM, s * (r + 0.22) - 0.26, s * (r + 0.22) + 0.26, spring - 0.16, spring, 0, 0.18);
    // panelled cheeks of the gateway
    for (const [y0, y1] of [[0.5, 1.3], [1.5, 4.6]]) { const [a, b, c, d]: V3[] = [[s * (r - 0.03), y0, -0.95], [s * (r - 0.03), y0, -0.2], [s * (r - 0.03), y1, -0.2], [s * (r - 0.03), y1, -0.95]]; if (s < 0) q.quad(TRIM, b, a, d, c, 0.92); else q.quad(TRIM, a, b, c, d, 0.92); }
    for (const [a, b] of [[2.44, 3.38], [3.92, 4.72], [5.3, 6.2]]) field(q, ...(s < 0 ? [-H, -r - 0.42] : [r + 0.42, H]) as Pt2, a, b, 0, 0.05);
    for (const [a, b] of [[1.5, 2.1], [3.42, 3.88], [4.76, 5.26]]) q.box(TRIM, ...(s < 0 ? [-H, -r - 0.42] : [r + 0.42, H]) as Pt2, a, b, 0, 0.09);
    const tilt = 0.42;
    const at = (a: number, d: number): Pt2 => [s * Math.sin(a) * d, spring + Math.cos(a) * d];
    const o: Pt2[] = [at(tilt - 0.13, r + 0.02), at(tilt + 0.13, r + 0.02), at(tilt + 0.15, r + 0.78), at(tilt - 0.15, r + 0.78)]; bevel(q, TRIM, s > 0 ? o : o.reverse(), 0, 0.22, 0.03);
    post(q, s * 2.75);
    // garlands of fruit to both sides of the shield
    q.detail(0.08, () => { festoon(q, TRIM, Math.min(s * 0.42, s * 1.5), Math.max(s * 0.42, s * 1.5), 7.98, 0.3, 0.24, 0.25); festoon(q, TRIM, Math.min(s * 1.42, s * 2.0), Math.max(s * 1.42, s * 2.0), 7.62, 0.26, 0.2, 0.19); for (const [x, y] of [[0.95, 7.62], [1.28, 7.35], [1.55, 7.0]]) { leaf(q, TRIM, [s * x, y + 0.18], [s * (x + 0.22), y - 0.2], 0.55, 0.14, 0.13, s * 0.1); rosette(q, TRIM, s * (x + 0.1), y + 0.12, 0.2, 0.15); } });
  }
  arms(q, 0, 7.72, 0.2, 1.45, 1);
  bevel(q, TRIM, [[-0.24, gate.hi + 0.04], [0.24, gate.hi + 0.04], [0.34, 7.3], [-0.34, 7.3]], 0, 0.3, 0.03);
  // gate: two leaves, transom, fanlight with forged scrolls
  wing(q, -r, -0.01, -deep + 0.14); wing(q, 0.01, r, -deep + 0.14);
  q.box(OAK, -r, r, 5.18, 5.4, -deep, -deep + 0.24); q.pane({ x: 0, w: gate.w, lo: 5.38, hi: gate.hi, arch: true }, -deep + 0.04, OAK, 1, 1, 0.1, '#1f2427');
  q.detail(0.03, () => { for (let i = 0; i < 9; i++) { const a = (Math.PI * (i + 0.5)) / 9; forged(q, 'metal#2b2a28', [[Math.cos(a) * 0.25, 5.42 + Math.sin(a) * 0.25], [Math.cos(a) * 1.15, 5.42 + Math.sin(a) * 1.1]], -deep + 0.14, 0.014); } });
  q.box('#d9c332', 0.42, 0.62, 1.55, 1.68, -deep + 0.2, -deep + 0.21);
  // gilded lantern at the right cheek
  stamp(q, 'lantern', r - 0.24, 4.5, -0.42, (c) => { c.limb(GOLD, [0.24, 0.42, 0], [0, 0.42, 0], 0.03, 0.03, 6); c.lathe(GOLD, [[0.02, 0.42], [0.06, 0.34], [0.2, 0.26], [0.22, 0.2], [0.18, 0.18]], 0, 0, 8); c.lathe('lamp#fff0cc', [[0.15, 0.18], [0.17, -0.1], [0.08, -0.22]], 0, 0, 8); c.lathe(GOLD, [[0.0, -0.3], [0.08, -0.24], [0.1, -0.2]], 0, 0, 8); });

  // gable: entablature over the columns, arch with teeth and egg row, soffit
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-3.5, -1.98] : [1.98, 3.5];
    q.run([[a, 0], [a, 1.16], [b, 1.16], [b, 0]], [[0, 7.48], [0.05, 7.5], [0.07, 7.58], [0.18, 7.62], [0.2, 7.74], [0.26, 7.8], [0.26, 7.86], [0, 7.88]], TRIM); q.box(TRIM, a, b, 7.48, 7.88, 0, 1.18);
    q.detail(0.05, () => teeth(q, TRIM, [[a, 1.16], [b, 1.16]], 7.5, 7.6, 0, 0.12, 0.13));
  }
  const [R, y, a] = [4.63, 4.86, 0.712];
  const arc = (r0: number, r1: number, z: number): void => q.arc(TRIM, 0, y, r0, r1, 0, z, a, Math.PI - a, 28);
  arc(R - 0.62, R - 0.44, 1.12); arc(R - 0.44, R - 0.34, 1.24); arc(R - 0.34, R - 0.12, 1.32); arc(R - 0.12, R - 0.04, 1.44); arc(R - 0.04, R, 1.52);
  q.detail(0.05, () => {
    const n = 44;
    for (let i = 0; i < n; i++) {
      const t = a + ((i + 0.5) * (Math.PI - 2 * a)) / n; const [c, s] = [Math.cos(t), Math.sin(t)];
      const box = (d: number, w: number, r0: number, r1: number, z0: number, z1: number): void => { const o: Pt2[] = [[-w, r0], [w, r0], [w, r1], [-w, r1]].map(([u, v]): Pt2 => [c * v + s * u, y + s * v - c * u]); q.prism(TRIM, o, z0, z1 + d * 0); };
      box(0, 0.045, R - 0.56, R - 0.46, 1.12, 1.2);
      if (i % 2) { const m: V3 = [c * (R - 0.23), y + s * (R - 0.23), 1.33]; q.ball(TRIM, m, [0.07, 0.07, 0.05], 6); } else box(0, 0.02, R - 0.31, R - 0.15, 1.32, 1.35);
    }
  });

  // fluted feet with buttons between the two great consoles of the balcony
  for (let i = -2; i < 3; i++) stamp(q, 'foot', i * 0.92, 0, 0, (c) => { c.prism(TRIM, [[-0.2, 9.44], [0.2, 9.44], [0.3, 10.3], [-0.3, 10.3]], 0, 0.16); c.box(TRIM, -0.33, 0.33, 10.24, 10.42, 0, 0.24); c.detail(0.04, () => { for (const u of [-0.17, 0, 0.17]) c.box(SHADE, u - 0.02, u + 0.02, 9.52, 10.18, 0.16, 0.164); }); c.arc(TRIM, 0.46, 9.86, 0, 0.17, 0, 0.09, 0, Math.PI * 2, 16); c.arc(TRIM, 0.46, 9.86, 0.1, 0.14, 0.09, 0.12, 0, Math.PI * 2, 16); });
  for (const s of [-1, 1]) stamp(q, 'console', s * 2.86, 0, 0, (c) => {
    c.box(TRIM, -0.3, 0.3, 8.7, 10.4, 0, 0.12); scroll(c, TRIM, 0, 9.2, 10.24, 0.08, 1.12, 0.44); c.box(TRIM, -0.29, 0.29, 10.2, 10.42, 0, 1.36);
    c.detail(0.06, () => { palmette(c, TRIM, 0, 9.08, 0.12, 0.42, 0.42, 0.14, 7);  });
  });
  // plate and balustrade of the balcony
  const rim: Pt2[] = [[-3.28, 0], [-3.28, 1.5], [3.28, 1.5], [3.28, 0]];
  q.run(rim, [[-0.1, 10.42], [0.02, 10.44], [0.06, 10.52], [0.22, 10.56], [0.24, 10.72], [0.32, 10.8], [0.32, 10.9], [0, 10.98]], TRIM); q.box(TRIM, -3.3, 3.3, 10.42, 10.98, 0, 1.5);
  for (const x of [-3.02, -1.04, 1.04, 3.02]) { q.box(TRIM, x - 0.2, x + 0.2, 10.98, 11.94, 1.14, 1.48, true); q.box(TRIM, x - 0.25, x + 0.25, 11.9, 12.0, 1.09, 1.53, true); }
  for (const [a, b] of [[-2.82, -1.24], [-0.84, 0.84], [1.24, 2.82]]) rail(q, a, b, 10.98, 11.94, 1.31, 0.24, 6);
  for (const s of [-1, 1]) { q.box(TRIM, s * 3.02 - 0.13, s * 3.02 + 0.13, 10.98, 11.94, 0.25, 1.2, true); }
}

/** first floor behind the balcony and the loggia of the top floor */
export function noble(q: Part): void {
  const z = 0.25;
  const wins: Win[] = [{ x: -1.72, w: 1.05, lo: 11.02, hi: 15.04 }, { x: 0, w: 1.26, lo: 11.02, hi: 15.04 }, { x: 1.72, w: 1.05, lo: 11.02, hi: 15.04 }];
  const c = new Part();
  c.wall(WALL, -H, H, 10.9, 17.7, wins, 0, 0.3);
  for (const o of wins) tall(c, o, 0.13);
  for (const [i, x] of [-1.72, 0, 1.72].entries()) {
    const w = i === 1 ? 1.34 : 1.12;
    panel(c, x - w / 2, x + w / 2, 15.32, 16.5, 0, 0.06, 0.07);
    if (i === 1) arms(c, x, 15.88, 0.02, 1.08, 1.08);
    else c.detail(0.05, () => { c.arc(TRIM, x, 15.88, 0.34, 0.45, 0, 0.07, 0, Math.PI * 2, 20); palmette(c, TRIM, x, 15.64, 0.02, 0.6, 0.46, 0.1, 7); for (const s of [-1, 1]) { leaf(c, TRIM, [x + s * 0.2, 15.4], [x + s * 0.5, 15.72], 0.4, 0, 0.07, s * 0.2); leaf(c, TRIM, [x + s * 0.12, 16.38], [x + s * 0.48, 16.12], 0.4, 0, 0.07, -s * 0.2); } mask(c, TRIM, x, 16.36, 0.02, 0.24); });
    tendril(c, TRIM, x - w / 2, x + w / 2, 16.88, 0.28, 0);
    c.box(TRIM, x - w / 2 - 0.02, x + w / 2 + 0.02, 16.62, 16.68, 0, 0.05);
  }
  for (const s of [-1, 1]) {
    // posts between the lights, carved pilasters at the ends with a strip of ornament beyond
    c.box(TRIM, s * 0.9 - 0.12, s * 0.9 + 0.12, 11.02, 17.1, 0, 0.14); c.box(TRIM, s * 0.9 - 0.16, s * 0.9 + 0.16, 16.56, 16.7, 0, 0.18); c.ball(TRIM, [s * 0.9, 16.9, 0.16], [0.13, 0.16, 0.06], 8);
    c.box(TRIM, s * 2.62 - 0.22, s * 2.62 + 0.22, 11.02, 17.1, 0, 0.18); c.box(TRIM, s * 2.62 - 0.27, s * 2.62 + 0.27, 11.02, 11.44, 0, 0.24);
    candelabra(c, s * 2.62, 0.34, 11.56, 14.7, 0.18); candelabra(c, s * 2.62, 0.34, 15.3, 16.5, 0.18);
    c.detail(0.05, () => { for (const y of [14.98, 16.82]) c.arc(TRIM, s * 2.62, y, 0, 0.12, 0.18, 0.23, 0, Math.PI * 2, 12); });
    c.box(TRIM, s * 2.62 - 0.26, s * 2.62 + 0.26, 15.14, 15.2, 0, 0.22); c.box(TRIM, s * 2.62 - 0.26, s * 2.62 + 0.26, 16.58, 16.66, 0, 0.22);
    candelabra(c, s * 3.2, 0.42, 11.5, 14.7, 0); panel(c, s * 3.2 - 0.23, s * 3.2 + 0.23, 15.2, 16.4, 0); c.detail(0.05, () => rosette(c, TRIM, s * 3.2, 15.8, 0, 0.19, 0.06));
  }
  // small entablature broken over the posts, ledge on brackets
  const path: Pt2[] = [[-H, 0], [-2.86, 0], [-2.86, 0.18], [2.86, 0.18], [2.86, 0], [H, 0]];
  c.run(path, [[0, 17.08], [0.04, 17.1], [0.04, 17.3], [0.08, 17.32], [0.08, 17.5], [0.12, 17.54], [0.02, 17.6], [0.02, 17.8], [0.12, 17.84], [0.14, 17.94]], TRIM); c.box(TRIM, -2.86, 2.86, 17.08, 18.4, 0, 0.18);
  c.run([[-3.05, 0], [-3.05, 0.2], [3.05, 0.2], [3.05, 0]], [[0, 17.9], [0.1, 17.96], [0.12, 18.16], [0.5, 18.18], [0.52, 18.3], [0.6, 18.38], [0.6, 18.44], [0, 18.52]], TRIM);
  for (let i = 0; i < 13; i++) stamp(c, 'ledge foot', -2.95 + (i * 5.9) / 12, 0, 0.2, (d) => bracket(d, TRIM, 0, 17.9, 18.18, 0.08, 0.4, 0.17));
  q.add(c, 0, 0, z);

  // loggia: four pillars before a wall with small windows
  const small: Win[] = [-3.3, -1.8, 0, 1.8, 3.3].map((x) => ({ x, w: Math.abs(x) > 3 ? 0.62 : 0.92, lo: 18.66, hi: 20.52 }));
  q.wall(WALL, -H, H, 17.7, 21.5, small, 0, 0.22);
  for (const o of small) { q.pane(o, -0.18, SASH, 2, 2, 0.055); frame(q, TRIM, o, 0.1, 0.06, 0, false); }
  q.box(TRIM, -H, H, 18.4, 18.54, 0, 0.62);
  for (const x of [-2.7, -0.9, 0.9, 2.7]) { const d = new Part(); d.box(TRIM, -0.2, 0.2, 18.54, 20.96, -0.38, 0); pilaster(d, 0, 0.4, 18.54, 20.96, 0.03, 0, false); q.add(d, x, 0, 0.55); q.box(TRIM, x - 0.17, x + 0.17, 20.7, 20.96, 0, 0.2); }
  q.box(TRIM, -H, H, 20.96, 21.5, 0, 0.55);
}

/** pierced parapet over the middle and the two blocks with their round gables on the piers */
export function attic(q: Part, pier: number): void {
  const z = 0.33;
  q.box(TRIM, -4.6, 4.6, 22.7, 23.62, z - 0.3, z + 0.02, true); q.box(TRIM, -4.6, 4.6, 23.6, 23.7, z - 0.34, z + 0.07, true);
  for (const x of [-1.8, 0, 1.8]) q.box(SHADE, x - 0.62, x + 0.62, 22.86, 23.2, z + 0.02, z + 0.026);
  for (let i = 0; i < 6; i++) { const x = (i - 2.5) * 1.8; q.box(TRIM, x - 0.24, x + 0.24, 23.7, 24.72, z - 0.22, z + 0.02, true); q.box(TRIM, x - 0.28, x + 0.28, 24.6, 24.72, z - 0.26, z + 0.06, true); }
  for (let i = 0; i < 5; i++) { const x = (i - 2) * 1.8; q.box(TRIM, x - 0.66, x + 0.66, 23.68, 23.76, z - 0.16, z - 0.04, true); q.box(TRIM, x - 0.66, x + 0.66, 24.5, 24.7, z - 0.16, z - 0.04, true); pierced(q, x, 1.32, 23.74, 24.52, z - 0.1); }
  q.box(TRIM, -4.6, 4.6, 24.7, 24.86, z - 0.32, z + 0.12, true); q.box(TRIM, -4.6, 4.6, 24.86, 24.98, z - 0.4, z + 0.2, true);
  for (const s of [-1, 1]) stamp(q, 'round gable', s * pier, 0, -0.08, (c) => {
    const sides = (draw: (d: Part) => void): void => { const d = new Part(); draw(d); for (let k = 0; k < 4; k++) c.add(d, 0, 0, 0, (k * Math.PI) / 2); };
    c.box(TRIM, -1.02, 1.02, 22.7, 23.4, -1.02, 1.02, true);
    const sq = (e: number): Pt2[] => [[-e, e], [e, e], [e, -e], [-e, -e]];
    c.run(sq(0.86), [[0.16, 23.38], [0.16, 23.44], [0.06, 23.52], [0, 23.6], [0, 24.6], [0.06, 24.62], [0.08, 24.74], [0.2, 24.8], [0.22, 24.92], [0.32, 25.0], [0.32, 25.06], [0, 25.08]], TRIM, true);
    sides((d) => {
      // cut stone on each face, then the round gable
      const [e, f] = [0.62, 0.3]; const [y0, y1] = [23.78, 24.46]; const m = (y0 + y1) / 2;
      const o: V3[] = [[-e, y0, 0.86], [e, y0, 0.86], [e, y1, 0.86], [-e, y1, 0.86]]; const i: V3[] = [[-f, m, 1.02], [f, m, 1.02], [f, m, 1.02], [-f, m, 1.02]];
      d.quad(TRIM, o[0], o[1], i[1], i[0], 0.85); d.quad(TRIM, o[2], o[3], i[3], i[2], 1.08); d.tri(TRIM, o[1], o[2], i[1]); d.tri(TRIM, o[3], o[0], i[0]);
      const [r, a] = [1.22, 0.36]; const y = 26.52 - r;
      d.arc(TRIM, 0, y, r - 0.5, r - 0.34, 0, 1.0, a, Math.PI - a, 14); d.arc(TRIM, 0, y, r - 0.34, r - 0.16, 0, 1.08, a, Math.PI - a, 14); d.arc(TRIM, 0, y, r - 0.16, r, 0, 1.22, a, Math.PI - a, 14);
      d.arc(WALL, 0, y, 0, r - 0.4, 0, 0.9, a, Math.PI - a, 14); d.box(WALL, -1.0, 1.0, 25.06, 25.74, 0, 0.9);
    });
    c.ball(TRIM, [0, 26.5, 0], [0.2, 0.12, 0.2], 8);
  });
}
