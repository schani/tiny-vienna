import { mask } from '../../heroes/ringOrnament';
import type { Mat, Part } from '../../heroes/iconicKit';
import { bracket } from '../../landmarks/palais-ephrussi/kit';
import { letters, type Hole } from './herrengassePieces';
import { high, vase } from './kaerntnerPieces';
import { plainRow, stucco } from './krugerPieces';
import { arches, archway, col, DARK, field, gable, OAK, PartOf, pil, quoin, scrolls, shell, terrace, trellis, WHITE } from './ringPieces';
import { caryatid } from '../../heroes/palaceKit';
import { eaves, even, house, type House, type Side } from './viertelKit';

/** Hegelgasse and Fichtegasse behind the Ring, after photographs of Commons and KartaView. */

/** hood on two consoles over a window: gable, bow or slab, with relief in the frieze below it */
export const hood = (q: Part, m: Mat, wall: Mat, x: number, hi: number, how: 'gable' | 'bow' | 'slab', o: { half?: number; out?: number; h?: number; relief?: boolean } = {}): void => {
  const { half = 0.95, out = 0.42, h = 0.6 } = o, y = hi + 0.12 + h; for (const s of [-1, 1]) bracket(q, m, x + s * (half - 0.14), hi + 0.1, y, 0, out * 0.75, 0.2); if (o.relief !== false) q.detail(0.1, () => stucco(q, m, x, hi + 0.14 + h / 2, half * 0.7));
  q.box(m, x - half - 0.06, x + half + 0.06, y, y + 0.14, 0, out, true); if (how === 'gable') { q.prism(m, [[x - half - 0.12, y + 0.14], [x + half + 0.12, y + 0.14], [x, y + 0.14 + half * 0.46]], 0, out); q.prism(wall, [[x - half * 0.68, y + 0.2], [x + half * 0.68, y + 0.2], [x, y + 0.1 + half * 0.37]], 0, out + 0.02); }
  else if (how === 'bow') { shell(q, m, x, y + 0.14, half + 0.08, half * 0.32, out + 0.02, 0.14); q.prism(m, [[x - half, y + 0.14], [x + half, y + 0.14], [x + half * 0.5, y + 0.14 + half * 0.26], [x - half * 0.5, y + 0.14 + half * 0.26]], 0, out * 0.4); } else q.box(m, x - half - 0.13, x + half + 0.13, y + 0.14, y + 0.25, 0, out + 0.09, true);
};
/** arch of single stones, rough or smooth, over an opening */
export const voussoirs = (q: Part, m: Mat, x: number, w: number, hi: number, o: { n?: number; long?: number; d?: number } = {}): void => { const { n = 9, long = 0.62, d = 0.09 } = o, r = w / 2, y = hi - r; for (let k = 0; k < n; k++) { const a = (Math.PI * k) / n + 0.025, b = (Math.PI * (k + 1)) / n - 0.025, e = r + (k === (n - 1) / 2 ? long * 1.25 : long); q.prism(m, [[x + Math.cos(a) * (r + 0.04), y + Math.sin(a) * (r + 0.04)], [x + Math.cos(a) * e, y + Math.sin(a) * e], [x + Math.cos(b) * e, y + Math.sin(b) * e], [x + Math.cos(b) * (r + 0.04), y + Math.sin(b) * (r + 0.04)]], 0, k === (n - 1) / 2 ? d + 0.07 : d); } };

// ---------------------------------------------------------------- Fichtegasse 5 (Hegelgasse 11): cream-grey ashlar, an oriel of two storeys with columns over the shop door at the corner

