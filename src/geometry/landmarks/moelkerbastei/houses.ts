import type { Pt2 } from '../../../types';
import { Part, type Mat, type Win } from '../../heroes/iconicKit';
import { leaf, scroll, volute } from '../../heroes/palaceKit';
import { palmette, vase } from '../../heroes/ringOrnament';
import { bars, belt, doors, geison, gutter, hash, light, middles, mould, pipe, row, type Look } from '../schottenstift/kit';

/** Town houses on the bastion. All heights are the model's; the ground under a front runs from g0 at its left end to g1 at its right. */

export interface Storey {
  lo: number; hi: number; w?: number;
  /** hood: 0 straight, 1 triangular, 2 segmental, on consoles; 'panel' for a sunk field above */
  hood?: 0 | 1 | 2 | 'panel';
  sash?: Mat;
  /** small brackets under the sill */
  feet?: boolean;
  frame?: number;
}
export interface Town {
  wall: Mat; trim: Mat; sash: Mat; plinth: Mat;
  g0: number; g1: number;
  xs: number[];
  /** ground floor and what lies above it */
  low: Storey; up: Storey[];
  /** string courses: height, thickness, reach */
  strings: Array<[number, number, number]>;
  eave: number; out?: number; cornice?: number; dentils?: boolean;
  /** banded ground floor up to this height, in this colour; the joints show `joint` */
  bands?: { to: number; wall: Mat; joint: Mat; long?: number };
  door?: { x: number; w: number; hi: number; wood: Mat; arch?: boolean; stone?: Mat };
  /** bays whose windows are only painted fields */
  blind?: number[];
  grilles?: boolean;
  pipes?: number[];
}

/** white grille that bulges at its foot like a basket */
export function basket(p: Part, m: Mat, o: Win) {
  const [a, b] = [o.x - o.w / 2 - 0.1, o.x + o.w / 2 + 0.1];
  const h = o.hi - o.lo;
  const side: Pt2[] = [[0.06, o.lo - 0.1], [0.25, o.lo - 0.06], [0.33, o.lo + h * 0.14], [0.3, o.lo + h * 0.3], [0.19, o.lo + h * 0.45], [0.17, o.hi - 0.02], [0.05, o.hi + 0.04]];
  const n = Math.round((b - a) / 0.125);
  const r = 0.013;
  p.curve(() => { for (let i = 0; i <= n; i++) for (let k = 0; k + 1 < side.length; k++) { const x = a + ((b - a) * i) / n; p.limb(m, [x, side[k][1], side[k][0]], [x, side[k + 1][1], side[k + 1][0]], r, r, 5); } });
  for (const [z, y] of [side[2], side[4], [0.17, o.lo + h * 0.72] as Pt2]) {
    p.box(m, a - 0.02, b + 0.02, y - 0.02, y + 0.02, z - 0.012, z + 0.02);
    for (const x of [a, b]) p.box(m, x - 0.015, x + 0.015, y - 0.02, y + 0.02, 0, z);
  }
}

