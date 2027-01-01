import type { Pt2 } from '../../../types';
import { Part, type Mat, type Win } from '../../heroes/iconicKit';
import { rosette } from '../../heroes/ringOrnament';
import { consoles, crown, ground, upper, Y, type Spec } from './front';
import { fitted, mirrored, roughColumn, rustic, tablet, wedges, boss, hash, BRONZE, ZINC_DARK, type Style } from './parts';
import { coat, croucher, griffin, lying } from './carving';
import { bow, curl, head, spin } from './lean';
import { frieze, middle, NAMES, pylon, rear } from './shell';

/**
 * Middle of the entrance front: three doors between rough columns, a pair of tall columns on each side, the attic with the dedication.
 * After "NHM Wien Portal 2019", "Main entrance of the Naturhistorisches Museum", "Wien Museumsplatz Naturhistorisches Museum Mittelrisalit" and "KHM entrance".
 */

const DOOR = 4;
const FLOOR = 2.1;
const SPRING = 8.6;
const HEAD = SPRING + DOOR / 2;
const DARK = '#1c2123';
const PANE = 'warm#1c2123';

/** cast grille of rings with a flower in every second one, as in the doors */
function grille(p: Part, m: Mat, x0: number, x1: number, y0: number, y1: number, z: number, step = 0.2, keep: (x: number, y: number) => boolean = () => true) {
  const [nx, ny] = [Math.max(1, Math.round((x1 - x0) / step)), Math.max(1, Math.round((y1 - y0) / step))];
  const [w, h] = [(x1 - x0) / nx, (y1 - y0) / ny];
  p.detail(0.05, () => {
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
      const [x, y] = [x0 + (i + 0.5) * w, y0 + (j + 0.5) * h];
      if (!keep(x, y)) continue;
      const big = (i + j) % 2 === 0;
      const r = (big ? 0.5 : 0.32) * Math.min(w, h);
      const n = big ? 7 : 5;
      for (let k = 0; k < n; k++) {
        const [a, b] = [(k / n) * 2 * Math.PI, ((k + 1) / n) * 2 * Math.PI];
        const q = (t: number, f: number): [number, number, number] => [x + Math.cos(t) * r * f, y + Math.sin(t) * r * f, z];
        p.quad(m, q(a, 0.78), q(a, 1), q(b, 1), q(b, 0.78));
      }
      if (big) for (let k = 0; k < 4; k++) {
        const a = Math.PI / 4 + (k * Math.PI) / 2;
        const [c, s] = [Math.cos(a), Math.sin(a)];
        p.quad(m, [x + c * r - s * 0.012, y + s * r + c * 0.012, z], [x + c * r + s * 0.012, y + s * r - c * 0.012, z], [x + c * r * 1.6 + s * 0.012, y + s * r * 1.6 - c * 0.012, z], [x + c * r * 1.6 - s * 0.012, y + s * r * 1.6 + c * 0.012, z]);
        p.tri(m, [x, y, z + 0.02], [x + Math.cos(a - 0.5) * r * 0.55, y + Math.sin(a - 0.5) * r * 0.55, z], [x + Math.cos(a + 0.5) * r * 0.55, y + Math.sin(a + 0.5) * r * 0.55, z]);
      }
    }
  });
}

/** low knob on an upright face */
function stud(p: Part, m: Mat, x: number, y: number, z: number, r: number) {
  for (let i = 0; i < 6; i++) {
    const [a, b] = [(i / 6) * 2 * Math.PI, ((i + 1) / 6) * 2 * Math.PI];
    p.tri(m, [x, y, z + r * 0.7], [x + Math.cos(a) * r, y + Math.sin(a) * r, z], [x + Math.cos(b) * r, y + Math.sin(b) * r, z]);
  }
}

