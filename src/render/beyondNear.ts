import * as THREE from 'three';
import { glazed, type Glazing } from '../geometry/facadeMaterial';
import { streetSheet } from '../geometry/facadeSheets';
import { Corners, Extra } from '../geometry/growing';
import { recipesOf } from './recipes';
import { mark } from './shading';

/**
 * The first hundred metres beyond the edge of the map, with the materials of the city: houses with the sheets of windows that its plain houses
 * have, and the ground laid with the same asphalt, setts, slabs and grass, with kerbs and zebra crossings. Which windows a house has, where its
 * door is and whether its middle stands out is made up, by its size and a number of its own; where it stands, how high it is and how the ground
 * lies is surveyed (scripts/build_beyond.py).
 */

/** seen from outside it runs from the right to the left; `over`: it rises above a lower house */
export interface Front { x: number[]; z: number[]; /** height of its upper edge at each corner */ top: number[]; low: number; eaves: number; modern: boolean; /** nothing but plaster */ blank: boolean; over: boolean;
  /** 1 up to 1854, 2 to 1892, 3 to 1918, else 0 */ period: number; stripped: boolean; seldom: boolean; /** as the city counts them, 0 if it does not say */ storeys: number; paint: number[]; seed: number }
export interface Paved {
  x: Float32Array; z: Float32Array; y: Float32Array; faces: Uint16Array; kind: ArrayLike<number>;
  /** ax, az, bx, bz, height of the roadway at a and b; the pavement lies on the left of the way */
  kerbs: ArrayLike<number>[];
  /** so many kerbs, the first ones, lie close to the edge */
  close: number;
  /** four corners x, z; four heights */
  bars: ArrayLike<number>[];
}
type Surface = (name: string) => THREE.MeshStandardMaterial | undefined;

/** as in scripts/build_beyond.py: the city's name of it, metres of a repeat, how light it is there (LIFT in streets.ts) */
const LAID: Array<[name: string, metres: number, light: number]> = [
  ['asphalt', 1, 1.08], ['asphalt', 1, 1.06], ['guss', 1, 1.3], ['sett', 1, 1.04], ['sett', 1, 1.04], ['granite', 1, 1.04], ['concrete', 4.8, 1.04], ['grass', 4.8, 0.95], ['gravel', 9.6, 1.02],
];
const KERB = 0.12;

/** usual width of an axis and height of a storey, by the sheet of windows */
const SHEETS: Record<string, [axis: number, storey: number]> = {
  gruenderzeit: [2.75, 3.85], palais: [3.05, 4], biedermeier: [2.65, 3.55], jugendstil: [2.45, 3.7], modern: [2.8, 3.3], ribbon: [1.35, 3.4], french: [3.3, 3.3],
};
const hash = (seed: number, n: number): number => {
  const v = Math.sin(seed * 12.9898 + n * 78.233) * 43758.5453;
  return v - Math.floor(v);
};