export function town(p: Part, len: number, t: Town) {
  const g = (x: number) => t.g0 + ((t.g1 - t.g0) * x) / len;
  const foot = Math.min(t.g0, t.g1) - 0.9;
  const all = [t.low, ...t.up];
  const d = t.door;
  const door: Win | undefined = d && { x: d.x, w: d.w, lo: g(d.x) + 0.12, hi: d.hi, arch: d.arch };
  const wins = all.map((s, k) => t.xs.filter((x) => k || !d || Math.abs(x - d.x) > 0.7).map((x): Win => ({ x, w: s.w ?? 1.1, lo: s.lo, hi: s.hi })));
  const isBlind = (o: Win) => t.blind?.includes(t.xs.indexOf(o.x)) ?? false;
  all.forEach((s, k) => {
    const open = wins[k].filter((o) => !isBlind(o));
    const m = !k && t.bands ? t.bands.joint : t.wall;
    p.wall(m, 0, len, k ? (all[k - 1].hi + s.lo) / 2 + 0.35 : foot, k + 1 < all.length ? (s.hi + all[k + 1].lo) / 2 + 0.35 : t.eave - 0.3, !k && door ? [...open, door] : open, 0, 0.24);
    const look: Look = { frame: t.trim, sash: s.sash ?? t.sash, w: s.frame ?? 0.13, d: 0.05, deep: 0.1, sill: 0.13, bar: 0.07 };
    for (const o of wins[k]) {
      if (isBlind(o)) { p.surround(t.trim, o, 0, look.w, 0.05, 0.13); p.flat(t.wall, o.x - o.w / 2, o.x + o.w / 2, o.lo, o.hi, 0.008); }
      else light(p, o, 0, look);
      const e = o.w / 2 + (look.w ?? 0.13);
      if (s.feet) for (const v of [-1, 1]) p.box(t.trim, o.x + v * (e - 0.09) - 0.08, o.x + v * (e - 0.09) + 0.08, o.lo - 0.36, o.lo - 0.13, 0, 0.09);
      if (s.hood === 'panel') {
        const [y0, y1] = [o.hi + 0.42, o.hi + 1.2];
        for (const [a, b, c, h] of [[-e, e, y0, y0 + 0.05], [-e, e, y1 - 0.05, y1], [-e, -e + 0.05, y0, y1], [e - 0.05, e, y0, y1]]) p.box(t.trim, o.x + a, o.x + b, c, h, 0, 0.03);
      } else if (s.hood !== undefined) {
        const y = o.hi + 0.36;
        for (const v of [-1, 1]) {
          const x = o.x + v * (e + 0.02);
          const q = new Part();
          scroll(q, t.trim, 0, y - 0.42, y, 0, 0.26, 0.15);
          p.add(q, x, 0, 0);
        }
        p.flat(t.trim, o.x - e, o.x + e, o.hi + (look.w ?? 0), y, 0.02);
        p.hood(t.trim, o.x, e + 0.12, y, 0, s.hood, 0.36, s.hood === 1 ? 0.44 : 0.4);
        // sheet metal on the hood
        if (s.hood === 0) p.quad('metal#7d8283', [o.x - e - 0.2, y + 0.225, 0.38], [o.x + e + 0.2, y + 0.225, 0.38], [o.x + e + 0.2, y + 0.3, 0], [o.x - e - 0.2, y + 0.3, 0]);
      }
    }
  });
  if (t.bands) {
    const b = t.bands;
    const cut = [...wins[0].map((o) => ({ ...o, w: o.w + 0.3, lo: o.lo - 0.14, hi: o.hi + 0.14 })), ...(door ? [{ ...door, w: door.w + 0.06, lo: foot }] : [])];
    p.courses(b.wall, 0, len, Math.max(t.g0, t.g1) + 0.62, b.to, 0, 0.03, 0.34, cut, b.long ?? 0.95, 0.03);
  }
  // plinth of stone slabs along the sloping ground, cut at the door
  const spans: Pt2[] = door ? [[0, door.x - door.w / 2 - 0.16], [door.x + door.w / 2 + 0.16, len]] : [[0, len]];
  for (const [a, b] of spans) for (let i = 0, n = Math.max(1, Math.round((b - a) / 1.25)); i < n; i++) {
    const [x0, x1] = [a + ((b - a) * i) / n + (i ? 0.006 : 0), a + ((b - a) * (i + 1)) / n - (i + 1 < n ? 0.006 : 0)];
    p.prism(t.plinth, [[x0, g(x0) - 0.7], [x1, g(x1) - 0.7], [x1, g(x1) + 0.62], [x0, g(x0) + 0.62]], -0.02, 0.07 + 0.012 * hash(i, len));
  }
  // cellar lights with iron shutters
  p.detail(0.3, () => wins[0].forEach((o, i) => {
    if (i % 2) return;
    const y = g(o.x) + 0.12;
    p.box('#4a4c4b', o.x - 0.3, o.x + 0.3, y, y + 0.4, 0.06, 0.1);
    for (const s of [-1, 1]) p.box('#cfc8b8', o.x + s * 0.33 - 0.04, o.x + s * 0.33 + 0.04, y - 0.05, y + 0.45, 0.06, 0.11);
    bars(p, '#8b8d88', { x: o.x, w: 0.56, lo: y, hi: y + 0.4 }, 0.11, 0.09);
  }));
  for (const [y, h, r] of t.strings) {
    mould(p, t.trim, 0, len, belt(y, y + h, r));
    p.quad('metal#7d8283', [0, y + h + 0.004, r + 0.01], [len, y + h + 0.004, r + 0.01], [len, y + h + 0.05, 0], [0, y + h + 0.05, 0]);
  }
  if (d && door) {
    const s = d.stone ?? t.trim;
    p.surround(s, { ...door, lo: g(d.x) }, 0, 0.22, 0.12, 0);
    p.box(s, d.x - d.w / 2 - 0.1, d.x + d.w / 2 + 0.1, g(d.x) - 0.3, g(d.x) + 0.12, -0.3, 0.32);
    doors(p, door, -0.2, d.wood, {});
  }
  if (t.grilles) for (const o of wins[0]) if (!isBlind(o)) basket(p, '#e2e0da', o);
  const c = t.cornice ?? 1.05;
  mould(p, t.trim, 0, len, geison(t.eave - c, t.eave, t.out ?? 0.7));
  p.quad('metal#7d8283', [0, t.eave + 0.01, (t.out ?? 0.7) + 0.02], [len, t.eave + 0.01, (t.out ?? 0.7) + 0.02], [len, t.eave + 0.22, -0.3], [0, t.eave + 0.22, -0.3]);
  if (t.dentils) p.detail(0.14, () => { for (let x = 0.12; x < len - 0.1; x += 0.27) p.box(t.trim, x - 0.07, x + 0.07, t.eave - c * 0.72, t.eave - c * 0.54, 0.05, 0.24); });
  for (const x of t.pipes ?? []) pipe(p, 'metal#7b7f7e', x, g(x) + 0.05, t.eave - 0.3, 0.12);
}

