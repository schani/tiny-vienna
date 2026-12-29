import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { smooth, strip, volute } from '../../heroes/palaceKit';
import { rosette } from '../../heroes/ringOrnament';
import { type Glazed, StoneKit, type Tint, TRIM, type V2, WALL } from '../maria-am-gestade/kit';
import { letters } from '../judenplatz/letters';
import { lamp } from './court';
import { pipe } from './lanes';
import { COPPER, FOOT, GOLD, IRON, LEAD, plate, sash, sprig, turnIn } from './parts';
import { type Bay, COURTLY, quiet } from './quiet';

/**
 * St. Salvator: portal of about 1520 to 1530 measured in "Salvatorkapelle v Salvatorg" (Erich Schmid, CC BY-SA 3.0 at), choir and low sacristy after
 * "St Salvator vom alten Rathaus" (the same) and "St. Salvator - 1" (Ricardalovesmonuments, CC BY-SA 3.0). Upper windows of the lane front beyond the one over the portal are guessed.
 */
const [F0, F1, N0, E0, E1]: Pt2[] = [[131.77, -646.97], [122.23, -655.56], [116.43, -648.58], [125.35, -640.54], [128.96, -644.22]];
const GREEN: Mat = '#2e5f5c';
const RENDER: Mat = '#b3aa9b';
const SAND: Mat = '#d3c19c';
const TILE: Mat = 'tile#6b5346';
const AXIS = 3.0;

export function chapel(p: Part, stone: Part) {
  p.on(F0, F1, (q, len) => {
    const wins: Win[] = [AXIS - 0.1, 6.55, 10.0].map((x) => ({ x, w: 1.5, lo: 5.5, hi: 8.0 }));
    const up: Win[] = [AXIS - 0.1, 6.55, 10.0].map((x) => ({ x, w: 1.35, lo: 9.8, hi: 11.5 }));
    const small: Win[] = [6.55, 10.0].map((x) => ({ x, w: 1.1, lo: 2.35, hi: 3.65 }));
    q.wall(RENDER, 0, len, FOOT, 4.6, small, 0, 0.24); q.wall(RENDER, 0, len, 4.6, 9, wins, 0, 0.2); q.wall(RENDER, 0, len, 9, 13.3, up, 0, 0.2);
    for (const w of [...wins, ...up]) { sash(q, w, -0.17, w.lo + (w.hi - w.lo) * 0.68, [2, 1], GREEN); q.surround('#c9bfae', w, 0, 0.24, 0.05, 0.1); q.box(LEAD, w.x - w.w / 2 - 0.3, w.x + w.w / 2 + 0.3, w.lo - 0.07, w.lo - 0.03, -0.1, 0.16); }
    for (const w of small) { q.pane(w, -0.18, '#e6e1d4', 2, 1, 0.07); q.surround('#ddd6c6', w, 0, 0.18, 0.04, 0.08); }
    // pale plinth, patched and stained
    for (let x = 0, i = 0; x < len; i++) { let e = Math.min(len, x + 1.1 + ((i * 7) % 5) * 0.17); if (x < AXIS - 1.89 && e > AXIS - 1.89) e = AXIS - 1.89; if (x > AXIS - 1.9 && x < AXIS + 1.89) { x = AXIS + 1.89; continue; } q.box('#d4d0c8', x, e, FOOT, 0.42, 0, 0.04, false, 0.93 + ((i * 3) % 4) * 0.02); x = e; }
    q.run([[0, 0], [len, 0]], [[0, 12.75], [0.06, 12.8], [0.1, 12.95], [0.28, 13.05], [0.32, 13.2], [0.38, 13.28]], '#c4baa8'); q.run([[0, 0], [len, 0]], [[0.38, 13.26], [0.5, 13.28], [0.55, 13.36], [0.5, 13.46], [0.1, 13.6]], COPPER);
    pipe(q, AXIS - 2.62, 13.4); pipe(q, len - 0.2, 13.4);
    q.box('#7b8285', AXIS - 3.12, AXIS - 2.7, -0.18, 0.25, 0.04, 0.05);
    sign(q, AXIS - 2.18);
  });
  stone.on(F0, F1, (q) => { const g = new Part(); portal(g); q.add(g, AXIS, 0, 0); });
  // blank gable towards the gap in the east
  const top = 20.1;
  p.on(E0, E1, (q, len) => { q.prism(RENDER, [[0, FOOT], [len, FOOT], [len, 19.1], [4.55, top], [0, 12.9]], -0.3, 0); });
  p.on(E1, F0, (q, len) => { q.prism(RENDER, [[0, FOOT], [len, FOOT], [len, 13.4], [0, 19.1]], -0.3, 0); });
  p.on([122.72, -642.14], E0, (q, len) => q.wall(RENDER, 0, len, 4, 12.95, [{ x: len / 2, w: 0.9, lo: 8, hi: 10 }], 0, 0.3)); 
  const [r0, r1]: V3[] = [[128.45, -643.45, 20.2], [119.1, -651.8, 20.2]];
  p.faces([[[132.05, -647.35, 13.45], [122.48, -655.95, 13.45], r1, r0], [[N0[0], N0[1], 12.8], [121.58, -644.22, 12.9], [122.72, -642.14, 12.85], [125.3, -640.4, 12.9], r0, r1], [r0, [129.0, -644.1, 19.1], [132.05, -647.35, 13.45]]], () => TILE, Infinity, RENDER);
  p.curve(() => p.limb('#7c5e4e', [r0[0], r0[2] + 0.04, r0[1]], [r1[0], r1[2] + 0.04, r1[1]], 0.11, 0.11, 7));
  sacristy(p);
  walls(p);
}