/** double door 4 m wide with studded frames, three bronze grilles in each leaf and a grille in the arch */
function door(p: Part, s: Style, x: number, arms: boolean) {
  const [z, wood, top] = [-0.85, '#6e3c22', SPRING - 0.55];
  const [l, r] = [x - DOOR / 2, x + DOOR / 2];
  // dark panes behind the grilles, lit from the vestibule at night
  p.flat(PANE, l, r, FLOOR, SPRING, z - 0.12);
  p.arc(PANE, x, SPRING, 0, DOOR / 2, z - 0.13, z - 0.12, 0, Math.PI, 14);
  const bronze = BRONZE;
  /** studs, a large flower and a small knob in turn */
  const studs = (a: Pt2, b: Pt2, f: number) => {
    const n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.21);
    p.detail(0.07, () => { for (let i = 0; i <= n; i++) stud(p, bronze, a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n, f, i % 2 ? 0.026 : 0.05); });
  };
  for (const k of [-1, 1]) {
    p.box(wood, x + k * (DOOR / 2 - 0.16) - 0.16, x + k * (DOOR / 2 - 0.16) + 0.16, FLOOR, SPRING - 0.5, z - 0.1, z + 0.14);
    studs([x + k * (DOOR / 2 - 0.16), FLOOR + 0.2], [x + k * (DOOR / 2 - 0.16), top - 0.1], z + 0.14);
    const [a, b] = k < 0 ? [l + 0.32, x - 0.01] : [x + 0.01, r - 0.32];
    const c = (a + b) / 2;
    const [ga, gb] = [c - 0.46, c + 0.46];
    const panels: Pt2[] = [[2.95, 4.85], [5.2, 6.1], [6.45, 7.85]];
    // rails and stiles round the grilles
    let y = FLOOR + 0.02;
    for (const [u, v] of [...panels, [top, top] as Pt2]) {
      p.box(wood, a, b, y, u, z - 0.1, z + 0.04);
      y = v;
    }
    for (const [u, v] of [[a, ga], [gb, b]]) p.box(wood, u, v, FLOOR + 0.02, top, z - 0.1, z + 0.05);
    panels.forEach(([u, v], i) => {
      p.surround('#804a2c', { x: c, w: gb - ga, lo: u, hi: v }, z + 0.03, 0.09, 0.06, 0);
      p.box('#804a2c', ga - 0.09, gb + 0.09, u - 0.09, u, z + 0.03, z + 0.09);
      if (i === 1) {
        for (const q of [0.36, 0.22]) p.arc(bronze, c, (u + v) / 2, q - 0.04, q, z - 0.03, z, 0, Math.PI * 2, 14);
        p.text(bronze, 'FJ', c, (u + v) / 2 - 0.12, 0.24, z - 0.03, 0.03);
        grille(p, bronze, ga, gb, u, v, z - 0.05, 0.15, (e, f) => Math.hypot(e - c, f - (u + v) / 2) > 0.38);
      } else grille(p, bronze, ga, gb, u, v, z - 0.03, 0.18);
    });
    studs([k < 0 ? b - 0.09 : a + 0.09, FLOOR + 0.2], [k < 0 ? b - 0.09 : a + 0.09, top - 0.1], z + 0.05);
    studs([a + 0.15, FLOOR + 0.25], [b - 0.15, FLOOR + 0.25], z + 0.05);
    // handle
    const h = k < 0 ? b - 0.24 : a + 0.24;
    p.limb('metal#b08a3c', [h, 3.75, z + 0.12], [h, 4.2, z + 0.12], 0.02, 0.02, 6);
    for (const v of [3.75, 4.2]) p.limb('metal#b08a3c', [h, v, z + 0.04], [h, v, z + 0.12], 0.016, 0.016, 5);
  }
  // strip that covers the joint of the leaves, moulded beam, lamps on it
  p.box('#5a2f1c', x - 0.05, x + 0.05, FLOOR, top, z + 0.04, z + 0.1);
  p.run([[l, z], [r, z]], [[0, top], [0.1, top + 0.03], [0.14, top + 0.12], [0.1, top + 0.18], [0.1, top + 0.36], [0.2, top + 0.42], [0.28, top + 0.52], [0, top + 0.56]], wood);
  p.box(wood, l, r, top, SPRING, z - 0.1, z);
  for (const k of [-1, 0, 1]) p.prism('#804a2c', [[x + k * 1.05 - 0.12, top + 0.27], [x + k * 1.05, top + 0.2], [x + k * 1.05 + 0.12, top + 0.27], [x + k * 1.05, top + 0.34]], z + 0.1, z + 0.13);
  for (const k of [-1, 1]) {
    p.limb('#8b9698', [x + k * 0.8, SPRING + 0.16, z + 0.3], [x + k * 0.78, SPRING + 0.44, z + 0.36], 0.07, 0.07, 10);
    p.limb('#8b9698', [x + k * 0.8, SPRING, z + 0.24], [x + k * 0.8, SPRING + 0.2, z + 0.3], 0.018, 0.018, 5);
    p.ball('lamp#fff1d8', [x + k * 0.8, SPRING + 0.15, z + 0.3], [0.06, 0.03, 0.06], 8);
  }
  p.arc(wood, x, SPRING, DOOR / 2 - 0.24, DOOR / 2, z - 0.1, z + 0.12, 0, Math.PI, 16);
  p.arc('#804a2c', x, SPRING, DOOR / 2 - 0.3, DOOR / 2 - 0.22, z - 0.1, z + 0.16, 0, Math.PI, 16);
  p.box(wood, x - DOOR / 2 + 0.2, x + DOOR / 2 - 0.2, SPRING, SPRING + 0.12, z - 0.1, z + 0.06);
  grille(p, bronze, x - 1.7, x + 1.7, SPRING + 0.12, SPRING + 1.72, z - 0.03, 0.19, (u, v) => Math.hypot(u - x, v - SPRING) < DOOR / 2 - 0.34 && (!arms || Math.hypot((u - x) / 1.9, v - SPRING - 0.7) > 0.55));
  if (arms) {
    // shield between two griffins
    coat(p, bronze, DARK, x, SPRING + 0.16, z, 1.16);
    const g = new Part();
    griffin(g, bronze, 0.95, 0.72, 0, 1.05);
    curl(g, bronze, 0.62, 0.24, 0, 0.13, -1, 0.05);
    curl(g, bronze, 1.42, 0.26, 0, 0.13, 1, 0.05);
    p.add(g, x, SPRING, z);
    p.add(mirrored(g), x, SPRING, z);
  }
}

