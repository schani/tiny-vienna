import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { oeText } from '../sonder/kit';
import { shell } from '../../heroes/palaceKit';
import { stamp } from '../palais-ephrussi/kit';

/** Members of the Verkehrsbüro; heights and places from photographs laid flat against the survey. */
export const C = { wall: '#e6e4dd', trim: '#eeece6', stone: '#cdc1ab', sash: '#f1f0ec', iron: '#2b2d2f', lead: 'metal#5d6163', wood: '#7a4a2b' } as const;

/** hollow cornice that swings out like an Egyptian one: from y up, 0.9 high */
export const HOLLOW = (y: number): Pt2[] => [[0, y - 0.62], [0.045, y - 0.6], [0.045, y - 0.52], [0, y - 0.5], [0, y - 0.32], [0.045, y - 0.3], [0.045, y - 0.22], [0, y - 0.2], [0, y], [0.07, y + 0.03], [0.1, y + 0.16], [0.17, y + 0.32], [0.29, y + 0.47], [0.46, y + 0.58], [0.56, y + 0.62], [0.56, y + 0.78], [0.5, y + 0.84], [0, y + 0.9]];
/** small bow with a knot in the hollow */
export const bow = (p: Part, x: number, y: number): void => stamp(p, 'bow', x, y, 0.2, (q) => q.detail(0.06, () => { for (const s of [-1, 1]) { q.ball(C.trim, [s * 0.13, 0.03, 0.02], [0.11, 0.065, 0.07], 6); q.limb(C.trim, [s * 0.05, 0, 0.02], [s * 0.2, -0.1, 0.0], 0.035, 0.015, 5); } q.ball(C.trim, [0, 0.02, 0.05], [0.06, 0.07, 0.06], 6); q.limb(C.trim, [0, 0, 0.03], [0, -0.13, 0.0], 0.035, 0.02, 5); }));