/** letters set one by one along an arc, upright at its top */
function round(p: Part, m: Mat, s: string, x: number, y: number, r: number, a0: number, a1: number, h: number, z: number) {
  [...s].forEach((c, i) => {
    if (c === ' ') return;
    const a = a0 + ((a1 - a0) * (i + 0.5)) / s.length;
    const g = new Part();
    g.text(m, c, 0, r, h, 0, 0.006, 6.4, true); turnIn(g, a - Math.PI / 2);
    p.add(g, x, y, z);
  });
}

/** Renaissance portal; the opening rises 5 cm over the street of the west end, steps lead down in front of it. The figures belong to the sculpture list */
function portal(p: Part) {
  const S = SAND;
  // door with its two green leaves
  p.box('#1f4a42', -0.9, 0.9, 0.05, 2.5, 0, 0.03);
  for (const s of [-1, 1]) for (const [a, b] of [[0.28, 1.0], [1.52, 2.3]]) {
    const [l, r] = [s * 0.46 - 0.17, s * 0.46 + 0.17];
    const o = (g: number): Pt2[] => [[l + 0.06 + g, a + g], [r - 0.06 - g, a + g], [r - g, a + 0.07 + g], [r - g, b - 0.07 - g], [r - 0.06 - g, b - g], [l + 0.06 + g, b - g], [l + g, b - 0.07 - g], [l + g, a + 0.07 + g]];
    plate(p, '#28574d', o(0), 0.03, 0.05); plate(p, '#1f4a42', o(0.035), 0.05, 0.053);
  }
  for (const y of [0.18, 1.14, 1.38]) p.box('#2d5f54', -0.87, 0.87, y, y + 0.035, 0.03, 0.055);
  p.detail(0.03, () => {
    for (let i = 0; i < 30; i++) p.limb('#2d5f54', [(i % 2 ? 0.008 : -0.008), 0.1 + i * 0.079, 0.05], [(i % 2 ? -0.008 : 0.008), 0.179 + i * 0.079, 0.05], 0.018, 0.018, 5);
    for (const s of [-1, 1] as const) { p.box('#17181a', s * 0.12 - 0.022, s * 0.12 + 0.022, 1.12, 1.4, 0.05, 0.062); p.limb('#17181a', [s * 0.12, 1.33, 0.08], [s * 0.28, 1.32, 0.1], 0.013, 0.009, 5); volute(p, '#17181a', s * 0.29, 1.3, 0.08, 0.025, s, 0.015, 1.2); rosette(p, '#17181a', s * 0.38, 1.28, 0.05, 0.05, 0.03); }
    p.box('#ddd9b8', 0.27, 0.55, 1.86, 1.96, 0.03, 0.06); p.text('#3b3b36', 'KIRCHENEINGANG', 0.41, 1.92, 0.02, 0.061, 0); letters(p, '#3b3b36', 'WIPPLINGERSTR. 6', 0.02, (u, v): V3 => [0.41 + u, 1.875 + v, 0.061]);
    p.box('#c9b89a', -0.62, -0.38, 1.58, 1.92, 0.05, 0.056); p.box('#a9cfe0', -0.6, -0.4, 1.6, 1.9, 0.056, 0.058);
  });
  // stepped frame of the opening
  for (const [i, o, z, y] of [[0.875, 0.93, 0.12, 2.48], [0.93, 1.0, 0.19, 2.54], [1.0, 1.04, 0.24, 2.61], [1.04, 1.12, 0.21, 2.65], [1.12, 1.17, 0.29, 2.73]] as const) {
    for (const s of [-1, 1]) p.box(S, Math.min(s * i, s * o), Math.max(s * i, s * o), i > 0.94 ? 0.32 : 0.05, y + o - i, 0, z, true);
    p.box(S, -i, i, y, y + o - i, 0, z, true);
  }
  for (const s of [-1, 1]) p.box(S, s * 1.03 - 0.16, s * 1.03 + 0.16, 0.05, 0.32, 0, 0.3, true);
  // wall of the portal behind the columns
  p.box(S, -1.9, 1.9, 2.79, 3.26, 0, 0.17); for (const s of [-1, 1]) { p.box(S, Math.min(s * 1.17, s * 1.9), Math.max(s * 1.17, s * 1.9), -1.3, 2.8, 0, 0.17, true); strips(p, s as 1 | -1); }
  // tablet with dolphins beside it
  p.box(S, -0.62, 0.62, 2.84, 3.2, 0.17, 0.2); for (const [a, b, c, d] of [[-0.66, 0.66, 2.8, 2.84], [-0.66, 0.66, 3.2, 3.24], [-0.66, -0.62, 2.84, 3.2], [0.62, 0.66, 2.84, 3.2]]) p.box(S, a, b, c, d, 0.17, 0.23);
  p.detail(0.03, () => { p.text('#3a3128', 'CONSECRAT· SALVATORI·', 0, 3.055, 0.083, 0.202, 0, 6, true); p.text('#3a3128', 'NOSTRO·IESV·CHRISTO·', 0, 2.905, 0.083, 0.202, 0, 6, true); });
  p.detail(0.08, () => { for (const s of [-1, 1] as const) { const o = smooth([[0.7, 3.08], [0.8, 2.94], [0.94, 2.92], [1.04, 3.04], [0.98, 3.14], [0.88, 3.1]], 4).map(([u, v]): Pt2 => [s * u, v]); strip(p, S, o, o.map((_, i) => 0.1 - i * 0.003), 0.17, 0.06); sprig(p, S, s * 1.05, 2.9, 0.18, 0.1, 0.2, 0.05, -s * 0.9); plate(p, S, [[0.66, 2.95], [0.78, 2.9], [0.74, 3.02], [0.8, 3.12], [0.66, 3.08]].map(([u, v]): Pt2 => [s * u, v]).slice(0), 0.17, 0.205); } });
  // architrave, frieze and cornice, stepping forward over the columns
  const line = (d: number): Pt2[] => [[-1.92, 0], [-1.92, d], [-1.36, d], [-1.36, 0.22], [1.36, 0.22], [1.36, d], [1.92, d], [1.92, 0]];
  p.run(line(0.78), [[-0.1, 3.24], [0, 3.25], [0, 3.31], [0.025, 3.32], [0.025, 3.37], [0.05, 3.39], [0.07, 3.43], [-0.02, 3.45]], S);
  p.run(line(0.72), [[0, 3.43], [0, 3.78]], S);
  p.run(line(0.74), [[0, 3.74], [0.04, 3.76], [0.05, 3.81], [0.05, 3.88], [0.1, 3.9], [0.14, 3.96], [0.22, 3.98], [0.23, 4.05], [0.29, 4.1], [0.31, 4.16]], S);
  p.run(line(0.74), [[0.32, 4.15], [0.33, 4.18], [-0.1, 4.24]], '#4a4844');
  p.box(S, -1.36, 1.36, 3.25, 4.18, 0, 0.22); for (const s of [-1, 1]) p.box(S, s * 1.64 - 0.28, s * 1.64 + 0.28, 3.25, 4.18, 0, 0.72, true);
  p.detail(0.03, () => {
    // egg moulding and tooth cut
    for (let i = 0; i < 30; i++) p.ball(S, [-1.3 + i * 0.0897, 3.845, 0.3], [0.028, 0.035, 0.022], 6);
    for (let i = 0; i < 44; i++) p.box(S, -1.32 + i * 0.061, -1.285 + i * 0.061, 3.34, 3.375, 0.24, 0.265);
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) p.ball(S, [s * 1.64 - 0.23 + i * 0.092, 3.845, 0.81], [0.028, 0.035, 0.022], 6);
  });
  // rinceaux of the frieze with a small shield in the middle
  p.detail(0.06, () => {
    for (const s of [-1, 1] as const) for (let i = 0; i < 4; i++) { const x = s * (0.3 + i * 0.28); const y = 3.6; const t = i % 2 ? 1 : -1; const o = smooth([[x - s * 0.16, y + t * 0.1], [x - s * 0.04, y - t * 0.11], [x + s * 0.1, y - t * 0.06], [x + s * 0.09, y + t * 0.07], [x - s * 0.01, y + t * 0.06]], 4); strip(p, S, o, o.map((_, k) => 0.05 - k * 0.0012), 0.22, 0.045); rosette(p, S, x + s * 0.02, y, 0.22, 0.05, 0.04); sprig(p, S, x + s * 0.13, y + t * 0.02, 0.22, 0.08, 0.14, 0.035, -s * (1 + 0.6 * t)); sprig(p, S, x - s * 0.1, y - t * 0.04, 0.22, 0.07, 0.12, 0.035, s * (0.8 - t)); }
    plate(p, S, [[-0.1, 3.74], [-0.13, 3.68], [-0.08, 3.62], [-0.09, 3.53], [0, 3.45], [0.09, 3.53], [0.08, 3.62], [0.13, 3.68], [0.1, 3.74]] as Pt2[], 0.22, 0.29);
  });
  for (const s of [-1, 1] as const) { column(p, s * 1.64, 0.46); shield(p, s * 1.64, s < 0); seat(p, s * 1.66); }
  lunette(p, 1.36, 1.1, 4.16);
  // steps down to the lane
  for (const [i, y] of [[0, 0.05], [1, -0.17], [2, -0.34], [3, -0.51], [4, -0.68], [5, -0.85], [6, -1.02]] as const) { const w = i ? 1.36 : 0.92; p.box(i ? '#b7b3aa' : '#c6bca6', -w, w, -1.7, y, 0, i ? 0.42 + i * 0.3 : 0.4, true, 1 - (i % 2) * 0.03); if (i) p.box('#c6c2b9', -w - 0.02, w + 0.02, y - 0.05, y + 0.004, 0, 0.45 + i * 0.3, true); }
  for (const s of [-1, 1]) p.box('#cbbfa8', s * 1.64 - 0.24, s * 1.64 + 0.24, -1.7, -0.33, 0, 0.72, true);
}

