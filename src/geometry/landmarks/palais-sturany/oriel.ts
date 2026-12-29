import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { crest, crownedShield } from '../../heroes/edgeKit';
import { bend } from '../../heroes/eastKit';
import { scrollwork, smooth, spiral, strip } from '../../heroes/palaceKit';
import { festoon, leaf, mask, palmette, rosette } from '../../heroes/ringOrnament';
import { archivolt } from '../arkaden/kit';
import { shield } from '../arkaden/house';
import { arabesque, escutcheon } from '../einzelhaus/kit';
import { stamp } from '../palais-ephrussi/kit';

/** The curved oriel of the Palais Sturany and the gate under it; x is counted from the middle axis. */
export interface Tones { stone: Mat; pale: Mat; shade: Mat; sash: Mat; glass: string; iron: Mat; lead: Mat }

/** half breadth of the flat middle, radius of the rounded flanks */
const [HALF, R] = [1.34, 1.02];
const FLANK = (R * Math.PI) / 2;

/** outline of the oriel in plan, d metres outside it, from the wall at the left to the wall at the right */
export const outline = (d = 0): Pt2[] => {
  const arc = (s: 1 | -1): Pt2[] => Array.from({ length: 9 }, (_, i): Pt2 => { const a = (i / 8) * (Math.PI / 2); return [s * (HALF + Math.cos(a) * (R + d)), Math.sin(a) * (R + d)]; });
  // the middle swells a little
  const mid = Array.from({ length: 7 }, (_, i): Pt2 => { const t = ((i + 1) / 8) * 2 - 1; return [t * HALF, R + d + 0.12 * (1 - t * t)]; });
  return [...arc(-1), ...mid, ...arc(1).reverse()];
};

/** flat piece for one flank, wrapped round its corner; x runs from the wall to the middle, or back on the right */
function flank(p: Part, s: 1 | -1, draw: (q: Part) => void): void {
  const q = new Part();
  draw(q);
  bend(p, q, s * HALF, 0, R, (s * Math.PI) / 4, 0.24);
}