/** casement with glazing bars: `rows` rows of panes, a stout crossbar at `bar` parts of the height */
export function sash(p: Part, o: Win, z: number, rows: number, bar = 0): void {
  p.pane(o, z, C.sash, 2, 0, 0.085);
  const h = o.hi - o.lo;
  p.detail(0.04, () => { for (const s of [-1, 1]) { const c = o.x + (s * o.w) / 4; for (let k = 1; k < rows; k++) { const y = o.lo + (h * k) / rows; p.box(C.sash, c - o.w / 4 + 0.05, c + o.w / 4 - 0.05, y - 0.013, y + 0.013, z + 0.02, z + 0.05); } p.box(C.sash, c - 0.013, c + 0.013, o.lo, o.hi, z + 0.02, z + 0.05); } });
  if (bar) { const y = o.lo + h * bar; p.box(C.sash, o.x - o.w / 2, o.x + o.w / 2, y - 0.055, y + 0.055, z, z + 0.09); }
}
/** window grille of zigzag bars that end in points */
export function grille(p: Part, x: number, w: number, y0: number, y1: number, z: number): void {
  stamp(p, `grille${w.toFixed(2)}${(y1 - y0).toFixed(2)}`, x, y0, z, (q) => {
    const h = y1 - y0; const n = Math.round(w / 0.13); for (const y of [0.04, h * 0.3, h * 0.72]) q.box(C.iron, -w / 2, w / 2, y, y + 0.03, 0, 0.025);
    q.detail(0.05, () => { for (let i = 0; i <= n; i++) { const c = -w / 2 + (i * w) / n; q.box(C.iron, c - 0.011, c + 0.011, 0, h - 0.06, 0, 0.022); q.tri(C.iron, [c - 0.022, h - 0.08, 0.012], [c + 0.022, h - 0.08, 0.012], [c, h, 0.012]); if (i < n) for (const [y, d] of [[h * 0.74, 0.2], [0.07, 0.16]]) { const e = c + w / n; const s = i % 2 ? 1 : -1; const [a, b] = s > 0 ? [y, y + d] : [y + d, y]; q.quad(C.iron, [c, a - 0.012, 0.016], [e, b - 0.012, 0.016], [e, b + 0.012, 0.016], [c, a + 0.012, 0.016]); } } });
  });
}
/** peak over a window: two raised strokes, `solid` with the field between them raised too */
export function peak(p: Part, x: number, y: number, w: number, h: number, solid = false): void {
  stamp(p, `peak${w}${h}${solid}`, x, y, 0, (q) => {
    if (solid) q.prism(C.trim, [[-w / 2, 0], [w / 2, 0], [w / 2 - 0.05, h * 0.42], [0, h], [-w / 2 + 0.05, h * 0.42]], 0, 0.1);
    for (const s of [-1, 1]) { const o: Pt2[] = [[s * (w / 2 + (solid ? 0.12 : 0)), solid ? h * 0.32 : 0], [s * (w / 2 + (solid ? 0.12 : 0)), (solid ? h * 0.32 : 0) + 0.08], [0, h + 0.08], [0, h]]; q.prism(C.trim, s > 0 ? o : [...o].reverse(), 0, solid ? 0.2 : 0.09); }
    if (solid) q.detail(0.06, () => { for (const s of [-1, 1]) { q.ball(C.trim, [s * 0.16, h * 0.36, 0.1], [0.13, 0.1, 0.06], 6); q.limb(C.trim, [s * 0.3, h * 0.1, 0.1], [s * 0.05, h * 0.55, 0.11], 0.04, 0.03, 5); } });
  });
}
/** little square window with a star of bars */
export function star(p: Part, x: number, y: number, s = 0.52): void {
  const o: Win = { x, w: s, lo: y - s / 2, hi: y + s / 2 }; p.pane(o, -0.24, C.sash, 1, 0, 0.05);
  p.detail(0.05, () => { for (const k of [-1, 1]) p.quad(C.iron, [x - s / 2, y - (k * s) / 2 - 0.014, -0.16], [x + s / 2, y + (k * s) / 2 - 0.014, -0.16], [x + s / 2, y + (k * s) / 2 + 0.014, -0.16], [x - s / 2, y - (k * s) / 2 + 0.014, -0.16]); p.ball(C.iron, [x, y, -0.15], [0.05, 0.05, 0.02], 6); });
}
export const starHole = (x: number, y: number, s = 0.52): Win => ({ x, w: s, lo: y - s / 2, hi: y + s / 2 });

/** tall strip of a low wing: grilled window, field with a coat of arms, window above, all in one niche 0.45 deep */
export function niche(p: Part, x: number): void {
  const z = -0.45;
  stamp(p, 'niche', x, 0, 0, (q) => {
    q.flat(C.trim, -0.75, 0.75, 2.0, 8.05, z); q.box(C.trim, -0.75, 0.75, 2.0, 2.22, z, -0.08); q.box(C.trim, -0.6, 0.6, 4.95, 6.55, z, z + 0.16); q.box(C.trim, -0.66, 0.66, 6.52, 6.62, z, z + 0.24);
    q.detail(0.06, () => { q.prism(C.trim, [[-0.13, 5.75], [0, 5.5], [0.13, 5.75], [0.13, 6.02], [-0.13, 6.02]], z + 0.16, z + 0.22); q.ball(C.trim, [0, 6.08, z + 0.2], [0.12, 0.07, 0.05], 6); for (const s of [-1, 1]) q.ball(C.trim, [s * 0.15, 5.8, z + 0.18], [0.05, 0.12, 0.04], 5); });
  });
  for (const [lo, hi, rows] of [[2.3, 4.92, 4], [6.62, 8.0, 3]]) sash(p, { x, w: 1.1, lo, hi }, z + 0.03, rows, 0.62);
  grille(p, x, 1.36, 2.24, 4.0, -0.16);
}

