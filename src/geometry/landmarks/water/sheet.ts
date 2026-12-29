import * as THREE from 'three';
import earcut from 'earcut';
import { mark } from '../../../render/shading';
import type { Pt2 } from '../../../types';
import { offset, type Mat, type Part, type V3 } from '../../heroes/iconicKit';
import { noise } from './plan';

/** Water of a river or pond as a still picture of moving water: one small repeating picture of ripples and slow swells in the sheet itself. */

const N = 256;
/** metres one repeat covers */
const SPAN = 17;
let ripples: THREE.DataTexture | undefined;
/** slopes of forty waves that repeat; most run across the flow */
function rippled(): THREE.DataTexture {
  if (ripples) return ripples;
  const [sx, sy] = [new Float32Array(N * N), new Float32Array(N * N)];
  for (let w = 0; w < 44; w++) {
    const k = 3 + Math.floor(noise(w, 1) ** 1.6 * 38);
    const turn = noise(w, 2) * Math.PI * 2;
    const [fx, fy] = [Math.round(Math.cos(turn) * k), Math.round(Math.sin(turn) * k)];
    const high = 0.34 / Math.sqrt(4 + k);
    const [c1, s1] = [Math.cos((2 * Math.PI * fx) / N), Math.sin((2 * Math.PI * fx) / N)];
    const l = Math.hypot(fx, fy) || 1;
    for (let y = 0, i = 0; y < N; y++) {
      const a = (2 * Math.PI * fy * y) / N + noise(w, 3) * 7;
      let [c, s] = [Math.cos(a), Math.sin(a)];
      for (let x = 0; x < N; x++, i++) {
        // crests narrower than troughs
        const v = high * (c + 0.35 * (2 * c * c - 1));
        sx[i] += (v * fx) / l;
        sy[i] += (v * fy) / l;
        [c, s] = [c * c1 - s * s1, s * c1 + c * s1];
      }
    }
  }
  const px = new Uint8Array(N * N * 4);
  for (let i = 0; i < N * N; i++) {
    const n = 127 / Math.sqrt(1 + sx[i] ** 2 + sy[i] ** 2);
    px.set([128 - sx[i] * n, 128 - sy[i] * n, 128 + n, 255], i * 4);
  }
  ripples = new THREE.DataTexture(px, N, N, THREE.RGBAFormat);
  Object.assign(ripples, { name: 'river-ripples', wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, magFilter: THREE.LinearFilter, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 8, needsUpdate: true });
  return ripples;
}

const skins = new Map<number, THREE.MeshStandardMaterial>();
function skin(lively: number): THREE.MeshStandardMaterial {
  let m = skins.get(lively);
  if (m) return m;
  m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.16, metalness: 0, normalMap: rippled(), normalScale: new THREE.Vector2(lively, lively) });
  mark(m, 'G_CLEAN', 'G_NO_SNOW');
  skins.set(lively, m);
  return m;
}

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
  /** colours in the middle and at the shore */
  deep: string;
  shore: string;
  /** width of the strip along the shore */
  reach: number;
  lively: number;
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
  const [deep, shore, c] = [new THREE.Color(s.deep), new THREE.Color(s.shore), new THREE.Color()];
  const [pos, col, nor, uv] = [new Float32Array(pts.length * 3), new Float32Array(pts.length * 3), new Float32Array(pts.length * 3), new Float32Array(pts.length * 2)];
  const swell = (x: number, z: number, f: number, k: number) => Math.sin(x * f + 1.7 * Math.sin(z * f * 0.7 + k)) * Math.sin(z * f * 1.1 + k * 2 + 1.3 * Math.sin(x * f * 0.6));
  pts.forEach(([x, z], i) => {
    let d = Infinity;
    for (const [a, b] of edges) {
      const [u, v] = [b[0] - a[0], b[1] - a[1]];
      const t = Math.min(1, Math.max(0, ((x - a[0]) * u + (z - a[1]) * v) / (u * u + v * v || 1)));
      d = Math.min(d, (x - a[0] - u * t) ** 2 + (z - a[1] - v * t) ** 2);
    }
    const k = Math.max(0, 1 - Math.sqrt(d) / s.reach);
    c.copy(deep).lerp(shore, k * k).multiplyScalar(1 + 0.09 * swell(x, z, 0.071, 1) + 0.07 * swell(z, x, 0.19, 2));
    c.toArray(col, i * 3);
    pos.set([x, s.y(x, z), z], i * 3);
    const [sx, sz] = [0.02 * swell(x, z, 0.23, 3), 0.02 * swell(z, x, 0.27, 5)];
    nor.set([sx, 1, sz], i * 3);
    uv.set([x / SPAN, z / SPAN], i * 2);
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
  const mesh = new THREE.Mesh(g.toNonIndexed(), skin(s.lively));
  mesh.receiveShadow = true;
  return mesh;
}
