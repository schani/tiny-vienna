import type { Pt2 } from '../../../types';
import type { Mat, Part } from '../../heroes/iconicKit';
import { strokes } from '../k47/type';

/** The name of the hotel in raised letters with feet, thin and thick strokes. Unit is the height of a capital; small letters are 0.66 high. */
const X = 0.66;
const bow = (x: number, y: number, rx: number, ry: number, a: number, b: number): Pt2[] => { const n = Math.ceil(Math.abs(b - a) / 22); return Array.from({ length: n + 1 }, (_, i): Pt2 => { const t = ((a + ((b - a) * i) / n) * Math.PI) / 180; return [x + Math.cos(t) * rx, y + Math.sin(t) * ry]; }); };
interface Letter { w: number; fat: Pt2[][]; thin: Pt2[][] }
const foot = (x: number, y: number, r = 0.11): Pt2[] => [[x - r, y], [x + r, y]];
const F: Record<string, Letter> = {
  H: { w: 0.86, fat: [[[0.17, 0], [0.17, 1]], [[0.69, 0], [0.69, 1]]], thin: [[[0.17, 0.5], [0.69, 0.5]], foot(0.17, 0.03, 0.15), foot(0.17, 0.97, 0.15), foot(0.69, 0.03, 0.15), foot(0.69, 0.97, 0.15)] },
  V: { w: 0.82, fat: [[[0.13, 0.97], [0.42, 0.03]]], thin: [[[0.42, 0.03], [0.68, 0.97]], foot(0.13, 0.97, 0.13), foot(0.69, 0.97, 0.12)] },
  P: { w: 0.66, fat: [[[0.17, 0], [0.17, 1]], bow(0.32, 0.73, 0.2, 0.2, 70, -70)], thin: [[[0.17, 0.95], ...bow(0.32, 0.73, 0.2, 0.22, 90, 60)], [[0.17, 0.5], ...bow(0.32, 0.73, 0.2, 0.22, -90, -60)], foot(0.17, 0.03, 0.15), foot(0.1, 0.97, 0.08)] },
  i: { w: 0.3, fat: [[[0.15, 0], [0.15, X]], [[0.15, 0.83], [0.15, 0.96]]], thin: [foot(0.15, 0.03), [[0.05, X - 0.03], [0.15, X - 0.03]]] },
  l: { w: 0.3, fat: [[[0.15, 0], [0.15, 1]]], thin: [foot(0.15, 0.03), [[0.05, 0.97], [0.15, 0.97]]] },
  t: { w: 0.4, fat: [[[0.17, 0.9], [0.17, 0.14], ...bow(0.27, 0.14, 0.1, 0.1, 200, 270)]], thin: [[[0.04, X - 0.03], [0.36, X - 0.03]], bow(0.27, 0.12, 0.1, 0.08, 270, 340)] },
  o: { w: 0.62, fat: [bow(0.31, X / 2, 0.22, 0.29, 125, 235), bow(0.31, X / 2, 0.22, 0.29, -55, 55)], thin: [bow(0.31, X / 2, 0.22, 0.31, 0, 360)] },
  n: { w: 0.66, fat: [[[0.15, 0], [0.15, X]], [[0.5, 0], [0.5, 0.42], ...bow(0.37, 0.42, 0.13, 0.17, 0, 60)]], thin: [bow(0.33, 0.4, 0.18, 0.21, 170, 60), foot(0.15, 0.03), foot(0.5, 0.03), [[0.05, X - 0.03], [0.15, X - 0.03]]] },
  e: { w: 0.56, fat: [bow(0.29, X / 2, 0.21, 0.29, 110, 260)], thin: [[[0.1, 0.36], [0.49, 0.36], ...bow(0.29, 0.38, 0.2, 0.24, 0, 110)], bow(0.29, 0.31, 0.21, 0.28, 250, 325)] },
  a: { w: 0.56, fat: [[[0.41, 0.47], [0.41, 0.06]], bow(0.23, 0.18, 0.13, 0.13, 100, 260)], thin: [bow(0.26, 0.47, 0.15, 0.16, 160, 0), [[0.41, 0.38], ...bow(0.25, 0.18, 0.15, 0.16, 100, 120)], bow(0.24, 0.18, 0.14, 0.15, 260, 350), [[0.41, 0.03], [0.53, 0.03]]] },
  z: { w: 0.52, fat: [[[0.43, X - 0.05], [0.09, 0.05]]], thin: [[[0.08, X - 0.12], [0.08, X - 0.03], [0.44, X - 0.03]], [[0.08, 0.03], [0.45, 0.03], [0.45, 0.13]]] },
  ' ': { w: 0.3, fat: [], thin: [] },
};
/** a word centred on x, capitals h high, raised by d */
export function word(p: Part, m: Mat, s: string, x: number, y: number, h: number, z: number, d: number): void {
  let at = x - ([...s].reduce((sum, c) => sum + F[c].w, 0) * h) / 2;
  const set = (l: Pt2[][]): Pt2[][] => l.map((o) => o.map(([u, v]): Pt2 => [at + u * h, y + v * h]));
  for (const c of s) { strokes(p, m, set(F[c].fat), 0.13 * h, z, d); strokes(p, m, set(F[c].thin), 0.055 * h, z, d); at += F[c].w * h; }
}
