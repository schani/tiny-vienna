import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { letters, width } from './letters';

/**
 * Memorial for the Austrian Jewish victims of the Shoah, Rachel Whiteread, 2000. A library cast in concrete, turned inside out: the shelves show the fore-edges
 * of the books. Own frame: x along the long side, the door at +x. Size from the survey (10.3 by 7.3 m) and Wikipedia (3.8 m high, 6640 books);
 * rows, blocks, corners, door from Panoramax b7f78fbd (2026) and "HaShoah Memorial, Vienna P1210347/49/51" on Commons.
 */
const STONE = '#d2cab6';
const SMOOTH = '#dad3c1';
const DOOR = '#d6cdb7';
const SEAM = '#4e4b45';
const CUT = '#57534b';
const ROWS = 11;
/** half length and half width at the fore-edges */
export const [HL, HW] = [5.15, 3.63];
const [Y0, TOP] = [0.4, 4.2];
const [SHELF, ROW] = [Y0 + 0.03, 0.307];
const BOOKS = SHELF + ROWS * ROW;
const DEEP = 0.2;
const hash = (a: number, b: number) => { const k = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return k - Math.floor(k); };

/** books of one row between x0 and x1, each with two boards and a hollow fore-edge */
function books(p: Part, x0: number, x1: number, y0: number, y1: number, tone: number, seed: number) {
  const n = Math.max(1, Math.round((x1 - x0) / 0.0555));
  const w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const l = x0 + i * w;
    const k = hash(i + seed, seed * 3.7);
    // all of one edition, a millimetre in or out as they were pushed in
    const [f, g] = [-0.004 * k, -0.016 - 0.004 * k];
    const light = tone * (0.96 + 0.07 * hash(seed, i));
    const [a, b, c, d] = [l + 0.002, l + 0.012, l + w - 0.012, l + w - 0.002];
    const strip = (u: number, zu: number, v: number, zv: number, s: number) => p.quad(STONE, [u, y0, zu], [v, y0, zv], [v, y1, zv], [u, y1, zu], light * s);
    strip(a, g - 0.02, a + 0.0015, f, 0.62);
    strip(a + 0.0015, f, b, f, 1);
    strip(b, f, (b + c) / 2, g, 0.8);
    strip((b + c) / 2, g, c, f, 0.92);
    strip(c, f, d, f, 1);
  }
  p.quad(STONE, [x0, y1, 0], [x1, y1, 0], [x1, y1, -DEEP], [x0, y1, -DEEP], tone * 0.8);
  p.quad(STONE, [x0, y0, -DEEP], [x1, y0, -DEEP], [x1, y0, 0], [x0, y0, 0], tone * 0.6);
  for (const [x, s] of [[x0, -1], [x1, 1]]) {
    const q: [V3, V3, V3, V3] = [[x, y0, 0], [x, y0, -DEEP], [x, y1, -DEEP], [x, y1, 0]];
    if (s > 0) p.quad(STONE, ...q, tone * 0.85);
    else p.quad(STONE, q[1], q[0], q[3], q[2], tone * 0.85);
  }
}

/** smooth slanting end of a row, from the post at `a` out to the first book at `b` */
function splay(p: Part, a: number, b: number, y0: number, y1: number) {
  const back = -0.13;
  if (a < b) p.quad(SMOOTH, [a, y0, back], [b, y0, -0.004], [b, y1, -0.004], [a, y1, back], 0.92);
  else p.quad(SMOOTH, [b, y0, -0.004], [a, y0, back], [a, y1, back], [b, y1, -0.004], 0.92);
  const [l, r] = [Math.min(a, b), Math.max(a, b)];
  p.up(SMOOTH, [b, y1, -0.004], [a, y1, back], [b, y1, back]);
  p.quad(SMOOTH, [l, y0, back], [r, y0, back], [r, y0, -0.004], [l, y0, back], 0.6);
}

