import type { BuildingRecord, Pt2 } from '../../types';
import { Part, type V3 } from './iconicKit';
import { rounded } from './ringOrnament';

/**
 * Würstelstand Bitzinger, Albertinaplatz (Schuberth und Schuberth 2008), OSM 'w202489567', after
 * reference/streets/heroes/albertina/shop-3…5, front-bitz-7 and front-bitz-8.
 */
const STEEL = 'metal#9c8d7c';
const LIGHT = 'metal#b3a594';
const DARK = 'metal#6d6156';
const JOINT = '#4b423a';
const GLASS = 'warm#7b8a84';
const CREAM = '#ece6d6';

const SCRIPT: Pt2[][] = [
  [[0.35, 2], [0, 0]], [[0.05, 1.75], [0.45, 2.05], [0.9, 2.05], [1.05, 1.7], [0.8, 1.25], [0.25, 1.05]],
  [[0.6, 1.12], [1, 0.95], [1.12, 0.5], [0.8, 0.08], [0.3, -0.05], [0, 0.2]],
  [[1.1, 0.3], [1.4, 1], [1.33, 0.25], [1.5, 0.03], [1.68, 0.25], [2, 1.75], [1.9, 0.3], [2.05, 0.03], [2.25, 0.8]], [[1.66, 1.15], [2.25, 1.22]], [[1.46, 1.4], [1.5, 1.5]],
  [[2.25, 0.85], [2.5, 1], [2.8, 0.92], [2.35, 0.1], [2.7, 0.1], [2.75, -0.35], [2.5, -0.7], [2.35, -0.45], [3, 0.25]],
  [[3, 0.25], [3.25, 1], [3.17, 0.25], [3.35, 0.03], [3.5, 0.4], [3.65, 1], [3.55, 0]], [[3.6, 0.4], [3.85, 0.95], [4.02, 0.8], [3.97, 0.2], [4.15, 0.05], [4.35, 0.4]], [[3.3, 1.4], [3.34, 1.5]],
  [[4.85, 0.9], [4.5, 0.95], [4.33, 0.45], [4.5, 0.05], [4.78, 0.35], [4.9, 1], [4.75, -0.4], [4.5, -0.72], [4.35, -0.45], [5.05, 0.3]],
  [[5.05, 0.3], [5.45, 0.65], [5.35, 1], [5.12, 0.65], [5.2, 0.1], [5.45, 0.05], [5.7, 0.5], [5.85, 1.05], [5.98, 0.85], [6.3, 0.95]],
];

/** shelves with bottles behind a pane */
function shelves(p: Part, x0: number, x1: number, rows: Pt2[], z: number) {
  rows.forEach(([y, h], r) => {
    p.box('#a69a88', x0, x1, y - 0.03, y, z, z + 0.05);
    for (let x = x0 + 0.06, i = 0; x < x1 - 0.06; x += 0.105, i++) {
      const k = (i * 7 + r * 5) % 11;
      if (k === 4) continue;
      const [t, c] = [h * (0.76 + (k % 3) * 0.1), x + 0.035];
      const glass = ['#3f5a34', '#8a4a22', '#c08a3a', '#2d3b2c', '#7a3026', '#cdbf9a'][k % 6];
      p.lathe(glass, [[0.033, y], [0.033, y + t * 0.56], [0.027, y + t * 0.66], [0.013, y + t * 0.76], [0.012, y + t]], c, z + 0.034, 5, -Math.PI / 2, Math.PI / 2);
      p.lathe(k % 2 ? '#e6dcc2' : '#c9b06a', [[0.0342, y + t * 0.16], [0.0342, y + t * 0.42]], c, z + 0.034, 5, -Math.PI / 2, Math.PI / 2);
    }
  });
}

/** steel base: panels with open joints on a set-back plinth, worktop */
function base(p: Part, len: number, n: number, slots: number[]) {
  p.flat(JOINT, 0.12, len - 0.12, 0, 0.16, -0.14);
  p.flat(JOINT, 0, len, 0.14, 1.08, -0.02);
  for (let i = 0; i < n; i++) {
    const [a, b] = [(i * len) / n + 0.012, ((i + 1) * len) / n - 0.012];
    p.box(STEEL, a, b, 0.16, 1.07, -0.02, 0);
    if (slots.includes(i)) for (const s of [0.28, 0.72]) {
      const c = a + (b - a) * s;
      p.box(LIGHT, c - 0.17, c + 0.17, 0.76, 0.95, 0, 0.012);
      p.flat('#1d1a18', c - 0.14, c + 0.14, 0.79, 0.92, 0.016);
    }
  }
}