const F5: Mat = '#cbc6ba', F5b: Mat = '#d3cec3', F5t: Mat = '#b8ad9a', F5s: Mat = '#93938a', S5: Mat = 'sash#3f332b', shop5: Mat = 'sash#d9d7d0';
const side5 = (q: Part, L: number, xs: number[], ends: [boolean, boolean]): void => {
  for (const x of xs) { hood(q, F5b, F5, x, 13.85, 'gable', { half: 1.0 }); hood(q, F5b, F5, x, 17.9, 'bow', { half: 0.92, h: 0.42 }); hood(q, F5b, F5, x, 21.55, 'slab', { half: 0.85, h: 0.36, relief: false }); q.box(F5b, x - 0.8, x + 0.8, 15.75, 15.9, 0, 0.2, true); field(q, F5b, x - 0.7, x + 0.7, 11.2, 11.55, 0.05, 0.05); for (const s of [-1, 1]) q.prism(F5b, s < 0 ? [[x - 0.5, 9.55], [x - 0.18, 9.55], [x - 0.24, 9.95], [x - 0.66, 9.95]] : [[x + 0.18, 9.55], [x + 0.5, 9.55], [x + 0.66, 9.95], [x + 0.24, 9.95]], 0, 0.07); q.prism(F5b, [[x - 0.15, 9.5], [x + 0.15, 9.5], [x + 0.2, 10.0], [x - 0.2, 10.0]], 0, 0.11); }
  for (const [x, s, on] of [[0, 1, ends[0]], [L, -1, ends[1]]] as const) if (on) for (const [a, b] of [[6.7, 10.1], [11.1, 15.2], [15.6, 19.3], [19.8, 22.8]]) quoin(q, F5b, x, a, b, s, { w: 0.8, h: 0.42, d: 0.08 });
  q.detail(0.1, () => { for (let v = 0.45; v < L - 0.2; v += 1.0) { mask(q, F5b, v, 23.15, 0.04, 0.26); } }); eaves(q, L, 24.6, 0.85, 0.35, -0.8, 'metal#6f7674');
};
const arch5 = (q: Part, xs: number[]): void => { for (const x of xs) { voussoirs(q, F5b, x, 1.6, 5.2, { n: 9, long: 0.55, d: 0.08 }); q.box(F5b, x - 1.0, x - 0.8, 4.2, 4.4, 0, 0.12, true); q.box(F5b, x + 0.8, x + 1.0, 4.2, 4.4, 0, 0.12, true); q.box(F5s, x - 0.95, x + 0.95, 0.75, 0.9, 0, 0.12, true); } };
const sh5 = (xs: number[]): Hole[] => arches(xs, 1.6, 5.2, { kind: 'home', m: shop5, lo: 0.9 }), H11 = [...even(1.45, 18.4, 7), 21.9], F5x = even(1.5, 9.95, 4);
const F5low: House['ground'] = { course: 0.42, len: 1.3, deep: 0.05, from: 0.8, to: 6.0, foot: [0.8, 0.12, F5s] };
export const Fi5 = house({
  key: 'fi5', house: 'r2509764', photos: ['commons:Fichtegasse 5.jpg', 'commons:Fichtegasse 11.JPG', 'commons:Fichtegasse 03.JPG'], top: 24.6, foot: 6.1, wall: F5, trim: F5b, rough: F5, base: F5, sashes: S5, ground: F5low,
  sides: [
    { edges: [9], L: 23.94, x: H11, holes: sh5(H11), draw: (q, L) => { side5(q, L, H11, [false, true]); quoin(q, F5b, 19.9, 6.7, 10.1, 1, { w: 0.5, h: 0.42, d: 0.08 }); quoin(q, F5b, 19.9, 11.1, 19.3, 1, { w: 0.5, h: 0.42, d: 0.08 }); arch5(q, H11); } },
    { edges: [8], L: 1.23, x: [], rows: { 3: { at: [] }, 4: { at: [] } }, draw: () => {} },
    { edges: [7], L: 3.82, x: [1.91], holes: [{ x: 1.91, w: 1.9, lo: -1, hi: 5.15, arch: true, as: 'glazed', kind: 'home', m: 'metal#d5d4cf', ring: 0, deep: 0.5 }], rows: { 1: { w: 1.6, lo: 7.5, hi: 9.85, frame: 0 }, 2: { w: 1.6, lo: 12.0, hi: 13.9, frame: 0 } }, ground: { wall: F5s, trim: F5s, course: 0, foot: [0.8, 0.16, F5s] }, draw: (q, L) => {
      const S = F5b, c = L / 2, G = F5s; archway(q, G, c, 1.9, 5.15, { rim: 0.22, d: 0.12, key: 0.3, impost: 0.35 }); for (const s of [-1, 1]) { pil(q, G, c + s * 1.55, 0.5, 1.3, 5.65, 0.2, {}); q.box(G, c + s * 1.55 - 0.36, c + s * 1.55 + 0.36, -0.6, 1.3, 0, 0.34, true); } q.quad('cloth#3a3d42', [c - 0.95, 3.0, 0.42], [c + 0.95, 3.0, 0.42], [c + 0.95, 4.25, 0.12], [c - 0.95, 4.25, 0.12]); for (const s of [-1, 1]) q.quad('cloth#33363b', [c + s * 0.95, 3.0, 0.42], [c + s * 0.95, 4.25, 0.12], [c + s * 0.95, 4.25, 0.02], [c + s * 0.95, 3.0, 0.02]); letters(q, '#e6e6e3', 'DESIGN', c, 3.88, 0.27, 0.235, 1.15, 0.02, false); letters(q, '#e6e6e3', 'FLAGSHIP', c, 3.56, 0.27, 0.315, 1.5, 0.02, false); letters(q, '#e6e6e3', 'EYBL', c, 3.2, 0.14, 0.4, 0.5, 0.02, false);
      for (const [y0, y1, f, o] of [[7.45, 9.95, 6.35, { ionic: true }], [11.95, 14.05, 10.95, { leafy: true, flutes: true }]] as const) { q.balustrade(S, c - 1.0, c + 1.0, f + 0.15, y0 - f - 0.35, 0.12, 0.24, 0.2); for (const s of [-1, 1]) { q.box(S, c + s * 1.42 - 0.42, c + s * 1.42 + 0.42, f, y0 - 0.12, 0, 0.44, true); pil(q, S, c + s * 1.68, 0.4, y0, y1, 0.2, {}); col(q, S, c + s * 1.22, 0.24, y0, y1, 0.17, o); } q.box(S, 0, L, y0 - 0.14, y0, 0, 0.5, true); q.box(S, 0, L, y1, y1 + 0.42, 0, 0.36, true); }
      // set back over the terrace: the corner goes on with one window a storey
      q.box(S, -0.1, L + 0.1, 15.0, 15.25, -1.1, 0.42, true); q.box('glass#a9bcc0', 0.1, L - 0.1, 15.25, 16.1, 0.26, 0.28, true); for (let v = 0.12; v < L; v += (L - 0.24) / 4) q.box('metal#8d9294', v - 0.025, v + 0.025, 15.2, 16.1, 0.2, 0.26); for (const v of [0.35, L - 0.35]) vase(q, DARK, v, 15.25, -0.1, 0.8);
      const u = new PartOf(q, -1.14), p = u.q, ws = [{ x: c, w: 1.25, lo: 16.05, hi: 17.9 }, { x: c, w: 1.2, lo: 19.9, hi: 21.55 }]; high(p, F5t, -0.4, L + 0.4, 15.0, 24.55, ws, 0.25); for (const w of ws) p.pane(w, -0.2, S5, 2, 2, 0.07); hood(p, S, F5t, c, 17.9, 'bow', { half: 1.05, h: 0.42 }); hood(p, S, F5t, c, 21.55, 'slab', { half: 0.9, h: 0.36, relief: false }); for (const [x, s] of [[0, 1], [L, -1]] as const) for (const [a, b] of [[15.3, 19.3], [19.8, 22.8]]) quoin(p, S, x, a, b, s, { w: 0.75, h: 0.42, d: 0.08 }); p.box(S, 0, L, 19.35, 19.72, 0, 0.2, true); p.box(S, 0, L, 23.35, 23.6, 0, 0.3, true); p.box(S, 0, L, 23.6, 24.2, 0, 0.4, true); p.box(S, 0, L, 24.2, 24.6, 0, 1.0, true); u.done();
    } },
    { edges: [6], L: 1.41, x: [], rows: { 3: { at: [] }, 4: { at: [] } }, draw: () => {} },
    { edges: [5], L: 4.88, x: [2.4], holes: sh5([2.4]), draw: (q, L) => { side5(q, L, [2.4], [true, true]); arch5(q, [2.4]); } }, { edges: [4], L: 0.48, x: [] },
    { edges: [3], L: 11.43, x: F5x, holes: sh5(F5x), draw: (q, L) => { side5(q, L, F5x, [false, false]); arch5(q, F5x); } }, { edges: [2], L: 0.73, x: [] },
    { edges: [1], L: 3.67, x: [1.85], holes: [{ x: 1.85, w: 1.9, lo: -1, hi: 5.2, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0, deep: 0.5 }], draw: (q, L) => { side5(q, L, [1.85], [true, true]); voussoirs(q, F5b, 1.85, 1.9, 5.2, { n: 9, long: 0.55, d: 0.1 }); mask(q, F5b, 1.85, 5.5, 0.16, 0.4); } }, { edges: [0], L: 0.99, x: [] },
  ],
  rows: [...plainRow([[6.1, 10.9, 7.4, 9.5], [10.9, 15.2, 11.75, 13.85]], { w: 1.25, frame: 0.1, sash: [2, 2], sill: false, face: 'joints', course: 0.42, len: 1.4, deep: 0.04 }, [{}, { frame: 0.18, face: 'plain', wall: F5t }]), ...plainRow([[15.2, 19.5, 16.0, 17.9], [19.5, 24.6, 19.9, 21.55]], { lines: [0, 4, 5, 6, 7, 8, 9], w: 1.2, frame: 0.18, sash: [2, 2], sill: false, face: 'plain', wall: F5t })],
  members: [{ is: 'cornice', y: [5.95, 6.4], d: 0.32, under: 'none' }, { is: 'cornice', y: [10.3, 10.95], d: 0.4, under: 'teeth' }, { is: 'cornice', y: [14.95, 15.25], d: 0.22, under: 'none' }, { is: 'cornice', line: [0, 4, 5, 6, 7, 8, 9], y: [19.35, 19.72], d: 0.2, under: 'none' }, { is: 'cornice', line: [0, 4, 5, 6, 7, 8, 9], y: [23.35, 24.6], d: 0.98, under: 'corbels', step: 0.62 }],
});

// ---------------------------------------------------------------- Hegelgasse 19: cream since its restoration, brown windows, bow-shaped hoods; the shop of a bicycle maker in the ashlar below

const COAL: Mat = '#cfc9bd', COAL2: Mat = '#c6c0b3', OLD: Mat = '#cdc7bb', NEW19: Mat = '#cbc6bb', X19 = even(1.42, 22.26, 9), W19: Mat = 'sash#3f322d';
export const He19 = house({
  key: 'he19', house: 'w186463791', photos: ['commons:Hegelgasse19.jpg', 'kartaview:2480196025', 'kartaview:2480196665'], top: 23.25, foot: 5.35, wall: COAL, trim: COAL2, rough: COAL, base: NEW19, sashes: W19, ground: { trim: NEW19, course: 0.5, len: 1.6, deep: 0.03, from: 0.7, to: 4.6, foot: [0.7, 0.08, '#aea89d'] },
  sides: [{ edges: [0], L: 23.68, x: X19, holes: [{ x: X19[4], w: 2.2, lo: -1, hi: 3.75, arch: true, as: 'door', m: OAK, ring: 0.14, deep: 0.4 }, ...X19.filter((_, i) => i !== 4).map((x): Hole => ({ x, w: 1.7, lo: 0.65, hi: 3.55, as: 'shop', kind: 'gift', m: 'metal#2f3032', ring: 0.05 }))], draw: (q, L) => {
    const S = COAL2, c = X19[4]; for (const x of X19) { hood(q, S, COAL, x, 12.6, 'bow', { half: 0.98, h: 0.5 }); hood(q, S, COAL, x, 16.65, 'slab', { half: 0.86, h: 0.3, relief: false }); q.box(S, x - 0.8, x + 0.8, 14.35, 14.5, 0, 0.2, true); for (const s of [-1, 1]) { q.box(S, x + s * 0.68 - 0.1, x + s * 0.68 + 0.1, 14.12, 14.35, 0, 0.14, true); bracket(q, S, x + s * 1.0, 8.75, 9.4, 0, 0.3, 0.22); q.box(S, x + s * 1.0 - 0.13, x + s * 1.0 + 0.13, 5.8, 8.75, 0, 0.05); } }
    voussoirs(q, NEW19, c, 2.2, 3.75, { n: 5, long: 0.6, d: 0.08 }); q.box(NEW19, c - 1.7, c + 1.7, 4.6, 4.8, 0, 0.14, true); letters(q, '#2f3646', 'Trek Bicycle', 1.75, 4.3, 0.42, 0.1, 2.9, 0.06, false); letters(q, '#2f3646', 'Trek Bicycle', L - 1.75, 4.3, 0.42, 0.1, 2.9, 0.06, false);
    q.detail(0.1, () => { for (let v = 0.2; v < L; v += 0.28) q.box(OLD, v - 0.07, v + 0.07, 21.75, 22.1, 0, 0.07); }); eaves(q, L, 23.25, 0.55, 0.4, -0.8, 'metal#6f7475');
  } }],
  rows: plainRow([[5.35, 9.7, 5.85, 8.35], [9.7, 13.95, 10.35, 12.6], [13.95, 18.0, 14.55, 16.65], [18.0, 23.25, 18.35, 20.15]], { w: 1.25, frame: 0.12, sash: [2, 3], sill: false, face: 'joints', course: 0.46, len: 50, deep: 0.016 }, [{}, {}, {}, { wall: OLD, face: 'plain', w: 1.2, frame: 0.1 }]),
  members: [{ is: 'cornice', y: [4.95, 5.4], d: 0.22, under: 'none', m: NEW19 }, { is: 'cornice', y: [9.4, 9.75], d: 0.42, under: 'none' }, { is: 'belt', y: [10.05, 10.2], d: 0.08 }, { is: 'cornice', y: [17.75, 18.1], d: 0.24, under: 'none' }, { is: 'cornice', y: [21.3, 23.25], d: 0.6, under: 'none', m: OLD }],
});

