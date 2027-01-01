import type { Pt2 } from '../../types';
import { block, crest } from './edgeKit';
import { KINSKY, KINSKY_COURTS, KINSKY_RING } from './edgeRoofs';
import { sides, type Part, type V3, type Win } from './iconicKit';
import { along, bands, dormer, frame, husks, lattice, leaf, meets, roofAt, scroll, shell, smooth, spiral, strip, strut, volute } from './palaceKit';
import { Lean } from './westKit';

/**
 * Palais Daun-Kinsky, Freyung 4 (Johann Lucas von Hildebrandt, 1713–1719).
 * Front measured from Commons "Wien - Palais Kinsky 20180511-01", "Fassade Palais Daun-Kinsky 01" to "04" and "Kinsky z01"; its figures are in sculpture/works/palace-kinsky.ts; outline from OpenStreetMap, roofs from the city's LOD2.1 model. The sides are plain.
 */
const YELLOW = '#efcda4';
const WHITE = '#efeee9';
const SHADE = '#dfddd5';
const FRAME = '#6b2f26';
const LEAD = '#4c5152';
const TILE = 'tile#8a5546';
const SHEET = 'seam#7f8a86';
const COPPER = 'seam#5f8f7a';
const PLASTER = 'plaster#e8dcc2';
const OAK = '#4a2a1c';

const AXES = [2.56, 6.54, 10.9, 15.1, 19.35, 23.5, 27.4];
const PILASTERS = [0.75, 4.55, 8.6, 13, 17.25, 21.55, 25.5, 29.3];
/** the three middle axes stand forward */
const [M0, M1, OUT] = [7.95, 22.2, 0.5];
const at = (x: number) => (x > M0 && x < M1 ? OUT : 0);

const mirror = (o: Pt2[]): Pt2[] => [...o, ...o.slice(0, -1).reverse().map(([x, y]): Pt2 => [-x, y])];
/** ogee over the outer windows, round heads over the middle ones */
const OGEE = smooth(mirror([[-1.25, 0], [-1, 0.01], [-0.8, 0.07], [-0.62, 0.18], [-0.48, 0.32], [-0.36, 0.45], [-0.24, 0.54], [-0.12, 0.6], [0, 0.66]]), 3);
const ROUND = smooth(mirror([[-1.25, 0], [-1.05, 0.02], [-0.9, 0.08], [-0.84, 0.2], [-0.76, 0.33], [-0.64, 0.45], [-0.48, 0.55], [-0.3, 0.61], [-0.15, 0.64], [0, 0.65]]), 3);

/** groove with a dark and a lit cheek */
function flute(p: Part, x: number, y0: number, y1: number, z: number, w: number) {
  p.detail(w / 2, () => {
    p.flat(SHADE, x - w / 2, x, y0, y1, z, 0.86);
    p.flat(SHADE, x, x + w / 2, y0, y1, z, 0.97);
  });
}

/** composite capital: netted bell, volutes at the corners, shell between them under a hollow slab */
function capital(p: Part, x: number, z: number, w: number, y: number) {
  p.prism(WHITE, [[x - w, y], [x + w, y], [x + w * 1.12, y + 0.55], [x - w * 1.12, y + 0.55]], z, z + 0.3);
  p.box(WHITE, x - w * 1.08, x + w * 1.08, y - 0.07, y, z, z + 0.36);
  for (let i = -3; i < 3; i++) for (const s of [-1, 1]) strut(p, WHITE, [x + ((i + (s < 0 ? 1 : 0)) * w) / 3, y + 0.04], [x + ((i + (s < 0 ? 0 : 1)) * w) / 3, y + 0.44], z + 0.3, 0.035, 0.03);
  p.box(WHITE, x - w * 1.12, x + w * 1.12, y + 0.46, y + 0.55, z, z + 0.36);
  for (const s of [-1, 1] as const) {
    volute(p, WHITE, x + s * w * 1.08, y + 0.72, z + 0.2, 0.25, s === 1 ? -1 : 1, 0.26, 1.8);
    leaf(p, WHITE, x + s * w * 0.5, y + 0.5, z + 0.34, 0.24, 0.32, 0.16);
  }
  shell(p, WHITE, x, y + 0.6, z + 0.3, 0.2);
  p.prism(WHITE, [[x - w * 1.5, y + 0.92], [x + w * 1.5, y + 0.92], [x + w * 1.55, y + 1.02], [x - w * 1.55, y + 1.02]], z, z + 0.5);
}

