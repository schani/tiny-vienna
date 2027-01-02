import { ways } from '../../throughWays';
import { museumFront } from '../../museumPassage';
import interiors from '../../interiors.json';
import { sitting } from './stephansplatzFigures';
import { offset, Part, type Mat, type V3, type Win } from '../../heroes/iconicKit';
import { bands, scrollwork, swag } from '../../heroes/palaceKit';
import { mask } from '../../heroes/ringOrnament';
import { shield } from '../../landmarks/arkaden/house';
import { frame, joints, tendril } from '../../landmarks/arkaden/kit';
import { bracket, GLASS, stamp } from '../../landmarks/palais-ephrussi/kit';
import type { Pieces, Place } from '../plan';

/** Things that only houses on Stephansplatz have. They stand on the plane z = 0 of their front, x in metres from its left end. */

type Draw = (p: Part, at: Place) => void;

/** the same few numbers for the same thing at each start */
const chance = (i: number, k = 1): number => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

/** seams between slabs on a stretch of wall `long` metres to the right of its place */
export const seams = (long: number, y0: number, y1: number, h: number, len: number, m: Mat, wins: Win[], z = 0): Draw => (p, { x0 }) =>
  joints(p, m, x0, x0 + long, y0, y1, h, wins, len, z);

/** glazing in posts and rails, flat, from x0 to x1 */
export function glazing(p: Part, frame: Mat, glass: Mat, x0: number, x1: number, y0: number, y1: number, z: number, posts: number[], rails: number[] = [], bar = 0.09): void {
  p.flat(glass, x0, x1, y0, y1, z);
  for (const x of [x0 + bar / 2, ...posts, x1 - bar / 2]) p.box(frame, x - bar / 2, x + bar / 2, y0, y1, z, z + 0.08);
  for (const y of [y0 + bar / 2, ...rails, y1 - bar / 2]) p.box(frame, x0, x1, y - bar / 2, y + bar / 2, z, z + 0.07);
}

/** slatted roller blinds before panes, let down by different lengths; [middle, width, sill, head] */
export const blinds = (list: Array<[number, number, number, number]>, m: Mat, share = 0.6, z = -0.2): Draw => (p) => {
  list.forEach(([x, w, lo, hi], i) => {
    const t = chance(i);
    if (t > 0.86) return;
    // most hang half way down, some to the sill
    const y = t < 0.3 ? lo + 0.02 : hi - (hi - lo) * (share * (0.55 + chance(i, 2) * 0.8));
    p.box(m, x - w / 2 + 0.03, x + w / 2 - 0.03, Math.max(lo + 0.02, y), hi, z - 0.02, z);
    p.detail(0.03, () => { for (let v = hi - 0.1; v > Math.max(lo, y) + 0.05; v -= 0.1) p.flat('sash#55565a', x - w / 2 + 0.04, x + w / 2 - 0.04, v, v + 0.018, z + 0.004); });
  });
};

/** portal of brown stone: arch between fluted posts, a flat roof on heavy scrolls */
export const portal = (half: number, top: number, stone: Mat, door: Mat): Draw => (p, { x0: x }) => {
  const r = half - 0.75, spring = top - 1.05 - r;
  p.wall(stone, x - half, x + half, 0, top - 0.5, [{ x, w: r * 2, lo: 0, hi: spring + r, arch: true }], 0.26, 0.5);
  for (const s of [-1, 1]) p.quad(stone, [x + s * half, 0, s > 0 ? 0.26 : 0], [x + s * half, 0, s > 0 ? 0 : 0.26], [x + s * half, top - 0.5, s > 0 ? 0 : 0.26], [x + s * half, top - 0.5, s > 0 ? 0.26 : 0]);
  p.arc(stone, x, spring, r, r + 0.2, 0.26, 0.34, 0, Math.PI, 18);
  // leaves of the gate with panels, a lunette above
  const z = -0.18;
  p.flat(door, x - r, x + r, 0, spring + r, z);
  for (const s of [-1, 1]) for (const [a, b] of [[0.18, 0.95], [1.1, 1.9], [2.02, spring - 0.12]]) p.box(door, x + s * r * 0.5 - r * 0.38, x + s * r * 0.5 + r * 0.38, a, b, z, z + 0.05);
  p.box(door, x - r, x + r, spring - 0.08, spring + 0.08, z, z + 0.1);
  p.box(door, x - 0.05, x + 0.05, 0, spring + r - 0.05, z, z + 0.08);
  for (const s of [-1, 1]) {
    const u = x + s * (half - 0.34);
    p.box(stone, u - 0.27, u + 0.27, 0, 0.55, 0.26, 0.44);
    p.box(stone, u - 0.22, u + 0.22, 0.55, top - 1.45, 0.26, 0.36);
    p.detail(0.06, () => { for (const d of [-0.12, 0, 0.12]) p.box(stone, u + d - 0.03, u + d + 0.03, 0.75, top - 1.6, 0.36, 0.39); });
    bracket(p, stone, u, top - 1.45, top - 0.42, 0.26, 0.72, 0.36);
  }
  p.run([[x - half, 0.26], [x + half, 0.26]], [[0, top - 0.5], [0.12, top - 0.46], [0.62, top - 0.4], [0.78, top - 0.3], [0.86, top - 0.12], [0.86, top - 0.05], [-0.24, top + 0.03]], stone);
  for (const s of [-1, 1]) p.box(stone, x + s * half - 0.02, x + s * half + 0.02, top - 0.42, top, 0, 1.08);
};

/** the storey of glass with a terrace over the eaves of the Hotel am Stephansplatz */
export function hotelTop(p: Part): void {
  const [a, b] = [0.1, 20.0], [y0, y1] = [24.5, 26.5], z = -0.62, grey = 'metal#6c7072';
  p.box('metal#8b9290', a, b, y0 - 0.06, y0 + 0.05, -1.2, 0.2);
  p.box('#8b8e8c', a, b, y0, y1, -1.1, z - 0.04);
  for (const [f, t] of [[1.5, 5.35], [6.05, 9.85], [10.5, 14.3], [15.0, 19.6]]) glazing(p, grey, 'sky#6f7f7a', f, t, y0 + 0.1, y1 - 0.12, z, [f + (t - f) * 0.24, f + (t - f) * 0.5, f + (t - f) * 0.76]);
  p.box(grey, a - 0.1, b + 0.15, y1 - 0.08, y1 + 0.14, -1.6, -0.1, true);
  // railing of steel and panes, sunshades closed
  p.railing('metal#565b5d', a, b, y1 + 0.14, 1.05, -0.35, 0.95, 0.045);
  for (const y of [0.4, 0.62, 0.84]) p.box('metal#565b5d', a, b, y1 + y, y1 + y + 0.025, -0.37, -0.35);
  p.quad('sky#9db0ac', [a, y1 + 0.25, -0.42], [b, y1 + 0.25, -0.42], [b, y1 + 1.1, -0.42], [a, y1 + 1.1, -0.42]);
  for (const [i, x] of [2.0, 6.6, 10.9, 17.4].entries()) { p.limb('iron#55585a', [x, y1, -1.5], [x, y1 + 2.6, -1.5], 0.03, 0.03, 6); p.limb('#dccfb0', [x, y1 + 1.15 + i * 0.04, -1.5], [x + 0.04, y1 + 2.5, -1.5], 0.17, 0.05, 8); }
}

const STEEL = 'metal#b9bec0', SMOKE = 'sky#7b8b92';
/** two storeys of glass on the corner of Stephansplatz 11: its side of 7.9 m; `long`: length, `y0`: where the stone ends */
export const glassBox = (long: number, y0: number, posts: number[], start = 0): Draw => (p) => {
  const [y1, mid, z] = [30.6, 26.75, 0.05];
  glazing(p, STEEL, SMOKE, start, long, y0, y1, z, posts, [mid], 0.11);
  p.box('metal#d3d6d6', start, long, y1, y1 + 0.42, -0.5, z + 0.16, true);
  p.box('metal#9aa0a2', start, long, y0 - 0.12, y0, -0.3, z + 0.12, true);
};

/** what stands over the stone front of Stephansplatz 11: storeys of white glazing, set back */
export function attic11(p: Part): void {
  const [a, b] = [4.35, 12.75], z = -0.5;
  p.box('#cfd2d1', a, b, 24.2, 26.6, -1.2, z - 0.05);
  glazing(p, 'metal#dcdfde', 'sky#8fa6ab', a, b, 24.35, 25.85, z, [1, 2, 3, 4, 5, 6, 7].map((i) => a + (i * (b - a)) / 8), [], 0.08);
  p.box('metal#e4e6e4', a, b, 25.9, 26.45, -1.4, z + 0.32, true);
  // glass parapet of the terrace, the last storey behind it
  p.quad('sky#a9bdbd', [a, 26.45, z + 0.22], [b, 26.45, z + 0.22], [b, 27.5, z + 0.22], [a, 27.5, z + 0.22]);
  for (let i = 0; i <= 5; i++) p.box('metal#9aa0a2', a + (i * (b - a)) / 5 - 0.02, a + (i * (b - a)) / 5 + 0.02, 26.45, 27.52, z + 0.2, z + 0.26);
  glazing(p, 'metal#e4e6e4', 'sky#8fa6ab', a, b, 26.45, 28.3, -2.4, [1, 2, 3, 4, 5].map((i) => a + (i * (b - a)) / 6), [], 0.1);
  p.box('metal#d9dbda', a - 0.2, b, 28.3, 28.75, -5, -1.9, true);
  // the sign of an insurance company on the edge of the glass
  p.box('#eceae4', -1.75, -0.35, 23.0, 25.05, 0.05, 0.85, true);
  p.text('#b0302a', 'GENERALI', -1.05, 23.35, 0.24, 0.85, 0.02);
  p.detail(0.1, () => { p.ball('#b0302a', [-1.05, 24.3, 0.86], [0.3, 0.2, 0.02], 8); p.limb('#b0302a', [-1.3, 24.05, 0.87], [-1.35, 23.8, 0.87], 0.05, 0.03, 5); p.limb('#b0302a', [-0.85, 24.05, 0.87], [-0.8, 23.8, 0.87], 0.05, 0.03, 5); p.ball('#b0302a', [-0.78, 24.45, 0.86], [0.13, 0.14, 0.02], 8); });
}

/** Stephansplatz 10: a narrow front of black slabs before the wall of its neighbour, with trays of white sheet metal under its windows */
export const slate = (from: number, to: number, axes: number[], rows: Array<[number, number]>): Draw => (p) => {
  const dark = '#5d6164', z = 0.2, w = 1.28, top = 24.45;
  const y0 = 7.4;
  rows.forEach(([lo, hi], r) => {
    const [a, b] = [r ? (rows[r - 1][1] + lo) / 2 : y0, r + 1 < rows.length ? (hi + rows[r + 1][0]) / 2 : top];
    const wins = axes.map((x): Win => ({ x, w: w - 0.04, lo, hi: hi - 0.02 }));
    p.wall(dark, from, to, a, b, wins, z, 0.42);
    joints(p, '#4c5053', from, to, a, b, 0.94, wins.map((o) => ({ ...o, w: o.w + 0.02 })), 1.1, z);
  });
  p.quad(dark, [from, y0, 0], [from, y0, z], [from, top, z], [from, top, 0]);
  p.quad(dark, [to, y0, z], [to, y0, 0], [to, top, 0], [to, top, z]);
  p.box(dark, from, to, y0 - 0.04, y0, 0, z);
  // trays with panes as parapets, brackets of black steel between them
  rows.slice(1).forEach(([lo], r) => {
    for (const [i, x] of axes.entries()) {
      p.box('metal#d9dcda', x - 0.72, x + 0.72, lo - 0.42, lo + 0.02, z, z + 0.62, true);
      for (const [u0, v0, u1, v1] of [[x - 0.68, z + 0.58, x + 0.68, z + 0.58], [x - 0.68, z, x - 0.68, z + 0.58], [x + 0.68, z + 0.58, x + 0.68, z]]) {
        p.quad('sky#a7b9b6', [u0, lo + 0.05, v0], [u1, lo + 0.05, v1], [u1, lo + 1.0, v1], [u0, lo + 1.0, v0]);
        p.quad('sky#a7b9b6', [u1, lo + 0.05, v1], [u0, lo + 0.05, v0], [u0, lo + 1.0, v0], [u1, lo + 1.0, v1]);
      }
      p.box('metal#c8ccca', x - 0.7, x + 0.7, lo + 0.99, lo + 1.03, z + 0.56, z + 0.6, true);
      // plants on the lowest ones
      if (r === 0) p.detail(0.12, () => { for (let k = 0; k < 9; k++) { const u = x - 0.55 + k * 0.135, t = 0.35 + chance(k + i * 9) * 0.45; p.limb('#5c7442', [u, lo + 0.05, z + 0.32], [u + (chance(k, 3) - 0.5) * 0.25, lo + t, z + 0.34 + (chance(k, 4) - 0.5) * 0.3], 0.05, 0.015, 4); } });
      if (i) { const u = (x + axes[i - 1]) / 2; p.box('#43474a', u - 0.1, u + 0.1, lo - 0.72, lo + 0.95, z, z + 0.42); }
    }
  });
  // piers at both sides run up beside a bay of glass
  for (const [a, b] of [[from, from + 0.62], [to - 0.66, to]]) p.box(dark, a, b, top, 28.35, -1.2, z + 0.1, true);
  const [l, r] = [from + 0.75, to - 0.8], c = (l + r) / 2;
  p.box('#d8dbd9', l, r, top, 28.3, -1.6, -0.3);
  for (const [a, b] of [[l, c - 1.35], [c + 1.35, r]]) glazing(p, 'metal#e2e5e3', 'sky#c3cfcd', a, b, top, 26.55, 0.1, [], [], 0.07);
  glazing(p, 'metal#eceeed', 'sky#9fb3b5', c - 1.35, c + 1.35, 23.0, 28.0, 0.24, [c], [25.4, 27.15], 0.1);
  p.box('metal#d9dcda', c - 1.75, c + 1.75, 22.9, 23.3, z, z + 0.75, true);
  p.quad('sky#a7b9b6', [c - 1.7, 23.3, z + 0.7], [c + 1.7, 23.3, z + 0.7], [c + 1.7, 24.5, z + 0.7], [c - 1.7, 24.5, z + 0.7]);
  // roof of glass over the bay
  p.quad('sky#a9c2bf', [c - 1.8, 28.2, 1.05], [c + 1.8, 28.2, 1.05], [c + 1.8, 28.75, -0.2], [c - 1.8, 28.75, -0.2]);
  p.quad('sky#a9c2bf', [c + 1.8, 28.18, 1.05], [c - 1.8, 28.18, 1.05], [c - 1.8, 28.73, -0.2], [c + 1.8, 28.73, -0.2]);
  for (const s of [-1, 0, 1]) p.limb('metal#8d9496', [c + s * 1.7, 28.2, 1.02], [c + s * 1.7, 28.75, -0.2], 0.03, 0.03, 4);
  p.box('metal#c9cdcb', from, to, 28.35, 28.6, -1.6, -0.1, true);
};