/** ground floor between the pylons, x from 0 to 17.4 */
function porch(p: Part, s: Style) {
  const doors = middle.wins;
  const o = doors.map((x): Win => ({ x, w: DOOR, lo: FLOOR, hi: HEAD, arch: true }));
  p.wall(s.stone, 0, middle.len, -0.6, Y.ground, o, 0, 0.9);
  rustic(p, s, 0, middle.len, 3.9, SPRING - 0.5, 0, 0.1, 0.58, 1.2, o.map((w) => ({ ...w, w: DOOR + 0.02, arch: false })));
  rustic(p, s, 0, middle.len, SPRING, Y.ground, 0, 0.08, 0.58, 1.3, o.map((w) => ({ ...w, w: DOOR + 1.1, lo: SPRING, hi: SPRING + DOOR / 2 + 0.55 })));
  for (const x of [0.35, 5.7, 11.7, 17.05]) {
    const w = x < 1 || x > 17 ? 0.35 : 1;
    for (const [z, y0, y1] of [[0.02, SPRING - 0.5, SPRING]]) p.run([[x - w, z - 0.9], [x - w, z], [x + w, z], [x + w, z - 0.9]], [[0.01, y0], [0.05, y0 + 0.03], [0.05, y0 + 0.2], [0.09, y0 + 0.24], [0.17, y1 - 0.12], [0.17, y1], [-0.1, y1 + 0.01]], s.stone);
  }
  for (const x of [5.7, 11.7]) {
    // block under the column, drums above
    p.box(s.rough, x - 0.78, x + 0.78, -0.6, 3.4, 0, 1.13, false, 0.96);
    for (let i = 0; i < 4; i++) {
      const [a, b] = [1.45 + i * 0.49, 1.45 + (i + 1) * 0.49 - 0.03];
      boss(p, s.rough, x - 0.76, x + 0.76, a, b, 1.12, 0.09, 0.95 + 0.1 * hash(i, x));
      for (const k of [-1, 1]) p.on([x + k * 0.78, k > 0 ? 1.1 : 0.05], [x + k * 0.78, k > 0 ? 0.05 : 1.1], (q, l) => boss(q, s.rough, 0.02, l - 0.02, a, b, 0, 0.07));
    }
    p.run([[x - 0.78, 0], [x - 0.78, 1.13], [x + 0.78, 1.13], [x + 0.78, 0]], [[0, 3.38], [0.06, 3.42], [0.14, 3.56], [0.14, 3.72], [0.02, 3.79], [-0.5, 3.8]], s.stone);
    roughColumn(p, s, x, 0.42, 3.8, Y.ground, 0.54);
  }
  doors.forEach((x, i) => {
    door(p, s, x, i === 1);
    wedges(p, s, x, SPRING, DOOR / 2 + 0.02, DOOR / 2 + 0.52, 0.02, 0.1, 13);
    head(p, s.carved, x, HEAD + 0.46, 0.06, 0.95, i !== 1);
    for (const k of [-1, 1] as const) lying(p, s.carved, x + k * 1.42, HEAD + 0.42, 0.1, 0.86, k === 1 ? 1 : -1, 0.045);
  });
}