// ---------------------------------------------------------------- Fichtegasse 3 and Schellinggasse 11: the school, yellow with darker mouldings, arches under the eaves

const SCH: Mat = '#d4bf92', SCH2: Mat = '#c2a66e', S11 = even(1.9, 26.5, 8), sashS: Mat = 'sash#d8d6cf';
const school = (q: Part, L: number, xs: number[], o: { flat?: boolean; ends?: [boolean, boolean] } = {}, doors: number[] = []): void => {
  const S = SCH2; for (const [i, x] of xs.entries()) {
    if (o.flat) { q.box(S, x - 0.92, x + 0.92, 11.65, 11.8, 0, 0.3, true); gable(q, S, SCH, x, 11.7, 0.95, 0.42, 0.34); scrolls(q, S, x - 0.7, x + 0.7, 11.32, 0.24); q.box(S, x - 0.95, x + 0.95, 12.6, 12.95, 0, 0.08, true); q.detail(0.1, () => { for (let v = -0.8; v < 0.85; v += 0.2) q.arc(S, x + v, 12.78, 0.03, 0.08, 0.08, 0.11, 0, Math.PI * 2, 7); }); } else { hood(q, S, SCH, x, 10.95, 'gable', { half: 0.98, h: 0.5 }); hood(q, S, SCH, x, 15.85, 'slab', { half: 0.88, h: 0.2, relief: false }); q.box(S, x - 0.88, x + 0.88, 12.8, 12.98, 0, 0.22, true); for (const s of [-1, 1]) q.box(S, x + s * 0.7 - 0.1, x + s * 0.7 + 0.1, 12.6, 12.8, 0, 0.16, true); }
    // arches under the eaves on slim pilasters, green rails
    archway(q, S, x, 1.1, 19.85, { rim: 0.2, d: 0.1, key: 0.22, impost: 0.24 }); trellis(q, x - 0.52, x + 0.52, 17.98, 0.55, 0.05, 'metal#5f8a78'); const n = xs[i + 1]; if (n) for (const s of [-1, 1]) pil(q, SCH, (x + n) / 2 + s * 0.2, 0.24, 17.75, 20.5, 0.07, {}); if (!doors.includes(i)) q.box(S, x - 0.8, x + 0.8, 1.98, 2.12, 0, 0.12, true); q.box(S, x - 0.8, x + 0.8, 5.2, 5.32, 0, 0.09, true);
  }
  for (const [x, s, on] of [[0, 1, (o.ends ?? [true, true])[0]], [L, -1, (o.ends ?? [true, true])[1]]] as const) if (on) for (const [a, b] of [[1.95, 6.6], [8.0, 17.0]]) quoin(q, S, x, a, b, s, { w: 0.85, h: 0.42, d: 0.08 });
  eaves(q, L, 21.85, 0.7, 0.35, -0.8, 'metal#5f6464');
};
const lowS = (xs: number[], doors: number[] = []): Hole[] => [...xs.map((x, i): Hole => (doors.includes(i) ? { x, w: 1.5, lo: -1, hi: 4.9, as: 'door', m: 'sash#3c332c', light: 'glass', ring: 0.12, deep: 0.9 } : { x, w: 1.3, lo: 2.15, hi: 5.1, as: 'sash', m: sashS, ring: 0.1, cols: 2, rows: 3 })), ...xs.filter((_, i) => !doors.includes(i)).map((x): Hole => ({ x, w: 0.8, lo: 0.35, hi: 0.85, as: 'slot', m: DARK, ring: 0 }))];
const edgeS = (edges: number[], L: number, xs: number[], doors: number[] = [], o: Parameters<typeof school>[3] = {}): Side => ({ edges, L, x: xs, holes: lowS(xs, doors), rows: o.flat ? { 1: { frame: 0.14 }, 2: { frame: 0.2 } } : undefined, draw: (q, l) => school(q, l, xs, o, doors) });
export const Fi3 = house({
  key: 'fi3', house: 'w185198110', photos: ['commons:Fichtegasse 3.jpg', 'commons:Fichtegasse 08.JPG', 'commons:Fichtegasse 09.JPG'], top: 21.85, foot: 7.0, wall: SCH, trim: SCH2, rough: SCH, base: SCH, sashes: sashS, ground: { trim: SCH2, course: 0.52, len: 1.9, deep: 0.02, from: 1.85, to: 6.6, foot: [1.1, 0.1, '#c9c6be'] },
  sides: [
    edgeS([6], 28.41, S11, [3, 4]), edgeS([5], 15.65, even(1.8, 13.85, 5)), { edges: [4], L: 0.9, x: [] },
    { ...edgeS([3], 18.52, even(1.7, 16.8, 6), [], { flat: true, ends: [false, false] }), draw: (q, L) => { school(q, L, even(1.7, 16.8, 6), { flat: true, ends: [false, false] }); const c = L / 2; q.box(SCH, c - 2.9, c + 2.9, 21.8, 23.0, -0.6, 0.1, true); q.box(SCH2, c - 3.05, c + 3.05, 23.0, 23.2, -0.7, 0.22, true); q.arc(SCH, c, 23.1, 0, 0.85, -0.4, 0.12, 0, Math.PI, 14); q.arc(SCH2, c, 23.1, 0.72, 0.95, -0.4, 0.24, 0, Math.PI, 14); q.box(SCH2, c - 1.05, c + 1.05, 22.2, 23.1, 0.02, 0.14, true); q.ball(SCH2, [c, 23.2, 0.14], [0.36, 0.46, 0.12], 8); q.box('#b9b5ab', c - 0.42, c + 0.42, 3.3, 5.0, 0, 0.06, true); q.box('#6f6f6d', c - 0.24, c + 0.24, 4.1, 4.75, 0.06, 0.1, true);
      // piers of long and short blocks between the windows of two storeys
      q.detail(0.1, () => { const A = even(1.7, 16.8, 6); for (const [i, x] of A.slice(1).entries()) for (let k = 0; k < 21; k++) { const w = k % 2 ? 0.24 : 0.31, m = (x + A[i]) / 2; q.box(SCH, m - w, m + w, 8.12 + k * 0.42, 8.5 + k * 0.42, 0, 0.055, true); } }); } }, { edges: [2], L: 0.72, x: [] },
    edgeS([1], 15.98, even(1.9, 14.1, 5)), edgeS([0], 26.37, even(1.8, 24.55, 8), [3]),
  ],
  rows: plainRow([[7.0, 12.55, 8.15, 10.95], [12.55, 17.6, 13.1, 15.85], [17.6, 21.85, 17.95, 19.85]], { w: 1.3, frame: 0.16, sash: [2, 3], sill: false }, [{}, {}, { arch: true, w: 1.1, frame: 0, sash: [2, 2] }]),
  members: [{ is: 'belt', y: [1.75, 1.92], d: 0.12 }, { is: 'cornice', y: [6.55, 7.4], d: 0.42, under: 'none' }, { is: 'belt', y: [7.95, 8.1], d: 0.14 }, { is: 'cornice', y: [17.2, 17.7], d: 0.32, under: 'none' }, { is: 'cornice', y: [20.7, 21.85], d: 0.8, under: 'teeth' }],
});

// ---------------------------------------------------------------- Hegelgasse 7 with Johannesgasse 29: cream ashlar, bow-shaped hoods on every second window and wreaths between them, leafy pilasters, slats of steel round the new roof