const PASQ = { wall: '#dcd9d1', trim: '#cbc6ba', sash: '#6b574b', plinth: 'slab#c3baa6' };
const pasqUp: Storey[] = [
  { lo: 11.75, hi: 14.0, w: 1.15, hood: 2 },
  { lo: 15.9, hi: 17.95, w: 1.15, hood: 1, sash: '#777a55', feet: true },
  { lo: 19.8, hi: 21.45, w: 1.15, hood: 0 },
  { lo: 22.75, hi: 23.85, w: 1.1, sash: '#7b4a3e' },
];
/** Pasqualatihaus towards the Ring: nine bays, the door in the fourth, white basket grilles below */
export function pasqualati(p: Part, len: number, g0: number, g1: number) {
  const xs = middles(0.55, len - 0.55, 9);
  town(p, len, { ...PASQ, g0, g1, xs, low: { lo: 7.35, hi: 9.35, w: 1.05, hood: 'panel', frame: 0.09 }, up: pasqUp, strings: [[10.75, 0.3, 0.16], [19.2, 0.22, 0.12]], eave: 25.75, out: 0.75, cornice: 1.15, door: { x: xs[3], w: 1.35, hi: 9.35, wood: '#4a3b30', stone: '#a8997f' }, grilles: true });
  // stone posts beside the door carry a tablet; iron guards against the wheels stand before them
  const x = xs[3];
  const g = g0 + ((g1 - g0) * x) / len;
  for (const s of [-1, 1]) p.box('#b3a58c', x + s * 0.98 - 0.13, x + s * 0.98 + 0.13, g - 0.2, 9.7, 0, 0.18);
  p.box('#b3a58c', x - 1.16, x + 1.16, 9.55, 10.3, 0, 0.16);
  p.box('#c9bfa9', x - 0.85, x + 0.85, 9.7, 10.16, 0.16, 0.19);
  p.text('#5b5248', 'PASQUALATI', x, 9.83, 0.2, 0.19, 0.008);
  p.curve(() => { for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { const a = (i: number): [number, number, number] => { const t = (i / 6) * Math.PI * 0.8; return [x + s * 1.02, g + Math.sin(t) * 0.62, 0.25 + (1 - Math.cos(t)) * 0.24]; }; p.limb('#2b2d2e', a(k), a(k + 1), 0.085 - k * 0.006, 0.08 - k * 0.006, 8); } });
  // memorial tablet between the grilles, flag of a museum
  p.box('#6d6459', xs[5] - 0.42, xs[5] + 0.42, 9.72, 10.45, 0.03, 0.07);
  p.detail(0.05, () => { for (let i = 0; i < 5; i++) p.box('#cdbf9c', xs[5] - 0.33 + 0.04 * (i % 2), xs[5] + 0.33 - 0.05 * (i % 3), 9.82 + i * 0.12, 9.86 + i * 0.12, 0.07, 0.076); });
  flag(p, (xs[3] + xs[4]) / 2 + 0.15, 9.9);
}
/** short side of the same house over the ramp: five bays, the second only painted */
export function pasqualatiSide(p: Part, len: number, g0: number, g1: number) {
  town(p, len, { ...PASQ, g0, g1, xs: [1.95, 5.05, 8.05, 10.8, 13.15], low: { lo: 6.45, hi: 8.05, w: 0.95, frame: 0.09 }, up: [{ lo: 8.95, hi: 9.95, w: 0.85, frame: 0.07, sash: '#5f6a55' }, ...pasqUp], strings: [[10.75, 0.3, 0.16], [19.2, 0.22, 0.12]], eave: 25.75, out: 0.75, cornice: 1.15, blind: [1], grilles: true, pipes: [len - 0.2] });
  // guard stone at the corner
  p.lathe('#b7ad9a', [[0.42, g0 - 0.5], [0.4, g0 + 0.35], [0.34, g0 + 0.72], [0.18, g0 + 0.9], [0, g0 + 0.94]], -0.1, 0.12, 14);
}
/** cut corner with the arms of the house */
export function arms(p: Part, len: number, g: number) {
  p.wall(PASQ.wall, 0, len, g - 0.9, 25.45);
  for (const [y, h, r] of [[10.75, 0.3, 0.16], [19.2, 0.22, 0.12]]) mould(p, PASQ.trim, -0.05, len + 0.05, belt(y, y + h, r));
  mould(p, PASQ.trim, -0.3, len + 0.3, geison(24.6, 25.75, 0.75));
  p.box(PASQ.plinth, -0.03, len + 0.03, g - 0.7, g + 0.62, -0.02, 0.075);
  const [x, y, m] = [len / 2, 9.2, '#a7a296'];
  p.prism(m, [[-0.4, 0.36], [-0.44, -0.1], [-0.3, -0.44], [0, -0.64], [0.3, -0.44], [0.44, -0.1], [0.4, 0.36], [0, 0.42]].map(([a, b]): Pt2 => [x + a, y + b]), 0, 0.12);
  p.box(m, x - 0.02, x + 0.02, y - 0.5, y + 0.36, 0.12, 0.15); p.box(m, x - 0.36, x + 0.36, y - 0.08, y - 0.03, 0.12, 0.15);
  for (const [a, b] of [[-0.2, 0.14], [0.2, 0.14], [-0.17, -0.25], [0.17, -0.25]]) p.ball(m, [x + a, y + b, 0.13], [0.11, 0.12, 0.05], 7);
  for (const s of [-1, 1] as const) { volute(p, m, x + s * 0.47, y + 0.3, 0, 0.14, s, 0.12, 1.6); volute(p, m, x + s * 0.45, y - 0.25, 0, 0.12, -s as 1 | -1, 0.1, 1.5); }
  // crown
  p.box(m, x - 0.3, x + 0.3, y + 0.44, y + 0.54, 0, 0.2);
  for (let i = 0; i < 5; i++) leaf(p, m, x - 0.26 + i * 0.13, y + 0.54, 0.1, 0.12, 0.2, 0.05, (i - 2) * 0.2);
}
export function flag(p: Part, x: number, y: number) {
  p.limb('#3c3a36', [x, y, 0.02], [x, y + 0.35, 1.75], 0.025, 0.018, 6);
  const at = (i: number, s: number): [number, number, number] => { const z = 0.35 + (i / 8) * 1.3; return [x + 0.05 * Math.sin(i * 1.4 + s * 3), y + 0.07 + (z / 1.75) * 0.27 - s * (0.95 - 0.1 * Math.cos(i)), z + 0.08 * Math.sin(s * 4)]; };
  const c = ['#c5342e', '#f1eee6', '#c5342e'];
  p.curve(() => { for (let i = 0; i < 8; i++) for (let k = 0; k < 6; k++) { const [s, t] = [k / 6, (k + 1) / 6]; const m = c[Math.floor((i / 8) * 3)]; p.quad(m, at(i + 1, t), at(i, t), at(i, s), at(i + 1, s)); p.quad(m, at(i, t), at(i + 1, t), at(i + 1, s), at(i, s), 0.85); } });
}