/**
 * The arms of Cardinal Innitzer in split stone, set flat into the plaster where the two houses meet, with the name of the house below:
 * laid stone by stone after the photograph Kardinal-Innitzer-Hof 03. `y`: the point at its foot.
 */
export function mosaic(p: Part, { x0: x, y }: Place): void {
  const [w, h] = [0.065, 0.05], n = ARMS.length, wide = ARMS[0].length;
  const stones: Record<string, Mat[]> = { a: ['#5b5c5f', '#64656a'], b: ['#7b7a77', '#73726f'], c: ['#cdc3b2', '#c2b8a7'], d: ['#b58f80', '#ab8677'], e: ['#8d6153', '#96695a'] };
  ARMS.forEach((row, i) => {
    const hi = y + (n - i) * h, from = x - (wide * w) / 2, edge = row.search(/\S/);
    p.box('#6f6e6c', from + edge * w, from + row.trimEnd().length * w, hi - h, hi, 0, 0.03);
    // stones of one colour lie side by side, no longer than a hand is wide
    p.detail(0.25, () => {
      for (const { 0: run, index } of row.matchAll(/(\w)\1{0,3}/g)) p.flat(stones[run[0]][chance(i * 61 + index) > 0.5 ? 1 : 0], from + index * w, from + (index + run.length) * w - 0.008, hi - h, hi - 0.007, 0.034);
    });
  });
  p.box('#b9ab9a', x - 2.7, x + 2.7, y - 0.68, y - 0.42, 0, 0.03);
  p.text('#5f564f', 'KARDINAL INNITZER HOF', x, y - 0.65, 0.2, 0.034, 0, 9.4);
}
const ARMS = [
  '                   abbbaaabbabbaaabbaa                    ',
  '                   aaabaabcbbacabbbbbb                    ',
  '                   abaabbabddeebbaabbb                    ',
  '                   aababaaeeddddabbbbb                    ',
  '                   aaaaaaaeedbddebbbab                    ',
  '                   aabcbccbdeaddccbbba                    ',
  '                   aaaeeddeedbdddeddca                    ',
  '                   abbbaadeeeadddeaabb                    ',
  '                   ababbabaaaabbcbbbbb                    ',
  '                   ababbbbbacaaacbbbbb                    ',
  '                   abbbbbbaacabbbbcbbb                    ',
  '                   aaabbcbabcaccbcaabb                    ',
  '               aaaacaabbbaaeeaccbcbabbbaaa                ',
  '           aaaaaabaaabbbbbbababbbcbabbbbcbbaaba           ',
  '          abbbbbbbbbbbbbcccccabbbbcbbbbcccccbaba          ',
  '          aaaaacbbbaacbccaaacabbbbbcbcbbbccbbbea          ',
  '         aaeeabbbbbccbbcbccccabccccccbccccccbbeaa         ',
  '         aaeebbaabbbbacabddddbcddbccccbbaccbbceea         ',
  '        aaddebbabbbbbbbbaabaaabbabbabcbccbbbbddeaa        ',
  '        abecedcbbbbbbbbabcbbaabbbbabbbbaccbbdecedb        ',
  '       aaaededcaabbbbbbbcbaaaabbbbaababbaaacdddeeba       ',
  '       aadbdddebbbaaaaddddeeeacccccddcbbbbccdcecdba       ',
  '      baeeceedebabaaabdddddddacccccccbbbcbbddcddeeaa      ',
  '      aaeedeeeebbaaaabeedeeeeacccccccbabaacddcddeeba      ',
  '     baadeecddedbbaabbdedceeeacccccccacbbcdcdddddddba     ',
  '     bbeedeeddcddababaedbcdeeadcccccccbbccdcdddddbeba     ',
  '    aabeededdedddbbaaaedbcddeadccccccababddcddcddcebaa    ',
  '    aabdeeddddddcdacbbeccccceadccccccababddddcddddddba    ',
  '   aaaedeebddddcddbbaedccccceaddcccccbabddcddddddeddeaa   ',
  '   aaeeaeecddddcddbabaeeccdeeabddccccaacdddddddddebeeaa   ',
  '  aaaaededbddcdcddcbabeddcdeeadddedccbccdccddcbcbbbebbaa  ',
  '  baaaabaaaabbbbabbbbbcccccccbdddbcdcabbabaaaaaaabaaabbb  ',
  ' aaaaaabaabaaaaaaaabbbcccccccaaddabddabbbaabbaaaaabaaaaa  ',
  '                  abbbcccccccabdddbccbbbb                 ',
  '                  aaabcccccccaadddbbcabba                 ',
  '                  baaccccbccbabddddacbbaa                 ',
  '                  abbccccccccaaddddacabab                 ',
  '                  bbbbcccccccaaddddebbaaa                 ',
  '                  aaaacdccccbaadeabcbbaba                 ',
  '                  aaabeededeeaaccdcddbaba                 ',
  '                  abaaeeeeeeeeccdedcdabbb                 ',
  '                  aaaaedeeeeeecdcedddbbab                 ',
  '                  abbaedeeeeeebbdddddabbb                 ',
  '                  aaabeeeeeeeadeeedddabaa                 ',
  '                  aaabeeedddeedeededdbbbb                 ',
  '                  babcdeddddeeeabdddcbbba                 ',
  '                  aabcdeedeeeabbbdddcbaaa                 ',
  '                  aabbceeedeeebbdeeccabbb                 ',
  '                  aaaccceeeeeabbeedccaabb                 ',
  '                  bbbbbaceeeeeaeeecbcbbba                 ',
  '                  aaaabbcdeeeeeedcccbabbb                 ',
  '                  ababbccccddabcccccabbbb                 ',
  '                  aaabacccacbacccccabbaba                 ',
  '                  aababbcbbbdabaccbabbabb                 ',
  '                  aaaaabacbcbbbcbbaaabbaa                 ',
  '                  aaaababbbccacbbaabbbaab                 ',
  '                  aabbbbaaabcbcaabaaaabaa                 ',
  '                  aabaaabbabcacaaabababaa                 ',
  '                  baaaababbcdecbaaaaaacaa                 ',
  '                  abeeeedeedeadbeeeddddab                 ',
  '                  aeeeeedeeeeadeeedddddba                 ',
  '                  aeeeeeeeeeeadeeeedddebb                 ',
  '                  aeeeeeddddeaeeeeeddddea                 ',
  '                  addbbaeeaeeeeeeaeeadddb                 ',
  '                  bddbaaaaacdadbbaabadcca                 ',
  '                  bdddaabaabbadaabaaaddcb                 ',
  '                  abddaaabaacacabbaaaddca                 ',
  '                  aaaaaaaaaacacbababbbcba                 ',
  '                  baaaabaaaaaaaaabbaaaaaa                 ',
  '                   aaaaaaaaaaaaaababaaa                   ',
  '                     aaaaaaaaaaaaabaaa                    ',
  '                      aaaaaaaaaaaaab                      ',
  '                        baaaaaaaab                        ',
  '                          aaaaaa                          ',
  '                            aa                            ',
  '                                                          ',
];

/** closes a gap of `w` metres to the house on the left, with base, belt and eaves running through */
export const joinSeam = (w: number): Draw => (p) => {
  p.box('#c3beb3', -w, 0, 0, 8.0, -0.6, 0); p.box('#c2bbb0', -w, 0, 8.0, 24.9, -0.6, 0);
  p.box('#9f998d', -w, 0, 8.02, 8.22, 0, 0.18, true); p.box('#b7b0a5', -w, 0, 24.55, 24.95, 0, 0.78, true); p.box('#b7b0a5', -w, 0, 24.95, 25.4, -0.5, 0.98, true); p.box('metal#7d8488', -w, 0, 25.4, 25.46, -0.5, 1.03, true);
};

export const shared: Pieces = { stephansplatzHotelTop: hotelTop, stephansplatzAttic11: attic11, stephansplatzMosaic: mosaic };

// ---------------------------------------------------------------- Churhaus

const CHUR = '#aba69e', CHURTRIM = '#9b968d', IRON = 'iron#2c2b2a';

/** ground floor of the Churhaus: a grooved base with cellar openings behind dark shutters; it stands before the wall, so that nothing of the usual shops shows. `doors`: middles of the portals */
export const churBase = (long: number, axes: number[], doors: number[], cases: number[] = []): Draw => (p) => {
  const z = 0.34, [mid, top] = [3.0, 7.66], sash = 'sash#e6e5df';
  const upper = axes.map((x): Win => ({ x, w: 1.15, lo: 3.85, hi: 6.0 })), lower = axes.map((x): Win => ({ x, w: 0.92, lo: 1.6, hi: 2.35 }));
  p.wall(CHUR, 0, long, 0, mid, [...lower, ...doors.map((x): Win => ({ x, w: 1.76, lo: 0, hi: mid }))], z, 0.3);
  p.wall(CHUR, 0, long, mid, top, [...upper, ...doors.map((x): Win => ({ x, w: 1.76, lo: mid, hi: 5.75, arch: true }))], z, 0.3);
  const free = (wins: Win[], w: number): Win[] => [...wins.map((o) => ({ ...o, w: o.w + w, lo: o.lo - 0.22, hi: o.hi + 0.12 })), ...doors.map((x): Win => ({ x, w: 3.2, lo: 0, hi: 8 }))];
  const cut = free([...upper, ...lower], 0.44), step = (top - 1) / 12;
  bands(p, CHUR, 0, long, 1.0, top, z, 0.06, step, cut, 0.06);
  // shade in the grooves
  bands(p, '#6f6b64', 0, long, 1.0 + step - 0.06, top + step - 0.06, z, 0.012, step, cut, step - 0.06);
  // the grooves turn round the corners with the wall
  for (const [x, a, b] of [[0, -0.7, z], [long, z, -0.7]]) p.quad(CHUR, [x, 0, a], [x, 0, b], [x, top, b], [x, top, a]);
  let from = 0;
  for (const x of [...doors, long + 1.6]) { if (x - 1.6 > from) p.box('#a39d92', from, x - 1.6, 0, 0.94, z, z + 0.05); from = x + 1.6; }
  for (const w of upper) { frame(p, CHURTRIM, w, 0.16, 0.06, z, true); p.pane(w, z - 0.26, sash, 2, 3, 0.055, GLASS); }
  lower.forEach((w, i) => {
    const open = chance(i, long) > 0.62;
    p.flat(open ? GLASS : IRON, w.x - 0.46, w.x + 0.46, w.lo, w.hi, open ? z - 0.24 : z - 0.03);
    if (open) for (const s of [-1, 1]) p.box(IRON, w.x + s * 0.71 - 0.23, w.x + s * 0.71 + 0.23, w.lo - 0.03, w.hi + 0.03, z + 0.035, z + 0.08);
    else p.box(IRON, w.x - 0.02, w.x + 0.02, w.lo, w.hi, z - 0.03, z);
  });
  // cases with notices of the parish
  const paper = ['#d9d4c4', '#b94a3c', '#3f5f86', '#c9a64e', '#8a3b52', '#dfe2dd', '#476b52'];
  cases.forEach((x, i) => {
    p.box('metal#8d7348', x - 0.66, x + 0.66, 1.05, 2.5, z, z + 0.14, true);
    p.flat('sash#5d5040', x - 0.6, x + 0.6, 1.11, 2.44, z + 0.145);
    for (let k = 0; k < 6; k++) { const [u, v] = [x - 0.4 + (k % 3) * 0.4, 1.46 + Math.floor(k / 3) * 0.64], [w, h] = [0.13 + chance(i * 7 + k) * 0.045, 0.2 + chance(i * 7 + k, 2) * 0.08]; p.flat(paper[(i * 3 + k * 5) % 7], u - w, u + w, v - h, v + h, z + 0.15); }
    p.box('metal#8d7348', x - 0.025, x + 0.025, 1.08, 2.47, z + 0.14, z + 0.17);
  });
};

