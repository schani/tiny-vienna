import * as THREE from 'three';
import { smooth, type V2, type V3 } from './churchKit';
import { glazedRoof } from '../glazedRoof';
import { SHARP } from '../../render/sharp';
import { CITY_1950, EMPEROR_1831, REPUBLIC_1950 } from './domArms';
import { type Glaze, type Laid, lay, tiles } from './domTiles';

/**
 * The glazed roofs, tile by tile. Bands, lozenges and the three coats of arms are measured on the 2025 city orthophoto (Stadt Wien, CC BY 4.0)
 * and on "Wien - Stephansdom, Dach, nordseitige Wappen", "Stephansdom Dach Suedseite" and "Roof st Stephen Vienna", Commons.
 * Lengths run along the cathedral's axis (x) and down the slope from the ridge (s), in metres.
 */
const mod = (a: number, b: number) => ((a % b) + b) % b;
/** place of a tile in its course, whichever way the course is shifted */
const column = (t: number) => Math.ceil(t) - 1;
/** distance from the middle of a lozenge in a net of lozenges n tiles wide and 2n courses high, in tiles */
const net = (t: number, r: number, n: number) => Math.abs(mod(t, n) - n / 2) + Math.abs(mod(r + 0.5, 2 * n) - n) / 2;
/** lattice one tile wide */
const lattice = (n: number, line: Glaze, field: Glaze): Laid => (t, r) => (Math.abs(net(t, r, n) - n / 2) < 0.55 ? line : field);

/** slope behind the west gallery: every third row of lozenges is grey; "Stephansdom Heiligenfiguren Westfassade", Commons */
const west: Laid = (t, r) => {
  const d = net(t, r, 5);
  if (Math.abs(d - 2.5) < 0.55) return 'yellow';
  const middle = d < 2.5 ? Math.floor(r / 10) * 2 + 1 : Math.round((r + 0.5) / 10) * 2;
  return middle % 3 ? 'coal' : 'grey';
};

/** width and course of the nave's tiles */
const TILE: V2 = [0.22, 0.2];
/** zigzag: 40 tiles from point to point, stripes two tiles wide */
const zigzag: Laid = (t, r) => (['white', 'dark', 'grey', 'green'] as const)[mod(Math.floor((r / 2 - Math.abs(t - 20) - 1.5) / 2), 4)];
const CHEVRON = [40, 32] as const;
/** band of small and large lozenges between two borders, then the courses under the ridge */
const BAND = [40, 45] as const;
const LOZENGE = 8.62;
const lozenges: Laid = (t, r) => {
  if (r >= 38) return r < 40 ? 'dark' : r < 43 ? 'green' : 'yellow';
  const edge = Math.min(r, 37 - r);
  if (edge < 6) return edge < 2 || edge > 3 ? 'yellow' : 'dark';
  const y = Math.abs(r - 18.5) / 2;
  const large = t > 18.5;
  const x = Math.abs(t - (large ? 29.5 : 9.5));
  // half lozenges stand on the borders between the whole ones
  const e = (large ? 11 : 9) - x + 6.5 - y;
  if (e < 5) return e < 0.8 || e >= 3 ? 'yellow' : 'dark';
  const d = x + y - (large ? 2 : 0);
  return d < 0.6 ? 'grey' : d < 2 ? 'green' : d < 4 ? 'yellow' : d < 6 ? 'dark' : d < 8 ? 'grey' : 'green';
};

/** tiles of the choir and its pattern of lozenges, 16 tiles wide */
const SMALL: V2 = [0.2, 0.196];
const diamonds: Laid = (t, r) => {
  const d = net(t, r, 16);
  return d < 1.7 ? 'grey' : d < 5 ? 'white' : d < 7.4 ? 'green' : d < 10.6 ? 'yellow' : 'coal';
};
const LETTER: Record<string, Glaze> = { '.': 'mauve', k: 'coal', w: 'white', y: 'yellow', r: 'red', o: 'orange', b: 'steel', g: 'leaf', u: 'blue' };
type Arms = { size: V2; runs: string };
function arms(a: Arms): Laid {
  const row: string[] = [];
  for (const m of a.runs.matchAll(/(\d*)([a-z.])/g)) row.push(m[2].repeat(Number(m[1] || 1)));
  const all = row.join('');
  return (t, r) => LETTER[all[r * a.size[0] + column(t)]];
}
/** picture within a frame two tiles wide */
const framed = (n: number, m: number, at: Laid): Laid => (t, r) => (column(t) < 2 || column(t) >= n - 2 || r < 2 || r >= m - 2 ? 'green' : at(t - 2, r - 2));

