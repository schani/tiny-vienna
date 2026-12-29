import type { Pt2 } from '../../../types';
import { Part, type Win } from '../../heroes/iconicKit';
import { shape, stroke } from '../../heroes/ringOrnament';
import { frame } from '../../heroes/palaceKit';
import { rustic } from '../palais-lieben-auspitz/members';
import { deep, FRAME, FRONT, GOLD, LEAD, moved, PALE, RELIEF, SASH, TRIM, WALL, WHITE } from './plan';
import { eagle, spoils, trophy } from './reliefs';

/**
 * Front of Anton Ospel, 1731/32: coursed wings that carry pieces of entablature with the year, between them an arch ringed with arms under
 * the open gable, behind it an attic with three pedestals. Centred on x = 0; planes: wings, windows, middle.
 */
const { half: H, wing: PW, mid: PM, inner: A, centre: B, back } = FRONT;
const C = 12.3;
const R = 1.75;
const Y = { band: 4.5, course: 4.97, arch: 4.5, frieze: 12.7, cornice: 14.5, attic: 17.7, top: 18.12 };
const LOW: Win[] = [-3.2, 3.2].map((x) => ({ x, w: 1.17, lo: 5.28, hi: 7.02 }));
const HIGH: Win[] = [-3.2, 3.2].map((x) => ({ x, w: 1.17, lo: 9.88, hi: 11.64 }));
const GATE: Win = { x: 0, w: 3.4, lo: 0.2, hi: Y.arch, arch: true };
/** line of the wall, left to right */
const LINE: Pt2[] = [[-H, -1.5], [-H, PW], [-A, PW], [-A, PM], [-B, PM], [-B, 0], [B, 0], [B, PM], [A, PM], [A, PW], [H, PW], [H, -3.78]];

function casement(q: Part, w: Win, rows = 3) {
  q.pane(w, -0.16, SASH, 2, rows, 0.075);
  q.surround(FRAME, w, 0, 0.17, 0.05, 0.12);
}

function walls(p: Part) {
  // wings
  for (const s of [-1, 1]) deep(p, PW, (q) => {
    const [a, b] = s < 0 ? [-H, -A] : [A, H];
    q.flat(PALE, a, b, 0.2, Y.course, 0);
    q.flat(WALL, a, b, Y.course, Y.cornice, 0);
    q.box(TRIM, a, b, 0.2, 1.05, 0, 0.07);
    frame(q, PALE, a + 0.18, b - 0.18, 1.3, Y.band - 0.2, 0, 0.09, 0.05);
    rustic(q, WALL, a, b, Y.course + 0.05, 12.2, 0.06, 0.56, 9, [], 0, 0.035);
  });
  for (const s of [-1, 1]) for (const [x, z0, z1] of [[A, PM, PW], [B, 0, PM]]) p.on(s > 0 ? [x, z0] : [-x, z1], s > 0 ? [x, z1] : [-x, z0], (q, l) => q.flat(WALL, 0, l, 0.2, Y.cornice, 0));
  // the strips with the side windows, reliefs of arms between these
  for (const s of [-1, 1]) deep(p, PM, (q) => {
    const [a, b] = s < 0 ? [-A, -B] : [B, A];
    q.flat(PALE, a, b, 0.2, Y.course, 0);
    q.box(TRIM, a, b, 0.2, 1.05, 0, 0.07);
    const [l, h] = s < 0 ? [LOW[0], HIGH[0]] : [LOW[1], HIGH[1]];
    q.wall(WALL, a, b, Y.course, 8.4, [l], 0, 0.22);
    q.wall(WALL, a, b, 8.4, C, [h], 0, 0.22);
    casement(q, l);
    casement(q, h);
    rustic(q, WALL, a, b, Y.course + 0.05, 12.2, 0.05, 0.56, 9, [l, h].map((w) => ({ ...w, w: 1.6, lo: w.lo - 0.15, hi: w.hi + 0.2 })).concat([{ x: l.x, w: 1.72, lo: 7.25, hi: 9.7, arch: false }]), 0, 0.03);
    trophy(q, l.x, 8.46, 0.02, 1.66, 2.15, s < 0 ? 2 : 3);
  });
  // middle: gate, a window, the tall window that reaches up into the arch
  const low: Win = { x: 0, w: 1.17, lo: 5.28, hi: 7.02 };
  const tall: Win = { x: 0, w: 1.5, lo: 9.84, hi: C };
  p.wall(PALE, -B, B, 0.2, Y.course, [GATE], 0, 0.55);
  p.wall(WALL, -B, B, Y.course, 8.4, [low], 0, 0.22);
  p.wall(WALL, -B, B, 8.4, C, [tall], 0, 0.22);
  casement(p, low);
  rustic(p, WALL, -B, B, Y.course + 0.05, 12.2, 0.05, 0.56, 9, [{ ...low, w: 1.6, lo: 5.1, hi: 7.25 }, { ...tall, w: 2.04, lo: 9.6, hi: 14 }], 0, 0.03);
  const t: Win = { x: 0, w: 1.5, lo: 9.84, hi: 12.92 };
  p.pane(t, -0.16, SASH, 2, 4, 0.08);
  p.surround(FRAME, t, 0, 0.24, 0.07, 0.14);
  p.box(FRAME, -1.02, 1.02, 13.16, 13.24, -0.5, 0.1);
  for (const s of [-1, 1]) p.box(FRAME, s > 0 ? 0.74 : -1.0, s > 0 ? 1.0 : -0.74, C, 13.16, -0.55, 0.03);
  p.box(FRAME, -1, 1, 12.92, 13.16, -0.55, 0.03);
}