/** tendril hanging down a shaft */
function tendril(p: Part, x: number, y: number, z: number, h: number) {
  const n = 5;
  leaf(p, WHITE, x, y - 0.1, z, 0.36, 0.28, 0.08);
  for (let i = 0; i < n; i++) {
    const s = i % 2 ? 1 : -1;
    const [k, v] = [1 - i * 0.12, y - 0.24 - (i * (h - 0.3)) / n];
    volute(p, WHITE, x + s * 0.13 * k, v, z, 0.15 * k, s === 1 ? -1 : 1, 0.05, 1.5);
    p.curve(() => { for (const [a, b, c, d] of [[-0.28, 0.12, -0.05, 0], [-0.05, 0, -0.1, -0.24], [-0.1, -0.24, 0.28, -0.42]]) p.limb(WHITE, [x - s * a * 0.5 * k, v + b, z + 0.02], [x - s * c * 0.5 * k, v + d, z + 0.02], 0.028 * k, 0.026 * k, 6); });
    leaf(p, WHITE, x - s * 0.16 * k, v - 0.22, z, 0.13 * k, 0.2 * k, 0.05);
  }
}

function giant(p: Part, x: number, z: number, tapered: boolean) {
  p.box(WHITE, x - 0.78, x + 0.78, 5.95, 6.12, z, z + 0.46);
  p.box(WHITE, x - 0.72, x + 0.72, 6.12, 6.78, z, z + 0.38);
  // flat diamond on the pedestal
  const d: V3[] = [[x - 0.52, 6.45, z + 0.385], [x, 6.24, z + 0.385], [x + 0.52, 6.45, z + 0.385], [x, 6.66, z + 0.385]];
  d.forEach((a, i) => p.tri(WHITE, a, d[(i + 1) % 4], [x, 6.45, z + 0.46], [0.95, 0.9, 1, 1.04][i]));
  p.box(WHITE, x - 0.8, x + 0.8, 6.78, 6.9, z, z + 0.46);
  p.box(WHITE, x - 0.74, x + 0.74, 6.9, 7.2, z, z + 0.38);
  for (const [w, y0, y1] of [[0.72, 7.2, 7.32], [0.63, 7.32, 7.4], [0.67, 7.4, 7.5]]) p.box(WHITE, x - w, x + w, y0, y1, z, z + w * 0.52);
  const [y0, y1] = [7.5, 15.75];
  const [a, b] = tapered ? [0.4, 0.56] : [0.5, 0.5];
  p.prism(WHITE, [[x - a, y0], [x + a, y0], [x + b, y1], [x - b, y1]], z, z + 0.26);
  if (tapered) {
    for (const k of [-0.26, -0.087, 0.087, 0.26]) flute(p, x + k, 7.75, 10.2, z + 0.264, 0.11);
    tendril(p, x, 15.6, z + 0.26, 2.3);
  }
  capital(p, x, z, b * 0.98, y1);
}

/** cornice of the porch, swept up towards its outer corners */
function swept(p: Part, x: number, path: Pt2[], draw: (q: Part) => void) {
  const q = new Lean();
  draw(q);
  for (let i = 0; i < q.pos.length; i += 3) {
    const t = Math.max(0, Math.min(1, (Math.abs(q.pos[i] - x) - 2.5) / 1.75));
    if (q.pos[i + 1] > 6.15) q.pos[i + 1] += 0.3 * t * t;
  }
  p.add(q, 0, 0, 0);
}