const PARS = /* glsl */ `
varying vec4 vEdge;
/** sun that comes past the houses across the street, for what lies beyond the shadows drawn around the eye; and how much of the sky a street leaves */
float eSun = 1.0, eSky = 1.0;
`;
const LIGHT = /* glsl */ `
eSun = mix( 1.0, smoothstep( - 0.5, 0.5, vEdge.y - vEdge.z ), smoothstep( 110.0, 145.0, length( vViewPosition ) ) );
eSky = mix( 0.56, 0.92, smoothstep( 0.0, 22.0, vEdge.x ) );
// the walls at the back that nobody sees are not there: what stands out of a front that is turned from the sun must not catch it from behind
#if NUM_DIR_LIGHTS > 0
eSun *= smoothstep( 0.0, 0.05, dot( ( viewMatrix * vec4( sin( vEdge.w ), 0.0, cos( vEdge.w ), 0.0 ) ).xyz, directionalLights[ 0 ].direction ) );
#endif
`;
/** What the city works out for its own walls and does not know of these: how high the eaves are, how old the paint, how much sky the street leaves, and far off which walls lie in the shade. */
function edged(mat: THREE.MeshStandardMaterial): THREE.MeshStandardMaterial {
  const before = mat.onBeforeCompile, key = mat.customProgramCacheKey();
  mat.onBeforeCompile = (shader, renderer) => {
    before.call(mat, shader, renderer);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 aEdge;\nattribute float aShade;\nvarying vec4 vEdge;\nvarying vec4 vFlood;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFlood = vec4( 0.0, 0.0, aEdge.x, aEdge.y );\nvEdge = vec4( position.y - aEdge.z, position.y, aShade, aEdge.w );');
    let f = shader.fragmentShader;
    f = f.includes('#include <lights_fragment_begin>') ? f.replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin) : f;
    shader.fragmentShader = f
      .replace('#include <common>', `#define G_FLOOD\nvarying vec4 vFlood;\n#include <common>\n${PARS}`)
      .replace('gCloud( gW.xz )', 'eSun * gCloud( gW.xz )')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.indirectDiffuse *= eSky;\nreflectedLight.indirectSpecular *= eSky;')
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n${LIGHT}`);
  };
  mat.customProgramCacheKey = () => `${key}|edge`;
  return mat;
}

const SECTOR = 320;
/** Splits a non-indexed BufferGeometry into spatial grid cells so frustum and horizon culling can skip unseen sectors. */
function splitByGrid(g: THREE.BufferGeometry, cell: number): THREE.BufferGeometry[] {
  const pos = g.getAttribute('position') as THREE.BufferAttribute;
  const tris = Math.floor(pos.count / 3);
  if (!tris) return [];
  const buckets = new Map<string, number[]>();
  const pa = pos.array;
  for (let t = 0; t < tris; t++) {
    const i = t * 9;
    const cx = (pa[i] + pa[i + 3] + pa[i + 6]) / 3;
    const cz = (pa[i + 2] + pa[i + 5] + pa[i + 8]) / 3;
    const key = `${Math.floor(cx / cell)},${Math.floor(cz / cell)}`;
    let list = buckets.get(key);
    if (!list) buckets.set(key, (list = []));
    list.push(t);
  }
  if (buckets.size <= 1) {
    g.computeBoundingBox();
    g.computeBoundingSphere();
    return [g];
  }
  const entries = Object.entries(g.attributes) as Array<[string, THREE.BufferAttribute]>;
  const out: THREE.BufferGeometry[] = [];
  for (const list of buckets.values()) {
    const sub = new THREE.BufferGeometry();
    const vCount = list.length * 3;
    for (const [name, attr] of entries) {
      const sz = attr.itemSize, src = attr.array;
      const dst = new (src.constructor as new (n: number) => THREE.TypedArray)(vCount * sz);
      for (let k = 0; k < list.length; k++) {
        const s0 = list[k] * 3 * sz, d0 = k * 3 * sz;
        for (let j = 0; j < 3 * sz; j++) dst[d0 + j] = src[s0 + j];
      }
      sub.setAttribute(name, new THREE.BufferAttribute(dst, sz, attr.normalized));
    }
    sub.computeBoundingBox();
    sub.computeBoundingSphere();
    out.push(sub);
  }
  g.dispose();
  return out;
}

/** walls that share a sheet of windows */
class Skin {
  readonly corners: Corners;
  private readonly trim: number[] = [];
  private readonly edge = new Extra();
  private readonly rest: number[] = [];
  constructor(readonly mat: THREE.MeshStandardMaterial, readonly grid: [number, number, number], private readonly framed: boolean) {
    this.corners = new Corners(framed);
  }
  corner(p: number[], n: ArrayLike<number>, u: number, v: number, c: THREE.Color, trim: THREE.Color, house: House): void {
    this.corners.add(p[0], p[1], p[2], n[0], n[1], n[2], u, v, c.r, c.g, c.b);
    this.edge.four(house.seed, house.eaves, house.low, house.way);
    if (this.framed) this.trim.push(...trim.toArray().map((t) => Math.round(Math.sqrt(Math.min(1, t)) * 255)), 0);
  }
  meshes(): THREE.Mesh[] {
    const n = this.corners.count;
    if (!n) return [];
    const g = this.corners.geometry(false);
    if (this.framed) g.setAttribute('aTrim', new THREE.BufferAttribute(Uint8Array.from(this.trim), 4, true));
    g.setAttribute('aEdge', this.edge.take(4));
    g.setAttribute('aShade', new THREE.BufferAttribute(new Float32Array(n).fill(-99), 1));
    return splitByGrid(g, SECTOR).map((sub) => {
      const m = new THREE.Mesh(sub, this.mat);
      Object.assign(m, { castShadow: true, receiveShadow: true, frustumCulled: true, matrixAutoUpdate: false, matrixWorldAutoUpdate: false });
      return m;
    });
  }
}
/** `way`: where the stretch of wall that is being drawn faces, 0 for south */
interface House { seed: number; eaves: number; low: number; way: number }
/** out of the wall, over its line */
type Row = [out: number, up: number];

/** what draws the fronts; `lit`: glows in the evening */
export function buildFronts(fronts: Front[], surface: Surface): { meshes: THREE.Mesh[]; lit: THREE.MeshStandardMaterial[] } {
  const lit: THREE.MeshStandardMaterial[] = [], skins = new Map<string, Skin>();
  let rooms: THREE.Texture | undefined;
  const windows = (map: THREE.Texture, of: Glazing): THREE.MeshStandardMaterial => {
    const mat = new THREE.MeshStandardMaterial({ map, emissive: new THREE.Color('#ffc46b'), emissiveIntensity: 0, vertexColors: true, roughness: 0.9, metalness: 0.02 });
    mark(mat, 'G_PLASTER');
    lit.push(mat);
    return edged(glazed(mat, rooms!, of));
  };
  for (const name of Object.keys(SHEETS)) {
    const theirs = surface(`stock-${name}`), recipe = theirs && recipesOf(theirs).find(([n]) => n === 'facade');
    if (!recipe) continue;
    const of = recipe[2] as Glazing;
    rooms ??= recipe[1] as THREE.Texture;
    skins.set(name, new Skin(windows(theirs.map!, of), of.grid, true));
  }
  const plain = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0.02 });
  mark(plain, 'G_PLASTER');
  const plaster = new Skin(edged(plain), [1, 1, 1], false);
  const all = [plaster, ...skins.values()];
  if (rooms) {
    const s = streetSheet();
    const street = new Skin(windows(s.map, { grid: s.grid, pier: s.pier, openings: s.openings.map((o) => o.toArray()), deep: [s.recess, s.arch, s.tall], frame: s.frame, accent: [0, 0, 0, 0] }), s.grid, true);
    all.push(street);
    for (const f of fronts) front(f, skins, street, plaster);
  } else for (const f of fronts) front(f, skins, null, plaster);
  return { meshes: all.flatMap((s) => s.meshes()), lit };
}

const WHITE = new THREE.Color('#e4dfd3'), STONE = new THREE.Color('#a39d92');

function front(f: Front, skins: Map<string, Skin>, street: Skin | null, plaster: Skin): void {
  const { x, z, top, low, eaves, seed, modern, over } = f, last = x.length - 1, at = [0];
  for (let i = 1; i <= last; i++) at.push(at[i - 1] + Math.hypot(x[i] - x[i - 1], z[i] - z[i - 1]));
  const L = at[last], r = (n: number) => hash(seed, n), house: House = { seed: 1 + (seed % 9000), eaves, low, way: 0 };
  const pick = (...names: string[]) => names.find((n) => skins.has(n)) ?? [...skins.keys()][0];
  const old = f.stripped ? pick('biedermeier', 'gruenderzeit') : f.period === 1 ? (r(1) < 0.75 ? pick('biedermeier', 'gruenderzeit') : pick('gruenderzeit', 'palais'))
    : f.period === 3 ? (r(1) < 0.45 ? pick('jugendstil', 'gruenderzeit') : r(1) < 0.75 ? pick('gruenderzeit', 'palais') : pick('palais', 'gruenderzeit')) : r(1) < 0.62 ? pick('gruenderzeit', 'palais') : pick('palais', 'gruenderzeit');
  const kind = modern ? (r(1) < 0.6 ? pick('modern', 'french') : r(1) < 0.8 ? pick('ribbon', 'modern') : pick('french', 'modern'))
    : old;
  const hex = `#${f.paint.map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0')).join('')}`;
  const wall = new THREE.Color(hex).multiplyScalar(0.9 + 0.12 * r(2)), trim = wall.clone().lerp(WHITE, modern ? 0 : 0.3 + 0.3 * r(3)), foot = wall.clone().lerp(STONE, modern ? 0.35 : 0.3 + 0.35 * r(4)).multiplyScalar(0.92);

  /** place on the front, `s` metres from its right end, and which way it faces there */
  const spot = (s: number, i: number, out: number): [number, number] => {
    const l = at[i + 1] - at[i] || 1, t = (s - at[i]) / l, dx = (x[i + 1] - x[i]) / l, dz = (z[i + 1] - z[i]) / l;
    return [x[i] + dx * l * t + dz * out, z[i] + dz * l * t - dx * out];
  };
  const facing = (i: number): [number, number, number] => {
    const l = at[i + 1] - at[i] || 1, n: [number, number, number] = [(z[i + 1] - z[i]) / l, 0, -(x[i + 1] - x[i]) / l];
    house.way = Math.atan2(n[0], n[2]);
    return n;
  };
  const topAt = (s: number, i: number) => top[i] + ((top[i + 1] - top[i]) * (s - at[i])) / (at[i + 1] - at[i] || 1);
  /** the stretches of the front between two places on it, corner by corner */
  const along = (s0: number, s1: number, draw: (a: number, b: number, i: number) => void) => {
    for (let i = 0; i < last; i++) if (Math.min(s1, at[i + 1]) - Math.max(s0, at[i]) > 0.02) draw(Math.max(s0, at[i]), Math.min(s1, at[i + 1]), i);
  };
  /** A band of storeys. `s0`, `s1`: ends of the section, whose windows stand `w` apart; `v`: number of the storey at its foot, and how many it is high */
  const band = (skin: Skin, s0: number, s1: number, from: number, to: number, y0: number, y1: number | null, w: number, out: number, v: [number, number], c: THREE.Color, shift: number) => {
    along(from, to, (a, b, i) => {
      const n = facing(i), [x0, z0] = spot(at[i], i, out), { corners, grid } = skin, dx = (x[i + 1] - x[i]) / (at[i + 1] - at[i]), dz = (z[i + 1] - z[i]) / (at[i + 1] - at[i]);
      const up = (s: number) => y1 ?? topAt(s, i), h = ((y1 ?? eaves) - y0) / v[1];
      corners.frame = { w, h, x: x0, z: z0, dx, dz, lo: s0 - at[i], hi: s1 - at[i] };
      const put = (s: number, y: number) => {
        const [px, pz] = spot(s, i, out);
        skin.corner([px, y, pz], n, (shift + (s1 - s) / w) / grid[0], (v[0] + (y - y0) / h) / grid[2], c, trim, house);
      };
      put(a, y0), put(a, up(a)), put(b, up(b)), put(a, y0), put(b, up(b)), put(b, y0);
    });
  };
  const quad = (p: number[][], n: number[], c: THREE.Color) => [0, 1, 2, 0, 2, 3].forEach((k) => plaster.corner(p[k], n, 0, 0, c, c, house));
  /** Mouldings along the front, from below upwards; at a free end they return into the wall. `y`: null for the eaves */
  const mould = (rows: Row[], s0: number, s1: number, y: number | null, out: number, c: THREE.Color) => along(s0, s1, (a, b, i) => {
    const n = facing(i), y0 = y ?? topAt(a, i), y1 = y ?? topAt(b, i);
    for (let k = 0; k + 1 < rows.length; k++) {
      const [[d, u], [e, v]] = [rows[k], rows[k + 1]], l = Math.hypot(e - d, v - u) || 1, m = [(n[0] * (v - u)) / l, -(e - d) / l, (n[2] * (v - u)) / l];
      const place = (s: number, o: number, h: number) => {
        const [px, pz] = spot(s + (s === s0 ? -o * 0.9 : s === s1 ? o * 0.9 : 0), i, out + o);
        return [px, h, pz];
      };
      quad([place(a, d, y0 + u), place(a, e, y0 + v), place(b, e, y1 + v), place(b, d, y1 + u)], m, c);
    }
  });

  // a little of the wall below the ground, which is not quite level
  const H = eaves - low, grand = !over && !f.seldom && L > 5 && H > 8;
  let y = over || !street || H < 6 ? low : low + (modern ? 3.7 + 0.5 * r(5) : 4.3 + 0.7 * r(5));
  const straight = last === 1 || Math.abs(L - Math.hypot(x[last] - x[0], z[last] - z[0])) < 0.05;
  const frieze = modern || H < 8 ? 0.35 : 0.75 + 0.4 * r(6);

  // the middle stands out, on long fronts the ends as well
  interface Section { s0: number; s1: number; out: number; sheet: string; w: number; n: number }
  const usual = SHEETS[kind][0] * (0.94 + 0.16 * r(7)), axes = Math.max(1, Math.round((L - 0.5) / usual)), w = L / axes, sections: Section[] = [];
  const cut = (n: number, out: number, sheet: string) => {
    const s0 = sections.length ? sections[sections.length - 1].s1 : 0;
    if (n > 0) sections.push({ s0, s1: s0 + n * w, out, sheet, w, n });
  };
  if (!modern && straight && grand && axes >= 8 && r(8) < 0.85) {
    const middle = 2 * Math.max(1, Math.min(4, Math.round(axes * (0.12 + 0.07 * r(9))))) + (axes % 2), ends = axes >= 15 ? 2 : 0, side = (axes - middle) / 2 - ends;
    const rich = kind === 'gruenderzeit' ? pick('palais', kind) : kind === 'biedermeier' ? pick('gruenderzeit', kind) : kind;
    cut(ends, 0.25, kind), cut(side, 0, kind), cut(middle, 0.42, rich), cut(side, 0, kind), cut(ends, 0.25, kind);
  } else cut(axes, 0, kind);
  const [, tall] = SHEETS[kind], room = eaves - frieze - y, counted = room / f.storeys;
  // the city counts those over the ground floor
  const storeys = counted > 2.7 && counted < 5.4 ? f.storeys : Math.max(0, Math.round(room / (tall * (0.97 + 0.08 * r(10)))));
  if (!storeys || f.blank || L < 1.4) {
    along(0, L, (a, b, i) => {
      const n = facing(i), p = (s: number, h: number) => { const [px, pz] = spot(s, i, 0); return [px, h, pz]; };
      quad([p(a, low - 0.7), p(a, topAt(a, i)), p(b, topAt(b, i)), p(b, low - 0.7)], n, wall);
    });
    return;
  }
  // the first floor is the highest, the uppermost the lowest
  const shares = Array.from({ length: storeys }, (_, k): number => (modern || storeys < 3 ? 1 : k === 0 ? 1.1 : k === storeys - 1 ? 0.86 : 1)), sum = shares.reduce((a, b) => a + b), first = y;
  const shift = (seed % 90) * 4;
  for (const s of sections) {
    const skin = skins.get(s.sheet)!, one = room / sum;
    let up = first;
    const storey = (n: number, number: number, count: number) => {
      band(skin, s.s0, s.s1, s.s0, s.s1, up, up + n * one, s.w, s.out, [number, count], wall, shift);
      up += n * one;
    };
    if (modern || storeys < 3) storey(sum, 0, storeys);
    else {
      storey(shares[0], 0, 1);
      for (let k = 1; k < storeys - 1; k++) storey(1, k === 1 ? 1 : 2 * k, 1);
      storey(shares[storeys - 1], 2 * storeys + 1, 1);
    }
    // the ground floor: shops, or windows, and a door
    if (first > low && street) {
      const dwelling = modern ? r(11) < 0.35 : r(11) < 0.45, wide = s.w < 2 ? 2 : 1, n = Math.max(1, Math.round(s.n / wide)), g = (s.s1 - s.s0) / n;
      const door = sections.length === 1 ? Math.floor(n * (0.3 + 0.4 * r(12))) : s.out > 0.4 ? n >> 1 : -1;
      const what = Array.from({ length: n }, (_, k) => (k === door ? 3 : dwelling ? 2 : hash(seed, 40 + k + 17 * s.s0) < 0.3 ? 1 : 0));
      for (let k = 0; k < n; ) {
        let e = k + 1;
        while (e < n && what[e] === what[k]) e++;
        band(street, s.s0, s.s1, s.s0 + k * g, s.s0 + e * g, low, first, g, s.out, [what[k], 1], foot, shift);
        k = e;
      }
    }
    // foot, frieze and the sides of what stands out
    const strip = (y0: number, y1: number | null, c: THREE.Color) => along(s.s0, s.s1, (a, b, i) => {
      const n = facing(i), p = (q: number, h: number) => { const [px, pz] = spot(q, i, s.out); return [px, h, pz]; };
      quad([p(a, y0), p(a, y1 ?? topAt(a, i)), p(b, y1 ?? topAt(b, i)), p(b, y0)], n, c);
    });
    strip(low - 0.8, low, foot);
    strip(up, null, wall);
    if (s.out) for (const [end, way] of [[s.s0, -1], [s.s1, 1]]) {
      const i = Math.max(0, at.findIndex((v) => v >= end - 0.01) - 1), n = facing(i), p = (o: number, h: number) => { const [px, pz] = spot(end, i, o); return [px, h, pz]; }, c = [p(0, low - 0.8), p(0, eaves), p(s.out, eaves), p(s.out, low - 0.8)];
      quad(way < 0 ? c : c.reverse(), [-n[2] * way, 0, n[0] * way], wall);
    }
    // up the slope of a gable no cornice runs
    if (!grand || Math.max(...top) - eaves > 1.6) continue;
    if (!modern && !f.stripped) mould([[0, -0.3], [0.17, -0.2], [0.19, 0], [0, 0.05]], s.s0, s.s1, first, s.out, trim);
    const deep = modern ? 0.28 + 0.2 * r(13) : 0.55 + 0.25 * r(13);
    const crown: Row[] = modern ? [[0, -0.2], [deep, -0.16], [deep, 0.04], [0, 0.08]] : [[0.05, -frieze + 0.1], [deep * 0.5, -0.36], [deep, -0.24], [deep + 0.05, 0.02], [0, 0.14]];
    mould(crown, s.s0, s.s1, null, s.out, trim);
    // an attic over the middle
    if (s.out > 0.4 && r(14) < 0.7) {
      const high = 1 + 0.7 * r(15);
      along(s.s0 + 0.3, s.s1 - 0.3, (a, b, i) => {
        const n = facing(i), p = (q: number, h: number, o: number) => { const [px, pz] = spot(q, i, o); return [px, h, pz]; };
        for (const [o, m, flip] of [[s.out - 0.1, n, false], [-0.3, n.map((v) => -v), true]] as const) {
          const c = [p(a, eaves, o), p(a, eaves + high, o), p(b, eaves + high, o), p(b, eaves, o)];
          quad(flip ? c.reverse() : c, [...m], wall);
        }
      });
      mould([[0, high - 0.14], [0.14, high - 0.08], [0.14, high + 0.06], [-0.45, high + 0.09]], s.s0 + 0.3, s.s1 - 0.3, eaves, s.out - 0.1, trim);
    }
  }
}

