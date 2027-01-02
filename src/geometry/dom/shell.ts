import { AXIS, GABLES } from '../heroes/domRoof';
import type { Glazed } from '../heroes/domKit';
import { band, outline as opening, type Tint, type V2, type V3 } from '../heroes/churchKit';
import { type Head, Tracery } from '../heroes/domTracery';
import { ASHLAR, DEEPER, FLOOR, type InKit, PALE, pointed, STONE } from './insideKit';
import { bundle, doors, jambs } from './ornament';
import { consoleStone } from './consoles';
import { Ceiling, rib, vault, type Vault } from './vaults';

/**
 * Piers, arcades, walls, windows and vaults of the cathedral from within. The windows are those of the outside, geometry/heroes/domBody.ts;
 * the heights are the ones given for the building: nave about 28 m, aisles and choir 22.4 m, 91.8 m long.
 * After "Vienna - Stephansdom", "Stephansdom innen", "Decke des Stephansdoms" and others in "Interior of St. Stephen's Cathedral, Vienna", Commons.
 */

/** distance of the piers from the middle, half the width of the nave, inner faces of the arcade toward the aisles, and of the outer walls */
export const PIER = 6, NAVE = 5.25, AISLE = 6.75, WALL = 16.7;
/** places of the piers along the church */
export const PIERS = [-9.25, 0.65, 10.6];
export const GATE = 20.5, CROSSING = 32.3;
export const CHOIR_PIERS = [40.25, 47.9, 55.5];
export const EAST = 63.4;
/** inside of the door leaves of the Riesentor */
export const DOOR = -30.3;
/** top of its opening. The paving of the church is level with the square, which lies 1.15 m lower here than where the outside of the building stands. */
export const DOOR_TOP = 5.25;
/** west end of the aisles, before the chapels beside the towers */
export const WEST_END = -18.6;
// Both reveals meet at the same opening 70 cm behind the aisle wall.
const CHAPEL_GATE = (AISLE + WALL) / 2 + 3.2;
const TOWER_HALL = { x: [21.4, 29.6] as V2, d: 31 };
/** polygon of the high choir */
export const APSE: V2[] = [[64.1, 5.75], [69.2, 5.75], [72.1, 2.5], [72.1, -2.5], [69.2, -5.75], [64.1, -5.75]];

export function ceiling(): Ceiling {
  const c = new Ceiling();
  // The bay to the west owns each shared transverse rib. Drawing it
  // twice lets independently simplified copies cross one another.
  const nave = [-30.2, WEST_END, ...PIERS, GATE];
  for (let i = 0; i + 1 < nave.length; i++) c.add({ x: [nave[i], nave[i + 1]], d: [-NAVE, NAVE], foot: 18.4, top: 27.8, side: 26, net: 'star', arches: [false, i + 2 < nave.length] });
  const aisle = [WEST_END, ...PIERS, GATE, CROSSING];
  for (const s of [-1, 1]) {
    const d: V2 = s > 0 ? [AISLE, WALL] : [-WALL, -AISLE];
    for (let i = 0; i + 1 < aisle.length; i++) c.add({ x: [aisle[i], aisle[i + 1]], d, foot: 14.8, top: 22.3, side: 22, net: i === aisle.length - 2 ? 'star' : 'rhombs', arches: [false, true] });
    c.add({ x: TOWER_HALL.x, d: s > 0 ? [WALL, TOWER_HALL.d] : [-TOWER_HALL.d, -WALL], foot: 14.2, top: 21.4, side: 20.6, net: 'star', arches: [false, false] });
  }
  const choir = [CROSSING, ...CHOIR_PIERS, 64.1];
  for (let i = 0; i + 1 < choir.length; i++) {
    c.add({ x: [choir[i], choir[i + 1]], d: [-NAVE, NAVE], foot: 14.8, top: 22.4, side: 22, net: 'cross', arches: [false, true] });
    for (const s of [-1, 1]) c.add({ x: [choir[i], Math.min(EAST, choir[i + 1])], d: s > 0 ? [AISLE, WALL] : [-WALL, -AISLE], foot: 14.8, top: 22.4, side: 22, net: 'cross', arches: [false, i + 2 < choir.length] });
  }
  c.add({ x: [GATE, CROSSING], d: [-NAVE, NAVE], foot: 14.8, top: 22.4, side: 21.8, net: 'star', arches: [false, true] });
  return c;
}

// ---------------------------------------------------------------- piers

/** shafts on a quarter of a pier: how far round its edge, and radius */
const SHAFTS: V2[] = [[0, 0.25], [0.17, 0.1], [0.31, 0.14], [0.5, 0.21], [0.69, 0.14], [0.83, 0.1], [1, 0.25]];
/** distance of the outline from the middle for n directions; a lozenge with shafts and hollows */
function outline(a: number, b: number, n: number, bare = 0): V2[] {
  const shafts = [0, 1, 2, 3].flatMap((q) => SHAFTS.filter(([t]) => t < 1).map(([t, r]) => {
    const [sx, sz] = [[1, 1], [-1, 1], [-1, -1], [1, -1]][q];
    const u = q % 2 ? 1 - t : t;
    // the lozenge bulges a little
    const k = 1 + 0.16 * Math.sin(Math.PI * u);
    return { x: sx * (a - 0.2) * (1 - u) * k, z: sz * (b - 0.2) * u * k, r };
  }));
  return Array.from({ length: n }, (_, i): V2 => {
    const th = (i / n) * Math.PI * 2, [c, s] = [Math.cos(th), Math.sin(th)];
    const u = Math.abs(s) / b / (Math.abs(c) / a + Math.abs(s) / b);
    let d = ((1 + 0.14 * Math.sin(Math.PI * u)) / (Math.abs(c) / a + Math.abs(s) / b)) * (bare ? bare : 0.86);
    if (!bare)
      for (const q of shafts) {
        const along = q.x * c + q.z * s, off = q.x * s - q.z * c;
        if (along > 0 && Math.abs(off) < q.r) d = Math.max(d, along + Math.sqrt(q.r * q.r - off * off));
      }
    return [c * d, s * d];
  });
}
/** upright skin over an outline, scaled by the first number at each height */
function skin(k: InKit, t: Tint, p: V2[], rows: V2[], soft = 48) {
  k.smooth(() => {
    for (let j = 0; j + 1 < rows.length; j++)
      for (let i = 0; i < p.length; i++) {
        const [a, b] = [p[i], p[(i + 1) % p.length]];
        const at = (q: V2, [m, y]: V2): V3 => [q[0] * m, y, q[1] * m];
        k.quad(t, at(b, rows[j]), at(a, rows[j]), at(a, rows[j + 1]), at(b, rows[j + 1]));
      }
  }, soft);
}

