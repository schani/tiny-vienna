import type { Pt2 } from '../../../types';
import type { V3 } from '../../heroes/iconicKit';
import { Part } from '../../heroes/iconicKit';
import { balcony, casing, corbel, corbels, door, hood, type House, plain, sill, storeys, wedges } from './dress';
import { bow, bracket, ledge, palmette, quoins, rustic, stamp, teeth, trace } from '../palais-schwarzenbergplatz/parts';
import { COLL } from './planes';

/** Palais Colloredo-Mansfeld, Parkring 6 / Zedlitzgasse 8: front to the Ring after Commons "Parkring 6" squared up to the survey, side after "Colloredo-Mansfeld Zedlitzg 8"; the back to Cobdengasse repeats it */
const K: House = { wall: '#eed3a9', trim: '#f3ead0', line: '#c2ac7c', sash: '#5f3b30', glass: '#46545f', rough: '#d9c294', stone: '#e0cfa9' };
const T = K.trim;
const LOW = '#e6cca2';
const H = { cap: 2.52, c1: 5.92, c1t: 6.66, sill: 7.34, str: 17.12, str1: 17.5, cor: 22.72, top: 23.7 };
export const A: Pt2 = [678.55, -25.37];
export const B: Pt2 = [694.46, -48.79];
export const C: Pt2 = [659.08, -73.02];
export const D: Pt2 = [643.09, -49.57];