/** bands crossing at a slant, cut at the edges of their field */
function lozenges(p: Part, x0: number, x1: number, y0: number, y1: number, z: number) {
  const c = 0.27;
  for (const s of [-1, 1]) for (let k = -20; k < 30; k++) {
    // line y = y0 + 1.35 s (x - x0) + 2 c k
    const f = (x: number) => y0 + 1.35 * s * (x - x0) + 2 * c * k;
    const g = (y: number) => x0 + (y - y0 - 2 * c * k) / (1.35 * s);
    let [a, b] = [x0, x1];
    const [u, v] = [g(s > 0 ? y0 : y1), g(s > 0 ? y1 : y0)];
    a = Math.max(a, u); b = Math.min(b, v);
    if (b - a < 0.02) continue;
    p.detail(0.03, () => p.quad(s > 0 ? '#7a8083' : '#838a8d', [a, f(a) - 0.024, z], [b, f(b) - 0.024, z], [b, f(b) + 0.024, z], [a, f(a) + 0.024, z]));
  }
}

/** iron-bound gate with a grille over it, stone frame, bollards with chains */
function gate(p: Part) {
  const DARK = '#565b5e';
  const s = Y.arch - 1.7;
  p.box(DARK, -1.7, 1.7, 0.2, s, -0.5, -0.42);
  // riveted bands crossing in lozenges
  for (const k of [-1, 1]) lozenges(p, k < 0 ? -1.66 : 0.05, k < 0 ? -0.05 : 1.66, 0.4, s - 0.1, -0.41);
  p.box('#6b7174', -1.7, 1.7, s - 0.09, s + 0.09, -0.5, -0.34);
  p.box('#6b7174', -0.04, 0.04, 0.2, s, -0.5, -0.36);
  shape(p, 'glass#2b3032', [...Array.from({ length: 17 }, (_, i): Pt2 => [Math.cos((i * Math.PI) / 16) * 1.7, s + Math.sin((i * Math.PI) / 16) * 1.7])], -0.5);
  for (let i = 1; i < 14; i++) { const a = (i * Math.PI) / 14; p.limb('#6b7174', [Math.cos(a) * 0.45, s + Math.sin(a) * 0.45, -0.42], [Math.cos(a) * 1.68, s + Math.sin(a) * 1.68, -0.42], 0.018, 0.018, 5); }
  for (const r of [0.45, 1.05]) p.arc('#6b7174', 0, s, r - 0.025, r + 0.025, -0.45, -0.39, 0, Math.PI, 20);
  // white cross on red: arms of Vienna
  p.prism('#b3262a', [[-0.2, s + 0.5], [0, s + 0.36], [0.2, s + 0.5], [0.2, s + 0.92], [-0.2, s + 0.92]], -0.42, -0.36);
  p.box('#f2efe6', -0.045, 0.045, s + 0.4, s + 0.92, -0.36, -0.35);
  p.box('#f2efe6', -0.2, 0.2, s + 0.62, s + 0.71, -0.36, -0.35);
  p.surround(PALE, GATE, 0, 0.5, 0.16, 0);
  for (const k of [-1, 1]) p.box(TRIM, k > 0 ? 1.68 : -2.24, k > 0 ? 2.24 : -1.68, 0.2, 0.95, 0, 0.24);
  p.prism(PALE, [[-0.2, Y.arch - 0.04], [0.2, Y.arch - 0.04], [0.28, Y.course + 0.12], [-0.28, Y.course + 0.12]], 0, 0.28);
  p.box('#2b4c8c', -0.16, 0.16, Y.course + 0.16, Y.course + 0.36, 0.08, 0.12);
  // two tablets and a lantern hook beside it
  deep(p, PM, (q) => {
    q.box(TRIM, 2.65, 3.45, 1.9, 2.85, 0, 0.07); q.box(RELIEF, 2.72, 3.38, 1.97, 2.78, 0.07, 0.085);
    q.prism(TRIM, [[2.6, 2.85], [3.5, 2.85], [3.3, 3.05], [3.2, 3.35], [3.05, 3.5], [2.9, 3.35], [2.8, 3.05]], 0, 0.07);
  });
  deep(p, PW, (q) => { q.box('#f4f1e8', 4.95, 5.55, 3.0, 3.35, 0.02, 0.05); for (const [a, c] of [[-0.5, '#c5342f'], [0.5, '#c5342f']] as Array<[number, string]>) { q.limb('#8b7a55', [5.25, 2.95, 0.05], [5.25 + a, 3.85, 0.5], 0.015, 0.012, 5); q.quad(c, [5.25 + a, 3.8, 0.5], [5.25 + a * 0.3, 3.2, 0.2], [5.25 + a * 0.15, 3.3, 0.16], [5.25 + a * 0.75, 3.9, 0.42]); } });
  const stones = [-5.6, -3.9, -2.55, 2.55, 3.9, 5.6];
  for (const x of stones) p.curve(() => p.lathe(TRIM, [[0.17, 0.2], [0.16, 0.9], [0.13, 1.02], [0.05, 1.08], [0, 1.09]], x, 1.15, 12));
  for (let i = 0; i + 1 < stones.length; i++) if (i !== 2) { const [a, b] = [stones[i], stones[i + 1]]; const at = (t: number): [number, number, number] => [a + (b - a) * t, 0.86 - 0.24 * (1 - (2 * t - 1) ** 2), 1.15]; for (let k = 0; k < 12; k++) p.limb('#3a3d3e', at(k / 12), at((k + 0.8) / 12), 0.018, 0.018, 4); }
}