const L = 'ÖSTERREICHISCHES VERKEHRSBUREAU';
/** the long front to the Friedrichstraße */
export function friedrich(p: Part, l: number): void {
  const c = l / 2; const xs = Array.from({ length: 7 }, (_, i) => c + (i - 3) * 3.28); const three = [...[-1, 0, 1].map((k) => 3.65 + k * 1.7), ...[-1, 0, 1].map((k) => l - 3.65 + k * 1.7)];
  const deep = (lo: number, hi: number): Win[] => xs.map((x) => ({ x, w: 1.9, lo, hi }));
  const low = three.map((x): Win => ({ x, w: 0.92, lo: 2.6, hi: 4.85 })); const mid = three.map((x): Win => ({ x, w: 0.92, lo: 6.4, hi: 8.05 })); const top = three.map((x) => starHole(x, 10.75));
  p.wall(C.wall, 0, l, 1.9, 5.6, [...low, ...deep(3.1, 5.6)], 0, 0.36); p.wall(C.wall, 0, l, 5.6, 9.4, [...mid, ...deep(5.6, 9.4)], 0, 0.36); p.wall(C.wall, 0, l, 9.4, 12.3, [...top, ...deep(9.4, 11.65)], 0, 0.36);
  for (const o of low) {
    sash(p, { ...o }, -0.2, 4, 0.6); grille(p, o.x, 0.98, 2.62, 3.95, -0.06); p.box(C.trim, o.x - 0.56, o.x + 0.56, 2.48, 2.6, -0.1, 0.1);
    // half-round field with a shell
    p.arc(C.trim, o.x, 4.92, 0, 0.44, 0, 0.05, 0, Math.PI, 14); p.arc(C.trim, o.x, 4.92, 0.4, 0.5, 0, 0.1, 0, Math.PI, 14); p.detail(0.06, () => shell(p, C.trim, o.x, 4.96, 0.06, 0.32));
  }
  for (const o of mid) { sash(p, o, -0.2, 4, 0.66); p.box(C.trim, o.x - 0.58, o.x + 0.58, 6.26, 6.38, -0.1, 0.12); peak(p, o.x, 8.2, 0.86, 0.4); }
  for (const x of three) star(p, x, 10.75);
  // stone plinth, higher under the hall windows, with its toothed ledge
  p.box(C.stone, 0, l, -0.4, 1.9, 0, 0.1); p.box(C.stone, 0, l, 1.86, 1.96, 0, 0.14);
  const [a, b] = [c - 11.75, c + 11.75]; p.box(C.stone, a, b, -0.4, 2.72, 0, 0.26); p.box(C.stone, a - 0.05, b + 0.05, 2.92, 3.12, 0, 0.46, true); p.box(C.stone, a, b, 2.72, 2.92, 0, 0.3); p.detail(0.06, () => p.dentils(C.stone, a, b, 2.72, 2.9, 0.26, 0.4, 0.33, 0.19));
  for (let x = a + 1.2; x < b; x += 1.9) for (const y of [0.95, 1.85]) p.detail(0.04, () => p.box('#b3a78f', x + (y > 1 ? 0.6 : 0), x + 0.02 + (y > 1 ? 0.6 : 0), y - 0.85, y, 0.26, 0.265));
  for (const x of xs) {
    const z = -0.36; p.flat(C.wall, x - 0.95, x + 0.95, 3.1, 11.65, z);
    const o: Win = { x, w: 1.16, lo: 3.3, hi: 8.05 }; sash(p, o, z + 0.03, 10, 0.36); p.box(C.sash, x - 0.58, x + 0.58, 6.62, 6.74, z, z + 0.12); for (const s of [-1, 1]) p.box(C.trim, x + s * 0.63 - 0.05, x + s * 0.63 + 0.05, 3.3, 8.1, z, z + 0.12); p.box(C.trim, x - 0.72, x + 0.72, 3.14, 3.3, z, z + 0.26);
    // crest with a head over the hall window
    stamp(p, 'crest', x, 8.05, z, (q) => { q.prism(C.trim, [[-0.74, 0], [0.74, 0], [0.74, 0.12], [0.45, 0.24], [0.28, 0.5], [0, 0.62], [-0.28, 0.5], [-0.45, 0.24], [-0.74, 0.12]], 0, 0.16); q.detail(0.06, () => { q.ball(C.trim, [0, 0.3, 0.17], [0.12, 0.16, 0.09], 8); for (const s of [-1, 1]) { q.ball(C.trim, [s * 0.2, 0.24, 0.15], [0.12, 0.1, 0.06], 6); q.limb(C.trim, [s * 0.25, 0.2, 0.15], [s * 0.62, 0.07, 0.15], 0.05, 0.025, 5); } }); });
    // small bay above it on a bowl
    q3(p, x, z);
  }
  // name in raised letters
  oeText(p, C.trim, L, c, 11.92, 0.44, 0, 0.05, 8.6, true);
  for (let i = 0; i < 11; i++) bow(p, c + (i - 5) * 3.28, 12.72);
}
/** shallow bay with three lights on a flat bowl */
function q3(p: Part, x: number, z: number): void {
  stamp(p, 'bay', x, 0, z, (q) => {
    const o: Pt2[] = [[-0.66, 0], [-0.5, 0.3], [0.5, 0.3], [0.66, 0]];
    for (let i = 0; i < 3; i++) q.on(o[i], o[i + 1], (f, w) => { f.pane({ x: w / 2, w: w - 0.06, lo: 10.05, hi: 11.4 }, 0, C.sash, i === 1 ? 2 : 1, 0, 0.07); f.detail(0.04, () => { for (const k of [1, 2]) f.box(C.sash, 0.04, w - 0.04, 10.05 + k * 0.45 - 0.013, 10.05 + k * 0.45 + 0.013, 0.02, 0.05); }); f.box(C.trim, 0, w, 9.92, 10.05, -0.05, 0.05); f.box(C.trim, 0, w, 11.4, 11.6, -0.05, 0.03); });
    for (const [y0, y1, k0, k1] of [[9.78, 9.92, 0.86, 1.06], [9.66, 9.78, 0.58, 0.86], [9.6, 9.66, 0.25, 0.58]]) for (let i = 0; i < 3; i++) { const [a, b] = [o[i], o[i + 1]]; q.quad(C.trim, [a[0] * k0, y0, a[1] * k0], [b[0] * k0, y0, b[1] * k0], [b[0] * k1, y1, b[1] * k1], [a[0] * k1, y1, a[1] * k1]); }
  });
}