const KR: Mat = '#d4cab0', KR2: Mat = '#dbd2ba', K1: Mat = 'sash#d2cfc5', TOP7 = 25.6;
const slats = (q: Part, a: number, b: number): void => { q.box('#3b4148', a, b, 25.6, 29.75, -0.35, 0.03, true); for (let y = 26.0; y < 29.75; y += 0.42) q.box('metal#4a525a', a, b, y, y + 0.06, 0.03, 0.42 - (y - 26) * 0.06, true); };
const side7h = (q: Part, L: number, xs: number[], o: { bows: number[]; pil?: boolean; roof?: boolean; ends?: [boolean, boolean] }): void => {
  const S = KR2; for (const [i, x] of xs.entries()) { const b = o.bows.includes(i);
    if (b) { hood(q, S, KR, x, 14.1, 'bow', { half: 1.08, h: 0.45, out: 0.5 }); for (const s of [-1, 1]) { pil(q, S, x + s * 0.88, 0.26, 11.65, 14.15, 0.14, { leafy: true }); } } else { q.box(S, x - 0.85, x + 0.85, 14.22, 14.4, 0, 0.18, true); q.detail(0.1, () => { q.arc(S, x, 15.35, 0.22, 0.36, 0, 0.13, 0, Math.PI * 2, 12); for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; q.ball(S, [x + Math.cos(a) * 0.3, 15.35 + Math.sin(a) * 0.3, 0.12], [0.09, 0.09, 0.07], 5); } scrolls(q, S, x - 0.75, x + 0.75, 14.72, 0.26); }); }
    q.balustrade(S, x - 0.62, x + 0.62, 11.05, 0.58, 0.06, 0.24, 0.2); q.box(S, x - 0.82, x + 0.82, 11.62, 11.74, 0, 0.16, true); for (const s of [-1, 1]) q.box(S, x + s * 0.68 - 0.1, x + s * 0.68 + 0.1, 16.05, 16.3, 0, 0.16, true); q.box(S, x - 0.84, x + 0.84, 16.3, 16.42, 0, 0.22, true); q.box(S, x - 0.85, x + 0.85, 18.95, 19.15, 0, 0.26, true);
    q.box(S, x - 0.7, x + 0.7, 23.05, 23.2, 0, 0.14, true); q.prism(S, [[x - 0.14, 22.8], [x + 0.14, 22.8], [x + 0.2, 23.3], [x - 0.2, 23.3]], 0, 0.18); const n = xs[i + 1];
    if (o.pil !== false && n) { pil(q, S, (x + n) / 2, 0.62, 11.0, 19.6, 0.1, { leafy: true }); q.detail(0.1, () => stucco(q, S, (x + n) / 2, 18.6, 0.4)); } }
  const [a, b] = o.ends ?? [false, false]; if (a) pil(q, S, 0.42, 0.72, 11.0, 19.6, 0.1, { leafy: true }); if (b) pil(q, S, L - 0.42, 0.72, 11.0, 19.6, 0.1, { leafy: true }); if (o.roof !== false) slats(q, 0, L); q.box('metal#777d80', 0, L, TOP7, TOP7 + 0.08, -0.2, 0.95, true);
};
const low7h = (q: Part, xs: number[], w = 1.75): void => { for (const x of xs) { voussoirs(q, KR2, x, w, 4.75, { n: 9, long: 0.5, d: 0.08 }); scrolls(q, KR2, x - 0.3, x + 0.3, 5.2, 0.3); for (const s of [-1, 1]) q.box(KR2, x + s * (w / 2 + 0.2) - 0.22, x + s * (w / 2 + 0.2) + 0.22, 3.6, 3.85, 0, 0.13, true); } };
const look7 = { photos: ['commons:Hegelgasse7.jpg', 'commons:Wien 01 Hegelgasse a.jpg', 'kartaview:2476097769'], top: TOP7, foot: 6.4, wall: KR, trim: KR2, rough: KR, base: KR, sashes: K1, ground: { course: 0.42, len: 1.6, deep: 0.08, from: 0.75, to: 6.1, foot: [0.75, 0.12, '#b9b09a'] as [number, number, Mat] } } satisfies Partial<House>;
const rows7h: House['rows'] = plainRow([[6.4, 10.95, 6.95, 9.3], [10.95, 15.95, 11.75, 14.1], [15.95, 20.6, 16.45, 18.85], [20.6, 25.6, 21.1, 23.0]], { w: 1.25, frame: 0.12, sash: [2, 2], sill: false, face: 'joints', course: 0.44, len: 1.5, deep: 0.018 }, [{ deep: 0.08, course: 0.42, frame: 0.06 }, { frame: 0.14 }, { frame: 0.16 }, { frame: 0.18, w: 1.2 }]);
const mem7: House['members'] = [{ is: 'cornice', y: [6.2, 6.6], d: 0.22, under: 'none' }, { is: 'cornice', y: [10.2, 11.0], d: 0.46, under: 'corbels', step: 0.52 }, { is: 'cornice', y: [19.6, 20.65], d: 0.38, under: 'teeth' }, { is: 'cornice', y: [24.0, 25.6], d: 0.95, under: 'corbels', step: 0.6 }];
const J29 = [1.85, 5.0, 8.15], J29b = [1.7, 5.0, 8.3, 11.75], P7 = [1.75, 4.5], M7 = even(1.55, 17.85, 7), ar7 = (xs: number[], kind: Hole['kind'], m: Mat = 'sash#2f2b28'): Hole[] => arches(xs, 1.75, 4.75, { kind, m, lo: 0.55 });
export const He7a = house({
  ...look7, key: 'he7a', house: 'context-281', atticTrim: [0, 1], rows: rows7h, members: mem7,
  sides: [
    { edges: [0], L: 6.17, x: P7, holes: ar7(P7, 'books'), draw: (q, L) => { side7h(q, L, P7, { bows: [0, 1], ends: [true, true] }); low7h(q, P7); } },
    { edges: [4], L: 6.24, x: P7, holes: ar7(P7, 'art'), draw: (q, L) => { side7h(q, L, P7, { bows: [0, 1], ends: [true, true] }); low7h(q, P7); q.box('#e6e2d6', 3.75, 5.25, 3.0, 3.4, -0.1, -0.06, true); letters(q, '#3a3b3a', 'GALERIE LINDENGRÜN', 4.5, 3.2, 0.13, -0.055, 1.4, 0.01, false); } },
    { edges: [5], L: 9.98, x: J29, holes: ar7(J29, 'art'), draw: (q, L) => { side7h(q, L, J29, { bows: [0, 2], ends: [true, false] }); low7h(q, J29); } },
  ],
});
export const He7 = house({
  ...look7, key: 'he7', house: 'context-285', atticTrim: [0], rows: rows7h, members: mem7,
  sides: [{ edges: [0, 1], L: 19.38, x: M7, holes: [...ar7(M7.filter((_, i) => i !== 2), 'books'), { x: M7[2], w: 1.9, lo: -1, hi: 4.75, arch: true, as: 'door', m: OAK, light: 'glass', ring: 0, deep: 0.5 }], draw: (q, L) => { side7h(q, L, M7, { bows: [0, 1, 2, 3, 4, 5, 6], pil: false }); low7h(q, M7.filter((_, i) => i !== 2)); low7h(q, [M7[2]], 1.9); q.box('#efeadd', 9.4, 12.0, 5.35, 5.8, 0.08, 0.14, true); letters(q, '#5c2f26', 'MUSIKHAUS LAIMER', 10.7, 5.58, 0.24, 0.145, 2.4, 0.015, true); } }],
});
export const Jo29 = house({
  ...look7, key: 'jo29', house: 'context-322', rows: rows7h, members: mem7,
  sides: [{ edges: [1], L: 13.85, x: J29b, holes: [{ x: 1.45, w: 1.5, lo: -1, hi: 2.9, as: 'glazed', kind: 'bank', m: 'metal#22314c', ring: 0 }, ...ar7(J29b.slice(1), 'home')], draw: (q, L) => {
    side7h(q, L, J29b, { bows: [1, 3], roof: false, ends: [false, true] }); low7h(q, J29b.slice(1)); eaves(q, L, 25.66, 0.8, 0.5, -0.8, 'metal#6d7478');
    // screen of dark blue glass before two storeys
    q.box('glass#1c2742', 0.12, 3.55, 2.95, 11.0, 0.16, 0.24, true); q.box('glass#1c2742', 0.12, 0.68, -0.05, 2.95, 0.16, 0.24, true); q.box('glass#1c2742', 2.22, 3.55, -0.05, 2.95, 0.16, 0.24, true); for (const y of [2.95, 5.6, 8.3]) q.box('metal#3a4560', 0.12, 3.55, y - 0.015, y + 0.015, 0.24, 0.255); q.box('metal#3a4560', 1.82, 1.85, 2.95, 11.0, 0.24, 0.255); letters(q, '#e9e9ea', 'Steiermärkische', 1.8, 8.05, 0.3, 0.25, 2.8, 0.02, false); letters(q, '#e9e9ea', 'SPARKASSE', 1.8, 7.5, 0.46, 0.25, 2.9, 0.02, false);
    q.box('#e8e4d8', 7.4, 9.2, 3.0, 3.42, -0.1, -0.06, true); letters(q, '#2e3436', 'COCO-MAT', 8.3, 3.21, 0.22, -0.055, 1.5, 0.01, false);
  } }],
});

// ---------------------------------------------------------------- Hegelgasse 21 and Schwarzenbergstraße 9: smooth pale grey of the 1910s over a storey of bulging ashlar, small reliefs, a gable to the avenue