/** bundle pier with its plinth; the saints on it stand under canopies */
export function pier(k: InKit, x: number, d: number, top: number, o: { a?: number; b?: number; saints?: number[]; /** height of their feet, about */ up?: number } = {}) {
  k.one('pier', () => {
    const [a, b] = [o.a ?? 1.14, o.b ?? 1.1];
    k.at(x, 0, AXIS + d, 0, () => {
      const base = outline(a, b, 48, 1.12);
      k.again(`pier ${a} ${b} ${top}`, () => {
        k.either(
          () => skin(k, STONE, outline(a, b, 240), [[1, 1.24], [1, top]]),
          () => skin(k, STONE, outline(a, b, k.which === 'mid' ? 96 : 36), [[1, 1.24], [1, top]], 70),
        );
        skin(k, STONE, base, [[1.14, FLOOR - 0.05], [1.14, 0.62], [1.1, 0.68], [1.08, 0.7], [1.08, 1.08], [1.02, 1.14], [1.04, 1.18], [1, 1.24], [0.86, 1.3]], 35);
      });
      k.solid(base.filter((_, i) => i % 4 === 0).map(([p, q]): V2 => [p * 1.14, q * 1.14]));
      const faces = o.saints ?? [];
      const row = [WEST_END, ...PIERS, GATE, CROSSING, ...CHOIR_PIERS].indexOf(x);
      // Number the occupied facets around the pier without changing the order
      // of the scans. The last face meets the first around the back.
      const around = [...faces].sort((u, v) => u - v);
      for (const th of faces) {
        const i = around.indexOf(th);
        const slot = i === faces.length - 1 && i % 3 === 0 ? 1 : i;
        const kind = (slot + row + (d < 0 ? 2 : 0) + 3) % 3;
        const r = (a * b) / Math.hypot(b * Math.cos(th), a * Math.sin(th)) * (Math.abs(Math.sin(2 * th)) > 0.5 ? 0.86 : 1);
        saintOn(k, th, r, Math.round(x * 7 + d * 3 + th * 5), o.up ?? 5.6, faces.length > 2 ? 0.3 : 0.4, kind);
      }
    });
  });
}

const SAINTS = ['dom-heilige-buch', 'dom-heilige-heilige', 'dom-heilige-bischof', 'dom-heilige-schwert', 'dom-heilige-koenig', 'dom-heilige-moench', 'dom-laurentius', 'dom-stephanus', 'dom-michael', 'dom-figur-spruchband'];
/** saint on a console at a pier, a tall openwork canopy hanging over it */
function saintOn(k: InKit, th: number, r: number, seed: number, up: number, wide: number, kind: number) {
  k.one('saint', () => {
    const y = up + (Math.abs(seed) % 3) * 0.28;
    k.at(Math.cos(th) * (r - 0.06), y, Math.sin(th) * (r - 0.06), Math.PI / 2 - th, () => {
      consoleStone(k, 0.005, 0.31, 0.45, kind);
      canopy(k, 2.22, wide, 3.9);
      k.stand(SAINTS[Math.abs(seed) % SAINTS.length], 0, 0.02, 0.33, 1.86, 0, 'plain:#b0a28e', 0, { back: 0.17, wide: 0.38 });
    });
  });
}
/** openwork spire on three sides of a hexagon against a wall, from y upward */
export function canopy(k: InKit, y: number, r: number, h: number, t: Tint = STONE) {
  const w = r * 0.62;
  k.at(0, y, 0, 0, () => k.again(`canopy ${r.toFixed(3)} ${h.toFixed(3)} ${t}`, () => {
    for (const [turn, x, z] of [[0, 0, r], [-1.05, -r * 0.87, r * 0.5], [1.05, r * 0.87, r * 0.5]]) {
      k.at(x, 0, z, turn, () => {
        k.gable(0, 0, 0, w * 0.86, h * 0.26, { fill: 'none', cope: 0.05, thick: 0.09, step: 0.14, finial: h * 0.09 });
        k.fine(() => k.bars(t, new Tracery(0.035).light(0, w * 0.74, -0.16, 1).foiled(0, h * 0.1, w * 0.3, 3, Math.PI / 2, 0.8).bars, 0, 0, -0.03, 1.4));
      });
      k.at(x * 0.82, h * 0.3, z * 0.82, turn, () => {
        k.fine(() => k.bars(t, new Tracery(0.03).light(0, w * 0.42, h * 0.05, 1).bars, 0, 0, -0.02, 1.3));
        k.gable(0, h * 0.13, 0, w * 0.5, h * 0.14, { fill: 'none', cope: 0.035, thick: 0.06, step: 0.12, finial: h * 0.06 });
      });
    }
    for (const a of r < 0.35 ? [-0.52, 0.52] : [-1.57, -0.52, 0.52, 1.57]) k.pinnacle(t, Math.sin(a) * r * 1.02, -0.22, Math.max(0.04, Math.cos(a) * r * 1.02), h * 0.46, 0.09, a, 4, 0.45);
    for (const a of [-1.05, 0, 1.05]) k.pinnacle(t, Math.sin(a) * r * 0.55, h * 0.24, 0.05 + Math.cos(a) * r * 0.5, h * 0.44, 0.075, a, 4, 0.45);
    k.pinnacle(t, 0, h * 0.18, r * 0.36, h * 0.82, r * 0.5, 0, 9, 0.38);
    // ribbed vault over the head
    k.lathe(DEEPER, [[r * 0.98, -0.02], [r * 0.7, 0.16], [r * 0.3, 0.24], [0.01, 0.26]], 0, 0.02, 12);
  }));
}

// ---------------------------------------------------------------- arcades

/** hollows and rolls of an arcade arch from one face to the other: how far out of the opening, share of the depth from the middle */
// The shallow fillet behind the outer roll must not double back as
// steeply as the lip. Otherwise the two arrises alias at aisle distance.
const SOFFIT: V2[] = [[0.72, -1], [0.62, -0.93], [0.595, -0.86], [0.607, -0.8], [0.576, -0.74], [0.42, -0.68], [0.34, -0.6], [0.4, -0.5], [0.3, -0.43], [0.18, -0.42], [0.1, -0.33], [0.13, -0.22], [0.02, -0.17], [0, -0.06]];
/** arch between two piers, the walls over it on both faces up to the vaults */
function arcade(k: InKit, c: Ceiling, x0: number, x1: number, s: number, foot = 14.4, apex = 20.2) {
  k.one('arcade', () => {
    const [hw, mid] = [(x1 - x0) / 2 - 1.18, (x0 + x1) / 2];
    const rise = apex - foot;
    const line = (b: number, n: number): V2[] => {
      const f = pointed(hw + b, rise + b * 1.05);
      return Array.from({ length: n + 1 }, (_, i): V2 => { const x = (hw + b) * Math.sin(((i / n) * 2 - 1) * (Math.PI / 2)); return [mid + x, foot + f(x)]; });
    };
    const half = (AISLE - NAVE) / 2;
    const prof = [...SOFFIT, ...[...SOFFIT].reverse().map(([a, b]): V2 => [a, -b])];
    const span = hw + 1.18;
    const arch = (n: number, list: V2[]) => {
      const localLine = (b: number): V2[] => {
        const f = pointed(hw + b, rise + b * 1.05);
        return Array.from({ length: n + 1 }, (_, i): V2 => { const x = (hw + b) * Math.sin(((i / n) * 2 - 1) * (Math.PI / 2)); return [x, foot + f(x)]; });
      };
      const rows = list.map(([b, z]) => localLine(b).map(([x, y]): V3 => [x, y, z * half]));
      k.smooth(() => {
        for (let j = 0; j + 1 < rows.length; j++) for (let i = 0; i < n; i++) k.quad(STONE, rows[j][i], rows[j][i + 1], rows[j + 1][i + 1], rows[j + 1][i]);
        // Run the actual moulding down into both piers. A rectangular
        // underside projects through its hollows and leaves the other
        // end open. Keep the first ring exactly on the arch profile.
        for (const end of [0, n]) {
          const x = end ? span : -span;
          const rim = rows.map(row => row[end]);
          const base = rim.map(([u, y, v]): V3 => [x + (u - x) * 0.42, y - 0.84, v * 0.32]);
          for (let j = 0; j + 1 < rows.length; j++) {
            if (end) k.quad(STONE, rim[j], base[j], base[j + 1], rim[j + 1]);
            else k.quad(STONE, base[j], rim[j], rim[j + 1], base[j + 1]);
          }
          for (const j of [0, rim.length - 1]) {
            const corner: V3 = [x, foot, rim[j][2]];
            if ((end === 0) === (j === 0)) k.tri(STONE, corner, rim[j], base[j]);
            else k.tri(STONE, corner, base[j], rim[j]);
          }
        }
      }, 55);
    };
    k.at(mid, 0, AXIS + s * PIER, 0, () => k.again(`arcade ${hw.toFixed(3)} ${foot} ${apex}`, () => {
      k.either(() => arch(36, prof), () => arch(36, prof.filter((_, i) => i % 3 === 0 || i === prof.length - 1)));
    }));
    // the walls above
    for (const e of [-1, 1]) {
      const inner = line(SOFFIT[0][0], 36).filter(([, y]) => y > foot - 0.01);
      const d = s * PIER + e * half;
      const tops = Array.from({ length: 41 }, (_, i): V2 => { const x = x1 + ((x0 - x1) * i) / 40; return [x, c.at(x, d + e * 0.02) + 0.12]; });
      k.at(0, 0, AXIS + d, e > 0 ? 0 : Math.PI, () => k.sheet(ASHLAR, [[x0, foot], ...inner, [x1, foot], ...tops].map(([x, y]): V2 => [e > 0 ? x : -x, y]), [], 0));
    }
  });
}