/** the shell in the arch, its ring, the field round it with drawn joints, the ring of stones outside the arms */
function arch(p: Part) {
  p.curve(() => {
    const n = 26;
    for (let i = 0; i < n; i++) for (let k = 0; k < 5; k++) {
      const at = (i: number, k: number): [number, number, number] => { const [a, t] = [(i / n) * Math.PI, (k / 5) * (Math.PI / 2)]; const r = R * Math.cos(t) * (i % 2 ? 0.965 : 1); return [Math.cos(a) * r, C + Math.sin(a) * r, -0.55 * Math.sin(t)]; };
      p.quad(PALE, at(i, k), at(i + 1, k), at(i + 1, k + 1), at(i, k + 1), 0.82 + 0.1 * (i % 2));
    }
  });
  p.quad(PALE, [-R, C, 0], [R, C, 0], [R, C, -0.56], [-R, C, -0.56], 0.9);
  const ring = Array.from({ length: 21 }, (_, i): Pt2 => { const a = Math.PI - (i / 20) * Math.PI; return [Math.cos(a) * R, C + Math.sin(a) * R]; });
  shape(p, PALE, [[-A, C], ...ring, [A, C], [A, 14.3], [7.0, 14.3], [0, 17.86], [-7.0, 14.3], [-A, 14.3]], 0);
  p.arc(TRIM, 0, C, R, R + 0.16, 0, 0.2, 0, Math.PI, 20);
  p.arc(TRIM, 0, C, R + 0.16, R + 0.3, 0, 0.28, 0, Math.PI, 20);
  p.arc(TRIM, 0, C, R + 0.3, R + 0.36, 0, 0.18, 0, Math.PI, 20);
  for (const s of [-1, 1]) p.box(TRIM, s > 0 ? R - 0.02 : -R - 0.42, s > 0 ? R + 0.42 : -R + 0.02, C - 0.16, C + 0.06, 0, 0.32);
  // ring of wedge stones
  const n = 17;
  for (let i = 0; i < n; i++) { const [a, b] = [(i / n) * Math.PI + 0.012, ((i + 1) / n) * Math.PI - 0.012]; const at = (t: number, r: number): Pt2 => [Math.cos(t) * r, C + Math.sin(t) * r]; if (Math.sin((a + b) / 2) > 0.985) continue; p.prism(PALE, [at(a, 3.45), at(a, 3.8), at((a + b) / 2, 3.81), at(b, 3.8), at(b, 3.45), at((a + b) / 2, 3.46)], 0, 0.09); }
  for (const s of [-1, 1]) for (const a of [0.55, 0.78, 1.05]) stroke(p, '#cfc6b0', [[s * Math.cos(a) * 3.85, C + Math.sin(a) * 3.85], [s * Math.cos(a) * 5.2, C + Math.min(3.85, Math.sin(a) * 5.2)]], 0.05, 0.012, 1);
  trophy(p, -2.66, 13.86, 0.03, 2.35, 2.9, 1, 0.42);
  trophy(p, 2.66, 13.86, 0.03, 2.35, 2.9, 0, -0.42);
  eagle(p, 0, 14.85, 0.32);
}

