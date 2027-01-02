import { copyMaterial } from '../../../render/copyMaterial';
import * as THREE from 'three';
import earcut from 'earcut';
import { mark } from '../../../render/shading';
import type { Pt2 } from '../../../types';
import { offset, type Mat, type Part, type V3 } from '../../heroes/iconicKit';
import { along } from './plan';

const skin = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.16 });
mark(skin, 'G_CLEAN', 'G_NO_SNOW', 'G_WATER', 'G_RIVER');

const pond = copyMaterial(skin);
pond.defines = { ...skin.defines, G_POND: '' };
const stream = copyMaterial(skin);
stream.defines = { ...skin.defines, G_STREAM: '' };

/** dark strip under the water's edge: closes the hair cracks to the shore */
export function bed(p: Part, rings: Pt2[][], y: (x: number, z: number) => number, m: Mat) {
  for (const r of rings) {
    const [o, i] = [offset(r, 0.3, true), offset(r, -0.3, true)];
    const at = ([x, z]: Pt2): V3 => [x, y(x, z) - 0.1, z];
    r.forEach((_, k) => { const n = (k + 1) % r.length; p.up(m, at(o[k]), at(o[n]), at(i[n])); p.up(m, at(o[k]), at(i[n]), at(i[k])); });
  }
}

export interface Sheet {
  rings: Pt2[][];
  y: (x: number, z: number) => number;
  /** Survey axis in downstream order. No axis for a pond. */
  axis?: Pt2[];
  piers?: Pt2[][];
  canal?: boolean;
  margins?: (x: number, z: number) => Pt2;
  /** longest edge of a triangle */
  cell: number;
}
export function sheet(s: Sheet): THREE.Mesh {
  const pts = s.rings.flat();
  const starts: number[] = [];
  let n = s.rings[0].length;
  for (const h of s.rings.slice(1)) {
    starts.push(n);
    n += h.length;
  }
  let tris = earcut(pts.flat(), starts);
  const mids = new Map<number, number>();
  const long = (a: number, b: number) => (pts[a][0] - pts[b][0]) ** 2 + (pts[a][1] - pts[b][1]) ** 2 > s.cell ** 2;
  const mid = (a: number, b: number): number => {
    if (!long(a, b)) return -1;
    const key = Math.min(a, b) * 1e6 + Math.max(a, b);
    let m = mids.get(key);
    if (m === undefined) mids.set(key, (m = pts.push([(pts[a][0] + pts[b][0]) / 2, (pts[a][1] + pts[b][1]) / 2]) - 1));
    return m;
  };
  // an edge is halved or not by its length alone, so neighbours agree
  for (let again = true, k = 0; again && k < 9; k++) {
    again = false;
    const next: number[] = [];
    for (let i = 0; i < tris.length; i += 3) {
      const [a, b, c] = [tris[i], tris[i + 1], tris[i + 2]];
      const [p, q, r] = [mid(a, b), mid(b, c), mid(c, a)];
      const cut = (p >= 0 ? 1 : 0) + (q >= 0 ? 1 : 0) + (r >= 0 ? 1 : 0);
      if (!cut) next.push(a, b, c);
      else {
        again = true;
        if (cut === 3) next.push(a, p, r, p, b, q, r, q, c, p, q, r);
        else {
          const o = [a, ...(p >= 0 ? [p] : []), b, ...(q >= 0 ? [q] : []), c, ...(r >= 0 ? [r] : [])];
          // fan from a point on an edge, so that no corner is flat
          const from = o.findIndex((v) => v === Math.max(p, q, r));
          for (let j = 1; j + 1 < o.length; j++) next.push(o[from], o[(from + j) % o.length], o[(from + j + 1) % o.length]);
        }
      }
    }
    tris = next;
  }
  const edges: Array<[Pt2, Pt2]> = s.rings.flatMap((r) => r.map((a, i): [Pt2, Pt2] => [a, r[(i + 1) % r.length]]));
  const piers = (s.piers ?? []).map((r) => r.reduce<Pt2>((m, p) => [m[0] + p[0] / r.length, m[1] + p[1] / r.length], [0, 0]));
  const [pos, col, nor, uv] = [new Float32Array(pts.length * 3), new Float32Array(pts.length * 3), new Float32Array(pts.length * 3), new Float32Array(pts.length * 2)];
  pts.forEach(([x, z], i) => {
    let d = Infinity;
    for (const [a, b] of edges) {
      const [u, v] = [b[0] - a[0], b[1] - a[1]];
      const t = Math.min(1, Math.max(0, ((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v || 1)));
      d = Math.min(d, (x - a[0] - u * t) ** 2 + (z - a[1] - v * t) ** 2);
    }
    const bank = Math.sqrt(d);
    // The narrow channel upstream spreads into canal backwater below
    // Stubenbrücke. Estimate optical depth, not a surveyed sounding.
    const shallow = s.axis && !s.canal ? THREE.MathUtils.smoothstep(z, -390, -160) : 0;
    const depth = s.canal ? 3 : s.axis ? (1 - shallow) * 1.6 + 0.07 + Math.min(bank, 2) * 0.075 : 0.22 + Math.min(bank, 5) * 0.24;
    let u = 0, v = 0, wake = 0;
    if (s.axis) {
      const j = Math.min(s.axis.length - 2, Math.floor(along(s.axis, x, z)));
      u = s.axis[j + 1][0] - s.axis[j][0];
      v = s.axis[j + 1][1] - s.axis[j][1];
      const length = Math.hypot(u, v) || 1;
      u /= length; v /= length;
      for (const [px, pz] of piers) {
        const down = (x - px) * u + (z - pz) * v, across = (x - px) * v - (z - pz) * u;
        if (down > 0) wake = Math.max(wake, Math.exp(-down / 13 - (across / (2 + down * 0.16)) ** 2));
      }
      const speed = s.canal ? 0.79 : 0.11 + shallow * 0.54;
      u *= speed; v *= speed;
    }
    col.set([0.5 + 0.5 * u, 0.5 + 0.5 * v, wake], i * 3);
    pos.set([x, s.y(x, z), z], i * 3);
    nor.set([0, 1, 0], i * 3);
    uv.set(s.margins ? s.margins(x, z) : [bank, depth], i * 2);
  });
  for (let i = 0; i < tris.length; i += 3) {
    const [a, b, d] = [pts[tris[i]], pts[tris[i + 1]], pts[tris[i + 2]]];
    if ((b[1] - a[1]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[1] - a[1]) < 0) [tris[i + 1], tris[i + 2]] = [tris[i + 2], tris[i + 1]];
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(tris);
  // the kit's meshes have no index either; they are joined by surface
  const mesh = new THREE.Mesh(g.toNonIndexed(), s.margins ? stream : s.axis ? skin : pond);
  mesh.receiveShadow = true;
  return mesh;
}