/** portal of the Churhaus: a gate in an arch between columns that stand askew, a hood broken in the middle by a cartouche */
export const churPortal: Draw = (p, { x0: x }) => {
  const m = '#a5a095', wood = 'sash#4a3322', z = 0.98, r = 0.88, spring = 4.87;
  p.wall(m, x - 1.36, x + 1.36, 0, 6.3, [{ x, w: r * 2, lo: 0, hi: spring + r, arch: true }], z, 0.42);
  for (const s of [-1, 1]) {
    // the wings bend back to the wall
    const [a, b] = [x + s * 1.36, x + s * 1.86], f = [[a, z], [b, 0.3]];
    if (s > 0) f.reverse();
    p.quad(m, [f[1][0], 0, f[1][1]], [f[0][0], 0, f[0][1]], [f[0][0], 6.3, f[0][1]], [f[1][0], 6.3, f[1][1]]);
    p.box(m, x + s * 1.47 - 0.3, x + s * 1.47 + 0.3, 0, 1.15, z - 0.5, z + 0.2);
    p.column(m, x + s * 1.44, z - 0.02, 1.15, 5.45, 0.19, 12, 0.36);
    for (const t of [-1, 1]) p.ball(m, [x + s * 1.44 + t * 0.2, 5.2, z + 0.12], 0.09, 7);
    p.box(m, x + s * 1.47 - 0.34, x + s * 1.47 + 0.34, 5.45, 6.32, z - 0.6, z + 0.24);
  }
  p.arc(m, x, spring, r, r + 0.16, z, z + 0.08, 0, Math.PI, 18);
  for (const s of [-1, 1]) p.box(m, x + s * (r + 0.08) - 0.08, x + s * (r + 0.08) + 0.08, 0, spring, z, z + 0.08);
  // two leaves, a lunette with bars over them
  const d = z - 0.36;
  p.flat(wood, x - r, x + r, 0, spring + r, d);
  for (const s of [-1, 1]) for (const [a, b] of [[0.5, 1.45], [1.65, 3.0], [3.2, 4.35]]) { p.box(wood, x + s * r * 0.5 - 0.33, x + s * r * 0.5 + 0.33, a, b, d, d + 0.05); p.box(wood, x + s * r * 0.5 - 0.22, x + s * r * 0.5 + 0.22, a + 0.11, b - 0.11, d + 0.05, d + 0.09); }
  p.box(wood, x - r, x + r, 4.5, 4.72, d, d + 0.14); p.box(wood, x - 0.05, x + 0.05, 0, 4.5, d, d + 0.1);
  // steps
  for (const [i, o] of [0.9, 0.55, 0.2].entries()) p.box('#9d978c', x - 1.5 - o * 0.7, x + 1.5 + o * 0.7, i * 0.15, (i + 1) * 0.15, 0.3, z + 0.3 + o);
  // the hood swings up over the cartouche
  const n = 22, y = (t: number) => 6.5 + 0.85 * (0.5 + 0.5 * Math.cos(Math.PI * Math.min(1, Math.abs(t) * 1.7))), o = (t: number) => z + 0.3 + (Math.abs(t) > 0.5 ? 0.12 : 0);
  p.curve(() => {
    for (const [lo, hi, e] of [[-0.2, 0, -0.12], [0, 0.13, 0.1], [0.13, 0.26, 0.24]]) for (let i = 0; i < n; i++) {
      const [t, u] = [(2 * i) / n - 1, (2 * (i + 1)) / n - 1], [a, b] = [x + t * 2.02, x + u * 2.02], [f, g] = [o(t) + e, o(u) + e];
      p.quad(m, [a, y(t) + lo, f], [b, y(u) + lo, g], [b, y(u) + hi, g], [a, y(t) + hi, f]);
      p.quad(m, [a, y(t) + hi, f], [b, y(u) + hi, g], [b, y(u) + hi, 0], [a, y(t) + hi, 0]);
      p.quad(m, [a, y(t) + lo, 0], [b, y(u) + lo, 0], [b, y(u) + lo, g], [a, y(t) + lo, f], 0.8);
    }
  });
  for (const s of [-1, 1]) p.box(m, x + s * 2.0 - 0.04, x + s * 2.0 + 0.04, 6.3, 6.76, 0, z + 0.62);
  p.flat(m, x - 1.36, x + 1.36, 6.28, 7.3, z);
  shield(p, '#99948a', x, 6.55, z + 0.05, 0.95, 1.05);
  tendril(p, '#99948a', x - 1.2, x - 0.55, 6.5, 0.5, z + 0.03); tendril(p, '#99948a', x + 0.55, x + 1.2, 6.5, 0.5, z + 0.03);
  for (const s of [-1, 1]) p.box(m, x + s * 1.35 - 0.42, x + s * 1.35 + 0.42, 6.72, 7.62, 0.1, z + 0.36, true);
  // two women in pale stone sit on the ends of the hood and turn away from each other
  sitting(p, 'vessel', '#b5b1a7', x - 1.38, 7.6, 0.78, 1.12, -0.42); sitting(p, 'column', '#b5b1a7', x + 1.38, 7.6, 0.78, 1.12, 0.42);
};

/** thin aprons with a curled lower edge under windows: [middle, sill] */
export const curled = (list: Array<[number, number]>, half: number, m: Mat): Draw => (p) => p.detail(0.1, () => {
  for (const [x, lo] of list) {
    const n = 14, t = lo - 0.2, y = (u: number) => t - 0.2 - 0.24 * Math.abs(Math.cos(u * Math.PI * 1.5)) ** 0.7 * (1 - 0.35 * Math.abs(u));
    for (let i = 0; i < n; i++) {
      const [u, v] = [(2 * i) / n - 1, (2 * (i + 1)) / n - 1], [a, b] = [x + u * half, x + v * half];
      p.quad(m, [a, y(u), 0.05], [b, y(v), 0.05], [b, t, 0.05], [a, t, 0.05]);
      p.quad(m, [a, y(u), 0], [b, y(v), 0], [b, y(v), 0.05], [a, y(u), 0.05], 0.8);
    }
    for (const s of [-1, 1]) p.quad(m, [x + s * half, t - 0.4, s > 0 ? 0.05 : 0], [x + s * half, t - 0.4, s > 0 ? 0 : 0.05], [x + s * half, t, s > 0 ? 0 : 0.05], [x + s * half, t, s > 0 ? 0.05 : 0]);
    p.box(m, x - 0.16, x + 0.16, t - 0.34, t - 0.1, 0.05, 0.1);
  }
});

/** arms under a canopy of cloth over the middle window of the Churhaus */
export const churArms: Draw = (p, { x0: x, y }) => {
  const m = '#77706a';
  p.prism(m, [[x - 0.85, y], [x + 0.85, y], [x + 1.02, y + 1.1], [x + 0.62, y + 1.62], [x - 0.62, y + 1.62], [x - 1.02, y + 1.1]], 0, 0.12);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) p.limb(m, [x + s * (0.55 + i * 0.13), y + 1.55 - i * 0.12, 0.14], [x + s * (0.72 + i * 0.1), y - 0.12 + i * 0.05, 0.16], 0.09, 0.05, 6);
  shield(p, '#87807a', x, y + 0.42, 0.18, 0.78, 0.98);
  p.ball(m, [x, y + 1.62, 0.2], [0.24, 0.17, 0.16], 9);
};

/** dormers with a small roof: [middle, foot], their fronts `front` behind the wall, reaching `back` into the roof */
export const dormers = (list: Array<[number, number]>, front: number, back: number, roof: Mat, m: Mat = '#c0bbb1', w = 1.15, h = 1.35): Draw => (p) => {
  for (const [x, y] of list) {
    const q = new Part(), k = w / 2;
    q.box(m, -k, k, 0, h, -back, 0);
    const o: Win = { x: 0, w: 0.66, lo: 0.3, hi: 1.2 };
    q.box('sash#5a544c', -0.4, 0.4, 0.24, 1.26, 0, 0.03); q.flat('sash#e0ddd4', -0.34, 0.34, 0.3, 1.2, 0.035); q.pane({ ...o, w: 0.62, lo: 0.32, hi: 1.18 }, 0.045, 'sash#e0ddd4', 2, 2, 0.045, GLASS);
    // hipped roof that leans against the big one
    const [a, b, e] = [k + 0.12, 0.16, 0.36];
    q.quad(roof, [-a, h, b], [a, h, b], [0.12, h + e, -0.3], [-0.12, h + e, -0.3]);
    q.quad(roof, [a, h, b], [a, h, -back], [0.12, h + e, -back], [0.12, h + e, -0.3]);
    q.quad(roof, [-a, h, -back], [-a, h, b], [-0.12, h + e, -0.3], [-0.12, h + e, -back]);
    q.quad(roof, [-0.12, h + e, -0.3], [0.12, h + e, -0.3], [0.12, h + e, -back], [-0.12, h + e, -back]);
    q.box(roof, -a, a, h - 0.05, h, -back, b, true);
    p.add(q, x, y, -front);
  }
};

// ---------------------------------------------------------------- house of the Teutonic Order

