import type { Pt2 } from '../../../types';
import { Part, type V3, type Win } from '../../heroes/iconicKit';
import { joints } from '../../heroes/eastKit';
import { banded, BELT, beltOf, corniceOf, FOOT, giant, GOLD, IRON, LEAD, pair, SASH, shop, type Shop, sillLine, SILL, STONE, tall, type Hood, upper, wheel, WHITE, YELLOW } from './parts';
import { cut, EAST, EIGHT, type Front, HOLLOWS, hollow, length, LINE, MIDDLE, SIX, WEST } from './plan';
import { portal } from './portal';

/** Front to Wipplingerstraße from Stoß im Himmel to number 6: three rows of windows between giant pilasters, two hollows with the portals. */
interface Axis { x: number; hood: Hood; shop: Shop }

/** the parts of one straight front; `pils` are the middles of its pilasters */
function front(p: Part, f: Front, axes: Axis[], pils: number[], ears = false, gate?: { x: number; number: string; open: boolean }) {
  p.on(f.a, f.b, (q, len) => {
    const holes = axes.filter((a) => a.x !== gate?.x).map((a) => shop(q, a.x, 0, a.shop, ears));
    const high = axes.map((a) => tall(q, a.x, 0, a.hood, ears));
    const top = axes.map((a) => upper(q, a.x, 0));
    if (gate) {
      banded(q, 0, gate.x - 2.98, 0, holes.filter((h) => h.x < gate.x));
      banded(q, gate.x + 2.98, len, 0, holes.filter((h) => h.x > gate.x));
      const g = new Part(); portal(g, gate.open, gate.number); q.add(g, gate.x, 0, 0);
      // wall beside the middle window over the entablature of the portal
      q.wall(WHITE, gate.x - 2.98, gate.x + 2.98, SILL, 9.9, [high.find((h) => h.x === gate.x)!], 0, 0.14);
      q.wall(WHITE, 0, gate.x - 2.98, SILL, 9.9, high.filter((h) => h.x < gate.x), 0, 0.14);
      q.wall(WHITE, gate.x + 2.98, len, SILL, 9.9, high.filter((h) => h.x > gate.x), 0, 0.14);
    } else { banded(q, 0, len, 0, holes); q.wall(WHITE, 0, len, SILL, 9.9, high, 0, 0.14); }
    q.wall(WHITE, 0, len, 9.9, 14.2, top, 0, 0.14);
    for (const x of pils) { giant(q, x, 0, ears ? 0.84 : 0.95, !ears); pair(q, x, 0); }
    axes.forEach((a, i) => { if (a.hood !== 'flat') wheel(q, a.x, 0, i % 2 === (ears ? 1 : 0)); });
    if (ears) {
      // the wall of the hollows is drawn in blocks
      const gaps: Win[] = [...high.map((h) => ({ ...h, w: 2.2, lo: 4.9, hi: 9.2 })), ...top.map((h) => ({ ...h, w: 1.96, lo: 10, hi: 13.2 })), ...pils.map((x): Win => ({ x, w: 0.46, lo: 5, hi: 13.2 }))];
      q.detail(0.03, () => joints(q, '#a9a6a4', 0.02, len - 0.02, 5.4, 13.1, 0.48, 0, gaps, 0.022));
      for (const [x, s] of [[0, 1], [len, -1]] as const) { q.box(YELLOW, Math.min(x, x + s * 0.4), Math.max(x, x + s * 0.4), 5.02, 13.2, 0, 0.06); pair(q, x + s * 0.2, 0, true); }
    }
  });
}

/** hollow corner: yellow courses below, a pale field between two strips above */
function corner(p: Part, from: Pt2, to: Pt2, out: boolean) {
  const o = [from, ...hollow(from, to, out, 12), to];
  const n = o.length - 1;
  const at = (i: number, y: number, d = 0): V3 => {
    const [a, b] = [o[Math.max(0, i - 1)], o[Math.min(n, i + 1)]];
    // flush with the front it springs from, so that no slit opens there
    if (i === (out ? n : 0)) d = 0;
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [o[i][0] - ((b[1] - a[1]) / l) * d, y, o[i][1] + ((b[0] - a[0]) / l) * d];
  };
  p.curve(() => {
    const face = (m: string, i: number, y0: number, y1: number, d = 0, light = 1) => p.quad(m, at(i, y0, d), at(i + 1, y0, d), at(i + 1, y1, d), at(i, y1, d), light);
    for (let i = 0; i < n; i++) {
      face(STONE, i, FOOT, 1.13, 0.06); face(STONE, i, 1.13, 1.17, 0.05);
      for (let k = 0; k < 6; k++) { const y = 1.16 + k * 0.465; face('#b7a274', i, y - 0.05, y + 0.02, 0); face(YELLOW, i, y + 0.02, y + 0.415, 0.045); }
      face(YELLOW, i, BELT, 5.02);
      const edge = i < 2 || i >= n - 2;
      face(edge ? YELLOW : WHITE, i, 5.02, 13.2, edge ? 0.035 : 0);
      face(WHITE, i, 13.2, 14.2);
    }
  });
}

