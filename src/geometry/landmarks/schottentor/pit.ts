import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { hash, mound } from '../schottenstift/kit';
import { meadow, NOTCH, RIM } from './plan';

/** The open pit: meadow, concrete rim on tapered frames, steel rail, creepers. */
export const N = RIM.length;
/** floor of the hall and of its raised platform, below the street */
export const TRACK = -5.4, PLATFORM = -5.3;
/** underside of the street deck, of its beams, of the hung ceiling */
export const DECK = -0.8, BEAM = -1.38, CEILING = -2.15;
export const at = (i: number): Pt2 => RIM[((i % N) + N) % N];
/** unit normal at a point of the rim, away from the pit */
export const NORMAL: Pt2[] = RIM.map((_, i) => { const [a, b] = [at(i - 1), at(i + 1)]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
/** point `d` beyond point i of the rim, i may lie between two of them */
export const out = (i: number, d: number): Pt2 => {
  const k = Math.floor(i), t = i - k;
  const v = (j: number): Pt2 => { const m = ((j % N) + N) % N; return [RIM[m][0] + NORMAL[m][0] * d, RIM[m][1] + NORMAL[m][1] * d]; };
  if (!t) return v(k);
  const [a, b] = [v(k), v(k + 1)];
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
};
/** the north-east bend, where the hall is shut off by ribbed panels */
export const shut = (i: number) => { const [x, z] = at(i); return x > -611.5 && z < -896.5; };
/** the side towards the Votivpark, overgrown */
const green = (i: number) => { const [x, z] = at(i); return z < -880.5 - (x + 650) * 0.36 && x < -604; };

/** strips along the rim, [out, height] point by point; running up they face away from the pit, running outwards they face down */
export function sweep(p: Part, profile: Pt2[] | ((i: number) => Pt2[]), m: Mat | ((i: number, j: number) => Mat), keep: (i: number) => boolean = () => true, light = 1) {
  const f = typeof profile === 'function' ? profile : () => profile;
  const rows = RIM.map((_, i) => f(i).map(([d, y]): V3 => { const [x, z] = out(i, d); return [x, y, z]; }));
  p.curve(() => {
    for (let j = 0; j + 1 < rows[0].length; j++) for (let i = 0; i < N; i++) {
      if (!keep(i)) continue;
      const k = (i + 1) % N;
      p.quad(typeof m === 'string' ? m : m(i, j), rows[i][j], rows[k][j], rows[k][j + 1], rows[i][j + 1], light);
    }
  });
}
/** a part standing at point i of the rim, its z leading away from the pit */
export function place(p: Part, i: number, d: number, q: Part, y = 0) {
  const [x, z] = out(i, d);
  const n = NORMAL[((Math.floor(i) % N) + N) % N];
  p.add(q, x, y, z, Math.atan2(n[0], n[1]));
}

const CONCRETE = ['#a39d92', '#a8a297', '#9f998d', '#aaa499'];
const grassTop = (i: number) => { const [x, z] = out(i, -0.3); return meadow(x, z); };

/** meadow, drawn from the rim in towards a line along the middle */
function grass(p: Part) {
  const [a, b]: Pt2[] = [[-631, -877.2], [-613.7, -888.8]];
  const l2 = (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2;
  const core = (x: number, z: number): Pt2 => { const t = Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (z - a[1]) * (b[1] - a[1])) / l2)); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
  const steps = [0, 0.03, 0.1, 0.2, 0.32, 0.45, 0.58, 0.72, 0.86, 1];
  const v = (i: number, t: number): V3 => { const [x, z] = out(i, 0.12); const c = core(x, z); const [u, w] = [x + (c[0] - x) * t, z + (c[1] - z) * t]; return [u, meadow(u, w), w]; };
  // damp and dry patches run into each other
  const tone = (x: number, z: number) => 0.95 + 0.07 * Math.sin(x * 0.31 + 1.3 * Math.sin(z * 0.23)) + 0.06 * Math.sin(z * 0.47 + x * 0.19) + 0.03 * (hash(Math.round(x * 2), Math.round(z * 2)) - 0.5);
  p.curve(() => {
    for (let j = 0; j + 1 < steps.length; j++) for (let i = 0; i < N; i++) {
      const q = [v(i, steps[j]), v(i + 1, steps[j]), v(i + 1, steps[j + 1]), v(i, steps[j + 1])];
      const l = tone((q[0][0] + q[2][0]) / 2, (q[0][2] + q[2][2]) / 2);
      p.quad('#626f3a', q[0], q[1], q[2], q[3], l);
    }
  });
  // blades in tufts, dry ones among them
  p.detail(0.05, () => {
    for (let k = 0; k < 7000; k++) {
      const t = 1 - Math.sqrt(1 - 0.985 * hash(k, 2));
      const c = v(Math.floor(hash(k, 1) * N), 0.012 + t);
      const x = c[0] + (hash(k, 3) - 0.5) * 0.9, z = c[2] + (hash(k, 4) - 0.5) * 0.9;
      const y = meadow(x, z) - 0.02;
      const m = hash(k, 6) < 0.16 ? '#8d8a55' : ['#64743a', '#6f7f42', '#5c6d35', '#78874a'][k % 4];
      for (let e = 0; e < 3; e++) {
        const [g, h, r] = [hash(k, e + 10) * 6.28, 0.1 + 0.2 * hash(k, e + 20), 0.06 + 0.12 * hash(k, e + 30)];
        const [cx, cz] = [Math.cos(g), Math.sin(g)];
        const A: V3 = [x - cz * 0.022, y, z + cx * 0.022], B: V3 = [x + cz * 0.022, y, z - cx * 0.022], T: V3 = [x + cx * r, y + h, z + cz * r];
        p.tri(m, A, B, T, 1.25); p.tri(m, B, A, T, 1.25);
      }
    }
  });
  const leaf = ['#4a5f2c', '#5c7236', '#3f5427', '#6b7f40'];
  // shrubs where the laser scan has them
  for (const [x, z, r, h, n] of [[-608.4, -899.6, 2.6, 3.4, 2600], [-605.2, -897.2, 1.7, 2.3, 1100], [-619.7, -870.4, 2.3, 2.7, 2000], [-611.2, -885.3, 1.05, 1.3, 480], [-631.5, -866.5, 0.6, 0.7, 200], [-619.8, -878.6, 0.5, 0.5, 160], [-634.3, -897.2, 0.7, 0.8, 220]]) mound(p, x, meadow(x, z) - 0.1, z, r, h, n, leaf, 0.075);
}

/** tapered frame: column at the edge of the pit and the beam it carries, cut from one piece of concrete */
function frame(m: Mat, reach: number, foot: number): Part {
  const q = new Part();
  const w = 0.21;
  // [away from the pit, height]; the inner face leans back from the rails
  const o: Pt2[] = [[0.06, foot], [0.6, foot], [1.12, BEAM - 0.1], [1.6, BEAM + 0.04], [reach, BEAM + 0.1], [reach, DECK], [0.02, DECK], [0.02, -1.1]];
  const v = (s: number, [z, y]: Pt2): V3 => [s * w, y, z];
  o.forEach((a, i) => { const b = o[(i + 1) % o.length]; if (i !== 5) q.quad(m, v(-1, a), v(1, a), v(1, b), v(-1, b)); });
  for (const s of [1, -1]) for (const [i, j, k] of [[0, 1, 2], [0, 2, 7], [7, 2, 3], [7, 3, 6], [6, 3, 4], [6, 4, 5]]) { const [a, b, c] = [v(s, o[i]), v(s, o[j]), v(s, o[k])]; if (s > 0) q.tri(m, a, c, b, 0.95); else q.tri(m, a, b, c, 0.95); }
  // marks of the boards it was cast in
  q.detail(0.012, () => { for (const s of [1, -1]) for (let k = 1; k < 4; k++) { const z = 0.06 + k * 0.13; const [a, b] = [[s * (w + 0.004), foot, z], [s * (w + 0.004), -1.4, z + 0.05 * k]] as V3[]; const [c, d] = [[a[0], a[1], z + 0.012], [b[0], b[1], z + 0.05 * k + 0.012]] as V3[]; if (s > 0) q.quad('#857f74', c, a, b, d); else q.quad('#857f74', a, c, d, b); } });
  return q;
}

export function pit(p: Part) {
  grass(p);
  // rim: coping, overhanging face, lower band set back, underside of the deck
  const tone = (i: number) => CONCRETE[Math.floor(hash(Math.floor(i / 2.5), 7) * 4)];
  sweep(p, [[0.1, 0.28], [0.1, 0.46], [-0.24, 0.47], [-0.32, 0.42], [-0.32, -0.6], [-0.22, -0.64], [-0.22, -1.1], [0.14, -1.1], [0.14, DECK], [8.4, DECK]], (i, j) => (j < 3 ? '#b3ada1' : j > 7 ? ['#857f75', '#8b857a', '#807a70'][i % 3] : j > 4 ? '#938d82' : tone(i)));
  p.detail(0.02, () => { for (let i = 0; i < N; i += 2.5) { const q = new Part(); q.quad('#6f6a61', [0.012, -0.6, -0.004], [-0.012, -0.6, -0.004], [-0.012, 0.42, -0.004], [0.012, 0.42, -0.004]); place(p, i, -0.32, q); } });
  // rust and lime run down below the coping
  p.detail(0.15, () => { for (let k = 0; k < 150; k++) { const q = new Part(); const [w, h] = [0.04 + 0.14 * hash(k, 3), 0.25 + 0.7 * hash(k, 4)]; q.tri(hash(k, 5) < 0.5 ? '#8a8276' : '#beb8ab', [-w, 0.41, 0], [w, 0.41, 0], [w * (hash(k, 6) - 0.5), 0.41 - h, 0]); place(p, hash(k, 2) * N, -0.324, q); } });
  // box rail on short posts
  sweep(p, [[-0.04, 0.9], [-0.04, 1.18], [-0.16, 1.18], [-0.16, 0.9], [-0.04, 0.9]], '#9fb7bd');
  p.detail(0.06, () => { for (let i = 0; i < N; i += 2.4) { const q = new Part(); q.box('#8ba3a9', -0.035, 0.035, 0.46, 0.92, -0.05, 0.05, true); q.box('#8ba3a9', -0.09, 0.09, 0.46, 0.485, -0.09, 0.09, true); place(p, i, -0.1, q); } });
  // parapet between hall and meadow, never lower than the grass behind it
  const top = (i: number) => Math.max(-4.35, grassTop(i) + 0.14);
  sweep(p, (i) => [[0.44, TRACK], [0.44, top(i)], [0.08, top(i)], [0.08, grassTop(i) - 0.4]], (i, j) => (j === 1 ? '#a09a8e' : ['#6c655b', '#736b60', '#675f56'][i % 3]), (i) => !shut(i));
  const step = N / 31;
  for (let k = 0; k < 31; k++) {
    const i = k * step;
    if (shut(Math.round(i))) continue;
    place(p, i, 0, frame(CONCRETE[k % 4], 8.4, TRACK));
  }
  // ribbed panels where hall and pit are divided
  sweep(p, (i) => [[0.3, -1.1], [0.3, grassTop(i) - 0.4]], '#6f7672', shut);
  p.detail(0.1, () => { for (let i = 0; i < N; i += 0.24) { if (!shut(Math.floor(i))) continue; const q = new Part(); q.box('#8a918c', -0.07, 0.07, grassTop(Math.floor(i)) - 0.2, -1.1, 0, 0.09, true); place(p, i, 0.2, q); } });
  // bed beyond the rim, level with the street
  const c: Pt2 = [NOTCH.reduce((s, q) => s + q[0], 0) / NOTCH.length, NOTCH.reduce((s, q) => s + q[1], 0) / NOTCH.length];
  const inner = RIM.filter(([x, z]) => x > -602.6 && x < -597.3 && z < -898.6).sort((a, b) => a[0] - b[0]);
  const bed = [...inner, ...NOTCH.slice(1, -1)];
  bed.forEach((a, i) => { const b = bed[(i + 1) % bed.length]; p.up('#5b5040', [a[0], 0.3, a[1]], [b[0], 0.3, b[1]], [c[0], 0.36, c[1]]); });
  const leaf = ['#50652f', '#61763a', '#465a2a', '#728447'];
  for (let k = 0; k < 7; k++) mound(p, c[0] + (hash(k, 1) - 0.5) * 3.4, 0.3, c[1] + (hash(k, 2) - 0.5) * 3.4, 0.55 + 0.4 * hash(k, 3), 0.8 + 0.7 * hash(k, 4), 130, leaf);
  // creepers climb the rail and hang over the rim
  p.detail(0.12, () => {
    for (let s = 0; s < N; s += 0.21) {
      const i = Math.floor(s);
      const thick = green(i) ? 0.9 : 0.1;
      if (hash(s, 1) > thick) continue;
      const len = 0.35 + (green(i) ? 1.9 : 0.8) * hash(s, 2) ** 2;
      const q = new Part();
      const from = 0.55 + 0.6 * hash(s, 9);
      q.limb('#5a4a38', [0, from, -0.03], [(hash(s, 4) - 0.5) * 0.3, from - len, -0.05], 0.008, 0.004, 3);
      for (let k = 0; k < 7 + len * 8; k++) {
        const y = from - len * hash(k, s);
        const [x, z, w, t] = [(hash(k, s + 1) - 0.5) * 0.34, -0.03 - 0.12 * hash(k, s + 2), 0.045 + 0.05 * hash(k, s + 3), (hash(k, s + 4) - 0.5) * 1.6];
        const [cx, sx] = [Math.cos(t) * w, Math.sin(t) * w];
        q.quad(['#4c6430', '#5d7a39', '#3f5629', '#74873f', '#7d6b38'][Math.floor(hash(k, s + 5) * 4.4)], [x + cx, y + sx, z], [x + sx, y - cx * 1.2, z - 0.03], [x - cx, y - sx, z], [x - sx, y + cx, z + 0.02], 0.8 + 0.35 * hash(k, s + 6));
      }
      place(p, s, -0.32, q);
    }
  });
}