/** strips of the door case with their plaits */
function strips(p: Part, s: 1 | -1) {
  const x = s * 1.3;
  for (const [y0, y1] of [[0.12, 2.5], [2.58, 2.86]]) {
    for (const [a, b] of [[-0.095, -0.07], [0.07, 0.095]]) p.box(SAND, x + a, x + b, y0, y1, 0.17, 0.215);
    p.box(SAND, x - 0.095, x + 0.095, y0, y0 + 0.03, 0.17, 0.215); p.box(SAND, x - 0.095, x + 0.095, y1 - 0.03, y1, 0.17, 0.215);
    p.detail(0.03, () => { const n = Math.round((y1 - y0 - 0.08) / 0.07); for (let i = 0; i < n; i++) { const y = y0 + 0.075 + i * 0.07; p.arc(SAND, x, y, 0.028, 0.048, 0.17, 0.2, -0.6, Math.PI + 0.9, 8); } });
  }
  // half figures and arms carved on the strip behind the column
  p.detail(0.05, () => { for (let i = 0; i < 7; i++) { const y = 0.75 + i * 0.29; sprig(p, SAND, s * 1.8, y, 0.17, 0.1, 0.24, 0.04, i % 2 ? 0.2 : -0.2); rosette(p, SAND, s * 1.8, y + 0.02, 0.17, 0.045, 0.04); } });
}