/** one side `len` long, its fore-edges in the plane z = 0; the door takes the middle three of seven blocks and all but three rows */
function side(p: Part, len: number, blocks: number, door: boolean, seed: number) {
  const [x0, x1] = [DEEP + 0.01, len - DEEP - 0.01];
  const w = (x1 - x0) / blocks;
  const gate = SHELF + (ROWS - 3) * ROW - 0.024;
  if (door) {
    p.flat(SEAM, DEEP, x0 + 2 * w, Y0, gate, -DEEP + 0.01, 0.7);
    p.flat(SEAM, x0 + 5 * w, len - DEEP, Y0, gate, -DEEP + 0.01, 0.7);
  }
  p.flat(SEAM, DEEP, len - DEEP, door ? gate : Y0, BOOKS, -DEEP + 0.01, 0.7);
  for (let r = 0; r < ROWS; r++)
    for (let b = 0; b < blocks; b++) {
      if (door && r < ROWS - 3 && b > 1 && b < 5) continue;
      const y = SHELF + r * ROW;
      const [l, h] = [b === 0, b === blocks - 1];
      const [t, u] = [y + ROW - 0.024, 0.045];
      if (l) splay(p, x0, x0 + u, y, t);
      if (h) splay(p, x1, x1 - u, y, t);
      books(p, x0 + b * w + (l ? u : 0.003), x0 + (b + 1) * w - (h ? u : 0.003), y, t, 0.93 + 0.12 * hash(b + seed, r) - (hash(r, b * seed) > 0.9 ? 0.07 : 0), seed + r * 31 + b * 7);
    }
  // smooth band over the books and the slab on it
  p.flat(SMOOTH, 0.05, len - 0.05, BOOKS - 0.02, TOP - 0.16, -0.05);
  if (door) leaves(p, x0 + 2 * w, x0 + 5 * w, gate);
}

/** the double door: no handles, only the holes for them; what was hollow stands out and the other way round */
function leaves(p: Part, x0: number, x1: number, top: number) {
  const m = (x0 + x1) / 2;
  const back = -0.42;
  // smooth reveal, flat outer frame, stepped architrave
  for (const s of [-1, 1]) {
    const x = s < 0 ? x0 : x1;
    const q: [V3, V3, V3, V3] = [[x, Y0, 0], [x, Y0, back], [x, top, back], [x, top, 0]];
    s < 0 ? p.quad(SMOOTH, ...q, 0.9) : p.quad(SMOOTH, q[1], q[0], q[3], q[2], 0.9);
  }
  p.quad(SMOOTH, [x0, top, back], [x1, top, back], [x1, top, 0], [x0, top, 0], 0.72);
  p.flat(DOOR, x0, x1, Y0, top, back, 0.94);
  const half = (x1 - x0) / 2;
  for (const [a, b, d] of [[half - 0.17, half - 0.05, 0.03], [half - 0.23, half - 0.17, 0.07]]) {
    for (const s of [-1, 1]) p.box(DOOR, m + Math.min(s * a, s * b), m + Math.max(s * a, s * b), Y0, top - (half - b), back, back + d);
    p.box(DOOR, m - b, m + b, top - (half - a), top - (half - b), back, back + d);
  }
  const [w, h] = [half - 0.23, top - 0.23];
  const z = back + 0.04;
  p.box(SEAM, m - w, m + w, Y0, h, back, back + 0.01);
  for (const s of [-1, 1]) {
    const [l, r] = [Math.min(m + s * 0.008, m + s * (w - 0.01)), Math.max(m + s * 0.008, m + s * (w - 0.01))];
    p.box(DOOR, l, r, Y0 + 0.02, h - 0.015, back, z);
    // two columns of panels: tall, nearly square, tall; each a rim, a hollow and a raised field
    const c = (l + r) / 2;
    const H = h - Y0;
    for (const e of [-1, 1]) for (const [a, b] of [[0.15, 0.5], [0.54, 0.66], [0.7, 0.965]]) {
      const [u, v] = [Math.min(c + e * 0.045, c + e * ((r - l) / 2 - 0.1)), Math.max(c + e * 0.045, c + e * ((r - l) / 2 - 0.1))];
      const [y0, y1] = [Y0 + a * H, Y0 + b * H];
      // rim, hollow and raised field; slopes carry their own shade, for the door lies in the building's shadow half the day
      const step = (g0: number, d0: number, g1: number, d1: number, k: number) => {
        const at = (g: number, d: number): V3[] => [[u + g, y0 + g, z + d], [v - g, y0 + g, z + d], [v - g, y1 - g, z + d], [u + g, y1 - g, z + d]];
        const [o, i] = [at(g0, d0), at(g1, d1)];
        const up = d1 > d0 ? 1 : -1;
        [1 - 0.42 * up, 1 - 0.2 * k, 1 + 0.1 * up, 1 + 0.05 * k].forEach((l, n) => p.quad(DOOR, o[n], o[(n + 1) % 4], i[(n + 1) % 4], i[n], l));
      };
      step(0, 0.001, 0.014, 0.024, 1);
      step(0.014, 0.024, 0.032, 0.024, 0);
      step(0.032, 0.024, 0.046, 0.004, -1);
      step(0.046, 0.004, 0.075, 0.022, 1);
      p.flat(DOOR, u + 0.075, v - 0.075, y0 + 0.075, y1 - 0.075, z + 0.022, 1.04);
    }
    p.arc('#2f2d29', m + s * 0.075, Y0 + 0.52 * H, 0, 0.022, z, z + 0.004, 0, Math.PI * 2);
  }
}