// ---------------------------------------------------------------- walls

/** what fills the windows: clear panes with single coloured ones between them, or figures in deep colours */
const CLEAR: Tint = 'glass:#ffffff', FIGURES: Tint = 'stained:#ffffff';
export const gothic = (x: number, w: number, lights: number, head: Head, more: Partial<Glazed> = {}): Glazed => ({ x, y: 6, w, h: 13, top: 'gothic', lights, head, splay: 0.42, deep: 0.62, tint: CLEAR, jamb: PALE, hood: true, ...more });

/** profile along a wall l long that steps forward round the bundles of shafts at xs, `out` by how much and how far to each side */
function round(l: V2, xs: number[], out: V2[]): V2[] {
  const p: V2[] = [];
  const add = (q: V2) => { const z = p[p.length - 1]; if (q[0] >= l[0] - 1e-6 && q[0] <= l[1] + 1e-6 && !(z && Math.hypot(z[0] - q[0], z[1] - q[1]) < 0.01)) p.push(q); };
  const near = (x: number) => xs.find((v) => Math.abs(v - x) < 0.01);
  if (near(l[0]) === undefined) add([l[0], 0]);
  for (const x of [...xs].sort((a, b) => a - b)) {
    for (const [o, z] of [...out].reverse()) add([x - o, z]);
    if (near(l[0]) === x || near(l[1]) === x) add([x, out[0][1]]);
    for (const [o, z] of out) add([x + o, z]);
  }
  if (near(l[1]) === undefined) add([l[1], 0]);
  return p;
}
const ROUND_FOOT: V2[] = [[0.66, 0.2], [0.68, 0]], ROUND_SILL: V2[] = [[0.17, 0.42], [0.4, 0.24], [0.58, 0.12], [0.6, 0]];
/** bundles of shafts drawn already; walls that meet share one */
const done = new Set<string>();