function front(q: Part, l: number, xs: number[], o: { low?: number[]; arches?: number[]; gate?: number } = {}): void {
  const low = o.low ?? xs;
  const cuts: Array<[number, number]> = [...(o.arches ?? []).map((x): [number, number] => [x - 1.35, x + 1.35]), ...(o.gate === undefined ? [] : [[o.gate - 2.0, o.gate + 2.0] as [number, number]])];
  storeys(q, K, l, xs, [
    { y0: 0, y1: H.cap, lo: 0.78, hi: 1.62, w: 1.24, xs: low, gaps: cuts, bars: true, wall: LOW, dress: (r, x) => stamp(r, 'cfoot', x, 0.78, 0, (s) => {
      wedges(s, LOW, 0.86, 0.5, 1.3, 0.12);
      for (const e of [-1, 1]) for (const a of [0, 0.44]) s.box(LOW, e * 0.78 - 0.16, e * 0.78 + 0.16, a, a + 0.4, 0, 0.1);
      // band of diamond points under the sill
      s.box(T, -0.95, 0.95, 1.36, 1.44, 0, 0.12); s.detail(0.1, () => { for (let i = 0; i < 8; i++) { const c = -0.77 + i * 0.22; const g: V3[] = [[c - 0.1, 1.46, 0.03], [c + 0.1, 1.46, 0.03], [c + 0.1, 1.64, 0.03], [c - 0.1, 1.64, 0.03]]; const m: V3 = [c, 1.55, 0.12]; for (let k = 0; k < 4; k++) s.tri(LOW, g[k], g[(k + 1) % 4], m, [0.8, 0.95, 1.05, 0.95][k]); } });
      ledge(s, T, -1.0, 1.0, 0, [[0, 1.64], [0.1, 1.67], [0.18, 1.74], [0.2, 1.8], [0, 1.84]]);
    }) },
    { y0: H.cap, y1: H.c1 + 0.3, lo: 2.62, hi: 4.82, w: 1.32, xs: low, gaps: cuts, wall: LOW, dress: (r, x) => stamp(r, 'cground', x, 2.62, 0, (s) => {
      casing(s, T, 1.32, 2.2, { b: 0.1, d: 0.05 });
      for (const e of [-1, 1]) for (const [a, w] of [[0, 0.3], [0.46, 0.2], [0.92, 0.3], [1.38, 0.2], [1.84, 0.3]]) s.box(LOW, Math.min(e * 0.72, e * (0.72 + w)), Math.max(e * 0.72, e * (0.72 + w)), a, a + 0.42, 0, 0.13);
      wedges(s, LOW, 2.22, 0.78, 1.7, 0.14);
    }) },
    { y0: H.c1 + 0.3, y1: 12.2, lo: 7.5, hi: 10.4, w: 1.38, dress: (r, x) => stamp(r, 'cpiano', x, 7.5, 0, (s) => {
      casing(s, T, 1.38, 2.9, { b: 0.24, d: 0.12 });
      for (const e of [-1, 1]) { s.box(T, e * 1.1 - 0.14, e * 1.1 + 0.14, 0, 3.9, 0, 0.07); bracket(s, '#d3b483', e * 1.1, 3.88, 0.82, 0.19, 0.36, 0.3); s.box(T, e * 0.98 - 0.16, e * 0.98 + 0.16, -0.5, -0.12, 0, 0.12); }
      s.box(T, -0.98, 0.98, 3.2, 3.86, 0, 0.04); s.box(K.wall, -0.8, 0.8, 3.36, 3.7, 0.04, 0.06);
      ledge(s, T, -1.25, 1.25, 0, [[0, -0.16], [0.1, -0.12], [0.2, -0.04], [0, 0.01]]);
      hood(s, T, 1.3, 3.86, 0, 0.55);
    }) },
    { y0: 12.2, y1: H.str + 0.2, lo: 12.72, hi: 15.2, w: 1.28, dress: (r, x) => stamp(r, 'csecond', x, 12.72, 0, (s) => {
      casing(s, T, 1.28, 2.48, { b: 0.24, d: 0.11 });
      sill(s, T, 1.06, 0, 0.22, 0); s.box(T, -0.72, 0.72, -0.42, -0.17, 0, 0.05);
      for (const e of [-1, 1]) bracket(s, '#d3b483', e * 0.98, 3.24, 0.62, 0.18, 0.32, 0.18);
      s.box(T, -0.88, 0.88, 2.74, 3.24, 0, 0.04);
      hood(s, T, 1.16, 3.22, 2, 0.5, 0.5);
      s.box('#d3b483', -0.7, 0.7, 3.5, 3.6, 0.02, 0.06);
    }) },
    { y0: H.str + 0.2, y1: H.cor + 0.1, lo: 17.62, hi: 19.72, w: 1.18, dress: (r, x) => stamp(r, 'ctop', x, 17.62, 0, (s) => casing(s, T, 1.18, 2.1, { b: 0.26, d: 0.12, rise: 0.2, ears: 0.06 })) },
  ]);
  const holes = (w: number, lo: number, hi: number, f = low) => f.map((x) => ({ x, w, lo, hi }));
  const free = cuts.map(([a, b]) => ({ x: (a + b) / 2, w: b - a - 0.1, lo: 0, hi: o.gate === undefined ? 4.7 : 6 }));
  const edge = [0, ...cuts.flat(), l];
  for (let i = 0; i < edge.length; i += 2) q.run([[edge[i], 0], [edge[i + 1], 0]], [[0.2, 0], [0.2, 0.55], [0.14, 0.62], [0, 0.66]], K.stone);
  rustic(q, LOW, 0, l, 0.68, H.cap - 0.02, 0, [...holes(1.9, 0.6, 2.6), ...free], { h: 0.46, len: 1.15, d: 0.09 });
  rustic(q, LOW, 0, l, H.cap + 0.04, H.c1 - 0.04, 0, [...holes(1.96, 2.5, 5.75), ...free, ...(o.arches ?? []).map((x) => ({ x, w: 1.5, lo: 4.5, hi: 5.6 }))], { h: 0.46, len: 1.15, d: 0.09 });
  quoins(q, T, 0, 1, H.sill + 0.1, H.str - 0.02, 0.02, 1.0, 0.72, 0.46); quoins(q, T, l, -1, H.sill + 0.1, H.str - 0.02, 0.02, 1.0, 0.72, 0.46);
  quoins(q, T, 0, 1, H.str1, 21.1, 0.02, 1.0, 0.72, 0.46); quoins(q, T, l, -1, H.str1, 21.1, 0.02, 1.0, 0.72, 0.46);
}
function mouldings(p: Part, path: Pt2[]): void {
  p.run(path, [[0, H.c1], [0.06, H.c1 + 0.04], [0.06, H.c1 + 0.18], [0.2, H.c1 + 0.24], [0.4, H.c1 + 0.32], [0.42, H.c1 + 0.48], [0.5, H.c1 + 0.6], [0.52, H.c1t], [0, H.c1t + 0.06]], T);
  teeth(p, T, path, H.c1 + 0.05, H.c1 + 0.17, 0.06, 0.15, 0.18);
  p.run(path, [[0, H.sill - 0.1], [0.08, H.sill - 0.07], [0.12, H.sill + 0.04], [0, H.sill + 0.08]], T);
  p.run(path, [[0, H.str], [0.06, H.str + 0.04], [0.06, H.str + 0.14], [0.18, H.str + 0.2], [0.24, H.str + 0.32], [0, H.str1]], T);
  p.run(path, [[0, 21.16], [0.06, 21.2], [0.06, 21.3], [0.12, 21.36], [0.16, 21.46], [0.04, 21.52], [0.04, H.cor], [1.02, H.cor + 0.02], [1.02, H.cor + 0.34], [1.08, H.cor + 0.38], [1.2, H.top - 0.12], [1.2, H.top], [0.1, H.top + 0.06], [-0.4, H.top + 0.1]], T);
  corbels(p, T, path, H.cor, 1.16, 0.04, 0.96, 0.78, 0.24);
}
/** windows lying in the roof: middle s along a-b, d metres up the slope */
export function lights(p: Part, a: Pt2, b: Pt2, at: Array<[number, number]>, y: number, slope: number, w = 0.9, h = 1.3): void {
  p.on(a, b, (q) => { for (const [s, d] of at) stamp(q, `light${w}${h}${slope}`, s, y + d * slope, -d, (r) => {
    const k = Math.hypot(1, slope);
    const g = (u: number, v: number, t: number): V3 => [u, (v * slope + t) / k, (-v + t * slope) / k];
    for (const [e, t, m] of [[0, 0.09, '#6d7478'], [0.08, 0.12, 'sky#71869a']] as Array<[number, number, string]>) r.quad(m, g(-w / 2 + e, -h / 2 + e, t), g(w / 2 - e, -h / 2 + e, t), g(w / 2 - e, h / 2 - e, t), g(-w / 2 + e, h / 2 - e, t));
    r.quad('#5b6165', g(-w / 2, -h / 2, -0.1), g(w / 2, -h / 2, -0.1), g(w / 2, -h / 2, 0.09), g(-w / 2, -h / 2, 0.09)); r.quad('#5b6165', g(w / 2, -h / 2, -0.1), g(w / 2, h / 2, -0.1), g(w / 2, h / 2, 0.09), g(w / 2, -h / 2, 0.09)); r.quad('#5b6165', g(-w / 2, h / 2, -0.1), g(-w / 2, -h / 2, -0.1), g(-w / 2, -h / 2, 0.09), g(-w / 2, h / 2, 0.09));
  }); });
}