/** the ceiling rose of the room, seen from above: rings and a hole that drains the roof */
function rose(p: Part) {
  const y = TOP - 0.02;
  const ring = (prof: Pt2[]) => p.lathe(SMOOTH, prof, 0, 0, 48);
  ring([[1.72, y - 0.05], [1.72, y - 0.01], [1.66, y + 0.02], [1.58, y + 0.02], [1.52, y - 0.015], [1.4, y - 0.02], [1.34, y + 0.01], [1.2, y + 0.03], [1.06, y + 0.01], [1, y - 0.03], [0.62, y - 0.035], [0.56, y], [0.42, y + 0.015], [0.3, y - 0.01], [0.26, y - 0.06]]);
  p.lathe('#2f2d29', [[0.26, y - 0.045], [0, y - 0.045]], 0, 0, 20);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; p.ball(SMOOTH, [Math.sin(a) * 0.81, y - 0.035, Math.cos(a) * 0.81], [0.1, 0.03, 0.1], 8); }
}

/** places where Austrian Jews were murdered, as they run round the foot of the memorial */
const PLACES = 'Auschwitz,Belzec,Bergen-Belsen,Brčko,Buchenwald,Chelmno,Dachau,Flossenbürg,Groß-Rosen,Gurs,Hartheim,Izbica,Jasenovac,Jungfernhof,Kaiserwald,Kielce,Kowno,Lagow,Litzmannstadt,Lublin,Majdanek,Maly Trostinec,Mauthausen,Minsk,Mittelbau/Dora,Modliborzyce,Natzweiler,Neuengamme,Nisko,Opatow,Opole,Ravensbrück,Rejowiec,Riga,Šabac,Sachsenhausen,Salaspils,San Sabba,Sobibor,Stutthof,Theresienstadt,Trawniki,Treblinka,Wlodawa,Zamosc'.split(',');

/** the memorial round its middle, its door at +x */
export function memorial(): Part {
  const p = new Part();
  const ring: Pt2[] = [[-HL, HW], [HL, HW], [HL, -HW], [-HL, -HW]];
  ring.forEach((a, i) => p.on(a, ring[(i + 1) % 4], (q, l) => side(q, l, i % 2 ? 7 : 10, i === 1, 11 + i * 17)));
  // posts in the corners; the joints of the rows run round them, and the rows end in a splay beside them
  for (const x of [-1, 1]) for (const z of [-1, 1]) {
    const c = (a: number, b: number): [number, number] => (a > 0 ? [b - 0.2, b - 0.06] : [-b + 0.06, -b + 0.2]);
    const [[x0, x1], [z0, z1]] = [c(x, HL), c(z, HW)];
    p.box(SEAM, x0 + 0.02, x1 - 0.02, Y0, BOOKS, z0 + 0.02, z1 - 0.02, true, 0.8);
    for (let r = 0; r < ROWS; r++) p.box(SMOOTH, x0, x1, SHELF + r * ROW, SHELF + (r + 1) * ROW - 0.024, z0, z1, true, 0.94 + 0.08 * hash(r, x * 3 + z));
  }
  // slab with a shallow rim
  const at = (d: number): Pt2[] => [[-HL + d, HW - d], [HL - d, HW - d], [HL - d, -HW + d], [-HL + d, -HW + d]];
  p.volume(at(0.02), TOP - 0.16, TOP, SMOOTH, SMOOTH, [at(0.55)]);
  p.run(at(0.02), [[-0.04, TOP - 0.161], [0, TOP - 0.16]], SMOOTH, true);
  p.run([...at(0.55)].reverse(), [[0, TOP], [0.05, TOP - 0.07]], SMOOTH, true);
  p.volume(at(0.5), TOP - 0.2, TOP - 0.07, SMOOTH, null);
  rose(p);
  return p;
}