function awning(p: Part, x0: number, x1: number) {
  const [y, d, drop] = [2.46, 0.95, 0.12];
  const top: V3[] = [[x0, y, 0], [x1, y, 0], [x1, y - drop, d], [x0, y - drop, d]];
  p.quad('#dcdad2', top[3], top[2], top[1], top[0]);
  p.quad('#a5a298', top[0], top[1], top[2], top[3]);
  p.box('#c9c6bd', x0, x1, y - drop - 0.06, y - drop + 0.02, d - 0.03, d + 0.02, true);
  for (const x of [x0 + 0.1, x1 - 0.1]) p.limb(DARK, [x, y - 0.35, 0], [x, y - drop, d - 0.1], 0.018, 0.018, 4);
}

function grille(p: Part, x0: number, x1: number, y0: number, y1: number) {
  p.box('#2a2622', x0, x1, y0, y1, 0, 0.01);
  for (let y = y0; y < y1; y += 0.075) p.box(DARK, x0, x1, y, y + 0.035, 0.01, 0.05);
}

/** champagne bottle with foil and label, h high */
function champagne(p: Part, x: number, y: number, z: number, h: number) {
  const at = (l: Pt2[]) => l.map(([r, v]): Pt2 => [r * h, y + v * h]);
  p.lathe('glass#1f3b26', at([[0.13, 0], [0.142, 0.015], [0.142, 0.42], [0.135, 0.5], [0.11, 0.57], [0.075, 0.64], [0.055, 0.7]]), x, z, 24);
  p.lathe('metal#b9b4a4', at([[0.06, 0.69], [0.052, 0.8], [0.048, 0.9], [0.058, 0.905], [0.06, 0.94], [0.045, 0.985], [0, 1]]), x, z, 24);
  p.lathe('#ece6d4', at([[0.145, 0.12], [0.145, 0.34]]), x, z, 24);
  p.lathe('metal#c9a24a', at([[0.147, 0.27], [0.147, 0.3]]), x, z, 24);
}

function table(p: Part, x: number, z: number, ry: number) {
  const q = new Part();
  q.box(LIGHT, -0.48, 0.48, 1.06, 1.11, -0.32, 0.32, true);
  q.box(DARK, -0.36, 0.36, 0.3, 1, -0.24, 0.24, true);
  for (const s of [-1, 1]) {
    q.box('#262220', s * 0.17 - 0.12, s * 0.17 + 0.12, 0.72, 0.92, 0.24, 0.25);
    q.box(DARK, s * 0.42 - 0.02, s * 0.42 + 0.02, 0, 1.06, -0.28, 0.28, true);
  }
  p.add(q, x, 0, z, ry);
}