/** pieces of entablature over the wings, sloping cornices that meet over the eagle */
function gable(p: Part) {
  const prof: Pt2[] = [[0, 12.2], [0.05, 12.24], [0.05, 12.3], [0.18, 12.42], [0.24, 12.54], [0.28, 12.6], [0.06, 12.68], [0.02, 12.72], [0.0, 12.95], [0.03, 13.25], [0.1, 13.52], [0.2, 13.66], [0.24, 13.72], [0.24, 13.98], [0.72, 14.02], [0.75, 14.06], [0.76, 14.28], [0.84, 14.34], [0.88, Y.cornice], [0, Y.cornice + 0.03]];
  const paths: Pt2[][] = [[[-H - 0.06, -1.5], [-H - 0.06, PW + 0.06], [-A + 0.16, PW + 0.06], [-A + 0.16, 0]], [[A - 0.16, 0], [A - 0.16, PW + 0.06], [H + 0.06, PW + 0.06], [H + 0.06, -2.9]]];
  paths.forEach((path, k) => {
    p.run(path, prof, TRIM);
    for (let i = 0; i < 3; i++) p.on(path[i], path[i + 1], (q, l) => {
      q.detail(0.1, () => { const n = Math.round(l / 0.2); for (let j = 0; j < n; j++) q.curve(() => q.ball(TRIM, [((j + 0.5) * l) / n, 12.42, 0.16], [0.07, 0.1, 0.07], 8)); });
      const m = Math.max(1, Math.round(l / 0.62));
      for (let j = 0; j < m; j++) { const x = ((j + 0.5) * l) / m; q.box(TRIM, x - 0.13, x + 0.13, 13.74, 13.8, 0.24, 0.42); q.box(TRIM, x - 0.15, x + 0.15, 13.8, 14.02, 0.24, 0.62); }
    });
    p.on(path[1], path[2], (q, l) => q.text(GOLD, k ? 'M.D.CC.XXXII.' : 'ANNO.', l / 2, 13.0, 0.3, 0.05, 0.03, 7.4, true));
  });
  const [x0, y0, y1] = [7.62, Y.cornice - 0.04, 18.3];
  const a = Math.atan2(y1 - y0, x0);
  const L = Math.hypot(x0, y1 - y0);
  const rake: Pt2[] = [[0, -0.86], [0.12, -0.8], [0.14, -0.68], [0.22, -0.62], [0.22, -0.38], [0.76, -0.36], [0.8, -0.33], [0.82, -0.12], [0.92, -0.05], [0.96, 0.02], [-0.1, 0.06]];
  for (const s of [-1, 1]) {
    moved(p, (q) => {
      q.run([[-0.5, 0], [L + 0.8, 0]], rake, TRIM);
      q.box(LEAD, -0.5, L + 0.8, 0.02, 0.075, -0.1, 0.99);
      for (let i = 0; i < 11; i++) { const x = 1.0 + i * 0.7; q.box(TRIM, x - 0.14, x + 0.14, -0.56, -0.37, 0.22, 0.64); }
    }, ([u, v, w]) => { const [c, d] = [-x0 + u * Math.cos(a) - v * Math.sin(a), y0 + u * Math.sin(a) + v * Math.cos(a)]; return [-s * Math.min(0, Math.max(-x0 - 0.02, c)), d, w]; }, s > 0);
    p.on(s > 0 ? [x0, 0.98] : [-x0, 0], s > 0 ? [x0, 0] : [-x0, 0.98], (q, l) => { const f = (z: number) => (s > 0 ? l - z : z); const o = rake.slice(0, -1).map(([z, y]): Pt2 => [f(z), y0 + 0.05 + y * 0.92]); shape(q, TRIM, [...o, [f(0), y0 + 0.07]], 0.02); });
  }
}

