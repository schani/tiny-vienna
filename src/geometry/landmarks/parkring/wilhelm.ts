import type { Pt2 } from '../../../types';
import { Part, type V3, type Win } from '../../heroes/iconicKit';
import { corbels, casing, door, hood, type House, ionicHead, ionicPilaster, parapet, plain, scrollRail, storeys } from './dress';
import { ashlar, boss, bow, bracket, curl, leaf, ledge, rinceau, rustic, stamp, teeth, trace, turned, wrap } from '../palais-schwarzenbergplatz/parts';
import { face } from '../universitaet/light';
import { COPPER, CROWN, EDGE, GRAVEL, HALL, SHAFT } from './planes';

/**
 * Palace of Archduke Wilhelm (Deutschmeisterpalais), Parkring 8, Theophil Hansen 1864–1868. Front after the photograph of the 1890s in the
 * Library of Congress (LCCN 91732212), squared up to the survey, and "Parkring 8 Ansicht 1/3" of today; the back to Cobdengasse is not on any
 * free photograph and only follows the survey's heights. The figures and trophies stand in sculptures.json.
 */
const K: House = { wall: '#f6ecd8', trim: '#f9f1e0', line: '#cfc4ae', sash: '#7a5638', glass: '#46545f', rough: '#e3d8c3', stone: '#e2d8c6' };
const T = K.trim;
const LOW = '#efe4cf';
const PALE = '#e8e8d6';
const COP = 'seam#86b39c';
const H = { cap: 1.4, mid: 4.72, mid1: 5.08, c1: 8.02, c1t: 9.0, foot: 10.02, beam: 15.96, fr: 16.5, fr1: 17.62, cor: 18.18, top: 18.7, rail: 19.95 };
const A: Pt2 = [651.01, 15.01];
const B: Pt2 = [678.49, -25.25];
const L = Math.hypot(B[0] - A[0], B[1] - A[1]);
const [C0, C1, Z] = [13.5, 35.18, 1.2];
const M = (C0 + C1) / 2;
const BAY = 4.1;
const MID = [-2, -1, 0, 1, 2].map((i) => M + i * BAY);
const COLS = [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((i) => M + i * BAY);
const LEFT = [3.45, 7.35, 11.25];
const RIGHT = LEFT.map((x) => L - x).reverse();
/** street line: wings, projecting middle */
const LINE: Pt2[] = [[0, 0], [C0, 0], [C0, Z], [C1, Z], [C1, 0], [L, 0]];

/** foot of the wall with low cellar openings under the windows */
function plinth(r: Part, a: number, b: number, at: number[]): void {
  const e = [a, ...at.flatMap((x) => [x - 0.5, x + 0.5]), b];
  for (let i = 0; i < e.length; i += 2) r.run([[e[i], 0], [e[i + 1], 0]], [[0.16, 0], [0.16, 0.44], [0.1, 0.52], [0, 0.54]], K.stone);
  for (const x of at) {
    r.box(K.stone, x - 0.5, x + 0.5, 0.42, 0.54, 0, 0.16); r.box(K.stone, x - 0.5, x + 0.5, 0, 0.1, 0, 0.16);
    r.flat('#23211e', x - 0.5, x + 0.5, 0.1, 0.42, 0.012);
    for (const s of [-1, 1]) { const u = x + s * 0.5; const v: V3[] = [[u, 0.1, 0], [u, 0.1, 0.16], [u, 0.42, 0.16], [u, 0.42, 0]]; if (s < 0) v.reverse(); r.quad(K.stone, v[3], v[2], v[1], v[0], 0.7); }
    for (let i = 0; i < 6; i++) r.box('#33383a', x - 0.4 + i * 0.16 - 0.012, x - 0.4 + i * 0.16 + 0.012, 0.1, 0.42, 0.07, 0.095);
  }
}
/** crowned oval shield before a fan of lances, flags, drums and leaves, as in the frieze and between its windows */
function arms(p: Part, x: number, y: number, z: number, w: number, h: number): void {
  stamp(p, `warms${w.toFixed(1)}`, x, y, z, (q) => {
    const two = w > 2.6;
    const k = Math.min(1.25, w / 2 / 1.05);
    for (const c of two ? [-0.46, 0.46] : [0]) {
      boss(q, T, c, -0.08, 0.05, 0.27, 0.34, 0.13, 12);
      trace(q, T, Array.from({ length: 14 }, (_, i): Pt2 => { const a = (i / 14) * Math.PI * 2; return [c + Math.cos(a) * 0.3, -0.08 - Math.sin(a) * 0.37]; }), [[-0.02, 0.06], [0.01, 0.13], [0.06, 0.07], [0.07, 0]], 0, true);
      q.box(T, c - 0.17, c + 0.17, 0.3, 0.355, 0, 0.13); for (const i of [-1, 0, 1]) boss(q, T, c + i * 0.12, 0.4, 0.02, 0.065, 0.075, 0.1, 6);
    }
    const o = two ? 0.62 : 0.16;
    for (const s of [-1, 1] as const) {
      const at = (r: number, a: number): Pt2 => [s * Math.min(w / 2 - 0.05, o + Math.cos(a) * r * k), Math.max(-h / 2 + 0.05, Math.min(h / 2 - 0.05, Math.sin(a) * r * 0.62))];
      q.detail(0.05, () => { for (const a of [1.25, 0.95, 0.62, 0.3, 0.02, -0.3, -0.65]) { const [u, v] = at(0.92, a); q.limb(T, [s * o, -0.08, 0.05], [u, v, 0.05], 0.018, 0.014, 4); } });
      for (const [a, l] of [[1.05, 0.84], [0.46, 0.86], [-0.1, 0.84], [-0.55, 0.86]]) leaf(q, T, at(0.34, a), at(l, a), 0.24, 0.02, 0.08);
      const [d, e] = [at(0.55, 0.14), at(0.52, -0.7)];
      boss(q, T, d[0], d[1], 0.02, 0.13, 0.13, 0.1, 9); boss(q, T, e[0], e[1] + 0.04, 0.02, 0.18, 0.13, 0.1, 9);
      if (w > 1.7) { const f = at(0.8, 0.62); boss(q, T, f[0], f[1], 0.02, 0.09, 0.12, 0.08, 7); }
    }
  });
}
/** set-back storey over the wings: green copper between white piers, two narrow windows in each field */
function attic(q: Part, x0: number, x1: number): void {
  const G = '#b2cdb9';
  q.on([x0, -2.1], [x1, -2.1], (r, l) => {
    const n = 4;
    const s = l / n;
    const wins: Win[] = [];
    for (let i = 0; i < n; i++) for (const e of [-0.5, 0.5]) wins.push({ x: (i + 0.5) * s + e, w: 0.62, lo: 19.5, hi: 21.2 });
    r.wall(G, 0, l, H.top - 0.2, 22.2, wins, 0, 0.16);
    for (const w of wins) { r.pane(w, -0.15, '#a9c4b0', 1, 2, 0.05, '#46545f'); stamp(r, 'wgreen', w.x, 19.5, 0, (t) => casing(t, G, 0.62, 1.7, { b: 0.07, d: 0.05 })); }
    for (let i = 0; i <= n; i++) { const c = Math.min(l - 0.32, Math.max(0.32, i * s)); r.box(T, c - 0.32, c + 0.32, H.top - 0.1, 21.7, 0, 0.2); r.box(T, c - 0.38, c + 0.38, 21.5, 21.7, 0, 0.26); r.box(T, c - 0.38, c + 0.38, H.top, 19.1, 0, 0.26); }
    r.run([[0, 0], [l, 0]], [[0.2, 21.7], [0.24, 21.74], [0.24, 21.9], [0.44, 22.0], [0.48, 22.2], [-0.4, 22.28]], T);
  });
}
/** two rusticated storeys with small windows */
function lower(q: Part, x0: number, x1: number, xs: number[], doors: number[] = []): void {
  q.on([x0, 0], [x1, 0], (r, l) => {
    const at = xs.map((x) => x - x0);
    const gates = doors.map((x) => x - x0);
    const gaps = gates.map((x): [number, number] => [x - 1.5, x + 1.5]);
    const small = (lo: number, h: number, bars: boolean) => ({ lo, hi: lo + h, w: 1.06, bars, dress: (s: Part, x: number) => stamp(s, `wsmall${h}`, x, lo, 0, (t) => { casing(t, T, 1.06, h, { b: 0.2, d: 0.08 }); if (!bars) scrollRail(t, -0.52, 0.52, 0, 0.5, 0.06); }) });
    storeys(r, K, l, at, [
      { y0: 0, y1: H.mid + 0.1, gaps, wall: LOW, ...small(1.72, 1.9, true) },
      { y0: H.mid + 0.1, y1: H.c1 + 0.3, gaps, wall: LOW, ...small(5.2, 2.0, false) },
    ]);
    const cut = [0, ...gaps.flat(), l];
    for (let i = 0; i < cut.length; i += 2) {
      const [a, b] = [cut[i], cut[i + 1]];
      plinth(r, a, b, at.filter((x) => x > a && x < b));
      r.run([[a, 0], [b, 0]], [[0, H.cap - 0.18], [0.07, H.cap - 0.15], [0.11, H.cap - 0.04], [0, H.cap]], T);
      r.run([[a, 0], [b, 0]], [[0, H.mid], [0.07, H.mid + 0.05], [0.07, H.mid + 0.2], [0.15, H.mid + 0.26], [0.15, H.mid1 - 0.04], [0, H.mid1]], T);
    }
    const holes = (lo: number, hi: number, w: number, f = at): Win[] => f.map((x) => ({ x, w, lo, hi }));
    rustic(r, LOW, 0, l, 0.54, H.cap - 0.2, 0, holes(0, 9, 3.0, gates), { h: 0.66, len: 1.5, d: 0.06 });
    rustic(r, LOW, 0, l, H.cap + 0.04, H.mid - 0.03, 0, [...holes(1.5, 3.84, 1.52), ...holes(0, 9, 3.0, gates)], { h: 0.55, len: 1.5, d: 0.07 });
    rustic(r, LOW, 0, l, H.mid1 + 0.03, H.c1 - 0.04, 0, [...holes(5.1, 7.42, 1.52), ...holes(0, 5.6, 3.0, gates), ...[5.6, 5.9, 6.2, 6.5, 6.8, 7.1, 7.4].flatMap((y) => holes(y, y + 0.3, 2 * Math.sqrt(Math.max(0.2, 2.13 ** 2 - (y - 5.5) ** 2)), gates))], { h: 0.55, len: 1.5, d: 0.07 });
    for (const x of gates) { const g = new Part(); gate(g); r.add(g, x - 1.5, 0, 0); }
  });
}
/** arched door three metres wide with its fan of blocks */
function gate(g: Part): void {
  g.wall(LOW, 0, 3, 0, H.c1 + 0.3, [{ x: 1.5, w: 2.44, lo: 0.2, hi: 6.72, arch: true }], 0, 0.8);
  door(g, '#85563c', 1.5, 2.44, 0.2, 5.1, -0.72, { rows: 7 });
  for (const e of [-0.58, 0.58]) { boss(g, '#85563c', 1.5 + e, 2.65, -0.64, 0.26, 0.3, 0.07, 14); boss(g, '#6f4630', 1.5 + e, 2.65, -0.58, 0.15, 0.18, 0.05, 12); for (const y of [1.0, 1.7, 3.4, 4.1]) for (const f of [-0.3, 0.3]) boss(g, '#85563c', 1.5 + e + f, y, -0.63, 0.045, 0.045, 0.03, 6); }
  // blue lunette with a shell of folds
  const c = 5.5;
  for (let i = 0; i < 16; i++) { const [a, b] = [(i * Math.PI) / 16, ((i + 1) * Math.PI) / 16]; g.tri(i % 2 ? '#40528a' : '#4c609c', [1.5, c - 0.35, -0.62], [1.5 + Math.cos(a) * 1.22, c + Math.sin(a) * 1.22, -0.6 + (i % 2) * 0.03], [1.5 + Math.cos(b) * 1.22, c + Math.sin(b) * 1.22, -0.57 - (i % 2) * 0.03]); }
  g.flat('#40528a', 0.28, 2.72, 5.12, c + 0.02, -0.64); g.box(T, 0.28, 2.72, 5.0, 5.18, -0.75, -0.5);
  g.flat(K.stone, 0.28, 2.72, 0, 0.2, 0.01);
  trace(g, T, [[0.28, 0.2], [0.28, c], ...bow(2.44, c, 1.219, 14).map(([x, y]): Pt2 => [x + 1.5, y]), [2.72, c], [2.72, 0.2]], [[0, -0.5], [0, 0.05], [0.14, 0.06], [0.17, 0.11], [0.26, 0.11], [0.27, 0]]);
  for (let k = 0; k < 13; k++) {
    if (k === 6) continue;
    const [a, b] = [Math.PI * (1 - k / 13) - 0.028, Math.PI * (1 - (k + 1) / 13) + 0.028];
    const o = k % 2 ? 2.08 : 1.86;
    const at = (t: number, r: number): Pt2 => [1.5 + Math.cos(t) * r, Math.min(H.c1 - 0.06, c + Math.sin(t) * r)];
    g.prism(LOW, [at(b, 1.51), at(b, o), at((a + b) / 2, o), at(a, o), at(a, 1.51), at((a + b) / 2, 1.51)], 0, 0.13);
  }
  bracket(g, T, 1.5, 7.98, 1.2, 0.46, 0.4); face(g, T, 1.5, 7.32, 0.34, 0.46);
}
/** main floor window with its gabled hood */
function piano(q: Part, x: number): void {
  stamp(q, 'wpiano', x, H.foot + 0.03, 0, (s) => {
    casing(s, T, 1.32, 3.34, { b: 0.24, d: 0.11 });
    for (const e of [-1, 1]) { s.box(T, e * 1.0 - 0.12, e * 1.0 + 0.12, 2.8, 4.1, 0, 0.06); bracket(s, T, e * 1.0, 4.1, 0.86, 0.22, 0.32, 0.4); }
    s.box(T, -0.86, 0.86, 3.6, 4.08, 0, 0.05); rinceau(s, T, -0.8, 0.8, 3.68, 4.0, 0.05);
    hood(s, T, 1.2, 4.08, 1, 0.44, 0.62);
  });
}
function pilaster(q: Part, x: number): void { ionicPilaster(q, T, x, 0.82, H.foot, H.beam, 0.17, 7); }
/** wall of the main floor over the whole width, its windows and pilasters */
function middle(q: Part): void {
  const xs = [...LEFT, ...MID, ...RIGHT];
  storeys(q, K, L, xs, [{ y0: H.c1 + 0.3, y1: H.beam + 0.1, lo: H.foot + 0.03, hi: 13.4, w: 1.32, dress: (r, x) => piano(r, x) }]);
  for (const x of [0.5, 1.5, 5.4, 9.3, 12.75]) { pilaster(q, x); pilaster(q, L - x); }
  for (const x of COLS) pilaster(q, x);
  // pedestal strip with balusters below the windows
  for (const [a, b, z, w, posts] of [[0, C0, 0.2, LEFT, [0.5, 1.5, 5.4, 9.3, 12.75]], [C1, L, 0.2, RIGHT, [0.5, 1.5, 5.4, 9.3, 12.75].map((x) => L - x)]] as Array<[number, number, number, number[], number[]]>) {
    q.box(T, a, b, H.c1t, H.c1t + 0.1, 0, z + 0.1); q.run([[a, 0], [b, 0]], [[z, H.c1t], [z, 9.8], [z + 0.08, 9.86], [z + 0.08, H.foot - 0.02], [-0.02, H.foot]], T);
    for (const x of posts) q.box(T, x - 0.5, x + 0.5, H.c1t, H.foot, 0, z + 0.14);
    for (const x of w) { q.box(K.rough, x - 0.9, x + 0.9, 9.16, 9.78, z, z + 0.012); for (let i = 0; i < 6; i++) q.box(T, x - 0.72 + i * 0.29 - 0.07, x - 0.72 + i * 0.29 + 0.07, 9.18, 9.76, z, z + 0.07); }
  }
  ashlar(q, K.line, 0, L, H.foot + 0.3, 15.3, 0, [...xs.map((x): Win => ({ x, w: 2.7, lo: 9, hi: 15 })), ...[0.5, 1.5, 5.4, 9.3, 12.75].flatMap((x): Win[] => [{ x, w: 0.8, lo: 0, hi: 30 }, { x: L - x, w: 0.8, lo: 0, hi: 30 }]), ...COLS.map((x): Win => ({ x, w: 0.8, lo: 0, hi: 30 }))], 0.9, 60);
}
/** six free columns before the middle, their balustrade, floor and ceiling */
function portico(q: Part): void {
  const z = 0.68;
  q.quad(K.stone, [C0, H.foot - 0.06, Z], [C1, H.foot - 0.06, Z], [C1, H.foot - 0.06, 0], [C0, H.foot - 0.06, 0]);
  q.quad(K.wall, [C0, H.beam, 0], [C1, H.beam, 0], [C1, H.beam, Z - 0.04], [C0, H.beam, Z - 0.04], 0.75);
  for (const x of COLS) {
    wrap(q, [[x - 0.62, 0], [x - 0.62, Z + 0.06], [x + 0.62, Z + 0.06], [x + 0.62, 0]], [[0.06, H.c1t], [0.06, H.c1t + 0.12], [0, 9.2], [0, 9.8], [0.07, 9.86], [0.07, H.foot], [-0.6, H.foot + 0.01]], T);
    stamp(q, 'wcolumn', x, H.foot, z, (s) => {
      const [r, h] = [0.42, H.beam - H.foot];
      s.box(T, -r * 1.36, r * 1.36, 0, 0.14, -r * 1.36, r * 1.36, true);
      turned(s, T, [[r * 1.32, 0.14], [r * 1.34, 0.24], [r * 1.1, 0.3], [r * 1.18, 0.38], [r * 1.02, 0.46]], 0, 0, 20, Math.PI * 2);
      // twenty flutes, the shaft drawn in towards its head
      const lv: Pt2[] = [[0.46, 1], [h * 0.4, 0.985], [h - 0.56, 0.86]];
      for (let i = 0; i + 1 < lv.length; i++) for (let k = 0; k < 20; k++) for (const [u0, u1, c0, c1, l] of [[0, 0.3, 1, 1, 1], [0.3, 0.65, 1, 0.92, 0.82], [0.65, 1, 0.92, 1, 0.92]]) {
        const at = (u: number, c: number, j: number): V3 => { const a = ((k + u) / 20) * Math.PI * 2; const e = r * c * lv[j][1]; return [Math.sin(a) * e, lv[j][0], Math.cos(a) * e]; };
        s.quad(T, at(u0, c0, i), at(u1, c1, i), at(u1, c1, i + 1), at(u0, c0, i + 1), l);
      }
      turned(s, T, [[r * 0.86, h - 0.56], [r * 0.95, h - 0.52], [r * 0.86, h - 0.47], [r * 1.0, h - 0.3]], 0, 0, 20, Math.PI * 2);
      for (const k of [0, Math.PI]) { const c = new Part(); ionicHead(c, T, 0.84, h - 0.52, h, 0.36, 0); s.add(c, 0, 0, 0, k); }
    });
  }
  for (let i = 0; i < 5; i++) parapet(q, T, COLS[i] + 0.62, COLS[i + 1] - 0.62, H.c1t, H.foot, Z - 0.14, [], 'bal');
  for (const s of [0, 1]) q.on(s ? [C1 - 0.14, Z] : [C0 + 0.14, 0], s ? [C1 - 0.14, 0] : [C0 + 0.14, Z], (r, l) => parapet(r, T, 0, l, H.c1t, H.foot, 0, [], 'bal'));
}
/** main entablature: architrave, frieze of arms with small windows, toothed cornice, balustrade */
function crown(q: Part): void {
  q.run(LINE, [[-0.4, H.beam], [0.0, H.beam], [0.0, 16.12], [0.05, 16.14], [0.05, 16.3], [0.12, 16.36], [0.16, 16.46], [0.02, H.fr]], T);
  q.run(LINE, [[0.02, H.fr1], [0.09, H.fr1 + 0.04], [0.09, 17.84], [0.18, 17.88], [0.18, H.cor], [0.72, H.cor + 0.01], [0.72, H.cor + 0.22], [0.78, H.cor + 0.26], [0.9, H.top - 0.06], [0.9, H.top], [-0.5, H.top + 0.04]], T);
  teeth(q, T, LINE, H.fr1 + 0.05, 17.82, 0.09, 0.19, 0.17);
  corbels(q, T, LINE, H.cor, 0.26, 0.18, 0.66, 0.5, 0.18);
  for (let i = 0; i + 1 < LINE.length; i++) q.on(LINE[i], LINE[i + 1], (r, l) => {
    const xs = i === 0 ? LEFT : i === 2 ? MID.map((x) => x - C0) : i === 4 ? RIGHT.map((x) => x - C1) : [];
    storeys(r, K, l, xs, [{ y0: H.fr, y1: H.fr1 + 0.05, lo: 16.68, hi: 17.42, w: 1.2, dress: (s, x) => stamp(s, 'wfrieze', x, 16.68, 0, (t) => trace(t, T, [[-0.6, 0], [-0.6, 0.74], [0.6, 0.74], [0.6, 0]], [[0, -0.1], [0, 0.05], [0.13, 0.05], [0.13, 0]], 0, true)) }]);
    if (!xs.length) { arms(r, l / 2, 17.06, 0.02, 0.9, 1.06); return; }
    const edge = [0, ...xs.flatMap((x) => [x - 0.78, x + 0.78]), l];
    for (let k = 0; k < edge.length; k += 2) { const w = edge[k + 1] - edge[k]; if (w > 0.7) arms(r, (edge[k] + edge[k + 1]) / 2, 17.06, 0.02, Math.min(w, 2.9) - 0.12, 1.06); }
  });
  const posts = [0.55, 1.6, 5.4, 9.3, 12.75];
  parapet(q, T, 0, C0, H.top + 0.02, H.rail, -0.05, posts, 'bal', { pw: 0.62 });
  parapet(q, T, C1, L, H.top + 0.02, H.rail, -0.05, posts.map((x) => L - x).reverse(), 'bal', { pw: 0.62 });
  parapet(q, T, C0, C1, H.top + 0.02, H.rail, Z - 0.42, COLS, 'bal', { pw: 0.78 });
}
/** set-back top storey of the middle with broken entablature, its flat roof and balustrades */
function top(q: Part): void {
  const z = -0.3;
  const [a, b, back] = [C0 + 0.35, C1 - 0.35, -13.7];
  const [e0, e1] = [22.96, 24.3];
  q.on([a, z], [b, z], (r, l) => {
    const xs = MID.map((x) => x - a);
    storeys(r, { ...K, wall: PALE }, l, xs, [{ y0: H.top, y1: e0 + 0.1, lo: 19.0, hi: 22.1, w: 1.25, rows: 0, dress: (s, x) => stamp(s, 'wtop', x, 19.0, 0, (t) => { casing(t, T, 1.25, 3.1, { b: 0.22, d: 0.09 }); ledge(t, T, -0.95, 0.95, 0, [[0, 3.36], [0.08, 3.4], [0.2, 3.48], [0.22, 3.56], [0, 3.6]]); scrollRail(t, -0.62, 0.62, 0, 0.95, 0.08); }) }]);
    for (const x of COLS) { const c = x - a; for (const s of [-1, 1]) r.box(T, c + s * 0.62 - 0.14, c + s * 0.62 + 0.14, H.top, e0, 0, 0.16); r.box(T, c - 0.5, c + 0.5, H.top, e0, 0, 0.3); r.box(T, c - 0.56, c + 0.56, e0 - 0.34, e0 - 0.22, 0, 0.36); }
  });
  // cornice breaking forward over every figure; round the sides it runs straight
  const jog: Pt2[] = [[a, back], [a, z]];
  for (const x of COLS) jog.push([x - 0.55, z], [x - 0.55, 0.98], [x + 0.55, 0.98], [x + 0.55, z]);
  jog.push([b, z], [b, back]);
  const path = jog.filter((v, i) => !i || Math.hypot(v[0] - jog[i - 1][0], v[1] - jog[i - 1][1]) > 0.02);
  if (path[2][0] < a) path.splice(1, 2, [a, 0.98]);
  q.run(path, [[0, e0], [0.04, e0 + 0.02], [0.04, e0 + 0.24], [0.08, e0 + 0.28], [0.08, e0 + 0.6], [0.14, e0 + 0.64], [0.14, e0 + 0.8], [0.36, e0 + 0.84], [0.36, e0 + 1.06], [0.46, e1 - 0.08], [0.46, e1], [-0.5, e1 + 0.03]], T);
  for (let i = 0; i + 1 < path.length; i++) { const [u, v] = [path[i], path[i + 1]]; if (u[1] === 0.98 && v[1] === 0.98) q.quad(T, [u[0], e0, z], [v[0], e0, z], [v[0], e0, 0.98], [u[0], e0, 0.98], 0.72); }
  q.quad(K.stone, [a - 0.3, e1 + 0.02, 0.2], [b + 0.3, e1 + 0.02, 0.2], [b + 0.3, e1 + 0.02, -1.2], [a - 0.3, e1 + 0.02, -1.2]);
  // brackets over the figures' heads
  for (const x of COLS) { q.box(T, x - 0.42, x + 0.42, e0 - 0.16, e0, 0, 0.92, true); q.box(T, x - 0.32, x + 0.32, e0 - 0.34, e0 - 0.16, 0, 0.84, true); }
  parapet(q, T, a, b, e1 + 0.03, 25.66, 0.12, [], 'bal');
  for (const x of COLS) { q.box(T, x - 0.5, x + 0.5, e1 + 0.02, 25.72, -0.38, 0.8, true); q.box(T, x - 0.58, x + 0.58, 25.6, 25.8, -0.46, 0.88, true); q.box(T, x - 0.56, x + 0.56, e1 + 0.02, e1 + 0.16, -0.44, 0.86, true); }
  for (const s of [0, 1]) {
    const [u, v]: [Pt2, Pt2] = s ? [[b, z], [b, back]] : [[a, back], [a, z]];
    q.on(u, v, (r, l) => {
      r.wall(PALE, 0, l, H.top - 0.3, e0 + 0.1, [], 0);
      for (const x of [0.6, l - 0.6]) r.box(T, x - 0.5, x + 0.5, H.top, e0, 0, 0.14);
      r.run([[0, 0], [l, 0]], [[0.1, H.top], [0.1, H.top + 0.4], [0, H.top + 0.46]], T);
      parapet(r, T, 0, l, e1 + 0.03, 25.66, 0, s ? [1.75, l * 0.33, l * 0.66, l - 0.3] : [0.3, l * 0.33, l * 0.66, l - 1.75], 'bal', { pw: 0.5 });
      r.box(T, s ? 1.45 : l - 2.05, s ? 2.05 : l - 1.45, e1 + 0.02, 25.8, -0.5, 0.36, true);
    });
  }
  q.on([b, back], [a, back], (r, l) => { r.wall(PALE, 0, l, H.top - 0.3, e1 + 0.05, [], 0); r.run([[0, 0], [l, 0]], [[0, e0 + 0.6], [0.12, e0 + 0.7], [0.36, e0 + 1.0], [0.4, e1], [-0.3, e1 + 0.03]], T); parapet(r, T, 0, l, e1 + 0.03, 25.66, -0.1, [0.3, l * 0.25, l * 0.5, l * 0.75, l - 0.3], 'bal', { pw: 0.5 }); });
}
/** stone sentry box with its stepped cap, open to the front */
function sentry(q: Part, x: number, z: number): void {
  stamp(q, 'wsentry', x, 0.1, z, (s) => {
    const arc = Math.PI * 2 - 1.5;
    const ring = (line: Pt2[], m = K.stone): void => { for (let i = 0; i + 1 < line.length; i++) for (let k = 0; k < 14; k++) { const at = (j: number, n: number): V3 => { const t = Math.PI - arc / 2 + (arc * n) / 14; return [Math.sin(t) * line[j][0], line[j][1], Math.cos(t) * line[j][0]]; }; s.curve(() => s.quad(m, at(i, k), at(i, k + 1), at(i + 1, k + 1), at(i + 1, k))); } };
    ring([[0.82, 0], [0.82, 0.3], [0.72, 0.36], [0.7, 2.15]]); ring([[0.5, 2.15], [0.5, 0.05]], '#8d877c');
    for (const e of [-1, 1]) s.box(K.stone, e * 0.56 - 0.1, e * 0.56 + 0.1, 0, 2.2, 0.36, 0.68, true);
    s.flat('#57534c', -0.46, 0.46, 0, 2.15, -0.4, 0.7);
    turned(s, T, [[0, 2.15], [0.72, 2.15], [0.78, 2.2], [0.78, 2.36], [0.92, 2.44], [0.92, 2.56], [0.72, 2.62], [0.66, 2.72], [0.5, 2.78], [0.46, 2.92], [0.3, 2.98], [0.2, 3.08], [0.28, 3.24], [0.24, 3.4], [0.08, 3.5], [0.12, 3.62], [0, 3.74]], 0, 0, 16, Math.PI * 2);
    for (let i = 0; i < 12; i++) { const t = (i / 12) * Math.PI * 2; const f = new Part(); leaf(f, T, [0, 2.42], [0, 2.66], 0.24, 0, 0.06); s.add(f, Math.sin(t) * 0.9, 0, Math.cos(t) * 0.9, t); }
    for (const e of [-1.9, 1.9]) { const f = new Part(); rinceau(f, T, -0.16, 0.16, 1.3, 1.9, 0); s.add(f, Math.sin(e) * 0.71, 0, Math.cos(e) * 0.71, e); }
  });
}
/** cast-iron candelabrum on a stone block, one globe */
function lamp(q: Part, x: number, z: number): void {
  stamp(q, 'wlamp', x, 0.1, z, (s) => {
    s.box(K.stone, -0.42, 0.42, 0, 0.5, -0.42, 0.42, true); s.box(K.stone, -0.36, 0.36, 0.5, 0.58, -0.36, 0.36, true);
    turned(s, '#343c3a', [[0.3, 0.58], [0.3, 0.7], [0.16, 0.86], [0.2, 1.02], [0.08, 1.2], [0.075, 2.7], [0.13, 2.78], [0.07, 2.86], [0.16, 3.05], [0.18, 3.1]], 0, 0, 12, Math.PI * 2);
    for (let i = 0; i < 4; i++) { const f = new Part(); curl(f, '#343c3a', 0.24, 0.8, -0.03, 0.16, 1, 0.06, 1.3, 8); s.add(f, 0, 0, 0, (i * Math.PI) / 2); }
    s.ball('lamp#f3efe2', [0, 3.36, 0], 0.27, 12); s.ball('#343c3a', [0, 3.66, 0], 0.05, 6);
  });
}

/** long front to Cobdengasse, kept plain: seen on no photograph */
function back(p: Part): void {
  p.on([643.0, -49.62], [615.54, -9.33], (q, l) => {
    const [c0, c1] = [13.0, 35.3];
    const wing = [2.2, 5.4, 8.6, 11.4];
    const xs = [...wing, 15.2, 18.9, 22.4, 25.9, 29.4, 33.1, ...wing.map((x) => l - x).reverse()];
    const w = 1.12;
    const plainCase = (s: Part, x: number, y: number, h: number, hooded: boolean): void => stamp(s, `wback${h}${hooded}`, x, y, 0, (t) => { casing(t, T, w, h, { b: 0.18, d: 0.08 }); ledge(t, T, -0.86, 0.86, 0, [[0, -0.15], [0.12, -0.1], [0.18, -0.02], [0, 0.01]]); if (hooded) { t.box(T, -0.74, 0.74, h + 0.2, h + 0.46, 0, 0.04); hood(t, T, 0.86, h + 0.44, 0, 0.32); } });
    // the middle stands 0.35 m before the wings, as in the survey
    const line: Pt2[] = [[0, 0], [c0, 0], [c0, 0.35], [c1, 0.35], [c1, 0], [l, 0]];
    for (const [a, b, z] of [[0, c0, 0], [c0, c1, 0.35], [c1, l, 0]]) q.on([a, z], [b, z], (r, m) => {
      const at = xs.filter((x) => x > a && x < b).map((x) => x - a);
      storeys(r, K, m, at, [
        { y0: 0, y1: H.mid + 0.1, lo: 1.72, hi: 3.7, w, bars: true, wall: LOW, dress: (s, x) => plainCase(s, x, 1.72, 1.98, false) },
        { y0: H.mid + 0.1, y1: H.c1 + 0.3, lo: 5.35, hi: 7.3, w, wall: LOW, dress: (s, x) => plainCase(s, x, 5.35, 1.95, false) },
        { y0: H.c1 + 0.3, y1: 14.4, lo: 9.9, hi: 12.8, w, dress: (s, x) => plainCase(s, x, 9.9, 2.9, true) },
        { y0: 14.4, y1: H.top - 0.3, lo: 15.3, hi: 17.2, w, dress: (s, x) => plainCase(s, x, 15.3, 1.9, false) },
      ]);
      const holes = (lo: number, hi: number): Win[] => at.map((x) => ({ x, w: 1.6, lo, hi }));
      plinth(r, 0, m, at);
      rustic(r, LOW, 0, m, 0.6, H.mid - 0.03, 0, holes(1.4, 3.95), { h: 0.55, len: 1.5, d: 0.06 });
      rustic(r, LOW, 0, m, H.mid1 + 0.03, H.c1 - 0.04, 0, holes(5.1, 7.55), { h: 0.55, len: 1.5, d: 0.06 });
    });
    for (const [u, v] of [[line[1], line[2]], [line[3], line[4]]]) q.on(u, v, (r, m) => { r.wall(K.wall, 0, m, H.c1, H.top - 0.3, [], 0); r.wall(LOW, 0, m, 0, H.c1, [], 0); });
    q.run(line, [[0, H.mid], [0.07, H.mid + 0.05], [0.07, H.mid + 0.2], [0.15, H.mid + 0.26], [0.15, H.mid1 - 0.04], [0, H.mid1]], T);
    q.run(line, [[0, H.c1], [0.08, H.c1 + 0.05], [0.08, H.c1 + 0.2], [0.3, H.c1 + 0.3], [0.34, H.c1 + 0.5], [0, H.c1 + 0.54]], T);
    q.run(line, [[0, 17.6], [0.06, 17.64], [0.06, 17.86], [0.2, 17.92], [0.2, H.cor], [0.66, H.cor + 0.01], [0.66, H.cor + 0.24], [0.8, H.top - 0.04], [0.8, H.top], [-0.7, H.top + 0.06]], T);
    teeth(q, T, line, 17.66, 17.84, 0.06, 0.16, 0.2);
    // middle: one storey more, wings: low blind wall before the copper
    q.on([c0, 0.42], [c1, 0.42], (r, m) => {
      const at = xs.slice(4, 10).map((x) => x - c0);
      storeys(r, K, m, at, [{ y0: H.top, y1: 23.2, lo: 19.7, hi: 21.8, w, dress: (s, x) => plainCase(s, x, 19.7, 2.1, false) }]);
      r.run([[0, -0.6], [0, 0], [m, 0], [m, -0.6]], [[0, 22.7], [0.08, 22.76], [0.08, 22.96], [0.34, 23.08], [0.36, 23.4], [0.44, 23.7], [0, 23.8]], T);
    });
    for (const [a, b, z] of [[0, c0, 0.12], [c1, l, -0.62]]) q.on([a, z], [b, z], (r, m) => { r.wall(K.wall, 0, m, H.top - 0.1, 21.9, [], 0); r.run([[0, 0], [m, 0]], [[0, 21.6], [0.1, 21.7], [0.16, 21.9], [0, 21.96]], T); });
    for (const x of [c0, c1]) q.on(x === c0 ? [x, -12] : [x, 0.42], x === c0 ? [x, 0.42] : [x, -12], (r, m) => r.wall(K.wall, 0, m, H.top - 0.2, 23.8, [], 0));
  });
}

export function wilhelm(p: Part): void {
  p.on(A, B, (q) => {
    lower(q, 0, C0, LEFT); lower(q, C1, L, RIGHT);
    const mid = new Part(); lower(mid, C0, C1, [MID[0], MID[4]], [MID[1], MID[2], MID[3]]); q.add(mid, 0, 0, Z);
    for (const s of [0, 1]) q.on(s ? [C1, Z] : [C0, 0], s ? [C1, 0] : [C0, Z], (r, l) => { r.wall(LOW, 0, l, 0, H.c1 + 0.3, [], 0); rustic(r, LOW, 0, l, H.cap + 0.04, H.mid - 0.03, 0, [], { h: 0.55, len: 1.5, d: 0.07 }); rustic(r, LOW, 0, l, H.mid1 + 0.03, H.c1 - 0.04, 0, [], { h: 0.55, len: 1.5, d: 0.07 }); r.run([[0, 0], [l, 0]], [[0, H.mid], [0.07, H.mid + 0.05], [0.07, H.mid + 0.2], [0.15, H.mid + 0.26], [0.15, H.mid1 - 0.04], [0, H.mid1]], T); r.run([[0, 0], [l, 0]], [[0.16, 0], [0.16, 0.42], [0.1, 0.5], [0, 0.52]], K.stone); });
    // cornice over the lower storeys on small scrolls
    q.run(LINE, [[0, H.c1], [0.05, H.c1 + 0.03], [0.05, H.c1 + 0.2], [0.14, H.c1 + 0.26], [0.14, H.c1 + 0.6], [0.62, H.c1 + 0.62], [0.62, H.c1 + 0.8], [0.7, H.c1 + 0.86], [0.76, H.c1t - 0.04], [0, H.c1t + 0.02]], T);
    corbels(q, T, LINE, H.c1 + 0.61, 0.4, 0.14, 0.58, 0.56, 0.24);
    middle(q); portico(q); crown(q); top(q); attic(q, 0.02, C0 + 0.35); attic(q, C1 - 0.35, L - 0.02);
    for (const x of [MID[1] - 2.15, MID[3] + 2.15]) sentry(q, x, Z + 0.95);
    for (const x of [COLS[2], COLS[3]]) lamp(q, x, Z + 0.75);
  });
  back(p);
  // roofs: green copper over the wings, gravel and sheet inside, glass over the court of arcades
  const up = (list: V3[][], d = 0): V3[][] => list.map((f) => f.map(([x, z, y]): V3 => [x, z, y + d]));
  const hip = (f: V3[]): boolean => f.some((v) => v[2] > 23.5);
  p.faces(up(COPPER.filter((f) => !hip(f))), () => COP, 18.7, '#a7b6a4');
  p.faces(up(COPPER.filter(hip)), () => COP, 23.5, '#a7b6a4');
  p.on([632.3, -13.8], [644.9, -32.1], (q, l) => {
    storeys(q, K, l, [2.6, 6, 9.4, 12.8, 16.2, 19.6], [{ y0: 18.5, y1: 23.6, lo: 22.65, hi: 23.35, w: 1, dress: (s, x) => stamp(s, 'wcourt', x, 22.65, 0, (t) => casing(t, T, 1, 0.7, { b: 0.1, d: 0.05 })) }]);
  });
  p.faces(up(GRAVEL), () => '#a9a69c', 17.5, '#c9c4b8');
  p.faces(up(CROWN), () => 'seam#8f9695', 24.4, '#a9adab');
  p.faces(up(SHAFT), () => '#b9b6ab', 19, '#c9c4b8');
  p.faces(up(EDGE, -0.42), () => '#a9a69c', 17.5, '#c9c4b8');
  p.faces(HALL, () => 'sky#8296a0', 18.7, '#8d9492');
  // ribs of the glass roof
  p.on([634.7, -17.2], [642.5, -28.6], (q, l) => q.detail(0.08, () => {
    const at = (t: number): number => 0.05 + (t < 0.44 ? 19.8 + (t / 0.44) * 1.8 : 21.6 - ((t - 0.44) / 0.56) * 2.2);
    for (const t of [0, 0.11, 0.22, 0.33, 0.44, 0.55, 0.66, 0.77, 0.88, 1]) q.limb('#d8dbd8', [t * l, at(t), 0.2], [t * l, at(t), 18.8], 0.04, 0.04, 4);
    for (let i = 0; i <= 16; i++) { const z = 0.2 + (i * 18.6) / 16; q.limb('#d8dbd8', [0, at(0), z], [l * 0.44, at(0.44), z], 0.03, 0.03, 4); q.limb('#d8dbd8', [l * 0.44, at(0.44), z], [l, at(1), z], 0.03, 0.03, 4); }
  }));
  // small yard towards the neighbour palace
  const rows: Array<[number, number]> = [[6.4, 8.4], [10.2, 12.8], [15.2, 17.2]];
  const yard: Pt2[] = [[651.68, -43.47], [648.8, -39.14], [665.5, -27.7], [668.55, -32.05]];
  for (let i = 0; i < 3; i++) plain(p, K, yard[i + 1], yard[i], 5.2, 21.9, rows);
  p.volume([...yard], 5.2, 5.6, '#8f9a80', null);
  for (const [a, b] of [[[668.55, -32.05], [678.49, -25.25]], [[643.0, -49.62], [651.68, -43.47]]] as Array<[Pt2, Pt2]>) p.on(b, a, (q, l) => q.wall('#cfc8b8', 0, l, 0, 21.9, [], 0));
  // machines beside the hall, chimneys
  p.plant(640.3, -5.2, 24.1, 6.6, 1.4, -0.6, 5, 1, 1.0); p.plant(634.6, -9.2, 24.1, 6.6, 1.4, -0.6, 5, 1, 1.0);
  for (const [x, z] of [[639.4, -40.6], [629.4, -25.6], [621.4, -8.6]]) { p.box('#cfc8b8', x - 0.4, x + 0.4, 21.5, 26.6, z - 0.35, z + 0.35, true); p.box('#a69f90', x - 0.47, x + 0.47, 26.6, 26.74, z - 0.42, z + 0.42, true); }
}