/** low wing towards the city or the market: four niches and the arch of the corner porch; `s` 1: porch on the left */
export function wing(p: Part, l: number, s: 1 | -1): void {
  const at = (d: number): number => (s > 0 ? d : l - d); const xs = [0, 1, 2, 3].map((k) => at(4.75 + k * 3.08)); const arch: Win = { x: at(1.5), w: 1.42, lo: 1.8, hi: 4.1, arch: true }; const small = [0.95, 1.98, 3.0].map(at);
  p.wall(C.wall, 0, l, 1.75, 6.0, [arch, ...xs.map((x): Win => ({ x, w: 1.5, lo: 2.0, hi: 6.0 }))], 0, 0.45); p.wall(C.wall, 0, l, 6.0, 8.3, [...small.map((x) => starHole(x, 7.3)), ...xs.map((x): Win => ({ x, w: 1.5, lo: 6.0, hi: 8.05 }))], 0, 0.45);
  for (const x of xs) niche(p, x); for (const x of small) star(p, x, 7.3);
  p.box(C.stone, 0, l, -0.4, 1.7, 0, 0.12); p.box(C.stone, 0, l, 1.66, 1.8, 0, 0.18);
}
/** side of a low wing to the yard before the entrance: three niches */
export function wingBack(p: Part, l: number, xs: number[]): void {
  p.wall(C.wall, 0, l, 1.75, 6.0, xs.map((x): Win => ({ x, w: 1.5, lo: 2.0, hi: 6.0 })), 0, 0.45); p.wall(C.wall, 0, l, 6.0, 8.3, xs.map((x): Win => ({ x, w: 1.5, lo: 6.0, hi: 8.05 })), 0, 0.45);
  for (const x of xs) niche(p, x); p.box(C.stone, 0, l, -0.4, 1.7, 0, 0.12); p.box(C.stone, 0, l, 1.66, 1.8, 0, 0.18);
}
/** end of a low wing with the second arch of the porch and an oval window; `s` 1: the arch on the right */
export function wingEnd(p: Part, l: number, s: 1 | -1): void {
  const at = (d: number): number => (s > 0 ? l - d : d); const small = [0.55, 1.65, 2.75, 3.85].map(at).filter((x) => x > 0.3 && x < l - 0.3);
  p.wall(C.wall, 0, l, 1.75, 6.0, [{ x: at(1.25), w: 1.42, lo: 1.8, hi: 4.1, arch: true }], 0, 0.45); p.wall(C.wall, 0, l, 6.0, 8.3, small.map((x) => starHole(x, 7.3)), 0, 0.3); for (const x of small) star(p, x, 7.3);
  p.box(C.stone, 0, l, -0.4, 1.7, 0, 0.12); p.box(C.stone, 0, l, 1.66, 1.8, 0, 0.18);
  // oval window laid on the wall
  const q = new Part(); q.arc('glass#33424a', 0, 0, 0, 0.27, 0, 0.02, 0, Math.PI * 2, 20); q.arc(C.trim, 0, 0, 0.27, 0.36, 0, 0.07, 0, Math.PI * 2, 20); for (const [a, b, c, d] of [[-0.018, 0.018, -0.27, 0.27], [-0.27, 0.27, -0.018, 0.018]]) q.box(C.sash, a, b, c, d, 0.02, 0.05); p.add(q, at(3.45), 3.75, 0.004, 0, 1.15);
}