/** attic wall with its courses and the three pedestals */
function attic(p: Part) {
  const ring: Pt2[] = [[-H, back], [-H, PW - 0.05], [-A, PW - 0.05], [-A, -0.25], [A, -0.25], [A, PW - 0.05], [H, PW - 0.05], [H, back]];
  for (let i = 0; i < ring.length; i++) p.on(ring[i], ring[(i + 1) % ring.length], (q, l) => { q.flat(WALL, 0, l, 14.4, Y.attic, 0); if (l > 1) rustic(q, WALL, 0, l, 14.55, Y.attic - 0.02, 0.05, 0.53, 9, [], 0, 0.03); });
  p.run(ring, [[0, Y.attic - 0.06], [0.1, Y.attic], [0.12, Y.attic + 0.08], [0.3, Y.attic + 0.18], [0.34, Y.attic + 0.36], [0.38, Y.top - 0.03], [0, Y.top]], TRIM, true);
  p.volume(ring, Y.top - 0.05, Y.top, LEAD, null);
  for (const x of [-5.3, 5.35]) {
    p.box(WHITE, x - 1.2, x + 1.2, Y.top, Y.top + 0.42, -1.6, 0.22, true);
    p.box(WHITE, x - 1.05, x + 1.05, Y.top + 0.42, Y.top + 0.58, -1.45, 0.07, true);
  }
  // tapered pedestal of the group, inscription in gold
  const [b, t, z] = [1.62, 1.28, -0.9];
  const [y, h] = [Y.top, Y.top + 2.5];
  p.box(WHITE, -1.75, 1.75, y, y + 0.3, z - 1.15, z + 1.15, true);
  const at = (k: number, sx: number, sz: number): [number, number, number] => { const w = b + (t - b) * k; return [sx * w, y + 0.3 + (h - y - 0.3) * k, z + sz * (w - 0.6)]; };
  const c: Pt2[] = [[-1, 1], [1, 1], [1, -1], [-1, -1]];
  c.forEach(([u, v], i) => { const [r, s] = c[(i + 1) % 4]; p.quad(WHITE, at(0, u, v), at(0, r, s), at(1, r, s), at(1, u, v)); });
  p.box(WHITE, -1.38, 1.38, h - 0.05, h + 0.06, z - 0.78, z + 0.78, true);
  p.box(WHITE, -1.55, 1.55, h + 0.06, h + 0.22, z - 0.95, z + 0.95, true);
  const slope = (b - t) / (h - y - 0.3);
  moved(p, (q) => ['IMPERANTE', 'CAROLO VI.', 'INSTAURAVIT', 'S.P.Q.V.'].forEach((s, i) => q.text(GOLD, s, 0, 1.78 - i * 0.29, 0.21, 0, 0.02, 6.6, true)), ([u, v, w]) => [u, y + 0.3 + v, z + (b - 0.6) - v * slope + 0.004 + w]);
  spoils(p, y, 0.1, WHITE);
}

export function front(p: Part) {
  const q = new Part();
  walls(q);
  gate(q);
  arch(q);
  gable(q);
  attic(q);
  q.run(LINE, [[0, Y.band - 0.08], [0.06, Y.band - 0.04], [0.08, Y.band + 0.24], [0.16, Y.band + 0.3], [0.18, Y.course - 0.06], [0, Y.course]], PALE);
  q.run(LINE.slice(2, -2), [[0, 12.12], [0.07, 12.16], [0.07, 12.24], [0, C]], TRIM);
  // coursed return along the Färbergasse and the narrow one beside the fire station
  q.on([H, PW], [H, -3.78], (s, l) => { s.flat(PALE, 0, l, 0.2, Y.course, 0); s.flat(WALL, 0, l, Y.course, 15.2, 0); s.box(TRIM, 0, l, 0.2, 1.05, 0, 0.07); rustic(s, WALL, 0, l, Y.course + 0.05, 12.2, 0.06, 0.56, 9, [], 0, 0.035); });
  q.on([-H, -1.6], [-H, PW], (s, l) => { s.flat(PALE, 0, l, 0.2, Y.course, 0); s.flat(WALL, 0, l, Y.course, 14.5, 0); rustic(s, WALL, 0, l, Y.course + 0.05, 12.2, 0.06, 0.56, 9, [], 0, 0.035); });
  p.add(q, FRONT.x, 0, FRONT.z);
}