/** Where the lamps hang whose light falls on the first streets beyond the edge: over the roadway, every 26 metres. The posts are not drawn. */
export function lampsOver({ kerbs: [ax, az, bx, bz, y] }: Paved): Array<{ x: number; y: number; z: number }> {
  const out: Array<{ x: number; y: number; z: number }> = [];
  for (let i = 0; i < ax.length; i++) {
    const l = Math.hypot(bx[i] - ax[i], bz[i] - az[i]) || 1, x = (ax[i] + bx[i]) / 2 - ((bz[i] - az[i]) / l) * 3, z = (az[i] + bz[i]) / 2 + ((bx[i] - ax[i]) / l) * 3;
    if (out.every((o) => Math.hypot(o.x - x, o.z - z) > 26)) out.push({ x, y: y[i] + 7.6, z });
  }
  return out;
}

/** The ground close to the edge. */
export function buildPaving(g: Paved, surface: Surface): THREE.Mesh[] {
  const parts = new Map<string, Corners>(), UP = [0, 1, 0];
  const part = (name: string) => {
    let c = parts.get(name);
    if (!c) parts.set(name, (c = new Corners()));
    return c;
  };
  const { x, z, y, faces, kind } = g;
  for (let i = 0; i * 3 < faces.length; i++) {
    const [name, metres, light] = LAID[kind[i]], c = part(`surface-${name}`);
    for (let k = 0; k < 3; k++) {
      const p = faces[i * 3 + k];
      c.add(x[p], y[p], z[p], 0, 1, 0, x[p] / metres, -z[p] / metres, light, light, light);
    }
  }
  const curb = part('curbs'), [ax, az, bx, bz, ya, yb] = g.kerbs;
  let u = 0;
  for (let i = 0; i < ax.length; i++) {
    const l = Math.hypot(bx[i] - ax[i], bz[i] - az[i]) || 1, dx = (bx[i] - ax[i]) / l, dz = (bz[i] - az[i]) / l, inward = [dz, -dx], side = [-dz, 0, dx], slant = [-dz * 0.7, 0.7, dx * 0.7];
    const rows: Array<[number, number, number[], number]> = [[0, 0, side, -KERB], [0, KERB + 0.004, slant, 0], [0.2, KERB + 0.008, UP, 0.2]];
    const put = ([o, h, n, v]: (typeof rows)[number], end: 0 | 1) => curb.add((end ? bx[i] : ax[i]) + inward[0] * o, (end ? yb[i] : ya[i]) + h, (end ? bz[i] : az[i]) + inward[1] * o, n[0], n[1], n[2], u + end * l, v, 1, 1, 1);
    // further off the joint between its top and the pavement is not seen
    for (let k = 0; k < (i < g.close ? 2 : 1); k++) {
      const [p, q] = [rows[k], rows[k + 1]];
      put(p, 0), put(p, 1), put(q, 1), put(p, 0), put(q, 1), put(q, 0);
    }
    u += l;
  }
  const paint = part('paint'), white = new THREE.Color('#f2f0ea'), b = g.bars;
  for (let i = 0; i < b[0].length; i++) {
    const p = [0, 1, 2, 3].map((k) => [b[k * 2][i], b[8 + k][i] + 0.014, b[k * 2 + 1][i]]);
    const turn = (p[1][2] - p[0][2]) * (p[2][0] - p[0][0]) - (p[1][0] - p[0][0]) * (p[2][2] - p[0][2]);
    for (const k of turn > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) paint.add(p[k][0], p[k][1], p[k][2], 0, 1, 0, 0, 0, white.r, white.g, white.b);
  }
  return [...parts].flatMap(([name, c]) => {
    const mat = surface(name) ?? surface('surface-asphalt');
    if (!mat || !c.count) return [];
    return splitByGrid(c.geometry(false), SECTOR).map((sub) => {
      const m = new THREE.Mesh(sub, mat);
      Object.assign(m, { name: `beyond ${name}`, receiveShadow: true, frustumCulled: true, matrixAutoUpdate: false, matrixWorldAutoUpdate: false });
      return m;
    });
  });
}