/** column: fluted below, above it helmets, shields, drums and lances tied to the shaft */
function column(p: Part, x: number, z: number) {
  const M: Mat = '#dccdb0';
  p.box(M, x - 0.22, x + 0.22, -0.34, -0.2, z - 0.22, z + 0.22, true);
  p.lathe(M, [[0.21, -0.2], [0.22, -0.16], [0.2, -0.12], [0.165, -0.08], [0.18, -0.03], [0.17, 0], [0.15, 0.02], [0.162, 0.08], [0.168, 0.4], [0.168, 1.02], [0.18, 1.04], [0.18, 1.08], [0.16, 1.1], [0.158, 1.9], [0.145, 2.9], [0.16, 2.92], [0.16, 2.95], [0.13, 2.97]], x, z, 20);
  p.detail(0.03, () => { for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; if (Math.cos(a) < -0.3) continue; p.limb('#efe3ca', [x + Math.sin(a) * 0.166, 0.14, z + Math.cos(a) * 0.166], [x + Math.sin(a) * 0.17, 0.98, z + Math.cos(a) * 0.17], 0.012, 0.012, 4); } });
  p.detail(0.06, () => {
    for (let i = 0; i < 21; i++) {
      const [a, y] = [((i % 3) - 1) * 1.15 + (Math.floor(i / 3) % 2) * 0.5, 1.24 + Math.floor(i / 3) * 0.26];
      const g = new Part();
      const k = (i * 5 + 2) % 6;
      if (k === 0) { plate(g, M, [[-0.07, 0.08], [-0.075, 0], [0, -0.1], [0.075, 0], [0.07, 0.08]].reverse() as Pt2[], 0, 0.035); g.ball(M, [0, 0.01, 0.035], 0.025, 6); }
      else if (k === 1) { g.ball(M, [0, 0.02, 0], [0.06, 0.07, 0.06], 8); g.lathe(M, [[0.08, -0.03], [0.05, 0]], 0, 0, 8); sprig(g, M, 0.01, 0.07, 0.01, 0.06, 0.12, 0.04, -0.7); }
      else if (k === 2) for (const t of [-1, 1]) g.limb(M, [-0.1 * t, -0.11, 0.015], [0.1 * t, 0.11, 0.02], 0.013, 0.01, 5);
      else if (k === 3) { g.limb(M, [-0.07, -0.02, 0.02], [0.07, 0.03, 0.02], 0.05, 0.05, 8); sprig(g, M, 0, -0.03, 0.01, 0.09, 0.14, 0.04, Math.PI); }
      else if (k === 4) { rosette(g, M, 0, 0, 0, 0.07, 0.04); sprig(g, M, 0, 0.05, 0, 0.07, 0.12, 0.04, 0.5); }
      else { sprig(g, M, -0.03, -0.06, 0, 0.08, 0.18, 0.035, 0.1); sprig(g, M, 0.035, -0.02, 0, 0.07, 0.15, 0.035, -0.2); }
      p.add(g, x + Math.sin(a) * 0.15, y, z + Math.cos(a) * 0.15, a);
    }
  });
  // capital with leaves and corner scrolls
  p.lathe(M, [[0.13, 2.97], [0.12, 3.05], [0.17, 3.18]], x, z, 12); p.box(M, x - 0.21, x + 0.21, 3.18, 3.25, z - 0.21, z + 0.21, true);
  for (const s of [-1, 1] as const) for (const t of [z + 0.12, z - 0.17]) volute(p, M, x + s * 0.17, 3.13, t, 0.065, s === 1 ? -1 : 1, 0.06, 1.6);
  p.detail(0.05, () => { for (let i = 0; i < 6; i++) { const a = -1.5 + i * 0.6; const g = new Part(); sprig(g, M, 0, 0, 0, 0.09, 0.15, 0.06, 0); p.add(g, x + Math.sin(a) * 0.125, 2.98, z + Math.cos(a) * 0.125, a); } rosette(p, M, x, 3.17, z + 0.17, 0.045, 0.04); });
}

/** shields leaning on the blocks over the columns: eagle and cross */
function shield(p: Part, x: number, eagle: boolean) {
  const o: Pt2[] = [[-0.17, 3.78], [-0.19, 3.7], [-0.15, 3.64], [-0.17, 3.52], [-0.08, 3.42], [0, 3.39], [0.08, 3.42], [0.17, 3.52], [0.15, 3.64], [0.19, 3.7], [0.17, 3.78], [0, 3.74]];
  plate(p, '#dccdb0', o.map(([u, v]): Pt2 => [x + u, v]).reverse(), 0.72, 0.85);
  p.detail(0.04, () => {
    if (!eagle) { p.box('#cbb994', x - 0.022, x + 0.022, 3.43, 3.73, 0.85, 0.865); p.box('#cbb994', x - 0.14, x + 0.14, 3.58, 3.625, 0.85, 0.865); return; }
    p.ball('#cbb994', [x, 3.58, 0.85], [0.03, 0.075, 0.02], 7); p.ball('#cbb994', [x + 0.012, 3.68, 0.855], 0.022, 6);
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) p.limb('#cbb994', [x + s * 0.025, 3.62, 0.853], [x + s * (0.13 - i * 0.017), 3.68 - i * 0.052, 0.853], 0.012, 0.006, 4);
    for (const s of [-1, 0, 1]) p.limb('#cbb994', [x, 3.52, 0.853], [x + s * 0.045, 3.45, 0.853], 0.014, 0.006, 4);
  });
}

