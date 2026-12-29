import type { Pt2 } from '../../../types';
import { Part, type Win } from '../../heroes/iconicKit';
import { drawnFigure, shape } from '../../heroes/ringOrnament';
import { hash, slabFace, wedges, ZINC_DARK, type Style } from './parts';
import { light } from './front';
import { bead, bow, drape, head, rail, teeth } from './lean';
import { COURTS } from './shell';

/** The two courts: grey rough render below, blind frames with painted figures and square reliefs above. After "Kunsthistorisches Museum Wien, Innenhof". */

const TRIM = '#cbc1a8';
const ROUGH = '#a69d8b';

function bay(p: Part, s: Style, x: number, w: number, i: number, open: boolean) {
  const o: Win = { x, w: 2.1, lo: 5.4, hi: 10.2, arch: true };
  const b: Win = { x, w: 1.7, lo: 1.5, hi: 3.3 };
  const top = 13.6;
  p.wall(ROUGH, x - w / 2, x + w / 2, 0, 4.5, [b], 0, 0.4);
  p.wall(ROUGH, x - w / 2, x + w / 2, 4.5, 12, [o], 0, 0.45);
  p.pane(b, -0.3, s.wood, 2, 2, 0.08, s.pane);
  light(p, s, o, -0.35, 4, 0.09);
  rail(p, TRIM, x - 1.02, x + 1.02, 5.4, 0.8, -0.06, 0.42, 0.18);
  for (let r = 0; r < 12; r++) {
    const [y0, y1] = [r < 4 ? 1.2 + r * 0.8 : 4.95 + (r - 4) * 0.84, r < 4 ? 1.2 + (r + 1) * 0.8 : 4.95 + (r - 3) * 0.84];
    const cut = r < 4 ? (y1 > b.lo && y0 < b.hi ? 0.95 : 0) : y0 < 9.15 ? 1.12 : 1.72;
    for (const k of [-1, 1]) {
      const [a, e] = [cut, w / 2];
      const n = 1;
      for (let j = 0; j < n; j++) {
        const [f, g] = [a + ((e - a) * j) / n, a + ((e - a) * (j + 1)) / n].map((q) => x + k * q).sort((q, t) => q - t);
        slabFace(p, ROUGH, f + 0.02, g - 0.02, y0 + 0.02, y1 - 0.02, 0, 0.06, 0.94 + 0.1 * hash(r, f));
      }
    }
  }
  p.box(TRIM, x - w / 2, x + w / 2, 4.42, 4.95, 0, 0.16);
  for (const k of [-1, 1]) p.box(TRIM, Math.min(x + k * 1.05, x + (k * w) / 2), Math.max(x + k * 1.05, x + (k * w) / 2), 8.85, 9.15, 0, 0.16);
  wedges(p, { ...s, rough: ROUGH }, x, 9.15, 1.08, 1.7, 0.02, 0.07, 9);
  p.box(TRIM, x - 0.17, x + 0.17, 10.15, 10.95, 0, 0.2);
  // fluted consoles under the sloping lead of the lower cornice
  for (let k = 0; k < 4; k++) {
    const X = x + ((k + 0.5) / 4 - 0.5) * w;
    p.box(TRIM, X - 0.24, X + 0.24, 12.1, 12.85, 0, 0.12);
    for (const t of [-1, 0, 1]) p.box(TRIM, X + t * 0.15 - 0.045, X + t * 0.15 + 0.045, 12.14, 12.8, 0.12, 0.17);
    p.box(TRIM, X - 0.27, X + 0.27, 12.85, 12.98, 0, 0.42);
  }
  // main floor: rough piers, plastered field with a round arch, frame and gable
  p.flat(TRIM, x - w / 2, x + w / 2, 12, 26.8, 0);
  for (let r = 0; r < 14; r++) for (const k of [-1, 1]) {
    const y = top + 0.9 + r * 0.8;
    if (y > 24.8 || (y > 19.6 && y < 20.4)) continue;
    const [a, e] = [x + k * 1.85, x + (k * w) / 2].sort((q, t) => q - t);
    slabFace(p, ROUGH, a + 0.02, e - 0.01, y + 0.02, y + 0.78, 0, 0.07, 0.94 + 0.1 * hash(r, a));
  }
  p.box(TRIM, x - w / 2, x + w / 2, top + 0.45, top + 0.75, 0, 0.12);
  p.box(TRIM, x - w / 2, x + w / 2, 20, 20.35, 0, 0.12);
  const spring = 18.9;
  p.arc('#b7a088', x, spring, 0, 1.2, 0, 0.02, 0, Math.PI, 10);
  bow(p, TRIM, x, spring, [[1.2, 0], [1.2, 0.12], [1.5, 0.12], [1.5, 0]], 0, 10);
  p.box(TRIM, x - 0.14, x + 0.14, spring + 1.1, spring + 1.65, 0, 0.24);
  for (const k of [-1, 1]) {
    p.box(TRIM, x + k * 1.35 - 0.15, x + k * 1.35 + 0.15, top + 0.75, spring, 0, 0.1);
    p.box('#d8c9ae', x + k * 1.03 - 0.17, x + k * 1.03 + 0.17, top + 0.9, spring - 0.1, 0, 0.02);
    bead(p, TRIM, x + k * 1.62, 19.72, 0, 0.2, 0.2, 0.1);
  }
  const g: Win = { x, w: 1.24, lo: top + 1.1, hi: 17.6 };
  p.surround(TRIM, g, 0.02, 0.22, 0.12, 0.2);
  p.hood(TRIM, x, 0.98, 17.95, 0, 1, 0.42, 0.52);
  if (open) p.pane(g, 0.03, s.wood, 2, 3, 0.08, s.pane);
  else {
    // figure painted in browns on the blind window
    p.box('#a27f63', x - 0.62, x + 0.62, g.lo, g.hi, 0, 0.02);
    shape(p, '#b8987a', Array.from({ length: 12 }, (_, k): Pt2 => [x + Math.cos((k / 6) * Math.PI) * 0.5, 16.4 + Math.sin((k / 6) * Math.PI) * 0.95]), 0.022);
    drawnFigure(p, { robe: '#c9ae8c', cloak: '#d8c3a2', skin: '#dcc5a8', hair: '#7d5c43', line: '#8a6649' }, x, g.lo + 0.12, 0.03, 2.05, i % 2 ? 1 : -1, i % 3 === 0);
  }
  const q: Win = { x, w: 1.7, lo: 21.6, hi: 23.5 };
  p.surround(TRIM, q, 0, 0.3, 0.12, 0);
  p.box('#b6ab95', x - 0.85, x + 0.85, q.lo, q.hi, 0, 0.02);
  head(p, '#d6ccb6', x, 22.7, 0.02, 0.95);
  drape(p, '#d6ccb6', x - 0.72, x + 0.72, 23, 0.06, 0.95, 0.12);
}

