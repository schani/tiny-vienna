import type { Pt2 } from '../../../types';
import { Part, type Mat, type Win } from '../../heroes/iconicKit';
import { scroll } from '../../heroes/palaceKit';
import { rosette } from '../../heroes/ringOrnament';
import { rustic } from '../palais-lieben-auspitz/members';
import { type Front, GREY, HOOD, PALE, SASH, STONE, TRIM, WALL } from './plan';

/**
 * Fronts of the post houses: grooved ground floor with segmental windows, a first floor framed by pilasters under straight hoods with meanders below,
 * a second one with hoods alone, a third with plain frames, small attic windows between pairs of consoles.
 */
const DARK: Mat = '#77756a';

const box = (p: Part, m: Mat, x: number, w: number, y0: number, y1: number, z1: number, z0 = 0) => p.box(m, x - w / 2, x + w / 2, y0, y1, z0, z1);

/** window with a wooden cross, fine bars in the wings, a sill of tin */
function casement(p: Part, w: Win, z = -0.17) {
  p.pane(w, z, SASH, 2, 0, 0.075);
  const [h, x0, x1] = [w.hi - w.lo, w.x - w.w / 2, w.x + w.w / 2];
  p.box(SASH, x0, x1, w.lo + h * 0.62, w.lo + h * 0.62 + 0.09, z, z + 0.06, true);
  for (const t of [0.21, 0.42, 0.81]) p.box(SASH, x0, x1, w.lo + h * t - 0.014, w.lo + h * t + 0.014, z, z + 0.028);
  p.box('#9d9c93', x0 - 0.02, x1 + 0.02, w.lo - 0.03, w.lo + 0.02, z, 0.06, true);
}
/** straight hood on a cyma */
function hood(p: Part, x: number, w: number, y: number, d: number) {
  box(p, TRIM, x, w - 0.24, y - 0.16, y - 0.06, d * 0.45);
  box(p, TRIM, x, w - 0.1, y - 0.06, y + 0.03, d * 0.8);
  p.box(HOOD, x - w / 2, x + w / 2, y + 0.03, y + 0.12, 0, d, true);
  p.quad(HOOD, [x - w / 2, y + 0.12, d], [x + w / 2, y + 0.12, d], [x + w / 2 - 0.1, y + 0.19, 0], [x - w / 2 + 0.1, y + 0.19, 0]);
}
/** frame of the first floor: pilasters, consoles, hood, and the meander with a flower below the sill */
function first(w: Win, plain: boolean): Part {
  const p = new Part();
  const [x, a] = [w.x, w.w / 2];
  p.surround(TRIM, w, 0, 0.1, 0.06, 0.02);
  for (const s of [-1, 1]) {
    const u = x + s * (a + 0.27);
    box(p, PALE, u, 0.24, w.lo, w.hi + 0.22, 0.07);
    box(p, TRIM, u, 0.12, w.lo + 0.18, w.hi - 0.1, 0.095, 0.07);
    box(p, TRIM, u, 0.28, w.lo, w.lo + 0.1, 0.1);
    if (plain) box(p, TRIM, u, 0.22, w.hi - 0.02, w.hi + 0.36, 0.2);
    else scroll(p, HOOD, u, w.hi - 0.06, w.hi + 0.38, 0.05, 0.2, 0.22);
  }
  box(p, TRIM, x, w.w + 0.3, w.hi + 0.12, w.hi + 0.38, 0.06);
  if (!plain) box(p, HOOD, x, 0.2, w.hi + 0.08, w.hi + 0.38, 0.13);
  hood(p, x, w.w + 1.0, w.hi + 0.52, 0.34);
  p.box(HOOD, x - a - 0.42, x + a + 0.42, w.lo - 0.13, w.lo, 0, 0.17, true);
  const [y0, y1] = [w.lo - 0.6, w.lo - 0.18];
  box(p, WALL, x, w.w + 0.7, y0 - 0.02, y1 + 0.05, 0.03);
  if (plain) { box(p, TRIM, x, w.w + 0.2, y0 + 0.08, y1 - 0.06, 0.05); return p; }
  rosette(p, HOOD, x, (y0 + y1) / 2, 0.03, 0.17, 0.05);
  p.arc(HOOD, x, (y0 + y1) / 2, 0.19, 0.225, 0.03, 0.055, 0, Math.PI * 2, 16);
  // key pattern at both sides of the flower
  for (const s of [-1, 1]) {
    const bar = (u0: number, u1: number, v0: number, v1: number) => p.box(HOOD, Math.min(x + s * u0, x + s * u1), Math.max(x + s * u0, x + s * u1), y0 + v0, y0 + v1, 0.03, 0.055);
    bar(0.27, 0.74, 0.0, 0.05); bar(0.27, 0.74, 0.37, 0.42); bar(0.27, 0.32, 0, 0.42); bar(0.69, 0.74, 0.0, 0.16); bar(0.69, 0.74, 0.26, 0.42); bar(0.42, 0.69, 0.11, 0.16); bar(0.42, 0.69, 0.26, 0.31); bar(0.42, 0.47, 0.11, 0.31);
  }
  return p;
}
function second(w: Win): Part {
  const p = new Part();
  p.surround(TRIM, w, 0, 0.16, 0.07, 0.02);
  box(p, PALE, w.x, w.w + 0.44, w.hi + 0.14, w.hi + 0.32, 0.05);
  hood(p, w.x, w.w + 0.95, w.hi + 0.46, 0.3);
  p.box(TRIM, w.x - w.w / 2 - 0.3, w.x + w.w / 2 + 0.3, w.lo - 0.12, w.lo, 0, 0.14, true);
  box(p, WALL, w.x, w.w + 0.36, w.lo - 0.52, w.lo - 0.12, 0.035);
  // sunk field with notched corners
  p.box(TRIM, w.x - 0.52, w.x + 0.52, w.lo - 0.43, w.lo - 0.4, 0.035, 0.05); p.box(TRIM, w.x - 0.52, w.x + 0.52, w.lo - 0.24, w.lo - 0.21, 0.035, 0.05);
  for (const s of [-1, 1]) p.box(TRIM, w.x + s * 0.56 - 0.015, w.x + s * 0.56 + 0.015, w.lo - 0.38, w.lo - 0.26, 0.035, 0.05);
  return p;
}
function third(w: Win): Part {
  const p = new Part();
  p.surround(TRIM, w, 0, 0.14, 0.06, 0.1);
  for (const s of [-1, 1]) { const x = w.x + s * (w.w / 2 + 0.17); box(p, PALE, x, 0.06, w.lo - 0.1, w.hi + 0.18, 0.04); box(p, TRIM, x + s * 0.03, 0.14, w.hi + 0.02, w.hi + 0.2, 0.06); }
  box(p, TRIM, w.x, w.w + 0.5, w.hi + 0.14, w.hi + 0.19, 0.08);
  p.prism(HOOD, [[w.x - 0.09, w.hi - 0.02], [w.x + 0.09, w.hi - 0.02], [w.x + 0.13, w.hi + 0.24], [w.x - 0.13, w.hi + 0.24]], 0, 0.1);
  return p;
}
/** segmental window of the ground floor with its fan of stones and an iron grille */
function ground(p: Part, w: Win, grille: boolean) {
  const [x, a] = [w.x, w.w / 2];
  const rise = 0.17;
  casement(p, w);
  // the head: corners below a flat arch
  const at = (t: number): Pt2 => [x + a * t, w.hi - rise * t * t];
  for (let i = 0; i < 8; i++) {
    const [u, v] = [at(-1 + i / 4), at(-1 + (i + 1) / 4)];
    p.quad(TRIM, [...u, 0.0], [...v, 0.0], [v[0], w.hi + 0.01, 0], [u[0], w.hi + 0.01, 0]);
    p.quad(TRIM, [...v, 0.0], [...u, 0.0], [...u, -0.17], [...v, -0.17], 0.8);
    const lift = (q: Pt2, d: number): Pt2 => [x + (q[0] - x) * (1 + d / a), q[1] + d];
    p.quad(TRIM, [...u, 0.06], [...v, 0.06], [...lift(v, 0.13), 0.06], [...lift(u, 0.13), 0.06]);
    p.quad(TRIM, [...lift(u, 0.13), 0.06], [...lift(v, 0.13), 0.06], [...lift(v, 0.13), 0], [...lift(u, 0.13), 0]);
  }
  for (const s of [-1, 1]) box(p, TRIM, x + s * (a + 0.065), 0.13, w.lo - 0.08, w.hi - rise + 0.04, 0.06);
  p.box(TRIM, x - a - 0.2, x + a + 0.2, w.lo - 0.15, w.lo - 0.02, 0, 0.12, true);
  // five wedges standing on the arch, the middle one taller
  for (let i = -2; i <= 2; i++) {
    const foot = (t: number): Pt2 => { const [u, v] = at(t); return [x + (u - x) * 1.12, v + 0.13]; };
    const head = (t: number, h: number): Pt2 => { const [u, v] = foot(t); return [u + t * 0.2, v + h]; };
    const h = i ? 0.44 - Math.abs(i) * 0.03 : 0.56;
    const [t0, t1] = [i * 0.4 - 0.16, i * 0.4 + 0.16];
    p.prism(PALE, [foot(t0), foot(t1), head(t1 + 0.04, h), head(t0 - 0.04, h)], 0, i ? 0.085 : 0.12);
  }
  if (!grille) return;
  p.detail(0.03, () => {
    for (let i = 1; i < 8; i++) p.box('#5b5d58', x - a + (i * w.w) / 8 - 0.008, x - a + (i * w.w) / 8 + 0.008, w.lo, w.hi - 0.06, -0.07, -0.054);
    for (let y = w.lo + 0.3; y < w.hi - 0.2; y += 0.55) p.box('#5b5d58', x - a, x + a, y, y + 0.02, -0.075, -0.05);
  });
}
/** gateway: fluted jambs, two consoles and a mask-like keystone under the cornice, panelled leaves with a round boss each */
function gateway(p: Part, x: number, w: Win, top: number) {
  const a = w.w / 2;
  const s0 = w.hi - 0.95;
  const at = (t: number, d: number): Pt2 => [x + Math.cos(t) * (a + d), s0 + Math.sin(t) * (0.95 + d)];
  for (let i = 0; i < 18; i++) {
    const [t, u] = [(i / 18) * Math.PI, ((i + 1) / 18) * Math.PI];
    p.quad(TRIM, [...at(t, 0), 0.05], [...at(t, 0.28), 0.05], [...at(u, 0.28), 0.05], [...at(u, 0), 0.05]);
    p.quad(HOOD, [...at(t, 0.28), 0.12], [...at(t, 0.36), 0.12], [...at(u, 0.36), 0.12], [...at(u, 0.28), 0.12]);
    p.quad(HOOD, [...at(t, 0.36), 0.12], [...at(t, 0.36), 0], [...at(u, 0.36), 0], [...at(u, 0.36), 0.12]);
    p.quad(HOOD, [...at(u, 0.28), 0.12], [...at(u, 0.28), 0.05], [...at(t, 0.28), 0.05], [...at(t, 0.28), 0.12]);
    p.quad(STONE, [...at(u, 0), 0.05], [...at(u, 0), -0.7], [...at(t, 0), -0.7], [...at(t, 0), 0.05], 0.82);
    // wall between the arch and the straight head of the opening
    const [c, d] = [at(t, 0), at(u, 0)];
    p.quad(WALL, [d[0], d[1], 0], [c[0], c[1], 0], [c[0], w.hi + 0.01, 0], [d[0], w.hi + 0.01, 0]);
  }
  for (const s of [-1, 1]) {
    box(p, TRIM, x + s * (a + 0.14), 0.28, 0.2, s0, 0.05);
    box(p, STONE, x + s * (a + 0.32), 0.62, 0.0, 1.2, 0.2);
    const u = x + s * (a + 0.56);
    box(p, TRIM, u, 0.44, 1.2, top - 0.95, 0.14);
    for (const e of [-0.12, 0, 0.12]) p.lathe(PALE, [[0.045, 1.35], [0.045, top - 1.1]], u + e, 0.14, 8, -Math.PI / 2, Math.PI / 2);
    scroll(p, HOOD, u, top - 0.95, top - 0.1, 0.12, 0.34, 0.34);
  }
  scroll(p, HOOD, x, w.hi - 0.05, top - 0.08, 0.05, 0.34, 0.4);
  p.box(HOOD, x - a - 0.95, x + a + 0.95, top - 0.08, top + 0.1, 0, 0.55, true);
  // leaves above a worn threshold
  const z = -0.62;
  p.box('#a59d8d', x - a - 0.02, x + a + 0.02, -0.8, 0.12, -0.75, 0.14, true);
  p.box(GREY, x - a, x + a, s0 - 0.12, s0 + 0.04, z, z + 0.12, true);
  p.pane({ x, w: w.w, lo: s0 + 0.04, hi: w.hi }, z, GREY, 2, 0, 0.08);
  for (let k = 1; k < 6; k++) p.limb(GREY, [x, s0 + 0.04, z + 0.04], [x + Math.cos((k / 6) * Math.PI) * a, s0 + 0.04 + Math.sin((k / 6) * Math.PI) * 0.92, z + 0.04], 0.03, 0.03, 5);
  p.box(GREY, x - a, x + a, 0.1, s0 - 0.1, z - 0.06, z);
  for (const s of [-1, 1]) {
    const c = x + (s * a) / 2;
    const b = a * 0.72;
    const field = (y0: number, y1: number) => { p.box('#7c8078', c - b / 2, c + b / 2, y0, y1, z, z + 0.035); p.box(GREY, c - b / 2 + 0.07, c + b / 2 - 0.07, y0 + 0.07, y1 - 0.07, z + 0.035, z + 0.06); };
    field(0.35, 1.15); field(1.3, 2.35); field(2.5, s0 - 0.3);
    p.arc('#7c8078', c, 1.82, 0.2, 0.34, z + 0.05, z + 0.11, 0, Math.PI * 2, 20);
    rosette(p, GREY, c, 1.82, z + 0.05, 0.19, 0.06);
  }
  p.box('#7c8078', x - 0.05, x + 0.05, 0.12, s0 - 0.12, z, z + 0.08);
  p.ball('#b08d4a', [x - 0.14, 1.28, z + 0.1], 0.04, 7);
}
/** shop window between pilasters, as along the Dominikanerbastei */
function shop(p: Part, w: Win, i: number) {
  const m: Mat = ['#4d5450', '#5a4a3c', '#474b55'][i % 3];
  p.box(m, w.x - w.w / 2, w.x + w.w / 2, w.lo, w.lo + 0.45, -0.3, -0.18);
  p.pane({ ...w, lo: w.lo + 0.45, hi: w.hi - 0.55 }, -0.24, m, 2, 0, 0.07);
  p.box(m, w.x - w.w / 2, w.x + w.w / 2, w.hi - 0.55, w.hi, -0.3, -0.12);
  box(p, TRIM, w.x, w.w + 0.3, w.hi, w.hi + 0.12, 0.1);
}