/** [middle x, middle s, tiles, courses] of the panels with the arms as they lie on the slopes */
const SOUTH_ARMS = [47.22, 14.85, 86, 110] as const;
const NORTH_ARMS = [47.05, 14.65, 96, 59] as const;
const PX = 11 * SHARP;
const ATLAS = { px: PX, w: 96 * PX, h: Math.ceil((110 + 59) * PX * 0.98) };
function armsTexture() {
  const c = document.createElement('canvas');
  [c.width, c.height] = [ATLAS.w, ATLAS.h];
  const g = c.getContext('2d') as CanvasRenderingContext2D;
  const [tw, th] = [ATLAS.px, ATLAS.px * 0.98];
  const [, , n, m] = SOUTH_ARMS;
  lay(g, 0, 0, n, m, tw, th, framed(n, m, arms(EMPEROR_1831)));
  const [republic, city] = [arms(REPUBLIC_1950), arms(CITY_1950)];
  const strip = lattice(4, 'green', 'dark');
  const [, , a, b] = NORTH_ARMS;
  lay(g, 0, m * th, a, b, tw, th, framed(a, b, (t, r) => { const c = column(t); return c < 42 ? republic(t, r) : c >= 50 ? city(t - 50, r) : c < 43 || c >= 49 ? 'green' : strip(t - 42, r); }));
  return { map: smooth(new THREE.CanvasTexture(c)), cols: ATLAS.w / tw, rows: ATLAS.h / th };
}

/** the part of a flat polygon where `at` lies between two bounds */
function between(p: V3[], at: (q: V3) => number, lo: number, hi: number): V3[] {
  const half = (q: V3[], f: (c: V3) => number) =>
    q.flatMap((a, i): V3[] => {
      const b = q[(i + 1) % q.length];
      const [u, v] = [f(a), f(b)];
      const k = u / (u - v || 1);
      return [...(u >= 0 ? [a] : []), ...(u > 0 !== v > 0 && u && v ? [[a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k] as V3] : [])];
    });
  return half(half(p, (q) => at(q) - lo), (q) => hi - at(q));
}

/** builds one roof plane from corner points; `uv` gives the place on the texture */
class Planes {
  private pos: number[] = [];
  private uvs: number[] = [];
  add(p: V3[], uv: (p: V3) => V2) {
    if (p.length < 3) return;
    const n = new THREE.Vector3().subVectors(new THREE.Vector3(...p[1]), new THREE.Vector3(...p[0])).cross(new THREE.Vector3().subVectors(new THREE.Vector3(...p[2]), new THREE.Vector3(...p[0])));
    const q = n.y < 0 ? [...p].reverse() : p;
    for (let i = 1; i + 1 < q.length; i++)
      for (const c of [q[0], q[i], q[i + 1]]) {
        this.pos.push(...c);
        this.uvs.push(...uv(c));
      }
  }
  mesh({ map, cols, rows }: ReturnType<typeof tiles>): THREE.Mesh {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uvs, 2));
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, glazedRoof(new THREE.MeshStandardMaterial({ map, roughness: 0.61 }), cols, rows));
    m.castShadow = m.receiveShadow = true;
    return m;
  }
}

/** ridge line, height of the ridges and fall of the slopes */
export const AXIS = 0.8;
export const NAVE_RIDGE = 60.1;
export const NAVE_FALL = 2.07;
export const CHOIR_RIDGE = 48.4;
export const CHOIR_FALL = 1.44;
export const GABLES = [-14.2, -4.1, 5.6, 15.7];
export const GABLE_TOP = 38.8;
export const naveAt = (z: number) => NAVE_RIDGE - Math.abs(z - AXIS) * NAVE_FALL;
export const choirAt = (z: number) => CHOIR_RIDGE - Math.abs(z - AXIS) * CHOIR_FALL;