const OCHRE = { wall: '#b99b70', trim: '#8f7450', sash: '#e9e5da', plinth: 'slab#a39b8b' };
/** no. 10: ochre house with a banded ground floor, creeper on the balconettes of two bays */
export function ten(p: Part, len: number, g0: number, g1: number) {
  const xs = [1.6, 4.25, 6.9, 9.55, 12.2];
  town(p, len, { ...OCHRE, g0, g1, xs, low: { lo: 7.6, hi: 9.75, w: 1.15, frame: 0.1 }, up: [
    { lo: 11.95, hi: 14.1, w: 1.15, hood: 0, feet: true }, { lo: 16.05, hi: 18.1, w: 1.15, hood: 0, feet: true }, { lo: 19.9, hi: 21.6, w: 1.1 }, { lo: 22.9, hi: 24.3, w: 1.05 },
  ], strings: [[10.55, 0.55, 0.3], [19.1, 0.2, 0.12]], eave: 26.4, out: 0.8, dentils: true, bands: { to: 10.5, wall: '#d6c094', joint: '#a48c62' }, door: { x: 12.2, w: 1.15, hi: 9.3, wood: '#6d5a3c', stone: '#d6c094' }, pipes: [0.15] });
  plate(p, 8.25, 9.75, '10');
  for (const [i, y] of [[1, 15.6], [2, 15.6], [2, 11.5]]) {
    const x = xs[i];
    // balconette and what grows over it
    for (let k = 0; k <= 9; k++) p.limb('#33352f', [x - 0.75 + k / 6, y, 0.4], [x - 0.75 + k / 6, y + 0.75, 0.4], 0.01, 0.01, 4);
    p.box('#33352f', x - 0.8, x + 0.8, y + 0.73, y + 0.78, 0, 0.43); p.box('#5b5648', x - 0.8, x + 0.8, y - 0.06, y, 0, 0.43);
    p.curve(() => { for (let k = 0; k < 46; k++) { const [u, v] = [hash(k, i * 7 + y), hash(k * 2, i + 3)]; const s = 0.1 + 0.13 * hash(k, 9); p.ball(['#5b7a35', '#6d8c3e', '#4c6a2f', '#7d9a49'][k % 4], [x - 0.85 + 1.7 * u, y + 0.75 - 2.3 * v * v + 0.5 * hash(k, 4), 0.35 + 0.18 * hash(k, 5)], [s, s * 1.2, s * 0.8], 5); } });
  }
}
/** white enamel plate with a house number */
export function plate(p: Part, x: number, y: number, n: string) {
  p.box('#3f4a55', x - 0.2, x + 0.2, y, y + 0.42, 0.03, 0.06);
  p.text('#eceae2', n, x, y + 0.17, 0.17, 0.06, 0.005);
  p.detail(0.03, () => p.box('#eceae2', x - 0.15, x + 0.15, y + 0.06, y + 0.1, 0.06, 0.064));
}
/** no. 12, in the manner of its neighbour: photographs show it only from afar */
export function twelve(p: Part, len: number, g0: number, g1: number) {
  const xs = middles(0.5, len - 0.5, 7);
  town(p, len, { wall: '#d2bd92', trim: '#c4b088', sash: '#ece8dc', plinth: 'slab#a39b8b', g0, g1, xs, low: { lo: 7.5, hi: 9.6, w: 1.1 }, up: [
    { lo: 11.95, hi: 14.1, hood: 1, feet: true }, { lo: 16.05, hi: 18.1, hood: 0 }, { lo: 19.9, hi: 21.6 }, { lo: 22.9, hi: 24.3 },
  ], strings: [[10.6, 0.4, 0.22], [19.1, 0.2, 0.12]], eave: 26.35, out: 0.8, dentils: true, bands: { to: 10.5, wall: '#d8c69c', joint: '#a8956c' }, door: { x: xs[3], w: 1.5, hi: 9.6, wood: '#4c3a2a', arch: true, stone: '#c9b78e' }, pipes: [len - 0.2] });
}
/** no. 14, a storey higher */
export function fourteen(p: Part, len: number, g0: number, g1: number) {
  const xs = middles(0.5, len - 0.5, 5);
  town(p, len, { wall: '#d9d2c1', trim: '#cdc4b0', sash: '#efece4', plinth: 'slab#a8a193', g0, g1, xs, low: { lo: 7.2, hi: 9.3, w: 1.2 }, up: [
    { lo: 11.6, hi: 13.9, w: 1.2, hood: 2, feet: true }, { lo: 15.7, hi: 17.9, w: 1.2, hood: 1, feet: true }, { lo: 19.6, hi: 21.6, w: 1.2, hood: 0 }, { lo: 23.3, hi: 25.1, w: 1.15 }, { lo: 26.6, hi: 28.0, w: 1.1 },
  ], strings: [[10.4, 0.4, 0.25], [22.4, 0.25, 0.16]], eave: 29.8, out: 0.85, dentils: true, bands: { to: 10.3, wall: '#d3cab6', joint: '#a39a86' }, door: { x: xs[2], w: 1.6, hi: 9.6, wood: '#4c3a2a', arch: true }, pipes: [0.2] });
}
/** backs of the houses along Mölker Steig: yellow plaster, plain frames, white windows */
export function lane(p: Part, len: number, g0: number, g1: number, o: { wall: Mat; eave: number; bays: number; door?: number; board?: string }) {
  const [top, base] = [o.eave, Math.max(g0, g1)];
  const rise = (top - base - 1.2) / 5;
  const at = (k: number, lo: number, hi: number): Storey => ({ lo: base + k * rise + lo, hi: base + k * rise + hi, w: 1.05, frame: 0.12 });
  const xs = middles(0.4, len - 0.4, o.bays);
  town(p, len, { wall: o.wall, trim: '#e5dcc4', sash: '#efece2', plinth: 'slab#a8a193', g0, g1, xs, low: at(0, 1.2, 3.0), up: [at(1, 1, 2.95), at(2, 1, 2.9), at(3, 1, 2.8), at(4, 1, 2.6)], strings: [[base + rise + 0.05, 0.22, 0.12]], eave: top, out: 0.5, cornice: 0.7, door: o.door === undefined ? undefined : { x: xs[o.door], w: 1.3, hi: base + 2.9, wood: '#4d3b2b' }, pipes: [0.18] });
}
/** the two low houses that lean on the tall firewall: olive with a dormer, and yellow */
export function olive(p: Part, len: number, g0: number, g1: number) {
  const xs = [1.15, 3.0, 4.85];
  town(p, len, { wall: '#a79f86', trim: '#bfb79e', sash: '#5a4030', plinth: 'slab#a8a193', g0, g1, xs, low: { lo: 6.7, hi: 8.6, w: 1 }, up: [{ lo: 11.35, hi: 12.65, w: 1 }], strings: [[9.1, 0.1, 0.05]], eave: 14.6, out: 0.4, cornice: 0.5, door: { x: xs[0], w: 1.05, hi: 7.9, wood: '#5b4a35' }, pipes: [len - 0.12] });
  for (const x of xs) for (const [a, b, c, h] of [[-0.62, 0.62, 9.4, 9.45], [-0.62, 0.62, 10.95, 11], [-0.62, -0.57, 9.4, 11], [0.57, 0.62, 9.4, 11]]) p.box('#bfb79e', x + a, x + b, c, h, 0, 0.025);
  p.ball('#a39877', [xs[1], 10.2, 0], [0.16, 0.2, 0.06], 8);
}
export function yellow(p: Part, len: number, g0: number, g1: number) {
  const xs = [1.15, 3.0, 4.85];
  town(p, len, { wall: '#d9bd7c', trim: '#e4d3a6', sash: '#6d3f36', plinth: 'slab#a8a193', g0, g1, xs, low: { lo: 6.4, hi: 8.3, w: 1.05 }, up: [{ lo: 9.35, hi: 11.0, w: 1.1 }, { lo: 12.25, hi: 13.75, w: 1.15 }], strings: [[11.45, 0.18, 0.1]], eave: 14.75, out: 0.4, cornice: 0.5, door: { x: xs[2], w: 1.05, hi: 7.6, wood: '#5b3a2a' } });
  // flat strips between the bays of the lower floor
  for (const x of [0.12, 2.07, 3.92, 5.85]) p.box('#cfb371', x - 0.1, x + 0.1, 8.7, 11.4, 0, 0.035);
}