/** the front to the yard above the entrance block: eight French windows, six below, balustrade of scrolls */
export function yard(p: Part, l: number, from: number, to: number): void {
  const c = l / 2; const xs = Array.from({ length: 8 }, (_, i) => c + (i - 3.5) * 3.26); const under = xs.slice(1, 7);
  const f: Win[] = xs.map((x) => ({ x, w: 1.12, lo: 9.1, hi: 11.45 })); const g: Win[] = under.map((x) => ({ x, w: 1.3, lo: 6.2, hi: 7.85 }));
  p.wall(C.wall, 0, l, 0, 5.2, [], 0, 0); p.wall(C.wall, 0, l, 5.2, 8.5, g, 0, 0.3); p.wall(C.wall, 0, l, 8.5, 12.85, f, 0, 0.3);
  for (const o of g) { sash(p, o, -0.24, 4, 0.66); p.box(C.trim, o.x - 0.78, o.x + 0.78, 6.06, 6.18, -0.1, 0.1); for (const s of [-1, 1]) p.box(C.trim, o.x + s * 0.74 - 0.08, o.x + s * 0.74 + 0.08, 6.18, 7.95, 0, 0.05); p.box(C.trim, o.x - 0.82, o.x + 0.82, 7.85, 7.97, 0, 0.05); }
  for (const o of f) { sash(p, o, -0.24, 5, 0.72); grille(p, o.x, 1.16, 9.12, 9.62, -0.04); p.box(C.trim, o.x - 0.7, o.x + 0.7, 8.94, 9.08, -0.1, 0.14); peak(p, o.x, 11.5, 1.12, 0.92, true); }
  p.box(C.trim, 0, l, 12.85, 12.95, 0, 0.12); p.box(C.trim, 0, l, 12.95, 13.12, 0, 0.26, true);
  balustrade(p, from, to, xs.slice(0, 8).map((x) => x));
}
/** parapet with openwork between its piers */
export function balustrade(p: Part, a: number, b: number, xs: number[]): void {
  const w = 2.4; let at = a; for (const x of xs) { const l = x - w / 2; if (l > at) p.box(C.wall, at, l, 13.1, 14.0, -0.3, 0.05, true); at = l + w; scrolls(p, x, w); } if (b > at) p.box(C.wall, at, b, 13.1, 14.0, -0.3, 0.05, true);
  p.box(C.trim, a, b, 14.0, 14.12, -0.36, 0.12, true);
}
const scrolls = (p: Part, x: number, w: number): void => stamp(p, `scrolls${w}`, x, 13.1, -0.12, (q) => {
  q.box(C.iron, -w / 2, w / 2, 0.02, 0.05, -0.012, 0.012, true); q.box(C.iron, -w / 2, w / 2, 0.84, 0.88, -0.012, 0.012, true);
  const n = 6; q.detail(0.06, () => { for (let i = 0; i < n; i++) { const c = -w / 2 + ((i + 0.5) * w) / n; for (const [y, r] of [[0.27, 0.17], [0.62, 0.17]]) { for (const z of [0, 1]) { const o = new Part(); o.arc(C.iron, 0, 0, r - 0.028, r, -0.012, 0.012, 0, Math.PI * 2, 12); o.arc(C.iron, 0, 0, 0.05, 0.075, -0.012, 0.012, 0, Math.PI * 1.6, 8); q.add(o, c, y, 0, z * Math.PI); } } q.box(C.iron, c + w / n / 2 - 0.01, c + w / n / 2 + 0.01, 0, 0.88, -0.01, 0.01, true); } });
});