/** ground and first floor of the hall beside Stephansplatz 5, before the wall: shops in arches under stepped hoods, fluted pilasters with masks and swags between them, a dark green shopfront in the right corner. `axes`: windows, the first one a pair */
export const ordenHall = (axes: number[], long: number): Draw => (p) => {
  const m = '#d0ccc2', wall = '#d8d5cc', shade = '#bfbbb0', sash = 'sash#2f4a45', out = 0.5, top = 7.0, arches = axes.slice(0, 5), r = 0.875, spring = 1.6;
  const q = new Part();
  const wins = axes.flatMap((x, i): Win[] => (i ? [{ x, w: 1.12, lo: 3.85, hi: 5.45 }] : [{ x: x - 0.63, w: 1.08, lo: 3.85, hi: 5.45 }, { x: x + 0.63, w: 1.08, lo: 3.85, hi: 5.45 }]));
  q.wall(wall, 0, long, 0, 3.2, arches.map((x): Win => ({ x, w: r * 2, lo: 0, hi: spring + r, arch: true })), 0, 0.18);
  q.wall(wall, 0, long, 3.2, top, wins, 0, 0.3);
  for (const x of [0, long]) q.quad(wall, [x, 0, x ? 0 : -out], [x, 0, x ? -out : 0], [x, top, x ? -out : 0], [x, top, x ? 0 : -out]);
  for (const w of wins) q.pane(w, -0.26, sash, 2, 2, 0.06, GLASS);
  const posts = [0.42, 1.32, 4.95, 8.97, 12.8, 16.58, 20.65, 24.75, 25.65];
  for (const x of posts) {
    const w = 0.72, twin = x < 2 || x > 24;
    q.box(m, x - w / 2, x + w / 2, 0.6, top, 0, 0.1); q.box(m, x - w / 2 - 0.04, x + w / 2 + 0.04, 0, 0.6, 0, 0.15);
    // three grooves, the middle one longer
    q.detail(0.05, () => { for (const [d, a, b] of [[-0.19, 1.6, 4.9], [0, 1.4, 4.5], [0.19, 1.6, 4.9]]) { q.box(shade, x + d - 0.05, x + d + 0.05, a, b, 0.1, 0.104); q.box(m, x + d - 0.07, x + d - 0.05, a, b, 0.1, 0.13); q.box(m, x + d + 0.05, x + d + 0.07, a, b, 0.1, 0.13); } });
    q.detail(0.08, () => { for (let i = 0; i < 6; i++) q.ball(shade, [x + (i % 2 ? 0.04 : -0.04), 5.75 - i * 0.14, 0.13], [0.09 - i * 0.008, 0.08, 0.05], 6); q.limb(shade, [x, 6.2, 0.12], [x, 5.8, 0.13], 0.1, 0.06, 6); });
    q.run([[x - w / 2, 0], [x + w / 2, 0]], [[0.1, 6.28], [0.15, 6.3], [0.15, 6.36], [0.1, 6.4]], m);
    if (!twin) q.detail(0.06, () => { for (const s of [-1, 1]) q.limb(shade, [x + s * 0.2, 6.85, 0.13], [x + s * 0.08, 6.5, 0.13], 0.05, 0.03, 5); });
  }
  // masks and swags over the pairs at both ends
  for (const [a, b] of [[0.05, 1.7], [24.38, 26.02]]) {
    const c = (a + b) / 2;
    q.box(m, a, b, 6.38, top, 0, 0.17);
    for (const s of [-1, 1]) mask(q, shade, c + s * (b - a) * 0.36, 6.5, 0.17, 0.4);
    swag(q, shade, a + 0.3, b - 0.3, 6.85, 0.19, 0.24, 0.05, 1);
  }
  // entablature that breaks forward over the pilasters
  const path: Path = [[0, -out], [0, 0]];
  for (const x of posts) for (const [d, z] of [[-0.45, 0], [-0.45, 0.1], [0.45, 0.1], [0.45, 0]] as const) { const u = Math.min(long - 0.01, Math.max(0.01, x + d)), e = path[path.length - 1]; if (u > e[0] || (u === e[0] && z !== e[1])) path.push([u, z]); }
  path.push([long, 0], [long, -out]);
  q.run(path, [[0, 6.94], [0.06, 6.97], [0.08, 7.06], [0.17, 7.12], [0.2, 7.22], [0.2, 7.27], [-0.62, 7.42]], m);
  // fields and hoods over the windows, their sills
  axes.forEach((x, i) => {
    const h = i ? 0.74 : 1.36;
    q.box(m, x - h, x + h, 5.6, 6.12, 0, 0.04); q.box('#dbd8d0', x - h + 0.12, x + h - 0.12, 5.72, 6.02, 0.04, 0.07);
    for (const s of [-1, 1]) q.box(m, x + s * (h - 0.06) - 0.06, x + s * (h - 0.06) + 0.06, 3.85, 5.6, 0, 0.05);
    q.run([[x - h - 0.12, -0.05], [x - h - 0.12, 0], [x + h + 0.12, 0], [x + h + 0.12, -0.05]], [[0, 6.14], [0.06, 6.16], [0.16, 6.24], [0.16, 6.3], [-0.05, 6.34]], m);
    q.box(m, x - h - 0.1, x + h + 0.1, 3.68, 3.82, 0, 0.16, true);
  });
  // arches with shops behind glass
  arches.forEach((x, i) => {
    q.arc(m, x, spring, r, r + 0.2, 0, 0.09, 0, Math.PI, 18);
    for (const s of [-1, 1]) {
      q.box(m, x + s * (r + 0.1) - 0.1, x + s * (r + 0.1) + 0.1, 0, spring, 0, 0.09);
      q.box(m, x + s * (r + 0.1) - 0.14, x + s * (r + 0.1) + 0.14, spring - 0.06, spring + 0.06, 0, 0.13);
      q.detail(0.06, () => { for (let k = 0; k < 6; k++) q.ball(shade, [x + s * (r + 0.1), spring - 0.18 - k * 0.12, 0.1], [0.065 - k * 0.005, 0.055, 0.035], 5); });
    }
    const n = 16, y = (t: number) => (Math.abs(t) > 0.62 ? 2.86 : Math.abs(t) > 0.45 ? 2.86 + (0.62 - Math.abs(t)) * 1.7 : 3.15 + 0.12 * Math.cos((t / 0.45) * (Math.PI / 2)));
    for (const [lo, hi, d] of [[-0.1, 0, 0.1], [0, 0.1, 0.2], [0.1, 0.17, 0.27]]) for (let k = 0; k < n * 2; k++) {
      const [t, u] = [k / n - 1, (k + 1) / n - 1], [a, b] = [x + t * 1.18, x + u * 1.18], [f, g] = [y(t + 1e-4), y(u - 1e-4)];
      q.quad(m, [a, f + lo, d], [b, g + lo, d], [b, g + hi, d], [a, f + hi, d]); q.quad(m, [a, f + hi, d], [b, g + hi, d], [b, g + hi, 0], [a, f + hi, 0]); q.quad(m, [a, f + lo, 0], [b, g + lo, 0], [b, g + lo, d], [a, f + lo, d], 0.8);
    }
    for (const s of [-1, 1]) { q.box(m, x + s * 1.17 - 0.012, x + s * 1.17 + 0.012, 2.77, 3.02, 0, 0.27); swag(q, shade, x + s * 0.56 - 0.3, x + s * 0.56 + 0.3, 2.74, 0.06, 0.14, 0.045, 1); }
    shield(q, shade, x, 2.56, 0.08, 0.42, 0.5);
    // glass in dark frames, a lit window behind it
    q.shop((['gift', 'cafe', 'gift', 'food', 'gift'] as const)[i], x - r, x + r, 0.3, spring + r, -0.17, { frame: 'sash#24302e', arch: r, seed: chance(i, 5) });
    for (const u of [x - r + 0.05, x, x + r - 0.05]) q.box('sash#24302e', u - 0.03, u + 0.03, 0, spring + (u === x ? r : 0.3), -0.17, -0.1);
    q.box('sash#24302e', x - r, x + r, 0, 0.3, -0.17, -0.1); q.box('sash#24302e', x - r, x + r, spring - 0.03, spring + 0.05, -0.17, -0.1);
  });
  // shopfront of dark green wood in the corner, a curved roof of sheet metal over it
  const [a, b, g] = [21.75, long - 0.35, 'sash#22312f'], w = b - a;
  q.box(g, a, b, 0, 3.15, 0, 0.5);
  const model = 1 + interiors.findIndex((r) => r.building === 'r20567' && r.name === 'Haas & Haas');
  const unit: [number, number] = model ? [a + 0.2, a + w * 0.47] : [a, a + w * 0.48];
  q.shop('cafe', a + 0.2, a + w * 0.31, 0.05, 2.42, 0.505, { frame: g, unit, model, door: true });
  q.shop('cafe', a + w * 0.34, a + w * 0.47, 0.5, 2.42, 0.505, { frame: g, unit, model });
  q.flat('sash#3d403d', a + w * 0.52, b - 0.25, 0.1, 2.35, 0.505);
  q.detail(0.05, () => { for (let y = 0.2; y < 2.3; y += 0.14) q.flat('#1a2220', a + w * 0.52, b - 0.25, y, y + 0.02, 0.508); for (let x = a + w * 0.52; x < b - 0.25; x += 0.14) q.flat('#1a2220', x, x + 0.02, 0.1, 2.35, 0.508); });
  for (const u of [a + 0.12, a + w * 0.32, a + w * 0.49, b - 0.12]) q.box(g, u - 0.09, u + 0.09, 0, 2.5, 0.5, 0.58);
  q.box(g, a, b, 2.42, 3.05, 0.5, 0.6); q.box('metal#c9a24a', a + 0.3, a + w * 0.47, 2.52, 2.93, 0.6, 0.62); q.text('sash#4a2f1e', 'HAAS & HAAS', a + 0.3 + (w * 0.47 - 0.3) / 2, 2.63, 0.17, 0.62, 0.008, 5.6, true); q.text('sash#c8b88c', 'CLUB STEPHANSPLATZ 4', a + w * 0.74, 2.68, 0.11, 0.6, 0.008, 5.6);
  q.run([[a - 0.08, 0], [a - 0.08, 0.6], [b + 0.08, 0.6], [b + 0.08, 0]], [[0, 3.05], [0.08, 3.08], [0.08, 3.16], [-0.05, 3.32], [-0.3, 3.44], [-0.6, 3.48]], 'metal#4e6660');
  p.add(q, 0, 0, out);
};

/** strip of tiles that closes the gap between the eaves, level here, and the roof model behind them */
export const ordenSkirt = (long: number, y: number): Draw => (p) => {
  p.quad('#8a5546', [0, y + 0.03, 0.28], [long, y + 0.03, 0.28], [long, y + 1.62, -1.0], [0, y + 1.62, -1.0]);
  p.box('metal#7d2f2c', 0, long, y - 0.02, y + 0.12, 0.42, 0.58, true);
};

// ---------------------------------------------------------------- the two painted houses at Stock-im-Eisen-Platz

type Path = Array<[number, number]>;
const RAIL = 'iron#26272a';

/** things set on the points of a path, turned the way the wall faces there */
const around = (p: Part, path: Path, at: number[], draw: (q: Part) => void): void => {
  for (const i of at) {
    const [a, b, c] = [path[Math.max(0, i - 1)], path[i], path[Math.min(path.length - 1, i + 1)]];
    const u = [c[0] - a[0], c[1] - a[1]], l = Math.hypot(u[0], u[1]) || 1;
    p.on([b[0], b[1]], [b[0] + u[0] / l, b[1] + u[1] / l], draw);
  }
};

/** balcony that runs along a whole front and round its corner: slab, consoles, a rail of scrolls between posts with tips */
export const terrace = (path: Path, y: number, d: number, m: Mat, step = 1.5): Draw => (p) => {
  p.run(path, [[0, y - 0.36], [d * 0.86, y - 0.34], [d * 0.88, y - 0.24], [d - 0.04, y - 0.16], [d, y - 0.04], [d, y + 0.02], [-0.05, y + 0.05]], m);
  const edge = offset(path, d - 0.1, false);
  for (let i = 0; i + 1 < edge.length; i++) p.on(edge[i], edge[i + 1], (q, long) => {
    if (long < 0.15) return;
    scrollwork(q, RAIL, 0, long, y + 0.1, y + 0.92, 0, 0.42);
    q.box(RAIL, 0, long, y + 0.92, y + 0.97, -0.03, 0.03, true);
    const n = Math.max(1, Math.round(long / step));
    for (let k = 0; k < n; k++) { const x = (k * long) / n; q.box(RAIL, x - 0.03, x + 0.03, y, y + 1.1, -0.03, 0.03); q.ball(RAIL, [x, y + 1.16, 0], [0.045, 0.09, 0.045], 6); q.ball(RAIL, [x, y + 0.5, 0], [0.055, 0.12, 0.055], 6); }
  });
};

/** a painted field of lozenges */
function lozenges(p: Part, x0: number, x1: number, y0: number, y1: number, z: number, field: Mat, line: Mat, cell = 0.3): void {
  p.flat(field, x0, x1, y0, y1, z);
  const k = 1.45, w = 0.016;
  p.detail(0.04, () => {
    for (const s of [-1, 1]) for (let c = -40; c < 40; c++) {
      // x = c·cell + s·(y − y0)/k, cut off at the edges of the field
      const at = (y: number) => (x0 + x1) / 2 + c * cell + (s * (y - y0)) / k;
      const cut = (x: number) => y0 + ((x - (x0 + x1) / 2 - c * cell) * k) / s;
      const [a, b] = [Math.max(y0, Math.min(cut(x0), cut(x1))), Math.min(y1, Math.max(cut(x0), cut(x1)))];
      if (b - a < 0.02) continue;
      p.quad(line, [at(a) - w, a, z + 0.004], [at(a) + w, a, z + 0.004], [at(b) + w, b, z + 0.004], [at(b) - w, b, z + 0.004]);
    }
  });
}

/** flat ring or curl of paint */
const curl = (p: Part, m: Mat, x: number, y: number, r: number, w: number, a0: number, a1: number, z: number): void => {
  const n = Math.max(5, Math.round((Math.abs(a1 - a0) * r) / 0.05));
  for (let i = 0; i < n; i++) {
    const [s, t] = [a0 + ((a1 - a0) * i) / n, a0 + ((a1 - a0) * (i + 1)) / n], [u, v] = [w * (1 - (0.6 * i) / n), w * (1 - (0.6 * (i + 1)) / n)];
    const o: V3[] = [[x + Math.cos(s) * r, y + Math.sin(s) * r, z], [x + Math.cos(s) * (r + u), y + Math.sin(s) * (r + u), z], [x + Math.cos(t) * (r + v), y + Math.sin(t) * (r + v), z], [x + Math.cos(t) * r, y + Math.sin(t) * r, z]];
    if (a1 > a0) p.quad(m, o[0], o[1], o[2], o[3]); else p.quad(m, o[3], o[2], o[1], o[0]);
  }
};