function portal(p: Part, x: number) {
  for (const [r, z] of [[1.5, 0.3], [1.62, 0.24], [1.8, 0.32]]) p.arc(WHITE, x, 3.35, r, r + 0.13, OUT, OUT + z, 0, Math.PI, 28);
  p.flat(OAK, x - 1.5, x + 1.5, 3.25, 4.85, OUT - 0.5);
  // fanlight: glass petals between carved ribs
  for (let i = 0; i < 9; i++) {
    const a = (Math.PI * (i + 0.5)) / 9;
    const at = (r: number, d: number): V3 => [x + Math.cos(a + d) * r, 3.39 + Math.sin(a + d) * r, OUT - 0.49];
    p.tri('glass#59646a', at(0.42, 0), at(1.05, -0.11), at(1.05, 0.11));
    p.tri('glass#59646a', at(1.05, 0.11), at(1.05, -0.11), at(1.2, 0));
    const b = (Math.PI * i) / 9;
    if (i) p.limb('#5b3524', [x + Math.cos(b) * 0.3, 3.39 + Math.sin(b) * 0.3, OUT - 0.46], [x + Math.cos(b) * 1.32, 3.39 + Math.sin(b) * 1.32, OUT - 0.46], 0.03, 0.05, 6);
  }
  p.arc('#5b3524', x, 3.37, 0.18, 0.34, OUT - 0.5, OUT - 0.42, 0, Math.PI, 12);
  p.arc('#5b3524', x, 3.37, 1.32, 1.5, OUT - 0.5, OUT - 0.4, 0, Math.PI, 28);
  p.box(OAK, x - 1.5, x + 1.5, 3.17, 3.37, OUT - 0.55, OUT - 0.35);
  for (const s of [-1, 1]) {
    // atlas on a round pedestal next to the arch, column further out
    const [a, c] = [x + s * 2.3, x + s * 3.45];
    p.box(WHITE, a - 0.62, a + 0.55, 0.2, 0.75, OUT, 1.9);
    p.lathe(WHITE, [[0.52, 0.75], [0.54, 0.82], [0.5, 0.9], [0.44, 0.94], [0.42, 1], [0.41, 2.1], [0.45, 2.14], [0.45, 2.2], [0.42, 2.22], [0.44, 2.44], [0.49, 2.47], [0.49, 2.55], [0, 2.56]], a, 1.3, sides(0.42));
    for (let i = -3; i <= 3; i++) leaf(p, WHITE, a, 2.2, 1.3 + 0.42, 0.2, 0.24, 0.05, i * 0.42, a, 1.3);
    p.box(WHITE, a - 0.42, a + 0.42, 0.75, 5.15, OUT, 0.8);
    p.box(WHITE, a - 0.5, a + 0.5, 4.95, 5.15, OUT, 1.75);
    p.box(WHITE, c - 0.55, c + 0.55, 0.2, 0.75, OUT, 1.88);
    p.column(WHITE, c, 1.3, 0.75, 5.15, 0.37, 10, 0.5);
    p.box(WHITE, c - 0.34, c + 0.34, 0.75, 5.15, OUT, OUT + 0.25);
    // half gable rolled up at its inner end
    const o: Pt2[] = [[2.95, 0], [2.86, 0.18], [2.7, 0.38], [2.5, 0.55], [2.28, 0.67], [2, 0.76], [1.7, 0.8], [1.4, 0.8], [1.18, 0.77]];
    crest(p, WHITE, x, 6.85, smooth(s < 0 ? o.map(([u, v]): Pt2 => [-u, v]) : [...o].reverse(), 4), OUT, 1.05, 0.2, SHADE);
    volute(p, WHITE, x + s * 1.75, 7.18, OUT + 0.4, 0.38, s as 1 | -1, 0.5, 1.7);
  }
  const half: Pt2[] = [[-4.12, OUT], [-4.05, 1.62], [-3.5, 2], [-2.95, 1.88], [-2.72, 1.66], [-1.95, 1.6], [-1.72, 1.24]];
  const path = [...half, ...half.map(([u, v]): Pt2 => [-u, v]).reverse()].map(([u, v]): Pt2 => [x + u, v]);
  p.run(path, [[-0.12, 5.15], [-0.08, 5.17], [-0.08, 5.3], [-0.04, 5.32], [-0.04, 5.45], [0, 5.47], [0, 5.52], [-0.1, 5.54], [-0.1, 6.1]], WHITE);
  // triglyphs over the gate and the supports
  const tri = (u: number, z: number) => {
    p.box(WHITE, u - 0.17, u + 0.17, 5.54, 6.08, z - 0.12, z - 0.04);
    for (const k of [-0.09, 0, 0.09]) flute(p, u + k, 5.58, 6.02, z - 0.036, 0.055);
  };
  for (const u of [-1.12, -0.37, 0.37, 1.12]) tri(x + u, 1.24);
  for (const s of [-1, 1]) { tri(x + s * 2.32, 1.63); tri(x + s * 3.3, 1.93); }
  swept(p, x, path, (q) => {
    const fine: Pt2[] = path.flatMap((a, i): Pt2[] => (i + 1 < path.length && Math.abs(path[i + 1][0] - a[0]) < 1 ? [0, 0.34, 0.67].map((t): Pt2 => [a[0] + (path[i + 1][0] - a[0]) * t, a[1] + (path[i + 1][1] - a[1]) * t]) : [a]));
    q.run(fine, [[-0.1, 6.08], [-0.02, 6.12], [0.02, 6.2], [0.02, 6.26], [0.2, 6.32], [0.22, 6.48], [0.3, 6.56], [0.32, 6.64]], WHITE);
    q.run(fine, [[0.33, 6.64], [0.33, 6.67], [-0.5, 6.86], [-1.2, 6.9]], LEAD);
  });
  p.volume([...path].reverse(), 6.2, 6.84, LEAD, null);
}