/** foot with a lion's head on which a knight stands */
function seat(p: Part, x: number) {
  const M = '#d8c8a8';
  p.lathe(M, [[0.12, 4.2], [0.14, 4.32], [0.2, 4.4]], x, 0.4, 4, Math.PI / 4); p.box(M, x - 0.17, x + 0.17, 4.2, 4.4, 0.24, 0.56, true); p.box('#4a4844', x - 0.23, x + 0.23, 4.4, 4.44, 0.18, 0.62, true);
  p.detail(0.05, () => { p.ball(M, [x, 4.31, 0.57], [0.075, 0.08, 0.07], 8); p.ball(M, [x, 4.28, 0.63], [0.04, 0.035, 0.035], 6); for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; p.ball(M, [x + Math.cos(a) * 0.085, 4.31 + Math.sin(a) * 0.085, 0.555], 0.03, 5); } });
}

/** shell-like recess over the cornice: coffered arch with the founders' names; Christ and Mary stand in the list */
function lunette(p: Part, R: number, r: number, y: number) {
  const n = 28;
  const at = (q: number, i: number, z: number): V3 => { const a = (Math.PI * i) / n; return [Math.cos(a) * q, y + Math.sin(a) * q, z]; };
  p.arc(SAND, 0, y, r + 0.02, R - 0.05, 0.02, 0.44, 0, Math.PI, n); p.arc(SAND, 0, y, R - 0.06, R, 0.02, 0.5, 0, Math.PI, n); p.arc(SAND, 0, y, r, r + 0.03, 0.3, 0.47, 0, Math.PI, n);
  p.curve(() => { for (let i = 0; i < n; i++) { p.quad(SAND, at(r, i, 0.44), at(r, i + 1, 0.44), at(r - 0.12, i + 1, 0.04), at(r - 0.12, i, 0.04), 0.82); p.tri('#b7a684', [0, y, 0.04], at(r - 0.12, i, 0.04), at(r - 0.12, i + 1, 0.04), 0.85); } });
  p.arc('#4a4844', 0, y, R, R + 0.02, 0, 0.53, 0, Math.PI, n);
  p.detail(0.05, () => {
    for (let i = 0; i < 9; i++) { const a = (Math.PI * (i + 0.5)) / 9; const g = new Part(); rosette(g, SAND, 0, 0, 0, 0.07, 0.04); for (const [b, c, d, e] of [[-0.13, 0.13, -0.13, -0.1], [-0.13, 0.13, 0.1, 0.13], [-0.13, -0.1, -0.1, 0.1], [0.1, 0.13, -0.1, 0.1]]) g.box(SAND, b, c, d, e, 0, 0.025); const [c, s] = [Math.cos(a), Math.sin(a)]; for (let k = 0; k < g.pos.length; k += 3) { const [u, v, w] = [g.pos[k], g.pos[k + 1], g.pos[k + 2]]; const q = r - 0.06 - w; g.pos[k] = c * q - s * u; g.pos[k + 1] = s * q + c * u; g.pos[k + 2] = v; } p.add(g, 0, y, 0.23); }
    round(p, '#4b3f30', 'OTTO·ET·HAYMO·FRATRES·AEQVITES·', 0, y, 1.165, Math.PI - 0.07, Math.PI / 2 + 0.13, 0.095, 0.445);
    round(p, '#4b3f30', 'AVRAT·CIVS·VIEN·HOC·AEI·SPM·FVDTORS', 0, y, 1.165, Math.PI / 2 - 0.13, 0.07, 0.095, 0.445);
    plate(p, SAND, [[-0.07, y + 1.13], [0.07, y + 1.13], [0.09, y + 1.32], [-0.09, y + 1.32]], 0.44, 0.53); rosette(p, SAND, 0, y + 1.23, 0.53, 0.06, 0.04);
  });
}

/** plaque of the city with its two flags */
function sign(p: Part, x: number) {
  p.box('#eceae3', x - 0.36, x + 0.36, 2.36, 3.04, 0.06, 0.09); for (const s of [-1, 1]) p.box(IRON, x + s * 0.2 - 0.02, x + s * 0.2 + 0.02, 2.5, 2.9, 0, 0.06);
  p.text('#b5282c', 'W', x + 0.02, 3.03, 0.17, 0.1, 0.02);
  const say = (m: Mat, t: string, y: number, h: number) => letters(p, m, t, h, (u, v): V3 => [x + u, y + v, 0.0925], 0.12);
  say('#8a3a2e', 'SALVATORKAPELLE', 2.86, 0.055); say('#4a4a48', 'Altkatholische Kirche', 2.785, 0.045); say('#4a4a48', '1360-1361', 2.7, 0.05); say('#4a4a48', 'im wesentlichen der heutigen Form', 2.65, 0.03); say('#4a4a48', 'genähert. Renaissance-Portal um', 2.6, 0.03); say('#4a4a48', '1520-1530', 2.525, 0.05); say('#4a4a48', 'WIEN - EINE STADT STELLT SICH VOR', 2.4, 0.02);
  // the cloths hang in folds from two slanting staffs
  p.arc(IRON, x, 3.62, 0.3, 0.33, 0.1, 0.13, 0, Math.PI, 14);
  for (const s of [-1, 1]) {
    const [a, b]: V3[] = [[x + s * 0.2, 3.55, 0.06], [x + s * 0.42, 4.2, 0.78]];
    p.limb(IRON, a, b, 0.014, 0.01, 5);
    const c = (u: number, v: number): V3 => { const t = 0.35 + 0.62 * u; const w = Math.sin(u * 9 + v * 2 + s) * 0.05 * v; return [a[0] + (b[0] - a[0]) * t + w - s * 0.1 * v * u, a[1] + (b[1] - a[1]) * t - v * 1.05, a[2] + (b[2] - a[2]) * t - v * 0.18 * u + w]; };
    p.curve(() => { for (let j = 0; j < 9; j++) for (let i = 0; i < 6; i++) { const m = i < 2 || i > 3 ? '#b3262b' : '#ece9e4'; const o = [c(i / 6, j / 9), c((i + 1) / 6, j / 9), c((i + 1) / 6, (j + 1) / 9), c(i / 6, (j + 1) / 9)]; p.quad(m, o[0], o[1], o[2], o[3]); p.quad(m, o[1], o[0], o[3], o[2], 0.92); } });
  }
}