const G21: Mat = '#c6c3c1', G21b: Mat = '#cdcac8', S21: Mat = 'sash#d6d6d2', H21 = [1.75, 5.35, 7.95, 10.55, 13.15, 15.75, 18.95], Z9 = [2.2, 5.3, 8.4];
const front21 = (q: Part, L: number, xs: number[], ends: Array<[number, number]>): void => {
  const S = G21b; for (const [i, x] of xs.entries()) {
    q.box(S, x - 0.75, x + 0.75, 13.72, 13.88, 0, 0.2, true); q.arc(S, x, 16.45, 0.62, 0.7, 0, 0.05, 0, Math.PI, 14); q.detail(0.1, () => { q.ball(S, [x, 16.62, 0.04], [0.18, 0.12, 0.06], 7); for (const s of [-1, 1]) q.ball(S, [x + s * 0.22, 16.56, 0.03], [0.1, 0.07, 0.05], 6); }); q.box(S, x - 0.68, x + 0.68, 18.32, 18.42, 0, 0.1, true); q.box(S, x - 0.68, x + 0.68, 22.5, 22.62, 0, 0.12, true); q.box(S, x - 0.7, x + 0.7, 9.38, 9.5, 0, 0.1, true); q.box(S, x - 0.7, x + 0.7, 5.02, 5.16, 0, 0.16, true);
    // a small relief over each window of the main storey: figure, vase or fruit by turns
    q.detail(0.1, () => { if (i % 3 === 0) stucco(q, S, x, 12.75, 0.62); else { q.ball(S, [x, 13.05, 0.05], [0.09, 0.11, 0.08], 7); q.ball(S, [x, 12.75, 0.04], [0.13, 0.22, 0.08], 7); for (const s of [-1, 1]) { q.limb(S, [x + s * 0.06, 12.6, 0.05], [x + s * (i % 2 ? 0.14 : 0.05), 12.28, 0.05], 0.05, 0.03, 5); q.limb(S, [x + s * 0.1, 12.88, 0.05], [x + s * 0.26, 12.72 + (i % 2 ? 0.25 : 0), 0.05], 0.035, 0.025, 5); } } });
    const n = xs[i + 1]; if (n && n - x < 3.3) { const c = (x + n) / 2; q.detail(0.1, () => { q.lathe(S, [[0.02, 23.15], [0.1, 23.2], [0.16, 23.5], [0.07, 23.68], [0.14, 23.8]], c, 0.02, 8); for (const s of [-1, 1]) q.ball(S, [c + s * 0.16, 23.95, 0.05], [0.14, 0.12, 0.08], 6); q.ball(S, [c, 24.05, 0.05], [0.12, 0.14, 0.09], 6); }); }
  }
  // strips of narrow ashlar at the ends
  for (const [a, b] of ends) for (const [y0, y1] of [[9.05, 17.3], [17.7, 21.6], [22.35, 25.4]]) for (let y = y0; y < y1 - 0.3; y += 0.44) q.box(G21, a, b, y, y + 0.37, 0, 0.055, true);
};
const swell21 = (q: Part, from: number, L: number, xs: number[]): void => { let y = 4.45; for (let k = 0; k < 6; k++, y += 0.65) { let a = from; for (const x of [...xs, L + 0.72]) { const b = x - 0.72; if (y < 4.95 || y > 7.5) { q.box(G21, from, L, y + 0.04, y + 0.61, 0, 0.1, true); break; } if (b - a > 0.2) { q.box(G21, a, b, y + 0.04, y + 0.61, 0, 0.1, true); q.quad(G21, [a + 0.05, y + 0.14, 0.17], [b - 0.05, y + 0.14, 0.17], [b - 0.05, y + 0.51, 0.17], [a + 0.05, y + 0.51, 0.17]); q.quad(G21, [a, y + 0.05, 0.1], [b, y + 0.05, 0.1], [b - 0.05, y + 0.14, 0.17], [a + 0.05, y + 0.14, 0.17]); q.quad(G21, [a + 0.05, y + 0.51, 0.17], [b - 0.05, y + 0.51, 0.17], [b, y + 0.6, 0.1], [a, y + 0.6, 0.1]); } a = x + 0.72; } } };
const shops21 = (xs: number[], w: number): Hole[] => xs.map((x) => ({ x, w, lo: 0.45, hi: 3.5, as: 'shop', kind: 'home', m: 'metal#33373a', ring: 0.08 }));
export const He21 = house({
  key: 'he21', house: 'r2509767', photos: ['commons:Hegelgasse21.jpg', 'kartaview:2480194313'], top: 26.7, foot: 4.35, wall: G21, trim: G21b, rough: G21, base: '#bab7b2', sashes: S21, ground: { trim: '#c2bfba', course: 0, foot: [0.45, 0.08, '#8f8d89'] },
  sides: [
    { edges: [1], L: 20.64, x: H21, holes: [...shops21([1.75, 7.95, 10.55, 13.15, 15.75, 18.95], 1.7), { x: 5.35, w: 1.7, lo: -1, hi: 3.3, as: 'door', m: OAK, light: 'glass', ring: 0.14 }], fore: [[0, 3.4, 0.12, 0], [17.3, 20.64, 0.12, 0]], draw: (q, L) => { front21(q, L, H21.slice(1, 6), []); for (const [a, b] of [[0, 3.4], [17.3, L]]) { const p = new PartOf(q, 0.12); swell21(p.q, a, b, [a ? H21[6] : H21[0]]); front21(p.q, L, [a ? H21[6] : H21[0]], a ? [[a, a + 0.75], [b - 0.8, b]] : [[a, a + 0.8], [b - 0.75, b]]); p.done(); } swell21(q, 3.4, 17.3, H21.slice(1, 6)); eaves(q, L, 26.72, 0.55, 0.35, -0.8, 'metal#7c868a'); } },
    { edges: [0], L: 10.6, x: Z9, holes: [...shops21([2.2, 8.4], 2.0), { x: 5.3, w: 2.0, lo: -1, hi: 3.4, as: 'glazed', kind: 'home', m: 'metal#33373a', ring: 0.12 }], draw: (q, L) => {
      const S = G21b; front21(q, L, Z9, [[0, 0.85], [L - 0.85, L]]); swell21(q, 0, L, Z9); for (const x of [3.75, 6.85]) { q.arc(S, x, 20.0, 0.3, 0.4, 0, 0.1, 0, Math.PI, 12); for (const s of [-1, 1]) q.box(S, x + s * 0.35 - 0.05, x + s * 0.35 + 0.05, 18.9, 20.0, 0, 0.1); q.box(DARK, x - 0.3, x + 0.3, 18.9, 20.0, 0, 0.012); q.arc(DARK, x, 20.0, 0, 0.3, 0, 0.012, 0, Math.PI, 10); q.lathe(S, [[0.04, 18.45], [0.2, 18.72], [0.36, 18.82], [0.36, 18.9]], x, 0.03, 10); vase(q, S, x, 18.9, 0.16, 0.85); }
      // gable with a round window between branches
      q.prism(G21, [[0, 26.68], [L, 26.68], [L / 2, 28.9]], -0.4, 0.02); for (const s of [0, 1]) { const A: [number, number] = s ? [L + 0.35, 26.75] : [-0.35, 26.75], B: [number, number] = [L / 2, 29.12]; const lo = s ? [A, B, [B[0], B[1] - 0.34], [A[0], A[1] - 0.32]] : [[A[0], A[1] - 0.32], [B[0], B[1] - 0.34], B, A]; q.prism(S, lo as Array<[number, number]>, -0.4, 0.45); }
      const c = L / 2; q.arc(S, c, 27.62, 0.36, 0.5, 0, 0.12, 0, Math.PI * 2, 18); q.arc('glass#2c3a42', c, 27.62, 0, 0.36, 0, 0.03, 0, Math.PI * 2, 16); q.detail(0.1, () => { for (const s of [-1, 1]) for (let k = 0; k < 6; k++) q.ball(S, [c + s * (0.66 + k * 0.2), 27.72 - k * 0.12 + (k % 2) * 0.1, 0.05], [0.14, 0.1, 0.07], 6); }); eaves(q, L, 26.72, 0.4, 0.2, -0.3, 'metal#7c868a');
    } },
  ],
  rows: plainRow([[4.35, 8.95, 5.2, 7.45], [8.95, 13.4, 9.55, 11.95], [13.4, 17.6, 13.95, 16.1], [17.6, 22.2, 18.45, 20.3], [22.2, 26.7, 22.65, 24.45]], { w: 1.25, frame: 0.07, sash: [2, 3], sill: false }, [{ frame: 0.1 }]),
  members: [{ is: 'cornice', y: [4.05, 4.4], d: 0.16, under: 'none' }, { is: 'cornice', y: [8.4, 8.95], d: 0.3, under: 'none' }, { is: 'cornice', y: [21.75, 22.2], d: 0.3, under: 'none' }, { is: 'cornice', y: [25.5, 26.7], d: 0.55, under: 'none' }],
});

// ---------------------------------------------------------------- Hegelgasse 17: three parts, the ends with a lunette, balconies and herms, five axes with gables between them