/** wall from a to b (x, d); one who stands in the room sees it running to the right. Openings count from its middle. */
export function wall(k: InKit, c: Ceiling, a: V2, b: V2, wins: Glazed[], o: { /** arches hanging under the sill, or low ones with gables near the floor */ dado?: 'hung' | 'low'; t?: Tint; high?: number; sill?: number; foot?: number; /** where shafts rise, and from what height if not from the bench; their top */ shafts?: Array<number | V2>; top?: number; /** no bench and no blind arches here */ gaps?: V2[]; /** something tall stands here, under no arch */ bare?: V2[] } = {}) {
  k.edges([[a[0], AXIS + a[1]], [b[0], AXIS + b[1]]], false, (l) => {
    const n = Math.max(2, Math.round(l / 0.3));
    const top = Array.from({ length: n + 1 }, (_, i): V2 => {
      const u = 1 - i / n;
      return [(u - 0.5) * l, o.high ?? c.at(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u) + 0.12];
    });
    const y0 = o.foot ?? FLOOR - 0.04;
    k.one('wall', () => k.pierced(o.t ?? ASHLAR, -l / 2, l / 2, y0, 22, 0, wins, [[-l / 2, y0], [l / 2, y0], ...top]));
    const doors = [...wins.filter((w) => w.y < 1).map((w): V2 => [w.x - w.w / 2 - 0.72, w.x + w.w / 2 + 0.72]), ...(o.gaps ?? [])];
    /** what is left of a stretch without some others */
    const without = (all: V2, gaps: V2[]) => {
      const runs: V2[] = [];
      let from = all[0];
      for (const [p, q] of [...gaps].sort((p, q) => p[0] - q[0])) { if (p > from) runs.push([from, Math.min(p, all[1])]); from = Math.max(from, q); }
      if (from < all[1]) runs.push([from, all[1]]);
      return runs.filter(([p, q]) => q - p > 0.02);
    };
    const shafts = (o.shafts ?? [-l / 2, l / 2]).map((v): V2 => (typeof v === 'number' ? [v, 0.72] : v));
    const low = shafts.filter(([, y]) => y < 1).map(([x]) => x);
    for (const [p, q] of without([-l / 2, l / 2], doors)) {
      const here = low.filter((x) => x > p - 0.3 && x < q + 0.3);
      // bench along the foot of the wall, the shafts stand on it; then blind arches
      k.one('bench', () => k.mould(STONE, round([p, q], here, ROUND_FOOT), [[0.42, y0], [0.42, 0.62], [0.46, 0.66], [0.46, 0.72], [-0.2, 0.72]]));
      for (const [u, v] of without([p, q], here.map((x): V2 => [x - 0.6, x + 0.6]))) k.one('bench', () => k.mould(STONE, [[u, 0], [v, 0]], [[0.1, 0.72], [0.1, 0.9], [0, 0.98]]));
    }
    if (o.dado === 'low') { for (const [p, q] of without([-l / 2 + 0.72, l / 2 - 0.72], [...doors, ...low.map((x): V2 => [x - 0.72, x + 0.72])])) if (q - p > 0.7) lowArches(k, p, q, 0.98, 2.85); }
    else if (o.dado) for (const [p, q] of without([-l / 2 + 0.62, l / 2 - 0.62], [...doors, ...(o.bare ?? []), ...low.map((x): V2 => [x - 0.7, x + 0.7])])) if (q - p > 1) hungArches(k, p + 0.07, q - 0.07, 4.1);
    const sill = o.sill ?? 5.35;
    if (sill > 0) for (const run of without([-l / 2, l / 2], shafts.filter(([, y]) => y > sill).map(([x]): V2 => [x - 0.62, x + 0.62]))) k.one('sill', () => k.mould(STONE, round(run, shafts.filter(([, y]) => y < sill).map(([x]) => x), ROUND_SILL), [[0, sill - 0.22], [0.1, sill - 0.14], [0.2, sill - 0.02], [0.2, sill + 0.08], [0, sill + 0.34]]));
    for (const [x, foot] of shafts) {
      const at = k.place([x, 0, 0]), key = `${at[0].toFixed(1)} ${at[2].toFixed(1)}`;
      if (done.has(key)) continue;
      done.add(key);
      wallShafts(k, x, o.top ?? 14.8, foot);
    }
  });
}
/** where the lines of an arch lie: from its left foot over the top to the right one */
const over = (hw: number, rise: number, n = 28): V2[] => { const f = pointed(hw, rise); return Array.from({ length: n + 1 }, (_, i): V2 => { const x = hw * Math.sin(((i / n) * 2 - 1) * (Math.PI / 2)); return [x, i % n ? f(x) : 0]; }); };
/** Flat blind arches with gables side by side near the floor, as in the ends of the choirs: nothing stands in them */
function lowArches(k: InKit, x0: number, x1: number, y0: number, y1: number) {
  k.one('arches', () => {
    const n = Math.max(1, Math.round((x1 - x0) / 0.86)), w = (x1 - x0) / n, foot = y1 - w * 1.32, drop = y0 - foot;
    const flat = (u: number, v: number, out: number): V3 => [u, v, 0.012 + out];
    for (let i = 0; i <= n; i++) k.rib(STONE, [[x0 + i * w, y0 - 0.02], [x0 + i * w, foot + 0.05]], flat, 0.11, 0.05);
    for (let i = 0; i < n; i++) {
      const c = x0 + (i + 0.5) * w;
      k.at(c, foot, 0, 0, () => k.again(`low arch ${w.toFixed(3)} ${drop.toFixed(3)}`, () => {
        k.rib(STONE, over(w / 2 - 0.03, w * 0.84), flat, 0.09, 0.05);
        k.rib(STONE, [[-w / 2 + 0.1, drop - 0.02], ...over(w / 2 - 0.1, w * 0.72), [w / 2 - 0.1, drop - 0.02]], flat, 0.05, 0.03);
        k.rib(PALE, [[-w / 2, w * 0.22], [0, w * 1.24], [w / 2, w * 0.22]], flat, 0.075, 0.065);
        k.fine(() => k.bud(PALE, 0, w * 1.27, 0.04, 0.12));
      }));
    }
  });
}
/** Cusped arches under the sills of the aisles that hang on corbels, high over the tombs; "Stephansdom Wien 2009 14", Gryffindor, Commons */
function hungArches(k: InKit, x0: number, x1: number, y: number) {
  k.one('arches', () => {
    const n = Math.max(1, Math.round((x1 - x0) / 1.18)), w = (x1 - x0) / n, hw = w / 2 - 0.05, rise = 0.66;
    const at = (z: number) => (u: number, v: number, out: number): V3 => [u, v, z + out];
    for (let i = 0; i < n; i++) {
      const c = x0 + (i + 0.5) * w;
      k.at(c, y, 0, 0, () => k.again(`hung arch ${w.toFixed(3)}`, () => {
        // two rolls with a hollow between them, then the foils
        k.rib(STONE, over(hw, rise + 0.05), at(0.1), 0.12, 0.12);
        k.rib(STONE, over(hw - 0.085, rise - 0.045), at(0.06), 0.07, 0.08);
        const foils = new Tracery(0.05).light(0, hw - 0.12, 0, 1).bars.slice(1), q = (rise - 0.09) / ((hw - 0.12) * Math.sqrt(3));
        for (const b of foils) k.rib(STONE, b.p.map(([u, v]): V2 => [u, v * q]), at(0.045), 0.055, 0.07);
        // the crest swings up into a stem with a flower, leaves creep along it
        const crest = Array.from({ length: 13 }, (_, j): V2 => { const u = j / 12; return [-(hw + 0.02) * (1 - u) ** 1.25, 0.1 + rise * (0.3 + 0.83 * u ** 1.5 * (1.25 - 0.25 * u)) - 0.2 * (1 - u) ** 3 * rise]; });
        const both = [...crest, ...[...crest].reverse().slice(1).map(([u, v]): V2 => [-u, v])];
        k.rib(PALE, both, at(0.13), 0.05, 0.08);
        const top = crest[12][1];
        k.fine(() => {
          for (const e of [-1, 1]) for (const j of [3, 5, 7, 9]) k.at(e * crest[j][0], crest[j][1] + 0.02, 0.15, -e * 0.3, () => k.bud(PALE, 0, 0, 0, 0.13));
          k.at(0, top + 0.1, 0.13, 0, () => { for (let e = 0; e < 4; e++) k.at(0, 0, 0, (e * Math.PI) / 2, () => k.bud(PALE, 0, 0, 0.02, 0.13)); k.bud(PALE, 0, 0.09, -0.02, 0.1); });
        });
        k.lathe(PALE, [[0.028, top - 0.02], [0.024, top + 0.06], [0.05, top + 0.075], [0.05, top + 0.09], [0.02, top + 0.1], [0.001, top + 0.2]], 0, 0.13, 12);
      }));
    }
    for (let i = 0; i <= n; i++) {
      const x = x0 + i * w, z = 0.1;
      // corbel: a slab, a bell in two wreaths of leaves, a head looking out below
      k.at(x, y, 0, 0, () => k.again('hung corbel', () => {
        k.lathe(STONE, [[0.001, -0.46], [0.04, -0.44], [0.055, -0.38], [0.05, -0.35], [0.075, -0.32], [0.08, -0.29], [0.07, -0.27], [0.085, -0.16], [0.13, -0.07], [0.15, -0.055], [0.15, -0.02], [0.13, 0.005], [0.12, 0.04], [0.001, 0.05]], 0, z - 0.03, 16);
        k.fine(() => {
          for (const [v, r, s, m] of [[-0.25, 0.085, 0.12, 5], [-0.13, 0.115, 0.14, 5]]) for (let j = 0; j < m; j++) { const e = ((j + (v < -0.2 ? 0 : 0.5)) / m - 0.5) * 3; if (Math.abs(e) < 1.5) k.at(Math.sin(e) * r, v, z - 0.03 + Math.cos(e) * r, e, () => k.bud(STONE, 0, 0, -0.02, s)); }
        });
        k.pinnacle(PALE, 0, 0.03, 0.12, 0.98, 0.1, 0, 5, 0.42);
      }));
      k.stand(['mask', 'cleric', 'cherub'][(i + Math.round(Math.abs(x0) * 3)) % 3], x, y - 0.6, z - 0.01, 0.25, 0, STONE.includes(':') ? STONE : `plain:${STONE}`, 0, { back: 0.05 });
    }
  });
}
/** bundle of shafts that carries the ribs down the wall, with a saint under a canopy between the windows */
function wallShafts(k: InKit, x: number, top: number, foot = 0.72) {
  k.one('shafts', () => {
    k.at(x, 0, 0, 0, () => k.again(`wall shafts ${top.toFixed(2)} ${foot.toFixed(2)}`, () => bundle(k, STONE, [[-0.46, 0.05, 0.08], [-0.26, 0.17, 0.1], [0, 0.29, 0.17], [0.26, 0.17, 0.1], [0.46, 0.05, 0.08]],
      [[0.07, foot - 0.02], [0.07, foot + 0.2], [0.055, foot + 0.23], [0.02, foot + 0.3], [0.035, foot + 0.34], [0.03, foot + 0.38], [0, foot + 0.46], [0, top + 1]])));
  });
}