export function buildDomRoofs(): THREE.Group {
  const g = new THREE.Group();
  const [zig, belt, choir, panel, green, gold, plain, dark, stripes, apse] = Array.from({ length: 10 }, () => new Planes());

  const along = Math.hypot(1, NAVE_FALL);
  /** metres down the slope of the nave */
  const below = ([, , z]: V3) => Math.abs(z - AXIS) * along;
  const [TOP, UPPER, LOWER] = [1.4, 17.8, 25.4];
  // the lower zigzag points down between the gables
  const bays = [-40, ...GABLES, 25.9, 36];
  for (const s of [-1, 1]) {
    const p = (x: number, y: number): V3 => [x, y, AXIS + (s * (NAVE_RIDGE - y)) / NAVE_FALL];
    const slope = [p(-22.5, NAVE_RIDGE), p(32.3, NAVE_RIDGE), p(35.5, 24), p(35.6, 21.9), p(-23.8, 21.9), p(-27.9, 30), p(-28.38, 37)];
    const wide = CHEVRON[0] * TILE[0];
    const high = CHEVRON[1] * TILE[1];
    zig.add(between(slope, below, TOP, UPPER), (q) => [(q[0] + 19.75) / wide + 0.5, 1 - (below(q) - TOP) / high]);
    const uvBelt = (from: number, row: number) => (q: V3): V2 => [(q[0] + 22.6) / LOZENGE + 9.5 / BAND[0], 1 - ((below(q) - from) / TILE[1] + row) / BAND[1]];
    belt.add(between(slope, below, UPPER, LOWER), uvBelt(UPPER, 0));
    belt.add(between(slope, below, -0.01, TOP), uvBelt(0, 38));
    const foot = between(slope, below, LOWER, 99);
    for (let i = 0; i + 1 < bays.length; i++) {
      const c = i ? (bays[i] + bays[i + 1]) / 2 : GABLES[0] - 5.05;
      zig.add(between(foot, (q) => q[0], bays[i], bays[i + 1]), (q) => [(q[0] - c) / wide, 1 - ((below(q) - LOWER) / TILE[1] + 14) / CHEVRON[1]]);
    }
  }
  // the slope down to the gallery between the Heidentürme
  dark.add([[-22.5, NAVE_RIDGE, AXIS], [-27.58, 40.1, AXIS + 9.66], [-29.9, 31, AXIS + 8.4], [-29.9, 31, AXIS - 8.4], [-27.58, 40.1, AXIS - 9.66]], ([, y, z]) => [z / 4, y / 5.6]);
  stripes.add([[32.3, NAVE_RIDGE, AXIS], [35.55, 23, AXIS + 17.92], [35.55, 23, AXIS - 17.92]], ([, y, z]) => [(z - AXIS) / 9.2, y / 4]);

  for (const s of [-1, 1]) {
    const wall = s > 0 ? 19.35 : -17.75;
    for (const x of [...GABLES, 24.6]) {
      if (s > 0 && x > 20) continue;
      const back = AXIS + (s * (NAVE_RIDGE - GABLE_TOP)) / NAVE_FALL;
      for (const e of [-1, 1]) {
        const eave = 25.6;
        const foot = AXIS + (s * (NAVE_RIDGE - eave)) / NAVE_FALL;
        gold.add([[x, GABLE_TOP, back], [x, GABLE_TOP, wall], [x + e * 4.6, eave, wall], [x + e * 4.6, eave, foot]], ([, y, z]) => [z / 4, y / 8]);
        // plain tiles along the valley
        const edge = 1.1 * s;
        const lift = (q: V3): V3 => [q[0] + e * 0.05, q[1] + 0.03, q[2]];
        plain.add([lift([x, GABLE_TOP, back]), lift([x, GABLE_TOP, back + edge]), lift([x + e * 4.6, eave, foot + edge]), lift([x + e * 4.6, eave, foot])], ([, y, z]) => [z / 4, y / 4]);
      }
    }
    // hipped roofs of the chapels beside the west front
    const z = (d: number) => AXIS + s * d;
    const [top, low, inner] = [z(13.4), z(20.7), z(12)];
    const [a, b]: V3[] = [[-28.9, 31.2, top], [-23.2, 31.2, top]];
    const [c, d]: V3[] = [[-31.4, 22, low], [-18.9, 22, low]];
    const uv = ([x, y]: V3): V2 => [x / 4, y / 6.3];
    gold.add([a, b, d, c], uv);
    gold.add([a, c, [-31.4, 22, inner]], ([, y, v]) => [v / 4, y / 6.3]);
    gold.add([b, d, [-18.9, 22, inner]], ([, y, v]) => [v / 4, y / 6.3]);
  }

  const fall = Math.hypot(1, CHOIR_FALL);
  const downhill = ([, , z]: V3) => Math.abs(z - AXIS) * fall;
  /** courses level, columns down the slope; `from` lies on the middle of a column */
  const laid = (p: V3[], from: V3, wide: number, high: number) => {
    const n = new THREE.Vector3().subVectors(new THREE.Vector3(...p[1]), new THREE.Vector3(...p[0])).cross(new THREE.Vector3().subVectors(new THREE.Vector3(...p[2]), new THREE.Vector3(...p[0]))).normalize();
    const l = Math.hypot(n.x, n.z);
    return ([x, y, z]: V3): V2 => [((x - from[0]) * n.z - (z - from[2]) * n.x) / l / wide + 0.5, (y - CHOIR_RIDGE) / l / high];
  };
  const net7 = (...p: V3[]) => green.add(p, laid(p, p[0], 5.6, 5.49));
  for (const s of [-1, 1]) {
    const z = (d: number) => AXIS + s * d;
    const [side, inner] = s > 0 ? [18.2, 7.5] : [17.8, 7];
    const slope: V3[] = [[35.2, choirAt(z(0)), z(0)], [60.2, choirAt(z(0)), z(0)], [60.2, choirAt(z(side)), z(side)], [35.2, choirAt(z(side)), z(side)]];
    const [cx, cs, n, courses] = s > 0 ? SOUTH_ARMS : NORTH_ARMS;
    const [w, tall] = [(n * SMALL[0]) / 2, (courses * SMALL[1]) / 2];
    const [mx, ms] = s > 0 ? [35.95, 4.17] : [36, 3.35];
    const uvNet = (q: V3): V2 => [(q[0] - mx) / (32 * SMALL[0]) + 0.25, 1 - ((downhill(q) - ms) / SMALL[1] + 16) / 64];
    const across = (q: V3) => q[0];
    choir.add(between(slope, across, 0, cx - w), uvNet);
    choir.add(between(slope, across, cx + w, 99), uvNet);
    const middle = between(slope, across, cx - w, cx + w);
    choir.add(between(middle, downhill, -1, cs - tall), uvNet);
    choir.add(between(middle, downhill, cs + tall, 99), uvNet);
    // the pictures stand upright for whoever looks at their side of the roof
    const top = s > 0 ? 0 : SOUTH_ARMS[3];
    panel.add(between(middle, downhill, cs - tall, cs + tall), (q) => [((s * (q[0] - cx) + w) / SMALL[0]) * (ATLAS.px / ATLAS.w), 1 - ((downhill(q) - cs + tall) / SMALL[1] + top) * ((ATLAS.px * 0.98) / ATLAS.h)]);
    // side apse: two faces climb to the edge of the great slope
    const p: V3 = [60.2, choirAt(z(6.6)), z(6.6)];
    const e = 22.2;
    const [q, r, t]: V3[] = [[60.2, e, z(side)], [64.3, e, z(side - 3.7)], [64.3, e, z(inner)]];
    net7(p, q, r);
    net7(p, r, t);
    net7([60.2, CHOIR_RIDGE, AXIS], p, t);
    // middle apse
    const m: V3 = [66.9, CHOIR_RIDGE, AXIS];
    const [f, h, i]: V3[] = [[69.6, e, z(inner - 0.4)], [73, e, z(2.8)], [73, e, AXIS]];
    net7(m, [60.2, CHOIR_RIDGE, AXIS], [60.2, e, z(inner - 0.4)], f);
    apse.add([m, f, h], laid([m, f, h], [71.3, e, z((inner + 2.4) / 2)], 9.6, 6.86));
    apse.add([m, h, i], laid([m, h, i], [73, e, AXIS], 9.6, 6.86));
  }

  g.add(zig.mesh(tiles(CHEVRON[0], CHEVRON[1], 20, 18.2, zigzag)));
  g.add(belt.mesh(tiles(BAND[0], BAND[1], 20, 18.2, lozenges)));
  g.add(choir.mesh(tiles(32, 64, 14, 13.7, diamonds)));
  g.add(panel.mesh(armsTexture()));
  g.add(green.mesh(tiles(28, 28, 12, 12, lattice(7, 'green', 'dark'))));
  g.add(gold.mesh(tiles(20, 40, 13, 13, lattice(5, 'yellow', 'brown'))));
  g.add(plain.mesh(tiles(20, 20, 9, 9, () => 'brown')));
  g.add(dark.mesh(tiles(20, 30, 13, 13, west)));
  g.add(stripes.mesh(tiles(46, 20, 9, 9, (t, r) => (['dark', 'grey', 'dark', 'green', 'dark', 'dark', 'grey', 'yellow', 'dark', 'coal'] as const)[mod(Math.floor(t / 2.3 + (r % 2) * 0.2), 10)])));
  g.add(apse.mesh(tiles(48, 35, 9, 9, (t, r) => { const x = Math.abs(t - 24) / 5; return x > 2.2 - Math.abs(mod(r, 5) - 2.5) * 0.32 && x < 4.6 ? 'orange' : 'brown'; })));
  return g;
}
