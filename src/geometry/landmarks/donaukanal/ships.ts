import type { Pt2 } from '../../../types';
import { area, Part, type Mat, type V3 } from '../../heroes/iconicKit';

/**
 * Ships and pontoons on the Donaukanal as they lie on the air photograph of the city, drawn from photographs: the Twin City Liner to
 * Bratislava, the MS Vindobona painted after Friedensreich Hundertwasser, the Badeschiff with its two pools, landing stages.
 */
const WHITE: Mat = '#e6e7e3', RAIL: Mat = 'metal#c3c8c8', GLASS: Mat = 'glass#26323a';

const facing = (r: Pt2[]): Pt2[] => (area(r) > 0 ? r : [...r].reverse());
/** strip of windows round a plan: parapet, panes between posts, head */
export function glazing(p: Part, ring: Pt2[], y0: number, y1: number, o: { wall: Mat; sill: number; head: number; step: number; post: Mat; w?: number; glass?: Mat; skip?: number[]; lit?: boolean }) {
  const r = facing(ring);
  r.forEach((a, i) => {
    if (o.skip?.includes(i)) return;
    p.on(a, r[(i + 1) % r.length], (q, l) => {
      if (o.sill) q.box(o.wall, 0, l, y0, y0 + o.sill, -0.08, 0, true);
      if (o.head) q.box(o.wall, 0, l, y1 - o.head, y1, -0.08, 0, true);
      const n = Math.max(1, Math.round(l / o.step));
      const w = o.w ?? 0.08;
      for (let k = 0; k < n; k++) {
        const lit = o.lit !== false && Math.abs(Math.sin(k * 12.9 + a[0])) > 0.35;
        q.flat(o.glass ?? (lit ? 'warm#34424a' : GLASS), (k * l) / n, ((k + 1) * l) / n, y0 + o.sill, y1 - o.head, -0.06);
        q.box(o.post, (k * l) / n - w / 2, (k * l) / n + w / 2, y0 + o.sill, y1 - o.head, -0.06, 0.02);
      }
    });
  });
}
/** railing of round bars */
export function bars(p: Part, line: V3[], h: number, m: Mat, step = 1.4, rows = 3) {
  for (let i = 0; i + 1 < line.length; i++) {
    const [a, b] = [line[i], line[i + 1]];
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const n = Math.max(1, Math.round(l / step));
    const at = (t: number, y: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + y, a[2] + (b[2] - a[2]) * t];
    for (let k = 0; k <= n; k++) p.limb(m, at(k / n, 0), at(k / n, h), 0.02, 0.02, 4);
    for (let r = 0; r < rows; r++) p.limb(m, at(0, (h * (r + 1)) / rows), at(1, (h * (r + 1)) / rows), r === rows - 1 ? 0.025 : 0.014, r === rows - 1 ? 0.025 : 0.014, 4);
  }
}
/** outline of a hull: blunt at the stern (x 0), drawn out to the bow (x L) */
function outline(L: number, W: number, bow: number, stern: number, k = 1): Pt2[] {
  const half: Pt2[] = [];
  for (let i = 0; i <= 4; i++) half.push([(stern * i) / 4, (W / 2) * k * (0.72 + 0.28 * Math.sin((Math.PI * i) / 8))]);
  for (let i = 0; i <= 8; i++) half.push([L - bow + (bow * i) / 8, (W / 2) * k * Math.sqrt(Math.max(0, 1 - (i / 8) ** 2.4))]);
  return [...half, ...half.slice(0, -1).reverse().map(([x, z]): Pt2 => [x, -z])];
}
function hull(p: Part, L: number, W: number, bow: number, stern: number, y0: number, y1: number, tones: Array<[number, Mat]>, deck: Mat, sheer = 0.4) {
  const rise = (x: number) => sheer * Math.max(0, (x - (L - bow * 1.6)) / (bow * 1.6)) ** 2;
  const foot = outline(L - 0.9, W * 0.93, bow * 0.8, stern);
  let low = foot;
  const top = outline(L, W, bow, stern);
  let h = y0;
  for (const [t, m] of tones) {
    const y = y0 + (y1 - y0) * t;
    const next = foot.map((u, i): Pt2 => [u[0] + (top[i][0] - u[0]) * t, u[1] + (top[i][1] - u[1]) * t]);
    p.curve(() => low.forEach((a, i) => {
      const j = (i + 1) % low.length;
      const f = (v: number, x: number) => v + rise(x) * ((v - y0) / (y1 - y0));
      p.quad(m, [a[0], f(h, a[0]), a[1]], [low[j][0], f(h, low[j][0]), low[j][1]], [next[j][0], f(y, next[j][0]), next[j][1]], [next[i][0], f(y, next[i][0]), next[i][1]]);
      p.quad(m, [low[j][0], f(h, low[j][0]), low[j][1]], [a[0], f(h, a[0]), a[1]], [next[i][0], f(y, next[i][0]), next[i][1]], [next[j][0], f(y, next[j][0]), next[j][1]]);
    }));
    [low, h] = [next, y];
  }
  const c: Pt2 = [L / 2, 0];
  top.forEach((a, i) => { const b = top[(i + 1) % top.length]; p.up(deck, [a[0], y1 + rise(a[0]), a[1]], [b[0], y1 + rise(b[0]), b[1]], [c[0], y1, c[1]]); });
  return (x: number) => y1 + rise(x);
}
const rect = (x0: number, x1: number, z0: number, z1: number): Pt2[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const taper = (x0: number, x1: number, w: number, nose: number, k = 0.6): Pt2[] => [[x0, -w], [x1 - nose, -w], [x1, -w * k], [x1, w * k], [x1 - nose, w], [x0, w]];

/** MS Vindobona: two decks with purple panels in wobbly white frames, blue posts with golden balls */
function vindobona(): Part {
  const p = new Part();
  const [L, W] = [40, 7.4];
  const [GRN, PUR, BLU, GOLD]: Mat[] = ['#1d7a50', '#6d4a8c', '#2f5f9c', 'metal#d9b23a'];
  hull(p, L, W, 8.5, 2.5, -0.5, 1.15, [[0.45, '#16221c'], [0.62, GRN], [0.94, WHITE], [1, GRN]], GRN, 0.7);
  const [d1, d2] = [taper(1.2, L - 8.5, 3.35, 2.4), taper(2.6, L - 12.5, 3.2, 2.2)];
  const wobble = (ring: Pt2[], y: number, h: number) => {
    const r = facing(ring);
    r.forEach((a, i) => p.on(a, r[(i + 1) % r.length], (q, l) => {
      const n = Math.max(1, Math.round(l / 2.35));
      for (let k = 0; k < n; k++) {
        const [u, v] = [(k * l) / n + 0.14, ((k + 1) * l) / n - 0.14];
        const j = (s: number) => 0.07 * Math.sin(k * 7.3 + s * 2.1 + i);
        q.prism(PUR, [[u + j(1), y + 0.1 + j(2) * 0.5], [v + j(3), y + 0.13 + j(4) * 0.5], [v + j(5), y + h - 0.13], [u + j(6), y + h - 0.1 + j(7) * 0.4]], 0, 0.03);
      }
    }));
  };
  glazing(p, d1, 1.2, 3.55, { wall: WHITE, sill: 0.95, head: 0.2, step: 2.35, post: WHITE, w: 0.24 });
  wobble(d1, 1.25, 0.82);
  p.volume(outline(L - 6.4, W, 5, 1.4).map(([x, z]): Pt2 => [x + 0.5, z]), 3.55, 3.72, GRN, WHITE);
  glazing(p, d2, 3.72, 5.95, { wall: WHITE, sill: 0.85, head: 0.2, step: 2.35, post: WHITE, w: 0.2 });
  wobble(d2, 3.76, 0.72);
  // roof with raised hatches
  p.volume(taper(1.6, L - 11.4, 3.55, 2.6), 5.95, 6.15, '#2c8a68', WHITE);
  for (const [a, b] of [[4, 9], [10, 15.5], [16.5, 21]]) p.box('#35936f', a, b, 6.15, 6.3, -2.3, 2.3, true);
  p.box('#7d6fae', 21.6, 26, 6.15, 6.2, -2.6, 2.6);
  // blue posts from deck to deck
  for (let x = 2; x <= L - 12; x += 2.35) for (const s of [-1, 1]) {
    p.limb(BLU, [x, 1.2, s * 3.62], [x, 6.35, s * 3.62], 0.075, 0.075, 6);
    p.ball(GOLD, [x, 6.55, s * 3.62], 0.21, 8);
  }
  for (const [x, z] of [[L - 9, 2.2], [L - 9, -2.2], [L - 4.4, 1.4], [L - 4.4, -1.4]]) {
    p.limb(BLU, [x, 1.3, z], [x, 2.6, z], 0.06, 0.06, 6);
    p.ball(GOLD, [x, 2.75, z], 0.17, 8);
  }
  bars(p, [[L - 8.4, 1.4, 3.3], [L - 4, 1.6, 2.4], [L - 0.6, 1.9, 0], [L - 4, 1.6, -2.4], [L - 8.4, 1.4, -3.3]], 0.95, WHITE, 1.2);
  for (const s of [-1, 1]) for (const x of [6, 15.4, 24.8]) p.arc('#c8402e', x, 4.55, 0.22, 0.38, s > 0 ? 3.24 : -3.34, s > 0 ? 3.34 : -3.24, 0, 2 * Math.PI, 14);
  p.limb(WHITE, [L - 14, 6.1, 0], [L - 14.8, 7.9, 0], 0.07, 0.04, 6);
  return p;
}

/** Twin City Liner: aluminium catamaran, long dark windows between red lines, deck with seats and wheelhouse on top */
function twinCity(): Part {
  const p = new Part();
  const ALU: Mat = '#c9cdce', RED: Mat = '#c23b34', DECK: Mat = '#8d9ba6';
  const [L, W] = [33, 8.6];
  for (const s of [-1, 1]) {
    // the two hulls
    const h = new Part();
    hull(h, L, 2.5, 7, 0.6, -0.4, 1.0, [[0.4, '#30363a'], [1, ALU]], ALU, 0.5);
    p.add(h, 0, 0, s * (W / 2 - 1.25));
  }
  const body = taper(0.4, L - 4.4, W / 2, 3.4, 0.5);
  p.volume(taper(0.2, L - 2.6, W / 2 + 0.05, 5, 0.35), 0.75, 1.05, ALU, ALU);
  glazing(p, body, 1.05, 3.1, { wall: ALU, sill: 0.62, head: 0.3, step: 1.55, post: '#20272b', w: 0.07, glass: GLASS });
  const line = facing(body);
  line.forEach((a, i) => p.on(a, line[(i + 1) % line.length], (q, l) => { q.box(RED, 0, l, 1.42, 1.5, 0, 0.02); q.box(RED, 0, l, 3.0, 3.1, 0, 0.05); }));
  // closed part of the side with the name
  for (const s of [1, -1]) {
    const q = new Part();
    q.box(ALU, -4.4, 4.4, 1.2, 3.0, 0, 0.05, true);
    q.text('#22272a', 'TWIN CITY LINER', 0, 2.05, 0.55, 0.06, 0, 6);
    q.box(RED, -3.9, 3.7, 1.82, 1.9, 0.05, 0.07);
    p.add(q, 8.2, 0, s * (W / 2), s > 0 ? 0 : Math.PI);
  }
  p.volume(taper(0.1, L - 3.6, W / 2 + 0.12, 3.8, 0.5), 3.1, 3.24, DECK, ALU);
  bars(p, [[1.6, 3.24, W / 2], [L - 9, 3.24, W / 2]], 1.05, RAIL, 1.5, 4);
  bars(p, [[1.6, 3.24, -W / 2], [L - 9, 3.24, -W / 2], ], 1.05, RAIL, 1.5, 4);
  bars(p, [[1.6, 3.24, -W / 2], [1.6, 3.24, W / 2]], 1.05, RAIL, 1.5, 4);
  for (let r = 0; r < 4; r++) for (let k = 0; k < 6; k++) {
    if (k === 2 && r < 2) continue;
    const [x, z] = [3.4 + r * 1.25, -2.9 + k * 1.1];
    p.box('#b9bfc1', x, x + 0.45, 3.62, 3.68, z - 0.22, z + 0.22, true);
    p.box('#b9bfc1', x - 0.06, x, 3.68, 4.1, z - 0.22, z + 0.22, true);
    p.limb(RAIL, [x + 0.2, 3.24, z], [x + 0.2, 3.62, z], 0.03, 0.03, 4);
  }
  for (const x of [11, 12.3]) p.box('#d06a3c', x, x + 1, 3.24, 3.8, -1.6, 1.4, true);
  p.box(WHITE, 14, 16.8, 3.24, 4.0, -3.4, -2.7, true);
  // wheelhouse
  const house = taper(17.4, 24.4, 2.5, 1.7, 0.7);
  glazing(p, house, 3.24, 5.5, { wall: ALU, sill: 0.85, head: 0.15, step: 1.3, post: ALU, w: 0.12, glass: GLASS });
  p.volume(taper(17, 25, 2.75, 2, 0.7), 5.5, 5.72, '#3a4044', '#3a4044');
  p.prism(RED, [[24.3, 3.24], [27.6, 3.24], [24.3, 4.0]], -2, 2);
  // mast with radar and dome
  for (const s of [-1, 1]) p.limb(ALU, [17.6, 3.3, s * 0.9], [18.6, 7.2, s * 0.3], 0.07, 0.06, 6);
  p.box(ALU, 18.2, 18.9, 7.1, 7.25, -1.2, 1.2, true);
  p.box(WHITE, 18.45, 18.65, 7.5, 7.62, -1.1, 1.1, true);
  p.ball(WHITE, [18.6, 7.45, 1.1], [0.32, 0.2, 0.32], 8);
  p.ball('#e08040', [18.6, 7.35, -1.1], 0.1, 6);
  for (const x of [9, 20]) p.arc('#c8402e', x, 3.9, 0.22, 0.36, W / 2 + 0.02, W / 2 + 0.1, 0, 2 * Math.PI, 14);
  return p;
}

/** floating stage: steel box with bollards and tyres; x along the bank, its bank side at +z */
function pontoon(L: number, W: number, deck: Mat, m: Mat = '#3a3f42'): Part {
  const p = new Part();
  p.box(m, 0, L, -0.5, 0.75, 0, W, true);
  p.box(deck, 0.12, L - 0.12, 0.75, 0.8, 0.12, W - 0.12, true);
  p.box(m, 0, L, 0.55, 0.62, -0.06, W + 0.06, true);
  for (const x of [0.7, L / 2, L - 0.7]) for (const z of [0.5, W - 0.5]) p.lathe('#26292b', [[0.14, 0.8], [0.12, 1.1], [0.2, 1.14], [0.2, 1.22], [0, 1.24]], x, z, 8);
  for (let x = 1.5; x < L; x += 3) p.arc('#1d1f20', x, 0.2, 0.18, 0.36, W + 0.02, W + 0.2, 0, Math.PI * 2, 10);
  bars(p, [[0.15, 0.8, 0.15], [L - 0.15, 0.8, 0.15]], 1.05, RAIL, 1.8);
  return p;
}
/** gangway from the quay (y1) down to a pontoon (y0), along +z of length l */
function gangway(p: Part, x: number, z0: number, z1: number, y0: number, y1: number, w = 1.5, m: Mat = '#8d9190') {
  const [a, b] = [y0, y1];
  p.quad(m, [x - w / 2, a, z0], [x - w / 2, b, z1], [x + w / 2, b, z1], [x + w / 2, a, z0]);
  p.quad(m, [x + w / 2, a, z0], [x + w / 2, b, z1], [x - w / 2, b, z1], [x - w / 2, a, z0]);
  for (const s of [-1, 1]) {
    p.limb(m, [x + (s * w) / 2, a - 0.1, z0], [x + (s * w) / 2, b - 0.1, z1], 0.1, 0.1, 5);
    bars(p, [[x + (s * w) / 2, a, z0], [x + (s * w) / 2, b, z1]], 1.05, RAIL, 1.2);
  }
}

/** Badeschiff: a barge 64 m long with terraces and a glass hall, then two pools in frames of their own */
function badeschiff(): Part {
  const p = new Part();
  const BLACK: Mat = '#2a2e30', ORANGE: Mat = '#d2623a', WOOD: Mat = '#8c7a66', BLUE: Mat = '#3f6fae';
  const [L, W] = [64.5, 8.2];
  p.box(BLACK, 0, L, -0.6, 2.4, 0, W, true);
  p.box('#565c5e', -0.05, L + 0.05, 2.3, 2.45, -0.05, W + 0.05, true);
  p.box(ORANGE, -0.12, 0, 1.1, 2.4, 0.2, W - 0.2, true);
  p.box(WOOD, 0.2, L - 0.2, 2.45, 2.55, 0.2, W - 0.2, true);
  // cabin of the restaurant below the front terrace, with the name on its end
  p.box('#cfd3cf', 0.6, 19.4, 2.55, 5.2, 0.5, W - 0.5, true);
  for (const s of [-1, 1]) for (let x = 1.6; x < 19; x += 2.2) {
    const q = new Part();
    q.pane({ x: 0, w: 1.7, lo: 3.1, hi: 4.7 }, 0.02, '#3b4144', 2, 0, 0.07);
    p.add(q, x, 0, s > 0 ? W - 0.5 : 0.5, s > 0 ? 0 : Math.PI);
  }
  const sign = new Part();
  sign.box('#dfe3e1', -3.4, 3.4, 3.3, 5.1, 0, 0.08, true);
  sign.text(BLUE, 'BADESCHIFF WIEN', 0, 4.2, 0.62, 0.09, 0, 6);
  p.add(sign, 0.55, 0, W / 2, -Math.PI / 2);
  p.box(WOOD, 0.4, 19.6, 5.2, 5.32, 0.3, W - 0.3, true);
  bars(p, [[19.6, 5.32, 0.35], [0.45, 5.32, 0.35], [0.45, 5.32, W - 0.35], [19.6, 5.32, W - 0.35]], 1.05, RAIL, 1.6);
  for (const [x, z] of [[2.5, 6], [15, 6.2], [12.5, 2.4]]) p.parasol(x, z, 5.32, 3, 3, 0.3, BLUE);
  // terrace amidships: tables, benches, sails
  for (let i = 0; i < 26; i++) {
    const [x, z] = [21 + (i % 13) * 1.75, i < 13 ? 1.7 : 6.3];
    p.box('#e7e4dc', x, x + 1.2, 3.22, 3.28, z - 0.35, z + 0.35, true);
    p.limb('#5a5f60', [x + 0.6, 2.55, z], [x + 0.6, 3.22, z], 0.04, 0.04, 4);
    for (const s of [-1, 1]) p.box('#b59a78', x, x + 1.2, 2.95, 3.0, z + s * 0.75 - 0.15, z + s * 0.75 + 0.15, true);
  }
  for (const [x, z] of [[24, 4], [30, 4.2], [35.5, 4]]) p.parasol(x, z, 2.55, 4, 4, 0.1);
  // hall with a grey roof
  const hall = rect(43.7, 56, 0.4, W - 0.4);
  glazing(p, hall, 2.55, 5.4, { wall: '#4a5052', sill: 0.3, head: 0.35, step: 1.6, post: '#4a5052' });
  p.box('#a9b3b8', 43.3, 56.4, 5.4, 5.65, 0, W, true);
  p.box(ORANGE, 45.4, 54.4, 5.65, 5.75, W - 1.1, W - 0.2, true);
  for (let i = 0; i < 9; i++) p.box('#7e6a55', 57.4 + (i % 3) * 2.3, 59 + (i % 3) * 2.3, 2.55, 3.0, 1 + Math.floor(i / 3) * 2.4, 1.7 + Math.floor(i / 3) * 2.4, true);
  bars(p, [[19.6, 2.55, 0.25], [L - 0.3, 2.55, 0.25]], 1.05, RAIL, 1.8);
  bars(p, [[19.6, 2.55, W - 0.25], [43.3, 2.55, W - 0.25]], 1.05, RAIL, 1.8);
  // the pools
  const X = 66;
  p.box('#4c5254', X, X + 33, -0.5, 1.6, 0, W + 0.3, true);
  p.box('#8f8b80', X + 0.1, X + 32.9, 1.6, 1.7, 0.1, W + 0.2, true);
  for (const [a, b] of [[2.1, 9], [24, 31]]) for (const [c, d] of [[0.9, 3.6], [4.8, 7.6]]) {
    p.box('#e3e6e2', X + a - 0.3, X + b + 0.3, 1.7, 2.0, c - 0.3, d + 0.3, true);
    p.box('#3fb3b4', X + a, X + b, 1.9, 2.02, c, d);
    p.box('#69cfcc', X + a + 0.2, X + b - 0.2, 2.02, 2.03, (c + d) / 2 - 0.12, (c + d) / 2 + 0.12);
  }
  p.box('#6f665c', X + 9.8, X + 23.4, 1.7, 2.3, 0.2, W + 0.1, true);
  p.box('#33383a', X + 12, X + 21, 2.3, 4.3, 2.8, 5.8, true);
  for (let i = 0; i < 16; i++) p.box(BLUE, X + 10.3 + (i % 8) * 1.6, X + 11.5 + (i % 8) * 1.6, 2.5, 2.62, i < 8 ? 0.7 : 6.6, i < 8 ? 1.4 : 7.3, true);
  p.box(ORANGE, X - 1.4, X + 9.4, 2.35, 2.5, 3.8, 4.6, true);
  bars(p, [[X + 0.2, 1.7, 0.15], [X + 32.8, 1.7, 0.15], [X + 32.8, 1.7, W + 0.1]], 1.05, RAIL, 1.8);
  return p;
}

/** all of it at the height of the water; [x, z] of a corner and the direction along the ship */
export function ships(p: Part, water: (x: number, z: number) => number) {
  const put = (q: Part, a: Pt2, b: Pt2, up = 0) => p.add(q, a[0], water(...a) + up, a[1], Math.atan2(a[1] - b[1], b[0] - a[0]));
  put(vindobona(), [741.8, -642.2], [702, -649.4]);
  // the liner lies outside its covered stage
  put(twinCity(), [566.5, -694.5], [535, -709.5]);
  const stage = pontoon(30, 6.8, '#8b9092');
  stage.box(WHITE, 5, 27, 3.5, 3.62, 0.5, 6.4, true);
  for (const x of [5.4, 10.8, 16.2, 21.4, 26.6]) for (const z of [0.7, 6.1]) stage.limb('#d9dcda', [x, 0.8, z], [x, 3.5, z], 0.05, 0.05, 6);
  for (let i = 0; i < 4; i++) {
    const [a, b] = [5 + i * 5.5, 10.5 + i * 5.5];
    stage.quad(WHITE, [a, 3.62, 0.5], [a, 4.4, 3.4], [b, 4.4, 3.4], [b, 3.62, 0.5]);
    stage.quad(WHITE, [a, 3.62, 6.4], [b, 3.62, 6.4], [b, 4.4, 3.4], [a, 4.4, 3.4]);
  }
  for (const x of [5, 27]) for (const s of [0, 1]) stage.tri(WHITE, ...(s ? [[x, 3.62, 0.5], [x, 3.62, 6.4], [x, 4.4, 3.4]] : [[x, 3.62, 6.4], [x, 3.62, 0.5], [x, 4.4, 3.4]]) as [V3, V3, V3]);
  gangway(stage, 1.6, 6.6, 10.4, 0.8, 2.6);
  put(stage, [534.6, -701.5], [563, -688.4]);
  const second = pontoon(28, 3.4, '#8b9092');
  second.box('#c9cdcb', 12, 20, 0.8, 3.4, 0.4, 3, true);
  put(second, [574.6, -684], [606, -671.6]);
  const DDSG = pontoon(19.5, 5.2, '#8e8f8c', '#22282b');
  DDSG.box('#4c5254', -10.5, 0, 0.2, 0.7, 0.6, 2, true);
  DDSG.box('#4c5254', 19.5, 31, 0.2, 0.7, 1.4, 2.8, true);
  for (const x of [2, 17]) DDSG.limb('#1f2a30', [x, 0.8, 2.6], [x, 8.6, 2.6], 0.12, 0.06, 7);
  DDSG.tri(WHITE, [2, 8.4, 2.6], [2, 7, 2.6], [3.6, 7.5, 2.7]);
  DDSG.tri(WHITE, [2, 7, 2.6], [2, 8.4, 2.6], [3.6, 7.5, 2.7]);
  DDSG.box('#30383c', 12, 14, 0.8, 1.7, 3, 4.2, true);
  gangway(DDSG, 9.2, 5, 11.6, 0.8, 2.8);
  put(DDSG, [701.6, -644.6], [721, -640.6]);
  const small = pontoon(22.6, 5.2, '#a5a9a7');
  gangway(small, 11.6, 5, 12.4, 0.8, 2.5);
  put(small, [754.8, -636.5], [777.4, -634]);
  const bath = badeschiff();
  gangway(bath, 8.8, 8.2, 17.4, 2.5, 2.6, 1.5);
  gangway(bath, 49.6, 8.2, 20.9, 2.5, 2.88, 2.2);
  for (const x of [63, 71.4, 93.2]) bath.limb('#8c4a36', [x, 1.2, 8.3], [x, 2.2, 17.2], 0.12, 0.12, 6);
  put(bath, [809.8, -638], [874.4, -637.2]);
  // the brown barge below Salztorbrücke
  const barge = pontoon(24.3, 2.9, '#7d6048', '#4a3c33');
  gangway(barge, 13, 2.7, 6.8, 0.8, 2.62, 1.2);
  put(barge, [270.65, -1070.3], [281, -1048.3]);
  // rescue and patrol boats at the last stage
  const last = pontoon(15, 3.8, '#4a4f50');
  gangway(last, 7.4, 3.6, 8.7, 0.8, 2.66, 1.2);
  put(last, [922, -629.6], [937, -629.2]);
  for (const [a, b, m] of [[[923, -630.6], [928.6, -631.4], '#d9dcda'], [[929.4, -631.2], [937, -632.6], '#c4c8c8'], [[935.4, -628], [941.8, -629.4], '#e3e5e2']] as Array<[Pt2, Pt2, Mat]>) {
    const q = new Part();
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    hull(q, l, 2.2, l * 0.4, 0.4, -0.3, 0.75, [[0.35, '#2d3436'], [1, m]], '#9aa3a6', 0.35);
    glazing(q, taper(l * 0.3, l * 0.62, 0.7, 0.5), 0.75, 1.75, { wall: m, sill: 0.35, head: 0.12, step: 0.7, post: m, w: 0.06, glass: GLASS });
    q.volume(taper(l * 0.28, l * 0.64, 0.8, 0.5), 1.75, 1.85, m, m);
    put(q, a, b);
  }
}