function floor(p: Part, t: Tones, y: { foot: number; lo: number; crown: number; eye: number; top: number }, rich: boolean): void {
  const { stone, pale, sash, glass } = t;
  const w: Win = { x: 0, w: 1.27, lo: y.lo, hi: y.crown, arch: true };
  const front = new Part();
  front.wall(stone, -HALF, HALF, y.foot, y.top, [w], 0, 0.3);
  front.pane(w, -0.28, sash, rich ? 1 : 2, 0, 0.065, glass);
  front.box(sash, -0.63, 0.63, y.lo + (y.crown - y.lo) * 0.46, y.lo + (y.crown - y.lo) * 0.46 + 0.09, -0.28, -0.17);
  const c = y.crown - 0.635;
  archivolt(front, pale, 0, c, [[0.635, 0.7, 0.05], [0.7, 0.8, 0.09], [0.8, 0.86, 0.13]], 0, 0, Math.PI, 18);
  for (const s of [-1, 1]) {
    for (const [a, b, d] of [[0.635, 0.7, 0.05], [0.7, 0.8, 0.09], [0.8, 0.86, 0.13]]) front.box(pale, Math.min(s * a, s * b), Math.max(s * a, s * b), y.lo, c, 0, d);
    if (rich) {
      // hanging bunches beside the arch
      stamp(front, 'bunch', s * 1.12, y.crown + 0.1, 0, (q) => { q.box(pale, -0.17, 0.17, 0.1, 0.24, 0, 0.18); q.box(pale, -0.12, 0.12, -1.0, 0.12, 0, 0.07); mask(q, pale, 0, -0.1, 0.07, 0.34); q.detail(0.08, () => { for (let i = 0; i < 6; i++) q.ball(pale, [(i % 2 ? 0.03 : -0.03), -0.36 - i * 0.13, 0.09], [0.09 - i * 0.009, 0.08, 0.07], 6); for (const e of [-1, 1]) leaf(q, pale, [e * 0.04, -0.4], [e * 0.13, -0.85], 0.35, 0.07, 0.07, e * 0.1, true); }); });
    } else front.box(pale, s * 1.12 - 0.15, s * 1.12 + 0.15, y.lo - 0.05, y.lo + 0.55, 0, 0.12);
  }
  // the middle bows out: every stretch is moved forward by the swelling
  for (let i = 0; i < front.pos.length; i += 3) front.pos[i + 2] += R + 0.12 * Math.max(0, 1 - (front.pos[i] / HALF) ** 2);
  p.add(front, 0, 0, 0);
  for (const s of [-1, 1] as const) flank(p, s, (q) => {
    const slit: Win = { x: 0, w: 0.5, lo: y.lo, hi: y.eye - 0.78 };
    q.wall(stone, -FLANK / 2, FLANK / 2, y.foot, y.top, [slit], 0, 0.26);
    q.pane(slit, -0.24, sash, 1, 1, 0.05, glass);
    for (const e of [-1, 1]) q.box(pale, e * 0.31 - 0.06, e * 0.31 + 0.06, y.lo, slit.hi + 0.1, 0, 0.09);
    q.box(pale, -0.37, 0.37, slit.hi, slit.hi + 0.1, 0, 0.09);
    q.run([[-0.4, 0], [0.4, 0]], [[0, slit.hi + 0.1], [0.12, slit.hi + 0.14], [0.17, slit.hi + 0.22], [0, slit.hi + 0.26]], pale);
    // oval eye in a scrolled frame with a head over it
    const oval = (a: number, b: number, z0: number, z1: number, m: Mat) => q.curve(() => { for (let i = 0; i < 20; i++) { const [f, g] = [i, i + 1].map((k) => (k / 20) * Math.PI * 2); const at = (r: number, v: number, z: number): [number, number, number] => [Math.cos(v) * r * 0.74, y.eye + Math.sin(v) * r, z]; if (a) { q.quad(m, at(a, f, z1), at(b, f, z1), at(b, g, z1), at(a, g, z1)); q.quad(m, at(b, f, z1), at(b, f, z0), at(b, g, z0), at(b, g, z1)); q.quad(m, at(a, g, z1), at(a, g, z0), at(a, f, z0), at(a, f, z1), 0.85); } else q.tri(m, [0, y.eye, z1], at(b, f, z1), at(b, g, z1)); } });
    oval(0, 0.35, 0, 0.012, 'glass#33424c');
    oval(0.33, 0.41, 0, 0.09, pale);
    oval(0.41, 0.48, 0, 0.13, pale);
    mask(q, pale, 0, y.eye + 0.56, 0.05, 0.3);
    for (const e of [-1, 1]) { strip(q, pale, spiral(e * 0.27, y.eye + 0.5, 0.11, e > 0 ? 0.5 : 0, e * 1.3, 10), Array(11).fill(0.05), 0.02, 0.07); strip(q, pale, spiral(e * 0.27, y.eye - 0.47, 0.1, e > 0 ? 0.5 : 0, -e * 1.3, 10), Array(11).fill(0.05), 0.02, 0.07); }
  });
  void c;
}

/** iron rail that follows the outline */
function gallery(p: Part, t: Tones, y: number, h: number, d: number): void {
  const o = outline(d);
  for (let i = 0; i + 1 < o.length; i++) p.on(o[i], o[i + 1], (q, l) => {
    const both = (z: number) => { q.box(t.iron, 0, l, y + h - 0.05, y + h, -0.03, 0.03, true); q.box(t.iron, 0, l, y + 0.03, y + 0.06, -0.02, 0.02, true); void z; };
    both(0);
    q.detail(0.05, () => { const n = Math.max(1, Math.round(l / 0.26)); for (let k = 0; k < n; k++) { const x = ((k + 0.5) * l) / n; for (const [e, f] of [[0.3, 0.09], [0.68, 0.075]]) q.arc(t.iron, x, y + h * e, f - 0.022, f, -0.012, 0.012, 0, Math.PI * 2, 9); q.box(t.iron, x + l / n / 2 - 0.012, x + l / n / 2 + 0.012, y, y + h, -0.012, 0.012, true); } });
  });
}