export function street(p: Part) {
  const plain = (xs: number[], shops: Shop[], hood: Hood = 'arch'): Axis[] => xs.map((x, i) => ({ x, hood, shop: shops[i] ?? 'window' }));
  // west front: five quiet axes, then three between pilasters
  const lw = length(WEST);
  front(p, WEST, [...plain([2.3, 6.2, 10.1, 14.0, 17.9], ['window', 'window', 'window', 'window', 'window'], 'flat'), ...plain([lw - 10.65, lw - 6.65, lw - 2.72], ['window', 'door', 'door'])], [lw - 12.7, lw - 8.65, lw - 4.7, lw - 0.62]);
  const c = 5.84;
  const bay = (left: Shop, right: Shop): Axis[] => [{ x: c - 4, hood: 'eagle', shop: left }, { x: c, hood: 'arms', shop: 'window' }, { x: c + 4, hood: 'eagle', shop: right }];
  front(p, EIGHT, bay('window', 'office'), [c - 2.04, c + 2.04], true, { x: c, number: '8', open: true });
  const lm = length(MIDDLE);
  front(p, MIDDLE, plain([-6.96, -2.32, 2.32, 6.96].map((x) => lm / 2 + x), ['window', 'window', 'window', 'office']), [-8.9, -4.64, 0, 4.64, 8.9].map((x) => lm / 2 + x));
  front(p, SIX, bay('office', 'window'), [c - 2.04, c + 2.04], true, { x: c, number: '6', open: false });
  front(p, EAST, plain([2.6, 6.66, 10.7], ['window', 'bar', 'bar']), [0.62, 4.63, 8.68, 12.75]);
  for (const h of HOLLOWS) corner(p, ...h);
  for (const l of cut(2.98)) { beltOf(p, l); sillLine(p, l); }
  corniceOf(p, LINE);
  // belt and sill step forward under each pilaster
  for (const [f, xs] of [[WEST, [lw - 12.7, lw - 8.65, lw - 4.7, lw - 0.62]], [MIDDLE, [-8.9, -4.64, 0, 4.64, 8.9].map((x) => lm / 2 + x)], [EAST, [0.62, 4.63, 8.68, 12.75]]] as Array<[Front, number[]]>) p.on(f.a, f.b, (q) => { for (const x of xs) { q.run([[x - 0.72, 0], [x - 0.72, 0.1], [x + 0.72, 0.1], [x + 0.72, 0]], [[0.045, 3.92], [0.07, 3.98], [0.08, 4.04], [0.17, 4.08], [0.2, 4.14], [0.24, 4.16], [0.26, 4.2]], YELLOW); q.run([[x - 0.72, 0], [x - 0.72, 0.1], [x + 0.72, 0.1], [x + 0.72, 0]], [[0.28, 4.2], [0.28, 4.225], [-0.1, 4.27]], LEAD); } });
  attic(p);
  extras(p);
}

/** blank upper storey over the west front, set back behind the cornice */
function attic(p: Part) {
  p.on(WEST.a, WEST.b, (q, len) => {
    const [x0, x1, z] = [7.4, len - 1.4, -0.55];
    q.box(WHITE, x0, x1, 15.0, 17.05, z - 2, z);
    q.box(YELLOW, x1 - 0.3, x1, 15.1, 17.05, z - 2.02, z + 0.03);
    q.run([[x0, z - 2], [x0, z], [x1, z], [x1, z - 2]], [[0, 16.9], [0.05, 16.94], [0.07, 17.02], [0.2, 17.08], [0.22, 17.2], [0.3, 17.28], [0.34, 17.38], [0.36, 17.44]], YELLOW);
    q.run([[x0, z - 2], [x0, z], [x1, z], [x1, z - 2]], [[0.38, 17.42], [0.46, 17.44], [0.48, 17.54], [0.1, 17.66]], '#86b79c');
  });
}

