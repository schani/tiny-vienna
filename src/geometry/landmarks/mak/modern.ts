import { Part, type Mat, type Win } from '../../heroes/iconicKit';
import type { Pt2 } from '../../../types';
import { bricks, pick } from './skin';

/**
 * Wing of the university towards the Wien river (Karl Schwanzer and Eugen Wörle, 1960–1965), its low neighbours, the bridge to the exhibition
 * hall and the terrace plateau over the river path (Peter Noever and Sepp Müller, 1991–1993). River side counted and measured in the photograph
 * "Bibliothek der Universität für Angewandte Kunst"; heights from the laser scan.
 */

const CONCRETE: Mat = '#d5d2c8';
const PLAIN: Mat = '#cbc6b8';
const RAW: Mat = '#aeaaa0';
const STEEL: Mat = 'metal#7d8482';
const FRAME: Mat = '#3d4344';
const PANEL: Mat = '#b0745a';

/** outline: river side, south end, court side, north end */
const W: Pt2[] = [[985.28, -252.47], [969.79, -259.95], [932.4, -182.34], [947.75, -174.89]];
const [TOP, FLOORS, BAYS] = [29.73, 7, 23];
const LINK: Pt2[] = [[948.26, -266.03], [942.06, -256.46], [963.16, -246.2], [968.14, -256.38]];

/** grid of thin concrete fins and floors, brick breasts and bands of windows between them */
function grid(q: Part, len: number, river: boolean) {
  const [e, y0] = [0.35, 0.55];
  const b = (len - 2 * e) / BAYS;
  const h = (TOP - 0.75 - y0) / FLOORS;
  q.flat(PLAIN, 0, len, 0, TOP, -0.62);
  q.box('#b5b0a4', 0, len, 0.05, y0, -0.6, 0);
  for (let j = 0; j <= FLOORS; j++) q.box(CONCRETE, 0, len, y0 + j * h - 0.17, y0 + j * h + 0.17, -0.6, j === FLOORS ? 0 : -0.1);
  for (let i = 0; i <= BAYS; i++) q.box(CONCRETE, e + i * b - 0.13, e + i * b + 0.13, 0.2, TOP - 0.7, -0.6, 0.02);
  for (const s of [0, len - e]) q.box(CONCRETE, s, s + e, 0.2, TOP, -0.6, 0.02);
  q.box(CONCRETE, 0, len, TOP - 0.75, TOP + 0.12, -0.6, 0.06);
  q.box('metal#b4b8b6', -0.05, len + 0.05, TOP + 0.12, TOP + 0.18, -0.6, 0.12);
  for (let j = 0; j < FLOORS; j++) for (let i = 0; i < BAYS; i++) {
    const [l, r] = [e + i * b + 0.13, e + (i + 1) * b - 0.13];
    const y = y0 + j * h + 0.17;
    const [sill, head] = [y + 1.02, y0 + (j + 1) * h - 0.17];
    const door = river && !j && (i === 2 || i === 19);
    if (!door) {
      q.flat(PANEL, l, r, y, sill, -0.36);
      if (j < 2) bricks(q, l, r, y, sill, [], 'red', j ? 0 : 9, -0.36);
      q.box('#b9bdba', l, r, sill, sill + 0.05, -0.5, -0.3);
    }
    const o: Win = { x: (l + r) / 2, w: r - l, lo: door ? y - 0.1 : sill + 0.05, hi: head };
    q.pane(o, -0.5, FRAME, 1, 1, 0.055, '#4b5a63');
    const k = pick(i * 1.7 + j, j * 2.3 + (river ? 0 : 5));
    const m = k < 0.5 ? l + (r - l) * 0.27 : r - (r - l) * 0.27;
    q.flat(FRAME, m - 0.03, m + 0.03, o.lo, o.hi, -0.45);
    q.flat(FRAME, l, r, head - 0.5, head - 0.45, -0.45);
    // blinds at different heights, a window ajar here and there
    if (k > 0.8) { const d = head - (head - o.lo) * (0.3 + 0.65 * pick(j, i)); q.flat('#c3c6c1', l + 0.05, r - 0.05, d, head - 0.05, -0.44); q.detail(0.03, () => { for (let v = d + 0.08; v < head - 0.08; v += 0.09) q.flat('#9da29e', l + 0.05, r - 0.05, v, v + 0.012, -0.436); }); }
    else if (k < 0.1 && !door) q.quad('metal#8a9aa2', [l + 0.1, head - 0.5, -0.12], [m - 0.05, head - 0.5, -0.12], [m - 0.05, head - 0.06, -0.44], [l + 0.1, head - 0.06, -0.44]);
    if (door) {
      q.box(FRAME, (l + r) / 2 - 0.04, (l + r) / 2 + 0.04, 0.6, head, -0.5, -0.38);
      q.box('metal#c4c8c6', (l + r) / 2 - 0.16, (l + r) / 2 - 0.12, 1.3, 2, -0.42, -0.36);
      for (let s = 0; s < 3; s++) q.box('#b5b0a4', l - 0.2, r + 0.2, 0.05, 0.5 - s * 0.14, -0.3, 0.4 + s * 0.32);
    }
  }
}