/** what stands or hangs at the walls of the aisles: place, half its width, what; by side, south first. There are no blind arches behind it. */
export type Hung = [x: number, half: number, what: string];
export const HUNG: [Hung[], Hung[]] = [
  [
    [-16.3, 1.05, 'slab0'], [-10.6, 0.75, 'prophet'], [-7.3, 1.05, 'baroque'], [-4.3, 1.15, 'magi'], [-1.3, 1.05, 'slab1'], [2.5, 0.85, 'slab'], [5.6, 1.7, 'confessional'], [8.7, 1.05, 'slab5'],
    [12.5, 0.9, 'kneeler'], [15.6, 1.7, 'confessional'], [18.6, 0.85, 'singers'], [35.0, 1.05, 'slab2'], [38.0, 0.75, 'scroll'], [42.2, 0.75, 'ensign'], [45.9, 0.95, 'slab'], [49.9, 1.05, 'slab3'], [53.5, 1.05, 'slab1'],
  ],
  [
    [-16.3, 1.05, 'slab2'], [-10.6, 0.75, 'scroll'], [-7.3, 1.05, 'slab4'], [-4.3, 1.7, 'confessional'], [-1.3, 0.85, 'slab'], [2.5, 1.05, 'slab1'], [5.8, 1.1, 'temple'], [14.0, 1.05, 'slab0'],
    [17.2, 1.7, 'confessional'], [35.0, 0.85, 'singers'], [37.6, 0.75, 'provost'], [42.2, 1.0, 'tondo'], [44.3, 0.75, 'arms'], [46.2, 1.05, 'slab5'], [49.9, 1.05, 'fabri'], [53.5, 0.75, 'prophet'],
  ],
];
/** Pilgram's organ foot takes the place of the shafts at this pier of the north wall, up to its deck */
export const ORGAN_DECK = 8.72;

// ---------------------------------------------------------------- the whole

/** wall round the polygon of the high choir, its vault in fields that rise to one point */
function apse(k: InKit, c: Ceiling) {
  const mid: V2 = [66.2, 0];
  const top = 22.4, foot = 14.8;
  const sides = APSE.slice(0, -1).map((a, i): [V2, V2] => [a, APSE[i + 1]]);
  /** share of the whole rise on the way from the middle to a corner. All fields that share a corner share this curve, so nothing gapes between them. */
  const groin = (v: number) => Math.sqrt(Math.max(0, 1 - v ** 2.3));
  /** vault over the triangle between the middle and a side, whose own arch is `high`, from 0 to 1 */
  const field = (a: V2, b: V2, high: (u: number) => number) => k.net('plaster:#c2b7a0', 28, 28, (p, q) => {
    const u = p / 28, v = Math.sin((q / 28) * (Math.PI / 2));
    return [mid[0] + (a[0] + (b[0] - a[0]) * u - mid[0]) * v, foot + (top - foot) * (1 - (1 - groin(v)) * (1 - (p % 28 ? high(u) : 0))), AXIS + (a[1] + (b[1] - a[1]) * u) * v];
  });
  sides.forEach(([a, b], i) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const w = i === 2 ? 2.5 : 2.6;
    // windows of the three middle walls show figures
    const win = gothic(i === 0 ? 0.65 : i === 4 ? -0.65 : 0, i === 0 || i === 4 ? 2.8 : w, 3, (['three', 'five', 'four', 'seven', 'three'] as const)[i], { tint: FIGURES, y: 5.9 });
    const f = pointed(l / 2, top - foot);
    const wallTop: V2[] = Array.from({ length: 25 }, (_, q): V2 => { const x = l / 2 - (q / 24) * l; return [x, foot + f(x) + 0.1]; });
    // from b to a one sees the wall run to the right
    k.edges([[b[0], AXIS + b[1]], [a[0], AXIS + a[1]]], false, () => {
      k.pierced(ASHLAR, -l / 2, l / 2, FLOOR + 0.4, 22, 0, [win], [[-l / 2, FLOOR], [l / 2, FLOOR], ...wallTop]);
      k.one('sill', () => k.mould(STONE, round([-l / 2, l / 2], [-l / 2, l / 2], ROUND_SILL), [[0, 5.05], [0.1, 5.15], [0.2, 5.27], [0.2, 5.37], [0, 5.6]]));
      lowArches(k, -l / 2 + 0.76, l / 2 - 0.76, FLOOR + 0.48, 2.95);
      wallShafts(k, l / 2, foot);
    });
    field(a, b, (u) => f((u - 0.5) * l) / (top - foot));
    // slender rib where the vault meets the wall
    const edge = Array.from({ length: 33 }, (_, q): V2 => { const x = (l / 2) * Math.sin(((q / 32) * 2 - 1) * (Math.PI / 2)); return [x / l + 0.5, foot + f(x)]; });
    rib(k, edge.map(([u, y]): V3 => [a[0] + (b[0] - a[0]) * u, y + 0.03, AXIS + a[1] + (b[1] - a[1]) * u]), edge.map((): V3 => [0, 1, 0]), 0.34, 0.2);
  });
  // the last field leans on the arch across the choir
  const [first, last] = [APSE[0], APSE[APSE.length - 1]];
  field(last, first, (u) => { const d = last[1] + (first[1] - last[1]) * u; return Math.abs(d) >= NAVE ? 0 : (c.at(64.09, d) - foot) / (top - foot); });
  for (const a of APSE) {
    const way = Array.from({ length: 25 }, (_, q): V3 => { const v = Math.sin((q / 24) * (Math.PI / 2)); return [mid[0] + (a[0] - mid[0]) * v, foot + (top - foot) * groin(v) + 0.02, AXIS + a[1] * v]; });
    rib(k, way, way.map((_, i): V3 => { const [p, q] = [way[Math.max(0, i - 1)], way[Math.min(24, i + 1)]], h = Math.hypot(q[0] - p[0], q[2] - p[2]) || 1, g = (q[1] - p[1]) / h, m = Math.hypot(1, g); return [(-g * (q[0] - p[0])) / h / m, 1 / m, (-g * (q[2] - p[2])) / h / m]; }), 0.3, 0.32);
  }
  k.at(mid[0], top, AXIS, 0, () => { k.lathe(DEEPER, [[0, -0.42], [0.2, -0.38], [0.24, -0.3], [0.36, -0.24], [0.38, -0.02]], 0, 0, 20); k.fine(() => { k.lathe('gilt:#d9a441', [[0.001, -0.47], [0.15, -0.43], [0.17, -0.4], [0.001, -0.38]], 0, 0, 20); k.ring(8, 0.27, () => k.ball('gilt:#d9a441', [0, -0.31, 0], [0.05, 0.03, 0.05], 6)); }); });
}