/** hood that swings up in the middle, with a small scrolled leaf at its crown */
function bent(p: Part, m: Mat, x: number, y: number, hw: number) {
  const n = 14;
  const at = (i: number): Pt2 => { const t = (i / n) * 2 - 1; const k = Math.max(0, 1 - Math.abs(t) / 0.72); return [x + t * hw, y + 0.27 * (k * k * (3 - 2 * k))]; };
  const side: Pt2[] = [[0, 0], [0.06, 0.02], [0.1, 0.08], [0.22, 0.12], [0.27, 0.19], [0.27, 0.23], [0, 0.27]];
  for (let i = 0; i < n; i++) for (let k = 0; k + 1 < side.length; k++) {
    const [a, b] = [at(i), at(i + 1)];
    p.quad(k === side.length - 2 ? 'metal#7d8283' : m, [a[0], a[1] + side[k][1], side[k][0]], [b[0], b[1] + side[k][1], side[k][0]], [b[0], b[1] + side[k + 1][1], side[k + 1][0]], [a[0], a[1] + side[k + 1][1], side[k + 1][0]]);
  }
  for (const s of [-1, 1]) for (let k = 1; k + 1 < side.length; k++) { const c = (q: Pt2): [number, number, number] => [x + s * hw, y + q[1], q[0]]; if (s < 0) p.tri(m, c(side[0]), c(side[k]), c(side[k + 1])); else p.tri(m, c(side[0]), c(side[k + 1]), c(side[k])); }
  for (const s of [-1, 1] as const) volute(p, m, x + s * 0.09, y + 0.27, 0.12, 0.08, s, 0.14, 1.4);
  palmette(p, m, x, y + 0.33, 0.24, 0.2, 0.2, 0.05, 5);
}
const EIGHT = { wall: '#ebe8e1', trim: '#dfdbd1', sash: '#8d9092', stone: '#c2ad91' };
/**
 * Schreyvogelgasse 8, white house at the end of the ramp: arched windows below, bent hoods over the first floor. Its front of seven bays bends in the middle, so it
 * comes in two pieces; `door` is the bay of the stone portal under the gilded eye of Providence.
 */
