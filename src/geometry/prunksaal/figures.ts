import { letters } from '../dom/insideKit';
import type { Tint, V2, V3 } from '../heroes/churchKit';
import { BROWN, GOLD, type HallKit, Way } from './kit';
import { acanthus, blade, husks, swing } from './pieces';
import { BULGES, COLUMN, ORDER, STAND } from './plan';

/**
 * Who stands in the hall: Charles VI on his pedestal in the middle, sixteen Habsburgs by Paul and Peter Strudel around him, eight on plinths of red marble before the pillars of the oval,
 * eight in pairs between column and pier. Measured in "Prunksaal Hofbibliothek Wien 2009 PD 20091008 051", "… stitched 8", "Innere Stadt, 1010 Vienna (66)" and "Statues in the State Hall … 01", Commons.
 */
const TAN: Tint = 'marble:#bf9f78', STONE: Tint = 'marble:#aaa091', BLACK: Tint = 'marble:#1b1f1b', SLAB: Tint = 'skin:#c9c0b2', RED: Tint = 'red:#7a4530';
export const MARBLE: Tint = 'skin:#d6cec2';
/** the emperor's marble is yellower than the others' */
const IVORY: Tint = 'skin:#d3c3a6';
/** surface of eight sides, cut from a square: rows of height, half its width, and half of what its corners leave of a side */
type Row = [y: number, half: number, side: number];
const at = (rows: Row[], y: number): V2 => { let i = 0; while (i < rows.length - 2 && rows[i + 1][0] < y) i++; const [a, b] = [rows[i], rows[i + 1]], f = Math.max(0, Math.min(1, (y - a[0]) / (b[0] - a[0] || 1))); return [a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; };
function eight(k: HallKit, t: Tint, rows: Row[]) {
  for (let s = 0; s < 4; s++) k.at(0, 0, 0, (s * Math.PI) / 2, () => {
    k.net(t, 1, rows.length - 1, (i, j) => { const [y, h, c] = rows[j]; return [i ? c : -c, y, h]; });
    k.net(t, 1, rows.length - 1, (i, j) => { const [y, h, c] = rows[j]; return i ? [h, y, c] : [c, y, h]; });
  });
}
const lid = (k: HallKit, t: Tint, [y, h, c]: Row) => k.deck(t, [[-c, h], [c, h], [h, c], [h, -c], [c, -h], [-c, -h], [-h, -c], [-h, c]], y);
/** the emperor's: yellow marble that sweeps in like a bell, black fields in gilt frames on its sides, gilt boughs down its corners */
const WORDS = ['IMP.CAES', 'CAROLO AVSTRIO', 'D.LEOP.AVG.F.AVG', 'HERCVLI MVSARVM', 'P.P'];
function emperor(k: HallKit) {
  const Y = 0.166;
  k.at(0, Y, 0, 0, () => {
    eight(k, TAN, [[0, 0.8, 0.615], [0.3, 0.8, 0.615]]);
    // the foot in two rolls and a hollow, drawn in runs so that its edges stay sharp
    const run = (...p: Row[]) => eight(k, TAN, p);
    const bow = (y0: number, y1: number, h0: number, h1: number, c0: number, c1: number, out: number): Row[] => Array.from({ length: 9 }, (_, i): Row => { const a = (i / 8) * Math.PI, u = (1 - Math.cos(a)) / 2, o = Math.sin(a) * out; return [y0 + (y1 - y0) * u, h0 + (h1 - h0) * u + o, c0 + (c1 - c0) * u + o * 0.8]; });
    run([0.3, 0.8, 0.615], [0.3, 0.79, 0.61]); run(...bow(0.3, 0.36, 0.785, 0.77, 0.606, 0.594, 0.022)); run([0.36, 0.77, 0.594], [0.36, 0.755, 0.584], [0.375, 0.755, 0.584]);
    run(...Array.from({ length: 9 }, (_, i): Row => { const u = i / 8, v = 1 - Math.sqrt(1 - (1 - u) ** 2); return [0.375 + 0.075 * u, 0.67 + 0.085 * v, 0.51 + 0.074 * v]; }));
    run([0.45, 0.67, 0.51], [0.462, 0.67, 0.51], [0.462, 0.672, 0.511]); run(...bow(0.462, 0.505, 0.668, 0.655, 0.509, 0.499, 0.018)); run([0.505, 0.655, 0.499], [0.505, 0.62, 0.472], [0.53, 0.62, 0.472]);
    // the bell
    const y0 = 0.53, y1 = 1.27, bell: Row[] = Array.from({ length: 25 }, (_, i) => { const u = i / 24, v = (1 - u) ** 2.3; return [y0 + (y1 - y0) * u, 0.405 + 0.2 * v + 0.012 * (1 - u), 0.298 + 0.174 * v]; });
    eight(k, TAN, bell);
    // head: two rolls, a hollow, the thick round slab; on it a step that sweeps in, and the block his feet and the hem of his cloak reach over
    const at2 = (y: number, h: number): Row => [y1 + y, h, h * (0.74 + 0.4 * Math.min(0.1, Math.max(0, h - 0.42)))], roll = (a: number, b: number, h: number, out: number) => run(...bow(y1 + a, y1 + b, h, h, at2(0, h)[2], at2(0, h)[2], out));
    run([y1, 0.405, 0.298], at2(0, 0.42), at2(0.012, 0.42)); roll(0.012, 0.034, 0.42, 0.012); run(at2(0.034, 0.42), at2(0.034, 0.412), at2(0.046, 0.412));
    run(...Array.from({ length: 11 }, (_, i): Row => { const a = (i / 10) * Math.PI / 2; return at2(0.046 + 0.1 * Math.sin(a), 0.412 + 0.105 * (1 - Math.cos(a))); }));
    run(at2(0.146, 0.517), at2(0.146, 0.53), at2(0.158, 0.53)); roll(0.158, 0.248, 0.53, 0.036); run(at2(0.248, 0.53), at2(0.25, 0.46)); lid(k, TAN, at2(0.25, 0.462));
    run(at2(0.25, 0.462), at2(0.27, 0.462), at2(0.27, 0.45)); run(...Array.from({ length: 11 }, (_, i): Row => { const a = (i / 10) * Math.PI / 2; return at2(0.27 + 0.055 * (1 - Math.cos(a)), 0.45 - 0.115 * Math.sin(a)); }));
    run(at2(0.325, 0.335), at2(0.337, 0.335)); lid(k, TAN, at2(0.337, 0.335));
    run(at2(0.337, 0.243), at2(0.409, 0.243), at2(0.415, 0.238)); lid(k, TAN, at2(0.415, 0.238));
    // carved in metres of the hall out of five photographs around him; the tail of his cloak hangs over the plinth
    k.stand('charles', -0.029, 1.847 - Y, 0.040, 1.996, 0, IVORY);
    for (let s = 0; s < 4; s++) k.at(0, 0, 0, (s * Math.PI) / 2, () => {
      const lean = (u: number, v: number, o: number): V3 => { const [h] = at(bell, v), d = (at(bell, v + 0.01)[0] - at(bell, v - 0.01)[0]) / 0.02, l = Math.hypot(1, d); return [u, v + (-d * o) / l, h + o / l]; };
      const edge = (v: number) => at(bell, v)[1] - 0.065, [a, b] = [y0 + 0.07, y1 - 0.075];
      k.net(BLACK, 2, 20, (i, j) => { const v = a + ((b - a) * j) / 20; return lean((i - 1) * edge(v), v, 0.006); });
      const n = 16, side = (e: number) => Array.from({ length: n + 1 }, (_, j): V2 => { const v = a + ((b - a) * j) / n; return [e * edge(v), v]; });
      const loop: V2[] = [...side(1), ...side(-1).reverse()]; loop.push(loop[0]);
      k.rib(GOLD, loop, (u, v, o) => lean(u, v, o + 0.012), 0.034, 0.017);
      // leaves wound round the frame, a knot at each corner
      const long = b - a, m = 13;
      for (const e of [-1, 1]) for (let i = 0; i < m; i++) { const v = a + (long * (i + 0.5)) / m, p = lean(e * edge(v), v, 0.026); k.at(p[0], p[1], p[2], 0, () => blade(k, GOLD, swing([[-0.018 * e, -0.026, 0], [0, 0, 0.006], [0.018 * e, 0.026, 0]], 4), 0.02)); }
      for (const v of [a, b]) { const w = edge(v), q = Math.round((2 * w) / 0.056); for (let i = 0; i < q; i++) { const p = lean(-w + ((i + 0.5) * 2 * w) / q, v, 0.026); k.at(p[0], p[1], p[2], 0, () => blade(k, GOLD, swing([[-0.026, -0.016, 0], [0, 0, 0.006], [0.026, 0.016, 0]], 4), 0.02)); } }
      for (const e of [-1, 1]) for (const v of [a, b]) { const p = lean(e * edge(v), v, 0.014); k.at(p[0], p[1], p[2], 0, () => { k.ball(GOLD, [0, 0, 0.01], [0.026, 0.026, 0.02], 12); for (let i = 0; i < 4; i++) { const w = (i / 4 + 0.125) * Math.PI * 2; k.ball(GOLD, [Math.cos(w) * 0.03, Math.sin(w) * 0.03, 0.004], [0.017, 0.017, 0.012], 8); } }); }
      if (s === 0) WORDS.forEach((w, i) => { const v = 1.075 - i * 0.092, size = i === 1 || i === 2 || i === 3 ? 0.036 : 0.042; letters(k, 'gilt:#d8a65a', w, (-w.length * 5.4 * (size / 6)) / 2, v, size, (x, y) => lean(x, y, 0.009)); });
      // a bough down each corner: stem in slow turns, long leaves to both sides, tied at its foot
      const corner = (v: number, o: number): V3 => { const [h, c] = at(bell, v), m = (h + c) / 2, d = o * Math.SQRT1_2; return [m + d, v, m + d]; };
      const E = Math.SQRT1_2, on = (u: number, v: number, o: number): V3 => { const p = corner(v, o); return [p[0] + u * E, p[1], p[2] - u * E]; };
      const A = y0 + 0.05, B = y1 - 0.05, L = B - A, stem = Array.from({ length: 31 }, (_, i): V3 => { const u = i / 30; return on(Math.sin(u * 9.5) * 0.022, A + L * u, 0.022); });
      k.tube(GOLD, stem, 0.0075, 8);
      const leaf = (u: number, e: number, big: number) => { const p = on(Math.sin(u * 9.5) * 0.022, A + L * u, 0.024); k.at(p[0], p[1], p[2], Math.PI / 4, () => blade(k, GOLD, swing([[0, 0, 0], [e * 0.03 * big, 0.035 * big, 0.02], [e * 0.05 * big, 0.085 * big, 0.026], [e * 0.034 * big, 0.135 * big, 0.012]], 5), 0.034 * big, 0.012)); };
      for (let i = 0; i < 12; i++) leaf(0.1 + (i / 12) * 0.82, i % 2 ? 1 : -1, 1.05 - 0.3 * (i / 12));
      for (let i = 0; i < 9; i++) { const u = 0.16 + (i / 9) * 0.76, p = on(Math.sin(u * 9.5) * 0.022 + (i % 2 ? -0.03 : 0.03), A + L * u, 0.034); k.ball(GOLD, p, 0.0115, 10); }
      const foot = on(0, A + 0.09, 0.03);
      k.at(foot[0], foot[1], foot[2], Math.PI / 4, () => { for (const e of [-1, 1]) { k.tube(GOLD, swing([[0, 0, 0], [e * 0.045, 0.028, 0.01], [e * 0.062, -0.005, 0.006], [e * 0.03, -0.018, 0.006], [0, 0, 0.004]], 5), 0.008, 8); blade(k, GOLD, swing([[0, 0, 0], [e * 0.025, -0.05, 0.01], [e * 0.05, -0.085, 0.022], [e * 0.042, -0.125, 0.03]], 5), 0.026); } k.ball(GOLD, [0, 0, 0.012], 0.016, 12); });
    });
  });
}
/** red marble under a statue of the oval: who stands on it, his height with the slab he is cut from */
function plinth(k: HallKit, who: Who, h: number, turn: number, mirror = false) {
  const w = 0.4, d = 0.35, y = 0.84;
  k.mould(RED, [[-w, d], [w, d], [w, -d], [-w, -d]], [[0.012, 0], [0.012, 0.05], [0, 0.06], [0, y - 0.012], [-0.012, y], [-d, y]], true);
  k.at(0, y, 0, 0, () => k.stand(`ruler-${who}${mirror ? '~' : ''}`, MIDDLE[who][0] * (mirror ? -1 : 1), -0.004, MIDDLE[who][1], h, turn, MARBLE));
}
/** Stone pedestal of the pairs, a hollow die between a moulded foot and a wide cap, a sunk field on every side */
function pedestal(k: HallKit, who: Who, h: number, turn: number, mirror = false) {
  const P: V2[] = [[-0.33, 0.33], [0.33, 0.33], [0.33, -0.33], [-0.33, -0.33]], hollow = Array.from({ length: 13 }, (_, i): V2 => { const u = i / 12; return [0.155 * (1 - u) ** 2.4, 0.2 + 0.47 * u]; });
  k.mould(STONE, P, [[0.24, 0], [0.24, 0.085], [0.23, 0.095], [0.225, 0.105], [0.21, 0.13], [0.185, 0.145], [0.185, 0.16], [0.175, 0.18], [0.155, 0.19], ...hollow, [0.012, 0.67], [0.012, 0.69], [0.03, 0.7], [0.036, 0.715], [0.075, 0.755], [0.085, 0.76], [0.085, 0.775], [0.125, 0.785], [0.13, 0.8], [0.125, 0.835], [0.1, 0.85], [-0.33, 0.855]], true);
  for (let s = 0; s < 4; s++) k.at(0, 0, 0, (s * Math.PI) / 2, () => {
    const off = (y: number) => { const u = Math.max(0, Math.min(1, (y - 0.2) / 0.47)); return 0.33 + 0.155 * (1 - u) ** 2.4; }, lean = (u: number, v: number, o: number): V3 => [u * (off(v) - 0.07), v, off(v) + o];
    const E: V2[] = [...Array.from({ length: 9 }, (_, i): V2 => [1, 0.25 + 0.36 * (i / 8)]), ...Array.from({ length: 9 }, (_, i): V2 => [-1, 0.61 - 0.36 * (i / 8)]), [1, 0.25]];
    k.rib(STONE, E, lean, 0.028, 0.011);
  });
  k.at(0, 0.85, 0, 0, () => k.stand(`ruler-${who}${mirror ? '~' : ''}`, MIDDLE[who][0] * (mirror ? -1 : 1), 0, MIDDLE[who][1], h, turn, MARBLE));
}
void acanthus; void husks; void SLAB;

/** six of them were photographed well enough to be carved anew; who stands where follows the same pictures as far as they show it */
export type Who = 'laurel' | 'lion' | 'blessing' | 'baton' | 'crossed' | 'wig';
export const TALL: Record<Who, number> = { laurel: 1.96, lion: 1.93, blessing: 1.95, baton: 1.95, crossed: 1.93, wig: 1.98 };
const MIDDLE: Record<Who, V2> = { laurel: [0.047, 0.143], lion: [0.149, 0.100], blessing: [0.040, 0.065], baton: [0.120, 0.058], crossed: [0.116, 0.062], wig: [-0.018, 0.027] };
/** before the pillars: signs of x and z, and how they are turned from facing the middle */
const OVAL_: Array<[Who, number, number, 0 | 1, number]> = [
  ['blessing', 1, 1, 0, 0], ['crossed', -1, 1, 0, 0], ['baton', 1, 1, 1, 0], ['laurel', -1, 1, 1, 0],
  ['lion', 1, -1, 0, 0], ['baton', -1, -1, 0, 0], ['crossed', 1, -1, 1, 0], ['blessing', -1, -1, 1, 0],
];
/** beside the columns: along x and across, looking out of the oval and into it */
const PAIRS: Array<[number, number, Who, Who]> = [[1, 1, 'wig', 'lion'], [1, -1, 'laurel', 'baton'], [-1, 1, 'crossed', 'wig'], [-1, -1, 'lion', 'laurel']];
export function figures(k: HallKit) {
  k.one('emperor', () => emperor(k));
  for (const [who, sx, sz, i, more] of OVAL_) {
    const [x, z] = i ? STAND.near : STAND.far, a = Math.atan2(-sx * x, -sz * z);
    k.at(sx * x, 0, sz * z, i ? a * 0.5 + (sz > 0 ? Math.PI : 0) * 0.5 * Math.sign(a) : a, () => k.one('statue', () => plinth(k, who, TALL[who], more, sx < 0)));
  }
  for (const [sx, sz, a, b] of PAIRS) k.at(sx * COLUMN.x, 0, sz * 3.84, 0, () => k.one('pair', () => {
    k.box(BROWN, -1.27, 1.27, 0, ORDER.socle - 0.004, -0.68, 0.68);
    for (const [e, who] of [[1, a], [-1, b]] as Array<[number, Who]>) k.at(e * 0.6, ORDER.socle - 0.004, 0, (e * Math.PI) / 2, () => pedestal(k, who, TALL[who], 0, sz * e < 0));
  }));
  // busts in the oval niches of the bulging walls: one of them is in "… stitched 8", the others stand in with him
  for (const sx of [1, -1]) for (const sz of [1, -1]) BULGES.forEach((b, i) => {
    const m = new Way(b).map(), p = m([0, 3.62 + 0.288, -0.05]), q = m([0, 3.9, 1]), [x, z] = [sx * p[0], sz * p[2]];
    k.stand(`niche-bust${(i + (sx > 0 ? 0 : 1) + (sz > 0 ? 0 : 1)) % 2 ? '~' : ''}`, x, p[1], z, 0.75, Math.atan2(sx * (q[0] - p[0]), sz * (q[2] - p[2])), MARBLE);
  });
}
