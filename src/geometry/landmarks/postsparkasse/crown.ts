import type { Pt2 } from '../../../types';
import { type Mat, type Part, type V3 } from '../../heroes/iconicKit';
import { along } from '../../heroes/palaceKit';
import { FRONT } from './plan';
import { bolt, pick, STUD, stud } from './wall';

const SLAB: Mat[] = ['#e1dfd8', '#d9d9d4', '#cfc6b0', '#e4e2db', '#d2cfc6', '#dcdad2'];
const SHEET: Mat = '#413b37';

/** block faced with slabs on all four sides, two bolts to each slab */
function slabbed(p: Part, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, h = 0.95, seed = 0) {
  p.box('#a9a79f', x0 + 0.01, x1 - 0.01, y0, y1 - 0.005, z0 + 0.01, z1 - 0.01, true);
  const sides: [Pt2, Pt2][] = [[[x0, z1], [x1, z1]], [[x1, z1], [x1, z0]], [[x1, z0], [x0, z0]], [[x0, z0], [x0, z1]]];
  sides.forEach(([a, b], i) => p.on(a, b, (q, len) => {
    const [n, m] = [Math.max(1, Math.round(len / 0.55)), Math.max(1, Math.round((y1 - y0) / h))];
    for (let j = 0; j < n; j++) for (let k = 0; k < m; k++) {
      const [l, r] = [(j * len) / n, ((j + 1) * len) / n];
      const [u, v] = [y0 + (k * (y1 - y0)) / m, y0 + ((k + 1) * (y1 - y0)) / m];
      q.flat(SLAB[Math.floor(pick(j + i * 5 + seed, k * 3.1 + x0) * SLAB.length)], l + 0.004, r - 0.004, u + 0.004, v - 0.004, 0);
      if (v - u > 0.3) for (const t of [0.2, 0.8]) bolt(q, (l + r) / 2, u + t * (v - u), 0);
      else bolt(q, (l + r) / 2, (u + v) / 2, 0);
    }
  }));
  p.up('#8f8d86', [x0, y1, z0], [x1, y1, z0], [x1, y1, z1]);
  p.up('#8f8d86', [x0, y1, z0], [x1, y1, z1], [x0, y1, z1]);
}
const lid = (p: Part, x0: number, x1: number, y: number, z0: number, z1: number) => p.box(SHEET, x0 - 0.05, x1 + 0.05, y, y + 0.05, z0 - 0.05, z1 + 0.05, true);

/** wreath of aluminium with bands round it, two ribbons hang through it */
function wreath(p: Part, x: number, y: number, z: number, r: number) {
  const n = 22;
  const at = (i: number): V3 => [x + Math.cos((i * 2 * Math.PI) / n) * r, y + Math.sin((i * 2 * Math.PI) / n) * r, z];
  for (let i = 0; i < n; i++) {
    p.limb(STUD, at(i), at(i + 1), 0.15, 0.125, 8);
    if (i % 4 === 1) p.limb('metal#6d6e6e', at(i + 0.3), at(i + 0.7), 0.17, 0.17, 8);
  }
  p.box('metal#6f6f6b', x - 0.13, x + 0.13, y - 0.02, y + 0.55, z - 0.3, z + 0.12);
  for (const s of [-1, 1]) {
    const u = x + s * 0.24;
    let h = y + 0.3;
    for (let k = 0; k < 8; k++, h -= 0.17) p.limb(STUD, [u, h, z + 0.16], [u, h - 0.17, z + 0.16], 0.085, 0.1, 7);
    p.ball(STUD, [u, h, z + 0.16], 0.1, 7);
  }
}