/** window of the main floor: mask field under a broken cornice with a slate cover, apron with a boss */
function mainFloor(p: Part, w: Win, z: number) {
  p.pane(w, z - 0.22, FRAME, 2, 0, 0.1);
  const [x, h] = [w.x, w.hi];
  p.surround(WHITE, w, z, 0.2, 0.12, 0);
  if (x === AXES[3]) return;
  for (const s of [-1, 1]) {
    p.box(WHITE, x + s * 1.02 - 0.09, x + s * 1.02 + 0.09, h - 0.55, h + 0.65, z, z + 0.1);
    p.box(WHITE, x + s * 1.02 - 0.12, x + s * 1.02 + 0.12, h - 0.68, h - 0.55, z, z + 0.15);
    // bracket with drops
    p.box(WHITE, x + s * 0.86 - 0.17, x + s * 0.86 + 0.17, 6.4, 6.52, z + 0.1, z + 0.22);
    for (const k of [-0.1, 0, 0.1]) p.limb(WHITE, [x + s * 0.86 + k, 6.4, z + 0.16], [x + s * 0.86 + k, 6.3, z + 0.15], 0.03, 0.045, 6);
  }
  p.box(WHITE, x - 0.98, x + 0.98, h + 0.2, h + 0.68, z, z + 0.08);
  p.box(WHITE, x - 1.14, x + 1.14, 5.95, 6.66, z, z + 0.1);
  frame(p, WHITE, x - 0.62, x + 0.62, 6.12, 6.56, z + 0.1, 0.05, 0.04);
  p.arc(WHITE, x, 6.34, 0.07, 0.13, z + 0.1, z + 0.17, 0, Math.PI * 2, 14);
  p.ball(WHITE, [x, 6.34, z + 0.1], [0.055, 0.055, 0.05], 8);
  p.box(WHITE, x - 1.25, x + 1.25, 6.66, 6.8, z, z + 0.28);
  p.box(LEAD, x - 1.27, x + 1.27, 6.8, 6.83, z, z + 0.3);
  for (const [a, d] of [[1.32, 0], [0.6, 0.09]]) {
    const path: Pt2[] = [[x - a, z], [x - a, z + d], [x + a, z + d], [x + a, z]];
    p.run(path, [[0.04, h + 0.62], [0.1, h + 0.68], [0.12, h + 0.76], [0.26, h + 0.8], [0.3, h + 0.94], [0.34, h + 0.98]], WHITE);
    p.run(path, [[0.35, h + 0.98], [0.35, h + 1.01], [0, h + 1.03]], LEAD);
  }
  const y = h + 1.02;
  p.run([[x - 0.9, z], [x - 0.9, z + 0.12], [x + 0.9, z + 0.12], [x + 0.9, z]], [[0.1, y], [0.04, y + 0.17], [-0.12, y + 0.19]], LEAD);
}