/** Riesentor from within, the hall under the gallery, and the gallery on its wide flat arch */
function westEnd(k: InKit, c: Ceiling) {
  const deck = 8.6;
  // west wall with its great window; the door stands open to the square
  for (const s of [-1, 1]) wall(k, c, [-30.2, s < 0 ? -NAVE : 1.62], [-30.2, s < 0 ? -1.62 : NAVE], [], { high: 0.3, sill: 0, shafts: [] });
  k.edges([[-30.2, AXIS + NAVE], [-30.2, AXIS - NAVE]], false, () => undefined);
  k.at(-30.2, 0, AXIS, Math.PI / 2, () => {
    const n = 40;
    const top = Array.from({ length: n + 1 }, (_, i): V2 => { const u = 1 - i / n; return [(u - 0.5) * 2 * NAVE, c.at(-30.2, -(u - 0.5) * 2 * NAVE) + 0.12]; });
    k.pierced(ASHLAR, -NAVE, NAVE, 0.2, 27, 0, [
      gothic(0, 3.8, 4, 'six', { y: 12.4, h: 13, tint: FIGURES, show: 'design', deep: 0.7, splay: 0.6 }),
      { x: 0, y: 0.2, w: 2.1, h: DOOR_TOP - 0.2, top: 'flat', fill: null, splay: 0.35, deep: 0.25, hood: false, jamb: STONE },
    ], [[-NAVE, 0.2], [NAVE, 0.2], ...top]);
    // corbelled heads of the lintel
    for (const s of [-1, 1]) k.slab(STONE, [[s * 1.05, DOOR_TOP - 0.5], [s * 0.98, DOOR_TOP - 0.25], [s * 0.8, DOOR_TOP - 0.1], [s * 0.8, DOOR_TOP], [s * 1.05, DOOR_TOP]], -0.25, -0.02);
  });
  // closed sides beside the towers
  for (const s of [-1, 1]) wall(k, c, s > 0 ? [WEST_END - 0.6, s * NAVE] : [-30.2, s * NAVE], s > 0 ? [-30.2, s * NAVE] : [WEST_END - 0.6, s * NAVE], [], { shafts: s > 0 ? [2.1, -1.1] : [-2.1, 1.1], sill: 0, top: 4.4, gaps: [s > 0 ? [-0.55, 1.55] : [-1.55, 0.55]] });
  // vault of the hall, and the arch before it: three times as wide as high
  const x = [-30.2, -20.4];
  const f = (d: number) => deck - 0.75 - 2.5 * (1 - Math.sqrt(Math.max(0, 1 - (d / (NAVE + 0.02)) ** 2)));
  k.net('plaster:#b0a48d', 6, 36, (i, j) => { const d = -NAVE + (j / 36) * 2 * NAVE; return [x[0] + (i / 6) * (x[1] - x[0]), f(d), AXIS + d]; });
  for (const e of [-29.9, -26.8, -23.6, -20.5]) {
    const p: V3[] = [], n: V3[] = [];
    for (let i = 0; i <= 30; i++) { const d = NAVE * 0.995 * Math.sin(((i / 30) * 2 - 1) * (Math.PI / 2)); p.push([e, f(d) + 0.02, AXIS + d]); n.push([0, 1, 0]); }
    rib(k, p, n, e > -21 ? 0.7 : 0.34, e > -21 ? 0.42 : 0.26);
  }
  for (const [a, b] of [[-29.9, -26.8], [-26.8, -23.6], [-23.6, -20.5]]) for (const s of [-1, 1]) {
    const p: V3[] = Array.from({ length: 21 }, (_, i): V3 => { const d = s * NAVE * 0.98 * ((i / 20) * 2 - 1); return [a + ((b - a) * i) / 20, f(d) + 0.02, AXIS + d]; });
    rib(k, p, p.map((): V3 => [0, 1, 0]), 0.24, 0.24);
  }
  k.at(x[1], 0, AXIS, Math.PI / 2, () => {
    const under = Array.from({ length: 31 }, (_, i): V2 => { const d = NAVE * Math.sin(((i / 30) * 2 - 1) * (Math.PI / 2)); return [d, f(d)]; });
    k.sheet(ASHLAR, [...under, [NAVE, deck], [-NAVE, deck]], [], 0);
    k.mould(STONE, [[-NAVE, 0], [NAVE, 0]], [[0, deck - 0.5], [0.1, deck - 0.42], [0.22, deck - 0.2], [0.3, deck - 0.12], [0.3, deck + 0.02], [0, deck + 0.05]]);
    k.parapet(-NAVE, NAVE, deck, 1.25, 0.08, STONE, 0.95);
    k.fine(() => { for (let i = 0; i < 11; i++) k.at(-NAVE + (i + 0.5) * ((2 * NAVE) / 11), deck - 0.62, 0.02, 0, () => k.gable(0, -0.3, 0, 0.36, 0.5, { fill: 'none', cope: 0.05, thick: 0.05, step: 0.2, finial: 0.16 })); });
  });
  k.deck('wood:#4b3626', [[-30.2, AXIS - NAVE], [-30.2, AXIS + NAVE], [x[1], AXIS + NAVE], [x[1], AXIS - NAVE]], deck);
}