// after its restoration, before 2022: a ground of violet blue and brown, ornament in cream, red and pale blue
const FADED = ['#cdbb93', '#a3abc8', '#8b4540', '#b99a62', '#6d4a3c'];
/** faded painting between two arches: a figure before a red shell between twisted posts, seen from the front */
function allegory(p: Part, x: number, y0: number, y1: number, i: number): void {
  const z = 0.012, h = y1 - y0, half = 0.5, top = y0 + h * 0.74;
  p.flat('#8f7258', x - half - 0.08, x + half + 0.08, y0, top + 0.1, z);
  for (const s of [-1, 1]) { p.flat('#c0a267', x + s * half - 0.045, x + s * half + 0.045, y0 + 0.25, top, z + 0.003); p.detail(0.05, () => { for (let k = 0; k < 9; k++) p.flat('#5b3a30', x + s * half - 0.04, x + s * half + 0.04, y0 + 0.36 + k * 0.17, y0 + 0.42 + k * 0.17, z + 0.006); }); }
  p.flat('#c9b48c', x - half, x + half, y0 + 0.04, y0 + 0.2, z + 0.004);
  // shell in fingers of red
  for (let k = 0; k < 7; k++) { const a = 0.25 + (k * (Math.PI - 0.5)) / 6, c = Math.cos(a), s = Math.sin(a), [u, v] = [-s * 0.075, c * 0.075]; p.quad(k % 2 ? '#7e3029' : '#9a453c', [x + c * 0.1, top - 0.3 + s * 0.1, z + 0.004], [x + c * 0.44 - u, top - 0.3 + s * 0.44 - v, z + 0.004], [x + c * 0.48, top - 0.3 + s * 0.48, z + 0.004], [x + c * 0.44 + u, top - 0.3 + s * 0.44 + v, z + 0.004]); }
  // figure in a long robe
  const robe = i % 2 ? '#7488b8' : '#cfc09c', skin = '#d3b08e', b = y0 + 0.3, f = top - 0.32 - b;
  p.quad(robe, [x - 0.24, b, z + 0.008], [x + 0.2, b, z + 0.008], [x + 0.13, b + f * 0.82, z + 0.008], [x - 0.13, b + f * 0.82, z + 0.008]);
  p.quad(i % 2 ? '#c8cbd6' : '#8a9a6c', [x - 0.02, b, z + 0.01], [x + 0.17, b, z + 0.01], [x + 0.1, b + f * 0.62, z + 0.01], [x + 0.02, b + f * 0.62, z + 0.01]);
  p.quad(skin, [x + 0.08, b + f * 0.7, z + 0.01], [x + 0.32, b + f * 0.5, z + 0.01], [x + 0.35, b + f * 0.56, z + 0.01], [x + 0.12, b + f * 0.8, z + 0.01]);
  p.arc(skin, x, b + f * 0.93, 0, f * 0.075, z, z + 0.012, 0, Math.PI * 2, 10);
}

/** painted storeys of the house Zum goldenen Becher, seen before its plaster. `piers`: middles between the arches */
const WORN: Mat[] = ['#7076a0', '#7d7f9f', '#8f7560', '#8b705a', '#7378a3', '#9a8064', '#6e7298', '#83807f', '#7e6653', '#a08a6c'];
/** dense painting of leaves between x0 and x1: stems that wind upwards, leaves and flowers on both sides, each second one turned the other way */
const leaves = (p: Part, x0: number, x1: number, y0: number, y1: number, free: (x: number, y: number) => boolean, seed: number, z = 0.014, cell = 0.3): void => p.detail(0.09, () => {
  const [n, k] = [Math.max(1, Math.round((x1 - x0) / cell)), Math.max(1, Math.round((y1 - y0) / cell))], [w, h] = [(x1 - x0) / n, (y1 - y0) / k];
  for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) {
    // left and right half mirror each other
    const m = Math.min(i, n - 1 - i), luck = chance(m * 11 + j * 29, seed), s = (i < n / 2 ? 1 : -1) * ((m + j) % 2 ? 1 : -1);
    const [x, y] = [x0 + (i + 0.5) * w, y0 + (j + 0.5) * h];
    if (free(x, y) || luck < 0.12) continue;
    const r = Math.min(w, h) * (0.3 + luck * 0.12), a = (j % 2 ? 0.9 : -0.7), c = FADED[Math.floor(chance(m * 5 + j * 3, seed + 4) * 4)];
    curl(p, c, x, y, r, 0.035, s > 0 ? a : Math.PI - a, s > 0 ? a + 4.4 : Math.PI - a - 4.4, z + ((i + j) % 2) * 0.002);
    // leaf that leaves the stem, flower in its eye
    const [u, v] = [x + s * r * 1.15, y - r * 0.8];
    p.tri(FADED[(m + j) % 2 ? 0 : 1], [u, v, z], [u + r * 0.7, v + r * 0.5, z], [u + r * 0.1, v + r * 0.85, z]);
    if (luck > 0.5) p.arc(luck > 0.8 ? '#8b3f38' : luck > 0.65 ? '#c9a656' : '#5d6493', x, y, 0, r * 0.42, z, z + 0.003, 0, Math.PI * 2, 6);
  }
});
/** white blinds let down behind panes: [middle, width, sill, head], round above where `arch` says so */
export const drawn = (list: Array<[number, number, number, number]>, arch: boolean, m: Mat = 'sash#d9d7d1', z = -0.188): Draw => (p) => list.forEach(([x, w, lo, hi]) => {
  const spring = arch ? hi - w / 2 : hi;
  p.flat(m, x - w / 2 + 0.03, x + w / 2 - 0.03, lo + 0.03, spring, z);
  if (arch) p.arc(m, x, spring, 0, w / 2 - 0.03, z - 0.004, z, 0, Math.PI, 14);
});
/** painted band round the corner tower, between the heads of its arches and the string course over them */
export const paintedDrum = (path: Path, from: number, to: number, bandsY: Array<[number, number]>): Draw => (p) => {
  for (let i = from; i < to; i++) p.on(path[i], path[i + 1], (q, long) => {
    for (const [a, b] of bandsY) { q.flat('#7a7ea6', 0, long, a, b, 0.01); daub(q, 0, long, a, b, () => false, 40 + i, 0.012); leaves(q, 0.02, long - 0.02, a + 0.02, b - 0.02, () => false, 60 + i, 0.02, 0.26); q.flat('#6b3a34', 0, long, b - 0.05, b, 0.026); }
  });
};
/** worn painting: patches of uneven shape and colour between x0 and x1, but not where `free` says so */
const daub = (p: Part, x0: number, x1: number, y0: number, y1: number, free: (x: number, y: number) => boolean, seed: number, z = 0.006): void => p.detail(0.3, () => {
  const step = 0.21, [n, k] = [Math.max(1, Math.round((x1 - x0) / step)), Math.max(1, Math.round((y1 - y0) / step))], [w, h] = [(x1 - x0) / n, (y1 - y0) / k];
  for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) {
    const [x, y] = [x0 + (i + 0.5) * w, y0 + (j + 0.5) * h], luck = chance(i * 7 + j * 31, seed);
    if (free(x, y) || luck < 0.3) continue;
    const at = Array.from({ length: 6 }, (_, q): [number, number] => { const a = (q / 6) * Math.PI * 2, r = 0.55 + chance(i * 13 + j * 5 + q, seed + 1) * 0.55; return [Math.min(x1, Math.max(x0, x + Math.cos(a) * r * w)), Math.min(y1, Math.max(y0, y + Math.sin(a) * r * h))]; });
    // patches next to each other lie on four planes
    const d = z + ((i & 1) + (j & 1) * 2) * 0.0015, m = WORN[Math.floor(chance(i * 3 + j * 17, seed + 2) * WORN.length)];
    for (let q = 1; q < 5; q++) p.tri(m, [...at[0], d], [...at[q], d], [...at[q + 1], d]);
  }
});
export const becherPaint = (piers: number[], heads: number[], axes4: number[], long: number, scrolls = true): Draw => (p) => {
  // the ground of the painting: worn, now brown, now green or grey; free of the windows
  const wins = axes4.flatMap((x) => [x - 1.5, x + 1.5]), plates: Array<[number, number, number]> = scrolls ? [[long / 2 - 3.0, 17.7, 0.95], [long / 2 + 3.0, 17.7, 0.95], [long / 2, 17.97, 0.95]] : [];
  const open = (x: number, y: number) => wins.some((w) => Math.abs(x - w) < 0.86 && y < 17.75) || (scrolls && Math.abs(x - long / 2) < 0.8 && y < 17.6);
  daub(p, 0.03, long - 0.03, 14.62, 18.2, open, 3);
  leaves(p, 0.05, long - 0.05, 14.64, 18.16, (x, y) => open(x, y) || piers.some((q) => Math.abs(x - q) < 0.6 && y < 17.2) || plates.some(([a, b, w]) => Math.abs(x - a) < w && Math.abs(y - b) < 0.2), 5);
  piers.forEach((x, i) => { allegory(p, x, 14.75, 17.15, i); if (scrolls) p.text('#6b2f28', i ? 'Sage' : 'Geschichte', x, 14.8, 0.11, 0.022, 0.003, 5, true); });
  // first floor: a painted square with a ring over a plain field, a strip of pattern between them
  for (const x of heads) {
    if (scrolls && Math.abs(x - long / 2) < 0.1) continue;
    const [u, v] = [Math.max(0.06, x - 0.46), Math.min(long - 0.06, x + 0.46)];
    p.flat('#8c6a54', u - 0.05, v + 0.05, 10.12, 13.78, 0.008);
    p.flat('#7a7ea6', u, v, 12.72, 13.72, 0.012); p.flat('#9a7a5c', u, v, 12.42, 12.62, 0.012); p.flat('#cdc2a5', u, v, 10.2, 12.32, 0.01);
    daub(p, u, v, 12.74, 13.7, () => false, 7, 0.014);
    leaves(p, u + 0.02, v - 0.02, 12.75, 13.69, (a, b) => Math.hypot(a - x, b - 13.22) < 0.25, 9, 0.022, 0.2);
    p.arc('#c9a656', x, 13.22, 0.2, 0.26, 0.024, 0.028, 0, Math.PI * 2, 16); p.arc('#a9824e', x, 13.22, 0, 0.21, 0.022, 0.026, 0, Math.PI * 2, 12);
    p.detail(0.04, () => { for (let k = 0; k < 6; k++) { const a = u + ((k + 0.5) * (v - u)) / 6; curl(p, '#d3c095', a, 12.52, 0.045, 0.022, k % 2 ? 0 : Math.PI, k % 2 ? 4.4 : Math.PI + 4.4, 0.016); } });
  }
  // string of red under the string course
  p.flat('#7c332c', 0.02, long - 0.02, 18.2, 18.34, 0.013);
  if (scrolls) {
    // name of the house over the middle, a couplet on each side of it
    for (const [k, [x, y, w]] of plates.entries()) {
      const h = k === 2 ? 0.13 : 0.24, m = k === 2 ? '#d0ae62' : '#ceb88e';
      p.flat('#7b5540', x - w - 0.03, x + w + 0.03, y - h - 0.03, y + h + 0.03, 0.019); p.flat(m, x - w, x + w, y - h, y + h, 0.022);
      for (const t of [-1, 1]) { curl(p, m, x + t * w, y - h * 0.4, h * 0.45, 0.05, t > 0 ? -1.5 : Math.PI + 1.5, t > 0 ? 2.4 : Math.PI - 2.4, 0.024); curl(p, '#d3c095', x + t * w * 0.5, y + h + 0.05, 0.08, 0.035, t > 0 ? 0 : Math.PI, t > 0 ? 3.6 : Math.PI - 3.6, 0.02); }
      if (k === 2) p.text('#5e241f', 'ZVM GOLDENEN BECHER', x, y - 0.065, 0.13, 0.024, 0.004, 5.6, true);
      else (k ? ['Im V\u00f6lkersturm Roms Feste schwand', 'Voll Kraft das deutsche Wien erstand'] : ['Das neue Haus mit altem Schild', 'Preist unsere Stadt in Wort und Bild']).forEach((t, i) => p.text('#5e241f', t, x, y + 0.05 - i * 0.16, 0.075, 0.024, 0.003, 5.5, true));
    }
    // heads of emperors in gilt rings at both ends
    for (const [x, name] of [[0.42, 'MARC AVREL'], [long - 0.42, 'OTTO D. GROSSE']] as const) {
      p.arc('#8a7258', x, 17.68, 0, 0.25, 0.02, 0.024, 0, Math.PI * 2, 16); p.arc('metal#b8934a', x, 17.68, 0.2, 0.26, 0.022, 0.028, 0.3, Math.PI * 1.8, 16);
      p.arc('#d6c19a', x + 0.02, 17.71, 0, 0.1, 0.024, 0.028, 0, Math.PI * 2, 10); p.quad('#a9402f', [x - 0.14, 17.49, 0.026], [x + 0.14, 17.49, 0.026], [x + 0.06, 17.63, 0.026], [x - 0.06, 17.63, 0.026]);
      p.text('#6b2f28', name, x, 17.33, 0.05, 0.022, 0.003, 5.5, true);
    }
  }
  // third floor: narrow fields with gilded heads between the windows
  heads.forEach((x, i) => {
    p.flat('#4d3431', x - 0.4, x + 0.4, 18.78, 20.7, 0.01); 
    leaves(p, x - 0.38, x + 0.38, 18.82, 20.66, (u, v) => Math.hypot(u - x, v - 19.8) < 0.3, i + 21, 0.018, 0.24);
    p.arc('metal#c79a3c', x, 19.8, 0.17, 0.22, 0.01, 0.018, 0, Math.PI * 2, 14);
    p.arc(i % 2 ? '#7a7ea6' : '#8b4540', x, 19.8, 0, 0.15, 0.01, 0.02, 0, Math.PI * 2, 10);
    p.detail(0.04, () => { for (const s of [-1, 1]) for (const [y, r] of [[20.35, 0.13], [19.3, 0.14], [19.0, 0.09]]) curl(p, FADED[(i + (y > 20 ? 1 : 3)) % 5], x + s * 0.19, y, r, 0.045, s > 0 ? -0.8 : Math.PI + 0.8, s > 0 ? 4 : Math.PI - 4, 0.014); });
  });
  axes4.forEach((x) => lozenges(p, x - 0.49, x + 0.49, 22.0, 24.55, 0.01, '#a8917a', '#5f483c'));
};

