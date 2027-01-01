import type { Pt2 } from '../../types';

/**
 * Ways through the Hofburg that are open day and night: Michaelerplatz – In der Burg – Heldenplatz, and Schweizertor – Schweizerhof –
 * Josefsplatz. World x, z. The houses open their walls here (openings.ts), hofburgPassages.ts builds what is inside, build_walks.mjs
 * takes the floors for the map.
 */
export interface Passage {
  /** middle of the arch at either end; `a` is where the model's frame stands, +z out of the passage */
  a: Pt2;
  b: Pt2;
  /** half width, height where the vault begins */
  hw: number;
  spring: number;
}

/** from the frame of the Neue Burg, in which the wings round In der Burg are built */
const wing = (x: number, z: number): Pt2 => [-379.86 + x * 0.74571 + z * 0.66628, 72.92 - x * 0.66628 + z * 0.74571];

export const MICHAELERTOR: Passage = { a: [-281.19, -183.54], b: [-289.57, -175.31], hw: 3.35, spring: 9.45 };
export const REICHSKANZLEI: Passage = { a: wing(197.4, -124.2), b: wing(215.25, -124.2), hw: 2.8, spring: 6.9 };
/** gate between the two northern groups of Hercules: a vaulted hall, behind it a low room whose way out to the Schauflergasse lies to the left */
export const SCHAUFLERTOR: Passage = { a: wing(198.4, -207.9), b: wing(215.85, -207.9), hw: 2.8, spring: 6.9 };
/** in metres from its axis (+ to the right on the way in) and from the front: the low room and the way out of it */
export const SCHAUFLER = { room: { x0: -4.5, x1: 2.7, from: 7.9, to: 17.0, top: 5.3 }, exit: { x0: -4.35, x1: -1.75, top: 4.6 } } as const;
export const LEOPOLD: Passage[] = [
  { a: wing(134, -123), b: wing(112.4, -123), hw: 1.9, spring: 2.4 },
  { a: wing(134, -130.4), b: wing(112.4, -130.4), hw: 1.3, spring: 2.3 },
];
export const SCHWEIZERTOR: Passage = { a: [-334.3, -105.1], b: [-324.64, -95.25], hw: 1.75, spring: 2.84 };
export const SWISS_HALL = { left: -4.12, right: 2.08, top: 4.98, front: 0.72, rear: 12.94, wicket: -3.37 };
export const SCHWEIZERHOF: Pt2[] = [[-329.6, -90.2], [-313, -107], [-289, -82.7], [-302.9, -69.3], [-308.7, -75.1], [-311.6, -72.3]];
export const HOFDURCHGANG: Passage = { a: [-290.9, -80.9], b: [-276.67, -66.14], hw: 1.5, spring: 2.5 };
export const BIBLIOTHEK: Passage = { a: [-270.9, -59.2], b: [-261.98, -47.44], hw: 1.4, spring: 2.6 };

/** round hall under the main dome */
export const ROTUNDA = { c: wing(224, -124.2), r: 8.4, arch: { hw: 3.2, spring: 8.6 }, niche: { hw: 2.06, spring: 8.6 } };

const along = ({ a, b }: Passage) => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return { l, d: [(b[0] - a[0]) / l, (b[1] - a[1]) / l] as Pt2 };
};
export const lengthOf = (p: Passage): number => along(p).l;

/** What the walls of a building leave open: along a → b, `hw` to both sides, up to `top`. */
export interface Hole { a: Pt2; b: Pt2; hw: number; top: number; arch?: Pt2[] }
const hole = (p: Passage, top = p.spring + p.hw, before = 1.5, after = 1.5): Hole => {
  const { d } = along(p);
  return { a: [p.a[0] - d[0] * before, p.a[1] - d[1] * before], b: [p.b[0] + d[0] * after, p.b[1] + d[1] * after], hw: p.hw + 0.04, top };
};
export const swissPoint = (d: number, x: number): Pt2 => {
  const { a } = SCHWEIZERTOR, { d: [dx, dz] } = along(SCHWEIZERTOR);
  return [a[0] + dx * d - dz * x, a[1] + dz * d + dx * x];
};
export const HOFBURG_HOLES: Record<string, Hole[]> = {
  w1108356918: [hole(MICHAELERTOR, 13), hole(REICHSKANZLEI, 11.6)],
  w1108356919: [hole(REICHSKANZLEI, 10), { a: wing(195.9, -207.9), b: wing(200.5, -207.9), hw: 2.84, top: 9.7 }, { a: wing(214.4, -210.95), b: wing(217.4, -210.95), hw: 1.3, top: 4.6 }],
  w293340853: [hole(LEOPOLD[0], 5.4)],
  w1105055550: LEOPOLD.map((p) => hole(p)),
  w293340846: [hole(SCHWEIZERTOR), hole(HOFDURCHGANG),
    { a: swissPoint(-1.5, SWISS_HALL.wicket), b: swissPoint(1, SWISS_HALL.wicket), hw: 0.51, top: 2.43 }],
  w293340845: [hole(BIBLIOTHEK)],
};