export function eight(p: Part, len: number, g0: number, g1: number, bays: number, door = -1) {
  const g = (x: number) => g0 + ((g1 - g0) * x) / len;
  const [s1, eave, w] = [6.35, 14.15, 1.05];
  const xs = middles(0.3, len - 0.3, bays);
  const base = Math.min(g0, g1) - 0.9;
  const low = xs.filter((_, i) => i !== door).map((x): Win => ({ x, w, lo: 3.95, hi: 5.65, arch: true }));
  const d: Win | undefined = xs[door] === undefined ? undefined : { x: xs[door], w: 1.15, lo: g(xs[door]) + 0.15, hi: 5.75, arch: true };
  p.wall(EIGHT.wall, 0, len, base, s1, d ? [...low, d] : low, 0, 0.2);
  p.wall(EIGHT.wall, 0, len, s1, 10.2, row(xs, w, 7.5, 9.15), 0, 0.2);
  p.wall(EIGHT.wall, 0, len, 10.2, eave - 0.3, row(xs, w, 11.05, 12.55), 0, 0.2);
  // ground floor in broad bands, sunk square round every arch
  const field = xs.map((x): Win => ({ x, w: 1.62, lo: 3, hi: 6 }));
  for (const [a, b] of [[Math.max(g0, g1) + 0.55, 3.55], [3.6, 4.4], [4.45, 5.25], [5.3, 6.1]]) if (b > a) p.courses('#e7e3da', 0, len, a, b, 0, 0.05, 2, field, 0, 0.0);
  for (const o of low) { p.pane(o, -0.1, EIGHT.sash, 2, 3, 0.055); p.box(EIGHT.trim, o.x - 0.62, o.x + 0.62, o.lo - 0.12, o.lo, 0, 0.12); p.arc(EIGHT.trim, o.x, o.hi - w / 2, w / 2, w / 2 + 0.1, 0, 0.04); }
  p.prism('#ddd9cf', [[0, g0 - 0.7], [len, g1 - 0.7], [len, g1 + 0.5], [0, g0 + 0.5]], -0.02, 0.09);
  mould(p, EIGHT.trim, 0, len, [[0, s1 - 0.12], [0.1, s1 - 0.1], [0.12, s1], [0.24, s1 + 0.08], [0.26, s1 + 0.2], [0, s1 + 0.3]]);
  // tall strips between the bays of the upper floors
  for (let i = 0; i <= bays; i++) { const x = i ? (i < bays ? (xs[i - 1] + xs[i]) / 2 : len - 0.17) : 0.17; p.box(EIGHT.wall, x - (i && i < bays ? 0.3 : 0.15), x + (i && i < bays ? 0.3 : 0.15), s1 + 0.3, eave - 0.85, 0, 0.05); }
  for (const x of xs) {
    for (const o of [{ x, w, lo: 7.5, hi: 9.15 }, { x, w, lo: 11.05, hi: 12.55 }]) light(p, o, 0, { frame: EIGHT.trim, sash: EIGHT.sash, w: 0.07, d: 0.04, deep: 0.07, sill: 0.13, rows: 3 });
    p.box(EIGHT.trim, x - 0.6, x + 0.6, 6.85, 7.25, 0, 0.03); p.box(EIGHT.trim, x - 0.6, x + 0.6, 10.3, 10.85, 0, 0.03);
    bent(p, EIGHT.trim, x, 9.62, 0.88);
  }
  mould(p, EIGHT.trim, 0, len, geison(eave - 0.85, eave, 0.7));
  p.quad('metal#7d4438', [0, eave + 0.01, 0.72], [len, eave + 0.01, 0.72], [len, eave + 0.25, -0.3], [0, eave + 0.25, -0.3]);
  gutter(p, 'metal#7d4438', [[0, 0.74], [len, 0.74]], eave + 0.02);
  if (!d) return;
  // portal: door of grey panels between turned pilasters, shell and two vases on a bent slab
  const [x, m] = [d.x, EIGHT.stone];
  doors(p, d, -0.12, '#7f868a', { transom: 5.0 });
  for (const s of [-1, 1] as const) {
    const c = x + s * 0.86;
    p.box(m, c - 0.24, c + 0.24, g(x) - 0.4, g(x) + 0.7, 0, 0.34);
    p.box(m, c - 0.19, c + 0.19, g(x) + 0.7, 5.35, 0, 0.26);
    p.box(m, c - 0.11, c + 0.11, g(x) + 0.95, 4.9, 0.26, 0.3);
    p.box(m, x + s * 0.63 - 0.07, x + s * 0.63 + 0.07, g(x), 5.2, -0.12, 0.2);
    volute(p, m, c, 5.55, 0.26, 0.2, s, 0.18, 1.7);
    p.box(m, c - 0.25, c + 0.25, 5.35, 6.0, 0, 0.3);
    mould(p, m, c - 0.32, c + 0.32, [[0.3, 6.0], [0.4, 6.05], [0.48, 6.12], [0.48, 6.2], [0, 6.28]]);
    vase(p, m, c, 6.26, 0.24, 0.8);
  }
  p.curve(() => { const k = 12; for (let i = 0; i < k; i++) { const at = (j: number): [number, number, number] => { const t = j / k; return [x - 0.86 + 1.72 * t, 6.1 + 0.32 * Math.sin(t * Math.PI), 0.22]; }; p.limb(m, at(i), at(i + 1), 0.14, 0.14, 8); } });
  const n = 12;
  for (let i = 0; i < n; i++) { const f = (j: number): Pt2 => { const a = Math.PI * (j / n); return [x - Math.cos(a) * 0.575, 5.175 + Math.sin(a) * 0.575]; }; const [a, b] = [f(i), f(i + 1)]; p.prism(m, [a, b, [b[0], 6.1], [a[0], 6.1]], 0, 0.16); }
  palmette(p, m, x, 6.42, 0.16, 0.8, 0.62, 0.16, 9);
  p.ball(m, [x, 6.5, 0.32], [0.16, 0.22, 0.14], 9);
  p.box('#a89f90', x - 0.8, x + 0.8, g(x) - 0.4, g(x) + 0.15, -0.1, 0.5);
  p.box('#efece2', x + 1.55, x + 1.85, 5.5, 5.76, 0.05, 0.08); p.text('#2b2b2b', '8', x + 1.7, 5.56, 0.14, 0.08, 0.004);
  // the gilded eye in its rays
  const gold = 'metal#d9a83c';
  p.detail(0.06, () => { for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2; const r = 0.3 + 0.12 * hash(i, 4) + 0.06 * Math.abs(Math.cos(a)); p.limb(gold, [x + Math.cos(a) * 0.1, 9.5 + Math.sin(a) * 0.08, 0.1], [x + Math.cos(a) * r, 9.5 + Math.sin(a) * r * 0.85, 0.07], 0.018, 0.005, 4); } });
  p.prism(gold, [[x - 0.17, 9.39], [x + 0.17, 9.39], [x, 9.68]], 0.05, 0.14);
  p.ball(gold, [x, 9.48, 0.14], [0.07, 0.04, 0.03], 8);
}
/** Schreyvogelgasse 4-6: pale rose below, banded green above, windows framed in rose */
export function green(p: Part, len: number, g0: number, g1: number) {
  const g = (x: number) => g0 + ((g1 - g0) * x) / len;
  const [wall, rose, sash] = ['#b7c7a3', '#dccfc3', '#f0ece4'];
  const xs = [1.35, 3.85, 6.35, 8.9];
  const top = Math.max(g0, g1);
  const low: Win[] = xs.map((x, i) => (i === 0 ? { x, w: 1.25, lo: g(x) + 0.1, hi: top + 2.75 } : { x, w: 1.05, lo: top + 0.75, hi: top + 2.35 }));
  const s1 = 5.55;
  p.wall(rose, 0, len, Math.min(g0, g1) - 0.9, s1, low, 0, 0.2);
  const rows: Pt2[] = [[6.0, 7.55], [8.75, 10.3], [11.55, 13.0]];
  const cuts = [s1, 8.2, 11.05, 14.35];
  rows.forEach(([lo, hi], r) => p.wall(r < 2 ? '#9cae89' : wall, 0, len, cuts[r], cuts[r + 1], row(xs, 1, lo, hi), 0, 0.2));
  p.courses(wall, 0, len, s1 + 0.12, 11.0, 0, 0.035, 0.36, rows.slice(0, 2).flatMap(([lo, hi]) => xs.map((x) => ({ x, w: 1.3, lo: lo - 0.15, hi: hi + 0.2 }))), 0, 0.035);
  mould(p, wall, 0, len, belt(s1 - 0.1, s1 + 0.14, 0.12)); mould(p, wall, 0, len, belt(10.95, 11.1, 0.07));
  rows.forEach(([lo, hi], r) => xs.forEach((x) => {
    light(p, { x, w: 1, lo, hi }, 0, { frame: rose, sash, w: 0.15, d: 0.05, deep: 0.06, sill: 0.12, rows: 3 });
    if (!r) p.box('#5a4037', x - 0.72, x + 0.72, hi + 0.24, hi + 0.36, 0, 0.2);
    if (r === 1) p.arc(wall, x, hi + 0.02, 0.66, 0.74, 0, 0.05);
  }));
  for (const o of low.slice(1)) light(p, o, 0, { frame: '#e8dfd6', sash: '#8ea0a6', w: 0.08, d: 0.03, deep: 0.08, sill: 0.1, rows: 3 });
  doors(p, low[0], -0.12, '#e9e5dc', { glass: true });
  p.prism('#cbbfb3', [[2.1, g(2.1) - 0.7], [len, g1 - 0.7], [len, g1 + 0.4], [2.1, g(2.1) + 0.4]], -0.02, 0.06);
  mould(p, '#d8dcc8', 0, len, geison(13.65, 14.35, 0.5));
  gutter(p, 'metal#6f9a80', [[0, 0.52], [len, 0.52]], 14.38);
  pipe(p, 'metal#6f9a80', 0.12, g0 + 0.05, 14.2, 0.1);
}