/** end wall of large slabs */
function blind(q: Part, len: number) {
  q.flat(PLAIN, 0, len, 0, TOP + 0.12, 0);
  q.detail(0.04, () => {
    for (let y = 2.1; y < TOP; y += 2.1) q.flat('#a9a598', 0, len, y - 0.012, y + 0.012, 0.005);
    for (let x = len / 8; x < len - 0.1; x += len / 8) q.flat('#a9a598', x - 0.012, x + 0.012, 0.2, TOP, 0.005);
  });
  q.box('#b5b0a4', -0.05, len + 0.05, 0.05, 0.6, 0, 0.1);
  q.box('metal#b4b8b6', -0.05, len + 0.05, TOP + 0.12, TOP + 0.18, -0.4, 0.06);
}

/** plain block with bands of windows on the sides named */
function low(p: Part, ring: Pt2[], h: number, wall: Mat, rows: Pt2[], sides: number[], pitch = 1.9) {
  ring.forEach((a, i) => p.on(a, ring[(i + 1) % ring.length], (q, len) => {
    if (!sides.includes(i) || len < 2) return q.flat(wall, 0, len, 0, h, 0);
    const n = Math.max(1, Math.round((len - 0.8) / pitch));
    const w = (len - 0.8) / n;
    let from = 0;
    rows.forEach(([lo, hi], k) => {
      const wins = Array.from({ length: n }, (_, j): Win => ({ x: 0.4 + (j + 0.5) * w, w: w - 0.24, lo, hi }));
      const to = k + 1 < rows.length ? (hi + rows[k + 1][0]) / 2 : h;
      q.wall(wall, 0, len, from, to, wins, 0, 0.24);
      for (const o of wins) q.pane(o, -0.22, FRAME, 2, 1, 0.055, '#46545c');
      q.box('#b9bdba', 0.4, len - 0.4, lo - 0.06, lo, 0, 0.08);
      from = to;
    });
  }));
  p.run(ring, [[0, h - 0.25], [0.1, h - 0.25], [0.1, h + 0.08], [-0.3, h + 0.08], [-0.3, h - 0.2]], 'metal#a9aeab', true);
  p.volume(ring, h - 0.2, h - 0.12, '#a59f92', null);
}