/** window of the second floor: hood on brackets over a field for the arms, scrolled apron */
function upperFloor(p: Part, w: Win, z: number) {
  const x = w.x;
  p.pane(w, z - 0.22, FRAME, 2, 0, 0.1);
  p.surround(WHITE, w, z, 0.2, 0.12, 0);
  p.flat(WHITE, x - 0.98, x + 0.98, 14.55, 15.2, z + 0.05);
  const o = z ? ROUND : OGEE;
  crest(p, WHITE, x, 15.12, o, z, 0.36, 0.17, WHITE);
  crest(p, LEAD, x, 15.29, o, z, 0.4, 0.025);
  for (const s of [-1, 1]) {
    p.box(WHITE, x + s * 1.04 - 0.09, x + s * 1.04 + 0.09, 13.7, 14.55, z, z + 0.1);
    p.box(WHITE, x + s * 1.02 - 0.12, x + s * 1.02 + 0.12, 13.55, 13.7, z, z + 0.14);
    scroll(p, WHITE, x + s * 1.02, 14.56, 15.12, z + 0.02, 0.28, 0.24);
    if (x === AXES[3]) continue;
    // apron: rolled scroll beside the middle, bracket with boss and drops at the end
    const o = smooth([[0.92, 11.36], [0.8, 11.36], [0.7, 11.27], [0.58, 11.13], [0.42, 11.06], [0.26, 11.1], [0.19, 11.23]].map(([u, v]): Pt2 => [x + s * u, v]), 3);
    const roll = spiral(x + s * 0.33, 11.24, 0.145, s > 0 ? 0.52 : -0.02, -s * 1.25, 20);
    strip(p, WHITE, [...o, ...roll], [...o, ...roll].map((_, i, l) => 0.05 + 0.055 * Math.sin((Math.PI * i) / l.length)), z, 0.17);
    p.ball(WHITE, [x + s * 0.33, 11.24, z + 0.1], [0.04, 0.04, 0.09], 8);
    const [b0, b1] = [x + s * 1.07 - 0.15, x + s * 1.07 + 0.15];
    p.box(WHITE, b0, b1, 11.04, 11.42, z, z + 0.2);
    p.arc(WHITE, x + s * 1.07, 11.25, 0.06, 0.1, z + 0.2, z + 0.23, 0, Math.PI * 2, 14);
    p.ball(WHITE, [x + s * 1.07, 11.25, z + 0.2], [0.04, 0.04, 0.03], 8);
    for (const k of [-0.1, 0, 0.1]) p.prism(WHITE, [[x + s * 1.07 + k - 0.045, 10.94], [x + s * 1.07 + k + 0.045, 10.94], [x + s * 1.07 + k + 0.03, 11.04], [x + s * 1.07 + k - 0.03, 11.04]], z, z + 0.18);
  }
  if (x === AXES[3]) return;
  p.box(WHITE, x - 0.92, x + 0.92, 11.32, 11.42, z, z + 0.09);
  p.prism(WHITE, [[x - 0.3, 11.1], [x + 0.3, 11.1], [x + 0.46, 11.34], [x - 0.46, 11.34]], z, z + 0.06);
  husks(p, WHITE, x, 11.38, z + 0.07, 0.24, 0.16);
  p.box(WHITE, x - 1.25, x + 1.25, 11.42, 11.5, z, z + 0.2);
  p.box(WHITE, x - 1.32, x + 1.32, 11.5, 11.6, z, z + 0.3);
}

/** one link of the attic parapet: upright oval ring, with a knot towards the next one */
function link(p: Part, x: number, y: number, z0: number, z1: number, rx: number, ry: number, t: number) {
  const n = 18;
  const at = (i: number, k: number): Pt2 => { const a = (i / n) * Math.PI * 2; return [x + Math.cos(a) * (rx + k), y + Math.sin(a) * (ry + k)]; };
  p.curve(() => { for (let i = 0; i < n; i++) { const [a, b, c, d] = [at(i, 0), at(i, t), at(i + 1, t), at(i + 1, 0)]; p.quad(WHITE, [...a, z1], [...b, z1], [...c, z1], [...d, z1]); } });
  p.curve(() => { for (let i = 0; i < n; i++) { const [a, d] = [at(i, 0), at(i + 1, 0)]; p.quad(WHITE, [...a, z0], [...a, z1], [...d, z1], [...d, z0], 0.9); } });
}

/** scrolled ramp in front of the attic, falling from (x0, y0) to a volute at (x1, y1) */
function ramp(p: Part, x0: number, y0: number, x1: number, y1: number, z: number) {
  const s = Math.sign(x1 - x0) as 1 | -1;
  const n = 12;
  const at = (i: number): V3 => { const t = i / n; return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * (1 - (1 - t) ** 2.4), z]; };
  p.curve(() => { for (let i = 0; i < n; i++) p.limb(WHITE, at(i), at(i + 1), 0.1 - i * 0.002, 0.1 - (i + 1) * 0.002, 8); });
  volute(p, WHITE, x1, y1 + 0.1, z - 0.04, 0.17, s, 0.14, 1.6);
  volute(p, WHITE, x0 + s * 0.06, y0 - 0.06, z - 0.04, 0.13, s === 1 ? -1 : 1, 0.12, 1.4);
}