/** plaque with the four small flags, boards of the restaurant, flagpoles beside the portals, letters over the doors */
function extras(p: Part) {
  p.on(EAST.a, EAST.b, (q) => {
    const [x, z] = [0.62, 0.05];
    // white shield that widens upwards, W of the city on its rim (Commons "Altes Rathaus 968")
    q.prism('#eeedea', [[x - 0.32, 1.72], [x + 0.32, 1.72], [x + 0.4, 2.45], [x - 0.4, 2.45]], z, z + 0.05);
    q.detail(0.02, () => {
      q.text('#9a7440', 'ALTES RATHAUS', x, 2.26, 0.075, z + 0.051, 0, 6.2, true);
      ['ERSTER BAU 1316 VON HERZOG', 'FRIEDRICH DEM SCHÖNEN', 'DEM STADTRAT GESCHENKT. OFTMALIGE', 'UMGESTALTUNGEN, BAROCKE FASSADE', 'IN DER ART DES', 'JOH. BERNHARD FISCHER V. ERLACH'].forEach((t, i) => q.text('#9a7440', t, x, 2.17 - i * 0.045, 0.024, z + 0.051, 0, 6));
      q.text('#7d6a4c', 'WIEN - EINE STADT STELLT SICH VOR', x, 1.76, 0.02, z + 0.051, 0, 6);
      q.text('#b3262c', 'W', x, 2.42, 0.17, z + 0.04, 0.03);
    });
    q.limb(IRON, [x - 0.42, 3.5, z + 0.1], [x + 0.42, 3.5, z + 0.1], 0.03, 0.03, 6);
    q.detail(0.03, () => { const o = Array.from({ length: 13 }, (_, i): V3 => { const a = (Math.PI * i) / 12; return [x - Math.cos(a) * 0.4, 3.48, z + 0.1 + Math.sin(a) * 0.36]; }); for (let i = 0; i < 12; i++) q.limb(IRON, o[i], o[i + 1], 0.014, 0.014, 5); });
    for (const [s, r, lean] of [[-1, 1, 0.98], [-0.34, 1, 0.5], [0.34, -1, 0.5], [1, -1, 0.98]]) {
      // pole that leans outwards, cloth hung by its upper edge, white in the middle, tied to the shield below
      const [a, b]: V3[] = [[x + s * 0.3, 3.46, z + 0.14], [x + s * 0.3 + Math.sign(s) * lean * 0.75, 3.95, z + 0.85]];
      q.limb('#4a4038', a, b, 0.013, 0.011, 5);
      const n = 9;
      const foot: V3 = [x + s * 0.34, 2.46, z + 0.1];
      const at = (t: number, u: number): V3 => { const k = 0.35 + u * 0.62; const top: V3 = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; const v = t ** 1.15; const w = 1 - 0.62 * v; const end: V3 = [foot[0] + (u - 0.5) * 0.2 * w, foot[1], foot[2] + 0.04 * u]; const sag = Math.sin(Math.PI * t) * 0.16; return [top[0] + (end[0] - top[0]) * v + Math.sin(t * 5 + s * 3) * 0.02, top[1] + (end[1] - top[1]) * t - sag * 0.4, top[2] + (end[2] - top[2]) * v + sag * 0.35 + Math.sin(u * 7 + t * 3) * 0.025]; };
      q.curve(() => { for (let i = 0; i < n; i++) for (let k = 0; k < 6; k++) { const m = k < 2 === (r > 0) && (k < 2 || k > 3) ? '#b8232b' : k < 2 || k > 3 ? '#b8232b' : '#f0eeea'; const f = [at(i / n, k / 6), at(i / n, (k + 1) / 6), at((i + 1) / n, (k + 1) / 6), at((i + 1) / n, k / 6)]; q.quad(m, f[0], f[1], f[2], f[3]); q.quad(m, f[3], f[2], f[1], f[0], 0.85); } });
    }
    // slate boards of the restaurant between the doors, menu cards in them
    for (const [u, w] of [[4.63, 0.86], [8.68, 0.98]]) {
      q.box(SASH, u - w / 2, u + w / 2, 1.4, 2.66, 0.05, 0.1); q.box('#26282b', u - w / 2 + 0.05, u + w / 2 - 0.05, 1.45, 2.61, 0.1, 0.106);
      q.detail(0.03, () => { q.text('#a9b0b2', 'ALTES RATHAUS', u, 2.44, 0.05, 0.107, 0); q.arc('#a9b0b2', u, 2.12, 0.075, 0.09, 0.106, 0.108, 0, Math.PI * 2, 18); for (const s of [-1, 1]) q.box('#e9e8e2', u + s * 0.17 - 0.13, u + s * 0.17 + 0.13, 1.52, 1.86, 0.106, 0.112); });
    }
  });
  // poles beside the portals lean on the yellow wall of the hollows
  for (const [f, x, s] of [[EIGHT, 0.25, -1], [EIGHT, 11.43, 1], [SIX, 0.25, -1], [SIX, 11.43, 1]] as Array<[Front, number, number]>) p.on(f.a, f.b, (q) => { q.limb('#c5bfae', [x, 2.75, 0.18], [x - s * 0.42, 6.6, 0.95], 0.03, 0.022, 7); q.ball(GOLD, [x - s * 0.425, 6.64, 0.96], 0.045, 7); q.box(IRON, x - 0.05, x + 0.05, 2.6, 3.05, 0.05, 0.2); q.box(IRON, x - 0.07 - s * 0.08, x + 0.07 - s * 0.08, 3.86, 3.94, 0.05, 0.42); });
  p.on(SIX.a, SIX.b, (q) => q.detail(0.03, () => { q.text('#e9ecec', 'STADT WIEN', 1.84, 2.72, 0.09, -0.225, 0); q.text('#e9ecec', 'KUNDENSERVICECENTER', 1.84, 2.6, 0.05, -0.225, 0); for (let i = 0; i < 26; i++) q.ball('#e4e8e8', [1.09 + i * 0.06, 1.62, -0.22], [0.018, 0.018, 0.004], 5); }));
}