/** foot, tablet and bracket between the paired columns of the ground floor */
function group(p: Part, s: Style, front: boolean, name = '') {
  const x = pylon.len / 2;
  p.run([[x - 0.82, 0], [x - 0.82, 1.42], [x + 0.82, 1.42], [x + 0.82, 0]], [[0, -0.6], [0, 3.4], [0.05, 3.44], [0.05, 3.7], [-0.02, 3.78], [-0.5, 3.8]], s.stone);
  for (let i = 0; i < 4; i++) for (const k of [-1, 1]) {
    const m = i % 2 ? 0.2 : -0.2;
    boss(p, s.rough, k < 0 ? x - 0.8 : x + m + 0.015, k < 0 ? x + m - 0.015 : x + 0.8, 1.3 + i * 0.52, 1.3 + (i + 1) * 0.52 - 0.03, 1.42, 0.07, 0.95 + 0.1 * hash(i, k));
  }
  // pedestal as on the photograph of Asia: a panel between two balusters under a cornice
  const lap = (w: number, z: number): Pt2[] => [[x - w, 0], [x - w, z], [x + w, z], [x + w, 0]];
  p.run(lap(0.76, 1.34), [[0.06, 3.78], [0.06, 3.92], [0, 3.98], [-0.08, 4.04], [-0.3, 4.04]], s.stone);
  p.box(s.stone, x - 0.52, x + 0.52, 4.03, 4.62, 0, 1.2);
  p.surround(s.stone, { x, w: 0.82, lo: 4.12, hi: 4.55 }, 1.2, 0.04, 0.03, 0);
  p.box(s.stone, x - 0.45, x + 0.45, 4.08, 4.12, 1.2, 1.23);
  for (const k of [-1, 1]) for (const z of [1.12, 0.25]) spin(p, s.stone, [[0.07, 4.04], [0.07, 4.09], [0.04, 4.12], [0.07, 4.24], [0.035, 4.32], [0.05, 4.33], [0.035, 4.35], [0.07, 4.46], [0.04, 4.56], [0.07, 4.58], [0.07, 4.62]], x + k * 0.61, z, 6);
  p.run(lap(0.7, 1.26), [[-0.2, 4.62], [0, 4.62], [0.02, 4.72], [0.05, 4.74], [0.12, 4.88], [0.14, 4.94], [0, 5], [-0.7, 5]], s.stone);
  const rows = name.split('/');
  rows.forEach((l, i) => l && fitted(p, s.gold, l, x, 4.335 + ((rows.length - 1) / 2 - i) * 0.13 - (rows.length > 1 ? 0.045 : 0.065), rows.length > 1 ? 0.09 : 0.13, 1.2, 0.012, 0.72));
  p.box(s.stone, x - 0.62, x + 0.62, 4.99, 5.02, 0, 1.28);
  if (!front) return;
  tablet(p, s, x, 9.75, 0.08, 0.95, 1.5);
  p.box(s.stone, x - 0.75, x + 0.75, 10.72, 10.86, 0, 0.24);
}

/** figures and beasts between the consoles of the lower frieze */
function metopes(p: Part, s: Style, o: Spec) {
  const c = frieze(o).sort((a, b) => a[0] - b[0]);
  for (let i = 0; i + 1 < c.length; i++) {
    const w = c[i + 1][0] - c[i][0] - (c[i][1] + c[i + 1][1]) / 2;
    if (w < 0.5 || w > 1.8 || c[i][2] !== c[i + 1][2]) continue;
    const x = (c[i][0] + c[i][1] / 2 + c[i + 1][0] - c[i + 1][1] / 2) / 2;
    if (i % 3 === 0) rosette(p, s.carved, x, 12.42, c[i][2] + 0.01, 0.26, 0.09);
    else croucher(p, s.carved, x, 12.41, c[i][2], 0.82, i % 2 ? 1 : -1, i);
  }
}

