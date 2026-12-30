import { Part } from '../../heroes/iconicKit';
import { leaf, mask, rosette } from '../../heroes/ringOrnament';
import { scroll } from '../../heroes/palaceKit';
import { bevel, stamp } from '../../landmarks/palais-ephrussi/kit';
import type { FrontMember } from '../plan';
import { pocked } from './bartensteingasseB';
import { letters, type Hole } from './herrengassePieces';
import { bluePlate } from './hohenstaufengassePieces';
import { archFrame, at, consoles, depth, house, mods, planes, run, type Band, type Side, type Storey } from './rathausKit';
import { bowed } from './ringKit';
import type { Dress } from './textilKit';

/** Bartensteingasse 12 (Stadiongasse 4): ochre plaster gone grey, rough blocks and arches at the foot, round and pointed hoods, edges of rough stones round the corner pavilion; after a photograph laid flat against the outline. */
const S = 'barten';
type V2 = [number, number];
const M = { wall: '#c4b497', dull: '#aca08a', trim: '#b9ac95', dark: '#857b69', soot: '#a19580', shade: '#857a67', rough: '#a59c8b', foot: '#908b82', sash: 'sash#8a5f45', white: 'sash#d4d3cd', mint: 'sash#9fc4a8', grey: 'sash#8f938f', slab: '#85827a', iron: 'iron#2c2d2e' } as const;
const LW = 27.91, LS = 26.4, OUT = 0.2, PS = 7.7, PW = LW - 7.7;
const wx = [...run(1.8, 18.7, 6), 24.06], sx = [3.85, ...run(9.25, 24.75, 6)];
const d2: Dress = { h: 0.64, lo: 6.76, hi: 9.3, f: [0.28, 0.09], con: 0.7, top: 10.14, out: 0.6, rise: 0.72, round: true, eave: 1.46, stand: 0.8, field: M.dark }, d3: Dress = { h: 0.62, lo: 11.66, hi: 13.94, f: [0.27, 0.08], con: 0.62, top: 14.72, out: 0.55, rise: 0.62, eave: 1.4, stand: 0.78, field: M.dark }, d4: Dress = { h: 0.6, lo: 16.44, hi: 18.55, f: [0.27, 0.08], top: 19.14, out: 0.45, eave: 1.24 }, d5: Dress = { h: 0.54, lo: 20.9, hi: 22.5, f: [0.06, 0.03], pier: { w: 0.17, d: 0.08 } };
const joint: Band = { h: 0.43, d: 0.012, gap: 0.02, m: M.wall, dark: M.shade, len: 1.3, free: 0.3 };
const storeys: Storey[] = [
  { y: [4.85, 11.0], w: 1.28, lo: 6.76, hi: 9.3, dress: d2, paint: M.soot, band: { ...joint, y: [6.55, 11.0] } }, { y: [11.0, 15.4], w: 1.24, lo: 11.66, hi: 13.94, dress: d3, paint: M.soot, band: { ...joint, y: [11.32, 15.4] } }, { y: [15.4, 19.7], w: 1.2, lo: 16.44, hi: 18.55, dress: d4, paint: M.soot, band: { ...joint, y: [15.4, 19.7] } }, { y: [19.7, 25.5], w: 1.08, lo: 20.9, hi: 22.5, dress: d5 },
];
const members: FrontMember[] = [
  { is: 'belt', y: [4.86, 5.62], d: 0.62, m: M.soot }, { is: 'belt', y: [6.3, 6.55], d: 0.24 }, { is: 'belt', y: [11.06, 11.32], d: 0.2 }, { is: 'belt', y: [19.72, 20.3], d: 0.44, m: M.soot }, { is: 'belt', y: [23.26, 23.44], d: 0.1 }, { is: 'belt', y: [23.72, 23.98], d: 0.17 }, { is: 'belt', y: [23.98, 24.3], d: 0.26, teeth: true }, { is: 'cornice', y: [24.78, 25.5], d: 0.98, under: 'none', m: M.soot },
];
/** edge of rough stones, long and short in turn; x its outer edge, s the side it grows to */
const chain = (q: Part, x: number, s: 1 | -1, z: number): void => { for (const [y0, y1] of [[5.66, 11.04], [11.34, 19.7], [20.32, 23.26]]) stamp(q, `ba12 chain ${s}${y0}`, x, 0, z, (t) => { const n = Math.round((y1 - y0) / 0.33), h = (y1 - y0) / n; for (let i = 0; i < n; i++) { const w = i % 2 ? 0.78 : 1.0, [a, b] = s > 0 ? [0, w] : [-w, 0]; bevel(t, M.rough, [[a, y0 + i * h + 0.025], [b, y0 + i * h + 0.025], [b, y0 + (i + 1) * h - 0.025], [a, y0 + (i + 1) * h - 0.025]], 0.12, 0.06, 0.05); } }); };
const upper = (q: Part, side: Side): void => {
  const z = (x: number): number => depth(side, x);
  for (const x of side.xs) stamp(q, 'ba12 axis', x, 0, z(x), (t) => {
    // sunk field with a rosette under the first floor
    t.box(M.trim, -1.02, 1.02, 5.7, 6.28, 0, 0.07); for (const [a, b, c, d] of [[-0.8, 0.8, 5.82, 5.87], [-0.8, 0.8, 6.13, 6.18], [-0.8, -0.75, 5.82, 6.18], [0.75, 0.8, 5.82, 6.18]]) t.box(M.trim, a, b, c, d, 0.07, 0.1); t.detail(0.07, () => { t.arc(M.trim, 0, 6.0, 0.11, 0.19, 0.07, 0.13, 0, Math.PI * 2, 12); t.ball(M.trim, [0, 6.0, 0.07], [0.07, 0.07, 0.06], 6); });
    // knobs in the belt over the hoods
    for (const s of [-1, 1]) t.detail(0.06, () => t.ball(M.trim, [s * 1.12, 11.0, 0.12], [0.07, 0.08, 0.06], 6));
    // ledge of the third floor on two blocks
    t.run([[-1.04, 0], [1.04, 0]], [[0, 15.9], [0.12, 15.94], [0.18, 16.08], [0.34, 16.14], [0.35, 16.24], [0, 16.28]], M.trim); for (const s of [-1, 1]) consoles(t, M.trim, [s * 0.84], { y: [15.56, 15.98], d: 0.22, w: 0.15, bare: true });
    // small brackets under the straight hood
    for (const s of [-1, 1]) { t.box(M.trim, s * 0.94 - 0.08, s * 0.94 + 0.08, 18.6, 18.92, 0, 0.18); t.box(M.trim, s * 0.94 - 0.05, s * 0.94 + 0.05, 18.42, 18.6, 0, 0.1); }
    // flat arch, shell and drooping hood of the top floor
    bowed(t, M.trim, 0.54, 22.5, 0.17); t.box(M.trim, -0.8, 0.8, 20.62, 20.9, 0, 0.06); const y = (u: number): number => 22.74 + 0.27 * (1 - (u / 0.86) ** 2), n = 8, P = Array.from({ length: n + 1 }, (_, k): number => -0.86 + (k * 1.72) / n); for (let k = 0; k < n; k++) { const [a, b] = [P[k], P[k + 1]]; t.prism(M.dark, [[a, y(a) - 0.17], [b, y(b) - 0.17], [b, y(b)], [a, y(a)]], 0, 0.3); }
    for (const s of [-1, 1]) { t.box(M.dark, s * 0.8 - 0.1, s * 0.8 + 0.1, 22.36, 22.62, 0, 0.16); t.box(M.trim, s * 0.68 - 0.085, s * 0.68 + 0.085, 22.4, 22.62, 0, 0.1); } t.detail(0.09, () => { mask(t, M.dark, 0, 22.86, 0.26, 0.4); for (const s of [-1, 1]) { leaf(t, M.dark, [s * 0.1, 22.96], [s * 0.42, 23.04], 0.2, 0.28, 0.07, s * 0.05, true); leaf(t, M.dark, [s * 0.4, 22.94], [s * 0.74, 22.84], 0.15, 0.28, 0.05, 0, true); } });
    // carving in the round gable
    t.detail(0.09, () => { for (const s of [-1, 1]) { leaf(t, M.trim, [s * 0.1, 10.3], [s * 0.62, 10.34], 0.2, 0.14, 0.09, s * 0.06, true); leaf(t, M.trim, [s * 0.06, 10.42], [s * 0.4, 10.62], 0.18, 0.14, 0.08, 0, true); } });
  });
  for (const [a, b, d] of planes(side)) { const n = Math.max(1, Math.round((b - a) / 0.78)); mods(q, M.trim, Array.from({ length: n }, (_, i) => a + ((i + 0.5) * (b - a)) / n), { y: [24.4, 24.8], d: 0.72, w: 0.24, z: () => d }); }
};
/** blocks with a rough face in courses; `free` how far they keep from the middle of each opening at a height */
const bosses = (q: Part, a: number, b: number, z: number, y0: number, y1: number, free: (y: number) => Array<[number, number]>): void => at(q, z, (t) => {
  const n = Math.round((y1 - y0) / 0.335), h = (y1 - y0) / n; for (let i = 0; i < n; i++) {
    const y = y0 + i * h, stops = free(y + h / 2).filter(([x]) => x > a && x < b).sort((u, v) => u[0] - v[0]); let x = a;
    for (const [c, w] of [...stops, [b, 0] as [number, number]]) { const [u, v] = [x, c - w], l = v - u; x = c + w; if (l < 0.14) continue; const k = Math.max(1, Math.round(l / 0.74)), odd = i % 2 && k > 1; for (let j = 0; j < k + (odd ? 1 : 0); j++) { const e = odd ? u + Math.max(0, j - 0.5) * (l / k) : u + (j * l) / k, f = odd ? Math.min(v, u + (j + 0.5) * (l / k)) : u + ((j + 1) * l) / k; bevel(t, M.rough, [[e + 0.018, y + 0.02], [f - 0.018, y + 0.02], [f - 0.018, y + h - 0.02], [e + 0.018, y + h - 0.02]], 0.1, 0.045, 0.045); if (f - e > 0.42) pocked(t, M.rough, e + 0.075, f - 0.075, y + 0.075, y + h - 0.075, 0.095, { step: 0.24, d: 0.05 }); } }
  }
});
const SP = 3.0;
/** arch of rough wedges with a scroll as its keystone */
const arch = (q: Part, x: number, z: number, r: number): void => stamp(q, `ba12 arch ${r}`, x, 0, z, (t) => {
  archFrame(t, M.trim, 0, r, -0.6, SP + r, { w: 0.14, d: 0.05 }); const n = 13, R = r + 0.52, p = (g: number, k: number): V2 => [Math.cos(g) * k, SP + Math.sin(g) * k]; for (let i = 0; i < n; i++) { if (i === 6) continue; const a = (Math.PI * (i + 0.06)) / n, b = (Math.PI * (i + 0.94)) / n; bevel(t, M.rough, [p(a, r + 0.15), p(a, R), p(b, R), p(b, r + 0.15)], 0.13, 0.05, 0.04); }
  t.arc(M.dark, 0, SP, R + 0.01, R + 0.08, 0, 0.17, 0, Math.PI, 18); scroll(t, M.dark, 0, SP + r - 0.02, SP + r + 0.6, 0.05, 0.36, 0.32); t.detail(0.08, () => { t.ball(M.dark, [0, SP + r + 0.44, 0.38], [0.17, 0.15, 0.1], 8); leaf(t, M.dark, [0, SP + r + 0.3], [0, SP + r - 0.08], 0.24, 0.3, 0.06, 0, true); });
});
/** shop in an arch: fanlight, beam and window or door, in the colour of its own timber */
const shop = (q: Part, x: number, z: number, r: number, lo: number, m: string, o: { door?: boolean; glass?: string; beam?: [number, number] } = {}): void => at(q, z - 0.38, (t) => {
  const [b0, b1] = o.beam ?? [2.62, 3.0], g = o.glass ?? '#39434a', w = 2 * r; t.pane({ x, w, lo: b1, hi: SP + r, arch: true }, 0, m, 1, 0, 0.08, g); t.box(m, x - r, x + r, b0, b1, 0, 0.14);
  if (o.door) { t.pane({ x, w, lo, hi: b0 }, 0, m, 2, 0, 0.1, g); t.box(m, x - r, x + r, lo, lo + 0.32, 0, 0.06); t.box('metal#a7a8a6', x + 0.1, x + 0.14, lo + 0.95, lo + 1.35, 0.08, 0.13); t.box(M.slab, x - r, x + r, lo - 0.8, lo, -0.1, 0.4); } else { t.pane({ x, w, lo: lo + 0.62, hi: b0 }, 0, m, 1, 0, 0.08, g); t.box(M.foot, x - r, x + r, lo - 0.8, lo + 0.62, -0.05, 0.12); t.box(M.trim, x - r, x + r, lo + 0.58, lo + 0.68, 0, 0.2); }
  for (const s of [-1, 1]) { const u = x + s * r; t.quad(M.trim, ...((s < 0 ? [[u, -0.9, 0.38], [u, -0.9, 0], [u, SP, 0], [u, SP, 0.38]] : [[u, -0.9, 0], [u, -0.9, 0.38], [u, SP, 0.38], [u, SP, 0]]) as [[number, number, number], [number, number, number], [number, number, number], [number, number, number]]), 0.82); }
});
const G = { top: 4.86, wall: M.shade, trim: M.trim, course: 0, foot: [0.05, 0.02, M.foot] as [number, number, string] };
const RP = 1.2, RS = 1.05, arched = (x: number, r: number): Hole => ({ x, w: 2 * r, lo: -1.4, hi: SP + r, arch: true, as: 'none', open: true, ring: 0 });
/** half of what a course must leave free at height y for the ring of an arch */
const span = (r: number, y: number): number => { const R = r + 0.6; return y < SP ? r + 0.14 : y > SP + R ? 0 : Math.sqrt(Math.max(0, R * R - (y - SP) ** 2)) + 0.03; };
const plinth = (q: Part, a: number, b: number, z: number, xs: Array<[number, number]>, y = 0.38): void => { let x = a; for (const [c, w] of [...xs, [b, 0] as [number, number]]) { if (c - w - x > 0.1) { q.box(M.foot, x, c - w, -1.4, y - 0.08, 0, z + 0.2); q.run([[x, z], [c - w, z]], [[0.2, y - 0.08], [0.16, y], [0.1, y + 0.04], [0, y + 0.06]], M.foot); } x = c + w; } };
const quoined = (q: Part, side: Side, a: number, b: number): void => { chain(q, a, 1, OUT); chain(q, b, -1, OUT); void side; };
const south: Side = {
  edges: [1], L: LS, xs: sx, out: [[0, PS, OUT]], turn: [OUT, 0], rows: { 1: { wall: M.dull, band: { ...joint, m: M.dull, y: [6.55, 11.0] } } },
  base: [{ ...G, a: 0, b: PS, z: OUT, holes: [arched(sx[0], RP)] }, { ...G, a: PS, b: LS, holes: sx.slice(1).map((x) => arched(x, RS)) }],
  more: (q) => {
    upper(q, south); quoined(q, south, -OUT, PS); const rest = sx.slice(1), lo = (x: number): number => 0.3 - (x / LS) * 0.5;
    bosses(q, -OUT, PS, OUT, 0.46, 4.84, (y) => [[sx[0], span(RP, y)]].filter(([, w]) => w > 0) as V2[]); bosses(q, PS, LS, 0, 0.46, 4.84, (y) => rest.map((x): V2 => [x, span(RS, y)]).filter(([, w]) => w > 0));
    plinth(q, -OUT, PS, OUT, [[sx[0], RP]]); plinth(q, PS, LS, 0, rest.map((x): V2 => [x, RS])); arch(q, sx[0], OUT, RP); for (const x of rest) arch(q, x, 0, RS);
    shop(q, sx[0], OUT, RP, lo(3.85), M.white, { door: true, beam: [2.45, 2.72], glass: '#4a565a' }); shop(q, rest[0], 0, RS, lo(rest[0]), M.grey, { glass: '#9aa19f' }); shop(q, rest[1], 0, RS, lo(rest[1]), M.mint, { door: true, beam: [1.9, 3.0] }); shop(q, rest[2], 0, RS, lo(rest[2]), M.grey, { glass: '#8d9694' }); shop(q, rest[3], 0, RS, lo(rest[3]), M.iron, { door: true, beam: [2.2, 3.0] }); shop(q, rest[4], 0, RS, lo(rest[4]), M.grey, {}); shop(q, rest[5], 0, RS, lo(rest[5]), M.white, { door: true });
    // tobacconist: red letters on the beam, blue awning over door and next window
    const x = rest[3]; letters(q, '#c8402f', 'TRAFIK', x, 2.42, 0.36, -0.23, 1.7, 0.02, false); q.arc('#e9e7e1', x, 3.36, 0, 0.42, 0.02, 0.1, 0, Math.PI * 2, 20); q.arc('#7a2b26', x, 3.36, 0.22, 0.38, 0.1, 0.115, 0, Math.PI * 2, 20); q.box('#7a2b26', x - 0.48, x + 0.48, 3.29, 3.43, 0.1, 0.12);
    const [a, b] = [x - 1.1, rest[4] + 1.0]; for (const up of [1, 0]) { const P: Array<[number, number, number]> = [[a, 1.94, 1.3], [b, 1.94, 1.3], [b, 2.24, 0.12], [a, 2.24, 0.12]], k = up ? P : [...P].reverse(); q.quad('#2f5a9c', k[0], k[1], k[2], k[3], up ? 1 : 0.65); } q.box('#2f5a9c', a, b, 1.72, 1.95, 1.28, 1.31, true); q.box('#d9dbd8', a, b, 2.22, 2.34, 0.1, 0.24, true); for (const u of [a + 0.1, b - 0.1]) q.limb('#b9bbb8', [u, 2.1, 0.2], [u, 1.95, 1.28], 0.015, 0.015, 4);
    bluePlate(q, 0.62, 4.3, OUT + 0.15, 'Stadiongasse', '', 0.86); bluePlate(q, PS + 0.3, 2.3, 0.15, 'Stadiongasse', '4', 0.34);
  },
};
const WH = wx.slice(0, 6), AX = wx[6];
const west: Side = {
  edges: [0], L: LW, xs: wx, out: [[PW, LW, OUT]], turn: [0, OUT],
  base: [{ ...G, a: 0, b: PW, split: 1.6, holes: [...WH.map((x): Hole => ({ x, w: 1.24, lo: 2.07, hi: 4.23, as: 'sash', m: M.sash, cols: 2, rows: 2, ring: 0 })), ...WH.map((x): Hole => ({ x, w: 1.2, lo: 0.0, hi: 0.72, as: 'slot' }))] }, { ...G, a: PW, b: LW, z: OUT, holes: [arched(AX, RP)] }],
  more: (q) => {
    upper(q, west); quoined(q, west, PW, LW + OUT);
    bosses(q, 0, PW, 0, 1.12, 4.84, (y) => (y > 1.7 && y < 4.3 ? WH.map((x): V2 => [x, 0.98]) : y >= 4.3 ? WH.map((x): V2 => [x, 0.86]) : [])); bosses(q, PW, LW + OUT, OUT, 0.46, 4.84, (y) => [[AX, span(RP, y)]].filter(([, w]) => w > 0) as V2[]);
    arch(q, AX, OUT, RP); shop(q, AX, OUT, RP, 0.3, M.grey, { glass: '#8b9290' }); plinth(q, PW, LW + OUT, OUT, [[AX, RP]]);
    q.run([[0, 0], [PW, 0]], [[0, 0.86], [0.14, 0.9], [0.2, 1.0], [0.2, 1.07], [0, 1.1]], M.trim); q.box(M.foot, 0, PW, -1.4, -0.06, 0, 0.1); for (const [a, b] of [[0, WH[0]], ...WH.slice(1).map((x, i): V2 => [WH[i], x]), [WH[5], PW]]) { const [u, v] = [a ? a + 0.62 : 0.02, b === PW ? PW - 0.02 : b - 0.62]; if (v - u > 0.2) { bevel(q, M.rough, [[u + 0.05, 0.02], [v - 0.05, 0.02], [v - 0.05, 0.8], [u + 0.05, 0.8]], 0.08, 0.05, 0.04); } }
    for (const x of WH) stamp(q, 'ba12 low', x, 0, 0, (t) => {
      // smooth frame, ledge, slanting stones with a tall one in the middle, bars of the cellar
      for (const s of [-1, 1]) t.box(M.foot, s * 0.79 - 0.17, s * 0.79 + 0.17, 2.05, 4.26, 0, 0.07); t.run([[-1.04, 0], [1.04, 0]], [[0, 1.78], [0.12, 1.8], [0.22, 1.9], [0.24, 2.0], [0, 2.06]], M.trim);
      for (let i = 0; i < 5; i++) { const u = (i - 2) * 0.33, k = (i - 2) * 0.05; if (i === 2) t.prism(M.trim, [[-0.14, 4.24], [0.14, 4.24], [0.19, 4.86], [-0.19, 4.86]], 0, 0.22); else bevel(t, M.rough, [[u - 0.15, 4.26], [u + 0.15, 4.26], [u + 0.15 + k, 4.72], [u - 0.15 + k, 4.72]], 0.1, 0.05, 0.04); }
      t.detail(0.03, () => { for (let i = 0; i < 6; i++) t.box('#c3c2bc', -0.5 + i * 0.2 - 0.012, -0.5 + i * 0.2 + 0.012, 0, 0.72, -0.1, -0.07); });
    });
    q.detail(0.08, () => rosette(q, M.dark, 0.6, 4.55, 0.1, 0.06)); bluePlate(q, LW - 0.75, 4.3, OUT + 0.15, 'Bartensteingasse', '', 0.86); bluePlate(q, PW - 0.6, 2.7, 0.15, 'Bartensteingasse', '12', 0.36);
  },
};
export const b12 = house(S, 'N12', { id: 'context-1187', photos: ['commons:Stadiongasse 02.JPG'], top: 25.5, wall: M.wall, trim: M.trim, rough: M.rough, sash: M.sash, foot: M.foot, sides: [west, south], members, storeys });