/** the entrance block: six pairs of glazed oak doors between fluted cheeks, a grilled window on either side */
export function entrance(p: Part, l: number): void {
  const c = l / 2; const half = 3.12; const gate: Win = { x: c, w: 2 * half, lo: 1.0, hi: 4.35 }; const w: Win[] = [c - 4.75, c + 4.75].map((x) => ({ x, w: 1.1, lo: 2.05, hi: 4.35 }));
  p.wall(C.wall, 0, l, 1.7, 5.15, [...w, gate], 0, 0.3); for (const [a, b] of [[0, c - half], [c + half, l]]) { p.box(C.stone, a, b, -0.4, 1.66, 0, 0.1); p.box(C.stone, a - 0.04, b + 0.04, 1.62, 1.78, 0, 0.2); }
  for (const o of w) { sash(p, o, -0.24, 5, 0.68); grille(p, o.x, 1.2, 2.06, 3.62, -0.08); p.box(C.trim, o.x - 0.68, o.x + 0.68, 1.95, 2.05, -0.1, 0.08); }
  // stone frame, cheeks bent in flutes, ceiling and floor of the recess
  p.box(C.stone, c - half - 0.12, c + half + 0.12, 4.35, 4.5, -0.1, 0.18); const D = 1.75; const n = 9;
  for (const s of [-1, 1]) { const o = Array.from({ length: n + 1 }, (_, i): Pt2 => { const a = (i / n) * (Math.PI / 2); return [c + s * (half - 0.95 * Math.sin(a) * 0.98), -0.05 - (D - 0.1) * (1 - Math.cos(a)) * 0.92 - 0.12 * (i / n)]; }); for (let i = 0; i < n; i++) { const [a, b] = s < 0 ? [o[i], o[i + 1]] : [o[i + 1], o[i]]; p.quad(i % 2 ? C.stone : '#d8cdb9', [a[0], 1.0, a[1]], [b[0], 1.0, b[1]], [b[0], 4.35, b[1]], [a[0], 4.35, a[1]]); p.box('#b5a990', o[i][0] - 0.025, o[i][0] + 0.025, 1.0, 4.35, o[i][1] - 0.05, o[i][1] + 0.035, true); } }
  p.quad(C.stone, [c - half, 1.0, 0.0], [c + half, 1.0, 0.0], [c + half, 1.0, -D], [c - half, 1.0, -D]); p.quad('#dedad0', [c - half, 4.35, -D], [c + half, 4.35, -D], [c + half, 4.35, 0], [c - half, 4.35, 0]);
  const [a, b] = [c - 2.2, c + 2.2]; const k = (b - a) / 7; p.box(C.wood, a - 0.12, b + 0.12, 1.0, 4.35, -D - 0.1, -D + 0.02);
  for (let i = 0; i < 7; i++) { const x = a + (i + 0.5) * k; p.pane({ x, w: k - 0.16, lo: 1.42, hi: 3.45 }, -D + 0.05, C.wood, 3, 7, 0.028); p.box('metal#b79a58', x + 0.18, x + 0.2, 1.9, 2.5, -D + 0.1, -D + 0.14); p.box(C.wood, x - k / 2 - 0.04, x - k / 2 + 0.04, 1.0, 3.55, -D, -D + 0.12); }
  p.box(C.wood, a, b, 3.5, 3.62, -D, -D + 0.12); p.flat('warm#5a4a38', a, b, 3.62, 4.25, -D + 0.05); p.detail(0.04, () => { const t = 30; for (let i = 0; i < t; i++) { const x = a + ((i + 0.5) * (b - a)) / t; const d = i % 4 < 2 ? 0.05 : -0.05; for (const [y0, y1, s] of [[3.62, 3.93, 1], [3.93, 4.25, -1]] as const) { const [e, f] = s > 0 ? [x, x + d] : [x + d, x]; p.quad(C.wood, [e - 0.016, y0, -D + 0.08], [e + 0.016, y0, -D + 0.08], [f + 0.016, y1, -D + 0.08], [f - 0.016, y1, -D + 0.08]); } } });
  // toothed ledge, parapet
  p.wall(C.wall, 0, l, 5.15, 6.0, [], 0, 0); p.box(C.trim, 0, l, 5.42, 5.52, 0, 0.16); p.detail(0.06, () => p.dentils(C.trim, 0, l, 5.24, 5.42, 0, 0.14, 0.31, 0.2)); p.box(C.trim, 0, l, 5.98, 6.1, -0.3, 0.08, true);
  // five steps between two blocks
  for (let i = 0; i < 5; i++) p.box(C.stone, c - half - 0.35 - i * 0.02, c + half + 0.35 + i * 0.02, 0.1, 1.0 - i * 0.17, 0.0 + i * 0.0, 0.42 + i * 0.36, false); for (const s of [-1, 1]) { const x = c + s * (half + 0.85); p.box(C.stone, x - 0.45, x + 0.45, 0, 1.22, 0.1, 1.0, true); p.box('#dcd2bf', x - 0.5, x + 0.5, 1.22, 1.32, 0.05, 1.06, true); p.box(C.stone, x - 0.45, x + 0.45, 0, 0.82, 1.0, 1.95, true); p.box('#dcd2bf', x - 0.5, x + 0.5, 0.82, 0.92, 0.95, 2.0, true); }
}
/** floor between the entrance block and a wing, with its door */
export function link(p: Part, l: number, x: number): void {
  const o: Win = { x, w: 1.15, lo: 0.25, hi: 4.2 }; p.wall(C.wall, 0, l, 0, 6.0, [o], 0, 0.3); sash(p, { ...o, lo: 3.3 }, -0.24, 2); p.box('#3b3a38', x - 0.575, x + 0.575, 0.25, 3.3, -0.28, -0.2); p.box('#55524e', x - 0.02, x + 0.02, 0.25, 3.2, -0.2, -0.17); p.box('metal#c5c5c0', x + 0.08, x + 0.11, 1.1, 1.7, -0.17, -0.13);
  p.box(C.trim, 0, l, 5.42, 5.52, 0, 0.16); p.box(C.trim, 0, l, 5.98, 6.1, -0.3, 0.08, true); p.box(C.stone, 0, x - 0.6, -0.4, 1.7, 0, 0.1); p.box(C.stone, x + 0.6, l, -0.4, 1.7, 0, 0.1);
}