/** attic over the entrance: dedication, four pedestals for the Victories, two crowned shields */
function attic(p: Part, s: Style) {
  const front: Pt2[] = [[-14.55, 17.2], [-8.8, 17.2], [-8.8, 15.95], [8.8, 15.95], [8.8, 17.2], [14.55, 17.2]];
  const ring: Pt2[] = [...front, [14.55, -14.6], [-14.55, -14.6]];
  p.run(ring, [[0.12, Y.roof], [0.12, Y.roof + 0.7], [0.02, Y.roof + 0.82], [0, Y.roof + 0.86], [0, 28.05], [0.06, 28.08], [0.06, 28.22], [0, 28.3], [0, 31.4], [0.05, 31.42], [0.05, 31.55], [0.3, 31.66], [0.34, 31.86], [0.38, 31.96]], s.wall, true);
  p.run(ring, [[0.4, 31.94], [0.4, 31.98], [-0.4, 32.04]], ZINC_DARK, true);
  p.volume(ring, 31, 32.03, s.roof, null);
  const [a, b, c] = s.lines;
  fitted(p, s.gold, a, 0, 30.4, 0.55, 15.955, 0.035, 15.6);
  fitted(p, s.gold, b, 0, 29.42, 0.55, 15.955, 0.035);
  fitted(p, s.gold, c, 0, 28.45, 0.5, 15.955, 0.035);
  for (const k of [-1, 1]) {
    const m = k * 11.65;
    // the outer blocks stand under the statues, the shield between them
    for (const u of [k * 9.68, k * 13.62]) {
      p.run([[u - 0.6, 16.6], [u - 0.6, 17.75], [u + 0.6, 17.75], [u + 0.6, 16.6]], [[0.1, Y.roof], [0.1, Y.roof + 0.7], [0.02, Y.roof + 0.82], [0, Y.roof + 0.86], [0, 28.5], [0.07, 28.6], [0.07, 28.78], [-0.02, 28.85], [-0.6, 28.86]], s.stone);
      p.box(s.stone, u - 0.6, u + 0.6, 28.8, 28.9, 16.6, 17.75);
    }
    coat(p, s.carved, s.ground, m, 28.25, 17.2, 2.95);
  }
}

export function centre(p: Part, s: Style) {
  const names = s.key === 'nhm' ? ['WILL. H. HARVEY', 'KOPERNIKUS', 'G. AGRIKOLA'] : ['', '', 'D. BRAMANTE'];
  p.on([-8.7, 15.3], [8.7, 15.3], (q) => {
    porch(q, s);
    const o = { ...middle, names };
    upper(q, s, o);
    crown(q, s, o, false);
    consoles(q, s, frieze(o));
    metopes(q, s, o);
    // initials of the emperor over the middle of each bay
    for (const x of middle.wins) for (const [i, ch] of ['F', 'J', 'I'].entries()) q.text(s.carved, ch, x + (i - 1) * 0.32, 25.05, 0.42, 0.98, 0.04);
  });
  const pair = (a: Pt2, b: Pt2, front: boolean, name = '', foot = '') => p.on(a, b, (q) => {
    const o: Spec = { ...pylon, returns: [Math.abs(a[0]) > Math.abs(b[0]), Math.abs(b[0]) > Math.abs(a[0])], tags: [name], back: !front };
    ground(q, s, o);
    group(q, s, front, foot);
    upper(q, s, o);
    crown(q, s, o, !front);
    consoles(q, s, frieze(o));
    metopes(q, s, o);
  });
  const nhm = s.key === 'nhm';
  pair([-14.6, 16.2], [-8.7, 16.2], true, nhm ? 'INSPIRATION/GESTÜTZT AUF/MATHEMATIK' : '', nhm ? 'EUROPA' : '');
  pair([8.7, 16.2], [14.6, 16.2], true, nhm ? 'FORSCHUNG/ENTSCHLEIERT/DIE NATUR' : 'EROS PSYCHE', nhm ? 'AMERIKA/UND/AUSTRALIEN' : '');
  const back = NAMES[s.key];
  pair([14.6, -55.2], [8.7, -55.2], false, back?.pylons[0], nhm ? 'ASIEN' : '');
  pair([-8.7, -55.2], [-14.6, -55.2], false, back?.pylons[1], nhm ? 'AFRIKA' : '');
  p.on([8.7, -54.6], [-8.7, -54.6], (q) => {
    const o = { ...rear, names: back?.middle, back: true };
    ground(q, s, o);
    upper(q, s, o);
    crown(q, s, o);
    consoles(q, s, frieze(o));
    metopes(q, s, o);
  });
  // inner sides of the pylons
  for (const k of [-1, 1]) for (const [v0, v1] of [[15.3, 16.2], [-55.2, -54.6]]) p.quad(s.wall, [k * 8.7, 0, k > 0 ? v0 : v1], [k * 8.7, 0, k > 0 ? v1 : v0], [k * 8.7, Y.beam, k > 0 ? v1 : v0], [k * 8.7, Y.beam, k > 0 ? v0 : v1]);
  attic(p, s);
}