/** consoles in pairs beside the windows under the great balcony, pilasters down from them */
export const consoles = (xs: number[], y0: number, y1: number, d: number, m: Mat, shaft: Mat, foot: number): Draw => (p) => {
  for (const x of xs) {
    p.box(shaft, x - 0.15, x + 0.15, foot, y0 - 0.02, 0, 0.09); p.box(shaft, x - 0.19, x + 0.19, foot, foot + 0.12, 0, 0.13);
    stamp(p, `sp con ${m}${y0}${y1}${d}`, x, y0, 0, (q) => {
      const h = y1 - y0;
      bracket(q, m, 0, h * 0.28, h, 0.02, d, 0.34);
      q.box(m, -0.2, 0.2, h * 0.2, h * 0.3, 0, d * 0.36); q.box(m, -0.14, 0.14, 0, h * 0.2, 0, 0.16);
      q.detail(0.06, () => { q.ball(m, [0, h * 0.02, 0.12], [0.12, 0.1, 0.09], 8); q.ball(m, [0, h * 0.78, d * 0.97], [0.12, 0.13, 0.07], 8); });
    });
  }
};

/** round corner of the house Zum goldenen Becher in the measures of its front: its foot, red columns between its arches, consoles, and the lantern of posts over the eaves */
export const becherTurret = (path: Path, m: Mat, red: Mat): Draw => (p) => {
  const c: [number, number] = [13.75, -1.1], ring = path.slice(1, -1);
  p.run(path, [[0, 8.55], [0.06, 8.6], [0.1, 8.95], [0.2, 9.05], [0.24, 9.35], [0.36, 9.45], [0.4, 9.7], [0.4, 9.8], [0.14, 9.88], [0.14, 10.3], [0.24, 10.36], [0.24, 10.46], [-0.02, 10.5]], m);
  const inner = ring.map((_, i) => i + 1);
  around(p, path, inner, (q) => {
    for (const [a, b] of [[10.5, 12.95], [15.0, 16.86]]) { q.column(red, 0, 0.04, a, b, 0.12, 10, 0.3); q.box(m, -0.17, 0.17, a - 0.03, a + 0.12, -0.08, 0.22); q.box(m, -0.17, 0.17, b, b + 0.1, -0.08, 0.22); }
    q.box(m, -0.12, 0.12, 18.65, 20.5, 0, 0.1); bracket(q, m, 0, 20.5, 21.5, 0, 0.82, 0.28);
    q.box(m, -0.13, 0.13, 21.85, 24.85, -0.02, 0.09);
  });
  // cornice of the lantern, posts that lean out a little, shutters between them under a red rim
  p.lathe(m, [[2.02, 25.55], [2.2, 25.62], [2.34, 25.8], [2.34, 25.92], [1.9, 26.02]], c[0], c[1], 26);
  p.lathe('metal#6d6f6e', [[1.55, 25.95], [1.66, 28.7]], c[0], c[1], 20);
  p.detail(0.06, () => { for (let y = 26.35; y < 28.5; y += 0.2) { const r = 1.56 + ((y - 25.95) / 2.75) * 0.11; p.lathe('metal#4d4f4f', [[r + 0.015, y], [r + 0.06, y + 0.03], [r + 0.015, y + 0.06]], c[0], c[1], 20); } });
  for (let i = 0; i < 9; i++) {
    const a = (i * Math.PI * 2) / 9 + 0.2, [u, v] = [Math.cos(a), Math.sin(a)];
    p.on([c[0] + u * 1.62 - v * -0.5, c[1] + v * 1.62 + u * -0.5], [c[0] + u * 1.62 - v * 0.5, c[1] + v * 1.62 + u * 0.5], (q) => {
      // seen along the rim, outwards or inwards alike
      for (const z of [-0.16, 0.0]) q.box('#bfae93', 0.4, 0.6, 25.95, 29.25, z, z + 0.16, true);
    });
  }
  p.lathe('metal#8a3a33', [[1.5, 28.62], [1.86, 28.66], [1.9, 28.86], [1.5, 28.95]], c[0], c[1], 24);
  p.lathe('metal#77706a', [[1.55, 28.9], [0, 29.05]], c[0], c[1], 20);
};

/** strip of windows in red sheet metal over the cornice */
export const redAttic = (x0: number, x1: number, y0: number, y1: number, z: number, n: number): Draw => (p) => {
  const red = 'metal#6e3631', w = (x1 - x0) / n;
  p.box('sash#2d3033', x0, x1, y0, y1, z - 1.2, z);
  for (let i = 0; i < n; i++) { const a = x0 + i * w; if (chance(i, 7) > 0.45) { p.flat('sky#5f7078', a + 0.12, a + w - 0.12, y0 + 0.12, y1 - 0.12, z + 0.01); } else p.detail(0.05, () => { for (let y = y0 + 0.14; y < y1 - 0.12; y += 0.11) p.box('metal#565452', a + 0.1, a + w - 0.1, y, y + 0.05, z, z + 0.05); }); }
  for (let i = 0; i <= n; i++) p.box(red, x0 + i * w - 0.09, x0 + i * w + 0.09, y0, y1, z, z + 0.14);
  p.box(red, x0, x1, y1 - 0.08, y1 + 0.16, z - 1.3, z + 0.24, true); p.box(red, x0, x1, y0 - 0.05, y0 + 0.1, z, z + 0.12);
};

/** columns of red marble with a white base and head between arches that stand close together: [x, foot, head] */
export const marbles = (list: Array<[number, number, number]>, m: Mat, stone: Mat): Draw => (p) => {
  for (const [x, a, b] of list) { p.box(stone, x - 0.2, x + 0.2, a - 0.32, a, 0, 0.34); p.column(m, x, 0.17, a, b, 0.14, 12, 0.32); p.box(stone, x - 0.2, x + 0.2, b, b + 0.1, 0, 0.36); }
};

/** blind niche with a shell and a goblet between the arches of the second floor */
export const goblet: Draw = (p, { x0: x, y }) => {
  const [w, spring, gold] = [0.46, y + 1.64, 'metal#c2973f'];
  p.arc('#d1c6ac', x, spring, w, w + 0.24, 0, 0.13, 0, Math.PI, 16);
  p.flat('#6f74a0', x - w, x + w, y, spring, 0.012);
  for (let k = 0; k < 9; k++) { const a = (k * Math.PI) / 9, b = ((k + 1) * Math.PI) / 9; p.tri(k % 2 ? '#94493f' : '#6a302a', [x, spring, 0.05], [x + Math.cos(a) * w, spring + Math.sin(a) * w, 0.015], [x + Math.cos(b) * w, spring + Math.sin(b) * w, 0.015]); }
  p.box('#d1c6ac', x - w, x + w, y - 0.16, y, 0, 0.2);
  p.lathe(gold, [[0.2, y], [0.2, y + 0.05], [0.06, y + 0.16], [0.05, y + 0.34], [0.09, y + 0.4], [0.05, y + 0.46], [0.2, y + 0.62], [0.22, y + 0.95], [0.25, y + 1.0], [0.12, y + 1.14], [0.04, y + 1.2], [0.05, y + 1.3], [0, y + 1.36]], x, 0.14, 12);
};

/** pair of lanterns on the balcony of the first floor, boxes with flowers on its rail */
export const lanterns = (xs: number[], y: number, z: number): Draw => (p) => {
  for (const x of xs) {
    p.limb(RAIL, [x, y, z], [x, y + 1.95, z], 0.045, 0.03, 7); p.ball(RAIL, [x, y + 1.0, z], 0.08, 7);
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const a = i * 0.6, b = a + 0.6; p.limb(RAIL, [x + s * (0.05 + Math.sin(a) * 0.12), y + 1.5 + Math.cos(a) * 0.12, z], [x + s * (0.05 + Math.sin(b) * 0.12), y + 1.5 + Math.cos(b) * 0.12, z], 0.012, 0.012, 4); }
    p.lathe('sash#dfe3df', [[0.12, y + 2.0], [0.19, y + 2.55]], x, z, 6);
    for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; p.limb(RAIL, [x + Math.cos(a) * 0.125, y + 2.0, z + Math.sin(a) * 0.125], [x + Math.cos(a) * 0.195, y + 2.55, z + Math.sin(a) * 0.195], 0.013, 0.013, 4); }
    p.lathe(RAIL, [[0.14, y + 1.95], [0.14, y + 2.0]], x, z, 6); p.lathe(RAIL, [[0.24, y + 2.54], [0.22, y + 2.6], [0.07, y + 2.78], [0.03, y + 2.8], [0, y + 2.98]], x, z, 6);
  }
  const [a, b] = xs;
  p.detail(0.1, () => { for (const [u, v] of [[a + 0.35, (a + b) / 2 - 0.25], [(a + b) / 2 + 0.25, b - 0.35]]) { p.box('sash#6e2f2a', u, v, y + 0.35, y + 0.6, z - 0.14, z + 0.12, true); for (let k = 0; k < 16; k++) p.ball(k % 3 ? '#4f6a3a' : '#a8323a', [u + ((v - u) * (k + 0.5)) / 16, y + 0.64 + chance(k, u) * 0.08, z + (chance(k, 3) - 0.5) * 0.2], 0.06, 5); } });
};

/** the café behind glass over the shops: panes in white posts, a white canopy, a rail before them */
export const cafe = (long: number, wins: Array<[number, number, number]>, y0: number, y1: number): Draw => (p) => {
  const white = 'metal#e3e3df';
  for (const [a, b, n] of wins) for (let i = 0; i <= n; i++) { const x = a + ((b - a) * i) / n; p.box(white, x - 0.045, x + 0.045, y0, y1, -0.2, 0.05); }
  p.box(white, 0, long, y1 + 0.06, y1 + 0.3, 0, 0.75, true);
  p.railing('metal#a9adac', 0, long, y0 - 0.1, 1.0, 0.32, 1.25, 0.035);
  p.box('metal#b9bcba', 0, long, y0 - 0.3, y0 - 0.1, 0, 0.36, true);
  for (const h of [0.3, 0.55, 0.8]) p.box('metal#a9adac', 0, long, y0 - 0.1 + h, y0 - 0.08 + h, 0.31, 0.33);
};

/** fields sunk between white pilasters: [middle of the window, half its width, half the field, sill, head of the window], from `y0` to `y1` */
export const fields = (list: Array<[number, number, number, number, number]>, y0: number, y1: number, m: Mat, edge: Mat, arch: boolean): Draw => (p) => {
  for (const [x, w, half, lo, hi] of list) {
    p.wall(m, x - half, x + half, y0, y1, [{ x, w: w * 2, lo, hi, arch }], 0.012, 0.012);
    for (const [a, b, c, d] of [[-half - 0.05, half + 0.05, y0 - 0.05, y0], [-half - 0.05, half + 0.05, y1, y1 + 0.05], [-half - 0.05, -half, y0, y1], [half, half + 0.05, y0, y1]]) p.box(edge, x + a, x + b, c, d, 0, 0.045);
  }
};
/** narrow fields beside the windows, [from, to]: below in one colour, a square above with a painted ring in another */
export const strips = (list: Array<[number, number]>, y0: number, y1: number, low: Mat, high: Mat): Draw => (p) => {
  for (const [a, b] of list) {
    const c = (a + b) / 2, s = y1 - (b - a) - 0.35;
    if (low === high) p.flat(low, a, b, y0, y1, 0.012); else { p.flat(low, a, b, y0, s - 0.04, 0.012); p.flat(high, a, b, s, y1, 0.012); }
    const y = low === high ? (y0 + y1) / 2 : (s + y1) / 2, r = (b - a) * 0.28;
    p.arc('#a98a55', c, y, r, r + 0.035, 0.012, 0.018, 0, Math.PI * 2, 12);
    p.detail(0.04, () => { for (const t of [-1, 1]) for (const u of [-1, 1]) curl(p, '#a98a55', c + t * r * 0.7, y + u * (r + 0.16), 0.06, 0.03, t > 0 ? -0.6 : Math.PI + 0.6, t > 0 ? 3.6 : Math.PI - 3.6, 0.016); });
  }
};
export const lozengeFields = (list: Array<[number, number]>, y0: number, y1: number): Draw => (p) => list.forEach(([a, b]) => lozenges(p, a, b, y0, y1, 0.012, '#c09a58', '#86653a', 0.26));

