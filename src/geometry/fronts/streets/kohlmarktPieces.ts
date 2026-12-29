import type { Pt2 } from '../../../types';
import { corinthian, reclining } from '../../heroes/eastKit';
import { Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { caryatid, frame as panel, husks, scroll, shell, swag, volute } from '../../heroes/palaceKit';
import { festoon, leaf, palmette, rosette } from '../../heroes/ringOrnament';
import { shield } from '../../landmarks/arkaden/house';
import { bevel, blocks, bracket, stamp, voussoirs } from '../../landmarks/palais-ephrussi/kit';
import type { Place } from '../plan';
import { sweep } from './josefsplatzPieces';

/** Things that only the houses on Kohlmarkt have. They stand on the plane z = 0 of their front, x0 metres from its left end. */

const IRON = 'iron#22252a', GILT = 'metal#b9954a', SHEET = 'metal#8b9290';

// ---------------------------------------------------------------- shared by several houses

/** half an ellipse from left to right as seen from the street */
const bow = (x: number, w: number, d: number, n = 16): Pt2[] => Array.from({ length: n + 1 }, (_, i): Pt2 => { const a = Math.PI * (1 - i / n); return [x + (Math.cos(a) * w) / 2, Math.sin(a) * d]; });

/** iron rail that bellies out along a path, bars and scrolls between two bands */
function bowedRail(p: Part, path: Pt2[], y: number, h: number, belly: number, step = 0.13): void {
  const mid: Pt2 = [(path[0][0] + path[path.length - 1][0]) / 2, 0];
  const out = ([x, z]: Pt2, d: number, v: number): V3 => { const l = Math.hypot(x - mid[0], z - mid[1]) || 1; return [x + ((x - mid[0]) / l) * d, v, z + ((z - mid[1]) / l) * d]; };
  for (let i = 0; i + 1 < path.length; i++) {
    const [a, b] = [path[i], path[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (const [v, r] of [[y + 0.05, 0.018], [y + h, 0.03], [y + h * 0.8, 0.014]]) p.limb(IRON, out(a, 0, v), out(b, 0, v), r, r, 4);
    const n = Math.max(1, Math.round(l / step));
    for (let k = 0; k < n; k++) {
      const q: Pt2 = [a[0] + ((b[0] - a[0]) * (k + 0.5)) / n, a[1] + ((b[1] - a[1]) * (k + 0.5)) / n];
      const line = [out(q, 0, y + 0.05), out(q, belly, y + h * 0.28), out(q, belly * 0.6, y + h * 0.5), out(q, 0, y + h * 0.8)];
      p.detail(0.03, () => { for (let j = 0; j < 3; j++) p.limb(IRON, line[j], line[j + 1], 0.012, 0.012, 3); });
      if (k % 2 === 0) p.detail(0.05, () => { const c = out(q, 0.01, y + h * 0.9); p.ball(IRON, c, 0.032, 4); });
    }
  }
}

/** balcony on half an ellipse over a fluted bowl; `stone`: balusters instead of iron */
function bowl(p: Part, m: Mat, x: number, y: number, w: number, d: number, drop: number, stone = false, h = 0.95): void {
  const path = bow(x, w, d);
  p.run(path, [[-0.12, y - 0.26], [-0.02, y - 0.24], [0.02, y - 0.16], [0.09, y - 0.08], [0.09, y], [0, y + 0.02]], m);
  for (let i = 0; i + 1 < path.length; i++) p.up(m, [x, y + 0.015, 0], [path[i][0], y + 0.015, path[i][1]], [path[i + 1][0], y + 0.015, path[i + 1][1]]);
  // lobes of the shell run together at its foot
  const n = 36, rows = 7;
  const at = (i: number, j: number): V3 => {
    const t = j / rows, a = Math.PI * (1 - i / n), k = (Math.cos((t * Math.PI) / 2) ** 0.62) * (i % 2 ? 0.96 : 0.86) + 0.05;
    return [x + (Math.cos(a) * w * k) / 2, y - 0.24 - drop * t, Math.sin(a) * d * k];
  };
  p.curve(() => { for (let j = 0; j < rows; j++) for (let i = 0; i < n; i++) p.quad(m, at(i, j + 1), at(i + 1, j + 1), at(i + 1, j), at(i, j)); });
  p.ball(m, [x, y - 0.3 - drop, 0.06], [0.14, 0.18, 0.12], 7);
  p.detail(0.1, () => palmette(p, m, x, y - 0.55 - drop, 0.02, 0.5, 0.42, 0.07, 5));
  const rim = bow(x, w - 0.16, d - 0.08);
  if (!stone) { bowedRail(p, rim, y, h, 0.12); return; }
  p.run(rim, [[-0.18, y + h - 0.13], [0.02, y + h - 0.13], [0.06, y + h - 0.05], [0.03, y + h], [-0.2, y + h], [-0.2, y + h - 0.13]], m);
  p.run(rim, [[-0.18, y + 0.1], [0.04, y + 0.1], [0.04, y]].reverse() as Pt2[], m);
  let left = 0.12;
  for (let i = 0; i + 1 < rim.length; i++) {
    const [a, b] = [rim[i], rim[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (; left < l; left += 0.23) p.baluster(m, a[0] + ((b[0] - a[0]) * left) / l, a[1] + ((b[1] - a[1]) * left) / l - 0.06, y + 0.1, y + h - 0.13, 0.075);
    left -= l;
  }
}

/** level roof where one of the roof model was cut off; `ring` in metres along the front and behind it */
const deck = (p: Part, ring: Pt2[], y: number, top: Mat = SHEET): void => p.volume(ring.map(([x, b]): Pt2 => [x, -b]), y, y, top, null);

/** what is drawn upright leans back by `k` a metre above y0 */
function lean(p: Part, y0: number, k: number, draw: (q: Part) => void): void {
  const q = new Part();
  draw(q);
  for (let i = 0; i < q.pos.length; i += 3) q.pos[i + 2] -= (q.pos[i + 1] - y0) * k;
  p.add(q, 0, 0, 0);
}

/** outline of an arch, `flat` times as high as half a circle, from right to left */
const vault = (x: number, y: number, half: number, rise: number, n = 16): Pt2[] => Array.from({ length: n + 1 }, (_, i): Pt2 => { const a = (Math.PI * i) / n; return [x + Math.cos(a) * half, y + Math.sin(a) * rise]; });

/** wall that closes the corners of a square opening to a flat arch; z0 behind, z1 in front */
function spandrels(p: Part, m: Mat, x: number, y: number, half: number, rise: number, z0: number, z1: number): void {
  const o = vault(x, y, half, rise, 20), top = y + rise;
  for (let i = 0; i < 20; i++) {
    const [a, b] = [o[i], o[i + 1]];
    p.quad(m, [b[0], b[1], z1], [a[0], a[1], z1], [a[0], top, z1], [b[0], top, z1]);
    p.quad(m, [a[0], a[1], z1], [b[0], b[1], z1], [b[0], b[1], z0], [a[0], a[1], z0], 0.85);
  }
}

// ---------------------------------------------------------------- no. 14, Demel

/** round field with a shell and leaves over a window, a garland of leaves round it; y: top of the window */
export function demelArch(p: Part, { x0, y, m }: Place): void {
  stamp(p, `demel${m}`, x0, y, 0, (q) => {
    const r = 0.74, Y = 0.21;
    // posts beside the window carry a slab; from it springs a deep arch with a hollow behind the leaves
    for (const s of [-1, 1]) q.box(m, s * 0.83 - 0.09, s * 0.83 + 0.09, -2.5, 0, 0, 0.14);
    q.run([[-r - 0.2, 0], [r + 0.2, 0]], [[0, -0.02], [0.18, 0], [0.24, 0.07], [0.3, 0.14], [0.3, 0.19], [0, 0.21]], m);
    q.arc(m, 0, Y, r - 0.02, r + 0.07, 0, 0.3, 0, Math.PI, 18); q.arc(m, 0, Y, r + 0.07, r + 0.15, 0, 0.24, 0, Math.PI, 18); q.arc(m, 0, Y, r + 0.15, r + 0.24, 0, 0.1, 0, Math.PI, 18);
    // the soffit of the arch, seen from below
    q.curve(() => { for (let i = 0; i < 14; i++) { const [c, d] = [i, i + 1].map((k) => (Math.PI * k) / 14), at = (t: number, z: number): V3 => [Math.cos(t) * (r - 0.02), Y + Math.sin(t) * (r - 0.02), z]; q.quad(m, at(d, 0), at(c, 0), at(c, 0.3), at(d, 0.3), 0.72); } });
    q.detail(0.12, () => {
      for (let i = 0; i < 17; i++) { const a = (Math.PI * (i + 0.5)) / 17, s = i < 8 ? -1 : 1; const [u, v] = [Math.cos(a), Math.sin(a)]; leaf(q, m, [u * (r + 0.06), Y + v * (r + 0.06)], [u * (r + 0.3) + s * v * -0.06, Y + v * (r + 0.3) + 0.03], 0.18, 0.2, 0.13, s * 0.06, true); }
      palmette(q, m, 0, Y + 0.03, 0.06, 0.6, 0.6, 0.18, 7);
      for (const s of [-1, 1]) { q.arc(m, s * 0.46, 0.38, 0.05, 0.13, 0, 0.17, 0, Math.PI * 2, 9); leaf(q, m, [s * 0.34, 0.32], [s * 0.42, 0.7], 0.22, 0.05, 0.15, s * 0.1, true); q.arc(m, s * 0.24, 0.62, 0.03, 0.09, 0, 0.14, 0, Math.PI * 2, 8); }
      q.ball(m, [0, Y + r + 0.17, 0.24], [0.13, 0.15, 0.12], 8); for (const s of [-1, 1]) leaf(q, m, [0, Y + r + 0.1], [s * 0.3, Y + r + 0.16], 0.2, 0.22, 0.12, s * 0.05, true);
    });
  });
}

/** children with a garland between the capitals */
export function demelPutti(p: Part, { x0, y, m }: Place): void {
  stamp(p, `putti${m}`, x0, y, 0, (q) => q.detail(0.1, () => {
    festoon(q, m, -0.62, 0.62, 0.36, 0.1, 0.16, 0.1);
    for (const s of [-1, 1]) {
      q.ball(m, [s * 0.4, 0.5, 0.08], 0.08, 6);
      q.limb(m, [s * 0.4, 0.42, 0.06], [s * 0.3, 0.18, 0.07], 0.09, 0.07, 6);
      q.limb(m, [s * 0.3, 0.2, 0.08], [s * 0.08, 0.1, 0.06], 0.05, 0.035, 5);
      q.limb(m, [s * 0.38, 0.38, 0.1], [s * 0.14, 0.42, 0.08], 0.035, 0.025, 4);
    }
    rosette(q, m, 0, 0.42, 0.05, 0.14);
  }));
}

/** pair of tall scrolls that carry the eaves */
export function demelScrolls(p: Part, { x0, y, m }: Place): void {
  stamp(p, `demelscroll${m}`, x0, y, 0, (q) => { for (const s of [-1, 1]) { scroll(q, m, s * 0.24, 0, 1.75, 0, 0.42, 0.26); q.detail(0.08, () => husks(q, m, s * 0.24, 0.95, 0.24, 0.6, 0.14)); } });
}

// ---------------------------------------------------------------- no. 12

/** portal of black marble over two storeys, 6.9 m wide: fluted pilasters with gilt capitals, thin bronze posts */
export function portal12(p: Part, { y }: Place): void {
  const black = 'sash#1d1f21', w = 6.9;
  for (const x of [0.42, w - 0.42]) {
    p.box(black, x - 0.34, x + 0.34, y, y + 2.62, 0, 0.16);
    p.detail(0.06, () => { for (let i = -2; i <= 2; i++) p.box(black, x + i * 0.12 - 0.035, x + i * 0.12 + 0.035, y + 0.62, y + 2.3, 0.16, 0.2); });
    p.box(GILT, x - 0.17, x + 0.17, y + 0.14, y + 0.48, 0.16, 0.19);
    p.box(GILT, x - 0.36, x + 0.36, y + 2.56, y + 2.62, 0, 0.23);
    for (const s of [-1, 1] as const) volute(p, GILT, x + s * 0.25, y + 2.45, 0.17, 0.13, s, 0.07);
  }
  p.run([[0, 0], [w, 0]], [[0, y + 2.62], [0.2, y + 2.64], [0.2, y + 2.92], [0.3, y + 3.0], [0.36, y + 3.12], [0, y + 3.2]], black);
  p.box('metal#7d6238', 0.8, w - 0.8, y + 0.42, y + 0.5, -0.2, 0.06);
  for (const x of [2.35, 4.55]) p.box('metal#7d6238', x - 0.05, x + 0.05, y + 0.5, y + 2.45, -0.28, -0.1);
}

/** gable with curved shoulders and three windows, copper on its slopes; behind it the roof as deep as the house. x0: left end, 6.9 m wide */
export function gable12(p: Part, { y, m }: Place): void {
  const wall = '#d6d2c6', w = 6.9, c = w / 2, green = 'metal#7fa392';
  const side: Pt2[] = [[0, 0], [0, 2.7], [0.28, 2.95], [0.55, 3.45], [0.62, 4.1], [c, 7.0]];
  p.box(wall, 0, w, y, y + 2.7, -0.4, 0, true);
  // the upper part leaves room for the windows
  const wins = [{ x: c, w: 1.0, lo: y + 3.35, hi: y + 5.35 }, { x: c - 1.12, w: 0.86, lo: y + 3.35, hi: y + 4.75 }, { x: c + 1.12, w: 0.86, lo: y + 3.35, hi: y + 4.75 }];
  p.wall(wall, c - 1.75, c + 1.75, y + 2.7, y + 5.4, wins, 0, 0.3);
  for (const v of wins) p.pane(v, -0.28, 'sash#eceae2', 3, 5, 0.045);
  const top = 7.0, cut = (x: number) => 4.1 + ((x - 0.62) / (c - 0.62)) * (top - 4.1);
  p.prism(wall, [[c - 1.75, y + 5.4], [c + 1.75, y + 5.4], [w - 1.85, y + cut(1.85)], [c, y + top], [1.85, y + cut(1.85)]], -0.4, 0);
  for (const s of [-1, 1]) {
    const f = (u: number, v: number): Pt2 => [s < 0 ? u : w - u, y + v];
    const q = [f(0, 2.7), f(1.7, 2.7), f(1.7, cut(1.7)), f(0.62, 4.1), f(0.55, 3.45), f(0.28, 2.95)];
    p.prism(wall, s < 0 ? q : q.reverse(), -0.4, 0);
    // the outer windows are quarters of an arch
    p.prism(wall, s < 0 ? [[c - 1.56, y + 4.1], [c - 1.2, y + 4.76], [c - 1.56, y + 4.76]] : [[c + 1.56, y + 4.1], [c + 1.56, y + 4.76], [c + 1.2, y + 4.76]], -0.3, 0.002);
  }
  const edge = [...side.slice(1).map(([x, v]): Pt2 => [x, y + v]), ...side.slice(1, -1).reverse().map(([x, v]): Pt2 => [w - x, y + v])];
  for (let i = 0; i + 1 < edge.length; i++) {
    const [a, b] = [edge[i], edge[i + 1]];
    p.quad(m, [a[0], a[1], 0.14], [b[0], b[1], 0.14], [b[0], b[1], -0.5], [a[0], a[1], -0.5]);
    p.quad(m, [a[0], a[1] - 0.14, 0.14], [b[0], b[1] - 0.14, 0.14], [b[0], b[1], 0.14], [a[0], a[1], 0.14]);
    p.quad(m, [a[0], a[1] - 0.14, 0], [b[0], b[1] - 0.14, 0], [b[0], b[1] - 0.14, 0.14], [a[0], a[1] - 0.14, 0.14], 0.8);
  }
  // pitched roof up to the level one
  const back = -3.4;
  p.quad(green, [0.0, y + 3.0, -0.4], [c, y + top - 0.03, -0.4], [c, y + top - 0.03, back], [0.0, y + 3.0, back]);
  p.quad(green, [c, y + top - 0.03, -0.4], [w, y + 3.0, -0.4], [w, y + 3.0, back], [c, y + top - 0.03, back]);
  for (const x of [0, w]) p.quad(wall, ...((x ? [[x, y, 0], [x, y, back], [x, y + 3, back], [x, y + 3, 0]] : [[x, y, back], [x, y, 0], [x, y + 3, 0], [x, y + 3, back]]) as [V3, V3, V3, V3]));
  deck(p, [[0.1, 35.2], [-0.2, 30.2], [-0.4, 20.9], [0.7, 21], [0.7, 19.8], [2.4, 19.8], [2.3, 16.1], [0.7, 16.1], [0.4, 10.8], [0.4, -back], [7.0, -back], [7.3, 10.5], [4, 10.5], [3.9, 12.5], [7.3, 12.5], [7.3, 17.7], [3.5, 17.7], [3.4, 26.3], [7.3, 26.2], [7.3, 35.4]], 28.28, '#8f8d88');
  p.flat(wall, 0.1, 7.0, y + 2, 28.28, back);
  p.quad(wall, [w + 0.12, y + 2.7, back], [7.3, y + 2.7, -10.5], [7.3, 28.28, -10.5], [w + 0.12, 28.28, back]);
}

// ---------------------------------------------------------------- no. 16

/** fluted column with leaves round its lower third, on a pedestal; x, z: its axis */
function richColumn(p: Part, m: Mat, x: number, z: number, y0: number, y1: number, r: number): void {
  stamp(p, `rich${m}${y1 - y0}${r}`, x, y0, z, (q) => {
    const h = y1 - y0, third = h * 0.27, w = r * 1.42;
    q.lathe(m, [[w, 0], [w, 0.1], [w * 0.94, 0.17], [r * 1.12, 0.22], [r * 1.18, 0.3], [r * 1.02, 0.36]], 0, 0, 20);
    q.lathe(m, [[r * 1.02, 0.36], [r * 1.05, third - 0.08], [r * 1.16, third - 0.05], [r * 1.16, third + 0.03], [r, third + 0.08]], 0, 0, 20);
    q.detail(0.13, () => {
      for (let j = 0; j < 3; j++) for (let i = 0; i < 7; i++) {
        const a = -1.85 + (i + (j % 2) * 0.5) * 0.6, t = new Part(), y = 0.42 + (j * (third - 0.5)) / 3;
        if (j % 2) rosette(t, m, 0, 0.26, 0, 0.17, 0.09); else { leaf(t, m, [0, 0.02], [0.1, 0.5], 0.22, 0, 0.09, 0.08, true); leaf(t, m, [0, 0.02], [-0.13, 0.34], 0.17, 0, 0.08, -0.06, true); }
        q.add(t, Math.sin(a) * r * 1.03, y, Math.cos(a) * r * 1.03, a);
      }
    });
    corinthian(q, m, 0, 0, third + 0.02, h, r, false, 14);
  });
}

/** entablature that breaks forward over a column: a block with the profile of the cornice, y0 to y1 */
function ressaut(p: Part, m: Mat, x: number, half: number, out: number, y0: number, y1: number, d: number): void {
  const h = y1 - y0, path: Pt2[] = [[x - half, 0], [x - half, out], [x + half, out], [x + half, 0]];
  p.run(path, [[-0.3, y0], [0, y0], [0, y0 + h * 0.2], [0.06, y0 + h * 0.24], [0.02, y0 + h * 0.3], [0.02, y0 + h * 0.55], [d * 0.7, y0 + h * 0.62], [d * 0.7, y0 + h * 0.78], [d, y0 + h * 0.92], [d, y1], [-0.4, y1 + 0.04]], m);
  p.box(m, x - half, x + half, y0, y1, 0, out - 0.05);
  p.quad(m, [x - half, y0, out], [x + half, y0, out], [x + half, y0, 0], [x - half, y0, 0], 0.7);
}

/** pavilion at either end, 5.2 m wide, x0 its middle, y the pavement: balcony on huge scrolls, free columns, shell balcony, gable with figures */
export function pavilion16(p: Part, { x0, m }: Place): void {
  stamp(p, `pav16${m}`, x0, 0, 0, (q) => {
    const c = 2.08, z = 0.86;
    // slab over the mezzanine
    q.box(m, -2.55, 2.55, 7.95, 8.3, 0, 1.3, true);
    q.run([[-2.55, 0], [-2.55, 1.3], [2.55, 1.3], [2.55, 0]], [[0, 7.9], [0.05, 7.96], [0.05, 8.1], [0.16, 8.22], [0.2, 8.4], [0.2, 8.5], [-1.0, 8.52]], m);
    q.detail(0.1, () => { for (let i = 0; i < 4; i++) panel(q, m, -1.55 + i * 0.8, -0.85 + i * 0.8, 7.2, 7.75, 0, 0.05, 0.04); });
    for (const s of [-1, 1]) {
      scroll(q, m, s * c, 5.7, 7.95, 0, 1.12, 0.62);
      for (const e of [-1, 1] as const) { volute(q, m, s * c + e * 0.32, 7.55, 0.7, 0.3, e, 0.05); }
      q.detail(0.12, () => { palmette(q, m, s * c, 5.35, 0.12, 0.6, 0.5, 0.1, 5); festoon(q, m, s * c - 0.26, s * c + 0.26, 7.7, 1.12, 0.3, 0.08); });
      // pedestal and column
      q.box(m, s * c - 0.52, s * c + 0.52, 8.5, 9.42, 0.3, z + 0.52);
      q.run([[s * c - 0.52, 0], [s * c - 0.52, z + 0.52], [s * c + 0.52, z + 0.52], [s * c + 0.52, 0]], [[0.08, 8.5], [0.08, 8.68], [0, 8.76], [0, 9.22], [0.1, 9.32], [0.1, 9.42], [-0.3, 9.44]], m);
      q.box(m, s * c - 0.46, s * c + 0.46, 9.42, 17.1, 0, 0.12);
      richColumn(q, m, s * c, z, 9.42, 17.1, 0.33);
      ressaut(q, m, s * c, 0.46, z + 0.38, 17.1, 18.35, 0.62);
      reclining(q, m, s * c, 18.38, z - 0.1, 1.35, -s as 1 | -1);
      // stout columns beside the windows above, blocks over them
      ressaut(q, m, s * 1.5, 0.24, 0.55, 20.35, 21.2, 0.3);
      q.column(m, s * 1.5, 0.36, 18.45, 20.35, 0.17, 12, 0.3);
    }
    q.balustrade(m, -c + 0.55, c - 0.55, 8.5, 0.92, 1.16, 0.25, 0.22);
    q.box(m, -0.2, 0.2, 8.5, 9.4, 1.02, 1.32);
    bowl(q, m, 0, 13.55, 3.3, 1.25, 0.95);
    q.column(m, 0, 0.36, 18.45, 20.35, 0.17, 12, 0.3);
    ressaut(q, m, 0, 0.24, 0.55, 20.35, 21.2, 0.3);
    // flat gable, open at its foot
    q.prism(m, [[-1.95, 21.2], [1.95, 21.2], [0, 21.95]], 0, 0.42);
    for (const s of [-1, 1]) { const o: Pt2[] = [[s * 2.2, 21.16], [s * 2.2, 21.36], [0, 22.2], [0, 22.0]]; q.prism(m, s > 0 ? o : o.reverse(), 0, 0.85); }
    q.detail(0.1, () => { shield(q, m, 0, 21.6, 0.43, 0.7, 0.5); });
    for (const x of [-2.1, -0.72, 0.72, 2.1]) { q.box(m, x - 0.24, x + 0.24, 21.2, 21.62, 0, 0.5); caryatid(q, m, x, 21.62, 0.3, 2.25, 0, x > 0 ? 1 : -1); }
  });
}

/** strip of leaves on the foot of a pilaster, y: its lower end */
export function leaves16(p: Part, { x0, y, m }: Place): void {
  stamp(p, `leaves16${m}`, x0, y, 0.17, (q) => {
    panel(q, m, -0.27, 0.27, 0, 1.75, 0, 0.05, 0.05);
    q.detail(0.1, () => { for (let i = 0; i < 3; i++) { rosette(q, m, 0, 0.3 + i * 0.55, 0.02, 0.17); for (const s of [-1, 1]) leaf(q, m, [0, 0.4 + i * 0.55], [s * 0.2, 0.62 + i * 0.55], 0.14, 0.02, 0.06, s * 0.05, true); } });
  });
}

/** two small scrolls under the belt */
export function pair16(p: Part, { x0, y, m }: Place): void {
  stamp(p, `pair16${m}`, x0, y, 0, (q) => { for (const s of [-1, 1]) { bracket(q, m, s * 0.24, 0, 0.62, 0, 0.36, 0.27); q.detail(0.07, () => rosette(q, m, s * 0.24, 0.36, 0.34, 0.1)); } });
}

/** dome of slates in the shape of fish scales over a pavilion, with round windows and a lantern; x0: middle of the pavilion, y: the cornice */
export function dome16(p: Part, { x0: x, y }: Place): void {
  const slate = 'metal#8d979c', dark = 'metal#3a3f43', half = 1.95, cz = -2.75;
  p.box('#cfcabd', x - half - 0.25, x + half + 0.25, y - 0.3, y + 0.5, cz - half - 0.25, cz + half + 0.25, true);
  const ring: Pt2[] = [[x - half, cz + half], [x + half, cz + half], [x + half, cz - half], [x - half, cz - half]];
  const o: Pt2[] = [[0.2, 0.5], [0.12, 0.75], [0.02, 0.8], [0, 1.4], [-0.1, 2.0], [-0.3, 2.6], [-0.62, 3.15], [-1.02, 3.55], [-1.3, 3.7]];
  p.run(ring, o.map(([d, v]): Pt2 => [d, y + v]), slate, true);
  p.volume(ring.map(([u, v]): Pt2 => [x + (u - x) * 0.34, cz + (v - cz) * 0.34]), y + 3.6, y + 3.72, dark, dark);
  // scales on the three sides that can be seen
  const at = (v: number): number => { let i = 3; while (i + 2 < o.length && o[i + 1][1] < v) i++; const [a, b] = [o[i], o[i + 1]]; return half + a[0] + ((b[0] - a[0]) * (v - a[1])) / (b[1] - a[1]); };
  p.detail(0.09, () => { for (let k = 0; k < 3; k++) {
    const q = new Part();
    for (let j = 0; j < 10; j++) {
      const v = 0.95 + j * 0.25, r = at(v + 0.14), r1 = at(v - 0.12), n = Math.max(3, Math.round((r * 2) / 0.32));
      for (let i = 0; i < n; i++) { const u = -r + ((i + (j % 2 ? 0.5 : 0)) * 2 * r) / n, w = r / n; if (u + 2 * w > r + 0.01) continue; q.tri(slate, [u, y + v + 0.14, r + 0.012], [u + w, y + v - 0.12, r1 + 0.035], [u + 2 * w, y + v + 0.14, r + 0.012], 0.82 + ((i * 7 + j * 3) % 5) * 0.06); }
    }
    p.add(q, x, 0, cz, (k - 1) * (Math.PI / 2));
  } });
  for (let k = 0; k < 4; k++) {
    const q = new Part(), r = at(1.75) + 0.02;
    q.arc(dark, 0, y + 1.75, 0.3, 0.46, -0.3, 0.16, 0, Math.PI * 2, 18);
    q.arc('glass#33424a', 0, y + 1.75, 0, 0.3, 0, 0.04, 0, Math.PI * 2, 18);
    q.run([[-0.6, 0], [0.6, 0]], [[0, y + 1.12], [0.2, y + 1.16], [0.2, y + 1.26], [0, y + 1.3]], dark);
    for (const s of [-1, 1]) q.arc(dark, s * 0.5, y + 1.42, 0.05, 0.16, 0, 0.14, 0, Math.PI * 2, 10);
    palmette(q, dark, 0, y + 2.2, 0, 0.5, 0.42, 0.1, 5);
    p.add(q, x + Math.sin((k * Math.PI) / 2) * r, 0, cz + Math.cos((k * Math.PI) / 2) * r, (k * Math.PI) / 2);
  }
  // lantern
  const v = y + 3.7;
  p.lathe(dark, [[0.8, v], [0.86, v + 0.08], [0.8, v + 0.14], [0.5, v + 0.18]], x, cz, 16);
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; p.limb(dark, [x + Math.sin(a) * 0.46, v + 0.14, cz + Math.cos(a) * 0.46], [x + Math.sin(a) * 0.4, v + 0.95, cz + Math.cos(a) * 0.4], 0.055, 0.045, 5); p.ball(dark, [x + Math.sin(a) * 0.66, v + 0.3, cz + Math.cos(a) * 0.66], [0.09, 0.2, 0.09], 6); }
  p.lathe(dark, [[0.55, v + 0.92], [0.58, v + 1.0], [0.42, v + 1.14], [0.3, v + 1.36], [0.12, v + 1.5], [0.07, v + 1.66], [0.13, v + 1.76], [0.05, v + 1.88], [0.02, v + 2.7], [0, v + 2.72]], x, cz, 12);
}

/** level roofs where the towers of the roof model stood, and behind them those that went with them; x0: left end of the front */
export function roof16(p: Part, _: Place): void {
  const wall = '#cfcabd';
  deck(p, [[0.4, 4.7], [25.4, 4.6], [25.7, 9.1], [22.1, 9.4], [4.9, 9.9], [0.9, 9.9]], 30.18);
  p.flat(wall, 0.4, 25.4, 25.4, 30.18, -4.7);
  deck(p, [[0, 0.2], [25.1, 0.2], [25.4, 4.8], [0.4, 4.8]], 25.5);
  deck(p, [[23.3, 31], [23.4, 33.9], [20.1, 33.9], [9.3, 34.3], [5.5, 34.5], [4.8, 31.9], [1.6, 21.2], [1.3, 13.3], [5, 13.1], [5.6, 13.7], [6.4, 31.6]], 28.9);
  deck(p, [[22.5, 12.4], [25.9, 12.3], [26.7, 30.9], [23.4, 31]], 28.9);
  deck(p, [[20.2, 37.3], [18.1, 37.6], [17.4, 38.7], [15.8, 39.3], [14.1, 39.3], [12.9, 38.5], [12.1, 37.8], [9.5, 37.8], [9.3, 34.3], [20.1, 33.9]], 29.45);
}

// ---------------------------------------------------------------- no. 2, Burberry

/** gilded front of the mezzanine, 9.0 m wide, y its lower edge: rounded corners, thin posts, black band, a low gable that swings up to a shell */
export function gilded2(p: Part, { y }: Place): void {
  const w = 9.0, g = 'metal#ab9259', c = w / 2, z = 0.16;
  // posts and rails of the big pane; the outer fields are single sheets of glass
  for (const t of [0.2, 0.335, 0.665, 0.8]) p.box(g, w * t - 0.05, w * t + 0.05, y + 0.15, y + 3.1, -0.3, 0.02);
  for (const [a, b] of [[0.2, 0.335], [0.665, 0.8]]) p.box(g, w * a, w * b, y + 2.3, y + 2.38, -0.3, 0);
  p.limb('metal#c9ccca', [0.55, y + 1.25, -0.2], [w - 0.55, y + 1.25, -0.2], 0.025, 0.025, 5);
  for (const s of [-1, 1]) {
    const x = c + s * 4.0, n = 6, r = 0.55;
    for (let i = 0; i < n; i++) { const a = (k: number): Pt2 => { const f = (Math.PI / 2) * (k / n); return [x - s * r + s * Math.cos(f) * r, y + 3.1 - r + Math.sin(f) * r]; }; const [e, f] = [a(i), a(i + 1)]; const o: Pt2[] = [[x, y + 3.1], f, e]; p.prism(g, s > 0 ? o : o.reverse(), -0.3, 0.01); }
    // side strips with drops, shield above
    p.box(g, c + s * 4.25 - 0.22, c + s * 4.25 + 0.22, y, y + 2.75, 0, 0.1);
    p.detail(0.08, () => { for (let i = -1; i <= 1; i++) p.box(g, c + s * 4.25 + i * 0.12 - 0.03, c + s * 4.25 + i * 0.12 + 0.03, y + 1.5, y + 2.6, 0.1, 0.14); for (let i = 0; i < 5; i++) p.ball(g, [c + s * 4.25, y + 0.35 + i * 0.22, 0.1], 0.05, 5); });
    const [a, b] = [c + s * 4.05 - 0.45, c + s * 4.05 + 0.45];
    p.box(g, a, b, y + 2.85, y + 4.15, 0, z);
    p.run([[a, z], [b, z]], [[0, y + 4.0], [0.06, y + 4.05], [0.14, y + 4.2], [0.14, y + 4.28], [-0.2, y + 4.3]], g);
    p.detail(0.1, () => { p.prism(g, [[(a + b) / 2, y + 3.05], [b - 0.17, y + 3.3], [b - 0.2, y + 3.75], [a + 0.2, y + 3.75], [a + 0.17, y + 3.3]], z, z + 0.07); swag(p, g, a + 0.08, b - 0.08, y + 3.95, z, 0.14, 0.06, 2); });
  }
  // black band and the gable over it
  p.box('sash#1c1c1d', c - 3.55, c + 3.55, y + 3.14, y + 3.72, 0, 0.05);
  p.box(g, c - 3.6, c + 3.6, y + 3.05, y + 3.14, 0, 0.1);
  const line = (t: number) => y + 4.0 + 0.95 * (0.5 + 0.5 * Math.cos(Math.PI * Math.min(1, Math.abs(t) * 1.45))) ** 0.8, n = 36;
  p.curve(() => { for (let i = 0; i < n; i++) {
    const [t, u] = [(2 * i) / n - 1, (2 * (i + 1)) / n - 1], [a, b] = [c + t * 3.6, c + u * 3.6];
    p.quad(g, [a, y + 3.72, 0.06], [b, y + 3.72, 0.06], [b, line(u), 0.06], [a, line(t), 0.06], i % 2 ? 0.8 : 1);
    for (const [lo, hi, d] of [[-0.02, 0.08, 0.15], [0.08, 0.17, 0.24]]) { p.quad(g, [a, line(t) + lo, d], [b, line(u) + lo, d], [b, line(u) + hi, d], [a, line(t) + hi, d]); p.quad(g, [a, line(t) + hi, d], [b, line(u) + hi, d], [b, line(u) + hi, 0], [a, line(t) + hi, 0]); p.quad(g, [a, line(t) + lo, 0], [b, line(u) + lo, 0], [b, line(u) + lo, d], [a, line(t) + lo, d], 0.8); }
  } });
  p.quad(g, [c - 3.6, y + 3.7, 0.06], [c + 3.6, y + 3.7, 0.06], [c + 3.6, y + 4.0, 0.06], [c - 3.6, y + 4.0, 0.06]);
  shell(p, g, c, line(0) + 0.12, 0.05, 0.34);
  for (const s of [-1, 1] as const) { volute(p, g, c + s * 2.42, y + 4.2, 0.12, 0.24, s, 0.12); palmette(p, g, c + s * 2.1, y + 4.22, 0.14, 0.4, 0.3, 0.07, 5); }
}

/** corners of the wide window under its flat arch, and of black stone between the windows above; x0: middle of the house, y: spring of the arch */
export function black2(p: Part, { x0: x, y, m }: Place): void {
  spandrels(p, m, x, y, 3.6, 1.75, -0.33, 0.0);
  p.box(m, x - 4.5, x - 3.6, y + 0.1, y + 1.75, -0.3, 0.001);
  p.box(m, x + 3.6, x + 4.5, y + 0.1, y + 1.75, -0.3, 0.001);
}

/** upper end: three pairs of windows on bowed balconies, mosaics, red eaves with seated women, arched gable; x0 = 0, y: foot of the balconies */
export function crown2(p: Part, { y, m }: Place): void {
  const black = 'sash#23262b', green = 'sash#6f7466', gold = 'metal#d8ab3c', c = 4.5, X = [1.93, 4.5, 7.07];
  // the black stone reaches up to a third of the windows
  for (const [a, b] of [[0, X[0] - 0.97], [X[0] + 0.97, X[1] - 0.97], [X[1] + 0.97, X[2] - 0.97], [X[2] + 0.97, 9]]) p.box(black, a, b, y - 0.8, y + 1.15, 0, 0.015);
  for (const x of X) {
    const w = 2.3, d = 0.5, arc = Array.from({ length: 11 }, (_, i): Pt2 => { const t = i / 5 - 1; return [x + (t * w) / 2, d * (1 - 0.55 * t * t)]; });
    const path: Pt2[] = [[x - w / 2, 0], ...arc, [x + w / 2, 0]];
    p.run(path, [[-0.4, y - 0.2], [-0.1, y - 0.2], [0.02, y - 0.1], [0.05, y - 0.03], [0, y]], black);
    for (let i = 0; i + 1 < path.length; i++) p.up(black, [x, y, 0], [path[i][0], y, path[i][1]], [path[i + 1][0], y, path[i + 1][1]]);
    for (let i = 0; i + 1 < path.length; i++) {
      const [a, b] = [path[i], path[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / 0.16));
      p.limb(IRON, [a[0], y + 0.95, a[1]], [b[0], y + 0.95, b[1]], 0.02, 0.02, 4); p.limb(IRON, [a[0], y + 0.08, a[1]], [b[0], y + 0.08, b[1]], 0.014, 0.014, 4);
      p.detail(0.03, () => { for (let k = 0; k < n; k++) { const [u, v] = [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]; p.limb(IRON, [u, y, v], [u, y + 0.95, v], 0.011, 0.011, 3); } });
    }
    // field of black and gold mosaic in a stepped frame
    panel(p, m, x - 0.98, x + 0.98, y + 4.0, y + 5.05, 0, 0.07, 0.05);
    p.box('sash#27363c', x - 0.88, x + 0.88, y + 4.1, y + 4.95, 0, 0.012);
    p.prism(gold, [[x - 0.62, y + 4.3], [x, y + 4.18], [x + 0.62, y + 4.3], [x + 0.62, y + 4.74], [x - 0.62, y + 4.74]], 0, 0.03);
    p.detail(0.05, () => { for (let i = 1; i < 6; i++) p.box('sash#1b2529', x - 0.88 + i * 0.293 - 0.008, x - 0.88 + i * 0.293 + 0.008, y + 4.1, y + 4.95, 0.012, 0.034); });
    for (const s of [-1, 1]) p.ball(green, [x + s * 0.48, y + 3.74, 0.02], [0.15, 0.13, 0.08], 7);
  }
  for (const s of [-1, 1]) {
    p.detail(0.14, () => { palmette(p, GILT, c + s * 4.1, y + 0.25, 0.02, 0.62, 0.62, 0.14, 7); p.box(GILT, c + s * 4.1 - 0.13, c + s * 4.1 + 0.13, y + 0.1, y + 0.2, 0, 0.14); palmette(p, GILT, c + s * 4.1, y - 0.1, 0.02, 0.36, 0.24, 0.1, 5); });
    // long drops between the mosaics
    const x = c + s * 1.285;
    p.box(green, x - 0.22, x + 0.22, y + 4.35, y + 5.35, 0, 0.14); p.box(green, x - 0.17, x + 0.17, y + 3.6, y + 4.35, 0, 0.1);
    p.run([[x - 0.22, 0.14], [x + 0.22, 0.14]], [[0, y + 5.0], [0.05, y + 5.1], [0.16, y + 5.3], [0.16, y + 5.45], [0, y + 5.5]], green);
    p.ball(green, [x, y + 3.38, 0.05], [0.3, 0.22, 0.12], 10); p.box(green, x - 0.13, x + 0.13, y + 3.02, y + 3.2, 0, 0.08);
  }
  const eave = y + 5.55;
  p.detail(0.1, () => { for (let i = 0; i < 30; i++) p.ball(green, [0.6 + i * 0.27, eave - 0.12, 0.1], [0.1, 0.11, 0.1], 6); });
  // red eaves
  const red = 'sash#7f2631';
  p.box(red, 0.35, 8.65, eave, eave + 0.38, 0, 1.0, true); p.box('metal#5f2028', 0.3, 8.7, eave + 0.38, eave + 0.43, 0, 1.06, true);
  // gable: wall with a strip of windows, moulded arch, shield
  const base = eave + 0.43, half = 3.7, rise = 1.15, wall = '#b9ada2', top = (x: number) => base + 1.45 + rise * Math.sqrt(Math.max(0, 1 - ((x - c) / half) ** 2)) ** 1.3;
  const wins = [{ x: c, w: 2.2, lo: base + 0.12, hi: base + 1.12 }, { x: c - 2.05, w: 1.15, lo: base + 0.12, hi: base + 0.92 }, { x: c + 2.05, w: 1.15, lo: base + 0.12, hi: base + 0.92 }];
  p.wall(wall, c - half, c + half, base, base + 1.4, wins, 0, 0.25);
  p.pane(wins[0], -0.22, 'sash#eceae2', 3, 0, 0.06); for (const w of wins.slice(1)) p.pane(w, -0.22, 'sash#eceae2', 1, 0, 0.06);
  for (let i = 0; i < 20; i++) {
    const [a, b] = [c - half + (i * half) / 10, c - half + ((i + 1) * half) / 10];
    p.quad(wall, [a, base + 1.4, 0], [b, base + 1.4, 0], [b, top(b), 0], [a, top(a), 0]);
    p.quad(SHEET, [a, top(a) + 0.24, 0.3], [b, top(b) + 0.24, 0.3], [b, top(b) + 0.24, -1.0], [a, top(a) + 0.24, -1.0]);
    p.quad(wall, [b, base, -1.0], [a, base, -1.0], [a, top(a) + 0.24, -1.0], [b, top(b) + 0.24, -1.0]);
    for (const [lo, hi, d] of [[-0.24, -0.1, 0.1], [-0.1, 0.08, 0.2], [0.08, 0.24, 0.3]]) { p.quad(green, [a, top(a) + lo, d], [b, top(b) + lo, d], [b, top(b) + hi, d], [a, top(a) + hi, d]); p.quad(green, [a, top(a) + lo, d - 0.1], [b, top(b) + lo, d - 0.1], [b, top(b) + lo, d], [a, top(a) + lo, d], 0.8); }
  }
  for (const s of [-1, 1]) {
    const x = c + s * half;
    p.box(green, x - 0.62, x + 0.62, base, base + 1.75, -1.0, 0.24, true); p.box(green, x - 0.7, x + 0.7, base + 1.62, base + 1.82, -1.0, 0.34, true);
    p.detail(0.12, () => { for (const e of [-1, 1]) palmette(p, green, x + e * 0.3, base + 1.1, 0.24, 0.42, 0.42, 0.12, 5); });
    swag(p, green, c + s * 1.35, c + s * 0.55, base + 1.95, 0.22, 0.32, 0.17, 3);
    // robed woman on the end of the eaves, her cloak falls over it
    const dark = 'sash#4b4a4c', skin = 'metal#c79a45', q = new Part(), u = -s;
    q.limb(dark, [0, 0.3, 0.1], [0, 1.15, 0.0], 0.36, 0.26, 9); q.ball(dark, [0, 1.2, 0], [0.34, 0.2, 0.24], 8);
    q.limb(dark, [u * -0.1, 0.35, 0.15], [u * 0.62, 0.5, 0.5], 0.27, 0.2, 8); q.limb(dark, [u * 0.62, 0.5, 0.5], [u * 0.75, 0.05, 0.6], 0.2, 0.15, 7);
    for (const [k, r] of [[-0.36, 0.2], [-0.62, 0.17], [-0.12, 0.2]]) q.limb(dark, [u * k * 0.7, 0.4, 0.5], [u * (k * 0.9 - 0.08), -1.45 + Math.abs(k + 0.3) * 0.9, 0.42 + k * 0.2], r, r * 1.25, 7);
    q.ball(skin, [u * 0.06, 1.62, 0.06], [0.17, 0.21, 0.19], 10); q.ball('metal#8a5a2c', [u * 0.04, 1.72, -0.03], [0.21, 0.19, 0.2], 9); q.limb(skin, [u * 0.02, 1.3, 0.02], [u * 0.05, 1.5, 0.04], 0.09, 0.08, 6);
    q.limb(skin, [u * 0.26, 1.15, 0.12], [u * 0.55, 0.85, 0.38], 0.09, 0.07, 6); q.limb(skin, [u * 0.55, 0.85, 0.38], [u * 0.3, 0.95, 0.5], 0.07, 0.05, 6);
    p.add(q, c + s * 4.0, base, 0.55, 0, 1.0);
  }
  const t = top(c) - 0.05;
  p.prism(green, [[c - 0.4, t - 0.55], [c, t - 0.75], [c + 0.4, t - 0.55], [c + 0.52, t + 0.25], [c + 0.3, t + 0.72], [c - 0.3, t + 0.72], [c - 0.52, t + 0.25]], -0.2, 0.36);
  p.arc('sash#5b6157', c, t + 0.08, 0, 0.36, 0.36, 0.4, 0, Math.PI * 2, 20); p.arc(gold, c, t + 0.08, 0.34, 0.39, 0.36, 0.43, 0, Math.PI * 2, 20);
  p.text(gold, 'B', c, t - 0.14, 0.44, 0.4, 0.04, 6.4, true);
  palmette(p, green, c, t + 0.7, 0.2, 0.5, 0.45, 0.14, 7);
  for (const s of [-1, 1] as const) { volute(p, green, c + s * 0.48, t + 0.5, 0.2, 0.2, s, 0.18); volute(p, green, c + s * 0.42, t - 0.5, 0.2, 0.16, s, 0.16); }
}

// ---------------------------------------------------------------- no. 4

/** attic storey that leans back a little, 16.5 m wide: glazed bays with a sharp edge, small balconies over them; y: top of the main cornice */
export function attic4(p: Part, { y, m }: Place): void {
  const w = 16.5, X = [2.6, 5.5, 8.5, 11.3, 13.25, 15.15], white = 'sash#e9e8e4', h = 6.15;
  lean(p, y, 0.12, (q) => {
    const wins = X.map((x) => ({ x, w: 1.35, lo: y + 3.3, hi: y + 5.55 }));
    q.wall(m, 0, w, y, y + h, wins, -0.12, 0.35);
    for (const v of wins) q.pane(v, -0.42, white, 2, 3, 0.05);
    for (const x of X) {
      const [a, b, t] = [y + 0.12, y + 2.85, 0.78];
      const tip = (v: number): V3 => [x, v, -0.12 + t], left = (v: number): V3 => [x - 0.72, v, -0.1], right = (v: number): V3 => [x + 0.72, v, -0.1];
      q.quad('glass#55636a', left(a), tip(a), tip(b), left(b)); q.quad('glass#4c5a61', tip(a), right(a), right(b), tip(b));
      for (const v of [a, a + 0.75, a + 1.5, a + 2.2, b]) { q.limb(white, left(v), tip(v), 0.032, 0.032, 4); q.limb(white, tip(v), right(v), 0.032, 0.032, 4); }
      for (const f of [left, tip, right]) q.limb(white, f(a), f(b), 0.04, 0.04, 4);
      // dark sheet metal covers it, the rail follows the edge
      const o: Pt2[] = [[x - 0.86, -0.12], [x, 0.82], [x + 0.86, -0.12]];
      q.volume(o, b, b + 0.2, 'metal#4d5558', 'metal#4d5558');
      for (const v of [0.55, 0.8, 1.05]) for (const [e, f] of [[o[0], o[1]], [o[1], o[2]]]) q.limb(IRON, [e[0], b + 0.2 + v, e[1]], [f[0], b + 0.2 + v, f[1]], 0.018, 0.018, 4);
      for (const e of o) q.limb(IRON, [e[0], b + 0.2, e[1]], [e[0], b + 1.25, e[1]], 0.02, 0.02, 4);
      for (const s of [-1, 1]) for (const k of [0, 1]) q.limb(IRON, [x + s * (0.86 - k * 0.43), b + 0.22, -0.12 + k * 0.47], [x + s * (0.43 - k * 0.43), b + 1.25, 0.35 + k * 0.47], 0.012, 0.012, 3);
    }
    q.run([[0, -0.12], [w, -0.12]], [[0, y + h - 0.5], [0.12, y + h - 0.45], [0.16, y + h - 0.2], [0.42, y + h - 0.08], [0.46, y + h + 0.12], [-0.6, y + h + 0.2]], m);
  });
  const back = -5.6, z = -0.12 - h * 0.12;
  p.volume([[0, z + 0.3], [w, z + 0.3], [w, back], [0, back]], y + h, y + h + 0.16, SHEET, SHEET);
  for (const x of [0, w]) { const o: V3[] = [[x, y - 0.2, -0.1], [x, y - 0.2, back], [x, y + h + 0.1, back], [x, y + h + 0.1, z]]; if (x) p.quad(m, o[0], o[1], o[2], o[3]); else p.quad(m, o[1], o[0], o[3], o[2]); }
  p.detail(0.05, () => { p.railing(IRON, 0.3, w - 0.3, y + h + 0.16, 0.9, z - 0.5, 0.3, 0.025); });
}

/** hood of a plain slab on two small brackets with a hanging edge, as the windows of no. 4 have */
export function drops4(p: Part, { x0, y, m }: Place): void {
  stamp(p, `drops4${m}`, x0, y, 0, (q) => q.detail(0.08, () => { for (const s of [-1, 1]) for (let i = 0; i < 2; i++) q.box(m, s * (0.58 - i * 0.13) - 0.045, s * (0.58 - i * 0.13) + 0.045, -0.24, 0, 0, 0.1); }));
}

// ---------------------------------------------------------------- more that several houses share

/** solid parapet of a bowed balcony, pierced fields with rings */
function ringParapet(p: Part, m: Mat, path: Pt2[], y: number, h: number): void {
  p.run(path, [[-0.12, y], [0.03, y], [0.05, y + 0.08], [0, y + 0.12], [0, y + h - 0.16], [0.07, y + h - 0.08], [0.07, y + h], [-0.14, y + h], [-0.14, y]], m);
  p.detail(0.1, () => { for (let i = 1; i + 1 < path.length; i += 2) p.on(path[i], path[i + 1], (q, l) => { q.arc(m, l / 2, y + h * 0.47, h * 0.13, h * 0.24, 0, 0.05, 0, Math.PI * 2, 12); q.box(m, -0.02, 0.03, y + 0.14, y + h - 0.18, 0, 0.05); }); });
}

/** row of rings between rails, as under the windows of no. 3 */
function rings(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, z: number): void {
  const n = Math.max(2, Math.round((x1 - x0) / ((y1 - y0) * 1.05))), h = y1 - y0;
  panel(p, m, x0, x1, y0, y1, z, 0.05, 0.05);
  p.detail(0.1, () => { for (let i = 0; i < n; i++) { const x = x0 + ((i + 0.5) * (x1 - x0)) / n; p.arc(m, x, (y0 + y1) / 2, h * 0.17, h * 0.33, z, z + 0.06, 0, Math.PI * 2, 12); } });
}

/** hood that swings up in the middle like a wave, `rise` high, moulded in two steps */
function wave(p: Part, m: Mat, x: number, y: number, half: number, rise: number, out: number, z = 0): void {
  const n = 18, at = (i: number): Pt2 => { const t = (2 * i) / n - 1; return [x + t * half, y + rise * (0.5 + 0.5 * Math.cos(Math.PI * Math.min(1, Math.abs(t) * 1.25))) ** 0.75]; };
  p.curve(() => { for (const [lo, hi, d] of [[0, 0.1, out * 0.7], [0.1, 0.19, out]]) for (let i = 0; i < n; i++) {
    const [a, b] = [at(i), at(i + 1)];
    p.quad(m, [a[0], a[1] + lo, z + d], [b[0], b[1] + lo, z + d], [b[0], b[1] + hi, z + d], [a[0], a[1] + hi, z + d]);
    p.quad(m, [a[0], a[1] + hi, z + d], [b[0], b[1] + hi, z + d], [b[0], b[1] + hi, z], [a[0], a[1] + hi, z]);
    p.quad(m, [a[0], a[1] + lo, z], [b[0], b[1] + lo, z], [b[0], b[1] + lo, z + d], [a[0], a[1] + lo, z + d], 0.85);
  } });
}

/** steep roof over a cornice, from (y, z0) up to (y1, z1), level behind down to `back`; ends closed */
function mansard(p: Part, x0: number, x1: number, y: number, z0: number, y1: number, z1: number, back: number, m: Mat, top: Mat): void {
  p.quad(m, [x0, y, z0], [x1, y, z0], [x1, y1, z1], [x0, y1, z1]);
  p.run([[x0, z1], [x1, z1]], [[0, y1 - 0.12], [0.1, y1 - 0.08], [0.1, y1 + 0.06], [-0.2, y1 + 0.08]], m);
  p.quad(top, [x0, y1, z1], [x1, y1, z1], [x1, y1, back], [x0, y1, back]);
  for (const x of [x0, x1]) { const o: V3[] = [[x, y - 0.3, z0], [x, y - 0.3, back], [x, y1, back], [x, y1, z1]]; if (x === x1) p.quad(m, o[0], o[1], o[2], o[3]); else p.quad(m, o[1], o[0], o[3], o[2]); }
}

/** round-headed dormer of dark sheet metal with a moulded rim, y: its sill, z: its front */
function roundDormer(p: Part, x: number, y: number, z: number, w: number, h: number, back: number, m: Mat, sash: Mat): void {
  stamp(p, `rd${m}${w}${h}${back}`, x, y, z, (q) => {
    const r = w / 2, rim = r + 0.17, n = 12, v = h - r;
    q.pane({ x: 0, w, lo: 0, hi: h, arch: true }, -0.12, sash, 2, 0, 0.06);
    q.box(m, -rim, -r, -0.3, v, -back, 0.06, true); q.box(m, r, rim, -0.3, v, -back, 0.06, true); q.box(m, -rim - 0.06, rim + 0.06, -0.18, 0, -0.2, 0.14, true);
    q.arc(m, 0, v, r, rim, -0.12, 0.06, 0, Math.PI, n); q.arc(m, 0, v, rim, rim + 0.07, -0.1, 0.14, 0, Math.PI, n);
    q.curve(() => { for (let i = 0; i < n; i++) { const [a, b] = [(Math.PI * i) / n, (Math.PI * (i + 1)) / n], c = rim + 0.07; q.quad(m, [Math.cos(a) * c, v + Math.sin(a) * c, 0.1], [Math.cos(a) * c, v + Math.sin(a) * c, -back], [Math.cos(b) * c, v + Math.sin(b) * c, -back], [Math.cos(b) * c, v + Math.sin(b) * c, 0.1]); } });
    for (const s of [-1, 1] as const) volute(q, m, s * (rim + 0.1), 0.12, -0.05, 0.16, s, 0.1);
  });
}

// ---------------------------------------------------------------- no. 3

/** bay of three storeys and three axes, 4.35 to 12.85 m along the front, on four curved ribs; wavy hoods, rings, garlands */
export function bay3(p: Part, { m }: Place): void {
  const wall = '#d9cfc5', [x0, x1, d] = [4.35, 12.85, 0.95], sash = 'sash#eae8e3', X = [5.95, 8.6, 11.25];
  const path: Pt2[] = [[x0, 0], [x0, d], [x1, d], [x1, 0]], glass = '#33424a';
  const floors: Array<{ y: [number, number]; lo: number; hi: number; arch: boolean }> = [{ y: [7.2, 11.9], lo: 8.25, hi: 10.75, arch: false }, { y: [11.9, 15.9], lo: 12.75, hi: 14.95, arch: false }, { y: [15.9, 20.9], lo: 16.85, hi: 19.15, arch: true }];
  for (const f of floors) {
    const wins = X.map((x) => ({ x, w: 1.5, lo: f.lo, hi: f.hi, arch: f.arch })), t = new Part();
    t.wall(wall, x0, x1, f.y[0], f.y[1], wins, 0, 0.32);
    for (const w of wins) t.pane(w, -0.28, sash, 3, 0, 0.065, glass);
    p.add(t, 0, 0, d);
    for (const [a, b] of [[path[0], path[1]], [path[2], path[3]]]) p.on(a, b, (q) => { const w = { x: d / 2, w: 0.5, lo: f.lo + 0.1, hi: f.hi - (f.arch ? 0.85 : 0.15) }; q.wall(wall, 0, d, f.y[0], f.y[1], [w], 0, 0.2); q.pane(w, -0.18, sash, 1, 0, 0.06, glass); if (f.arch) q.arc(m, d / 2, f.hi - 0.1, 0.2, 0.3, 0, 0.06, 0, Math.PI * 2, 16); if (f.arch) q.arc(glassy, d / 2, f.hi - 0.1, 0, 0.2, 0, 0.01, 0, Math.PI * 2, 14); });
  }
  // slab at the foot, belts between the storeys, cornice with a flat top
  p.quad(wall, [x0, 7.2, 0], [x1, 7.2, 0], [x1, 7.2, d], [x0, 7.2, d], 0.8);
  p.run(path, [[-0.2, 6.9], [0, 6.92], [0.05, 7.05], [0.2, 7.2], [0.24, 7.36], [0.24, 7.44], [0, 7.56]], m);
  for (const [a, b, o] of [[11.55, 11.95, 0.22], [15.55, 15.95, 0.22], [19.95, 20.25, 0.12]]) p.run(path, [[0, a], [o * 0.4, a + 0.03], [o * 0.5, a + 0.16], [o, b - 0.14], [o, b - 0.05], [0, b]], m);
  p.run(path, [[0, 20.75], [0.1, 20.8], [0.14, 20.98], [0.4, 21.12], [0.46, 21.28], [0.46, 21.36], [-1.0, 21.46]], m);
  p.quad(SHEET, [x0, 21.4, d], [x1, 21.4, d], [x1, 21.46, 0], [x0, 21.46, 0]);
  p.detail(0.12, () => { for (let i = 0; i < 26; i++) { const x = x0 + 0.2 + (i * (x1 - x0 - 0.4)) / 25; p.box(m, x - 0.07, x + 0.07, 20.86, 21.02, d, d + 0.24); } });
  // ribs: heavy ones with scrolls outside, slender ones between
  for (const x of [x0 + 0.42, x1 - 0.42]) { scroll(p, m, x, 4.75, 6.95, 0, d + 0.05, 0.72); p.detail(0.1, () => { palmette(p, m, x, 6.35, d + 0.03, 0.6, 0.5, 0.12, 7); festoon(p, m, x - 0.28, x + 0.28, 6.3, d - 0.05, 0.4, 0.08); }); }
  for (const x of [7.27, 9.93]) { const o: Pt2[] = Array.from({ length: 9 }, (_, i): Pt2 => { const t = i / 8; return [0.08 + (d - 0.1) * t ** 1.9, 4.8 + 2.1 * t]; }); p.curve(() => { for (let i = 0; i < 8; i++) { const [a, b] = [o[i], o[i + 1]]; p.quad(m, [x - 0.19, a[1], a[0]], [x + 0.19, a[1], a[0]], [x + 0.19, b[1], b[0]], [x - 0.19, b[1], b[0]]); for (const s of [-1, 1]) { const q: V3[] = [[x + s * 0.19, a[1], 0], [x + s * 0.19, a[1], a[0]], [x + s * 0.19, b[1], b[0]], [x + s * 0.19, b[1], 0]]; if (s < 0) p.quad(m, q[0], q[1], q[2], q[3]); else p.quad(m, q[1], q[0], q[3], q[2]); } } }); }
  const f = new Part();
  X.forEach((x, k) => {
    // first storey: frames, hoods that swing up over carved fields, a gilded coat of arms in the middle
    for (const w of [{ lo: 8.25, hi: 10.75 }, { lo: 12.75, hi: 14.95 }]) f.surround(m, { x, w: 1.5, ...w }, 0, 0.17, 0.1, 0.16);
    wave(f, m, x, 11.0, 1.15, 0.55, 0.42);
    shield(f, m, x, 11.35, 0.05, 1.3, 0.75);
    if (k === 1) { f.detail(0.2, () => { shield(f, GILT, x, 11.42, 0.2, 0.62, 0.86); f.arc(m, x, 11.45, 0.4, 0.56, 0.05, 0.36, 0, Math.PI * 2, 18); }); }
    rings(f, m, x - 0.8, x + 0.8, 12.05, 12.5, 0);
    wave(f, m, x, 15.2, 1.1, 0.42, 0.34);
    shield(f, m, x, 15.42, 0.05, 1.2, 0.5);
    rings(f, m, x - 0.85, x + 0.85, 16.05, 16.6, 0);
    // arched windows with key stones, wreathed between
    f.arc(m, x, 18.4, 0.75, 0.94, 0, 0.12, 0, Math.PI, 16);
    for (const s of [-1, 1]) f.box(m, x + s * 0.845 - 0.095, x + s * 0.845 + 0.095, 16.85, 18.4, 0, 0.12);
    f.box(m, x - 0.95, x + 0.95, 16.68, 16.85, 0, 0.2);
    f.prism(m, [[x - 0.14, 19.05], [x + 0.14, 19.05], [x + 0.22, 19.75], [x - 0.22, 19.75]], 0, 0.24);
  });
  for (const x of [7.275, 9.925]) { shield(f, m, x, 19.1, 0.03, 0.9, 0.8); f.detail(0.08, () => husks(f, m, x, 16.9, 0.02, 1.7, 0.3)); }
  for (const x of [x0 + 0.42, x1 - 0.42]) {
    for (const [y, h] of [[7.7, 3.6], [12.05, 3.3], [16.05, 4.5]]) { panel(f, m, x - 0.3, x + 0.3, y, y + h, 0, 0.05, 0.05); f.detail(0.08, () => { husks(f, m, x, y + h * 0.35, 0.05, h * 0.4, 0.34); shield(f, m, x, y + h - 0.45, 0.05, 0.5, 0.55); }); }
  }
  f.detail(0.12, () => { for (let i = 0; i < 11; i++) { const x = x0 + 0.9 + i * 0.67; f.arc(m, x, 20.5, 0.08, 0.2, 0, 0.07, 0, Math.PI, 9); palmette(f, m, x, 20.32, 0.01, 0.26, 0.3, 0.05, 5); } });
  p.add(f, 0, 0, d);
}
const glassy = 'glass#33424a';

/** half-round balcony with a parapet of rings, on a small carved foot */
export function round3(p: Part, { x0, y, m }: Place): void {
  stamp(p, `round3${m}`, x0, y, 0, (q) => {
    const path = bow(0, 2.3, 0.82, 14);
    q.run(path, [[-0.12, -0.26], [0, -0.24], [0.03, -0.16], [0.12, -0.08], [0.12, 0.02], [0, 0.04]], m);
    for (let i = 0; i < 14; i++) q.up(m, [0, 0.03, 0], [path[i][0], 0.03, path[i][1]], [path[i + 1][0], 0.03, path[i + 1][1]]);
    ringParapet(q, m, bow(0, 2.2, 0.77, 14), 0, 0.98);
    q.curve(() => { const at = (i: number, j: number): V3 => { const t = j / 5, a = Math.PI * (1 - i / 14), k = Math.cos((t * Math.PI) / 2) ** 0.8 * 0.94 + 0.04; return [Math.cos(a) * 1.15 * k, -0.24 - 0.5 * t, Math.sin(a) * 0.82 * k]; }; for (let j = 0; j < 5; j++) for (let i = 0; i < 14; i++) q.quad(m, at(i, j + 1), at(i + 1, j + 1), at(i + 1, j), at(i, j)); });
    q.detail(0.12, () => { palmette(q, m, 0, -1.1, 0.05, 0.9, 0.5, 0.14, 7); for (const s of [-1, 1]) leaf(q, m, [s * 0.2, -0.95], [s * 0.8, -0.55], 0.24, 0.05, 0.12, s * 0.1, true); });
  });
}

/** gable over the middle: arched window between volutes, crowned, before a dark steep roof; x0: its middle, y: top of the main cornice */
export function gable3(p: Part, { x0: x, y, m }: Place): void {
  const slate = 'metal#4a4a4e', wall = '#d9cfc5';
  // clads the upright wall of the roof model, which stands 7.1 m wide here
  const [a, b] = [x - 3.95, x + 3.45], h = 3.72;
  p.quad(slate, [a, y - 0.05, 0.42], [b, y - 0.05, 0.42], [b - 0.1, y + h, 0.04], [a + 0.1, y + h, 0.04]);
  for (const s of [a, b]) { const o: V3[] = [[s, y - 0.05, 0.42], [s, y - 0.05, -0.4], [s + (s === a ? 0.1 : -0.1), y + h, -0.4], [s + (s === a ? 0.1 : -0.1), y + h, 0.04]]; if (s === b) p.quad(slate, o[0], o[1], o[2], o[3]); else p.quad(slate, o[1], o[0], o[3], o[2]); }
  p.run([[a + 0.05, 0.04], [b - 0.05, 0.04]], [[0, y + h - 0.14], [0.16, y + h - 0.1], [0.16, y + h + 0.05], [-0.3, y + h + 0.1]], slate);
  p.railing(IRON, a + 0.2, b - 0.2, y + h + 0.05, 0.9, -0.25, 0.22, 0.022);
  // gable
  const q = new Part(), w = { x: 0, w: 1.3, lo: 0.35, hi: 2.35, arch: true };
  q.wall(wall, -1.35, 1.35, 0, 2.5, [w], 0, 0.3); q.pane(w, -0.26, 'sash#eae8e3', 2, 0, 0.06);
  q.arc(m, 0, 1.7, 0.65, 0.88, 0, 0.14, 0, Math.PI, 16); for (const s of [-1, 1]) q.box(m, s * 0.765 - 0.115, s * 0.765 + 0.115, 0.35, 1.7, 0, 0.14);
  q.box(m, -1.0, 1.0, 0.18, 0.35, 0, 0.24);
  const line = (t: number) => 2.5 + 0.75 * Math.sqrt(Math.max(0, 1 - t * t)), n = 16;
  for (let i = 0; i < n; i++) { const [t, u] = [(2 * i) / n - 1, (2 * (i + 1)) / n - 1]; const [e, f] = [t * 1.35, u * 1.35]; q.quad(wall, [e, 2.5, 0], [f, 2.5, 0], [f, line(u), 0], [e, line(t), 0]); for (const [lo, hi, d] of [[-0.12, 0.02, 0.16], [0.02, 0.16, 0.3]]) { q.quad(m, [e, line(t) + lo, d], [f, line(u) + lo, d], [f, line(u) + hi, d], [e, line(t) + hi, d]); q.quad(m, [e, line(t) + hi, d], [f, line(u) + hi, d], [f, line(u) + hi, -0.3], [e, line(t) + hi, -0.3]); q.quad(m, [e, line(t) + lo, 0], [f, line(u) + lo, 0], [f, line(u) + lo, d], [e, line(t) + lo, d], 0.8); } }
  for (const s of [-1, 1] as const) { volute(q, m, s * 1.72, 0.42, 0, 0.42, s, 0.22); q.prism(m, s > 0 ? [[1.35, 0], [2.0, 0], [1.75, 0.8], [1.42, 1.9], [1.35, 1.9]] : [[-2.0, 0], [-1.35, 0], [-1.35, 1.9], [-1.42, 1.9], [-1.75, 0.8]], -0.3, 0.06); q.box(m, s * 1.12 - 0.13, s * 1.12 + 0.13, 0, 2.5, 0, 0.12); shield(q, m, s * 1.12, 2.1, 0.12, 0.4, 0.6); }
  shield(q, m, 0, 3.0, 0.14, 1.1, 1.0); palmette(q, m, 0, 3.3, 0.05, 0.9, 0.7, 0.2, 7);
  p.add(q, x, y, 0.42);
}

// ---------------------------------------------------------------- no. 5

/** front of brown wood over the shops, 27.1 m wide: framed dark panels between the windows, carved fascia; y: its foot */
export function wood5(p: Part, { y }: Place): void {
  const wood = 'sash#4e342c', dark = 'sash#1f1b1a', w = 27.1, s = w / 7, brass = 'metal#8d7a4a';
  p.run([[0, 0], [w, 0]], [[0, y - 0.05], [0.55, y - 0.02], [0.55, y + 0.05], [0.1, y + 0.24], [0, y + 0.26]], SHEET);
  for (let k = 0; k <= 7; k++) {
    const x = k * s, [a, b] = [Math.max(0.04, x - 0.62), Math.min(w - 0.04, x + 0.62)];
    p.box(wood, a, b, y + 0.35, y + 2.5, 0, 0.1);
    if (b - a < 0.6) continue;
    const [c, d] = k === 0 ? [a + 0.08, b - 0.12] : k === 7 ? [a + 0.12, b - 0.08] : [a + 0.2, b - 0.2];
    p.box(dark, c, d, y + 0.62, y + 2.25, 0.1, 0.11);
    for (const [e, t] of [[0.09, 0.17], [0.03, 0.14]]) panel(p, wood, c - e, d + e, y + 0.62 - e, y + 2.25 + e, 0.1, 0.05, t - 0.1);
    p.detail(0.05, () => p.box(brass, a, b, y + 2.46, y + 2.52, 0, 0.14));
  }
  for (let k = 0; k < 7; k++) for (const t of [0.34, 0.66]) { const x = k * s + 0.62 + (s - 1.24) * t; p.box(brass, x - 0.03, x + 0.03, y + 0.35, y + 2.45, -0.28, -0.02); }
  // fascia: long dark fields, between them carved leaves
  p.box(wood, 0, w, y + 2.52, y + 3.85, 0, 0.06);
  p.run([[0, 0], [w, 0]], [[0.06, y + 3.45], [0.12, y + 3.5], [0.18, y + 3.62], [0.34, y + 3.74], [0.34, y + 3.84], [0, y + 3.95]], wood);
  p.run([[0, 0], [w, 0]], [[0.06, y + 2.5], [0.14, y + 2.54], [0.14, y + 2.64], [0.06, y + 2.7]], wood);
  for (const [a, b, m] of [[1.4, 6.6, dark], [8.6, 14.6, 'sash#593529'], [16.4, 24.6, dark]] as Array<[number, number, Mat]>) {
    p.box(m, a, b, y + 2.8, y + 3.38, 0.06, 0.08); panel(p, wood, a - 0.06, b + 0.06, y + 2.74, y + 3.44, 0.06, 0.05, 0.04);
    for (const [x, e] of [[a - 0.1, -1], [b + 0.1, 1]]) p.detail(0.12, () => { for (const v of [-1, 1]) leaf(p, wood, [x, y + 3.09], [x + e * 0.75, y + 3.09 + v * 0.2], 0.3, 0.06, 0.12, v * 0.06, true); });
  }
}

/** shield with ribbons at the head of a pilaster */
export function head5(p: Part, { x0, y, m }: Place): void {
  stamp(p, `head5${m}`, x0, y, 0.24, (q) => { shield(q, m, 0, 0.35, 0, 0.95, 1.1); q.detail(0.1, () => { for (const s of [-1, 1]) q.arc(m, s * 0.36, 0.72, 0.06, 0.17, 0, 0.12, 0, Math.PI * 2, 10); husks(q, m, 0, -0.9, 0.02, 0.7, 0.3); }); });
}

/** ring with an eye on a pilaster */
export function eye5(p: Part, { x0, y, m }: Place): void {
  stamp(p, `eye5${m}`, x0, y, 0.26, (q) => { q.arc(m, 0, 0, 0.17, 0.27, 0, 0.08, 0, Math.PI * 2, 16); q.ball(m, [0, 0, 0.02], [0.1, 0.1, 0.06], 7); });
}

/** dark steep roof with seven round-headed windows; y: top of the cornice */
export function roof5(p: Part, { y }: Place): void {
  const dark = 'metal#55585c';
  mansard(p, 0.05, 26.6, y, 0.1, y + 2.55, -1.15, -6.2, dark, SHEET);
  for (let k = 0; k < 7; k++) roundDormer(p, 27.1 * ((k + 0.5) / 7), y + 0.45, 0.06, 1.05, 1.75, 1.2, dark, 'sash#e6e4de');
  p.railing(IRON, 0.3, 26.3, y + 2.6, 0.75, -1.3, 0.26, 0.022);
}

// ---------------------------------------------------------------- no. 6

/** foot of a giant pilaster: smooth stone that swells out, over it a field with a wreath and ribbons; y: foot of the field, `x0` its middle */
export function foot6(p: Part, { x0, y, m }: Place): void {
  stamp(p, `foot6${m}`, x0, y, 0, (q) => {
    const w = 1.06;
    q.run([[-w / 2, 0], [w / 2, 0]], [[0, -4.1], [0.36, -4.05], [0.4, -3.4], [0.3, -2.4], [0.22, -1.2], [0.2, -0.3], [0.3, -0.2], [0.34, -0.06], [0, 0.0]], m);
    q.box(m, -w / 2, w / 2, 0, 2.7, 0, 0.18); panel(q, m, -w / 2 + 0.05, w / 2 - 0.05, 0.08, 2.5, 0.18, 0.06, 0.05);
    q.run([[-w / 2, 0], [w / 2, 0]], [[0.18, 2.5], [0.22, 2.55], [0.34, 2.68], [0.34, 2.8], [0, 2.86]], m);
    q.detail(0.12, () => { const t = new Part(); t.arc(m, 0, 1.55, 0.18, 0.32, 0, 0.08, 0, Math.PI * 2, 14); festoon(t, m, -0.38, 0.38, 1.8, 0.05, 0.62, 0.1); shield(t, m, 0, 1.72, 0.05, 0.6, 0.6); husks(t, m, 0, 0.45, 0.02, 0.75, 0.3); q.add(t, 0, 0, 0.18); });
  });
}

/** small round dome of ribbed sheet metal; y: the cornice */
export function dome6(p: Part, { x0: x, y }: Place): void {
  const m = 'metal#8c9596', z = -2.4;
  p.lathe(m, [[2.0, y - 0.2], [2.0, y + 0.35], [2.1, y + 0.42], [1.98, y + 0.5], [1.86, y + 1.1], [1.5, y + 1.75], [0.9, y + 2.2], [0.25, y + 2.4], [0.16, y + 2.55], [0.2, y + 2.7], [0, y + 2.9]], x, z, 24);
  const o: Pt2[] = [[2.0, 0.5], [1.88, 1.1], [1.52, 1.76], [0.92, 2.21], [0.26, 2.42]];
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; for (let k = 0; k < 4; k++) p.limb(m, [x + Math.sin(a) * o[k][0], y + o[k][1], z + Math.cos(a) * o[k][0]], [x + Math.sin(a) * o[k + 1][0], y + o[k + 1][1], z + Math.cos(a) * o[k + 1][0]], 0.05, 0.05, 4); }
}

/** stone balcony on two pairs of heavy scrolls, its parapet of fields with tendrils; y: its floor */
export function balcony6(p: Part, { x0, y, m }: Place): void {
  stamp(p, `balcony6${m}`, x0, y, 0, (q) => {
    const [w, d] = [2.45, 1.25];
    q.box(m, -w, w, -0.28, 0, 0, d, true);
    q.run([[-w, 0], [-w, d], [w, d], [w, 0]], [[0, -0.32], [0.05, -0.2], [0.14, -0.1], [0.14, 0.02], [0, 0.04]], m);
    for (const x of [-w + 0.35, w - 0.35]) scroll(q, m, x, -2.0, -0.28, 0, d * 0.94, 0.42);
    for (const x of [-0.75, 0.75]) scroll(q, m, x, -1.15, -0.28, 0, d * 0.85, 0.32);
    const side = (l: number, n: number, t: Part) => {
      t.box(m, 0, l, 0, 0.14, -0.2, 0, true); t.box(m, -0.02, l + 0.02, 0.86, 1.02, -0.26, 0.05, true);
      for (let i = 0; i <= n; i++) t.box(m, Math.max(0, (l * i) / n - 0.13), Math.min(l, (l * i) / n + 0.13), 0.12, 0.88, -0.2, 0.0, true);
      t.detail(0.09, () => { for (let i = 0; i < n; i++) { const c = (l * (i + 0.5)) / n; for (const s of [-1, 1] as const) { volute(t, m, c + s * 0.2, 0.52, -0.16, 0.24, s, 0.1); leaf(t, m, [c, 0.2], [c + s * 0.36, 0.78], 0.2, -0.12, 0.08, 0, true); } rosette(t, m, c, 0.5, -0.08, 0.12); } });
    };
    q.on([-w, d], [w, d], (t) => side(2 * w, 5, t)); q.on([-w, 0], [-w, d], (t) => side(d, 1, t)); q.on([w, d], [w, 0], (t) => side(d, 1, t));
  });
}

// ---------------------------------------------------------------- nos. 8 and 10

/** iron balcony on half an ellipse over a stone shell; for a pair of windows and for one */
export const wide8 = (p: Part, { x0, y, m }: Place): void => stamp(p, `wide8${m}`, x0, y, 0, (q) => bowl(q, m, 0, 0, 3.1, 1.0, 0.85));
export const small8 = (p: Part, { x0, y, m }: Place): void => stamp(p, `small8${m}`, x0, y, 0, (q) => bowl(q, m, 0, 0, 2.0, 0.8, 0.7));

/** wide gable over a pair of windows with a smaller one in it and a carved field; y: top of the windows */
export function pair8(p: Part, { x0, y, m }: Place): void {
  stamp(p, `pair8${m}`, x0, y, 0, (q) => {
    q.run([[-1.75, 0], [1.75, 0]], [[0, 0.2], [0.16, 0.24], [0.16, 0.5], [0.3, 0.62], [0.42, 0.7], [0.42, 0.8], [0, 0.86]], m);
    for (const x of [-1.5, 0, 1.5]) bracket(q, m, x, -0.05, 0.62, 0, 0.36, 0.24);
    for (const [w, h, d, y0] of [[1.8, 1.0, 0.46, 0.8], [1.25, 0.72, 0.3, 0.8]]) for (const s of [-1, 1]) { const o: Pt2[] = [[s * w, y0], [s * w, y0 + 0.17], [0, y0 + h + 0.17], [0, y0 + h]]; q.prism(m, s > 0 ? o : o.reverse(), 0, d); }
    q.prism(m, [[-1.7, 0.8], [1.7, 0.8], [0, 1.78]], 0, 0.08);
    shield(q, m, 0, 1.25, 0.1, 1.1, 0.62);
  });
}


// ---------------------------------------------------------------- no. 7

/** long balcony over the gate: slab on two pairs of stacked scrolls, dense black rail, boxes of red geraniums on its hand rail */
export function balcony7(p: Part, { x0: x, y, m }: Place): void {
  const half = 4.1, d = 1.4, path: Pt2[] = [[x - half, 0], [x - half, d], [x + half, d], [x + half, 0]];
  p.run(path, [[-0.5, y - 0.36], [-0.14, y - 0.36], [-0.12, y - 0.26], [0, y - 0.2], [0.02, y - 0.06], [0.1, y], [0.1, y + 0.05], [-0.2, y + 0.07]], m);
  p.quad(m, [x - half, y - 0.36, 0], [x + half, y - 0.36, 0], [x + half, y - 0.36, d], [x - half, y - 0.36, d], 0.7);
  p.quad(m, [x - half, y + 0.05, d], [x + half, y + 0.05, d], [x + half, y + 0.05, 0], [x - half, y + 0.05, 0]);
  for (const s of [-1, 1]) for (const k of [2.35, 3.35]) {
    const c = x + s * k;
    scroll(p, m, c, y - 1.35, y - 0.36, 0, d * 0.92, 0.36);
    scroll(p, m, c, y - 2.0, y - 1.05, 0, d * 0.5, 0.3);
    p.box(m, c - 0.23, c + 0.23, y - 0.46, y - 0.36, 0, d * 0.96);
    p.detail(0.1, () => { palmette(p, m, c, y - 1.0, d * 0.62, 0.34, 0.4, 0.1, 5); for (const e of [-1, 1]) volute(p, m, c + e * 0.2, y - 0.72, d * 0.6, 0.2, e as 1 | -1, 0.05); });
  }
  const box = 'iron#23302b', green = '#4d5f3c';
  const side = (a: Pt2, b: Pt2) => p.on(a, b, (q, l) => {
    q.railing(IRON, 0, l, y + 0.05, 1.05, -0.08, 0.085, 0.035);
    q.box(box, -0.04, l + 0.04, y + 1.05, y + 1.33, -0.12, 0.12, true);
    // leaves spill over the front, blossoms stand on top
    const n = Math.max(2, Math.round(l / 0.42));
    for (let i = 0; i < n; i++) {
      const c = ((i + 0.5) * l) / n, r = (k: number) => { const v = Math.sin((i + 1) * 12.9 + k * 78.2 + l) * 43758.5; return v - Math.floor(v); };
      stamp(q, `leaves7 ${i % 3}`, c, y + 1.4 + r(1) * 0.05, 0.02, (t) => { for (let j = 0; j < 26; j++) { const u = (k: number) => { const v = Math.sin((j + 1) * 7.7 + k * 31.1 + (i % 3) * 5.3) * 9871.3; return v - Math.floor(v); }; const [a, b, e, w] = [(u(1) - 0.5) * 0.56, (u(2) - 0.55) * 0.34, (u(3) - 0.4) * 0.34, 0.05 + 0.04 * u(4)]; const g: V3[] = [[a - w, b - w * 0.4, e], [a + w * 0.2, b - w, e + w * 0.6], [a + w, b + w * 0.5, e], [a - w * 0.2, b + w, e - w * 0.5]]; t.quad(green, g[0], g[1], g[2], g[3], 0.75 + 0.4 * u(5)); t.quad(green, g[3], g[2], g[1], g[0], 0.75 + 0.4 * u(5)); } });
      q.detail(0.05, () => { for (let j = 0; j < 3; j++) if (r(j + 3) > 0.25) q.ball('#a8272b', [c + (r(j + 6) - 0.5) * 0.36, y + 1.52 + r(j + 9) * 0.12, 0.02 + (r(j + 12) - 0.35) * 0.22], [0.055, 0.045, 0.055], 5); });
    }
  });
  for (const [a, b] of [[path[0], path[1]], [path[1], path[2]], [path[2], path[3]]]) side(a, b);
}

/** the end wall beside no. 9: pale field with a chain of drawn circles */
export function circles7(p: Part, { m }: Place): void {
  p.flat(m, 0.95, 2.66, 5.2, 25.3, 0.012);
  p.detail(0.03, () => { for (let i = 0; i < 10; i++) { const y = 6.6 + i * 1.95; p.arc('#b59f80', 1.8, y, 0.66, 0.7, 0.01, 0.022, 0, Math.PI * 2, 30); if (i < 9) p.box('#b59f80', 1.78, 1.82, y + 0.7, y + 1.25, 0.01, 0.02); } });
}

// ---------------------------------------------------------------- no. 9, house of the map publishers Artaria

const BROWN = '#75665d', WOOD = 'sash#5c4034', ROSE = '#b39488';
/** window that stands out with slanting sides under a hood of the same plan; panes small above, tall below */
const bay9 = (h: number) => (p: Part, { x0, y, m }: Place): void => stamp(p, `bay9 ${h}${m}`, x0, y, 0, (q) => {
  const [a, b, d] = [1.08, 0.74, 0.34], cut = h * 0.56, path: Pt2[] = [[-a, 0], [-b, d], [b, d], [a, 0]], hood: Pt2[] = [[-a - 0.12, 0], [-b - 0.05, d + 0.02], [b + 0.05, d + 0.02], [a + 0.12, 0]];
  for (let i = 0; i < 3; i++) q.on(path[i], path[i + 1], (t, l) => {
    const n = i === 1 ? 3 : 1;
    t.flat(WOOD, 0, l, 0, h, -0.03);
    for (let k = 0; k < n; k++) {
      const [u, v] = [(k * l) / n + 0.05, ((k + 1) * l) / n - 0.05], c = (u + v) / 2;
      t.pane({ x: c, w: v - u, lo: 0.06, hi: cut - 0.03 }, 0.0, k % 2 ? 'sash#d9d6cc' : 'sash#d3d0c6', 1, 0, 0.045, GLASS9);
      t.pane({ x: c, w: v - u, lo: cut + 0.05, hi: h - 0.05 }, 0.0, WOOD, i === 1 ? 3 : 2, 4, 0.028, GLASS9);
      for (const x of [u - 0.05, v]) t.box(WOOD, x, x + 0.05, 0, h, 0, 0.05);
    }
    t.box(WOOD, 0, l, cut - 0.03, cut + 0.05, 0, 0.06); t.box(WOOD, 0, l, 0, 0.06, 0, 0.06); t.box(WOOD, 0, l, h - 0.05, h, 0, 0.06);
  });
  // stone jambs, sill and hood
  for (const s of [-1, 1]) q.box(m, s * (a + 0.09) - 0.09, s * (a + 0.09) + 0.09, -0.05, h + 0.05, 0, 0.1);
  q.run(path, [[-0.3, -0.14], [0.02, -0.12], [0.07, -0.05], [0.07, 0], [-0.3, 0.02]], m);
  q.run(hood, [[-0.4, h], [0.02, h], [0.04, h + 0.1], [0.1, h + 0.15], [0.12, h + 0.26], [0.2, h + 0.31], [0.2, h + 0.36], [-0.44, h + 0.46]], m);
});
const GLASS9 = '#3a464c';
export const bays9 = [bay9(2.75), bay9(2.7), bay9(2.5), bay9(2.35)];

/** slabs of marble held by bolts, with strips of red marble, beside the windows of the first storey */
export function bolts9(p: Part, { m }: Place): void {
  const W = 14.7, X = [0.183, 0.487, 0.8].map((t) => t * W), gaps: Pt2[] = [[0.1, X[0] - 1.3], [X[0] + 1.3, X[1] - 1.3], [X[1] + 1.3, X[2] - 1.3], [X[2] + 1.3, W - 0.1]];
  for (const [a, b] of gaps) {
    p.box(m, a, b, 9.42, 9.54, 0, 0.07);
    const n = Math.max(1, Math.round((b - a) / 0.95));
    for (let i = 0; i < n; i++) {
      const [u, v] = [a + ((b - a) * i) / n, a + ((b - a) * (i + 1)) / n];
      if (i) p.flat(ROSE, u - 0.09, u + 0.09, 7.25, 9.42, 0.012);
      p.detail(0.05, () => { for (const x of [u + 0.26, v - 0.26]) for (const y of [7.6, 9.1]) p.ball('iron#3a3835', [x, y, 0.02], 0.04, 6); });
    }
  }
}

/** nude man of red marble to the hips, growing out of a rough block; s: the side to which he turns his head */
function man9(p: Part, x: number, y: number, z: number, s: 1 | -1): void {
  const q = new Part(), m = ROSE;
  // unit: 1 = hips to the crown
  q.curve(() => {
    q.ball(m, [0, 0.12, 0], [0.17, 0.16, 0.12], 12);
    q.ball(m, [0, 0.32, 0.01], [0.155, 0.17, 0.11], 12);
    q.ball(m, [0, 0.5, 0.0], [0.21, 0.17, 0.125], 14);
    for (const e of [-1, 1]) {
      q.ball(m, [e * 0.085, 0.545, 0.085], [0.09, 0.065, 0.05], 10);
      q.ball(m, [e * 0.225, 0.6, 0], [0.075, 0.075, 0.07], 10);
      q.limb(m, [e * 0.24, 0.6, 0], [e * 0.29, 0.34, 0.02], 0.062, 0.05, 9);
      q.limb(m, [e * 0.29, 0.34, 0.02], [e * 0.25, 0.08, 0.1], 0.05, 0.036, 9);
      q.ball(m, [e * 0.245, 0.04, 0.115], [0.036, 0.055, 0.036], 8);
      for (let k = 0; k < 3; k++) q.ball(m, [e * 0.042, 0.41 - k * 0.075, 0.1 - k * 0.004], [0.038, 0.032, 0.022], 7);
      q.limb(m, [e * 0.02, 0.63, 0.06], [e * 0.2, 0.655, 0.03], 0.018, 0.02, 6);
    }
    q.limb(m, [0, 0.62, 0], [s * 0.01, 0.76, 0.02], 0.065, 0.055, 10);
    q.ball(m, [s * 0.02, 0.86, 0.03], [0.072, 0.1, 0.085], 12);
    q.ball(m, [s * 0.02, 0.905, 0.015], [0.08, 0.072, 0.09], 12);
    q.limb(m, [s * 0.035, 0.88, 0.105], [s * 0.04, 0.845, 0.125], 0.012, 0.02, 5);
  });
  for (const e of [-1, 1]) q.box(m, s * 0.045 + e * 0.03 - 0.02, s * 0.045 + e * 0.03 + 0.02, 0.885, 0.897, 0.08, 0.108);
  // unhewn stone
  for (let i = 0; i < 16; i++) { const u = (k: number) => { const v = Math.sin((i + 1) * 9.17 + k * 41.3) * 7919.7; return v - Math.floor(v); }; q.ball(m, [(u(1) - 0.5) * 0.36, -0.2 + u(2) * 0.24, 0.02 + u(3) * 0.03], [0.1 + u(4) * 0.05, 0.08 + u(5) * 0.05, 0.08], 5); }
  p.add(q, x, y, z, 0, 1.55);
}

/** portal zone: piers of red marble, wide windows of small rooms between, dark beam with gilded blocks, two men at the ends */
export function portal9(p: Part, _: Place): void {
  const W = 14.7, y0 = 3.6, y1 = 5.9, open: Pt2[] = [[0.95, 4.05], [4.9, 9.75], [10.6, 13.75]];
  for (const [a, b] of open) {
    p.flat(WOOD, a, b, y0, y1, 0.02);
    const n = Math.round((b - a) / 1.15), w = (b - a) / n;
    for (let i = 0; i < n; i++) for (const [lo, hi] of [[y0 + 0.08, 4.62], [4.72, y1 - 0.06]]) p.pane({ x: a + (i + 0.5) * w, w: w - 0.1, lo, hi }, 0.03, WOOD, 1, 0, 0.05, GLASS9);
    p.box(WOOD, a, b, 4.6, 4.74, 0, 0.12);
    for (let i = 0; i <= n; i++) p.box(WOOD, a + i * w - 0.05, a + i * w + 0.05, y0, y1, 0, 0.09);
  }
  const piers: Pt2[] = [[0, 0.95], [4.05, 4.9], [9.75, 10.6], [13.75, W]];
  for (const [a, b] of piers) { p.box(ROSE, a, b, 0.05, y1 - 0.12, 0, 0.3); p.box(ROSE, a - 0.03, b + 0.03, y1 - 0.12, y1, 0, 0.35); }
  man9(p, 0.48, 4.2, 0.36, 1); man9(p, W - 0.48, 4.2, 0.36, -1);
  p.box('iron#3b322d', 0, W, y1, y1 + 0.42, 0, 0.22);
  for (const [a, b] of piers) for (let i = 0; i < 6; i++) { const x = a + 0.1 + ((b - a - 0.2) * (i + 0.5)) / 6; stamp(p, 'gold9', x, y1 + 0.13, 0.22, (q) => { q.box(GILT, -0.05, 0.05, 0, 0.1, 0, 0.09); q.box(GILT, -0.05, 0.05, 0.13, 0.23, 0, 0.12); }); }
  p.detail(0.08, () => { for (const [a, b] of open) for (const t of [0.25, 0.5, 0.75]) p.box(GILT, a + (b - a) * t - 0.05, a + (b - a) * t + 0.05, y1 + 0.16, y1 + 0.26, 0.22, 0.25); });
}

/** far eave: sloping soffit in painted coffers between dark ribs, gilded balls, knobs along the edge, wrought scrolls at both ends */
export function eave9(p: Part, { y, m }: Place): void {
  const W = 14.7, d = 1.95, [a, b] = [0.12, W - 0.12], lift = 0.75, n = 12, step = (b - a - 1.3) / n, cream = '#cfc7b2', ochre = '#b3a07a';
  const at = (x: number, t: number, e = 0): V3 => [x, y + lift * t - e, 0.03 + (d - 0.03) * t];
  // soffit, its ends slanting in toward the wall
  const [f, g] = [a + 0.65, b - 0.65];
  p.quad(cream, at(a, 0), at(b, 0), at(g, 1), at(f, 1), 0.92);
  for (let i = 0; i <= n; i++) { const x = f + i * step; const [u, v] = [at(x, 0.02, 0.0), at(x, 1, 0.0)]; for (const o of [-1, 1]) p.quad(WOOD, ...(o < 0 ? [[x - 0.045, u[1] - 0.12, u[2]], [x - 0.045, v[1] - 0.12, v[2]], [x - 0.045, v[1], v[2]], [x - 0.045, u[1], u[2]]] : [[x + 0.045, v[1] - 0.12, v[2]], [x + 0.045, u[1] - 0.12, u[2]], [x + 0.045, u[1], u[2]], [x + 0.045, v[1], v[2]]]) as [V3, V3, V3, V3]); p.quad(WOOD, [x - 0.045, u[1] - 0.12, u[2]], [x + 0.045, u[1] - 0.12, u[2]], [x + 0.045, v[1] - 0.12, v[2]], [x - 0.045, v[1] - 0.12, v[2]]); }
  p.detail(0.06, () => {
    for (let i = 0; i < n; i++) {
      const x = f + (i + 0.5) * step, r = (x0: number, x1: number, t0: number, t1: number) => p.quad(ochre, at(x0, t0, 0.012), at(x1, t0, 0.012), at(x1, t1, 0.012), at(x0, t1, 0.012));
      for (const [w, t0, t1, e] of [[0.36, 0.12, 0.88, 0.02], [0.2, 0.34, 0.66, 0.02]]) { r(x - w, x + w, t0, t0 + e); r(x - w, x + w, t1 - e, t1); r(x - w, x - w + 0.03, t0, t1); r(x + w - 0.03, x + w, t0, t1); }
      if (i % 2) { const c = at(x, 0.5, 0.13); p.ball(GILT, c, 0.11, 9); }
    }
  });
  // edge, roof of sheet metal, ornament of rings under the soffit
  const edge: Pt2[] = [[a, 0], [f, d], [g, d], [b, 0]];
  p.run(edge, [[-0.04, y + lift - 0.14], [0.04, y + lift - 0.12], [0.04, y + lift - 0.02], [0.12, y + lift + 0.05], [0.12, y + lift + 0.12], [-0.1, y + lift + 0.14]], WOOD);
  p.quad(SHEET, [f, y + lift + 0.13, d], [g, y + lift + 0.13, d], [b, y + lift + 0.5, -0.1], [a, y + lift + 0.5, -0.1]);
  for (const [u, v] of [[edge[0], edge[1]], [edge[2], edge[3]]]) { const [l, r] = [u, v]; p.quad(WOOD, [l[0], y + (l[1] ? lift : 0), l[1]], [r[0], y + (r[1] ? lift : 0), r[1]], [r[0], y + lift + (r[1] ? 0.13 : 0.5), r[1]], [l[0], y + lift + (l[1] ? 0.13 : 0.5), l[1]]); }
  for (let i = 0; i <= n; i += 2) stamp(p, 'knob9', f + i * step, y + lift + 0.1, d + 0.06, (q) => { q.ball('#7a3f33', [0, 0.1, 0], [0.09, 0.12, 0.09], 8); q.box(WOOD, -0.05, 0.05, -0.12, 0.02, -0.04, 0.06); });
  p.box(WOOD, a, b, y - 0.1, y, 0, 0.1); p.box(m, a, b, y - 0.42, y - 0.36, 0, 0.05);
  p.detail(0.08, () => { for (let i = 0; i < 46; i++) p.arc('iron#5a4a42', a + ((i + 0.5) * (b - a)) / 46, y - 0.23, 0.085, 0.125, 0, 0.04, 0, Math.PI * 2, 10); });
  for (const s of [0, 1]) p.detail(0.1, () => { const x = s ? b - 0.02 : a + 0.02, q = new Part(); for (const [v, z, r, o] of [[0.0, 0.42, 0.3, 1], [-0.62, 0.3, 0.24, -1], [-1.12, 0.2, 0.16, 1]] as Array<[number, number, number, 1 | -1]>) volute(q, '#6d3a30', z, y + v - 0.3, 0, r, o, 0.06); q.limb('#6d3a30', [0.7, y + 0.05, 0], [0.08, y - 1.65, 0], 0.035, 0.03, 5); p.add(q, x, 0, 0, -Math.PI / 2); });
}

// ---------------------------------------------------------------- no. 11

/** small gabled dormers with white cheeks in the tiled roof, one over each axis */
export const dormer11 = (p: Part, { x0, y, m }: Place): void => stamp(p, `dormer11${m}`, x0, y, -1.0, (q) => { q.box(m, -0.55, 0.55, -0.3, 1.45, -1.7, 0); q.pane({ x: 0, w: 0.72, lo: 0.25, hi: 1.35 }, 0.02, 'sash#d6d3ca', 2, 2, 0.05); q.tri(m, [-0.55, 1.45, 0], [0.55, 1.45, 0], [0, 1.98, 0]); for (const s of [-1, 1]) { const o: V3[] = [[s * 0.72, 1.34, 0.12], [s * 0.72, 1.34, -1.8], [0, 2.04, -2.2], [0, 2.04, 0.12]]; if (s > 0) q.quad('#8a6552', o[0], o[1], o[2], o[3]); else q.quad('#8a6552', o[1], o[0], o[3], o[2]); q.limb(m, [s * 0.7, 1.33, 0.1], [0, 2.0, 0.1], 0.05, 0.05, 4); } });

/** pedestal of a giant pilaster at no. 14. y: foot */
export function demelFoot(p: Part, { x0, y, m }: Place): void {
  stamp(p, `demelfoot${m}`, x0, y, 0, (q) => {
    const z = 0.46, ring = (d: number): Pt2[] => [[-0.56 - d, 0], [-0.56 - d, z + d], [0.56 + d, z + d], [0.56 + d, 0]];
    q.box(m, -0.56, 0.56, 0, 0.8, 0, z);
    q.run(ring(0), [[0.05, 0], [0.05, 0.1], [0, 0.14], [0, 0.66], [0.04, 0.7], [0.09, 0.78], [0.09, 0.84], [-0.2, 0.86]], m);
    q.run([[-0.45, 0], [-0.45, 0.32], [0.45, 0.32], [0.45, 0]], [[0.08, 0.84], [0.08, 0.93], [0.03, 0.96], [0.05, 1.02], [0, 1.08]], m);
  });
}

/** ledge on two brackets under a window of the second floor of no. 16. y: its upper edge */
export function ledge16(p: Part, { x0, y, m }: Place): void {
  stamp(p, `ledge16${m}`, x0, y, 0, (q) => {
    q.run([[-0.92, 0], [0.92, 0]], [[0, -0.22], [0.36, -0.2], [0.44, -0.1], [0.5, -0.06], [0.5, 0], [0, 0.03]], m);
    for (const s of [-1, 1]) bracket(q, m, s * 0.66, -0.75, -0.21, 0, 0.36, 0.22);
    q.detail(0.1, () => festoon(q, m, -0.5, 0.5, -0.32, 0.06, 0.16, 0.07));
  });
}

// ---------------------------------------------------------------- the corner of nos. 8 and 10

/** Three-quarter column that rounds off the corner from the pavement to the main cornice; it stands at the left end of the front in the side street. */
export function corner8(p: Part, { x0, m }: Place): void {
  const c = 0.3, r = 0.54, q = new Part(), from = -2.75, to = 1.2;
  const turn = (mat: Mat, prof: Pt2[]) => q.lathe(mat, prof, 0, 0, 22, from, to);
  // tube of milky glass between two rings of steel, then the black drum with the name
  turn('#b9b1a4', [[r + 0.1, -1], [r + 0.1, 0.42], [r + 0.02, 0.5], [r, 0.5]]);
  turn('lamp#b9dcd6', [[r, 0.5], [r, 2.44]]); turn('lamp#b9dcd6', [[r, 2.54], [r, 4.62]]);
  for (const y of [0.5, 2.44, 4.56]) turn('metal#b9bcbb', [[r, y], [r + 0.035, y], [r + 0.035, y + 0.1], [r, y + 0.1]]);
  turn('sash#17181a', [[r, 4.66], [r + 0.02, 4.68], [r + 0.02, 5.72], [r, 5.74]]);
  const word = (s: string, y: number, h: number) => {
    const t = new Part(); for (const by of [-0.04, 0.04]) t.text('#eceae4', s, by * h, y, h, 0, 0);
    for (let k = 0; k < t.pos.length; k += 3) { const a = -Math.PI / 4 + t.pos[k] / (r + 0.03), R = r + 0.03; t.pos[k] = Math.sin(a) * R; t.pos[k + 2] = Math.cos(a) * R; }
    q.add(t, 0, 0, 0);
  };
  word('DOLCE', 5.34, 0.2); word('&', 5.14, 0.12); word('GABBANA', 4.86, 0.2);
  // slab of the balconies runs round it, with a parapet of stone
  turn(m, [[r, 5.74], [r + 0.06, 5.78], [r + 0.08, 6.4], [r + 0.16, 6.5], [r + 0.2, 6.72], [r + 0.36, 6.8], [r + 0.4, 6.98], [r + 0.4, 7.06], [r + 0.1, 7.08]]);
  turn(m, [[r + 0.26, 7.06], [r + 0.26, 7.2], [r + 0.2, 7.24], [r + 0.2, 7.76], [r + 0.27, 7.82], [r + 0.3, 7.96], [r, 8.0]]);
  // courses with open joints, two shafts one above the other
  const shaft = (R: number, a: number, b: number) => { const n = Math.round((b - a) / 0.4), h = (b - a) / n, prof: Pt2[] = []; for (let i = 0; i < n; i++) prof.push([R, a + i * h], [R, a + (i + 1) * h - 0.035], [R - 0.03, a + (i + 1) * h - 0.035], [R - 0.03, a + (i + 1) * h]); turn(m, prof); };
  shaft(r, 8.0, 9.9);
  turn(m, [[r, 9.9], [r + 0.08, 9.94], [r + 0.1, 10.1], [r + 0.26, 10.24], [r + 0.34, 10.3], [r + 0.34, 10.42], [r + 0.1, 10.5], [r + 0.1, 10.75], [r + 0.02, 10.84], [r, 10.9]]);
  shaft(r - 0.02, 10.9, 17.5);
  turn(m, [[r, 17.5], [r + 0.05, 17.52], [r + 0.05, 17.62], [r, 17.66], [r, 18.1], [r + 0.08, 18.14], [r + 0.1, 18.3], [r, 18.34], [r + 0.12, 18.5], [r + 0.2, 18.72], [r + 0.34, 18.86], [r + 0.4, 19.1], [r + 0.4, 19.26], [r, 19.36]]);
  shaft(r - 0.08, 19.36, 22.4);
  p.add(q, x0 + c, 0, -c);
}

/** plate with scrolls and a helm on the pedestal beside the corner of no. 8. y: foot of the pedestal */
export function trophy8(p: Part, { x0, y, m }: Place): void {
  stamp(p, `trophy8${m}`, x0, y, 0, (q) => {
    q.box(m, -0.36, 0.36, 0, 1.0, 0, 0.24); q.run([[-0.36, 0], [-0.36, 0.24], [0.36, 0.24], [0.36, 0]], [[0.05, 0], [0.05, 0.1], [0, 0.14], [0, 0.82], [0.08, 0.92], [0.12, 1.0], [0.12, 1.06], [-0.2, 1.08]], m);
    q.detail(0.1, () => { q.ball(m, [0, 1.42, 0.2], [0.16, 0.2, 0.14], 8); for (const s of [-1, 1]) { volute(q, m, s * 0.22, 1.24, 0.2, 0.12, s as 1 | -1, 0.07); leaf(q, m, [s * 0.1, 1.5], [s * 0.3, 1.68], 0.2, 0.16, 0.1, s * 0.05, true); } leaf(q, m, [0, 1.56], [0, 1.86], 0.22, 0.16, 0.12, 0, true); });
  });
}

/** fluted pillar of pale stone between the glass fronts of nos. 8 and 10. y: its top */
export function pillar8(p: Part, { x0, y, m }: Place): void {
  stamp(p, `pillar8${m}${y}`, x0, 0, 0, (q) => {
    const w = 0.3, z = 0.3;
    q.box(m, -w, w, -1, y, 0, z, true);
    q.detail(0.05, () => { for (let i = -3; i <= 3; i++) q.box(m, i * 0.08 - 0.024, i * 0.08 + 0.024, 0.62, y - 0.5, z, z + 0.03); });
    q.run([[-w, 0], [-w, z], [w, z], [w, 0]], [[0.06, -1], [0.06, 0.4], [0, 0.5]], m);
    q.run([[-w, 0], [-w, z], [w, z], [w, 0]], [[0, y - 0.42], [0.05, y - 0.38], [0.05, y - 0.26], [0.1, y - 0.12], [0.14, y - 0.08], [0.14, y], [-0.2, y + 0.01]], m);
  });
}

// ---------------------------------------------------------------- shop windows with things in them, for ground floors drawn here

const GOLD2 = 'metal#c9a24a';
type Goods = 'dresses' | 'suits' | 'bags' | 'cakes' | 'jewels' | 'books' | 'glasses' | 'none';

/** dress on a figure without a face, h tall, turned by `a` */
function dummy(p: Part, x: number, y: number, z: number, h: number, a: number, cloth: Mat, lower: Mat, suit = false): void {
  const q = new Part(), skin = '#cfc6bb';
  q.lathe('#2a2a2c', [[0.16, 0], [0.16, 0.02], [0, 0.03]], 0, 0, 12);
  const kind = suit ? 1 : Math.floor(Math.abs(Math.sin(x * 57.3 + z * 11.1)) * 3);
  if (kind === 1) { for (const s of [-1, 1]) { q.limb(lower, [s * 0.055, 0.06, s * 0.035], [s * 0.05, 0.54, 0], 0.045, 0.062, 8); q.ball('#241f1d', [s * 0.055, 0.03, s * 0.035 + 0.02], [0.03, 0.03, 0.055], 6); } q.lathe(lower, [[0.1, 0.5], [0.095, 0.6]], 0, 0, 12); }
  else {
    for (const s of [-1, 1]) q.limb(skin, [s * 0.05, 0.02, s * 0.03], [s * 0.055, 0.5, 0], 0.028, 0.05, 7);
    // a skirt, or a coat that reaches down to the shins
    if (kind) q.lathe(cloth, [[0.17, 0.2], [0.14, 0.4], [0.11, 0.53], [0.09, 0.6]], 0, 0, 12); else q.lathe(lower, [[0.15, 0.26], [0.13, 0.42], [0.105, 0.53], [0.085, 0.6]], 0, 0, 12);
  }
 q.lathe(cloth, [[0.09, 0.58], [0.085, 0.63], [0.105, 0.74], [0.1, 0.8], [0.05, 0.845], [0.03, 0.86]], 0, 0, 12);
  q.limb(skin, [0, 0.85, 0], [0, 0.9, 0], 0.027, 0.025, 6); q.ball(skin, [0, 0.95, 0.008], [0.044, 0.06, 0.052], 8);
  q.limb(cloth, [0.1, 0.8, 0], [0.15, 0.64, 0.02], 0.034, 0.026, 6); q.limb(skin, [0.15, 0.64, 0.02], [0.13, 0.49, 0.1], 0.022, 0.016, 6);
  q.limb(cloth, [-0.1, 0.8, 0], [-0.16, 0.65, -0.02], 0.034, 0.026, 6); q.limb(skin, [-0.16, 0.65, -0.02], [-0.1, 0.57, 0.1], 0.022, 0.016, 6);
  p.add(q, x, y, z, a, h);
}

/** walls and ceiling of a doorway that lies back from z0 to z1 */
function porch(p: Part, m: Mat, x0: number, x1: number, y1: number, z0: number, z1: number): void {
  p.quad(m, [x0, -1, z0], [x0, -1, z1], [x0, y1, z1], [x0, y1, z0], 0.85); p.quad(m, [x1, -1, z1], [x1, -1, z0], [x1, y1, z0], [x1, y1, z1], 0.85);
  p.quad(m, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], 0.7); p.quad('#8a8478', [x0, 0.01, z0], [x1, 0.01, z0], [x1, 0.01, z1], [x0, 0.01, z1]);
}

/** Room of a shop window, open to the street: floor at y0, ceiling at y1, `deep` metres back from the plane z. Its things differ from window to window. */
function show(p: Part, x0: number, x1: number, y0: number, y1: number, z: number, deep: number, goods: Goods, seed: number, back: Mat = '#cbbfa8', floor: Mat = '#8d7a62'): void {
  const w = x1 - x0, b = z - deep, rnd = (k: number): number => { const v = Math.sin(seed * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
  p.flat(back, x0, x1, y0, y1, b); p.quad(floor, [x0, y0, z], [x1, y0, z], [x1, y0, b], [x0, y0, b]); p.quad('#e4dfd4', [x0, y1, b], [x1, y1, b], [x1, y1, z], [x0, y1, z]);
  p.quad(back, [x0, y0, z], [x0, y0, b], [x0, y1, b], [x0, y1, z], 0.85); p.quad(back, [x1, y0, b], [x1, y0, z], [x1, y1, z], [x1, y1, b], 0.85);
  // spots under the ceiling and a bright field at the back
  const spots = Math.max(1, Math.round(w / 0.7));
  for (let i = 0; i < spots; i++) { const x = x0 + ((i + 0.5) * w) / spots; p.box('lamp#fff3d8', x - 0.06, x + 0.06, y1 - 0.05, y1 - 0.01, z - Math.min(0.32, deep * 0.9), z - Math.min(0.2, deep * 0.5), true); }
  p.box('lamp#f3e6c8', x0 + 0.05, x1 - 0.05, y1 - 0.16, y1 - 0.1, b, b + 0.05);
  const tones: Mat[] = ['#9c2f3a', '#28364e', '#d9cdb6', '#3f5a4a', '#22211f', '#b98a4a', '#7c8fa6', '#ece8df', '#c56f58', '#6d5a78'], tone = (k: number): Mat => tones[Math.floor(rnd(k) * tones.length)];
  if (goods === 'dresses' || goods === 'suits') {
    const suit = goods === 'suits', sober: Mat[] = ['#2b3342', '#3a3733', '#5b5148', '#6f6a5e', '#23282b', '#7b6a55'], pick = (k: number): Mat => (suit ? sober[Math.floor(rnd(k) * sober.length)] : tone(k));
    const n = Math.max(1, Math.round(w / 1.05));
    for (let i = 0; i < n; i++) {
      const x = x0 + ((i + 0.5 + (rnd(i) - 0.5) * 0.3) * w) / n, h = Math.min(1.78, (y1 - y0) * 0.9), a = (rnd(i + 20) - 0.5) * 1.1, wear = [pick(i + 30), pick(i + 40)] as const;
      if (deep > 0.5) { dummy(p, x, y0, z - deep * (0.35 + rnd(i + 9) * 0.25), h, a, ...wear, suit); continue; }
      // a shallow window: the figure is as thin as its room, so that nothing comes through the pane
      const g = new Part(); dummy(g, 0, 0, 0, h, a * 0.4, ...wear, suit);
      let far = 0; for (let k = 2; k < g.pos.length; k += 3) far = Math.max(far, Math.abs(g.pos[k]));
      const thin = Math.min(1, (deep * 0.48) / far); for (let k = 2; k < g.pos.length; k += 3) g.pos[k] *= thin;
      p.add(g, x, y0, z - deep * 0.5);
    }
    if (w > 1.6) p.box(tone(50), x0 + w * 0.42, x0 + w * 0.58, y0, y0 + 0.34, b + Math.min(0.1, deep * 0.1), b + Math.min(0.4, deep * 0.9), true);
  }
  if (goods === 'bags' || goods === 'glasses') {
    const rows = Math.max(2, Math.floor((y1 - y0 - 0.3) / 0.5));
    for (let r = 0; r < rows; r++) {
      const y = y0 + 0.12 + r * 0.5; p.box('#e9e5dc', x0 + 0.06, x1 - 0.06, y - 0.03, y, b, b + 0.34, true);
      const n = Math.floor((w - 0.1) / (goods === 'bags' ? 0.42 : 0.3));
      for (let i = 0; i < n; i++) {
        const x = x0 + ((i + 0.5) * w) / n, k = r * 17 + i;
        if (goods === 'bags') { const a = 0.1 + rnd(k) * 0.05, h = 0.14 + rnd(k + 3) * 0.08, c = tone(k + 5); p.box(c, x - a, x + a, y, y + h, b + 0.08, b + 0.22, true); p.arc(c, x, y + h, a * 0.42, a * 0.5, b + 0.14, b + 0.16, 0, Math.PI, 8); }
        else { for (const s of [-1, 1]) p.arc(rnd(k) < 0.5 ? '#231f1d' : '#7b4a2c', x + s * 0.045, y + 0.09, 0.028, 0.038, b + 0.2, b + 0.21, 0, Math.PI * 2, 10); p.box('#f2efe8', x - 0.1, x + 0.1, y, y + 0.05, b + 0.1, b + 0.24); }
      }
    }
  }
  if (goods === 'jewels') {
    // steps of velvet with small busts and trays
    for (let r = 0; r < 3; r++) p.box('#2c2430', x0 + 0.05, x1 - 0.05, y0, y0 + 0.16 + r * 0.2, b, z - 0.16 - r * 0.2, true);
    const n = Math.max(2, Math.floor(w / 0.42));
    for (let r = 0; r < 3; r++) for (let i = 0; i < n; i++) {
      const x = x0 + ((i + 0.5) * w) / n, y = y0 + 0.16 + r * 0.2, zz = z - 0.26 - r * 0.2;
      if ((i + r) % 2) { p.lathe('#e6dfd2', [[0.07, y], [0.08, y + 0.08], [0.03, y + 0.18], [0, y + 0.21]], x, zz, 8); p.arc(GOLD2, x, y + 0.13, 0.034, 0.044, zz + 0.05, zz + 0.06, Math.PI, Math.PI * 2, 8); }
      else { p.box('#efe9dd', x - 0.08, x + 0.08, y, y + 0.025, zz - 0.06, zz + 0.06); p.ball(GOLD2, [x, y + 0.04, zz], 0.022, 6); }
    }
  }
  if (goods === 'books') {
    for (let r = 0; r < 4; r++) p.box('#6b4a33', x0 + 0.04, x1 - 0.04, y0, y0 + 0.12 + r * 0.24, b, z - 0.12 - r * 0.15, true);
    for (let r = 0; r < 4; r++) { let x = x0 + 0.08; for (let i = 0; x < x1 - 0.22; i++) { const k = r * 31 + i, a = 0.12 + rnd(k) * 0.07, h = 0.17 + rnd(k + 7) * 0.07, y = y0 + 0.12 + r * 0.24, zz = z - 0.2 - r * 0.15; p.quad(tone(k + 11), [x, y, zz], [x + a, y, zz], [x + a, y + h, zz - 0.06], [x, y + h, zz - 0.06]); p.quad('#f1ede2', [x + a * 0.2, y + h * 0.62, zz - 0.03], [x + a * 0.8, y + h * 0.62, zz - 0.03], [x + a * 0.8, y + h * 0.75, zz - 0.036], [x + a * 0.2, y + h * 0.75, zz - 0.036]); x += a + 0.03; } }
    for (let r = 0; r < 3; r++) { const y = y0 + 1.25 + r * 0.42; if (y > y1 - 0.35) break; p.box('#6b4a33', x0 + 0.04, x1 - 0.04, y - 0.03, y, b, b + 0.24, true); let x = x0 + 0.08; for (let i = 0; x < x1 - 0.12; i++) { const k = r * 41 + i + 200, a = 0.03 + rnd(k) * 0.035, h = 0.2 + rnd(k + 5) * 0.1; p.box(tone(k), x, x + a, y, y + h, b + 0.04, b + 0.2); x += a + 0.004; } }
  }
  if (goods === 'cakes') {
    // a tall cake with garlands in the middle, stands and glasses with sweets beside it
    const c = (x0 + x1) / 2, zz = z - deep * 0.5; let y = y0 + 0.2;
    p.lathe('#e8e3d8', [[0.34, y0], [0.34, y0 + 0.04], [0.05, y0 + 0.07], [0.05, y0 + 0.15], [0.32, y0 + 0.18], [0.32, y0 + 0.2]], c, zz, 14);
    for (const [r, h, col] of [[0.27, 0.2, '#f1ead9'], [0.21, 0.18, '#d98fa0'], [0.155, 0.17, '#f1ead9'], [0.1, 0.16, '#9fbf6a']] as Array<[number, number, Mat]>) {
      p.lathe(col, [[r, y], [r, y + h], [0, y + h + 0.004]], c, zz, 14);
      p.detail(0.05, () => { for (let i = 0; i < 9; i++) { const a = -1.5 + (i * 3) / 8; p.ball('#fffaf0', [c + Math.sin(a) * r, y + h, zz + Math.cos(a) * r], 0.026, 5); } });
      y += h;
    }
    p.ball('#d3515f', [c, y + 0.06, zz], [0.08, 0.07, 0.08], 8);
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) {
      const x = c + s * (0.5 + i * 0.42), h = 0.3 + ((i + (s > 0 ? 1 : 0)) % 2) * 0.22; if (Math.abs(x - c) + 0.16 > w / 2) continue;
      p.lathe('#e8e3d8', [[0.09, y0], [0.03, y0 + 0.04], [0.03, y0 + h], [0.17, y0 + h + 0.03], [0.17, y0 + h + 0.045], [0, y0 + h + 0.05]], x, zz, 12);
      p.detail(0.06, () => { for (let k = 0; k < 12; k++) { const a = (k * Math.PI * 2) / 7, r = k < 7 ? 0.11 : 0.055; p.ball((['#e7b7c0', '#a9c07a', '#d9a55a', '#6d4630'] as Mat[])[k % 4], [x + Math.sin(a) * (k === 11 ? 0 : r), y0 + h + (k < 7 ? 0.075 : 0.13), zz + Math.cos(a) * (k === 11 ? 0 : r)], 0.036, 5); } });
    }
  }
}

/** clipped ball of box, rough with twigs */
function bush(p: Part, x: number, y: number, z: number, r: number): void {
  p.ball('#3b5230', [x, y, z], r * 0.93, 12);
  const n = 110; p.detail(0.1, () => { for (let i = 0; i < n; i++) {
    const v = 1 - (2 * (i + 0.5)) / n, a = i * 2.39996, s = Math.sqrt(1 - v * v), d: V3 = [s * Math.sin(a), v, s * Math.cos(a)], k = r * (0.96 + 0.09 * Math.sin(i * 7.7)), w = r * 0.17, c: V3 = [x + d[0] * k, y + d[1] * k, z + d[2] * k];
    const t: V3 = [d[2], 0, -d[0]], up = 0.6 + 0.4 * Math.sin(i * 3.1), m = ['#4d6a3c', '#5a7845', '#435e35'][i % 3];
    p.tri(m, [c[0] - t[0] * w, c[1] - w * up, c[2] - t[2] * w], [c[0] + t[0] * w, c[1] - w * 0.4, c[2] + t[2] * w], [c[0] + d[0] * w * 0.5, c[1] + w, c[2] + d[2] * w * 0.5]);
  } });
}

/** letters as thick as sign painters make them, around x, their foot at y */
function sign(p: Part, m: Mat, s: string, x: number, y: number, h: number, z: number, serif = false, thick = 0.018): void { for (const by of serif ? [0] : [-0.035, 0.035]) p.text(m, s, x + by * h, y, h, z, thick, 6.6, serif); }

// ---------------------------------------------------------------- ground floor of no. 14, the confectioner

/** White stone in deep courses with four openings and the gate, gilded name under the belt, awning rolled up over it. 18.27 m wide, 4.4 m high. */
export function ground14(p: Part, { x0 }: Place): void {
  const q = new Part(), L = 18.27, wall = '#d9d8d3', stone = '#b9b5ab', wood = 'sash#241d19', T = 3.3;
  // middle, half the width, foot, what is inside
  const holes: Array<[number, number, number, Goods]> = [[1.35, 0.72, 0.62, 'cakes'], [3.5, 0.72, -1, 'none'], [8.95, 1.3, 0.62, 'cakes'], [14.15, 0.92, 0.62, 'cakes'], [16.95, 0.95, -1, 'none']];
  const wins = holes.map(([x, h, lo]) => ({ x, w: h * 2, lo, hi: T }));
  q.wall(wall, 0, L, -1, 4.42, wins, 0, 0.3);
  blocks(q, wall, 0.01, L - 0.01, 0.5, 3.42, 0.42, 0, 0.1, { wins: wins.map((o) => ({ ...o, w: o.w + 0.05, lo: Math.max(o.lo, -1) })), len: 9 });
  let s = 0; for (const [a, b] of [...wins.map((o) => [o.x - o.w / 2, o.x + o.w / 2]), [L, L]]) { if (a - s > 0.05) q.box(stone, s, a, -1, 0.5, 0, 0.14, true); s = b; }
  holes.forEach(([x, h, lo, goods], i) => {
    if (goods !== 'none') {
      show(q, x - h, x + h, lo + 0.02, T, -0.3, 0.9, goods, i + 3, '#b9a994', '#e2ddd2');
      panel(q, wood, x - h, x + h, lo, T, -0.3, 0.08, 0.08); q.box(stone, x - h - 0.06, x + h + 0.06, lo - 0.1, lo + 0.02, -0.02, 0.18, true); q.box(stone, x - h, x + h, -1, lo - 0.1, 0, 0.1);
      // gilded lattice in the head of the window
      q.detail(0.05, () => { for (let k = 0; k < 6; k++) q.arc(GOLD2, x - h + ((k + 0.5) * h) / 3, T - 0.06, h / 6 - 0.02, h / 6, -0.27, -0.25, Math.PI, Math.PI * 2, 8); });
      q.box('#141211', x - h, x + h, T - 0.34, T, -0.28, -0.04);
    } else {
      const gate = i > 2;
      q.flat('#17130f', x - h, x + h, -1, T, gate ? -0.95 : -0.5); for (const e of [-1, 1]) { const u = x + e * h; if (e < 0) q.quad(gate ? '#8f8a80' : wood, [u, -1, -0.3], [u, -1, -0.95], [u, T, -0.95], [u, T, -0.3], 0.8); else q.quad(gate ? '#8f8a80' : wood, [u, -1, -0.95], [u, -1, -0.3], [u, T, -0.3], [u, T, -0.95], 0.8); }
      for (const e of [-1, 1]) { const a = x + e * h * 0.5, d = gate ? -0.94 : -0.49; panel(q, wood, a - h * 0.48, a + h * 0.48, 0.02, 2.5, d, 0.1, 0.05); if (!gate) q.pane({ x: a, w: h * 0.76, lo: 0.8, hi: 2.4 }, d + 0.01, wood, 1, 1, 0.05, '#33424a'); else panel(q, wood, a - h * 0.3, a + h * 0.3, 0.3, 1.1, d, 0.04, 0.03); q.ball(GOLD2, [x + e * 0.09, 1.05, d + 0.08], 0.035, 6); }
      q.box(wood, x - h, x + h, 2.5, 2.62, gate ? -0.95 : -0.5, gate ? -0.85 : -0.4);
    }
  });
  // name in gilded letters on the smooth band, medals at its ends
  q.run([[0, 0], [L, 0]], [[0, 3.42], [0.08, 3.44], [0.08, 3.5], [0, 3.52]], wall);
  sign(q, GOLD2, 'CH. DEMELS SÖHNE  K.K. HOF·ZUCKERBÄCKER', 8.1, 3.88, 0.33, 0.01, true);
  for (const x of [0.45, 0.85, 1.25, 15.95, 16.4, 16.85]) { q.arc(GOLD2, x, 3.95, 0, 0.17, 0, 0.03, 0, Math.PI * 2, 14); q.arc('metal#a27a2c', x, 3.95, 0.09, 0.12, 0.03, 0.045, 0, Math.PI * 2, 12); }
  q.box('#26315c', 17.55, 17.85, 3.86, 4.06, 0, 0.025); q.box('#e9e7e0', 16.75, 17.05, 3.52, 3.7, 0, 0.02);
  // the awning is rolled up; its black fringe hangs in bunches from the arms
  q.limb('#1a1817', [0.6, 3.5, 0.34], [15.4, 3.5, 0.34], 0.075, 0.075, 8); q.box('#d5d2c8', 0.55, 15.45, 3.56, 3.6, 0, 0.4, true);
  for (const x of [1.0, 4.9, 11.1, 15.0]) { q.box('#1a1817', x - 0.03, x + 0.03, 3.3, 3.66, 0, 0.36, true); for (let k = 0; k < 5; k++) q.limb('#1a1817', [x - 0.12 + k * 0.06, 3.58, 0.38], [x - 0.13 + k * 0.066, 3.0 + (k % 2) * 0.1, 0.36], 0.036, 0.024, 5); }
  // bushes in tubs on either side of the way in
  for (const x of [4.75, 6.6, 11.4, 12.7]) { q.box('#22211f', x - 0.24, x + 0.24, 0, 0.52, 0.42, 0.9, true); bush(q, x, 0.86, 0.66, 0.36); }
  p.add(q, x0, 0, 0);
}

// ---------------------------------------------------------------- ground floor of no. 16

/** double eagle in gilded relief, h tall, over x */
function eagle(p: Part, x: number, y: number, z: number, h: number): void {
  const q = new Part();
  q.ball(GOLD2, [0, 0.42, 0.03], [0.13, 0.24, 0.06], 8); for (const s of [-1, 1]) {
    q.limb(GOLD2, [s * 0.04, 0.6, 0.04], [s * 0.12, 0.82, 0.05], 0.05, 0.035, 6); q.ball(GOLD2, [s * 0.15, 0.84, 0.05], [0.055, 0.045, 0.04], 6);
    for (let i = 0; i < 5; i++) leaf(q, GOLD2, [s * 0.08, 0.56 - i * 0.03], [s * (0.44 - i * 0.05), 0.86 - i * 0.17], 0.12, 0.02, 0.05, s * 0.03, true);
    q.limb(GOLD2, [s * 0.05, 0.26, 0.03], [s * 0.2, 0.08, 0.03], 0.035, 0.025, 5);
  }
  for (const a of [-0.1, 0, 0.1]) leaf(q, GOLD2, [0, 0.24], [a, 0.0], 0.1, 0.02, 0.04, 0, true);
  q.lathe(GOLD2, [[0.07, 0.9], [0.1, 0.99], [0.03, 1.04], [0, 1.08]], 0, 0.04, 8);
  p.add(q, x, y, z, 0, h);
}

/** Five shops and the arched gate between them, each in its own dress. 25.1 m wide, 4.3 m high. */
export function ground16(p: Part, { x0 }: Place): void {
  const q = new Part(), wall = '#d8d6cf', pale = '#c9bfb0', brown = 'sash#2d2724', bronze = 'metal#a9823e', black = 'marble#29282b', H = 4.32;
  const gx = 11.95, R = 1.12, spring = 2.3;
  const holes = [{ x: 2.85, w: 3.9, lo: -1, hi: 4.05 }, { x: 6.62, w: 2.3, lo: -1, hi: 4.12 }, { x: 9.05, w: 2.1, lo: -1, hi: 4.12 }, { x: gx, w: R * 2, lo: -1, hi: spring + R, arch: true }, { x: 16.4, w: 5.0, lo: -1, hi: 4.12 }, { x: 22.05, w: 5.7, lo: -1, hi: 4.28 }];
  q.wall(wall, 0, 25.1, -1, H, holes, 0, 0.32);
  const post = (m: Mat, x: number, w: number, y0: number, y1: number, z0: number, z1: number) => q.box(m, x - w / 2, x + w / 2, y0, y1, z0, z1, true);

  // 1: pale slabs of stone, a brown board, two wide doors of glass, linen awning
  q.box(pale, 0.02, 0.9, -1, H, 0, 0.1, true); q.box(pale, 4.8, 5.3, -1, H, 0, 0.1, true); q.box(pale, 0.9, 4.8, 4.05, H, 0, 0.1, true);
  panel(q, '#d8cfc0', 0.82, 4.88, -1, 4.13, 0.06, 0.1, 0.09);
  q.box(brown, 0.9, 4.8, 3.2, 4.05, -0.3, -0.02); sign(q, 'metal#c9b48a', 'LORO PIANA', 2.95, 3.52, 0.28, -0.02, true); q.ball('metal#c9b48a', [1.55, 3.66, 0], [0.13, 0.17, 0.03], 8);
  show(q, 0.9, 4.8, 0.06, 3.2, -0.3, 1.1, 'dresses', 5, '#c8b79c', '#a58c6c'); for (const x of [0.96, 2.2, 3.55, 4.74]) post('sash#4a4036', x, 0.1, -1, 3.2, -0.32, -0.2); q.box('sash#4a4036', 0.9, 4.8, 2.62, 2.72, -0.32, -0.2); q.box('#9b9286', 0.9, 4.8, -1, 0.08, -0.32, 0.02);
  for (const x of [2.72, 3.03]) q.limb('metal#b8b4a8', [x, 0.9, -0.15], [x, 1.9, -0.15], 0.018, 0.018, 6);

  // 2: jeweller, green field in a frame of brass, ribbed copper hood
  const jx = 6.62; q.box('sash#3a2c22', 5.47, 7.77, 2.5, 4.12, -0.12, -0.1); q.box('#48564c', jx - 0.92, jx + 0.92, 2.95, 3.98, -0.1, -0.02); panel(q, GOLD2, jx - 1.0, jx + 1.0, 2.88, 4.06, -0.1, 0.09, 0.16);
  sign(q, 'metal#d8cda6', 'UHR·JUWELEN', jx, 3.68, 0.2, -0.02, true); sign(q, 'metal#d8cda6', 'AM', jx, 3.38, 0.18, -0.02, true); sign(q, 'metal#d8cda6', 'KOHLMARKT', jx, 3.06, 0.2, -0.02, true);
  q.run(bow(jx, 2.4, 0.5, 14), [[-0.4, 2.52], [0, 2.52], [0.03, 2.56], [0, 2.62], [0.03, 2.67], [0, 2.73], [0.05, 2.78], [0.05, 2.84], [-0.5, 2.9]], 'metal#a8763c');
  show(q, 5.6, 7.1, 0.85, 2.5, -0.1, 0.7, 'jewels', 8, '#5a4a52'); q.box('sash#3a2c22', 5.47, 7.12, -1, 0.85, -0.12, 0.0); q.flat('#1b1614', 7.12, 7.7, -1, 2.5, -0.6); for (const x of [5.55, 7.12, 7.72]) post('sash#3a2c22', x, 0.1, -1, 2.52, -0.12, 0.02);

  // 3: optician, dark red wood, name in gold over a window with frames
  const ox = 9.05, red = 'sash#46201f'; q.box(red, 8.0, 10.1, 2.95, 4.12, -0.12, 0.02); panel(q, red, 8.06, 10.04, 3.0, 4.06, 0.02, 0.07, 0.04); sign(q, GOLD2, 'PILLWEIN', ox, 3.5, 0.32, 0.02); sign(q, GOLD2, 'OPTIK', ox, 3.14, 0.2, 0.02);
  show(q, 8.08, 9.25, 0.6, 2.95, -0.1, 0.6, 'glasses', 4, '#cfc4b0'); q.box(red, 8.0, 9.25, -1, 0.6, -0.12, 0.02); q.flat('#211a17', 9.3, 10.05, -1, 2.95, -0.55); q.pane({ x: 9.67, w: 0.68, lo: 0.3, hi: 2.4 }, -0.5, red, 1, 1, 0.08, '#33424a'); for (const x of [8.05, 9.29, 10.06]) post(red, x, 0.1, -1, 2.95, -0.12, 0.03); q.box('#27348c', 8.22, 8.86, 1.9, 2.72, 0.0, 0.03);

  // the gate: rusticated jambs and wedges, iron leaves
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const w = i % 2 ? 0.5 : 0.66, y = -0.1 + i * 0.4, [a, b] = [gx + s * R, gx + s * (R + w)].sort((u, v) => u - v); bevel(q, wall, [[a, y + 0.015], [b, y + 0.015], [b, y + 0.385], [a, y + 0.385]], 0, 0.13, 0.03); }
  voussoirs(q, wall, gx, spring, R, R + 0.56, 5, 0, 0.13); q.prism(wall, [[gx - 0.2, spring + R - 0.03], [gx + 0.2, spring + R - 0.03], [gx + 0.27, spring + R + 0.62], [gx - 0.27, spring + R + 0.62]], 0, 0.22);
  q.flat('#171310', gx - R, gx + R, -1, spring + R, -1.2); q.curve(() => { for (let i = 0; i < 14; i++) { const at = (k: number, z: number): V3 => [gx + Math.cos((Math.PI * k) / 14) * R, spring + Math.sin((Math.PI * k) / 14) * R, z]; q.quad('#a9a499', at(i + 1, -1.2), at(i, -1.2), at(i, 0), at(i + 1, 0), 0.6); } }); for (const s of [-1, 1]) { const u = gx + s * R; if (s < 0) q.quad('#a9a499', [u, -1, 0], [u, -1, -1.2], [u, spring, -1.2], [u, spring, 0], 0.75); else q.quad('#a9a499', [u, -1, -1.2], [u, -1, 0], [u, spring, 0], [u, spring, -1.2], 0.75); }
  q.detail(0.05, () => { for (let i = 0; i <= 14; i++) { const x = gx - R + (2 * R * i) / 14, h = spring + Math.sqrt(Math.max(0, R * R - (x - gx) ** 2)); q.box(IRON, x - 0.013, x + 0.013, 0, h, -0.5, -0.47); } for (let i = 0; i < 7; i++) for (const y of [1.0, 1.75]) q.arc(IRON, gx - R + (2 * R * (i + 0.5)) / 7, y, 0.1, 0.125, -0.5, -0.47, 0, Math.PI * 2, 10); });
  for (const y of [0.1, 0.8, 1.98, spring]) q.box(IRON, gx - R, gx + R, y - 0.025, y + 0.025, -0.51, -0.46); q.box(IRON, gx - 0.035, gx + 0.035, 0, spring, -0.52, -0.45);
  q.box('#26315c', gx + 1.32, gx + 1.6, 3.7, 3.9, 0, 0.025);

  // 4: jeweller in bronze, black board, two windows under cream awnings
  q.box(bronze, 13.9, 18.9, 3.12, 4.12, -0.12, 0.06); q.box('#151416', 14.2, 18.6, 3.32, 3.98, 0.06, 0.09); sign(q, '#ece8de', 'CHOPARD', 16.4, 3.5, 0.3, 0.09, true); panel(q, bronze, 14.12, 18.68, 3.24, 4.06, 0.06, 0.08, 0.06);
  for (const [a, b, g] of [[14.1, 16.0, 'jewels'], [17.0, 18.75, 'jewels']] as Array<[number, number, Goods]>) { show(q, a, b, 0.8, 3.1, -0.1, 0.8, g, a, '#7a6a54'); q.box(bronze, a - 0.1, b + 0.1, -1, 0.8, -0.12, 0.06); panel(q, bronze, a + 0.1, b - 0.1, 0.08, 0.68, 0.06, 0.05, 0.03); }
  for (const x of [14.0, 16.08, 16.92, 18.8]) post(bronze, x, 0.18, -1, 3.12, -0.12, 0.08); q.flat('#1d1815', 16.1, 16.9, -1, 3.1, -0.6); q.pane({ x: 16.5, w: 0.7, lo: 0.2, hi: 2.4 }, -0.55, bronze, 1, 1, 0.08, '#33424a');

  // 5: the bookseller's portal of black marble
  const [a, b] = [19.2, 24.9], c = (a + b) / 2; q.box(black, a, b, 3.02, 4.28, -0.12, 0.16, true); for (const [u, v] of [[a, a + 0.42], [b - 0.42, b], [20.75, 21.0], [23.1, 23.35]]) q.box(black, u, v, -1, 3.02, -0.3, 0.16, true);
  q.run([[a, 0.16], [b, 0.16]], [[0, 4.26], [0.05, 4.28], [0.12, 4.36], [0.16, 4.44], [0.16, 4.52], [-0.16, 4.56]], GOLD2); q.detail(0.08, () => { for (let i = 0; i < 27; i++) q.box('metal#a27a2c', a + 0.12 + i * 0.208, a + 0.2 + i * 0.208, 4.33, 4.4, 0.24, 0.31); });
  sign(q, GOLD2, 'MANZ', c, 3.32, 0.66, 0.16); for (const x of [a + 0.62, b - 0.62]) eagle(q, x, 3.2, 0.16, 0.92);
  // band of lit glass in small panes with the firm's lines on it
  for (const [u, v, lines] of [[a + 0.42, 20.75, ['LIBRAIRIE']], [21.0, 23.1, ['MANZSCHE', 'VERLAGS- U. UNIVERSITÄTS', 'BUCHHANDLUNG']], [23.35, b - 0.42, ['BOOKSELLER']]] as Array<[number, number, string[]]>) {
    q.box('glow#dda257', u, v, 2.3, 3.02, -0.14, -0.1); const n = Math.round((v - u) / 0.3); q.detail(0.03, () => { for (let i = 0; i <= n; i++) q.box('#2a1c14', u + ((v - u) * i) / n - 0.012, u + ((v - u) * i) / n + 0.012, 2.3, 3.02, -0.1, -0.085); for (let i = 0; i <= 4; i++) q.box('#2a1c14', u, v, 2.29 + i * 0.18, 2.31 + i * 0.18, -0.1, -0.085); });
    lines.forEach((t, i) => sign(q, '#24130c', t, (u + v) / 2, 2.79 - i * 0.18 - (lines.length < 2 ? 0.18 : 0), lines.length < 2 ? 0.12 : 0.1, -0.082));
  }
  show(q, a + 0.42, 20.75, 0.6, 2.28, -0.14, 0.75, 'books', 2, '#7b5a42'); show(q, 23.35, b - 0.42, 0.6, 2.28, -0.14, 0.75, 'books', 7, '#7b5a42'); for (const [u, v] of [[a + 0.42, 20.75], [23.35, b - 0.42]]) q.box(black, u, v, -1, 0.6, -0.3, 0.02);
  show(q, 21.0, 23.1, 0.02, 2.28, -0.75, 1.2, 'books', 12, '#8a6a4c', '#4c3a2e'); for (const x of [21.05, 22.05, 23.05]) q.box('sash#3a2016', x - 0.05, x + 0.05, 0, 2.28, -0.75, -0.66); for (const u of [21.0, 23.1]) { if (u < 22) q.quad(black, [u, -1, 0], [u, -1, -0.75], [u, 2.28, -0.75], [u, 2.28, 0], 0.8); else q.quad(black, [u, -1, -0.75], [u, -1, 0], [u, 2.28, 0], [u, 2.28, -0.75], 0.8); }
  p.add(q, x0, 0, 0);
}

/** the optician's blue spectacles, hanging from a gilded bar over the street. y: the bar */
export function spectacles16(p: Part, { x0, y }: Place): void {
  const q = new Part(), blue = '#27348c';
  q.limb(GOLD2, [0, 0, 0], [1.95, 0, 0], 0.03, 0.03, 7); q.ball(GOLD2, [1.98, 0, 0], 0.06, 8); q.limb(IRON, [0.0, 0.5, 0], [1.2, 0.02, 0], 0.012, 0.012, 4);
  for (const x of [0.72, 1.5]) { q.limb(IRON, [x, 0, 0], [x, -0.14, 0], 0.012, 0.012, 4); for (const s of [0, Math.PI]) { const t = new Part(); t.arc(blue, s ? -x : x, -0.46, 0.25, 0.33, 0, 0.045, 0, Math.PI * 2, 24); q.add(t, 0, 0, 0, s); } }
  for (const s of [0, Math.PI]) { const t = new Part(); t.arc(blue, s ? -1.11 : 1.11, -0.44, 0.07, 0.13, 0, 0.045, 0, Math.PI, 10); q.add(t, 0, 0, 0, s); }
  p.add(q, x0, y, 0.1, -Math.PI / 2);
}

// ---------------------------------------------------------------- ground floor of no. 2

/** Front of black glass and granite under the gilded storey. 8.97 m wide, 4.2 m high. */
export function ground2(p: Part, { x0 }: Place): void {
  const q = new Part(), L = 8.97, black = 'sash#17181a', T = 3.0, open: Pt2[] = [[0.55, 1.75], [1.75, 2.95], [2.95, 4.65], [4.65, 5.9], [5.9, 7.1]];
  q.wall('#1b1c1f', 0, L, -1, 4.22, [{ x: 3.825, w: 6.55, lo: -1, hi: T }], 0, 0.16);
  q.box(black, 0, L, T + 0.06, 4.16, 0, 0.07); q.box('metal#3a3c40', 0, L, 4.12, 4.2, 0, 0.14); q.box('metal#3a3c40', 0, L, T, T + 0.06, 0, 0.11);
  sign(q, 'metal#cfd0cc', 'BURBERRY', 3.9, 3.42, 0.42, 0.07, true);
  open.forEach(([a, b], i) => {
    show(q, a, b, i === 2 ? 0.01 : 0.12, T, i === 2 ? -1.0 : -0.16, i === 2 ? 1.6 : 1.1, i === 2 ? 'bags' : 'dresses', i + 21, i % 2 ? '#c9b48e' : '#b9b2a4', '#7d7468');
    if (i === 2) { porch(q, black, a, b, T, 0, -1); }
  });
  for (const x of [0.52, 1.75, 2.95, 4.65, 5.9, 7.12]) q.box(black, x - 0.05, x + 0.05, -1, T, -0.18, 0.05, true);
  q.box(black, 0.5, 2.95, 2.42, 2.5, -0.16, 0.02); q.box(black, 4.65, 7.1, 2.42, 2.5, -0.16, 0.02); q.box(black, 0.5, 2.95, -1, 0.12, -0.16, 0.03); q.box(black, 4.65, 7.1, -1, 0.12, -0.16, 0.03);
  // narrow show case at the right, granite at the left
  q.box(black, 7.3, 8.85, -1, 0.35, 0, 0.12, true); panel(q, 'metal#3a3c40', 7.3, 8.85, 0.35, 2.95, 0, 0.09, 0.12); q.box('lamp#b9ab96', 7.4, 8.75, 0.45, 2.85, 0, 0.03); dummy(q, 8.05, 0.5, 0.06, 2.0, -0.4, '#a8845a', '#a8845a');
  p.add(q, x0, 0, 0);
}

// ---------------------------------------------------------------- ground floor of no. 5

/** Pale stone, a brown door, two dark shops and a wide front of brown wood under the wooden storey. 27.1 m wide, 4.7 m high. */
export function ground5(p: Part, { x0 }: Place): void {
  const q = new Part(), L = 27.1, stone = '#d2cabb', brown = 'sash#6b4028', dark = 'sash#232021', H = 4.72;
  const holes = [{ x: 1.85, w: 2.5, lo: 0.3, hi: 3.4 }, { x: 4.95, w: 2.5, lo: -1, hi: 3.4 }, { x: 8.3, w: 2.9, lo: -1, hi: 4.2 }, { x: 12.1, w: 3.9, lo: -1, hi: 4.35 }, { x: 16.45, w: 4.4, lo: -1, hi: 4.35 }, { x: 22.95, w: 7.9, lo: -1, hi: 4.5 }];
  q.wall(stone, 0, L, -1, H, holes, 0, 0.3); q.run([[0, 0], [L, 0]], [[0, 4.42], [0.3, 4.5], [0.36, 4.56], [0.36, 4.62], [0, 4.72]], 'metal#6f6a64');
  // the two openings in stone
  sign(q, '#2a2826', 'FENDI', 3.4, 3.72, 0.34, 0.0);
  show(q, 0.6, 3.1, 0.3, 3.4, -0.3, 1, 'dresses', 31, '#d6cdbd'); show(q, 3.7, 6.2, 0.02, 3.4, -0.3, 1.2, 'bags', 33, '#d6cdbd', '#b9ae9b'); for (const [a, b] of [[0.6, 3.1], [3.7, 6.2]]) panel(q, 'metal#8c8375', a, b, a < 1 ? 0.3 : 0, 3.4, -0.32, 0.06, 0.1); for (const x of [4.45, 5.45]) q.box('metal#8c8375', x - 0.03, x + 0.03, 0, 3.4, -0.32, -0.24);
  // house door in panels of brown wood
  q.box(brown, 6.85, 9.75, 3.3, 4.2, -0.3, -0.06); panel(q, brown, 7.0, 9.6, 3.42, 4.08, -0.06, 0.08, 0.05); for (const [a, b] of [[6.85, 7.3], [9.3, 9.75]]) { q.box(brown, a, b, -1, 3.3, -0.3, -0.06); panel(q, brown, a + 0.07, b - 0.07, 0.3, 1.5, -0.06, 0.05, 0.03); panel(q, brown, a + 0.07, b - 0.07, 1.7, 3.1, -0.06, 0.05, 0.03); }
  q.box(brown, 7.3, 9.3, -1, 3.3, -0.75, -0.7); for (const s of [-1, 1]) for (const [a, b] of [[0.2, 0.95], [1.15, 2.95]]) panel(q, brown, 8.3 + s * 0.5 - 0.4, 8.3 + s * 0.5 + 0.4, a, b, -0.7, 0.08, 0.05); q.ball(GOLD2, [8.42, 1.05, -0.62], 0.04, 6); q.box('#26315c', 8.17, 8.43, 3.02, 3.2, -0.7, -0.68);
  for (const u of [7.3, 9.3]) { if (u < 8) q.quad(brown, [u, -1, -0.1], [u, -1, -0.7], [u, 3.3, -0.7], [u, 3.3, -0.1], 0.8); else q.quad(brown, [u, -1, -0.7], [u, -1, -0.1], [u, 3.3, -0.1], [u, 3.3, -0.7], 0.8); }
  // two shops behind dark boards
  for (const [a, b, name, goods, k] of [[10.15, 14.05, 'WORLD OF ACCESSORIES', 'bags', 35], [14.25, 18.65, '', 'bags', 38]] as Array<[number, number, string, Goods, number]>) {
    q.box(dark, a, b, 3.15, 4.35, -0.3, -0.02); q.box('#26292c', a + 0.12, b - 0.12, 3.25, 3.88, -0.02, 0.02); if (name) sign(q, '#e6e3da', name, (a + b) / 2, 3.46, 0.24, 0.02);
    const c = a + (b - a) * 0.6; show(q, a, c, 0.45, 3.15, -0.3, 0.9, goods, k, k > 36 ? '#8a7f74' : '#cbb890'); show(q, c, b, 0.02, 3.15, -0.9, 1, 'dresses', k + 1, '#a89a84'); q.box(dark, a, c, -1, 0.45, -0.3, -0.02);
    for (const x of [a + 0.05, a + (c - a) / 2, c, b - 0.05]) q.box(dark, x - 0.05, x + 0.05, -1, 3.15, -0.32, 0, true); q.box(dark, c, b, 2.4, 2.48, -0.9, -0.8); porch(q, dark, c, b, 3.15, 0, -0.9);
    if (k > 36) for (const s of [0.4, 0.7]) q.box(dark, a, b, 3.88 + s * 0.4, 3.9 + s * 0.4, -0.02, 0.02);
  }
  // wide front of brown wood: board of black glass, three windows between posts, the door in the second
  const [a, b] = [19.0, 26.9]; q.box(brown, a, b, 3.62, 4.5, -0.3, 0.1); q.box('#1a1614', a + 0.35, b - 0.35, 3.86, 4.3, 0.1, 0.12); sign(q, 'metal#8e6f3a', 'GUCCI', a + 2.4, 3.96, 0.26, 0.12, true); q.run([[a, 0.1], [b, 0.1]], [[0, 4.32], [0.05, 4.34], [0.1, 4.44], [0.1, 4.5], [-0.1, 4.52]], brown);
  const posts = [a + 0.14, 21.3, 23.3, b - 0.14]; for (const x of posts) { q.box(brown, x - 0.14, x + 0.14, -1, 3.62, -0.3, 0.1, true); panel(q, brown, x - 0.1, x + 0.1, 0.5, 3.4, 0.1, 0.03, 0.02); }
  show(q, posts[0] + 0.14, posts[1] - 0.14, 0.25, 3.5, -0.2, 1.0, 'bags', 41, '#d9d3c6'); show(q, posts[2] + 0.14, posts[3] - 0.14, 0.25, 3.5, -0.2, 1.1, 'dresses', 44, '#7a4d33', '#5a3524'); show(q, posts[1] + 0.14, posts[2] - 0.14, 0.02, 3.5, -0.9, 1.4, 'bags', 47, '#8a6a4a', '#4a2e22');
  for (const [u, v] of [[posts[0], posts[1]], [posts[2], posts[3]]]) q.box(brown, u, v, -1, 0.25, -0.3, 0.06); q.box('metal#b08d45', posts[1] + 0.14, posts[2] - 0.14, 2.5, 2.56, -0.9, -0.84); porch(q, brown, posts[1] + 0.14, posts[2] - 0.14, 3.5, 0, -0.9); q.box('metal#b08d45', 22.28, 22.32, 0, 2.5, -0.9, -0.84);
  p.add(q, x0, 0, 0);
}

// ---------------------------------------------------------------- ground floor of nos. 8 and 10

interface Bay8 { x: number; w?: number; name?: string; board?: Mat; ink?: Mat; goods?: Goods; /** curtains of sea green beside the panes */ drape?: boolean; door?: boolean }

/** Glass fronts of dark steel between pale pillars, the board of the shop at half height; the storey of glass over it belongs to the front. */
function ground8(length: number, bays: Bay8[]): (p: Part, at: Place) => void {
  return (p, { x0, m }) => {
    const q = new Part(), steel = 'sash#1f2224', TOP = 4.42, W = (b: Bay8) => (b.w ?? 2.85) / 2;
    q.wall(m, 0, length, -1, TOP, bays.map((b) => ({ x: b.x, w: W(b) * 2, lo: -1, hi: TOP })), 0, 0.3);
    bays.forEach((b, i) => {
      const [l, r] = [b.x - W(b), b.x + W(b)], board = b.board ?? '#1b1d20';
      q.box(steel, l, r, 4.24, TOP + 0.08, -0.3, 0.05); q.box(board, l, r, 3.3, 4.24, -0.3, -0.04); q.box(steel, l, r, 3.2, 3.32, -0.3, 0);
      if (b.name) sign(q, b.ink ?? '#e8e6e0', b.name, b.x, 3.62, Math.min(0.3, 2.1 / (b.name.length * 0.2) * 0.3), -0.032, false, 0);
      if (b.door) { // way into the house between the shops
        q.flat('#2a2522', l, r, -1, 3.2, -0.95); porch(q, '#8f887b', l, r, 3.2, -0.3, -0.95); for (const s of [-1, 1]) { q.pane({ x: b.x + s * W(b) * 0.46, w: W(b) * 0.8, lo: 0.25, hi: 2.4 }, -0.9, 'metal#7a6a4c', 1, 2, 0.08, GLASS8); } q.box('metal#7a6a4c', l, r, 2.45, 2.6, -0.95, -0.85); q.box('#26315c', b.x - 0.16, b.x + 0.16, 2.8, 3.0, -0.95, -0.92);
      } else {
        const lo = i % 3 === 1 ? 0.02 : 0.3; show(q, l, r, lo, 3.2, -0.3, 0.95, b.goods ?? 'none', i + length, i % 2 ? '#c4b59c' : '#a99c8a', '#7a6c5c'); if (lo > 0.1) q.box(steel, l, r, -1, lo, -0.3, -0.03);
        for (const x of [l + 0.05, b.x + (i % 2 ? 0.45 : -0.45), r - 0.05]) q.box(steel, x - 0.045, x + 0.045, -1, 3.2, -0.32, -0.05, true); q.box(steel, l, r, 2.5, 2.57, -0.3, -0.12);
        if (b.drape) for (const s of [-1, 1]) q.curve(() => { const a = b.x + s * (W(b) - 0.36), f = (k: number): V3 => [a + ((k / 10) - 0.5) * 0.5, 0, -0.42 + 0.045 * Math.sin(k * 2.4)]; for (let k = 0; k < 10; k++) { const [u, v] = [f(k), f(k + 1)]; q.quad('#3f9088', [u[0], lo, u[2]], [v[0], lo, v[2]], [v[0], 3.2, v[2]], [u[0], 3.2, u[2]]); } });
      }
    });
    p.add(q, x0, 0, 0);
  };
}
const GLASS8 = '#33424a', KORS = { board: '#d8cdb9', ink: '#2b2622' }, TIFFANY: Partial<Bay8> = { name: 'TIFFANY & CO.', goods: 'jewels', drape: true };
export const ground8k = ground8(38.2, [
  { x: 2.0, name: 'HUBLOT', goods: 'jewels' }, { x: 5.6, name: 'HUBLOT', goods: 'jewels' }, { x: 9.2, name: 'ZEGNA', goods: 'suits' }, { x: 12.8, name: 'ZEGNA', goods: 'suits' }, { x: 16.8, door: true },
  { x: 20.9, name: 'MICHAEL KORS', ...KORS, goods: 'bags' }, { x: 24.8, name: 'MICHAEL KORS', ...KORS, goods: 'bags' }, { x: 28.7, ...TIFFANY }, { x: 33.6, ...TIFFANY },
]);
export const ground8w = ground8(36.7, [
  { x: 3.0, ...TIFFANY }, { x: 7.0, name: 'DOLCE & GABBANA', goods: 'dresses' }, { x: 10.9, name: 'DOLCE & GABBANA', goods: 'dresses' }, { x: 14.6, goods: 'none' }, { x: 19.0, door: true }, { x: 23.6, goods: 'none' }, { x: 28.2, goods: 'none' }, { x: 32.8, goods: 'none' },
]);

// ---------------------------------------------------------------- the outfitter at the corner of no. 11

/** The shop zone's own frames and signs stand out 0.3 m, so nothing of this lies farther back than that.
 * Burgundy front of wood round the corner to Michaelerplatz, 8 m along the street and the whole short side; it stands before the shop zone. x0: the corner, left end of the short side. */
export function corner11(p: Part, { x0 }: Place): void {
  const q = new Part(), red = 'sash#5e1b24', deep = 'sash#4a141b', gold = 'metal#a8894c', Z = 0.52, A = 8.05, B = 10.62, T = 3.36, path: Pt2[] = [[0, -A], [0, 0], [B, 0]];
  q.run(path, [[0, -1], [Z + 0.04, -1], [Z + 0.04, 0.42], [Z, 0.48], [0, 0.5]], deep); q.run(path, [[0, T], [Z, T], [Z + 0.05, T + 0.03], [Z + 0.05, T + 0.12], [Z, T + 0.16], [Z, 4.38], [Z + 0.05, 4.42], [Z + 0.09, 4.52], [Z + 0.22, 4.6], [Z + 0.24, 4.7], [0, 4.76]], red);
  const side = (cuts: number[], door: number, name: string, at: number): ((g: Part) => void) => (g) => {
    for (const x of cuts) { g.box(red, x - 0.09, x + 0.09, 0.45, T, 0.02, Z, true); g.detail(0.05, () => { for (const e of [-0.045, 0, 0.045]) g.box(deep, x + e - 0.012, x + e + 0.012, 0.75, T - 0.4, Z, Z + 0.015); }); g.box(red, x - 0.12, x + 0.12, 0.45, 0.72, 0.02, Z + 0.04, true); g.box(red, x - 0.12, x + 0.12, T - 0.3, T, 0.02, Z + 0.04, true); }
    cuts.slice(1).forEach((b, i) => {
      const a = cuts[i] + 0.09, e = b - 0.09;
      if (i === door) { g.flat('#241a17', a, e, 0.02, T, 0.28); g.quad('#8a8478', [a, 0.02, Z + 0.05], [e, 0.02, Z + 0.05], [e, 0.02, 0.28], [a, 0.02, 0.28]); for (const s of [0.27, 0.73]) g.pane({ x: a + (e - a) * s, w: (e - a) * 0.42, lo: 0.3, hi: 2.5 }, 0.3, red, 1, 1, 0.08, '#33424a'); return; }
      show(g, a, e, 0.5, T, Z - 0.03, Z - 0.29, 'suits', i + at * 3, at > 5 ? '#4a2428' : '#d9c79c', '#7a5a40'); g.box(red, a, e, T - 0.62, T - 0.56, Z - 0.09, Z - 0.03);
    });
    sign(g, gold, name, at, 3.78, 0.32, Z, true);
  };
  q.on([0, -A], [0, 0], side([0.1, 1.95, 3.95, 5.95, 7.9], 0, 'HOUSE OF GENTLEMEN', 4.0));
  q.on([0, 0], [B, 0], side([0.15, 1.9, 3.65, 5.4, 7.15, 8.9, 10.5], 9, 'HOUSE OF GENTLEMEN', 5.3));
  // brass lamps on arms over the board
  for (const x of [1.6, 3.4, 6.9, 8.7]) { q.limb(gold, [x, 4.4, Z], [x, 4.55, Z + 0.42], 0.012, 0.012, 5); q.limb(gold, [x, 4.56, Z + 0.4], [x, 4.46, Z + 0.46], 0.03, 0.055, 8); }
  p.add(q, x0, 0, 0);
}

// ---------------------------------------------------------------- the wooden portal at no. 7

/** square tub, wider at the top, with a ring on its front */
function tub(p: Part, m: Mat, x: number, z: number): void {
  const at = (r: number, y: number, k: number): V3 => [x + ([-1, 1, 1, -1][k % 4]) * r, y, z + ([1, 1, -1, -1][k % 4]) * r];
  for (let k = 0; k < 4; k++) { p.quad(m, at(0.17, 0.02, k), at(0.17, 0.02, k + 1), at(0.26, 0.62, k + 1), at(0.26, 0.62, k)); p.quad(m, at(0.26, 0.62, k), at(0.26, 0.62, k + 1), at(0.23, 0.62, k + 1), at(0.23, 0.62, k)); }
  p.quad('#4a3b2e', at(0.24, 0.58, 0), at(0.24, 0.58, 1), at(0.24, 0.58, 2), at(0.24, 0.58, 3));
  p.detail(0.05, () => p.arc('metal#9a9c98', x, 0.42, 0.045, 0.058, z + 0.235, z + 0.25, 0, Math.PI * 2, 12));
}

/** Shop with a board of white glass and a portal of mahogany: pairs of thin columns carry a bowed hood over a deep doorway. 6.4 m wide around x0, before the shop zone. */
export function hood7(p: Part, { x0 }: Place): void {
  const q = new Part(), wood = 'sash#643e33', dark = 'sash#4a3029', glass = '#d3d8d5', stone = '#cfc8ba', steel = 'metal#8d8f8c', Z = 0.52, L = 3.02, E = 3.85, N = 5.34, W = 1.72, T = 3.0;
  // board, base and end pieces of the shop, windows on both sides
  q.run([[-L, 0], [-L, Z], [E, Z], [E, 0]], [[0, T], [0, 4.72], [0.03, 4.74], [0.07, 4.84], [0.07, 4.9], [-Z, 4.94]], glass); q.box(steel, -N, E, T - 0.04, T, 0.02, Z);
  q.box(steel, -L, E, 4.7, 4.74, Z, Z + 0.02); for (const x of [-2.1, 2.1]) q.box('#aab0ae', x - 0.008, x + 0.008, T, 4.7, Z, Z + 0.004);
  sign(q, '#2b2a28', 'HÄMMERLE', -2.3, 4.3, 0.17, Z, false, 0.012);
  // under the consoles of the balcony the front goes on, lower
  q.run([[-N, 0], [-N, Z], [-L, Z]], [[0, T], [0, 3.56], [0.03, 3.58], [0.03, 3.64], [-Z, 3.66]], glass);
  for (const [a, b, c, d] of [[-L, -W, -L - 0.12, -L], [W, E - 0.12, E - 0.12, E], [-N + 0.12, -L - 0.12, -N, -N + 0.12]]) {
    q.box(stone, a, b, -1, 0.42, 0, Z + 0.03); q.box(glass, c, d, -1, T, 0, Z);
    show(q, a, b, 0.44, T - 0.04, Z - 0.03, Z - 0.29, 'dresses', 52 + Math.round(a), '#d8cfc0', '#cfc8ba'); q.box(steel, a, b, 0.42, 0.46, Z - 0.05, Z);
  }
  // doorway: panelled sides, coffers over it, the door in two glazed leaves
  const D = 0.28, F = 0.74, H = 2.52, half = 0.98;
  for (const s of [-1, 1]) {
    const [n, f] = [[s * 1.1, F], [s * half, D]] as Pt2[];
    q.quad(wood, ...(s < 0 ? [[n[0], -1, F], [f[0], -1, D], [f[0], H, D], [n[0], H, F]] : [[f[0], -1, D], [n[0], -1, F], [n[0], H, F], [f[0], H, D]]) as [V3, V3, V3, V3], 0.9);
    q.on(s < 0 ? n : f, s < 0 ? f : n, (g, l) => { for (const [u, v] of [[0.16, 1.0], [1.08, 1.26], [1.34, 2.4]]) panel(g, wood, 0.05, l - 0.05, u, v, 0, 0.05, 0.025); });
    q.box(dark, Math.min(0, s * half), Math.max(0, s * half), 0.02, H, 0.02, D); q.box(steel, s * half * 0.5 - half * 0.48, s * half * 0.5 + half * 0.48, 0.04, 0.18, D, D + 0.02);
    for (const [u, w] of [[0.63, 0.44], [0.24, 0.18]]) for (const [lo, hi] of [[0.32, 1.02], [1.1, 1.28], [1.36, 2.36]]) q.pane({ x: s * u, w, lo, hi }, D + 0.02, wood, 1, 1, 0.02, '#4a4a42');
    q.limb(steel, [s * 0.06, 0.62, D + 0.1], [s * 0.06, 1.72, D + 0.1], 0.016, 0.016, 7); for (const y of [0.64, 1.7]) q.limb(steel, [s * 0.06, y, D], [s * 0.06, y, D + 0.1], 0.028, 0.02, 7);
  }
  q.quad(wood, [-half, H, D], [half, H, D], [1.1, H, F], [-1.1, H, F], 0.7); for (const x of [-0.72, 0, 0.72]) q.box(dark, x - 0.3, x + 0.3, H - 0.012, H, D + 0.08, F - 0.08);
  q.box('#7a2a27', -1.02, 1.02, 0.012, 0.024, D, F + 0.42); q.box(stone, -1.7, 1.7, -1, 0.012, 0, F + 0.46);
  // frieze of three panels under the bow
  const spring = 3.34, bowed = (x: number): number => spring + 0.44 * (1 - (x / 1.9) ** 2), xs = Array.from({ length: 21 }, (_, i) => -1.9 + (3.8 * i) / 20);
  q.box(wood, -1.12, 1.12, H, H + 0.1, 0, F + 0.03); for (const x of [-0.72, 0, 0.72]) panel(q, wood, x - 0.31, x + 0.31, H + 0.18, H + 0.56, F - 0.06, 0.07, 0.055);
  q.prism(wood, [[-1.12, H + 0.1], [1.12, H + 0.1], ...xs.filter((x) => Math.abs(x) < 1.15).reverse().map((x): Pt2 => [x, bowed(x) + 0.04])], 0, F - 0.06);
  for (const s of [-1, 1]) {
    // stone foot, panelled ground, pair of columns, block over their heads
    const c = s * 1.42; q.box(stone, c - 0.3, c + 0.3, -1, 0.5, 0, F + 0.17); q.box(wood, c - 0.3, c + 0.3, 0.5, 2.78, 0, F - 0.02);
    for (const [u, v] of [[0.6, 0.92], [1.0, 1.2], [1.28, 2.6]]) panel(q, wood, c - 0.08, c + 0.08, u, v, F - 0.02, 0.03, 0.02);
    for (const e of [-0.19, 0.19]) q.lathe(wood, [[0.092, 0.5], [0.092, 0.98], [0.102, 0.985], [0.102, 1.05], [0.08, 1.055], [0.078, 1.7], [0.07, 2.42], [0.084, 2.43], [0.084, 2.47], [0.068, 2.475], [0.072, 2.56], [0.1, 2.7], [0.108, 2.72], [0.108, 2.78], [0, 2.78]], c + e, F + 0.05, 14);
    q.box(wood, c - 0.3, c + 0.3, 2.78, 3.42, 0, F + 0.12); q.run([[c - 0.3, 0], [c - 0.3, F + 0.12], [c + 0.3, F + 0.12], [c + 0.3, 0]], [[0, 3.28], [0.05, 3.33], [0.07, 3.38], [0.07, 3.42], [0, 3.42]], wood);
    // the wood goes on up to the bow
    { const us = xs.filter((x) => x * s > 1.05 && x * s < 1.74), e = us.map((x): Pt2 => [x, bowed(x) + 0.03]).reverse(); q.prism(wood, [[us[0], 3.4], [us[us.length - 1], 3.4], ...e], 0, F + 0.06); }
    // tubs with clipped box
    const t = s * 1.98, z = F + 0.52; tub(q, '#26272a', t, z); bush(q, t, 0.92, z, 0.37);
  }
  // the hood: soffit, moulded bow, sheet on top; it runs back to the wall at both ends
  for (let i = 0; i < 20; i++) { const [a, b] = [xs[i], xs[i + 1]]; q.quad(dark, [a, bowed(a), 0], [b, bowed(b), 0], [b, bowed(b), F + 0.3], [a, bowed(a), F + 0.3], 0.75); q.quad(wood, [a, bowed(a) + 0.29, F + 0.42], [b, bowed(b) + 0.29, F + 0.42], [b, bowed(b) + 0.31, 0], [a, bowed(a) + 0.31, 0]); }
  sweep(q, wood, xs.map((x): V3 => [x, bowed(x), F + 0.3]), [[0, 0], [0.02, 0.02], [0.02, 0.12], [0.05, 0.14], [0.07, 0.2], [0.11, 0.23], [0.12, 0.29], [0, 0.3]]);
  for (const s of [-1, 1]) { const x = s * 1.9, y = bowed(x); q.quad(wood, ...(s < 0 ? [[x, y, 0], [x, y, F + 0.42], [x, y + 0.3, F + 0.42], [x, y + 0.3, 0]] : [[x, y, F + 0.42], [x, y, 0], [x, y + 0.3, 0], [x, y + 0.3, F + 0.42]]) as [V3, V3, V3, V3], 0.9); }
  p.add(q, x0, 0, 0);
}