export function buildBitzinger(b: BuildingRecord): Part {
  const [o0, o1, o2, o3]: Pt2[] = b.outer;
  const W = Math.hypot(o1[0] - o0[0], o1[1] - o0[1]);
  const D = Math.hypot(o2[0] - o1[0], o2[1] - o1[1]);
  const [hx, hz] = [W / 2, D / 2];
  const p = new Part();
  // counter to the +x side, the Albertina on the -z side
  const [NE, SE, NW, SW]: Pt2[] = [[hx, -hz], [hx, hz], [-hx, -hz], [-hx, hz]];
  const lip: Array<[Pt2, Pt2, number, number[]]> = [[SE, NE, 5, [0]], [NE, NW, 4, [1]], [NW, SW, 4, []], [SW, SE, 4, [2]]];
  for (const [u, v, n, slots] of lip) p.on(u, v, (q, l) => base(q, l, n, slots));
  p.box(LIGHT, -hx - 0.03, hx + 0.03, 1.07, 1.12, -hz - 0.03, hz + 0.03, true);

  // counter: glazing between a glass corner and the steel corner, sign box above
  const inset = 0.2;
  p.on([hx - inset, hz - inset], [hx - inset, -hz + inset], (q, l) => {
    const s = l - 0.85;
    q.flat(GLASS, 0, s, 1.12, 2.45, 0, 0.8);
    q.flat('warm#8c7a5c', 0.95, 2, 1.12, 2.45, 0.01);
    shelves(q, 1.05, 1.9, [[1.75, 0.26], [2.1, 0.26]], 0.02);
    q.box('#c9c3b6', 0.98, 1.98, 1.12, 1.4, 0.02, 0.06);
    shelves(q, 0.1, 0.85, [[1.15, 0.2]], 0.02);
    q.box('#eceae2', 2.12, 2.6, 1.72, 2.3, 0.01, 0.03);
    for (const x of [0, 0.92, 2.03, s - 0.03]) q.box(LIGHT, x, x + 0.035, 1.12, 2.45, 0, 0.05);
    q.box(STEEL, s, l + 0.02, 1.12, 3.28, -0.2, 0.05);
    q.flat(STEEL, 0, s, 2.45, 3.28, 0);
    const [a, e] = [-0.12, s + 0.05];
    q.box(STEEL, a, e, 2.42, 3.1, 0, 0.42, true);
    ['WÜRSTEL', 'BOSNA', 'HOT DOG'].forEach((w, i) => {
      const [x0, x1] = [a + ((e - a) * i) / 3, a + ((e - a) * (i + 1)) / 3];
      if (i) q.flat(JOINT, x0 - 0.008, x0 + 0.008, 2.42, 3.1, 0.425);
      q.text('glow#f0b440', w, (x0 + x1) / 2, 2.68, 0.18, 0.42, 0.012, 6);
    });
    q.box('glow#ffe0a0', 0.3, s - 0.3, 3.18, 3.22, 0.5, 0.62, true);
    // menu screen folded round the corner
    q.box(CREAM, s - 0.75, l + 0.12, 1.5, 2.02, 0.05, 0.2, true);
    q.flat('glow#9cc6b2', s - 0.42, l + 0.02, 1.57, 1.95, 0.205);
    for (let y = 1.63; y < 1.92; y += 0.055) for (const x of [s - 0.36, s + 0.06, s + 0.5]) q.box('#4d6f62', x, x + 0.26, y, y + 0.018, 0.205, 0.208);
    q.flat('#3a4a5c', s - 0.68, s - 0.5, 1.78, 1.92, 0.205);
    q.flat('#1f2326', s - 0.68, s - 0.5, 1.58, 1.72, 0.205);
  });
  // chilled display in the base
  p.on(SE, NE, (q) => {
    q.box(LIGHT, 2.5, 3.36, 0.42, 1.02, 0, 0.02);
    q.flat('warm#5a5a50', 2.54, 3.32, 0.46, 0.98, 0.024);
    shelves(q, 2.56, 3.3, [[0.5, 0.36]], 0.026);
  });

  // long sides: window with awning, louvres in the head
  const side = (u: Pt2, v: Pt2, flip: boolean) => p.on(u, v, (q, l) => {
    const at = (x: number, w: number): Pt2 => (flip ? [l - x - w, l - x] : [x, x + w]);
    q.flat(STEEL, 0, l, 1.12, 3.28, 0);
    for (let i = 1; i < 5; i++) q.flat(JOINT, (i * l) / 5 - 0.007, (i * l) / 5 + 0.007, 2.5, 3.28, 0.005);
    const [a, e] = at(0.75, 2.6);
    q.flat(GLASS, a, e, 1.14, 2.42, 0.012);
    shelves(q, a + 0.1, e - 0.1, [[1.18, 0.24], [1.62, 0.26], [2.02, 0.26]], 0.014);
    for (const x of [a, (a + e) / 2, e - 0.04]) q.box(LIGHT, x, x + 0.04, 1.14, 2.42, 0.01, 0.07);
    const [g, h] = at(0.1, 0.5);
    grille(q, g, h, 2.72, 3.12);
    const [r, t] = at(0.6, 2.95);
    awning(q, r, t);
  });
  const k = 0.16;
  side([hx - k, -hz + k], [-hx + k, -hz + k], false);
  side([-hx + k, hz - k], [hx - k, hz - k], true);
  p.on([hx - k, -hz + k], [-hx + k, -hz + k], (q) => {
    q.box(CREAM, -0.08, 0.62, 1.5, 2.02, 0, 0.17, true);
    q.flat('glow#3f6f62', 0, 0.54, 1.58, 1.94, 0.175);
  });

  // back: brass door leaf and a serving hatch
  p.on([-hx + k, -hz + k], [-hx + k, hz - k], (q, l) => {
    q.flat(DARK, 0, l, 1.12, 3.28, 0);
    q.box(DARK, 0.35, 1.72, 0.16, 2.4, 0, 0.2);
    q.box('metal#8f7840', 0.42, 1.03, 0.2, 2, 0.2, 0.26);
    q.box('metal#a08848', 1.05, 1.66, 0.2, 2, 0.2, 0.26);
    q.box('#2b2622', 1.56, 1.6, 0.9, 1.3, 0.26, 0.3);
    q.flat('warm#7d6a4c', 2.05, l - 0.25, 1.14, 2.42, 0.012);
    shelves(q, 2.15, l - 0.35, [[1.62, 0.26], [2.02, 0.28]], 0.014);
    q.box(LIGHT, 2, l - 0.1, 1.2, 1.24, 0, 0.3, true);
    for (const x of [2.05, (2.05 + l - 0.25) / 2, l - 0.29]) q.box(LIGHT, x, x + 0.04, 1.14, 2.42, 0.01, 0.07);
    grille(q, 0.4, 1, 2.75, 3.1);
    grille(q, l - 1.1, l - 0.45, 2.75, 3.1);
  });

  // thin roof reaching far out over the counter, lawn on a raised tray
  const [x0, x1, z0, z1] = [-hx - 0.55, hx + 1.35, -hz - 0.55, hz + 0.95];
  const edge: Pt2[] = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  const body: Pt2[] = [NW, NE, SE, SW];
  edge.forEach((a, i) => {
    const e = edge[(i + 1) % 4];
    const [u, v] = [body[i], body[(i + 1) % 4]];
    p.quad(DARK, [a[0], 3.4, a[1]], [u[0], 3.24, u[1]], [v[0], 3.24, v[1]], [e[0], 3.4, e[1]]);
    p.quad(DARK, [a[0], 3.4, a[1]], [e[0], 3.4, e[1]], [v[0], 3.24, v[1]], [u[0], 3.24, u[1]]);
  });
  p.box(LIGHT, x0, x1, 3.39, 3.47, z0, z1, true);
  const [tx0, tx1, tz0, tz1] = [x0 + 0.35, hx + 0.55, z0 + 0.35, z1 - 0.5];
  p.box('#5d4736', tx0, tx1, 3.47, 3.72, tz0, tz1, true);
  p.box('#6f9a3c', tx0 - 0.03, tx1 + 0.03, 3.72, 3.8, tz0 - 0.03, tz1 + 0.03, true);
  for (let i = 0; i < 500; i++) {
    const [u, v, w] = [(i * 0.618) % 1, (i * 0.381 + 0.13) % 1, (i * 0.7549) % 1];
    const [x, z, a] = [tx0 + u * (tx1 - tx0), tz0 + v * (tz1 - tz0), w * 6.3];
    const [dx, dz] = [Math.cos(a), Math.sin(a)];
    p.tri(['#7fab47', '#628b34', '#8fb655'][i % 3], [x - dx * 0.02, 3.8, z - dz * 0.02], [x + dx * 0.02, 3.8, z + dz * 0.02], [x - dz * 0.03, 3.87 + 0.05 * w, z + dx * 0.03]);
  }
  champagne(p, hx - 0.25, 3.8, -hz * 0.35 + 1.15, 1.1);

  // neon script on a rail along the edge above the counter
  const c = 0.42;
  p.on([x1 - 0.12, z1 - 0.1], [x1 - 0.12, z0], (q) => {
    for (const line of SCRIPT.map((l) => rounded(l, false))) line.slice(1).forEach((e, i) => q.limb('glow#f4f3ee', [line[i][0] * c, 3.95 + line[i][1] * c, 0], [e[0] * c, 3.95 + e[1] * c, 0], 0.025, 0.025, 6));
    q.box(DARK, 0, 2.65, 3.86, 3.885, -0.03, -0.01, true);
    for (const x of [0.15, 1.3, 2.5]) q.box(DARK, x, x + 0.03, 3.47, 4.35, -0.04, -0.01, true);
  });

  table(p, -hx + 0.9, -hz - 1.55, 0);
  table(p, 0.4, hz + 1.6, Math.PI);

  const whole = new Part();
  whole.add(p, (o0[0] + o1[0] + o2[0] + o3[0]) / 4, 0.2, (o0[1] + o1[1] + o2[1] + o3[1]) / 4, -Math.atan2(o1[1] - o0[1], o1[0] - o0[0]));
  return whole;
}