/** height of the paving, as the arches of the city's squares have it */
export const FLOOR = 0.3;
/** metres that a middle keeps from the walls, and how far the floor reaches out over the kerb of a building */
const OFF = 0.35, OUT = 1.2;

/** Floors for life/walkmap.ts. */
export function hofburgWalks(): Record<string, { y: number; open: Pt2[][]; piers: Pt2[][] }> {
  /** corners left and right of the way at `t` metres from a */
  const side = (p: Passage, t: number, s: number): Pt2 => {
    const { d } = along(p), w = s * (p.hw - OFF);
    return [p.a[0] + d[0] * t - d[1] * w, p.a[1] + d[1] * t + d[0] * w];
  };
  const strip = (p: Passage): Pt2[] => [side(p, -OUT, -1), side(p, -OUT, 1), side(p, lengthOf(p) + OUT, 1), side(p, lengthOf(p) + OUT, -1)];
  const { c, r } = ROTUNDA, R = r - 0.85;
  const turn = (p: Pt2) => Math.atan2(p[1] - c[1], p[0] - c[0]);
  /** along the circle, the shorter way round, without its ends */
  const arc = (from: Pt2, to: Pt2): Pt2[] => {
    const a = turn(from);
    let w = turn(to) - a;
    w -= Math.round(w / (2 * Math.PI)) * 2 * Math.PI;
    return Array.from({ length: 13 }, (_, i) => a + (w * (i + 1)) / 14).map((t) => [c[0] + Math.cos(t) * R, c[1] + Math.sin(t) * R]);
  };
  const [m, k] = [MICHAELERTOR, REICHSKANZLEI], GATE = 0.8; // the gate is narrower than the hall behind it
  // to where the circle is as wide as the way
  const end = (p: Passage) => Math.hypot(c[0] - p.a[0], c[1] - p.a[1]) - Math.sqrt(R * R - (p.hw - OFF) ** 2);
  const [m0, m1, k0, k1] = [side(m, end(m), -1), side(m, end(m), 1), side(k, end(k), -1), side(k, end(k), 1)];
  const yard = SCHWEIZERHOF.map(([x, z], i, o): Pt2 => {
    // clockwise or not, corners move in by 0.45 m from both walls
    const inward = (p: Pt2, q: Pt2): Pt2 => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; };
    const [n, e] = [inward(o[(i + o.length - 1) % o.length], [x, z]), inward([x, z], o[(i + 1) % o.length])], t = 0.45 / (1 + n[0] * e[0] + n[1] * e[1]);
    return [x + (n[0] + e[0]) * t, z + (n[1] + e[1]) * t];
  });
  const [s, h] = [SCHWEIZERTOR, HOFDURCHGANG], sl = lengthOf(s) + 0.5, hl = lengthOf(h) + OUT;
  const rings: Record<string, Pt2[]> = {
    michaelertor: [side(m, -OUT, -GATE), side(m, -OUT, GATE), side(m, 2.4, GATE), side(m, 2.4, 1), m1, ...arc(m1, k0), k0, side(k, -OUT, -1), side(k, -OUT, 1), k1, ...arc(k1, m0), m0, side(m, 2.4, -1), side(m, 2.4, -GATE)],
    'leopold-1': strip(LEOPOLD[0]),
    'leopold-2': strip(LEOPOLD[1]),
    schweizerhof: [yard[0], side(s, sl, 1), side(s, -OUT, 1), side(s, -OUT, -1), side(s, sl, -1), yard[1], yard[2], side(h, -0.5, -1), side(h, hl, -1), side(h, hl, 1), side(h, -0.5, 1), ...yard.slice(3)],
    schauflertor: ([[196.2, -209.3], [196.2, -206.5], [199.6, -206.5], [199.6, -205.45], [214.95, -205.6], [214.95, -210], [217, -210], [217, -211.9], [206.2, -212], [206.2, -210.35], [199.6, -210.35], [199.6, -209.3]] as Pt2[]).map(([x, z]) => wing(x, z)),
    bibliothek: strip(BIBLIOTHEK),
  };
  // Step into the wider painted hall, leaving room for the woodwork
  // and the two wall brackets. The small postern has its own opening.
  const { left, right, front, rear, wicket } = SWISS_HALL;
  const lane = s.hw - OFF, far = rear - OFF, near = front + OFF;
  rings.schweizerhof.splice(2, 2,
    swissPoint(far, lane), swissPoint(far, right - 0.54), swissPoint(near, right - 0.54), swissPoint(near, lane),
    side(s, -OUT, 1), side(s, -OUT, -1), swissPoint(near, -lane),
    swissPoint(near, wicket + 0.16), swissPoint(-OUT, wicket + 0.16), swissPoint(-OUT, wicket - 0.16),
    swissPoint(near, wicket - 0.16), swissPoint(near, left + OFF), swissPoint(far, left + OFF), swissPoint(far, -lane));
  const cm = ([x, z]: Pt2): Pt2 => [+x.toFixed(2), +z.toFixed(2)];
  return Object.fromEntries(Object.entries(rings).map(([key, ring]) => [`hofburg/${key}`, { y: FLOOR, open: [ring.map(cm)], piers: [] }]));
}