export function modern(p: Part) {
  const f = (i: number): [Pt2, Pt2] => [W[i], W[(i + 1) % 4]];
  // the river side looks north-east, the court side south-west
  p.on(...f(3), (q, len) => grid(q, len, true));
  p.on(...f(1), (q, len) => grid(q, len, false));
  p.on(...f(0), blind);
  p.on(...f(2), blind);
  // parapet and gravel roof with its three plant rooms
  const huts: [Pt2[], number][] = [
    [[[970.4, -255.7], [980, -251.1], [978.1, -247.2], [968.7, -251.7]], 31.2], [[[971.8, -241.9], [974.9, -240.4], [973.8, -238.1], [970.6, -239.6]], 30.8],
    [[[942.1, -193.5], [950.5, -189.4], [945.4, -179.1], [937.2, -183.2]], 31.4],
  ];
  p.volume(W, 29, TOP - 0.12, '#a8a397', null, huts.map((h) => h[0]));
  p.run(W, [[-0.3, TOP + 0.14], [-0.3, TOP - 0.14]], RAW, true);
  for (const [r, y] of huts) {
    p.volume(r, TOP - 0.2, y, '#9ba19e', '#b9bdb8');
    r.forEach((a, i) => p.on(r[(i + 1) % 4], a, (q, len) => {
      q.box('metal#8d9490', -0.1, len + 0.1, y - 0.1, y + 0.08, -0.1, 0.1);
      q.detail(0.05, () => { for (let k = 1; k < len / 0.6; k++) q.flat('#a2a7a2', k * 0.6 - 0.012, k * 0.6 + 0.012, TOP, y - 0.1, 0.006); });
      if (len > 3) { q.box('#6d7370', len / 2 - 0.5, len / 2 + 0.5, TOP - 0.1, y - 0.2 > TOP + 1 ? TOP + 1 : y - 0.2, 0, 0.05); }
    }));
  }
  // rows of sun panels between them, air plant
  p.on(W[2], W[1], (q, len) => {
    for (let k = 0; k < 11; k++) {
      const x = 16 + k * 3.7;
      for (const z of [4.2, 8.4]) {
        q.quad('#26364a', [x, TOP + 0.1, z - 1.7], [x, TOP + 0.1, z + 1.7], [x + 1.6, TOP + 0.75, z + 1.7], [x + 1.6, TOP + 0.75, z - 1.7]);
        q.quad('#7f8a90', [x + 1.6, TOP - 0.1, z + 1.7], [x + 1.6, TOP - 0.1, z - 1.7], [x + 1.6, TOP + 0.75, z - 1.7], [x + 1.6, TOP + 0.75, z + 1.7]);
      }
    }
    for (const [x, z] of [[62, 11.5], [66, 11.8], [13, 13]]) q.box('#a9aeac', x, x + 2.4, TOP - 0.1, TOP + 1.3, z, z + 1.6, true);
    q.limb(STEEL, [len - 20, TOP, 14.5], [len - 20, TOP + 3.6, 14.5], 0.04, 0.02, 6);
  });
  // glazed roof strip along the foot of the court side
  p.on(W[1], W[2], (q, len) => {
    const [y0, y1, d] = [3.9, 5.1, 3.2];
    const n = Math.round((len - 6) / 1.25);
    q.quad('sky#5d7886', [3, y0, d], [len - 3, y0, d], [len - 3, y1, 0], [3, y1, 0]);
    for (let k = 0; k <= n; k++) { const x = 3 + ((len - 6) * k) / n; q.limb(STEEL, [x, y0 + 0.03, d], [x, y1 + 0.03, 0], 0.035, 0.035, 5); q.box(STEEL, x - 0.04, x + 0.04, 0.2, y0, d - 0.08, d, true); }
    q.box(STEEL, 3, len - 3, y0 - 0.1, y0 + 0.04, d - 0.1, d + 0.04, true);
    for (let k = 0; k < n; k++) q.pane({ x: 3 + ((len - 6) * (k + 0.5)) / n, w: (len - 6) / n - 0.08, lo: 0.4, hi: y0 - 0.1 }, d - 0.06, FRAME, 1, 2, 0.05, '#46555d');
    for (const x of [3, len - 3]) q.quad('#8fa0a8', [x, 0.2, x < 9 ? 0 : d], [x, 0.2, x < 9 ? d : 0], [x, x < 9 ? y0 : y1, x < 9 ? d : 0], [x, x < 9 ? y1 : y0, x < 9 ? 0 : d]);
  });
  // link to the school, low pavilions in the garden
  low(p, LINK, 14.78, PLAIN, [[1.1, 3.6], [4.9, 7.2], [8.4, 10.7], [11.7, 13.7]], [0, 1, 2]);
  low(p, [[919.66, -188.6], [929.48, -209.12], [921.83, -212.84], [912, -192.27]], 6.62, RAW, [[1, 3], [4, 6]], [1, 2, 3], 2.4);
  low(p, [[925.09, -185.93], [935, -206.44], [929.48, -209.12], [919.66, -188.6]], 7.3, '#c2beb2', [[1, 3], [4, 6]], [0, 1, 3], 2.4);
  low(p, [[935.72, -189.24], [937.5, -192.93], [930.15, -196.39], [928.46, -192.9]], 6.61, RAW, [[4, 6]], [1, 3], 2);
  bridge(p);
  plateau(p);
}