/** low sacristy in front of the choir */
const YELLOW: Mat = '#d9c594';
function sacristy(p: Part) {
  const O: Pt2[] = [[106.74, -641.43], [114.83, -634.88], [113.31, -632.36], [117.87, -629.59], [125.71, -640.32], [122.72, -642.14]];
  for (let i = 0; i + 1 < O.length; i++) p.on(O[i], O[i + 1], (q, len) => {
    const at = i === 0 ? [1.55, 5.5, 9.35] : i === 2 ? [len / 2] : i === 3 ? [2.6, 6.6, 10.6] : [];
    const door = (k: number) => i === 0 && k !== 1;
    const w = at.map((x, k): Win => ({ x, w: 1.3, lo: door(k) ? FOOT : 1.0, hi: 3.1 }));
    q.wall(YELLOW, 0, len, FOOT, 4.35, w, 0, 0.24);
    w.forEach((o, k) => {
      const [l, r] = [o.x - 0.65, o.x + 0.65];
      for (const [a, b, c, d] of [[l - 0.22, l, door(k) ? FOOT : 0.78, 3.32], [r, r + 0.22, door(k) ? FOOT : 0.78, 3.32], [l, r, 3.1, 3.32], ...(door(k) ? [] : [[l, r, 0.78, 1.0]])]) q.box('#e9e2d0', a, b, c, d, 0, 0.05);
      if (door(k)) { q.box('#23504a', l, r, FOOT, 3.1, -0.22, -0.14); for (const s of [-1, 1]) for (const [a, b] of [[0.15, 0.95], [1.1, 2.2], [2.5, 2.98]]) { q.box('#2d5f57', o.x + s * 0.32 - 0.22, o.x + s * 0.32 + 0.22, a, b, -0.14, -0.115); q.box('#23504a', o.x + s * 0.32 - 0.16, o.x + s * 0.32 + 0.16, a + 0.06, b - 0.06, -0.115, -0.11); } q.box('#2d5f57', l, r, 2.3, 2.4, -0.14, -0.09); q.ball(GOLD, [o.x + 0.07, 1.05, -0.09], 0.028, 6); }
      else { q.pane(o, -0.2, '#4f5a55', 2, 3, 0.06); q.detail(0.03, () => { for (let j = 0; j < 8; j++) q.box(IRON, l + 0.06 + j * 0.168, l + 0.08 + j * 0.168, 0.95, 3.12, -0.05, -0.03); for (let j = 0; j < 5; j++) q.box(IRON, l - 0.03, r + 0.03, 1.12 + j * 0.45, 1.145 + j * 0.45, -0.055, -0.025); }); }
      if (i === 0) lamp(q, o.x, 3.72);
    });
    if (!i) { q.box('metal#a8812f', 2.75, 3.2, 1.42, 1.68, 0, 0.02); q.detail(0.02, () => { q.text('#3c2d12', 'KIRCHE', 2.975, 1.58, 0.045, 0.021, 0); q.text('#3c2d12', 'ST. SALVATOR', 2.975, 1.49, 0.045, 0.021, 0); }); }
    q.box('#b7ab90', 0, len, FOOT, 0.25, 0, 0.04);
    q.run([[0, 0], [len, 0]], [[0, 4.1], [0.05, 4.12], [0.1, 4.22], [0.28, 4.3]], '#e0d1a8'); q.run([[0, 0], [len, 0]], [[0.3, 4.28], [0.42, 4.28], [0.47, 4.36], [0.42, 4.46], [0.2, 4.5]], '#8f979b');
  });
  const e = (x: number, z: number): V3 => [x, z, 4.48];
  const h = (x: number, z: number): V3 => [x, z, 6.25];
  p.faces([[e(106.6, -641.2), e(114.85, -634.6), h(117.11, -636.31), h(107.89, -643.21)], [e(114.85, -634.6), e(113.2, -632.2), h(117.11, -636.31)], [e(113.2, -632.2), e(117.95, -629.3), h(120.95, -636.87), h(117.11, -636.31)], [e(117.95, -629.3), e(126.0, -640.4), h(122.72, -642.14), h(122.89, -639.78), h(120.95, -636.87)]], () => 'tile#64493c', Infinity, YELLOW);
  p.detail(0.1, () => { for (let i = 0; i < 9; i++) { const k = 0.08 + i * 0.105; const q = new Part(); q.box('#5c6266', -0.11, 0.11, 0, 0.12, -0.14, 0.1); q.box('#22252a', -0.08, 0.08, 0.01, 0.1, 0.1, 0.105); p.add(q, 107.75 + 9.2 * k, 5.78 + (i % 3 === 1 ? -0.3 : 0), -642.75 + 6.9 * k, -0.64); } });
}