/** two storeys of red-brown marble with tall bronze glazing; `bays`: [middle, width], `sign`: axis with the name of the bank */
export const marbleBase = (long: number, bays: Array<[number, number]>, top: number, sign: number): Draw => (p) => {
  const [stone, dark, z] = ['#7a635a', 'metal#2e2b2a', 0.46], back = z - 0.13;
  // a little longer than its front, so that it closes with the next one round the corner
  const [from0, to0] = [-0.1, long + 0.1];
  const wins = bays.flatMap(([x, w]): Win[] => [{ x, w, lo: 0, hi: 4.85 }, { x, w, lo: 5.95, hi: 8.25 }]);
  p.wall(stone, from0, to0, 0, 5.4, wins.filter((w) => w.lo < 1), z, 0.13); p.wall(stone, from0, to0, 5.4, top, wins.filter((w) => w.lo > 1), z, 0.13);
  p.quad(stone, [from0, top, z], [to0, top, z], [to0, top, 0], [from0, top, 0]);
  for (const w of wins) {
    const [a, b] = [w.x - w.w / 2, w.x + w.w / 2], low = w.lo < 1, n = Math.max(3, Math.round(w.w / 0.62));
    glazing(p, dark, 'sky#4c565a', a, b, w.lo, w.hi, back, Array.from({ length: n - 1 }, (_, i) => a + ((b - a) * (i + 1)) / n), low ? [2.75, 3.8] : [w.lo + 0.77, w.lo + 1.53], 0.07);
    for (const s of [-1, 1]) p.box(dark, w.x + s * (w.w / 2 - 0.05) - 0.05, w.x + s * (w.w / 2 - 0.05) + 0.05, w.lo, w.hi, back, z + 0.03);
    if (low) for (const s of [-1, 1]) { p.box('metal#b08d4a', w.x + s * (w.w / 2 + 0.3) - 0.07, w.x + s * (w.w / 2 + 0.3) + 0.07, 2.5, 3.25, z, z + 0.16); p.box('sash#f0e2bd', w.x + s * (w.w / 2 + 0.3) - 0.05, w.x + s * (w.w / 2 + 0.3) + 0.05, 2.62, 3.12, z + 0.16, z + 0.19); }
  }
  // joints between the slabs, a plinth and a band over the shops
  joints(p, '#604c44', from0, to0, 0.5, top, 1.35, wins.map((w) => ({ ...w, w: w.w + 0.1 })), 2.2, z);
  for (let from = from0, i = 0; i <= bays.length; i++) { const to = i < bays.length ? bays[i][0] - bays[i][1] / 2 : to0; if (to > from) p.box('#54443d', from, to, 0, 0.5, z, z + 0.05); from = i < bays.length ? to + bays[i][1] : long; }
  for (const x of [from0, to0]) p.quad(stone, [x, 0, x > 0 ? z : 0], [x, 0, x > 0 ? 0 : z], [x, top, x > 0 ? 0 : z], [x, top, x > 0 ? z : 0]);
  if (sign >= 0) { const [x] = bays[sign]; p.box('metal#7d5649', x - 1.35, x + 1.35, 5.12, 5.68, z, z + 0.05); p.box('sash#c23a35', x - 1.2, x - 0.82, 5.2, 5.58, z + 0.05, z + 0.09); p.text('sash#f1efe9', 'BANK AUSTRIA', x + 0.25, 5.28, 0.24, z + 0.05, 0.02, 5.8); }
};

/** sloping glass over the eaves: from `y0` up to `y1`, `back` deep */
export const glassSlope = (path: Path, y0: number, y1: number, front: number, back: number): Draw => (p) => {
  const [a, b] = [offset(path, -front, false), offset(path, -back, false)];
  for (let i = 0; i + 1 < a.length; i++) {
    const n = Math.max(1, Math.round(Math.hypot(a[i + 1][0] - a[i][0], a[i + 1][1] - a[i][1]) / 1.1));
    const at = (o: Path, t: number, y: number): V3 => [o[i][0] + (o[i + 1][0] - o[i][0]) * t, y, o[i][1] + (o[i + 1][1] - o[i][1]) * t];
    p.quad('sky#54656d', at(a, 0, y0), at(a, 1, y0), at(b, 1, y1), at(b, 0, y1));
    for (let k = 0; k <= n; k++) p.limb('metal#3c4145', at(a, k / n, y0 + 0.02), at(b, k / n, y1 + 0.02), 0.04, 0.04, 4);
    for (const t of [0, 0.5, 1]) { const m = (e: number): V3 => { const [u, v] = [at(a, e, y0), at(b, e, y1)]; return [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t + 0.02, u[2] + (v[2] - u[2]) * t]; }; p.limb('metal#3c4145', m(0), m(1), 0.045, 0.045, 4); }
  }
};

// ---------------------------------------------------------------- 6, Zwettlhof

/** still life printed over the panes of the museum, painted in patches: glasses, ewer, fruit, bread, a lobster; between x `a` and `b`, up to `top` */
const stillLife = (p: Part, a: number, b: number, top: number, z: number): void => {
  // measures of the photograph: 615 wide, 522 high, from the upper left corner
  const k = (b - a) / 615, X = (u: number) => Math.min(b - 0.05, Math.max(a + 0.05, a + u * k)), Y = (v: number) => top - v * (top / 522);
  let lay = 0, seed = 0;
  const blob = (m: Mat, u: number, v: number, ru: number, rv: number, turn = 0, rough = 0.12): void => {
    const n = Math.max(ru, rv) > 25 ? 14 : 9, d = z + 0.001 + lay++ * 0.00012, [c, s] = [Math.cos(turn), Math.sin(turn)]; seed++;
    // round in the light from the upper left: dark at the edge, brighter ring by ring towards it
    const hex = m.slice(m.indexOf('#') + 1), tint = (f: number): Mat => `sash#${[0, 2, 4].map((e) => Math.min(255, Math.round(parseInt(hex.slice(e, e + 2), 16) * f)).toString(16).padStart(2, '0')).join('')}` as Mat;
    const soft = Math.min(ru, rv) > 11 ? [[1, 0.5], [0.88, 0.72], [0.72, 0.9], [0.52, 1.05], [0.3, 1.2]] : Math.min(ru, rv) > 6 ? [[1, 0.62], [0.7, 1.05], [0.32, 1.35]] : [[1, 1]];
    soft.forEach(([f, l], g) => {
      const e = d + g * 0.0004, [u0, v0] = [u - (1 - f) * ru * 0.32, v - (1 - f) * rv * 0.36];
      const at = Array.from({ length: n }, (_, q): V3 => { const t = (q / n) * Math.PI * 2, r = f * (1 - rough + chance(q, seed + 90) * rough * 2), [x, y] = [Math.cos(t) * ru * r, Math.sin(t) * rv * r]; return [X(u0 + x * c - y * s), Y(v0 + x * s + y * c), e]; });
      const mid: V3 = [X(u0), Y(v0), e];
      for (let q = 0; q < n; q++) p.tri(tint(l), mid, at[(q + 1) % n], at[q]);
    });
  };
  const many = (m: Mat[], u: number, v: number, ru: number, rv: number, r: number, n: number): void => { for (let q = 0; q < n; q++) { const t = q * 2.4, e = Math.sqrt((q + 0.5) / n); blob(m[q % m.length], u + Math.cos(t) * ru * e, v + Math.sin(t) * rv * e, r, r, 0, 0.06); } };
  p.flat('sash#a9b5b0', a, b, Y(200), top, z); p.flat('sash#312b23', a, X(405), Y(338), Y(195), z + 0.0005); p.flat('sash#3d3a2c', X(520), b, Y(325), Y(150), z + 0.0005); p.flat('sash#8c6a3a', X(405), X(520), Y(200), Y(150), z + 0.0005);
  // tall glasses, a stand with a lemon, leaves of the vine
  blob('sash#1f1a18', 175, 60, 15, 62, 0, 0.03); blob('sash#2a211d', 232, 62, 30, 58, 0, 0.05); blob('sash#4d4036', 222, 40, 6, 28, 0, 0.05);
  many(['sash#5a4b2b', 'sash#46391f', 'sash#6c5a30', 'sash#3b3222'], 320, 85, 58, 42, 17, 16);
  blob('sash#c48e42', 165, 160, 52, 36); blob('sash#3a332b', 98, 117, 54, 11, 0.05, 0.05); blob('sash#b4943c', 122, 90, 24, 23, 0, 0.04); blob('sash#d0b866', 116, 83, 9, 8); blob('sash#443c31', 106, 160, 9, 38, 0, 0.08);
  // ewer with its handle, a dish beside it
  for (let q = 0; q < 12; q++) { const at = (e: number, r: number): V3 => { const t = -1.9 + e * 0.32; return [X(468 + Math.cos(t) * r), Y(66 + Math.sin(t) * r * 0.9), z + 0.002]; }; p.quad(q < 5 ? 'sash#5a463a' : 'sash#33251e', at(q + 1, 28), at(q + 1, 37), at(q, 37), at(q, 28)); }
  blob('sash#33251e', 440, 128, 48, 44, 0, 0.04); blob('sash#33251e', 442, 55, 17, 36, 0, 0.04); blob('sash#33251e', 400, 75, 8, 40, -0.25, 0.05); blob('sash#7b6350', 424, 116, 7, 20, 0.2); blob('sash#9a8672', 437, 50, 3, 14);
  blob('sash#4a382c', 545, 110, 48, 19, -0.06); blob('sash#77614c', 540, 104, 30, 6, -0.06);
  // grapes and peaches, a porcelain bowl
  many(['sash#94a083', 'sash#b6ba9e', 'sash#7f8b70', 'sash#c6c7ad'], 330, 175, 74, 48, 10, 44); many(['sash#9c4f45', 'sash#b2685a', 'sash#7a3a38'], 272, 127, 38, 18, 9, 14);
  blob('sash#b9c3ca', 197, 153, 34, 28, -0.1, 0.03); many(['sash#5a6e8d', 'sash#8da0b5'], 197, 153, 22, 16, 5, 9);
  blob('sash#bd4f36', 308, 182, 26, 24, 0, 0.05); blob('sash#d9825a', 302, 175, 11, 10); blob('sash#dcb980', 326, 218, 25, 22, 0, 0.05); blob('sash#c9764c', 285, 220, 20, 17, 0, 0.05);
  // bread, fowl and a ham on dishes
  many(['sash#80623a', 'sash#94743f', 'sash#5d472b', 'sash#a98850'], 55, 215, 52, 48, 21, 15); blob('sash#8f6034', 165, 240, 62, 52, -0.4); blob('sash#b98b57', 150, 228, 34, 26, -0.5); blob('sash#d3b689', 185, 262, 24, 22); blob('sash#85552d', 210, 205, 18, 42, 0.5);
  blob('sash#58513f', 135, 302, 66, 12, 0.04, 0.04); blob('sash#bfb796', 40, 285, 36, 9, 0.2); blob('sash#8c8a5a', 12, 270, 16, 10, -0.4);
  // lobster over the edge of the table, the cloth under it
  for (const [u, v, r, t] of [[330, 375, 38, 0.5], [365, 350, 30, 1.1], [300, 358, 30, 0.1], [388, 395, 22, 1.3]]) blob('sash#8c8b81', u, v, r, r * 1.3, t, 0.2);
  blob('sash#ab3d28', 320, 268, 78, 22, -0.12); blob('sash#b5472f', 262, 300, 17, 38, 0.25); blob('sash#b5472f', 305, 318, 38, 13, -0.2); blob('sash#cf6a4b', 335, 258, 46, 7, -0.12); blob('sash#8d2f20', 375, 262, 26, 20, 0.2);
  for (let q = 0; q < 6; q++) blob('sash#9b3625', 290 + q * 16, 292, 3, 15, 0.3);
  // fish and bottles at the right edge
  blob('sash#7a786c', 560, 172, 62, 17, -0.2); blob('sash#a5a294', 570, 164, 40, 6, -0.2); blob('sash#5a4a36', 510, 185, 46, 14, 0.15);
  blob('sash#232019', 556, 270, 26, 54, 0, 0.05); many(['sash#55542f', 'sash#6d6a3e', 'sash#3d3b24'], 585, 240, 28, 46, 14, 10);
};