/** the low platform; x0 to x1 and z0 to z1 its edges in the memorial's frame */
export function platform(p: Part, x0: number, x1: number, z0: number, z1: number) {
  const m: Mat = '#d3ccbb';
  const at = (d: number): Pt2[] => [[x0 + d, z1 - d], [x1 - d, z1 - d], [x1 - d, z0 + d], [x0 + d, z0 + d]];
  // a kerb 35 cm wide, mitred at the corners, round one smooth field
  const K = 0.35;
  p.volume(at(0.012), Y0 - 0.012, Y0, '#c6c0b0', null, [at(K)]);
  p.run(at(0), [[0, -0.6], [0, Y0 - 0.012], [-0.012, Y0]], '#b8b2a3', true);
  p.volume(at(K - 0.01), Y0 - 0.03, Y0 - 0.008, '#8f8a7d', null);
  p.volume(at(K + 0.008), Y0 - 0.03, Y0 + 0.001, m, m);
  const y = Y0 + 0.005;
  const seam = (a: Pt2, b: Pt2, w = 0.004) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); const [u, v] = [(-(b[1] - a[1]) / l) * w, ((b[0] - a[0]) / l) * w]; p.up('#8a8579', [a[0] - u, y, a[1] - v], [b[0] - u, y, b[1] - v], [b[0] + u, y, b[1] + v]); p.up('#8a8579', [a[0] - u, y, a[1] - v], [b[0] + u, y, b[1] + v], [a[0] + u, y, a[1] + v]); };
  p.detail(0.02, () => {
    at(0.012).forEach((a, i) => seam(a, at(K)[i]));
    // the field before the door is a slab of its own
    for (const z of [z0 + K, z1 - K]) seam([HL + 0.02, Math.sign(z) * HW], [HL + 0.02, z]);
    for (const e of [-1, 1]) for (const i of [1, 2]) { const x = x0 + ((x1 - x0) * i) / 3; seam([x, e > 0 ? z1 - K : z0 + K], [x, e > 0 ? z1 - 0.012 : z0 + 0.012]); }
  });
  /** the names in threes, one under the other, their feet toward the outside */
  const threes = (from: number, n: number, a: Pt2, b: Pt2) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [u, v] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    for (let g = 0; g < n; g++) for (let r = 0; r < 3; r++) {
      const s = PLACES[(from + g) * 3 + r];
      const t = ((g + 0.5) / n) * l - 0.45 + (width(s, 0.15) * 0.105) / 2;
      const d = 0.44 + r * 0.17;
      letters(p, CUT, s, 0.105, (e, f) => [a[0] + u * (t + e) - v * (d - f), y, a[1] + v * (t + e) + u * (d - f)], 0.13, 0.15);
    }
  };
  threes(0, 6, [HL, -HW], [-HL, -HW]);
  threes(6, 3, [-HL, -HW], [-HL, HW]);
  threes(9, 6, [-HL, HW], [HL, HW]);
  // before the door: German on the left, English on the right, a star and Hebrew between and below. For the reader, who faces the door, right is -z
  const text = (s: string, x: number, z: number, h: number) => letters(p, CUT, s, h, (e, f) => [x - f, y, z - e], 0.12, 0.16);
  ['Zum Gedenken an die mehr als 65.000 österreichischen', 'Juden, die in der Zeit von 1938 bis 1945 von den', 'Nationalsozialisten ermordet wurden'].forEach((s, i) => text(s, HL + 0.62 + i * 0.16, 2.05, 0.1));
  ['In commemoration of more than 65.000 Austrian Jews', 'who were killed by the Nazis between', '1938 and 1945.'].forEach((s, i) => text(s, HL + 0.62 + i * 0.16, -2.05, 0.1));
  const he = (s: string) => [...s].reverse().join('');
  text(`${he('יהודים אוסטריים')} 65.000${he('זכר למעלה מ-')}`, HL + 1.5, 0, 0.13);
  text(`1945-1938 ${he('שנרצחו בשנים')}`, HL + 1.72, 0, 0.13);
  text(he('ע"י הפושעים הנציונלסוציאליסטים ימ"ש'), HL + 1.94, 0, 0.13);
  // star of David, two triangles of thin lines
  for (const t of [0, 1]) for (let i = 0; i < 3; i++) { const q = (k: number): Pt2 => { const g = ((k * 120 + t * 180) * Math.PI) / 180; return [HL + 0.92 + Math.cos(g) * 0.2, Math.sin(g) * 0.2]; }; seam(q(i), q(i + 1), 0.009); }
}