/** walls round the yard in front of the choir and the open ends of the old house; windows guessed after the great court */
function walls(p: Part) {
  const row = (len: number, n: number, gate = -1): Bay[] => Array.from({ length: n }, (_, i) => ({ x: ((i + 0.5) * len) / n, low: i === gate ? 'gate' : 'window', hood: 'flat' }));
  p.on([101.17, -632.85], [107.89, -643.21], (q, len) => quiet(q, 0, len, [{ x: 2.0, low: 'window', hood: 'flat' }, { x: 5.0, low: 'none', hood: 'flat' }, { x: 8.3, low: 'gate', hood: 'flat' }, { x: 11.2, low: 'none', hood: 'flat' }], COURTLY, { smooth: true }));
  p.on([115.33, -624.86], [101.79, -633.8], (q, len) => quiet(q, 0, len, row(len, 4), COURTLY, { attic: false, smooth: true }));
  p.on([101.79, -633.8], [101.17, -632.85], (q, len) => quiet(q, 0, len, [], COURTLY, { attic: false, smooth: true }));
  // fire wall to the neighbour, now standing free
  p.on([107.96, -612.41], [115.33, -624.86], (q, len) => { q.wall('#cfc6b2', 0, len, FOOT, 15.4, [], 0, 0.2); q.box('#b7b0a2', 0, len, FOOT, 0.7, 0, 0.05); q.run([[0, 0], [len, 0]], [[0, 15.1], [0.16, 15.2], [0.2, 15.36], [0, 15.5]], LEAD); });
}

/** the Gothic choir over the sacristy with its turret */
export function choir(): StoneKit {
  const RENDERED: Tint = '#dccba4';
  const k = new StoneKit([RENDERED, '#e2d8c0', '#b9ad94', '#857b67', '#cfc2a6', '#d6caae']);
  const ring: V2[] = [[107.89, -643.21], [117.11, -636.31], [120.95, -636.87], [122.89, -639.78], [122.63, -643.31], [121.58, -644.22], [112.8, -650.26]];
  const top = 17.6;
  const light = (x: number, w = 1.06): Glazed => ({ x, y: 6.75, w, h: 9.1, top: 'gothic', lights: 2, head: 'four', splay: 0.3, deep: 0.42, hood: false });
  const pier = (x: number, w: number, d: number, y1: number) => {
    const [l, r] = [x - w / 2, x + w / 2];
    k.quad(WALL, [l, 4.6, d], [r, 4.6, d], [r, y1, d], [l, y1, d]); k.quad(WALL, [r, 4.6, d], [r, 4.6, 0], [r, y1, 0], [r, y1, d], 0.97); k.quad(WALL, [l, 4.6, 0], [l, 4.6, d], [l, y1, d], [l, y1, 0], 0.97);
    k.box(TRIM, l - 0.06, r + 0.06, y1 - 0.02, y1 + 0.1, 0, d + 0.1);
    k.quad(TRIM, [l - 0.06, y1 + 0.1, d + 0.1], [r + 0.06, y1 + 0.1, d + 0.1], [r + 0.06, y1 + 0.55, 0], [l - 0.06, y1 + 0.55, 0]);
    for (const e of [l - 0.06, r + 0.06]) { const t: [V3, V3, V3] = [[e, y1 + 0.1, d + 0.1], [e, y1 + 0.1, 0], [e, y1 + 0.55, 0]]; if (e > x) k.tri(TRIM, ...t); else k.tri(TRIM, t[1], t[0], t[2]); }
    k.box('#8f979b', l - 0.08, r + 0.08, 5.5, 6.0, 0, d + 0.05);
  };
  for (let i = 0; i + 1 < ring.length; i++) k.front(ring[i], ring[i + 1], (len) => {
    const wins = i === 0 ? [1.92, 5.76, 9.6].map((x) => light(x)) : i < 4 && i !== 2 ? [light(len / 2, 0.95)] : [];
    k.pierced(WALL, 0, len, i === 5 ? 11 : 4.2, top, 0, wins);
    if (i === 0) for (const x of [3.84, 7.68]) pier(x, 0.66, 0.72, 15.7);
    for (const w of wins) { k.box(TRIM, w.x - w.w / 2 - 0.42, w.x + w.w / 2 + 0.42, 6.32, 6.46, 0, 0.14); }
    k.box('#8f979b', 0, len, 6.12, 6.24, 0, 0.06);
    k.mould(TRIM, [[0, 0], [len, 0]], [[0, top - 0.55], [0.06, top - 0.5], [0.1, top - 0.3], [0.26, top - 0.18], [0.3, top], [0.3, top + 0.1]]);
    k.mould('#8a9296', [[0, 0], [len, 0]], [[0.3, top + 0.08], [0.44, top + 0.06], [0.5, top + 0.16], [0.46, top + 0.26], [0.2, top + 0.3]]);
    if (i === 0) { k.lathe('#8a9296', [[0.06, 6.1], [0.06, top - 0.3]], 8.2, 0.12, 8); for (const y of [8, 11, 14]) k.lathe('#8a9296', [[0.085, y], [0.085, y + 0.08]], 8.2, 0.12, 8);
      // iron anchors of the tie rods
      for (const x of [7.3, 11.1]) { k.box('#6c6a64', x - 0.02, x + 0.02, 13.3, 14.5, 0, x < 8 ? 0.78 : 0.06); k.box('#6c6a64', x - 0.6, x + 0.6, 13.86, 13.9, 0, 0.05); } }
  });
  // buttresses on the corners of the polygon
  for (const i of [1, 2, 3]) {
    const [a, b, c] = [ring[i - 1], ring[i], ring[i + 1]];
    const n = (u: V2, v: V2): V2 => { const l = Math.hypot(v[0] - u[0], v[1] - u[1]); return [-(v[1] - u[1]) / l, (v[0] - u[0]) / l]; };
    const [p, q] = [n(a, b), n(b, c)];
    k.at(b[0] - (p[0] + q[0]) * 0.1, 0, b[1] - (p[1] + q[1]) * 0.1, Math.atan2(p[0] + q[0], p[1] + q[1]), () => pier(0, 0.66, 0.95, 15.4));
  }
  // roof with an old brown covering
  const T: Tint = 'tile:#6a4f41';
  const y = top + 0.27;
  const [e, w]: V3[] = [[117.6, 26.1, -641.86], [110.08, 26.1, -646.34]];
  const grow = (i: number): V3 => { const [x, z] = ring[i]; const [mx, mz] = [115.6, -642.9]; const l = Math.hypot(x - mx, z - mz); return [x + ((x - mx) / l) * 0.42, y, z + ((z - mz) / l) * 0.42]; };
  const o = ring.map((_, i) => grow(i));
  k.roof(T, [o[0], o[1], e, w]);
  for (let i = 1; i < 5; i++) k.roof(T, [o[i], o[i + 1], e]);
  k.roof(T, [o[5], o[6], w, e]); k.roof(T, [o[6], o[0], w]);
  k.ridge('#7a5b4a', e, w, 0.11);
  for (let i = 1; i < 6; i++) k.ridge('#7a5b4a', o[i], [e[0], e[1] - 0.02, e[2]], 0.09);
  const cross = (x: number, y0: number, z: number, h: number, turn: number) => k.at(x, y0, z, turn, () => {
    k.lathe('#7f8c8c', [[0.2, -0.3], [0.1, 0], [0.06, 0.2], [0.16, 0.28], [0.2, 0.4], [0.14, 0.52], [0.04, 0.6]], 0, 0, 12);
    k.box('#3a3f40', -0.025, 0.025, 0.55, 0.55 + h, -0.025, 0.025); for (const [u, v] of [[0.3, 0.68], [0.2, 0.84]]) k.box('#3a3f40', -h * u * 0.8, h * u * 0.8, 0.55 + h * v - 0.02, 0.55 + h * v + 0.02, -0.02, 0.02);
    k.fine(() => { for (const [u, v] of [[-0.24, 0.68], [0.24, 0.68], [-0.16, 0.84], [0.16, 0.84], [0, 1]]) k.ball('gilt:#caa24a', [h * u, 0.55 + h * v, 0], h * 0.03, 6); });
  });
  cross(e[0], e[1], e[2], 1.5, -0.64);
  turret(k, 110.9, -645.9 - 0.4, cross);
  return k;
}