/** white firewall of the Pasqualatihaus over the Dreimäderlhaus: a column of windows at its right end, a few loose ones, broad strips of flues */
export function firewall(p: Part, len: number, top: number) {
  const m = '#e4e2dc';
  const big: Win[] = [15.2, 18.6, 22.0, 25.4].map((lo) => ({ x: len - 2.6, w: 1.25, lo, hi: lo + 1.7 }));
  const small: Win[] = [{ x: 3.1, w: 0.55, lo: 29.2, hi: 29.95 }, { x: len - 1.6, w: 0.5, lo: 30, hi: 30.6 }, { x: 8, w: 0.5, lo: 28.3, hi: 29.1 }, { x: 5.9, w: 1.05, lo: 26.2, hi: 27.3 }, { x: 2.4, w: 1.05, lo: 26.9, hi: 28 }];
  // one storey-high strip per window row, so that every opening is cut only once
  const cuts = [4, 17.7, 21.1, 24.5, 28.15, top];
  const all = [...big, ...small];
  cuts.slice(1).forEach((y1, i) => { const y0 = cuts[i]; p.wall(m, 0, len, y0, y1, all.filter((o) => o.lo >= y0 && o.hi <= y1), 0, 0.2); });
  for (const o of big) light(p, o, 0, { frame: '#d6d3ca', sash: '#7a7f62', w: 0.06, d: 0.03, sill: 0.1 });
  for (const o of small.filter((w) => all.includes(w) && cuts.some((y, i) => i && w.lo >= cuts[i - 1] && w.hi <= y))) p.pane(o, -0.12, '#6b665c', 1, 1, 0.05);
}