function attic(p: Part, len: number) {
  const top = 20.2;
  const [z0, z1] = [OUT - 0.55, OUT - 0.1];
  p.box(WHITE, M0 + 0.3, M1 - 0.3, top, top + 0.14, z0, z1, true);
  p.box(WHITE, M0 + 0.3, M1 - 0.3, top + 0.97, top + 1.1, z0 - 0.05, z1 + 0.05, true);
  const posts = PILASTERS.slice(2, 6);
  posts.slice(1).forEach((x, i) => {
    const [a, b, n] = [posts[i] + 0.45, x - 0.45, 6];
    const w = (b - a) / n;
    for (let k = 0; k < n; k++) {
      const c = a + (k + 0.5) * w;
      link(p, c, top + 0.555, z0 + 0.12, z1 - 0.12, 0.13, 0.27, 0.13);
      if (k + 1 === n) continue;
      p.arc(WHITE, c + w / 2, top + 0.555, 0.035, 0.12, z0 + 0.14, z1 - 0.1, 0, Math.PI * 2, 12);
      for (const v of [0.24, 0.87]) p.box(WHITE, c + w / 2 - 0.05, c + w / 2 + 0.05, top + v - 0.11, top + v + 0.11, z0 + 0.14, z1 - 0.14);
    }
  });
  posts.forEach((x) => {
    p.box(WHITE, x - 0.45, x + 0.45, top, top + 1.12, z0 - 0.08, z1 + 0.12, true);
    p.box(WHITE, x - 0.52, x + 0.52, top + 1.12, top + 1.25, z0 - 0.14, z1 + 0.18, true);
  });
  for (const [a, b, s] of [[0.3, M0 + 0.2, 1], [M1 - 0.2, len - 0.3, -1]]) {
    p.box(WHITE, a, b, 19.9, 20.62, -0.58, -0.1, true);
    p.box(WHITE, a, b, 20.62, 20.74, -0.64, -0.04, true);
    const end = s > 0 ? a + 0.45 : b - 0.45;
    const mid = s > 0 ? 4.55 : 25.5;
    for (const [c, w] of [[end, 0.45], [mid, 1.35]]) {
      p.box(WHITE, c - w, c + w, 19.9, 20.98, -0.72, 0.06, true);
      p.box(WHITE, c - w - 0.08, c + w + 0.08, 20.98, 21.1, -0.8, 0.14, true);
    }
    // openings under the trophy
    for (const k of [-0.72, 0.72]) {
      p.flat('#5e5b55', mid + k - 0.3, mid + k + 0.3, 20.25, 20.62, 0.066, 0.8);
      frame(p, WHITE, mid + k - 0.38, mid + k + 0.38, 20.17, 20.7, 0.06, 0.08, 0.06);
    }
    ramp(p, end + s * 0.55, 20.86, mid - s * 1.75, 20.2, 0.02);
    ramp(p, s > 0 ? b - 0.3 : a + 0.3, 21.1, mid + s * 1.75, 20.2, 0.02);
  }
}