export function oriel(p: Part, t: Tones): void {
  const { stone, pale, shade, lead } = t;
  // bowl with a shell in its middle, floor slab
  const rings: Pt2[] = [[-0.98, 5.0], [-0.72, 5.12], [-0.5, 5.3], [-0.3, 5.52], [-0.12, 5.72], [0.06, 5.84]];
  p.run(outline(), rings, stone);
  p.run(outline(), [[0.06, 5.84], [0.12, 5.88], [0.12, 5.98], [0.24, 6.04], [0.3, 6.14], [0.3, 6.22], [0, 6.24]], pale);
  p.volume([...outline(0.3)], 6.1, 6.23, pale, null);
  // parapet of stone balusters between carved flanks
  const rail = outline(0.1);
  for (let i = 0; i + 1 < rail.length; i++) p.on(rail[i], rail[i + 1], (q, l) => {
    const mid = i > 7 && i < 16;
    q.box(pale, 0, l, 6.22, 6.36, -0.13, 0.05, true);
    q.box(pale, 0, l, 6.93, 7.05, -0.15, 0.09, true);
    if (mid) { for (let k = 0; k < 2; k++) q.baluster(pale, ((k + 0.5) * l) / 2, -0.04, 6.36, 6.93, 0.085); } else q.box(stone, 0, l, 6.3, 6.95, -0.12, 0.0, true);
  });
  for (const s of [-1, 1] as const) flank(p, s, (q) => { escutcheon(q, pale, 0, 6.64, 0.0, 0.66, 0.54); });
  floor(p, t, { foot: 6.2, lo: 7.0, crown: 9.95, eye: 9.45, top: 10.72 }, false);
  // two half figures of the first floor stand on small pedestals beside the window and carry the broken gable (listed as sculptures)
  for (const s of [-1, 1]) stamp(p, 'consoles', s * 1.12, 0, 0, (q) => {
    q.box(pale, -0.15, 0.15, 7.7, 10.0, R, R + 0.08, true);
    q.box(pale, -0.2, 0.2, 7.0, 7.62, R, R + 0.3, true); q.box(pale, -0.24, 0.24, 7.62, 7.72, R, R + 0.34, true);
    q.box(pale, -0.2, 0.2, 9.96, 10.24, R, R + 0.36, true); q.run([[-0.2, R], [-0.2, R + 0.36], [0.2, R + 0.36], [0.2, R]], [[0, 10.02], [0.05, 10.08], [0.05, 10.18], [0.1, 10.24], [0.1, 10.3], [-0.2, 10.31]], pale);
  });
  p.run(outline(), [[0, 10.6], [0.08, 10.64], [0.08, 10.76], [0.24, 10.84], [0.3, 10.96], [0.3, 11.04], [0, 11.1]], pale);
  // steep ends of a broken gable rest on their heads and reach over the cornice, a large shield fills the gap
  for (const s of [-1, 1]) {
    const at = (u: number, v: number): Pt2 => [s * u, v];
    for (const [k, h, d] of [[0, 0.1, 0.44], [0.1, 0.09, 0.52]]) { const o = [at(1.38, 10.3 + k), at(1.38, 10.3 + k + h), at(0.56, 11.02 + k + h), at(0.56, 11.02 + k)]; p.prism(pale, s > 0 ? o : o.reverse(), R - 0.1, R + d); }
    const f = [at(1.36, 10.28), at(0.58, 10.98), at(0.58, 10.28)]; p.prism(stone, s > 0 ? f : f.reverse(), R - 0.1, R + 0.24);
    strip(p, pale, spiral(s * 0.52, 11.1, 0.15, s > 0 ? 0.5 : 0, s * 1.5, 16), Array(17).fill(0.08), R + 0.1, 0.42);
  }
  escutcheon(p, pale, 0, 10.92, R + 0.32, 0.98, 1.3);
  // carved belt between the storeys
  p.run(outline(), [[0, 11.0], [0, 12.18]], stone);
  for (const s of [-1, 1] as const) flank(p, s, (q) => { q.box(pale, -0.46, 0.46, 11.2, 12.06, 0, 0.04); arabesque(q, pale, 0, 11.63, 0.04, 0.8, 0.74); });
  for (const s of [-1, 1]) arabesque(p, pale, s * 0.86, 11.72, R + 0.06, 0.62, 0.7, 0.08);
  p.run(outline(), [[0, 12.1], [0.06, 12.13], [0.1, 12.24], [0.24, 12.3], [0.3, 12.4], [0.3, 12.48], [0, 12.5]], pale);
  p.volume(outline(0.28), 12.3, 12.49, pale, null);
  gallery(p, t, 12.48, 0.5, 0.2);
  floor(p, t, { foot: 12.4, lo: 12.95, crown: 15.55, eye: 15.05, top: 16.15 }, true);
  // swung gable over the middle: putti and shield of the lunette are a carved field here
  p.run(outline().slice(0, 9), [[0, 16.0], [0.1, 16.04], [0.1, 16.16], [0.26, 16.24], [0.34, 16.36], [0.34, 16.44], [0, 16.5]], pale);
  p.run(outline().slice(-9), [[0, 16.0], [0.1, 16.04], [0.1, 16.16], [0.26, 16.24], [0.34, 16.36], [0.34, 16.44], [0, 16.5]], pale);
  const half: Pt2[] = [[-1.42, 0], [-1.12, 0.02], [-0.92, 0.26], [-0.6, 0.66], [-0.3, 0.86], [0, 0.93]];
  const line = smooth([...half, ...half.slice(0, -1).reverse().map(([u, v]): Pt2 => [-u, v])], 4);
  crest(p, stone, 0, 16.1, line, R - 0.3, 0.42, 0.12, stone);
  crest(p, pale, 0, 16.2, line, R - 0.3, 0.72, 0.13);
  crownedShield(p, pale, 0, 15.62, R + 0.1, 0.92);
  for (const s of [-1, 1]) { strip(p, pale, spiral(s * 0.62, 15.92, 0.2, s > 0 ? 0.5 : 0, -s * 1.4, 16), Array(17).fill(0.08), R + 0.08, 0.12); leaf(p, pale, [s * 0.75, 15.75], [s * 0.96, 16.1], 0.5, R + 0.08, 0.1, s * 0.1); rosette(p, pale, s * 0.62, 15.92, R + 0.12, 0.1); }
  palmette(p, pale, 0, 17.06, R + 0.3, 0.7, 0.55, 0.12, 9);
  // lead cap behind the gable
  const lid = outline(0.3);
  const cap = lid.map(([x, z]): [number, number, number] => [x * 0.55, 17.3, Math.max(0.02, z * 0.25)]);
  p.curve(() => { for (let i = 0; i + 1 < lid.length; i++) p.quad(lead, [lid[i][0], 16.46, lid[i][1]], [lid[i + 1][0], 16.46, lid[i + 1][1]], cap[i + 1], cap[i]); });
  for (let i = 1; i + 1 < cap.length; i++) p.up(lead, cap[0], cap[i], cap[i + 1]);
    festoon(p, pale, -0.52, 0.52, 11.98, R + 0.14, 0.14, 0.05); palmette(p, pale, 0, 11.84, R + 0.14, 0.4, 0.3, 0.08, 7);
  // five flags on slanting poles, as they hang in both photographs
  ([[-1.5, 0.8, '#d8c93a'], [-0.75, 1.15, '#2f6a48'], [0, 1.24, '#a8262f'], [0.75, 1.15, '#d9b52c'], [1.5, 0.8, '#2f6fb0']] as Array<[number, number, string]>).forEach(([x, z, m], i) => {
    const [ex, ez] = [x * 1.75, z + 1.5];
    p.limb('metal#8c8f90', [x, 12.7, z], [ex, 14.0, ez], 0.03, 0.022, 7);
    const at = (u: number, v: number): V3 => { const k = 0.35 + 0.62 * u; const f = Math.sin(u * 9 + v * 2.2 + i) * 0.09 * (0.4 + v / 4); return [x + (ex - x) * k * (1 - v * 0.09) + f, 12.7 + 1.3 * k - v, z + (ez - z) * k * (1 - v * 0.09) + f]; };
    p.curve(() => { for (let a = 0; a < 10; a++) for (let b = 0; b < 6; b++) { const [u, w, s, t] = [a / 10, (a + 1) / 10, b * 0.62, (b + 1) * 0.62]; const c = i === 3 && (a < 3 || a > 6) ? '#a8262f' : m; p.quad(c, at(u, t), at(w, t), at(w, s), at(u, s)); p.quad(c, at(w, t), at(u, t), at(u, s), at(w, s), 0.9); } });
  });
  void shade;
}