/** all stone that carries, and the floor */
export function shell(k: InKit): Ceiling {
  done.clear();
  const c = ceiling();
  for (const v of c.list) vault(k, v, v.foot > 16 ? 'plaster:#b9ad95' : undefined);
  const H = Math.PI / 2;
  for (const s of [-1, 1]) {
    const nave = [WEST_END, ...PIERS, GATE];
    for (let i = 0; i + 1 < nave.length; i++) arcade(k, c, nave[i], nave[i + 1], s);
    arcade(k, c, GATE, CROSSING, s, 14.4, 20.4);
    const choir = [CROSSING, ...CHOIR_PIERS, 64.1];
    for (let i = 0; i + 1 < choir.length; i++) arcade(k, c, choir[i], choir[i + 1], s, 14.4, 20.2);
    for (const x of PIERS) {
      // an altar stands at the west side of all but the pulpit's pier: no saints there
      const altar = !(s < 0 && x === PIERS[1]);
      pier(k, x, s * PIER, 19.6, { saints: [0, H, 3 * H, H / 2, 3.5 * H, ...(altar ? [] : [2 * H, 1.5 * H, 2.5 * H])] });
    }
    pier(k, WEST_END, s * PIER, 19.6, { a: 1.35, b: 1.25, saints: [0, s * -H, -s * 0.5 * H] });
    // the towers' piers are heavier
    pier(k, GATE, s * PIER, 19.6, { a: 1.6, b: 1.4, saints: [2 * H, -s * H, (s > 0 ? 2.5 : 1.5) * H, (s > 0 ? 1.5 : 2.5) * H] });
    pier(k, CROSSING, s * PIER, 15.4, { a: 1.45, b: 1.3, saints: [-s * H, s * H] });
    for (const x of CHOIR_PIERS) pier(k, x, s * PIER, 15.4, { a: 1.05, b: 1.02, up: 6.2, saints: [-s * H, s * H] });
    pier(k, 63.9, s * PIER, 15.4, { a: 0.9, b: 1.2 });
    // shafts that go on up the nave above the arcades
    for (const x of [WEST_END, ...PIERS, GATE]) k.at(x, 0, AXIS + s * NAVE, s > 0 ? Math.PI : 0, () => bundle(k, STONE, [[-0.62, 0, 0.09], [-0.36, 0.03, 0.13], [0, 0.1, 0.24], [0.36, 0.03, 0.13], [0.62, 0, 0.09]], [[0, 13.36, -0.64], [0, 13.87, -0.12], [0, 14.12], [0, 19.8]]));

    // outer walls: south from east to west, north from west to east
    const run = (x0: number, x1: number, wins: Array<[number, number, number, Head]>, o: Parameters<typeof wall>[5] = {}, more: Glazed[] = []) => {
      const m = (x0 + x1) / 2;
      const X = (x: number) => (s > 0 ? m - x : x - m);
      wall(k, c, s > 0 ? [x1, WALL] : [x0, -WALL], s > 0 ? [x0, WALL] : [x1, -WALL], [...wins.map(([x, w, n, h]) => gothic(X(x), w, n, h)), ...more.map((g) => ({ ...g, x: X(g.x) }))], {
        shafts: [x0, x1].map((x): V2 => [X(x), s < 0 && x === PIERS[2] ? ORGAN_DECK : 0.72]),
...o,
      });
    };
    const bays = [WEST_END, ...PIERS, GATE];
    for (let i = 0; i + 1 < bays.length; i++) {
      const heads: Head[] = i % 2 ? ['lozenge', 'four'] : ['four', 'lozenge'];
      run(bays[i], bays[i + 1], [[GABLES[i] - 1.95, 2.75, 4, heads[s > 0 ? 0 : 1]], [GABLES[i] + 1.95, 2.75, 4, heads[s > 0 ? 1 : 0]]], { dado: 'hung' }, i === 0 ? [{ x: -12.9, y: 0.2, w: 1.9, h: 4.0, top: 'gothic', fill: null, splay: 0.52, deep: 0.8, hood: true, jamb: STONE }] : []);
    }
    // doors to the porches on both sides
    k.at(0, 0, AXIS + s * WALL, s > 0 ? Math.PI : 0, () => {
      const x = s > 0 ? 12.9 : -12.9;
      doors(k, x, FLOOR, 1.9, 4.2, -0.8);
      jambs(k, x, FLOOR, 1.9, 4.2, 0.52, 0.8);
    });
    // tower halls behind a high arch
    const [h0, h1] = TOWER_HALL.x;
    run(GATE, h0, [], { shafts: [s * (h0 - GATE) / 2] });
    run(h1, CROSSING + 0.7, [], { shafts: [-s * (CROSSING + 0.7 - h1) / 2] });
    hall(k, c, s, h0, h1);
    run(CROSSING + 0.7, CHOIR_PIERS[0], [[38.3, 1.6, 2, 'five']]);
    run(CHOIR_PIERS[0], CHOIR_PIERS[1], [[44, 3, 4, 'five']]);
    run(CHOIR_PIERS[1], CHOIR_PIERS[2], [[51.6, 3, 4, 'three']]);
    run(CHOIR_PIERS[2], 59.6, [[57.75, 2.2, 3, 'three']]);
    // three-sided end of the side choir
    const e = (a: V2, b: V2, g: Glazed, more = {}) => wall(k, c, s > 0 ? b : [a[0], -a[1]], s > 0 ? a : [b[0], -b[1]], [g], { dado: 'low', ...more });
    e([59.6, WALL], [EAST, 13.9], gothic(0, 2.7, 3, 'five', { tint: FIGURES }));
    e([EAST, 13.9], [EAST, AISLE], gothic(0, 3, 4, 'four', { tint: FIGURES }), { shafts: [], bare: s > 0 ? [[-9, -2.9]] : [[2.9, 9]] });

    // west end of the aisle: wall with the gate of the chapel
    const g: Glazed = { x: s * ((AISLE + WALL) / 2 - CHAPEL_GATE), y: 0.2, w: 2.3, h: 5.4, top: 'gothic', fill: null, splay: 0.4, deep: 0.7, hood: true, jamb: PALE };
    wall(k, c, s > 0 ? [WEST_END, WALL] : [WEST_END, -AISLE], s > 0 ? [WEST_END, AISLE] : [WEST_END, -WALL], [g], { shafts: [] });
    chapel(k, s);
  }
  // wall over the arch into the lower crossing
  k.at(GATE, 0, AXIS, Math.PI / 2, () => {
    const f = pointed(NAVE, 22.4 - 14.8);
    const low = Array.from({ length: 41 }, (_, i): V2 => { const d = NAVE * Math.sin(((i / 40) * 2 - 1) * H); return [d, 14.8 + f(d)]; });
    k.at(0, 0, 0, Math.PI, () => k.sheet(ASHLAR, [...low, ...[...low].reverse().map(([d]): V2 => [d, c.list[4].at(GATE, d) + 0.12])], [], 0.02));
    const p = low.map(([d, y]): V3 => [0, y, d]);
    k.at(0, 0, 0, -Math.PI / 2, () => rib(k, p.map(([, y, d]): V3 => [0, y, d]), p.map((_, i): V3 => { const [a, b] = [low[Math.max(0, i - 1)], low[Math.min(40, i + 1)]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [0, (b[0] - a[0]) / l, -(b[1] - a[1]) / l]; }), 1.1, 0.7));
  });
  apse(k, c);
  westEnd(k, c);
  floor(k);
  cover(k);
  return c;
}

/** what lies round the vaults and corners outside: without it the sun finds its way through every joint between wall and vault */
function cover(k: InKit) {
  k.one('cover', () => {
    const T: Tint = 'plain:#4a4238', top = 30;
    const box = (x0: number, x1: number, d0: number, d1: number, y0: number, y1: number) => { for (const s of [-1, 1]) k.box(T, x0, x1, y0, y1, AXIS + s * d0, AXIS + s * d1); };
    const [h0, h1] = TOWER_HALL.x, far = TOWER_HALL.d;
    // over the aisles, the tower halls and the choir
    box(-19.4, h0 - 0.9, WALL + 0.95, WALL + 1.15, 19.45, top);
    box(h1 + 0.9, 65, WALL + 0.95, WALL + 1.15, 19.45, top);
    for (const x of [h0 - 0.95, h1 + 0.75]) box(x, x + 0.2, WALL + 0.95, far + 1.15, 0, top);
    box(h0 - 0.95, h1 + 0.95, far + 0.95, far + 1.15, 19.75, top);
    box(64.6, 64.8, NAVE + 1.3, WALL + 1.15, 19.45, top);
    k.box(T, 73.1, 73.3, 19.2, top, AXIS - 7, AXIS + 7);
    box(64.6, 73.3, NAVE + 1.6, NAVE + 1.8, 19.2, top);
    // beside the west gallery
    box(-31.3, -19.4, NAVE + 0.95, NAVE + 1.1, 13.5, top);
    box(-31.4, -31.1, 3.3, NAVE + 1.1, 5.8, top);
    k.box(T, -31.4, -31.1, 25.9, top, AXIS - 3.4, AXIS + 3.4);
    box(-19.5, -19.3, NAVE + 0.95, WALL + 1.15, 13.5, top);
    k.box(T, -31.4, 73.3, top, top + 0.2, AXIS - far - 1.2, AXIS + far + 1.2);
    // posts behind corners
    box(-19.4, -17.9, WALL + 0.75, WALL + 1.15, 13.5, 19.5);
    for (const [a, b] of [[h0 - 0.9, h0 + 1.3], [h1 - 1.3, h1 + 0.9]]) box(a, b, far + 0.75, far + 1.15, 0, 19.8);
    box(63.6, 64.7, NAVE + 1.25, NAVE + 2.5, FLOOR, 19.5);
    // below the choir steps
    k.box(T, STEPS[0].x - 0.5, 64, -0.4, -0.3, AXIS - NAVE - 1.2, AXIS + NAVE + 1.2);
  });
}

/** ground floor of a great tower, open to the aisle: its vault, the great window at the end, the way out below it */
function hall(k: InKit, c: Ceiling, s: number, x0: number, x1: number) {
  const D = TOWER_HALL.d;
  const m = (x0 + x1) / 2, hw = (x1 - x0) / 2;
  // cheeks, and the arch before them
  wall(k, c, s > 0 ? [x0, D] : [x0, -WALL], s > 0 ? [x0, WALL] : [x0, -D], [], { shafts: [0] });
  wall(k, c, s > 0 ? [x1, WALL] : [x1, -D], s > 0 ? [x1, D] : [x1, -WALL], [], { shafts: [0] });
  wall(k, c, s > 0 ? [x1, D] : [x0, -D], s > 0 ? [x0, D] : [x1, -D], [
    gothic(0, 4.2, 4, 'six', { y: 8.4, h: 11 }),
    ...[-2, 2].map((x): Glazed => ({ x, y: 0.2, w: 1.7, h: 4.4, top: 'gothic', fill: null, splay: 0.45, deep: 0.7, hood: true, jamb: STONE })),
  ], { shafts: [], sill: 6.6 });
  k.at(m, 0, AXIS + s * D, s > 0 ? Math.PI : 0, () => { for (const x of [-2, 2]) { doors(k, x, FLOOR, 1.7, 4.6, -0.7); jambs(k, x, FLOOR, 1.7, 4.6, 0.45, 0.7); } });
  // wall over the arch
  const f = pointed(hw, 21.4 - 14.2);
  k.at(m, 0, AXIS + s * WALL, s > 0 ? Math.PI : 0, () => {
    const low = Array.from({ length: 31 }, (_, i): V2 => { const x = hw * Math.sin(((i / 30) * 2 - 1) * (Math.PI / 2)); return [x, 14.2 + f(x)]; });
    k.sheet(ASHLAR, [...low, ...[...low].reverse().map(([x]): V2 => [x, c.list.find((v) => v.x[0] === GATE && v.d[s > 0 ? 1 : 0] === s * WALL)!.at(m - s * x, s * WALL) + 0.12])], [], 0);
    rib(k, low.map(([x, y]): V3 => [x, y + 0.03, -0.1]), low.map((_, i): V3 => { const [a, b] = [low[Math.max(0, i - 1)], low[Math.min(30, i + 1)]]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l, 0]; }), 0.8, 0.5);
  });
}