/** upper floor of the block behind the market wing: four windows */
export function upper(p: Part, l: number, xs: number[]): void {
  const w = xs.map((x): Win => ({ x, w: 0.98, lo: 9.65, hi: 11.2 })); p.wall(C.wall, 0, l, 8.8, 12.3, w, 0, 0.25);
  for (const o of w) { sash(p, o, -0.2, 4, 0.66); p.box(C.trim, o.x - 0.6, o.x + 0.6, 9.52, 9.64, -0.1, 0.09); }
}
/** loggia over the city wing: `n` openings between square pillars, doors behind them */
export function loggia(p: Part, l: number, n: number): void {
  const [a, b] = [0.8, l - 0.9]; const k = (b - a) / n; const w = Array.from({ length: n }, (_, i): Win => ({ x: a + (i + 0.5) * k, w: k - 0.62, lo: 9.0, hi: 11.4 }));
  p.wall(C.wall, 0, l, 8.8, 12.3, w, 0, 0.62); const z = -1.7; const back = w.map((o): Win => ({ x: o.x, w: 1.0, lo: 9.05, hi: 11.1 })); p.wall(C.wall, 0, l, 8.8, 11.7, back, z, 0.2); for (const o of back) sash(p, o, z - 0.15, 4, 0.7);
  p.quad('#cfccc4', [0, 9.0, -0.62], [l, 9.0, -0.62], [l, 9.0, z], [0, 9.0, z]); p.quad('#d9d6ce', [0, 11.4, z], [l, 11.4, z], [l, 11.4, -0.62], [0, 11.4, -0.62]);
}