/** slate turret with sound openings and a steep spire */
function turret(k: StoneKit, x: number, z: number, cross: (x: number, y: number, z: number, h: number, turn: number) => void) {
  const [S, M]: Tint[] = ['tile:#6d7880', '#8b9aa0'];
  const [h, y0, y1, y2] = [0.92, 23.2, 28.9, 36.2];
  k.at(x, 0, z, -0.537, () => {
    for (let i = 0; i < 4; i++) k.at(0, 0, 0, (i * Math.PI) / 2, () => {
      k.quad(S, [-h - 0.08, y0, h + 0.08], [h + 0.08, y0, h + 0.08], [h, y1, h], [-h, y1, h]);
      // louvres in a frame with a head of three lobes
      k.sheet('#20262a', [[-0.45, 26.4], [0.45, 26.4], [0.45, 27.95], [-0.45, 27.95]], [], h + 0.05);
      for (const s of [-1, 1]) { k.box(M, s * 0.5 - 0.07, s * 0.5 + 0.07, 26.3, 28.0, h - 0.05, h + 0.14); k.limb(M, [s * 0.5, 28.0, h + 0.07], [s * 0.3, 28.22, h + 0.07], 0.075, 0.075, 6); k.limb(M, [s * 0.3, 28.22, h + 0.07], [0, 28.38, h + 0.07], 0.075, 0.075, 6); }
      k.sheet('#20262a', [[-0.45, 27.95], [0.45, 27.95], [0.3, 28.18], [0, 28.32], [-0.3, 28.18]], [], h + 0.05);
      k.box(M, -0.58, 0.58, 26.2, 26.32, h - 0.05, h + 0.2);
      k.fine(() => { for (let j = 0; j < 9; j++) k.quad('#59646a', [-0.44, 26.42 + j * 0.18, h + 0.13], [0.44, 26.42 + j * 0.18, h + 0.13], [0.44, 26.56 + j * 0.18, h + 0.055], [-0.44, 26.56 + j * 0.18, h + 0.055]); });
      k.box(M, -h - 0.1, h + 0.1, y1 - 0.08, y1 + 0.06, h - 0.1, h + 0.16);
      k.quad(S, [-h - 0.16, y1 + 0.05, h + 0.16], [h + 0.16, y1 + 0.05, h + 0.16], [0.09, y2, 0.09], [-0.09, y2, 0.09]);
      k.limb(M, [h + 0.14, y1 + 0.08, h + 0.14], [0.08, y2, 0.08], 0.05, 0.035, 6); k.limb(M, [h + 0.08, y0, h + 0.08], [h, y1, h], 0.05, 0.05, 6);
    });
  });
  cross(x, y2, z, 1.5, -0.537);
}