export function front(p: Part, l: number, f: Front) {
  const plain = !!f.plain;
  const k = f.h / 22.5;
  const Y = (y: number) => y * k;
  const [e0, e1] = f.ends ?? [0, 0];
  const bay = f.n ? (l - e0 - e1) / f.n : l;
  const xs = Array.from({ length: f.n }, (_, i) => e0 + (i + 0.5) * bay);
  const gate = (i: number) => f.gates?.includes(i);
  const wide = Math.min(1.32, bay * 0.42);
  const row = (lo: number, hi: number, w = wide): Win[] => xs.map((x) => ({ x, w, lo: Y(lo), hi: Y(hi) }));
  const low = xs.map((x, i): Win => (gate(i) ? { x, w: Math.min(2.7, bay - 1.1), lo: 0, hi: Y(4.75) } : f.shops ? { x, w: Math.min(2.5, bay - 0.9), lo: 0.2, hi: Y(4.3) } : { x, w: wide + 0.06, lo: Y(1.95), hi: Y(4.35) }));
  const [one, two, three, attic] = [row(6.85, 9.5), row(11.5, 14.05), row(15.95, 18.2), row(20.15, 20.95, wide * 0.92)];
  p.wall(WALL, 0, l, -0.8, Y(5.5), low, 0, 0.7);
  p.wall(WALL, 0, l, Y(5.5), Y(10.9), one, 0, 0.3);
  p.wall(WALL, 0, l, Y(10.9), Y(15.2), two, 0, 0.3);
  p.wall(WALL, 0, l, Y(15.2), Y(19.3), three, 0, 0.3);
  p.wall(WALL, 0, l, Y(19.3), Y(21.9), attic, 0, 0.3);
  // plinth of slabs with cellar gratings, grooved ground floor
  const holes = low.map((w) => ({ ...w, w: w.w + (f.shops ? 0.3 : 0.28), lo: w.lo - 0.15, hi: w.hi + 0.1 }));
  let x0 = 0;
  for (const w of [...low.filter((_, i) => gate(i) || f.shops), { x: l + 1, w: 2, lo: 0, hi: 0 }]) {
    const x1 = Math.min(l, w.x - w.w / 2 - (f.shops ? 0 : 0.02));
    if (x1 > x0 + 0.05) {
      const tone = ['#bfb7a6', '#b7ae9c', '#c9c2b3', '#bdb09c', '#c4bcab', '#d0c9ba'];
      for (const [r, y0, y1] of [[0, -0.8, Y(0.5)], [1, Y(0.5), Y(1.12)]]) for (let x = x0, i = r; x < x1 - 0.01; i++) {
        const k = Math.abs(Math.sin((x0 + i * 3.7 + r * 1.9 + l) * 12.9898) * 43758.5453) % 1;
        const e = x1 - x < 1.0 ? x1 : Math.min(x1, x + 0.6 + k * 0.9);
        p.box(tone[Math.floor(k * 5.99)], x + 0.004, e - 0.004, y0, y1 - 0.006, 0, 0.082 + (k > 0.6 ? 0.012 : 0));
        x = e;
      }
      p.box(TRIM, x0, x1, Y(1.12), Y(1.2), 0, 0.12);
    }
    x0 = w.x + w.w / 2 + (f.shops ? 0 : 0.02);
  }
  if (!f.shops) for (const [i, w] of low.entries()) if (!gate(i) && !plain) {
    p.box('#8c887c', w.x - 0.36, w.x + 0.36, 0.4, 0.88, 0.09, 0.11);
    for (let j = 0; j < 8; j++) p.box('#3d3b36', w.x - 0.28 + j * 0.075, w.x - 0.245 + j * 0.075, 0.47, 0.81, 0.11, 0.114);
  }
  rustic(p, WALL, e0 && !f.proud ? 0 : 0, l, Y(1.24), Y(5.45), 0.045, 0.42, 1.25, holes, 0, 0.03);
  low.forEach((w, i) => (gate(i) ? gateway(p, w.x, w, Y(5.5)) : f.shops ? shop(p, w, i) : ground(p, w, !plain)));
  // string courses
  const band = (y: number, h: number, d: number, m: Mat = TRIM) => { p.box(m, 0, l, Y(y), Y(y) + h * 0.55, 0, d * 0.6); p.box(m, 0, l, Y(y) + h * 0.55, Y(y) + h, 0, d); };
  band(5.5, 0.4, 0.26, HOOD);
  band(10.75, 0.22, 0.16);
  band(19.25, 0.12, 0.08); band(19.5, 0.1, 0.06);
  // corners
  for (const [w, s] of [[e0, 0], [e1, 1]]) if (w) {
    const [a, b] = s ? [l - w, l] : [0, w];
    if (f.proud) {
      p.box(PALE, a, b, Y(5.9), Y(19.2), 0, 0.14, true);
      rustic(p, PALE, a, b, Y(5.95), Y(10.7), 0.19, 0.42, 1.2, [], 0, 0.03);
      p.box(TRIM, a + 0.16, b - 0.16, Y(11.4), Y(18.0), 0.14, 0.17);
      p.box(PALE, a + 0.24, b - 0.24, Y(11.5), Y(17.9), 0.17, 0.18);
      p.box(TRIM, a - 0.04, b + 0.04, Y(10.72), Y(11.0), 0, 0.26, true);
      // capital: leaves under a small block with two rolls
      const c = (a + b) / 2;
      p.box(TRIM, a - 0.05, b + 0.05, Y(18.1), Y(18.25), 0, 0.2, true);
      for (let i = -2; i <= 2; i++) { p.ball(TRIM, [c + (i * w) / 5.4, Y(18.55), 0.2], [w / 9, 0.3, 0.09], 8); if (i < 2) p.ball(TRIM, [c + ((i + 0.5) * w) / 5.4, Y(18.85), 0.2], [w / 10, 0.22, 0.08], 8); }
      for (const e of [-1, 1]) p.limb(TRIM, [c + e * w * 0.42, Y(19.05), 0.12], [c + e * w * 0.42, Y(19.05), 0.34], 0.13, 0.13, 12);
      p.box(TRIM, a - 0.1, b + 0.1, Y(19.2), Y(19.36), 0, 0.32, true);
    } else rustic(p, PALE, a, b, Y(5.95), Y(19.15), 0.07, 0.44, 1.2, [], 0, 0.03);
  }
  // window frames
  if (!f.n) { cornice(p, l, f, xs, bay, Y); return; }
  const [A, B, C] = [first({ ...one[0], x: 0 }, plain), second({ ...two[0], x: 0 }), third({ ...three[0], x: 0 })];
  xs.forEach((x) => { p.add(A, x, 0, 0); p.add(B, x, 0, 0); p.add(C, x, 0, 0); });
  for (const r of [one, two, three]) for (const w of r) casement(p, w);
  for (const w of attic) { p.pane(w, -0.17, SASH, 2, 0, 0.06); p.surround(TRIM, w, 0, 0.12, 0.05, 0.08); p.prism(TRIM, [[w.x - 0.3, w.hi + 0.1], [w.x + 0.3, w.hi + 0.1], [w.x + 0.3, w.hi + 0.22], [w.x - 0.3, w.hi + 0.22]], 0, 0.1); }
  cornice(p, l, f, xs, bay, Y);
}
/** consoles in pairs with a sunk field between them, teeth, and the projecting cornice */
function cornice(p: Part, l: number, f: Front, xs: number[], bay: number, Y: (y: number) => number) {
  const [y0, y1] = [Y(19.75), Y(21.9)];
  const c = new Part();
  if (f.plain) c.prism(TRIM, [[-0.13, y0 + 0.75], [0.13, y0 + 0.75], [0.15, y1], [-0.15, y1]], 0, 0.42);
  else scroll(c, HOOD, 0, y0 + 0.35, y1 + 0.02, 0, 0.6, 0.27);
  const mids = xs.length ? [...xs.map((x) => x - bay / 2), xs[xs.length - 1] + bay / 2] : [];
  mids.forEach((x) => {
    for (const s of [-1, 1]) { const u = x + s * 0.55; if (u > 0.15 && u < l - 0.15) p.add(c, u, 0, 0); }
    const [a, b] = [Math.max(0.1, x - 0.34), Math.min(l - 0.1, x + 0.34)];
    if (b - a < 0.4) return;
    p.box(TRIM, a, b, y0 + 0.3, y1 - 0.5, 0, 0.05);
    p.box(PALE, a + 0.08, b - 0.08, y0 + 0.38, y1 - 0.58, 0.05, 0.07);
  });
  p.box(TRIM, 0, l, y1 - 0.42, y1 - 0.34, 0, 0.12);
  p.dentils(PALE, 0, l, y1 - 0.34, y1 - 0.14, 0, 0.2, 0.2);
  p.box(TRIM, 0, l, y1 - 0.14, y1 + 0.02, 0, 0.3);
  for (const [d, u, v, m] of [[0.68, 0.02, 0.2, PALE], [0.76, 0.2, 0.28, TRIM], [0.86, 0.28, 0.42, TRIM], [0.92, 0.42, 0.5, '#8d9691']] as Array<[number, number, number, Mat]>) p.box(m, -0.05, l + 0.05, y1 + u, Math.max(y1 + v, v === 0.5 ? f.h : 0), -0.3, d, true);
  p.box(DARK, 0, l, f.h - 0.02, f.h + 0.02, -0.5, 0.86);
}
