import * as THREE from 'three';
import type { CityData, Pt2 } from '../../../types';
import type { RoadsDetail, Tile } from '../../streets';
import { slopeHeight } from '../../terrain';
import { lift } from './level';
import file from './paving.json';
import { ENDS, high, local, low, O, world } from './plan';

/**
 * Carriageways, pavements and kerbs in the opening of the Hohe Brücke, those over the bridge and those below it. The surveyed records (bake/paving.py)
 * go through the builder of all other streets, each level by itself, so that asphalt, setts, kerbstones, gullies and leaves are the same as next to it;
 * then they are laid on the heights of their level.
 */
type Level = { surfaces: RoadsDetail['surfaces']; walls: number[] };
const LEVELS = file as unknown as { deck: Level; lower: Level };
/** the ground of a level over the datum, as groundHeight(); the kerbs reach into the streets around, which lie on the slope */
const deck = (u: number, v: number, x: number, z: number) => (u >= ENDS.west && u <= ENDS.east ? high(u, v) - 0.2 + lift(x, z) : slopeHeight(x, z));
const lower = (u: number, v: number, x: number, z: number) => (v >= ENDS.north && v <= ENDS.south ? low(u, v) - 0.2 + lift(x, z) : slopeHeight(x, z));
/** squares in which the ground is a plane, in metres of the bridge's own axes */
const CELL = 0.5;
/** two dashes of the middle line on the approach, after the aerial photograph */
const DASHES = [[10, 13], [15, 18]].map(([a, b]) => [...world(a, -1.5), ...world(b, -1.5), 0.1]);
const NAMES = { deck: ['Wipplingerstraße', 'Hohe Brücke'], lower: ['Tiefer Graben'] };

export const holdsBridge = (t: Tile): boolean => O[0] >= t[0] && O[1] >= t[1] && O[0] < t[2] && O[1] < t[3];

export async function buildCrossing(build: (detail: RoadsDetail, data: CityData, tile: Tile) => Promise<THREE.Group>, detail: RoadsDetail, data: CityData): Promise<THREE.Group> {
  const all = new THREE.Group();
  all.name = 'hohe-bruecke-paving';
  const around: Tile = [O[0] - 60, O[1] - 60, O[0] + 60, O[1] + 60];
  const near = ([x, z]: Pt2) => Math.hypot(x - O[0], z - O[1]) < 60;
  for (const name of ['deck', 'lower'] as const) {
    const { surfaces, walls } = LEVELS[name];
    const own: RoadsDetail = {
      roadY: detail.roadY, surfaces: surfaces.map((s) => tinted(s, detail)), walls, cuts: [], zebras: [], humps: [], laneLines: [], arrows: [], stopLines: [], trams: [], bike: [], bz: [], features: {},
      ...(name === 'deck' ? { orthoPaint: { white: DASHES, yellow: [] } } : {}),
    };
    const group = await build(own, { ...data, roads: data.roads.filter((r) => NAMES[name].includes(r.name)), buildings: data.buildings.filter((b) => b.outer.some(near)), trees: [] }, around);
    lay(group, name === 'deck' ? deck : lower);
    all.add(group);
  }
  return all;
}

/** a piece keeps the shade of the one it was cut from: that hangs on the first corner of the whole */
function tinted(s: RoadsDetail['surfaces'][number], { surfaces }: RoadsDetail): RoadsDetail['surfaces'][number] {
  const like = surfaces.find((q) => q[0] === s[0] && q[1] === s[1] && q[3] === s[3] && Math.hypot(q[4][0] - O[0], q[4][1] - O[1]) < 160);
  return like ? Object.assign([...s] as unknown as typeof s, { shade: [like[4][0], like[4][1]] }) : s;
}

