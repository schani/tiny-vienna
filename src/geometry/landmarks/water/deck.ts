import { Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { skirt, sloped } from './banks';
import { deckAt, flat2, type Deck } from './plan';

/** colours of a bridge's lanes by the layers of the map */
const LANES: Record<string, [Mat, number]> = {
  Fahrbahn: ['#77746f', 0], Schienenbereich: ['#77746f', 0], Zebrastreifen: ['#dedbd2', 0.012], 'Gleiskörper Wiener Linien': ['#8a867e', 0.02],
  Gehsteig: ['#a9a49a', 0.13], Verkehrsinsel: ['#a9a49a', 0.13], 'Gehweg, Radweg': ['#a9a49a', 0], 'Befestigte Fläche': ['#a9a49a', 0], 'Ruhender Verkehr': ['#77746f', 0],
};
/** carriageways and pavements in the shapes of the map, at the height of the laser scan */
export function lanes(p: Part, d: Deck, keep: (x: number, z: number) => boolean = () => true, tone: Partial<Record<string, Mat>> = {}, sink = 0) {
  const y = deckAt(d);
  for (const [layer, , ring] of d.parts) {
    const at = LANES[layer];
    if (!at) continue;
    const o = flat2(ring);
    const m = o.reduce((s, q) => [s[0] + q[0] / o.length, s[1] + q[1] / o.length], [0, 0]);
    if (!keep(m[0], m[1])) continue;
    // cut along the crossing, so that the camber shows
    for (const piece of slices(o, d, 5)) {
      const r = piece.map(([x, z]): V3 => [x, y(x, z) + at[1] - sink, z]);
      sloped(p, [r], tone[layer] ?? at[0]);
      if (at[1] > 0.05) skirt(p, r, y(...piece[0]) - 0.25, tone[layer] ?? at[0]);
    }
  }
}
type P2 = [number, number];
/** a ring cut into strips `w` wide across the crossing */
function slices(o: P2[], d: Deck, w: number): P2[][] {
  const t = ([x, z]: P2) => (x - d.o[0]) * d.u[0] + (z - d.o[1]) * d.u[1];
  const [a, b] = [Math.min(...o.map(t)), Math.max(...o.map(t))];
  const half = (r: P2[], at: number, s: number): P2[] => r.flatMap((p, i) => {
    const q = r[(i + 1) % r.length];
    const [u, v] = [(t(p) - at) * s, (t(q) - at) * s];
    const cut: P2[] = u > 0 !== v > 0 && Math.abs(u - v) > 1e-9 ? [[p[0] + ((q[0] - p[0]) * u) / (u - v), p[1] + ((q[1] - p[1]) * u) / (u - v)]] : [];
    return u >= 0 ? [p, ...cut] : cut;
  });
  const out: P2[][] = [];
  for (let at = Math.floor(a / w) * w; at < b; at += w) {
    const r = half(half(o, at, 1), at + w, -1);
    if (r.length > 2) out.push(r);
  }
  return out;
}

/** the bridge's own frame: x along the crossing away from the city, z to its right-hand side, y 0 the model's */
export interface Frame {
  put: (q: Part, into?: Part) => void;
  /** height of the deck at x, z of the frame */
  y: (x: number, z: number) => number;
  /** outline of the deck in the frame */
  ring: P2[];
}
export function frame(p: Part, d: Deck): Frame {
  const at = deckAt(d);
  const [c, s] = d.u;
  return {
    put: (q, into = p) => into.add(q, d.o[0], 0, d.o[1], Math.atan2(-s, c)),
    y: (x, z) => at(d.o[0] + x * c - z * s, d.o[1] + x * s + z * c),
    ring: flat2(d.ring).map(([x, z]) => [(x - d.o[0]) * c + (z - d.o[1]) * s, -(x - d.o[0]) * s + (z - d.o[1]) * c]),
  };
}
/** beam along the crossing: at each station its lower edge below the deck; between z0 and z1 */
export function beam(q: Part, f: Frame, m: Mat, stations: Array<[number, number]>, z0: number, z1: number, top = 0.1) {
  const zm = (z0 + z1) / 2;
  for (let i = 0; i + 1 < stations.length; i++) {
    const [[a, da], [b, db]] = [stations[i], stations[i + 1]];
    const [ya, yb] = [f.y(a, zm), f.y(b, zm)];
    const [ta, tb, la, lb] = [ya - top, yb - top, ya - da, yb - db];
    q.quad(m, [a, la, z1], [b, lb, z1], [b, tb, z1], [a, ta, z1]);
    q.quad(m, [b, lb, z0], [a, la, z0], [a, ta, z0], [b, tb, z0]);
    q.quad(m, [a, la, z0], [b, lb, z0], [b, lb, z1], [a, la, z1], 0.8);
  }
}