export function colloredo(p: Part): void {
  const seven = (l: number): number[] => Array.from({ length: 7 }, (_, i) => l / 2 + (i - 3) * 3.68);
  p.on(A, B, (q, l) => {
    const xs = seven(l);
    const m = l / 2;
    front(q, l, xs, { low: [0, 1, 5, 6].map((i) => xs[i]), arches: [xs[2], xs[3], xs[4]] });
    for (const [i, x] of [xs[2], xs[3], xs[4]].entries()) {
      const g = new Part();
      g.wall(LOW, 0, 2.7, 0, H.c1 + 0.3, [{ x: 1.35, w: 2.1, lo: 0.2, hi: 4.55, arch: true }], 0, 0.45);
      g.pane({ x: 1.35, w: 2.1, lo: i === 1 ? 2.95 : 0.75, hi: 4.55, arch: true }, -0.4, '#33383a', 2, 1, 0.06, K.glass);
      if (i === 1) { g.pane({ x: 1.35, w: 2.1, lo: 0.2, hi: 2.85 }, -0.42, '#33383a', 2, 1, 0.09, K.glass); g.box('#33383a', 0.3, 2.4, 2.83, 2.97, -0.42, -0.28); for (const e of [-1, 1]) g.limb('metal#b9bdbd', [1.35 + e * 0.12, 1.0, -0.34], [1.35 + e * 0.12, 1.6, -0.34], 0.02, 0.02, 6); }
      else { g.box(K.stone, 0.3, 2.4, 0, 0.72, -0.42, -0.06); g.box(T, 0.28, 2.42, 0.7, 0.8, -0.42, 0.0); }
      g.flat(K.stone, 0.3, 2.4, 0, 0.2, 0.005);
      // voussoirs, long and short in turn, and a keystone
      for (let k = 0; k < 11; k++) { const [a, b] = [Math.PI * (1 - k / 11) - 0.02, Math.PI * (1 - (k + 1) / 11) + 0.02]; const R = k % 2 ? 1.62 : 1.38; const at = (t: number, r: number): Pt2 => [1.35 + Math.cos(t) * r, 3.5 + Math.sin(t) * r]; if (k !== 5) g.prism(LOW, [at(b, 1.07), at(b, R), at((a + b) / 2, R), at(a, R), at(a, 1.07), at((a + b) / 2, 1.07)], 0, 0.12); }
      bracket(g, T, 1.35, 5.72, 1.2, 0.36, 0.3);
      q.add(g, x - 1.35, 0, 0);
    }
    for (const x of [m - 1.84, m + 1.84, m - 5.0, m + 5.0]) { q.box(LOW, x - 0.48, x + 0.48, 0, 0.7, 0, 0.16); }
    balcony(q, T, m - 6.75, m + 6.75, 1.35, 6.2, 6.6, 7.52, { fill: 'oval', posts: [-6.57, -5.75, -2.25, -1.45, 1.45, 2.25, 5.75, 6.57].map((x) => m + x) });
    for (const x of [-5.85, -1.84, 1.84, 5.85]) for (const e of [-0.27, 0.27]) corbel(q, T, m + x + e, 6.2, 0.82, 0.36, 1.12, true);
  });
  p.on(B, C, (q, l) => {
    const m = l / 2;
    const xs = [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map((i) => m + i * 3.6 + Math.sign(i) * 0.75);
    front(q, l, xs, { low: xs.filter((_, i) => i !== 5), gate: m });
    const g = new Part();
    g.wall(LOW, 0, 4, 0, H.c1 + 0.3, [{ x: 2, w: 2.5, lo: 0.2, hi: 4.95, arch: true }], 0, 0.7);
    door(g, '#3f2a22', 2, 2.5, 0.2, 4.95, -0.65, { arch: true, rows: 4 });
    g.flat(K.stone, 0.75, 3.25, 0, 0.2, 0.01);
    for (const [k, e] of [[0, 0.05], [0.26, 0.12]]) trace(g, T, [[0.75 - k, 0.2], [0.75 - k, 3.7], ...bow(2.5 + 2 * k, 3.7, 1.249 + k, 14).map(([x, h]): Pt2 => [x + 2, h]), [3.25 + k, 3.7], [3.25 + k, 0.2]], [[0, k ? 0 : -0.55], [0, e], [0.12, e + 0.03], [0.15, e + 0.09], [0.24, e + 0.09], [0.26, 0]]);
    bracket(g, T, 2, 5.86, 0.86, 0.42, 0.42); palmette(g, T, 2, 5.05, 0.3, 0.3, 0.26, 0.06, 5);
    q.add(g, m - 2, 0, 0);
    balcony(q, T, m - 6.3, m + 6.3, 1.35, 6.2, 6.6, 7.52, { fill: 'oval', posts: [-6.12, -5.35, -2.6, -1.9, 1.9, 2.6, 5.35, 6.12].map((x) => m + x) });
    for (const x of [-5.72, -2.25, 2.25, 5.72]) for (const e of [-0.3, 0.3]) corbel(q, T, m + x + e, 6.2, 0.95, 0.4, 1.12, true);
  });
  p.on(C, D, (q, l) => front(q, l, seven(l)));
  mouldings(p, [A, B, C, D]);
  // yard side, open towards the archduke's palace
  const rows: Array<[number, number]> = [[2.6, 4.8], [7.5, 10.0], [12.7, 14.9], [17.6, 19.3]];
  const inner: Pt2[] = [D, [655.55, -40.86], [660.56, -48.3], [671.15, -41.14], [666.14, -33.68], A];
  for (let i = 0; i + 1 < inner.length; i++) plain(p, K, inner[i], inner[i + 1], 0, 21.9, rows);
  p.faces(COLL.map((f) => f.map(([x, z, y]): V3 => [x, z, y + 0.12])), () => 'scale#666c72', 21.6, '#8f959a');
  lights(p, A, B, [6, 7.6, 15.2, 16.6, 18, 19.4].map((s) => [s, 2.9]), 23.8, 0.6);
  lights(p, B, C, [10, 11.2, 12.4, 13.6, 18.4, 19.6, 20.8, 22, 23.2, 29.4].map((s) => [s, 2.9]), 23.8, 0.6);
  lights(p, C, D, [6.2, 10.2, 14.2, 18.2, 22.2].map((s) => [s, 2.9]), 23.8, 0.6);
  // terrace on the ridge towards Zedlitzgasse, stacks
  p.volume([[660.0, -59.2], [663.1, -60.3], [679.0, -49.6], [676.8, -44.6], [673.6, -45.4], [661.4, -53.8]], 26.6, 27.2, '#cbc3b0', '#7d8488');
  for (const [x, z] of [[654.2, -58.4], [684.4, -40.2], [676.4, -36.2]]) { p.box('#cfc3a4', x - 0.4, x + 0.4, 25.5, 28.3, z - 0.4, z + 0.4, true); p.box('#a59a80', x - 0.47, x + 0.47, 28.3, 28.42, z - 0.47, z + 0.47, true); }
}