export function courts(p: Part, s: Style, faces: { eaves: number }) {
  for (const ring of COURTS) {
    // walked so that the court lies in front of each wall
    const [u0, u1] = [Math.min(ring[0][0], ring[1][0]) + 0.12, Math.max(ring[0][0], ring[1][0]) - 0.12];
    const [v0, v1] = [-30.28, -10.02];
    const c: Pt2[] = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
    // seen from inside the rear wall runs left to right with x, looking to +z
    const walls: Array<[Pt2, Pt2]> = [[c[0], c[1]], [c[3], c[0]], [c[2], c[3]], [c[1], c[2]]];
    walls.forEach(([a, b], j) => p.on(a, b, (q, l) => {
      const n = Math.round(l / 5.5);
      if (l > 30) {
        // all bays of a long wall are alike apart from their figures
        for (let i = 0; i < n; i++) bay(q, s, ((i + 0.5) * l) / n, l / n, i + j, i % 4 === 1);
      } else for (let i = 0; i < n; i++) bay(q, s, ((i + 0.5) * l) / n, l / n, i + j + 1, false);
      q.run([[0, 0], [l, 0]], [[0.2, -0.3], [0.2, 1], [0, 1.2]], TRIM);
      q.run([[0, 0], [l, 0]], [[0, 11.7], [0.1, 11.75], [0.1, 12], [0, 12.05]], TRIM);
      q.run([[0, 0], [l, 0]], [[0, 12.95], [0.55, 13], [0.6, 13.2], [0.64, 13.3]], TRIM);
      q.run([[0, 0], [l, 0]], [[0.66, 13.28], [0.66, 13.32], [0, 13.95]], ZINC_DARK);
      q.run([[0, 0], [l, 0]], [[0, 25.4], [0.06, 25.42], [0.06, 25.7], [0.12, 25.75], [0.12, 26], [0.6, 26.05], [0.6, 26.3], [0.7, 26.45], [0.7, 26.5]], TRIM);
      q.run([[0, 0], [l, 0]], [[0.72, 26.48], [0.72, 26.52], [0, 26.7]], ZINC_DARK);
      teeth(q, TRIM, 0, l, 25.78, 25.98, 0.12, 0.4, 0.42, 0.22);
      // parapet with low blocks
      q.flat(TRIM, 0, l, 26.6, faces.eaves, 0);
      for (let i = 0; i <= n; i++) q.box(TRIM, Math.max(0, (i * l) / n - 0.45), Math.min(l, (i * l) / n + 0.45), 26.6, faces.eaves + 0.1, 0, 0.09);
      q.box(ZINC_DARK, 0, l, faces.eaves - 0.05, faces.eaves + 0.06, -0.4, 0.14);
      // rainwater pipes in the corners
      for (const x of [0.35, l - 0.35]) q.limb(ZINC_DARK, [x, 0.3, 0.32], [x, 25.9, 0.32], 0.075, 0.075, 8);
    }));
    p.volume([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], 0.2, 0.36, 'rub#9a8f80', null);
    // iron stair with a railing down to the basement door
    p.on([u0 + 3, v0 + 1.6], [u0 + 9, v0 + 1.6], (q) => { for (let i = 0; i < 6; i++) q.box('#6f7472', i * 0.3, i * 0.3 + 0.32, 0.3, 0.36 + (5 - i) * 0.16, -0.6, 0.6); q.railing('#4c5250', 0, 1.8, 0.4, 1, 0.6, 0.15, 0.025); });
  }
}