/** gate of wrought iron before glass in a moulded arch, fluted pedestals of the atlantes at both sides */
export function gate(p: Part, t: Tones): Win {
  const { pale, stone, iron } = t;
  const [r, spring] = [1.31, 3.3];
  const w: Win = { x: 0, w: 2 * r, lo: 0.2, hi: spring + r, arch: true };
  archivolt(p, pale, 0, spring, [[r, r + 0.1, 0.06], [r + 0.1, r + 0.26, 0.12], [r + 0.26, r + 0.34, 0.17]], 0, 0, Math.PI, 26);
  for (const s of [-1, 1]) for (const [a, b, d] of [[r, r + 0.1, 0.06], [r + 0.1, r + 0.26, 0.12], [r + 0.26, r + 0.34, 0.17]]) p.box(pale, Math.min(s * a, s * b), Math.max(s * a, s * b), 0.2, spring, 0, d);
  p.pane(w, -0.62, iron, 2, 0, 0.07, '#1b2124');
  // three leaves of ironwork: scrolls to the swung top rail, a fan above
  const z = -0.46;
  for (const [a, b] of [[-r + 0.05, -0.04], [0.04, r - 0.05]]) {
    scrollwork(p, iron, a, b, 0.42, 1.5, z, 0.42);
    scrollwork(p, iron, a, b, 1.56, 2.72, z, 0.58);
    for (const x of [a, b]) p.box(iron, x - 0.035, x + 0.035, 0.2, 3.1, z - 0.05, z + 0.05, true);
    for (const y of [0.3, 1.5, 2.72]) p.box(iron, a, b, y, y + 0.06, z - 0.03, z + 0.03, true);
    const c = (a + b) / 2;
    const e = c < 0 ? 1 : -1;
    strip(p, iron, smooth([[c - e * 0.6, 2.8], [c - e * 0.3, 2.86], [c, 3.0], [c + e * 0.3, 3.28], [c + e * 0.6, 3.4]], 4), Array(17).fill(0.08), z - 0.02, 0.06);
    for (const u of [-0.32, 0.05, 0.36]) { strip(p, iron, spiral(c + u, 2.98 + e * u * 0.55, 0.15, u > 0 ? 0.5 : 0, 1.4, 14), Array(15).fill(0.032), z - 0.01, 0.03); }
  }
  shield(p, iron, 0, 3.55, z, 0.7, 0.7);
  p.detail(0.05, () => { for (let i = 1; i < 12; i++) { const a = (i / 12) * Math.PI; p.limb(iron, [Math.cos(a) * 0.4, spring + Math.sin(a) * 0.4, z], [Math.cos(a) * (r - 0.03), spring + Math.sin(a) * (r - 0.03), z], 0.016, 0.016, 5); } p.arc(iron, 0, spring, 0.36, 0.42, z - 0.02, z + 0.02, 0, Math.PI, 14); p.arc(iron, 0, spring, 0.82, 0.86, z - 0.02, z + 0.02, 0, Math.PI, 18); });
  for (const s of [-1, 1]) stamp(p, 'herm foot', s * 1.94, 0, 0, (q) => {
    q.box(stone, -0.36, 0.36, 0.1, 1.15, 0, 0.36);
    // tapering console with two fields of flutes and a drop
    q.box(pale, -0.3, 0.3, 1.36, 2.98, 0, 0.42);
    for (const [a, b] of [[1.42, 1.92], [2.3, 2.9]]) q.detail(0.06, () => { for (let i = 0; i < 5; i++) q.box(pale, -0.24 + i * 0.12 - 0.035, -0.24 + i * 0.12 + 0.035, a, b, 0.42, 0.48); });
    q.box(pale, -0.33, 0.33, 1.96, 2.26, 0, 0.5);
    palmette(q, pale, 0, 1.06, 0.3, 0.5, 0.34, 0.1, 7);
    q.run([[-0.32, 0], [-0.32, 0.5], [0.32, 0.5], [0.32, 0]], [[0, 2.94], [0.05, 2.98], [0.05, 3.06], [0.12, 3.12], [0.12, 3.18], [-0.3, 3.2]], pale);
    q.box(pale, -0.4, 0.4, 3.08, 3.19, 0, 0.6, true);
  });
  // brass bell plate, step
  p.box('#6b5140', 1.33, 1.56, 0.42, 1.75, 0.18, 0.4, true);
  p.box('#a9a398', -r - 0.1, r + 0.1, 0.0, 0.3, -0.7, 0.18, true);
  return w;
}