/** glass and concrete joint between the museum and the hall */
function bridge(p: Part) {
  const r: Pt2[] = [[889.54, -166.26], [882.22, -153.47], [887.76, -150.29], [895.08, -163.08]];
  const y = 14.49;
  for (const [i, a] of r.entries()) p.on(a, r[(i + 1) % 4], (q, len) => {
    if (i % 2 === 0 || len < 1) return q.flat(RAW, 0, len, 0, y, 0);
    q.flat('#3b4346', 0, len, 0, y, -0.12);
    const n = Math.round(len / 1.1);
    for (let k = 0; k < n; k++) for (let j = 0; j < 6; j++) q.pane({ x: ((k + 0.5) * len) / n, w: len / n - 0.05, lo: 0.3 + j * 2.35, hi: 0.3 + (j + 1) * 2.35 - 0.06 }, -0.05, STEEL, 1, 1, 0.05, '#4a5b63');
    q.box(RAW, 0, len, y - 0.35, y + 0.1, -0.1, 0.12);
  });
  // side towards the garden of the school
  p.volume(r, y - 0.1, y, '#9ea19c', null);
}

/** concrete terrace that rises from the garden as a flight of steps and juts out over the river path; heights from the laser scan */
function plateau(p: Part) {
  const DECK: Mat = '#b4b0a5';
  const PALE: Mat = '#c4c0b5';
  type P3 = [number, number, number];
  // foot of the steps, from north to south; z runs away from the river
  p.on([937.1, -177.8], [925.7, -154.3], (q, len) => {
    const [top, ledge, foot] = [6.03, 5.05, 0.1];
    const [m, run, far] = [36, 0.25, -24.3];
    const back = -m * run;
    const rise = (top - foot) / m;
    const [l, r] = [1.95, len - 1.95];
    for (let i = 0; i < m; i++) {
      const [y, z] = [foot + i * rise, -i * run];
      q.quad(RAW, [0.4, y, z], [len - 0.4, y, z], [len - 0.4, y + rise, z], [0.4, y + rise, z], 0.85);
      q.quad('#bdb9ae', [0.4, y + rise, z], [len - 0.4, y + rise, z], [len - 0.4, y + rise, z - run], [0.4, y + rise, z - run]);
    }
    // deck round the opening for the tree
    const [cx, cz, R] = [6.6, -18.4, 2.45];
    const N = 40;
    const box: [number, number, number, number] = [cx - 3.2, cx + 3.2, cz - 2.9, cz + 3.2];
    const [e0, e1] = [back, -21.5];
    const slab = (x0: number, x1: number, z0: number, z1: number, y = top, k = DECK) => q.quad(k, [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0]);
    slab(l, r, box[3], e0); slab(l, box[0], e1, box[3]); slab(box[1], r, e1, box[3]);
    slab(box[0], box[1], e1, box[2]);
    const sq = (w: number): P3 => {
      const [c, s] = [Math.cos(w), Math.sin(w)];
      const k = Math.min(c > 0 ? (box[1] - cx) / c : c < 0 ? (box[0] - cx) / c : 99, s > 0 ? (box[3] - cz) / s : s < 0 ? (box[2] - cz) / s : 99);
      return [cx + c * k, top, cz + s * k];
    };
    const corners = [[1, 3], [0, 3], [0, 2], [1, 2]].map(([a, b]) => Math.atan2(box[b] - cz, box[a] - cx));
    const turns = [...Array.from({ length: N }, (_, i) => -Math.PI + (i * 2 * Math.PI) / N), ...corners].sort((a, b) => a - b);
    turns.forEach((c, i) => {
      const d = i + 1 < turns.length ? turns[i + 1] : turns[0] + 2 * Math.PI;
      const g = (w: number, k: number, y: number): P3 => [cx + Math.cos(w) * k, y, cz + Math.sin(w) * k];
      q.quad(DECK, g(c, R + 0.2, top), g(d, R + 0.2, top), sq(d), sq(c));
      // steel rim and the wall of the shaft
      q.quad('metal#d4d6d2', g(c, R, top + 0.2), g(d, R, top + 0.2), g(d, R + 0.2, top + 0.2), g(c, R + 0.2, top + 0.2));
      q.quad('metal#b9bcb8', g(d, R + 0.2, top), g(c, R + 0.2, top), g(c, R + 0.2, top + 0.2), g(d, R + 0.2, top + 0.2));
      q.quad(RAW, g(c, R, 4.4), g(d, R, 4.4), g(d, R, top + 0.2), g(c, R, top + 0.2), 0.6);
    });
    // lighter band and the lower ledge towards the river, ledges at both sides
    slab(l, r, -23.1, e1, 5.88, '#c2beb2');
    q.quad(RAW, [r, 5.88, e1], [l, 5.88, e1], [l, top, e1], [r, top, e1]);
    q.quad(RAW, [r, ledge, -23.1], [l, ledge, -23.1], [l, 5.88, -23.1], [r, 5.88, -23.1]);
    slab(0, len, far, -23.1, ledge, PALE); slab(0, l, -23.1, back + 0.1, ledge, PALE); slab(r, len, -23.1, back + 0.1, ledge, PALE);
    for (const [x0, x1] of [[l - 0.18, l], [r, r + 0.18]]) q.box(PALE, x0, x1, ledge, top + 0.32, -23.1, back + 1.6, true);
    // side walls: wedge beside the steps, then the slab that juts out with a slanting underside
    const cut: Pt2[] = [[0, 0.05], [0, 0.95], [back + 2.6, ledge + 0.75], [back + 2.6, ledge], [far, ledge], [far, ledge - 0.85], [-15.5, 3.9], [-10.5, 0.05]];
    for (const x of [0, len]) {
      const o = x === 0;
      const t = cut.map(([z, y]): P3 => [x, y, z]);
      for (const [a, b, c] of [[0, 1, 2], [0, 2, 3], [0, 3, 7], [3, 6, 7], [3, 4, 6], [4, 5, 6]]) if (o) q.tri(PALE, t[a], t[b], t[c]); else q.tri(PALE, t[a], t[c], t[b]);
      const [x0, x1] = o ? [0, 0.4] : [len - 0.4, len];
      for (const i of [0, 1, 2]) q.quad('#cdc9be', [x0, cut[i][1], cut[i][0]], [x1, cut[i][1], cut[i][0]], [x1, cut[i + 1][1], cut[i + 1][0]], [x0, cut[i + 1][1], cut[i + 1][0]]);
      const s = o ? 0.4 : len - 0.4;
      const w: P3[] = [[s, 0.05, 0], [s, 0.95, 0], [s, ledge + 0.75, back + 2.6], [s, ledge, back + 2.6]];
      for (const [a, b, c] of [[0, 1, 2], [0, 2, 3]]) if (o) q.tri(PALE, w[a], w[c], w[b]); else q.tri(PALE, w[a], w[b], w[c]);
      q.detail(0.04, () => { for (let z = back - 2; z > far; z -= 2.4) { const e = o ? -0.005 : len + 0.005; const [a, b] = o ? [z - 0.012, z + 0.012] : [z + 0.012, z - 0.012]; const y = z > -15.5 ? 3.95 : 4.3; q.quad('#9d998e', [e, y, a], [e, y, b], [e, ledge, b], [e, ledge, a]); } });
    }
    for (const [i, k] of [[4, 0.95], [5, 0.62], [6, 0.7]]) q.quad(PALE, [len, cut[i + 1][1], cut[i + 1][0]], [0, cut[i + 1][1], cut[i + 1][0]], [0, cut[i][1], cut[i][0]], [len, cut[i][1], cut[i][0]], k);
    q.detail(0.04, () => { for (let x = 2.4; x < len; x += 2.4) q.quad('#9d998e', [x + 0.012, ledge - 0.83, far - 0.005], [x - 0.012, ledge - 0.83, far - 0.005], [x - 0.012, ledge - 0.02, far - 0.005], [x + 0.012, ledge - 0.02, far - 0.005]); });
    // row of lamps in the edge of the underside
    for (let i = 0; i < 9; i++) q.box('glow#fff0cf', 1.5 + i * ((len - 3) / 8) - 0.5, 1.5 + i * ((len - 3) / 8) + 0.5, 3.86, 3.92, -15.7, -15.55, true);
  });
}