/** room beside a Heidenturm behind a wrought-iron gate */
function chapel(k: InKit, s: number) {
  const box = new Ceiling().add({ x: [-30.4, -19.4], d: s > 0 ? [13, 20.1] : [-20.1, -13], foot: 7, top: 12.6, side: 12.2, net: 'star', arches: [false, false] });
  vault(k, box.list[0]);
  const [a, b]: V2 = [13, 20.1];
  // The vault rises almost vertically at the corners. A sampled wall top
  // cuts across it there, so continue the masonry up behind the vault.
  const w = (p: V2, q: V2, wins: Glazed[]) => wall(k, box, s > 0 ? q : [p[0], -p[1]], s > 0 ? p : [q[0], -q[1]], wins, { sill: 0, high: 12.7, shafts: [] });
  const X = (x: number) => (s > 0 ? -24.9 - x : x + 24.9);
  w([-30.4, b], [-19.4, b], [-28.3, -22.55].map((x) => gothic(X(x), 2.7, 3, x < -25 ? 'five' : 'chapel3', { y: 3.7, h: 8 })));
  w([-19.4, b], [-19.4, a], [{ x: s * (CHAPEL_GATE - (a + b) / 2), y: 0.2, w: 2.3, h: 5.4, top: 'gothic', fill: null, splay: 0.1, deep: 0.1, hood: false }]);
  w([-19.4, a], [-30.4, a], []);
  w([-30.4, a], [-30.4, b], []);
  k.deck('floor:#ffffff', [[-30.4, AXIS + s * a], [-19.4, AXIS + s * a], [-19.4, AXIS + s * b], [-30.4, AXIS + s * b]], FLOOR);
  k.deck('floor:#ffffff', [[-19.4, AXIS + s * 13.7], [-18.5, AXIS + s * 13.7], [-18.5, AXIS + s * 16.2], [-19.4, AXIS + s * 16.2]], FLOOR);
}

/** chequers of red and white marble; black and white in the high choir, which lies three steps higher */
export const STEPS = [{ x: 33.4, y: FLOOR + 0.16 }, { x: 33.8, y: FLOOR + 0.32 }, { x: 34.2, y: FLOOR + 0.48 }];
function floor(k: InKit) {
  const RED = 'floor:#ffffff', BLACK = 'floor:#000000';
  const z = (d: number) => AXIS + d;
  const rect = (t: Tint, x0: number, x1: number, d0: number, d1: number, y: number) => {
    // pieces, so that far and near corners of the floor are not one large face
    const n = Math.max(1, Math.round((x1 - x0) / 8));
    for (let i = 0; i < n; i++) k.deck(t, [[x0 + ((x1 - x0) * i) / n, z(d0)], [x0 + ((x1 - x0) * i) / n, z(d1)], [x0 + ((x1 - x0) * (i + 1)) / n, z(d1)], [x0 + ((x1 - x0) * (i + 1)) / n, z(d0)]], y);
  };
  rect(RED, -30.42, WEST_END, -NAVE - 0.1, NAVE + 0.1, FLOOR);
  rect(RED, WEST_END, STEPS[0].x, -WALL, WALL, FLOOR);
  for (const s of [-1, 1]) {
    const d: V2 = s > 0 ? [NAVE + 0.6, WALL] : [-WALL, -NAVE - 0.6];
    rect(RED, STEPS[0].x, EAST, ...d, FLOOR);
    rect(RED, ...TOWER_HALL.x, s > 0 ? WALL : -TOWER_HALL.d, s > 0 ? TOWER_HALL.d : -WALL, FLOOR);
  }
  STEPS.forEach(({ x, y }, i) => {
    const next = STEPS[i + 1]?.x;
    const M = 'marble:#a5604a';
    k.box(M, x, x + 0.6, y - 0.16, y, z(-NAVE - 0.3), z(NAVE + 0.3));
    k.mould(M, [[x, z(NAVE)], [x, z(-NAVE)]].map(([p, q]): V2 => [p, q]), band(0.03, y - 0.05, y));
    if (!next) {
      const poly: V2[] = [[x + 0.6, z(-NAVE - 0.9)], [x + 0.6, z(NAVE + 0.9)], [64.1, z(NAVE + 0.9)], ...APSE.map(([p, d]): V2 => [p, z(d)]), [64.1, z(-NAVE - 0.9)]];
      k.deck(BLACK, poly, y);
      for (const s of [-1, 1]) k.at(0, 0, z(s * (NAVE + 0.9)), s > 0 ? 0 : Math.PI, () => k.box(M, s > 0 ? x : -64, s > 0 ? 64 : -x, FLOOR, y + 0.005, -0.3, 0));
    }
  });
}
export { Tracery };
export type { Vault };