/** top floor set back behind the cornice */
export const ATTIC = { foot: 12.9, belt: 14.75, ledge: 15.55, top: 16.4 } as const;
export function atticSkin(p: Part, l: number, wins: Win[]): void {
  p.wall(C.wall, 0, l, ATTIC.foot, ATTIC.top, wins, 0, 0.2); for (const o of wins) { p.pane(o, -0.16, C.sash, o.w > 0.8 ? 2 : 1, 2, 0.06); p.box(C.trim, o.x - o.w / 2 - 0.05, o.x + o.w / 2 + 0.05, o.lo - 0.07, o.lo, -0.05, 0.06); }
  p.box(C.trim, 0, l, ATTIC.belt - 0.02, ATTIC.belt + 0.03, 0, 0.02);
}
/** three-sided bay with a little roof before the top floor */
export function oriel(p: Part, x: number): void {
  stamp(p, 'oriel', x, 13.3, 0, (q) => {
    const o: Pt2[] = [[-0.98, 0], [-0.62, 0.5], [0.62, 0.5], [0.98, 0]];
    for (let i = 0; i < 3; i++) q.on(o[i], o[i + 1], (f, w) => { f.box(C.wall, 0, w, -0.45, 0.02, -0.1, 0.02); f.pane({ x: w / 2, w: w - 0.1, lo: 0.02, hi: 1.12 }, 0, C.sash, i === 1 ? 2 : 1, 3, 0.05); for (const s of [0.03, w - 0.03]) f.box(C.trim, s - 0.05, s + 0.05, 0, 1.15, -0.02, 0.06); f.box(C.trim, 0, w, 1.12, 1.3, -0.1, 0.06); });
    q.run(o, [[0.02, 1.3], [0.14, 1.34], [0.16, 1.42], [0, 1.5]], C.trim); const t: V3[] = o.map(([u, v]) => [u * 1.05, 1.48, v * 1.05]); q.quad(C.lead, t[1], t[2], [0.4, 1.68, 0], [-0.4, 1.68, 0]); q.tri(C.lead, t[0], t[1], [-0.4, 1.68, 0]); q.tri(C.lead, t[2], t[3], [0.4, 1.68, 0]);
  });
}
export const roofLine = (p: Part, path: Pt2[], closed: boolean): void => { p.run(path, [[0, ATTIC.ledge - 0.12], [0.05, ATTIC.ledge - 0.1], [0.12, ATTIC.ledge], [0.12, ATTIC.ledge + 0.08], [0, ATTIC.ledge + 0.14]], C.trim, closed); p.run(path, [[0, ATTIC.top - 0.1], [0.1, ATTIC.top - 0.08], [0.12, ATTIC.top + 0.04], [-0.1, ATTIC.top + 0.07]], C.lead as Mat, closed); };