const E17: Mat = '#ccc7bc', E17b: Mat = '#d2cdc3', S17: Mat = 'sash#3d302b', M17 = even(1.45, 11.94, 5);
/** half-round light with a grille of iron rays */
const rays = (q: Part, x: number, y: number, r: number, z = -0.12): void => { q.arc(DARK, x, y, 0, r, z - 0.06, z - 0.03, 0, Math.PI, 16); q.detail(0.07, () => { for (const a of [0.3, 0.62]) q.arc(IRON17, x, y, r * a - 0.02, r * a + 0.02, z, z + 0.03, 0, Math.PI, 14); for (let k = 0; k <= 8; k++) { const t = (Math.PI * k) / 8; q.limb(IRON17, [x + Math.cos(t) * r * 0.3, y + Math.sin(t) * r * 0.3, z + 0.02], [x + Math.cos(t) * r * 0.97, y + Math.sin(t) * r * 0.97, z + 0.02], 0.016, 0.016, 4); } }); }, IRON17: Mat = 'iron#4b4038';
const bay17 = (q: Part, x: number): void => { hood(q, E17b, E17, x, 14.1, 'gable', { half: 0.98, h: 0.36, relief: false }); hood(q, E17b, E17, x, 18.1, 'bow', { half: 0.95, h: 0.36, relief: false }); q.box(E17b, x - 0.85, x + 0.85, 15.95, 16.1, 0, 0.2, true); q.box(E17b, x - 0.85, x + 0.85, 11.75, 11.9, 0, 0.16, true); archway(q, E17b, x, 1.1, 21.7, { rim: 0.18, d: 0.09, key: 0.2, impost: 0.22 }); q.box(E17b, x - 0.8, x + 0.8, 19.75, 19.9, 0, 0.16, true); q.box(E17b, x - 0.75, x + 0.75, 7.02, 7.15, 0, 0.14, true); };
const top17 = (q: Part, L: number, xs: number[]): void => { q.detail(0.1, () => { for (let k = 0; k + 1 < xs.length; k++) stucco(q, E17b, (xs[k] + xs[k + 1]) / 2, 21.4, 0.62); for (let v = 0.4; v < L; v += 0.8) q.ball(E17b, [v, 23.1, 0.03], [0.24, 0.13, 0.07], 7); }); eaves(q, L, 25.95, 0.95, 0.45, -0.8, 'metal#777c7d'); };
const end17 = (q: Part, L: number): void => {
  const S = E17b, c = L / 2; top17(q, L, []); voussoirs(q, S, c, 2.1, 5.35, { n: 9, long: 0.5, d: 0.09 }); rays(q, c, 4.3, 1.02); bracket(q, S, c, 5.3, 6.35, 0, 0.6, 0.42); for (const s of [-1, 1]) bracket(q, S, c + s * 1.55, 5.6, 6.35, 0, 0.62, 0.34);
  q.box(S, c - 1.95, c + 1.95, 6.35, 6.6, 0, 0.78, true); q.balustrade(S, c - 1.35, c + 1.35, 6.62, 0.72, 0.65, 0.24, 0.2); for (const s of [-1, 1]) q.box(S, c + s * 1.62 - 0.27, c + s * 1.62 + 0.27, 6.6, 7.36, 0, 0.76, true); q.box(S, c - 1.95, c + 1.95, 7.34, 7.46, 0, 0.8, true);
  for (const s of [-1, 1]) { pil(q, S, c + s * 1.18, 0.4, 7.46, 10.0, 0.16, {}); quoin(q, S, s < 0 ? 0 : L, 4.3, 6.3, s < 0 ? 1 : -1, { w: 0.85, h: 0.42, d: 0.09 }); quoin(q, S, s < 0 ? 0 : L, 6.95, 10.1, s < 0 ? 1 : -1, { w: 0.85, h: 0.42, d: 0.09 }); pil(q, S, s < 0 ? 0.42 : L - 0.42, 0.6, 11.4, 19.4, 0.12, { leafy: true }); }
  // balcony of the main storey on two scrolls
  for (const s of [-1, 1]) bracket(q, S, c + s * 1.3, 10.05, 10.95, 0, 0.85, 0.36); q.box(S, c - 1.75, c + 1.75, 10.95, 11.2, 0, 1.05, true); q.balustrade(S, c - 1.35, c + 1.35, 11.22, 0.75, 0.9, 0.24, 0.2); for (const s of [-1, 1]) { q.box(S, c + s * 1.56 - 0.2, c + s * 1.56 + 0.2, 11.2, 12.02, 0.76, 1.04, true); q.box(S, c + s * 1.56 - 0.1, c + s * 1.56 + 0.1, 11.2, 11.95, 0, 0.78); } q.box(S, c - 1.76, c + 1.76, 11.98, 12.08, 0.76, 1.06, true);
  // window of the second storey: two herms carry a gable, flower boxes on the ledge
  q.box(S, c - 1.45, c + 1.45, 14.35, 14.6, 0, 0.4, true); q.box(S, c - 1.6, c + 1.6, 15.25, 15.5, 0, 0.62, true); for (const s of [-1, 1]) { bracket(q, S, c + s * 1.15, 14.6, 15.25, 0, 0.5, 0.26); q.box(S, c + s * 1.12 - 0.24, c + s * 1.12 + 0.24, 15.5, 15.95, 0, 0.46, true); caryatid(q, S, c + s * 1.12, 15.95, 0.22, 1.95, 0, s as 1 | -1); q.box(S, c + s * 1.12 - 0.24, c + s * 1.12 + 0.24, 17.95, 18.3, 0, 0.5, true); } q.box(S, c - 1.45, c + 1.45, 18.3, 18.5, 0, 0.56, true); gable(q, S, E17, c, 18.5, 1.55, 0.7, 0.62); mask(q, S, c, 18.85, 0.52, 0.3);
  for (const s of [-1, 1]) archway(q, S, c + s * 0.72, 0.9, 21.7, { rim: 0.15, d: 0.09, key: 0.18, impost: 0.2 });
};
const LUN = { w: 2.1, lo: 4.3, hi: 5.35, arch: true, frame: 0, sash: [1, 1] as [number, number] };
export const He17 = house({
  key: 'he17', house: 'w186463790', photos: ['kartaview:2480196665', 'kartaview:2480197129', 'kartaview:2480197593'], top: 25.95, foot: 3.75, wall: E17, trim: E17b, rough: E17, base: E17, sashes: S17, ground: { course: 0, foot: [0.35, 0.06, '#bbb6ab'] },
  sides: [
    { edges: [5], L: 4.9, x: [2.45], holes: [{ x: 2.45, w: 1.5, lo: -1, hi: 2.95, as: 'glazed', kind: 'cafe', m: 'sash#5a3a26', ring: 0.06 }], rows: { 1: LUN, 2: { w: 1.5, sash: [2, 2], frame: 0 }, 3: { w: 1.45, frame: 0.12 }, 4: { w: 1.45, frame: 0 }, 5: { at: [1.73 / 4.9, 3.17 / 4.9], w: 0.9 } }, draw: (q, L) => { end17(q, L); for (const s of [-1, 1]) q.detail(0.1, () => { for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + (k * Math.PI) / 2; q.arc('metal#3c2f2a', 2.45 + s * 1.35 + Math.cos(a) * 0.2, 2.1 + Math.sin(a) * 0.2, 0.14, 0.18, 0.03, 0.07, 0, Math.PI * 2, 14); } }); } }, { edges: [4], L: 0.76, x: [] },
    { edges: [3], L: 13.39, x: M17, holes: [{ x: 2.6, w: 3.6, lo: 0.1, hi: 3.2, as: 'shop', kind: 'cafe', m: 'sash#5a3a26', ring: 0 }, { x: 10.79, w: 3.6, lo: 0.1, hi: 3.2, as: 'shop', kind: 'restaurant', m: 'metal#47474a', ring: 0 }, { x: M17[2], w: 1.9, lo: -1, hi: 3.6, as: 'door', m: OAK, ring: 0, deep: 0.45 }], rows: { 1: { bays: { 2: { ...LUN, w: 1.9 } } } }, draw: (q, L) => {
      const S = E17b, c = M17[2]; for (const x of M17) bay17(q, x); top17(q, L, M17); voussoirs(q, S, c, 1.9, 5.3, { n: 9, long: 0.45, d: 0.09 }); rays(q, c, 4.4, 0.92, -0.1); for (const s of [-1, 1]) q.box(S, c + s * 1.17 - 0.2, c + s * 1.17 + 0.2, 0.35, 3.72, 0, 0.12, true); for (const s of [-1, 1]) { bracket(q, S, c + s * 1.35, 5.35, 6.35, 0, 0.8, 0.4); q.box(S, c + s * 1.75 - 0.17, c + s * 1.75 + 0.17, 6.6, 7.5, 0.72, 1.02, true); } q.box(S, c - 1.95, c + 1.95, 6.35, 6.6, 0, 1.05, true); q.balustrade(S, c - 1.58, c + 1.58, 6.62, 0.76, 0.87, 0.24, 0.2); q.box(S, c - 1.95, c + 1.95, 7.42, 7.54, 0.7, 1.04, true); for (const s of [-1, 1]) q.box(S, c + s * 1.83 - 0.1, c + s * 1.83 + 0.1, 6.6, 7.42, 0, 0.74, true);
      letters(q, '#d9d6cf', 'BORBONE', 2.2, 0.75, 0.16, -0.05, 1.1, 0.01, false);
    } }, { edges: [2], L: 0.71, x: [] },
    { edges: [1], L: 5.37, x: [2.68], holes: [{ x: 2.0, w: 1.3, lo: -1, hi: 2.75, as: 'glazed', kind: 'restaurant', m: 'sash#7d5c3c', ring: 0.05 }], rows: { 1: LUN, 2: { w: 1.5, sash: [2, 2], frame: 0 }, 3: { w: 1.45, frame: 0.12 }, 4: { w: 1.45, frame: 0 }, 5: { at: [1.96 / 5.37, 3.4 / 5.37], w: 0.9 } }, draw: (q, L) => { end17(q, L); q.box('#1f4a3a', 3.28, 3.34, 2.65, 3.75, 0.15, 1.05, true); q.limb(DARK, [3.31, 3.78, 0], [3.31, 3.78, 1.05], 0.02, 0.02, 5); for (const [u, d] of [[3.279, -1], [3.341, 1]] as const) { q.detail(0.06, () => { for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; q.ball('#c9a44c', [u + d * 0.004, 3.32 + Math.sin(a) * 0.15, 0.6 + Math.cos(a) * 0.15], [0.006, 0.07, 0.07], 5); } }); q.box('#d8cfae', Math.min(u, u + d * 0.006), Math.max(u, u + d * 0.006), 2.86, 2.94, 0.33, 0.87); } letters(q, '#d8cfae', 'PHO SAI GON', 3.95, 3.0, 0.2, 0.02, 1.35, 0.02, false); } },
  ],
  rows: plainRow([[3.75, 6.4, 4.2, 5.65], [6.4, 11.1, 7.2, 9.35], [11.1, 15.3, 11.95, 14.1], [15.3, 19.5, 16.15, 18.1], [19.5, 25.95, 19.95, 21.7]], { w: 1.2, frame: 0.16, sash: [2, 2], sill: false }, [{ w: 1.35, sash: [2, 1], face: 'joints', course: 0.42, len: 1.4, deep: 0.08, frame: 0.08 }, { face: 'joints', course: 0.42, len: 1.4, deep: 0.07, frame: 0.12 }, {}, {}, { arch: true, w: 1.1, frame: 0 }]),
  members: [{ is: 'cornice', y: [3.62, 3.88], d: 0.16, under: 'none' }, { is: 'cornice', y: [6.05, 6.5], d: 0.24, under: 'none' }, { is: 'cornice', y: [10.2, 11.15], d: 0.48, under: 'corbels', step: 0.42 }, { is: 'belt', y: [19.4, 19.62], d: 0.12 }, { is: 'cornice', y: [24.0, 25.95], d: 0.98, under: 'corbels', step: 0.55 }],
});