function lay(group: THREE.Group, ground: (u: number, v: number, x: number, z: number) => number): void {
  const known = new Map<string, number>();
  const at = (i: number, j: number): number => {
    const k = `${i} ${j}`;
    let h = known.get(k);
    if (h === undefined) known.set(k, (h = ground(i * CELL, j * CELL, ...world(i * CELL, j * CELL))));
    return h;
  };
  const height = (x: number, z: number): number => {
    const [u, v] = local(x, z).map((c) => c / CELL), i = Math.floor(u + 1e-6), j = Math.floor(v + 1e-6), a = u - i, b = v - j;
    return a >= b ? at(i, j) * (1 - a) + at(i + 1, j) * (a - b) + at(i + 1, j + 1) * b : at(i, j) * (1 - b) + at(i, j + 1) * (b - a) + at(i + 1, j + 1) * a;
  };
  group.updateMatrixWorld(true);
  const m = new THREE.Matrix4();
  group.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    // the city's relief is not for these
    mesh.userData.level = true;
    const inst = o as THREE.InstancedMesh;
    if (inst.isInstancedMesh) {
      for (let i = 0; i < inst.count; i++) {
        inst.getMatrixAt(i, m);
        m.elements[13] += height(m.elements[12], m.elements[14]);
        inst.setMatrixAt(i, m);
      }
      inst.instanceMatrix.needsUpdate = true;
      inst.boundingSphere = inst.boundingBox = null;
      return;
    }
    mesh.geometry = split(mesh.geometry);
    const p = mesh.geometry.getAttribute('position');
    for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + height(p.getX(i), p.getZ(i)));
    mesh.geometry.computeBoundingSphere();
    mesh.geometry.computeBoundingBox();
  });
}

/** Cuts all triangles along the squares and their diagonals. */
function split(from: THREE.BufferGeometry): THREE.BufferGeometry {
  const g = from.index ? from.toNonIndexed() : from;
  const names = Object.keys(g.attributes), attrs = names.map((n) => g.getAttribute(n) as THREE.BufferAttribute);
  const out = attrs.map((): number[] => []);
  // a corner: place on the squares, then all its numbers
  type Corner = number[];
  const cut = (pieces: Corner[][], f: (c: Corner) => number): Corner[][] =>
    pieces.flatMap((piece) => {
      const w = piece.map(f), done: Corner[][] = [];
      let rest = piece, left = w;
      const last = Math.max(...w) - 1e-4;
      for (let k = Math.floor(Math.min(...w) + 1e-4) + 1; k < last && rest.length > 2; k++) {
        const below: Corner[] = [], above: Corner[] = [], high: number[] = [];
        rest.forEach((c, i) => {
          const n = (i + 1) % rest.length, da = left[i] - k, db = left[n] - k;
          if (da <= 1e-6) below.push(c);
          if (da >= -1e-6) above.push(c), high.push(left[i]);
          if ((da < -1e-6 && db > 1e-6) || (da > 1e-6 && db < -1e-6)) {
            const t = da / (da - db), mid = c.map((q, s) => q + (rest[n][s] - q) * t);
            below.push(mid);
            above.push(mid);
            high.push(k);
          }
        });
        if (below.length > 2) done.push(below);
        [rest, left] = [above, high];
      }
      return rest.length > 2 ? [...done, rest] : done;
    });
  const pos = attrs[names.indexOf('position')];
  for (let t = 0; t < pos.count; t += 3) {
    const corners = [0, 1, 2].map((k): Corner => {
      const [u, v] = local(pos.getX(t + k), pos.getZ(t + k));
      return [u / CELL, v / CELL, ...attrs.flatMap((a) => Array.from({ length: a.itemSize }, (_, s) => a.getComponent(t + k, s)))];
    });
    let pieces = [corners];
    for (const f of [(c: Corner) => c[0], (c: Corner) => c[1], (c: Corner) => c[0] - c[1]]) pieces = cut(pieces, f);
    for (const piece of pieces)
      for (let k = 2; k < piece.length; k++)
        for (const c of [piece[0], piece[k - 1], piece[k]]) {
          let o = 2;
          attrs.forEach((a, n) => { for (let s = 0; s < a.itemSize; s++) out[n].push(c[o++]); });
        }
  }
  const cutUp = new THREE.BufferGeometry();
  names.forEach((n, i) => cutUp.setAttribute(n, new THREE.Float32BufferAttribute(out[i], attrs[i].itemSize)));
  return cutUp;
}