/** arcade of the Zwettlhof, before the wall: a round arch with a shop under every window, two high gates in brown stone, between them the glass front of the Dom Museum. `names`: over the shops, by axis */
export const arcade = (long: number, axes: number[], names: Record<number, string>): Draw => (p) => {
  const [z, top, r, spring] = [0.44, 5.62, 1.02, 3.5], wall = '#cac9c5', brown = '#988f7f', dark = 'sash#25302e', gates = [7, 10], box = [8, 9];
  const shops = axes.map((_, i) => i).filter((i) => !gates.includes(i) && !box.includes(i));
  const wins = [...shops.map((i): Win => ({ x: axes[i], w: r * 2, lo: 0, hi: spring + r, arch: true })), ...gates.map((i): Win => ({ x: axes[i], w: 2.5, lo: 0, hi: 4.95, arch: true }))];
  const [a, b] = [axes[8] - 1.72, axes[9] + 1.72];
  // the wall in three stretches, the glass front between them
  p.wall(wall, 0, a, 0, top, wins.filter((w) => w.x < a), z, 0.12); p.wall(wall, b, long, 0, top, wins.filter((w) => w.x > b), z, 0.12); p.box(wall, a, b, 4.9, top, 0, z);
  joints(p, '#a3a19a', 0, a, 0.62, top - 0.2, 0.56, wins.map((w) => ({ ...w, w: w.w + 0.5, hi: w.hi + 0.25 })), 1.9, z); joints(p, '#a3a19a', b, long, 0.62, top - 0.2, 0.56, wins.map((w) => ({ ...w, w: w.w + 0.5, hi: w.hi + 0.25 })), 1.9, z);
  for (const x of [0, long]) p.quad(wall, [x, 0, x ? z : 0], [x, 0, x ? 0 : z], [x, top, x ? 0 : z], [x, top, x ? z : 0]);
  p.run([[-0.02, 0], [long + 0.02, 0]], [[z, top - 0.16], [z + 0.08, top - 0.12], [z + 0.12, top], [z + 0.12, top + 0.05], [0.2, top + 0.3], [0, top + 0.32]], '#b8b6b0');
  // plinth between the openings
  const cuts = [...wins.map((w): [number, number] => [w.x - w.w / 2, w.x + w.w / 2]), [a, b] as [number, number]].sort((s, t) => s[0] - t[0]);
  let from = 0; for (const [s, t] of [...cuts, [long, long] as [number, number]]) { if (s - from > 0.05) p.box('#a5a29b', from, s, 0, 0.6, z, z + 0.06); from = t; }
  shops.forEach((i) => {
    const x = axes[i], kirche = i > 10;
    p.arc(wall, x, spring, r, r + 0.24, z, z + 0.045, 0, Math.PI, 20); p.box('#b8b6b0', x - 0.13, x + 0.13, spring + r - 0.02, spring + r + 0.34, z, z + 0.1);
    for (const s of [-1, 1]) p.box('#b8b6b0', x + s * (r + 0.1) - 0.14, x + s * (r + 0.1) + 0.14, spring - 0.08, spring + 0.04, z, z + 0.07);
    // shop: two panes, or a door between two narrow ones
    const kind = kirche ? 'books' : (({ 3: 'jewelry', 4: 'men', 5: 'bar', 6: 'men' }) as const)[i as 3 | 4 | 5 | 6] ?? 'gift', o = { frame: dark, unit: [x - r, x + r] as [number, number], seed: chance(i, 2) }, pane = z - 0.1;
    if (i % 2) { p.shop(kind, x - r, x - 0.42, 0.42, 2.96, pane, o); p.shop(kind, x - 0.42, x + 0.42, 0.04, 2.96, pane, { ...o, door: true }); p.shop(kind, x + 0.42, x + r, 0.42, 2.96, pane, o); } else p.shop(kind, x - r, x + r, 0.42, 2.96, pane, o);
    for (const [u, v] of i % 2 ? [[-r, -0.42], [0.42, r]] : [[-r, r]]) p.box('#4c443b', x + u, x + v, 0, 0.42, z - 0.12, z - 0.05, true);
    // fanlight over a board with the name, a door in every second shop
    const f = z - 0.09, back = z - 0.1;
    p.arc('sky#7d8583', x, spring, 0, r, back - 0.01, back, 0, Math.PI, 20); p.flat('sky#7d8583', x - r, x + r, 3.3, spring, back);
    // joints between the wedges of the arch
    p.detail(0.02, () => { for (let q = 1; q < 10; q++) { const t = (q * Math.PI) / 10, [c, e] = [Math.cos(t), Math.sin(t)], far = Math.min(r + 0.75, (top - 0.3 - spring) / Math.max(0.2, e)); p.quad('#a3a19a', [x + c * (r + 0.25) + e * 0.008, spring + e * (r + 0.25) - c * 0.008, z + 0.006], [x + c * far + e * 0.008, spring + e * far - c * 0.008, z + 0.006], [x + c * far - e * 0.008, spring + e * far + c * 0.008, z + 0.006], [x + c * (r + 0.25) - e * 0.008, spring + e * (r + 0.25) + c * 0.008, z + 0.006]); } });
    p.arc(dark, x, spring, r - 0.07, r, f - 0.02, f + 0.03, 0, Math.PI, 20);
    p.box(kirche ? '#24443a' : '#33302d', x - r, x + r, 2.86, 3.34, back - 0.02, z + (kirche ? 0.1 : -0.02));
    if (names[i]) p.text('sash#e6e1d2', names[i], x, 3.02, Math.min(0.18, 1.75 / (names[i].length * 0.75)), z + (kirche ? 0.1 : -0.02), 0.012, 6);
    for (const u of [-r + 0.04, i % 2 ? -0.42 : 0, ...(i % 2 ? [0.42] : []), r - 0.04]) p.box(dark, x + u - 0.035, x + u + 0.035, Math.abs(u) > 0.5 || i % 2 ? 0 : 0.42, 2.86, z - 0.12, z - 0.05);
    if (i % 2) p.box(dark, x - 0.42, x + 0.42, 2.2, 2.27, z - 0.12, z - 0.06);
  });
  for (const i of gates) {
    const open = ways.some((way) => way.finish === 'zwettl');
    const x = axes[i], h = 1.25, c = 3.7, wood = open ? (i === 7 ? 'sash#936641' : 'sash#70503c') : 'sash#3d2c24';
    // the arch lies in a square surround of the same stone
    const o: Win = { x, w: h * 2, lo: 0, hi: c + h, arch: true }, e = 1.8, high = 5.2, f = z + 0.12;
    p.wall(brown, x - e, x + e, 0, high, [o], f, 0.2);
    for (const s of [-1, 1]) { p.quad(brown, [x + s * e, 0, s > 0 ? f : z], [x + s * e, 0, s > 0 ? z : f], [x + s * e, high, s > 0 ? z : f], [x + s * e, high, s > 0 ? f : z]); p.box(brown, x + s * (h + 0.09) - 0.07, x + s * (h + 0.09) + 0.07, 0, c, f, f + 0.05); p.box(brown, x + s * (e - 0.07) - 0.07, x + s * (e - 0.07) + 0.07, 0, high, f, f + 0.06); p.box('#867d6d', x + s * (h + 0.275) - 0.275, x + s * (h + 0.275) + 0.275, 0, 0.62, f, f + 0.075); }
    p.arc(brown, x, c, h + 0.02, h + 0.16, f, f + 0.05, 0, Math.PI, 22); p.arc(brown, x, c, h + 0.3, h + 0.36, f, f + 0.035, 0, Math.PI, 22);
    p.box(brown, x - e, x + e, high - 0.14, high, f, f + 0.06); p.quad(brown, [x - e, high, f + 0.06], [x + e, high, f + 0.06], [x + e, high, z], [x - e, high, z]);
    const d = z - 0.1;
    // boards of dark wood fill the arch, below them the gate stands open on the passage
    const lo = 3.1, far = 0.2, dim = 'sash#241b15';
    p.arc(wood, x, c, 0, h, d - 0.01, d, 0, Math.PI, 22); p.flat(wood, x - h, x + h, lo, c, d);
    if (open) {
      // The left transom is flush oak. The right has a grid of raised rails.
      p.box('sash#533328', x - h, x + h, lo - 0.02, lo + 0.14, d, d + 0.08);
      if (i === 10) {
        for (const u of [-0.65, 0, 0.65])
          p.box('sash#513528', x + u - 0.048, x + u + 0.048, lo, c + Math.sqrt(h * h - u * u) - 0.03, d, d + 0.057);
        p.box('sash#523324', x - 1.21, x + 1.21, 3.967, 4.075, d, d + 0.062);
      }
    } else {
    p.detail(0.02, () => { for (let u = -h + 0.16; u < h; u += 0.16) p.flat(dim, x + u - 0.006, x + u + 0.006, lo + 0.1, c + Math.sqrt(Math.max(0, h * h - u * u)) - 0.05, d + 0.003); });
    p.box('sash#33201a', x - h, x + h, lo - 0.02, lo + 0.14, d, d + 0.08); p.box('sash#33201a', x - h, x + h, 3.94, 4.04, d, d + 0.05); p.box('sash#33201a', x - 0.05, x + 0.05, lo, c + h - 0.02, d, d + 0.05);
    }
    p.flat(dim, x - h, x + h, 0, lo, far - 0.004); p.quad('sash#8a8177', [x - h, 0.02, z], [x + h, 0.02, z], [x + h, 0.1, far], [x - h, 0.1, far]);
    // far end of the passage, lit from the hall on one side
    p.quad('sash#6a4e2f', [x + 0.42, 0.14, far], [x + h, 0.05, far], [x + h, lo, far], [x + 0.42, lo - 0.35, far]); p.quad('sash#3a2b1f', [x - h, 0.05, far], [x - 0.5, 0.14, far], [x - 0.5, lo - 0.35, far], [x - h, lo, far]);
    p.flat('sash#8f8064', x - 0.3, x + 0.32, 0.16, 2.35, far + 0.004); p.flat('glow#d8b67c', x + 0.62, x + 0.98, 1.1, 2.3, far + 0.008); p.flat(dim, x - 0.02, x + 0.03, 0.16, 2.35, far + 0.008);
    // leaves of the gate, folded back against its sides
    for (const s of [-1, 1]) p.box('sash#33201a', Math.min(x + s * h, x + s * (h - 0.09)), Math.max(x + s * h, x + s * (h - 0.09)), 0.04, lo, far, d + 0.02);
    if (open || i === 10) { p.box('sash#26324f', x - 0.17, x + 0.17, 4.42, 4.68, d + 0.05, d + 0.07); p.text('sash#e8e6df', '6', x, 4.48, 0.16, d + 0.07, 0.003, 0.3); }
  }
  if (museumFront(p, a, b, top)) return;
  // the glass front of the museum: dark panes, behind the last two below the lit hall with its stair
  const steel = 'metal#4a4f50', g = 0.7, u = (k: number) => a + ((b - a) * k) / 5, hall = u(3) + 0.06;
  p.box('#3a3d3c', a, b, 0, 4.9, 0, 0.3); for (const x of [a, b]) p.quad('metal#4a4f50', [x, 0, x > a ? g : 0], [x, 0, x > a ? 0 : g], [x, 4.9, x > a ? 0 : g], [x, 4.9, x > a ? g : 0]);
  for (let k = 0; k < 5; k++) { p.flat(['sky#2b3334', 'sky#353e3e', 'sky#2f3737', 'sky#394241', 'sky#303939'][k], u(k), u(k + 1), 2.55, 4.86, g - 0.06); if (k < 3) p.flat(['sky#323a3a', 'sky#2a3132', 'sky#363f3e'][k], u(k), u(k + 1), 0.06, 2.55, g - 0.06); }
  p.flat('#a88150', hall, b - 0.04, 0.06, 2.95, 0.305); p.box('#7c6243', hall, b - 0.04, 0.02, 0.08, 0.3, g - 0.06); p.box('glow#efdcb2', hall + 0.1, b - 0.14, 2.84, 2.9, 0.32, 0.56);
  for (let k = 0; k < 9; k++) { const x = hall + 0.35 + k * 0.2, y = 0.1 + k * 0.17; p.box('#8a6538', x, x + 0.21, 0.06, y, 0.31, 0.5); p.box('#d5c7ac', x, x + 0.26, y, y + 0.05, 0.31, 0.58); p.box('#8d7450', x + 0.1, x + 0.13, y + 0.05, y + 0.95, 0.55, 0.57); if (k < 8) p.limb('#6a5539', [x + 0.115, y + 0.95, 0.56], [x + 0.315, y + 1.12, 0.56], 0.025, 0.025, 5); }
  stillLife(p, a, b, 4.8, g - 0.055);
  for (const k of [0, 5]) p.box(steel, u(k) - 0.05, u(k) + 0.05, 0, 4.86, g - 0.07, g + 0.02);
  for (const x of [a + (b - a) * 0.66, a + (b - a) * 0.845]) p.box(steel, x - 0.03, x + 0.03, 0, 2.9, g - 0.07, g + 0.015);
  for (const y of [0.03, 4.82]) p.box(steel, a, b, y - 0.035, y + 0.035, g - 0.07, g + 0.015);
  p.box(steel, a - 0.02, b + 0.02, 4.86, 5.0, 0, g + 0.1, true);
  p.text('sash#e8e8e3', 'Dom', a + 1.55, 1.35, 0.4, g - 0.05, 0.01, 6); p.text('sash#e8e8e3', 'Museum', a + 1.98, 0.85, 0.4, g - 0.05, 0.01, 6);
  for (const [t, x] of [['Dom Museum', a + 4.3], ['Wien', a + 6.95]] as const) p.text('sash#bd4f2c', t, x, top + 0.09, 0.36, z + 0.05, 0.06, 6.2);
};

/** mast on the square before the house, with the arm its banner hangs from; x and z of its foot */
export const mast = (x: number, z: number, h: number, arm: number): Draw => (p) => {
  p.limb('metal#a7abac', [x, -0.4, z], [x, h, z], 0.06, 0.042, 10); p.ball('metal#4a4e50', [x, h + 0.03, z], 0.06, 8);
  p.limb('metal#a7abac', [x, h - 0.12, z], [x + arm, h - 0.2, z], 0.02, 0.016, 6);
  p.limb('metal#8c9091', [x, 0, z], [x, 0.24, z], 0.1, 0.075, 10);
};