// ---------------------------------------------------------------- Hegelgasse 15: grey, slabs on consoles under the main storey, its hoods bow-shaped, a flat-arched window in the middle of the ground floor

const G15: Mat = '#b5b3b1', G15b: Mat = '#aba9a8', L15: Mat = '#bfbfc1', S15: Mat = 'sash#6b6a63', S15b: Mat = 'sash#cfcdc4', X15 = even(1.7, 23.4, 9);
export const He15 = house({
  key: 'he15', house: 'w186463783', photos: ['kartaview:2480198121', 'kartaview:2480198553', 'kartaview:2480198873'], top: 24.6, foot: 4.95, wall: G15, trim: G15b, rough: G15, base: L15, sashes: S15, ground: { trim: L15, course: 0.46, len: 60, deep: 0.05, from: 0.95, to: 4.25, foot: [0.95, 0.1, '#94928f'] },
  sides: [{ edges: [0], L: 25.1, x: X15, holes: X15.map((x, i): Hole => (i === 1 ? { x, w: 1.35, lo: -1, hi: 3.55, as: 'door', m: 'sash#c9c8c2', light: 'glass', ring: 0.05, deep: 0.3 } : { x, w: i === 4 ? 1.35 : 1.3, lo: 1.2, hi: i === 4 ? 3.75 : 3.6, as: 'sash', m: S15b, ring: i === 4 ? 0.14 : 0.05, cols: 2, rows: 2, ...(i === 4 ? { rise: 0.18 } : {}) })), draw: (q, L) => {
    const S = G15b; for (const [i, x] of X15.entries()) {
      field(q, L15, x - 0.85, x + 0.85, 5.2, 5.75, 0.05, 0.06); for (const s of [-1, 1]) { q.box(S, x + s * 0.92 - 0.13, x + s * 0.92 + 0.13, 6.0, 8.6, 0, 0.06); q.box(S, x + s * 0.92 - 0.17, x + s * 0.92 + 0.17, 8.42, 8.56, 0, 0.1, true); bracket(q, S, x + s * 0.92, 8.65, 9.35, 0, 0.42, 0.24); } q.box(S, x - 1.12, x + 1.12, 9.35, 9.55, 0, 0.5, true); q.box(S, x - 1.18, x + 1.18, 9.55, 9.72, 0, 0.58, true); q.box(S, x - 0.95, x + 0.95, 9.72, 10.4, 0, 0.14, true); field(q, S, x - 0.8, x + 0.8, 9.82, 10.3, 0.18, 0.06);
      hood(q, S, G15, x, 12.8, 'bow', { half: 0.95, h: 0.34, relief: false }); hood(q, S, G15, x, 17.0, 'slab', { half: 0.88, h: 0.28, relief: false }); q.box(S, x - 0.82, x + 0.82, 14.7, 14.85, 0, 0.2, true); for (const s of [-1, 1]) q.box(S, x + s * 0.66 - 0.1, x + s * 0.66 + 0.1, 14.45, 14.7, 0, 0.13, true); q.box(S, x - 0.78, x + 0.78, 18.75, 18.88, 0, 0.13, true); field(q, S, x - 0.62, x + 0.62, 21.25, 21.6, 0.05, 0.05);
      // wedge-shaped top course over each window of the ground floor
      if (i !== 4) { q.prism(L15, [[x - 0.72, 3.68], [x + 0.72, 3.68], [x + 0.95, 4.2], [x - 0.95, 4.2]], 0, 0.1); q.box(DARK, x - 0.36, x + 0.36, 0.35, 0.75, 0.09, 0.105); } else { for (const s of [-1, 1]) q.box(L15, x + s * 0.98 - 0.14, x + s * 0.98 + 0.14, 0.95, 3.5, 0, 0.12, true); q.prism(L15, [[x - 1.2, 3.72], [x - 0.75, 3.98], [x, 4.1], [x + 0.75, 3.98], [x + 1.2, 3.72], [x + 1.2, 3.9], [x + 0.75, 4.16], [x, 4.28], [x - 0.75, 4.16], [x - 1.2, 3.9]], 0, 0.26); bracket(q, L15, x, 4.1, 4.95, 0, 0.32, 0.3); q.box('#94928f', x - 0.95, x + 0.95, 0.95, 1.15, 0, 0.2, true); }
    }
    eaves(q, L, 24.62, 0.85, 0.4, -0.8, 'metal#7d8283');
  } }],
  rows: plainRow([[4.95, 10.4, 6.0, 8.35], [10.4, 14.3, 10.55, 12.8], [14.3, 18.6, 14.9, 17.0], [18.6, 24.6, 18.95, 20.6]], { w: 1.25, frame: 0.13, sash: [2, 3], sill: false, face: 'joints', course: 0.48, len: 60, deep: 0.018 }, [{}, {}, {}, { sash: [2, 2], w: 1.2 }]),
  members: [{ is: 'cornice', y: [4.4, 5.0], d: 0.34, under: 'none', m: L15 }, { is: 'belt', y: [5.85, 5.98], d: 0.13 }, { is: 'belt', y: [18.2, 18.45], d: 0.12 }, { is: 'cornice', y: [22.3, 24.6], d: 0.95, under: 'corbels', step: 0.58 }],
});

// ---------------------------------------------------------------- Hegelgasse 13 and Fichtegasse 6: ochre, the ground floor of the 1920s with wedge-shaped piers and a corner door in folds of plaster, balls on its jambs