function front(p: Part, len: number) {
  const parts: Pt2[] = [[0, M0], [M0, M1], [M1, len]];
  const mid = AXES[3];
  const door: Win = { x: mid, w: 3, lo: 0.2, hi: 4.85, arch: true };
  for (const [x0, x1] of parts) {
    const z = at((x0 + x1) / 2);
    const xs = AXES.filter((x) => x > x0 && x < x1);
    const open = xs.filter((x) => x !== mid);
    const cellar = open.map((x): Win => ({ x, w: 1.35, lo: 0.4, hi: 1.4 }));
    const ground = open.map((x): Win => ({ x, w: 1.55, lo: 2.05, hi: 4.35 }));
    const first = xs.map((x): Win => ({ x, w: 1.5, lo: 6.85, hi: 9.35 }));
    const second = xs.map((x): Win => ({ x, w: 1.5, lo: 11.75, hi: 14.4 }));
    const low = xs.map((x): Win => ({ x, w: 1.5, lo: 17.65, hi: 18.45 }));
    const doors = xs.includes(mid) ? [door] : [];
    p.wall(WHITE, x0, x1, 0.2, 1.7, [...cellar, ...doors], z, 0.5);
    p.wall(WHITE, x0, x1, 1.7, 5.95, [...ground, ...doors], z, 0.5);
    p.wall(YELLOW, x0, x1, 5.95, 10.5, first, z, 0.26);
    p.wall(YELLOW, x0, x1, 10.5, 17, second, z, 0.26);
    p.wall(YELLOW, x0, x1, 17, 19.1, low, z, 0.26);
    if (z) for (const [x, d] of [[M0, -1], [M1, 1]]) p.quad(WHITE, d < 0 ? [x, 0.2, 0] : [x, 0.2, z], d < 0 ? [x, 0.2, z] : [x, 0.2, 0], d < 0 ? [x, 19.6, z] : [x, 19.6, 0], d < 0 ? [x, 19.6, 0] : [x, 19.6, z]);
    const cut = [...cellar.map((w) => ({ ...w, w: 1.6 })), ...ground.map((w) => ({ ...w, w: 2, hi: 4.95 })), ...doors.map((w) => ({ ...w, w: 7.8, hi: 6 }))];
    bands(p, WHITE, x0, x1, 0.3, 5.45, z, 0.12, 0.53, cut, 0.07);
    const ends: Pt2[] = [[x0, z], [x1, z]];
    p.run(ends, [[0.12, 5.45], [0.18, 5.5], [0.18, 5.64], [0.28, 5.7], [0.3, 5.84], [0.34, 5.9]], WHITE);
    p.run(ends, [[0.35, 5.9], [0.35, 5.93], [0, 5.97]], LEAD);
    // cellar lights with hollow corners behind iron grilles
    cellar.forEach((w) => {
      p.flat('#17191b', w.x - 0.68, w.x + 0.68, w.lo, w.hi, z - 0.2);
      lattice(p, '#2b2e2f', w.x - 0.66, w.x + 0.66, w.lo, w.hi, z - 0.08, 7);
      for (const s of [-1, 1]) for (const [y, k] of [[w.lo, 1], [w.hi, -1]]) for (let i = 0; i < 6; i++) {
        const q = (j: number): V3 => { const a = (j / 6) * (Math.PI / 2); return [w.x + s * (0.68 - Math.cos(a) * 0.3), y + k * Math.sin(a) * 0.3, z]; };
        const t: V3[] = [[w.x + s * 0.68, y, z], q(i), q(i + 1)];
        p.tri(WHITE, t[0], t[s * k < 0 ? 1 : 2], t[s * k < 0 ? 2 : 1]);
      }
    });
    ground.forEach((w) => {
      p.pane(w, z - 0.24, FRAME, 2, 0, 0.09);
      p.surround(WHITE, w, z, 0.2, 0.16, 0.18);
      // flared key stones carry the cornice under the window above
      p.prism(WHITE, [[w.x - 0.2, 4.5], [w.x + 0.2, 4.5], [w.x + 0.32, 5.45], [w.x - 0.32, 5.45]], z, z + 0.34);
      p.arc(WHITE, w.x, 5.1, 0.07, 0.14, z + 0.34, z + 0.38, 0, Math.PI * 2, 14);
      for (const s of [-1, 1]) {
        const o: Pt2[] = [[w.x + s * 0.42, 4.6], [w.x + s * 0.9, 4.6], [w.x + s * 1.24, 5.45], [w.x + s * 0.56, 5.45]];
        p.prism(WHITE, s < 0 ? [o[1], o[0], o[3], o[2]] : o, z, z + 0.24);
      }
      const path: Pt2[] = [[w.x - 1.35, z], [w.x - 1.35, z + 0.12], [w.x + 1.35, z + 0.12], [w.x + 1.35, z]];
      p.run(path, [[0.1, 5.45], [0.18, 5.5], [0.18, 5.64], [0.28, 5.7], [0.3, 5.84], [0.34, 5.9]], WHITE);
      p.run(path, [[0.35, 5.9], [0.35, 5.935], [0, 5.98]], LEAD);
    });
    first.forEach((w) => mainFloor(p, w, z));
    second.forEach((w) => upperFloor(p, w, z));
    low.forEach((w) => {
      p.pane(w, z - 0.22, FRAME, 4, 2, 0.07, '#3c5a7c');
      p.surround(WHITE, w, z, 0.12, 0.08, 0);
    });
    // architrave, consoles in pairs between the low windows, deep cornice
    p.run(ends, [[0.3, 16.77], [0.34, 16.8], [0.34, 17.05], [0.4, 17.1], [0.4, 17.3], [0.5, 17.36], [0.52, 17.5], [0, 17.55]], WHITE);
    const gaps = PILASTERS.filter((x) => x > x0 && x < x1);
    for (const x of gaps) {
      p.box(WHITE, x - 0.72, x + 0.72, 17.55, 19.1, z, z + 0.08);
      for (const s of [-0.42, 0.42]) scroll(p, WHITE, x + s, 17.75, 19.05, z + 0.05, 0.6, 0.34);
    }
    p.dentils(WHITE, x0 + 0.05, x1 - 0.05, 18.8, 19.05, z, z + 0.42, 0.62, 0.26);
    const lift = z ? 0.3 : 0;
    p.run(ends, [[0.05, 19], [0.5, 19.06], [0.62, 19.14], [0.64, 19.3], [0.9, 19.36], [0.95, 19.5 + lift], [1.06, 19.6 + lift], [1.12, 19.74 + lift], [1.12, 19.8 + lift], [-0.5, 19.95 + lift]], [...Array(8).fill(WHITE), COPPER]);
  }
  PILASTERS.forEach((x) => giant(p, x, at(x), at(x) > 0));
  portal(p, mid);
  // brackets beside the middle window carry the arms
  p.box(WHITE, mid - 1.15, mid + 1.15, 9.45, 9.7, OUT, OUT + 0.3);
  for (const s of [-1, 1]) {
    p.box(WHITE, mid + s * 1.1 - 0.18, mid + s * 1.1 + 0.18, 6.95, 8.9, OUT, OUT + 0.18);
    p.box(WHITE, mid + s * 1.1 - 0.22, mid + s * 1.1 + 0.22, 8.72, 8.84, OUT, OUT + 0.26);
    scroll(p, WHITE, mid + s * 1.1, 8.9, 9.95, OUT, 0.4, 0.34);
    frame(p, WHITE, mid + s * 1.1 - 0.13, mid + s * 1.1 + 0.13, 8.22, 8.68, OUT + 0.18, 0.03, 0.03);
    for (const y of [8.27, 8.37, 8.47]) leaf(p, WHITE, mid + s * 1.1, y, OUT + 0.18, 0.15, 0.17, 0.05);
    scroll(p, WHITE, mid + s * 1.1, 7.94, 8.18, OUT + 0.16, 0.14, 0.3);
    husks(p, WHITE, mid + s * 1.1, 7.94, OUT + 0.19, 0.85, 0.15);
  }
  attic(p, len);
}