/** attic with the name of the bank, stepped walls behind the two winged women, and the wall with six wreaths behind it all */
export function crown(p: Part) {
  const [a, b] = FRONT;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  p.on(along(a, b, l / 2), along(a, b, l), (q) => {
    const [base, z] = [25.75, -0.85];
    // the name, under a heavy cornice of dark sheet
    const e = 9;
    slabbed(q, -e, e, base, 28.15, z - 0.6, z, 2.3, 3);
    for (let i = 0; i < 33; i++) bolt(q, -8.75 + i * 0.547, 27.98, z);
    q.text('#6b6f70', '\u00d6STERR. POSTSPARKASSE:'.replace('\u00d6', 'O').replace(':', ''), 0, 26.98, 0.72, z, 0.07, 7.6, true);
    letterDots(q, z);
    const o: Pt2[] = [[0, 28.12], [0.1, 28.14], [0.12, 28.22], [0.3, 28.3], [0.32, 28.4], [0.42, 28.42], [0.42, 28.62], [0.36, 28.7], [-0.7, 28.72], [-0.7, 28.1]];
    q.run([[-e - 0.1, z], [e + 0.1, z]], o, ['#c4bba6', '#bdb49f', '#c9c0ab', SHEET, SHEET, '#383431', '#4a4541', '#57524d', SHEET]);
    for (let i = 0; i < 74; i++) stud(q, -9.0 + i * 0.247, 28.52, z + 0.42, 0.18, 0.11, 0.05, '#5a5551');
    for (const s of [-1, 1]) {
      const at = (u: number, v: number): [number, number] => (s > 0 ? [u, v] : [-v, -u]);
      const zz = z + 0.32;
      // stepped parapet falling towards the name, small scrolls under each edge
      const steps: [number, number, number][] = [[9.05, 9.5, 27.2], [9.5, 10.25, 27.55], [10.25, 11, 27.85], [11, 13.35, 28.1]];
      for (const [u, v, h] of steps) {
        const [x0, x1] = at(u, v);
        slabbed(q, x0, x1, base, h, z - 0.3, zz, 3, u);
        lid(q, x0, x1, h, z - 0.3, zz);
      }
      for (const [u, h] of [[9.85, 27.55], [10.6, 27.85], [11.2, 28.1], [11.85, 28.1], [12.5, 28.1], [13.15, 28.1]]) {
        const x = s * u;
        for (let k = 0; k < 6; k++) q.box('#a7a090', x - 0.15 + k * 0.05, x - 0.105 + k * 0.05, h - 0.26, h - 0.04, zz, zz + 0.05);
        q.box('#b3ac9c', x - 0.16, x + 0.16, h - 0.24, h - 0.02, zz, zz + 0.035);
      }
      // higher wall behind them, with one round corner
      const [x0, x1] = at(9, 11.9);
      slabbed(q, x0, x1, base, 28.55, z - 0.6, z - 0.3, 1, 5);
      lid(q, x0, x1, 28.55, z - 0.6, z - 0.3);
      // low block that carries the figure, tall slab of its wing
      const [g0, g1] = at(13.35, l / 2 - 0.55);
      slabbed(q, g0, g1, base, 26.0, z - 0.5, zz, 0.3, 9);
      lid(q, g0, g1, 26.0, z - 0.5, zz);
      const [f0, f1] = at(13.35, l / 2 - 0.9);
      slabbed(q, f0, f1, base, 28.35, z - 1.1, z - 0.5, 1.2, 8);
      lid(q, f0, f1, 28.35, z - 1.1, z - 0.5);
    }
  });

  // wall with an open top on the roof
  p.on([819.98, -419.5], [819.98, -444.2], (q, len) => {
    const [y, d] = [28.1, 1.5];
    const c = len / 2;
    const beam = 35.5;
    for (const s of [-1, 1]) {
      const x = c + s * (c - 0.8);
      slabbed(q, x - 0.8, x + 0.8, y, 35.62, -d, 0.1, 0.94, s);
      lid(q, x - 0.8, x + 0.8, 35.62, -d, 0.1);
      slabbed(q, x - 0.72, x + 0.72, 35.67, 37.1, -d + 0.08, 0.02, 0.7, s + 4);
      lid(q, x - 0.72, x + 0.72, 37.1, -d + 0.08, 0.02);
      slabbed(q, x - 0.62, x + 0.62, 37.15, 37.95, -d + 0.18, -0.08, 0.8, s + 7);
      lid(q, x - 0.62, x + 0.62, 37.95, -d + 0.18, -0.08);
      for (let i = 0; i < 3; i++) for (const h of [34.75, 35.2]) stud(q, x - 0.52 + i * 0.52, h, 0.1, 0.44, 0.14, 0.09);
      // solid field between pylon and the first pair of posts
      const [u, v] = s > 0 ? [c + 9.3, x - 0.8] : [x + 0.8, c - 9.3];
      slabbed(q, u, v, y, beam, -0.9, 0, 0.94, s + 2);
      lid(q, u, v, beam, -0.9, 0);
      for (let i = 0; i < 3; i++) for (const h of [34.75, 35.12]) stud(q, u + ((i + 0.5) * (v - u)) / 3, h, 0, ((v - u) / 3) * 0.84, 0.13, 0.09);
    }
    // wall that carries the posts; from the street only the open strip above it is seen
    slabbed(q, c - 9.3, c + 9.3, y, 34.1, -0.75, -0.12, 0.95, 30);
    lid(q, c - 9.25, c + 9.25, 34.1, -0.75, -0.12);
    for (let i = 0; i < 6; i++) {
      const x = c + (i - 2.5) * 3.42;
      for (const s of [-1, 1]) {
        const u = x + s * 0.56;
        slabbed(q, u - 0.24, u + 0.24, 33.9, 35.75, -0.95, 0.06, 0.95, i);
        lid(q, u - 0.24, u + 0.24, 35.75, -0.95, 0.06);
        q.curve(() => {
          const o: Pt2[] = [[0.02, 35.8], [0.05, 35.95], [0, 36.1], [-0.2, 36.17], [-0.7, 36.17], [-0.9, 36.08], [-0.92, 35.8]];
          for (let j = 0; j + 1 < o.length; j++) q.quad('#aaa393', [u - 0.22, o[j][1], o[j][0]], [u + 0.22, o[j][1], o[j][0]], [u + 0.22, o[j + 1][1], o[j + 1][0]], [u - 0.22, o[j + 1][1], o[j + 1][0]]);
          for (const t of [-1, 1]) for (let j = 1; j + 1 < o.length; j++) {
            const g = [o[0], o[j], o[j + 1]].map(([w, h]): V3 => [u + t * 0.22, h, w]);
            if (t > 0) q.tri('#a29b8b', g[0], g[1], g[2]);
            else q.tri('#a29b8b', g[0], g[2], g[1]);
          }
        });
      }
      slabbed(q, x - 0.32, x + 0.32, beam - 0.62, beam, -0.85, -0.1, 0.62, i + 9);
      wreath(q, x, 35.15, 0.24, 0.52);
      q.limb('#8b8d8d', [x + 0.1, 36, -0.5], [x + 0.1, 38, -0.5], 0.012, 0.006, 4);
      if (i < 5) {
        slabbed(q, x + 0.8, x + 2.62, beam - 0.62, beam, -0.8, -0.05, 0.62, i + 20);
        lid(q, x + 0.85, x + 2.57, beam, -0.8, -0.05);
      }
    }
  });
}

/** the two dots of the first letter: that glyph is missing in the common alphabet */
function letterDots(p: Part, z: number) {
  // width of the word as `text` sets it: a letter and its gap are (width + 2.6) units wide
  const wide: Record<string, number> = { O: 5.8, S: 4.8, T: 5, E: 4.4, R: 4.9, '.': 1, ' ': 2.4, P: 4.8, A: 5.4, K: 5 };
  const word = 'OSTERR. POSTSPARKASSE';
  const unit = (0.72 / 7) * 0.86;
  const all = [...word].reduce((s, c) => s + wide[c] + 2.6, 0) - 2.6;
  const x = (-all / 2) * unit;
  for (const u of [1.7, 4.1]) p.box('#6b6f70', x + (u - 0.45) * unit, x + (u + 0.45) * unit, 27.79, 27.88, z, z + 0.07);
  for (const v of [27.1, 27.45]) p.box('#6b6f70', -x + 0.18, -x + 0.28, v, v + 0.1, z, z + 0.07);
}