const O13: Mat = '#c9ab80', O13b: Mat = '#c3a274', O13l: Mat = '#bf9f75', S13: Mat = 'sash#5f5a50', D13: Mat = 'metal#2c2a28', FX = [...even(1.45, 19.0, 7), 22.55], HX = [1.9, ...even(5.15, 32.3, 11)];
const front13 = (q: Part, L: number, xs: number[]): void => { const S = O13b; for (const x of xs) {
  field(q, S, x - 0.62, x + 0.62, 5.62, 6.02, 0.05, 0.06); for (const s of [-1, 1]) for (let y = 6.35; y < 8.7; y += 0.5) q.box(S, x + s * 1.08 - 0.22, x + s * 1.08 + 0.22, y, y + 0.36, 0, 0.055, true); q.prism(S, [[x - 0.13, 8.62], [x + 0.13, 8.62], [x + 0.18, 9.02], [x - 0.18, 9.02]], 0, 0.13);
  hood(q, S, O13, x, 13.0, 'slab', { half: 0.98, h: 0.42 }); q.box(S, x - 0.88, x + 0.88, 10.55, 10.7, 0, 0.18, true); q.box(S, x - 0.82, x + 0.82, 14.65, 14.8, 0, 0.18, true); for (const s of [-1, 1]) { q.box(S, x + s * 0.68 - 0.09, x + s * 0.68 + 0.09, 14.42, 14.65, 0, 0.14, true); q.arc(S, x + s * 0.72, 17.12, 0.05, 0.17, 0, 0.2, 0, Math.PI * 2, 10); } q.box(S, x - 0.72, x + 0.72, 17.12, 17.3, 0, 0.18, true); q.detail(0.1, () => { q.ball(S, [x, 17.42, 0.08], [0.2, 0.18, 0.12], 7); }); q.box(S, x - 0.92, x + 0.92, 17.5, 17.66, 0, 0.32, true); q.box(S, x - 0.76, x + 0.76, 18.95, 19.08, 0, 0.14, true); q.prism(S, [[x - 0.11, 20.85], [x + 0.11, 20.85], [x + 0.16, 21.25], [x - 0.16, 21.25]], 0, 0.15); }
  eaves(q, L, 25.35, 0.85, 0.4, -0.8, 'metal#7b7f7c'); };
/** piers that swell towards the bottom between the windows of the ground floor */
const wedge13 = (q: Part, xs: number[], step: number): void => { for (let k = 0; k <= xs.length; k++) { const x = k < xs.length ? xs[k] - step / 2 : xs[k - 1] + step / 2, w = 0.3; q.quad(O13l, [x - w, 0.45, 0.2], [x, 0.45, 0.32], [x, 4.0, 0.03], [x - w, 4.0, 0.02]); q.quad(O13l, [x, 0.45, 0.32], [x + w, 0.45, 0.2], [x + w, 4.0, 0.02], [x, 4.0, 0.03]); q.quad(O13l, [x - w, 0.45, 0], [x - w, 0.45, 0.2], [x - w, 4.0, 0.02], [x - w, 4.0, 0]); q.quad(O13l, [x + w, 0.45, 0.2], [x + w, 0.45, 0], [x + w, 4.0, 0], [x + w, 4.0, 0.02]); q.box(O13l, x - w - 0.05, x + w + 0.05, -0.6, 0.45, 0, 0.34, true); } };
/** the corner door: jambs that bend outwards and end in a ball, three folds as a lintel */
const fold13 = (q: Part, c: number): void => { const S = O13l; for (const s of [-1, 1]) { const f = (u: number): number => c + s * u, A: Array<[number, number, number]> = [[1.05, 0.7, 0.42], [1.0, 1.6, 0.3], [1.02, 2.6, 0.24], [1.12, 3.4, 0.3], [1.3, 3.95, 0.42]]; for (let k = 0; k + 1 < A.length; k++) { const [u, y, z] = A[k], [v, t, w] = A[k + 1], tri = (a: [number, number, number], b: [number, number, number], d: [number, number, number], e: [number, number, number]): void => { if (s > 0) q.quad(S, a, b, d, e); else q.quad(S, b, a, e, d); }; tri([f(u), y, z], [f(u + 0.42), y, 0], [f(v + 0.42), t, 0], [f(v), t, w]); tri([f(u - 0.12), y, 0], [f(u), y, z], [f(v), t, w], [f(v - 0.12), t, 0]); } q.box(S, f(1.18) - 0.28, f(1.18) + 0.28, -0.6, 0.72, 0, 0.34, true); q.ball(S, [f(1.05), 0.98, 0.42], [0.2, 0.2, 0.2], 12); }
  for (const [y, w, d] of [[3.95, 1.5, 0.4], [4.27, 1.62, 0.5], [4.59, 1.74, 0.6]]) { q.quad(S, [c - w, y, 0], [c + w, y, 0], [c + w + 0.05, y + 0.16, d], [c - w - 0.05, y + 0.16, d]); q.quad(S, [c - w - 0.05, y + 0.16, d], [c + w + 0.05, y + 0.16, d], [c + w, y + 0.32, 0], [c - w, y + 0.32, 0]); for (const s of [-1, 1]) q.quad(S, ...(s > 0 ? [[c + w, y, 0], [c + w, y + 0.32, 0], [c + w + 0.05, y + 0.16, d], [c + w + 0.05, y + 0.16, d]] : [[c - w, y + 0.32, 0], [c - w, y, 0], [c - w - 0.05, y + 0.16, d], [c - w - 0.05, y + 0.16, d]]) as [[number, number, number], [number, number, number], [number, number, number], [number, number, number]]); } };
const low13 = (xs: number[], door = -1): Hole[] => xs.map((x, i): Hole => (i === door ? { x, w: 1.7, lo: -1, hi: 3.7, as: 'door', m: 'sash#25211e', ring: 0.12, deep: 0.35 } : { x, w: 1.45, lo: 0.6, hi: 3.85, as: 'glazed', kind: 'bank', m: D13, ring: 0, deep: 0.3 }));
export const He13 = house({
  key: 'he13', house: 'r2509776', photos: ['kartaview:2480199177', 'kartaview:2480199609', 'kartaview:2470396601', 'kartaview:2470399481'], top: 25.35, foot: 5.0, wall: O13, trim: O13b, rough: O13, base: O13l, sashes: S13, ground: { trim: O13b, course: 0, foot: [0.45, 0.06, '#b39468'] },
  sides: [
    { edges: [1], L: 24.46, x: FX, holes: [...low13(FX.slice(0, 7)), { x: 22.55, w: 1.6, lo: 0.6, hi: 3.85, as: 'glazed', kind: 'bank', m: D13, ring: 0, deep: 0.3 }], fore: [[20.7, 24.46, 0.18, 0]], draw: (q, L) => { front13(q, L, FX.slice(0, 7)); wedge13(q, FX.slice(0, 7), 2.92); const p = new PartOf(q, 0.18); front13(p.q, L, [22.55]); p.done(); for (const x of [8.8, 11.7]) { q.arc(O13b, x, 4.5, 0.13, 0.2, 0, 0.05, 0, Math.PI * 2, 12); q.arc(DARK, x, 4.5, 0, 0.13, 0, 0.01, 0, Math.PI * 2, 10); } } },
    { edges: [0], L: 33.87, x: HX, holes: [{ x: 1.9, w: 1.95, lo: -1, hi: 3.85, as: 'glazed', kind: 'bank', m: D13, ring: 0, deep: 0.75 }, ...low13(HX.slice(1), 5)], fore: [[0, 3.75, 0.18, 0]], draw: (q, L) => { front13(q, L, HX.slice(1)); wedge13(q, HX.slice(1, 6), 2.715); wedge13(q, HX.slice(7), 2.715); const p = new PartOf(q, 0.18); front13(p.q, L, [1.9]); fold13(p.q, 1.9); p.done(); q.arc(O13b, 15.9, 4.5, 0.13, 0.2, 0, 0.05, 0, Math.PI * 2, 12); q.arc(DARK, 15.9, 4.5, 0, 0.13, 0, 0.01, 0, Math.PI * 2, 10); } },
  ],
  rows: plainRow([[5.0, 9.95, 6.15, 8.6], [9.95, 14.2, 10.75, 13.0], [14.2, 18.75, 14.85, 16.95], [18.75, 25.35, 19.1, 20.85]], { w: 1.3, frame: 0.15, sash: [2, 3], sill: false, face: 'joints', course: 0.5, len: 60, deep: 0.016 }, [{ face: 'plain' }, {}, {}, { w: 1.2, sash: [2, 2], face: 'plain' }]),
  members: [{ is: 'cornice', y: [4.85, 5.35], d: 0.26, under: 'none' }, { is: 'belt', y: [6.05, 6.15], d: 0.1 }, { is: 'cornice', y: [9.15, 9.95], d: 0.4, under: 'none' }, { is: 'belt', y: [18.45, 18.75], d: 0.14 }, { is: 'cornice', y: [23.2, 25.35], d: 0.95, under: 'corbels', step: 0.62 }],
});