export function buildPalaisKinsky(): Part {
  const p = new Lean();
  const r = KINSKY_RING;
  const [a, b] = [r[7], r[0]];
  p.on(a, b, front);
  const inner = meets(along(a, b, AXES[3]), along(a, b, AXES[3], -30), KINSKY_COURTS[0]);
  block(p, {
    ring: r, courts: KINSKY_COURTS, faces: KINSKY, tile: (f, s) => (s > 0.12 ? TILE : undefined), flat: SHEET, wall: PLASTER, base: 15, parapet: [[[a, b], 1.1]],
    fronts: [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17],
    street: { wall: PLASTER, sash: '#ece9df', rows: [[1.8, 4.2, 1.2], [7, 9.4, 1.2], [11.8, 14.2, 1.2]], bay: 4 },
    yard: { wall: PLASTER, sash: '#ece9df', rows: [[1.8, 4.2, 1.3], [7, 9.4, 1.3], [11.8, 14.2, 1.3]], bay: 3.7, trim: WHITE },
    way: [along(a, b, AXES[3], OUT - 0.5), inner, 3, 5.4],
  });
  const ry = Math.atan2(a[1] - b[1], b[0] - a[0]);
  for (const s of [6, 15, 24.5]) {
    const [x, z] = along(a, b, s, -2.6);
    dormer(p, x, roofAt(KINSKY, x, z) - 0.2, z, ry, 1.2, 0.95, 1.8, WHITE, SHEET, 2, FRAME);
  }
  return p;
}
