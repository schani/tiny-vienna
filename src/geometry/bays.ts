import type { Pt2 } from '../types';

/** Window axes along the walls of a house. */

/** places for a bend in a bay */
const STEPS = 25;
/** half the width of a pier, in bays */
const PIER = 0.24;

/** edges of a ring grouped by the corners between them */
export function straightRuns(ring: Pt2[]): number[][] {
  const n = ring.length;
  const dir = ring.map((p, i) => Math.atan2(ring[(i + 1) % n][1] - p[1], ring[(i + 1) % n][0] - p[0]));
  const corner = (i: number) => Math.cos(dir[i] - dir[(i - 1 + n) % n]) < 0.88;
  const first = Math.max(0, ring.findIndex((_, i) => corner(i)));
  const runs: number[][] = [];
  for (let k = 0; k < n; k++) {
    const i = (first + k) % n;
    if (k && !corner(i)) runs.at(-1)!.push(i);
    else runs.push([i]);
  }
  return runs;
}

/** what it costs to put the bays `from`..`to` on a flat stretch as long as `n` usual ones */
function strain(from: number, to: number, n: number): number {
  const cells = to - from;
  // no window on it: a blank strip, the odder the wider
  if (Math.floor(to - 0.5) < Math.ceil(from - 0.5)) return 2 * Math.max(0, n - 2 * PIER) ** 2 + 0.01 * Math.abs(cells - n);
  const r = cells / n;
  return r < 0.6 || r > 2.1 ? Infinity : 5 * n * Math.log(r) ** 2;
}

const inPier = (u: number) => Math.abs(u - Math.round(u)) <= PIER + 1e-6;
/** what it costs to bend the wall by `turn` radians at `u` bays */
const fold = (u: number, turn: number) => (inPier(u) ? 0 : turn < 0.055 ? 0.1 : 3 + 0.2 * (turn / 0.087) ** 3);

/** Bays at the start and end of every stretch of a run, the bends between windows. */
function spread(lengths: number[], turns: number[], bay: number): number[] {
  const sizes = lengths.map((l) => l / bay);
  const total = sizes.reduce((a, b) => a + b, 0);
  if (sizes.length < 2) return [0, Math.round(total)];
  type State = { u: number; cost: number; back: State | null };
  // a front best starts and ends in the middle of a pier
  const off = (s: number) => (s % STEPS ? 0.8 : 0);
  let states: State[] = [-4, -3, -2, -1, 0].map((s) => ({ u: s / STEPS, cost: off(s), back: null }));
  let sum = 0;
  sizes.forEach((n, k) => {
    sum += n;
    const last = k === sizes.length - 1;
    const next: State[] = [];
    const [lo, hi] = [Math.max(-PIER, sum - 1.5), sum + 1.5];
    for (let s = Math.ceil(lo * STEPS); s <= hi * STEPS; s++) {
      const u = s / STEPS;
      if (last && !inPier(u)) continue;
      let best: State | null = null;
      let least = Infinity;
      for (const p of states) {
        if (u - p.u < 0.04) continue;
        const cost = p.cost + strain(p.u, u, n);
        if (cost < least) [best, least] = [p, cost];
      }
      if (best) next.push({ u, cost: least + (last ? off(s) : fold(u, turns[k])), back: best });
    }
    states = next;
  });
  if (!states.length) return sizes.reduce<number[]>((at, n) => [...at, at.at(-1)! + (n * Math.round(total)) / total], [0]);
  const at: number[] = [];
  for (let s: State | null = states.reduce((a, b) => (b.cost < a.cost ? b : a)); s; s = s.back) at.unshift(s.u);
  return at;
}

/** Texture offset at the start of each edge and texture units per metre: whole window bays along every straight run of a ring, none folded around a bend. */
export function fitBays(ring: Pt2[], bay: number, cols: number, shift: number): Array<[number, number]> {
  const n = ring.length;
  const vec = ring.map((p, i): Pt2 => [ring[(i + 1) % n][0] - p[0], ring[(i + 1) % n][1] - p[1]]);
  const len = vec.map((v) => Math.hypot(...v));
  const turn = (i: number, j: number) => Math.acos(Math.min(1, (vec[i][0] * vec[j][0] + vec[i][1] * vec[j][1]) / (len[i] * len[j] || 1)));
  const out: Array<[number, number]> = new Array(n);
  let k = 0;
  for (const run of straightRuns(ring)) {
    const long = (edges: number[]) => edges.reduce((sum, i) => sum + len[i], 0);
    const L = long(run);
    if (!Math.round(L / bay)) {
      // a run too short for a window shows the pier between two of them
      let u = (shift + k * 7) / cols - L / 2 / (bay * cols);
      for (const i of run) {
        out[i] = [u, 1 / (bay * cols)];
        u += len[i] / (bay * cols);
      }
    } else {
      const flats: number[][] = [];
      const turns: number[] = [];
      run.forEach((i, m) => {
        const t = m && len[i] > 0.05 ? turn(flats.at(-1)!.at(-1)!, i) : 0;
        if (m && t < 0.03) flats.at(-1)!.push(i);
        else {
          if (m) turns.push(t);
          flats.push([i]);
        }
      });
      const at = spread(flats.map(long), turns, bay);
      flats.forEach((flat, f) => {
        const perMetre = (at[f + 1] - at[f]) / (long(flat) || 1) / cols;
        let u = (shift + k * 7 + at[f]) / cols;
        for (const i of flat) {
          out[i] = [u, perMetre];
          u += len[i] * perMetre;
        }
      });
    }
    k += run.length;
  }
  return out;
}
