import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Pt2 } from '../types';
import { mottle, smooth } from './streetTextures';

/** Garage ramp from scripts/ramps.py: outline and centre line, street level first, mouth last. */
export interface Ramp {
  name: string;
  depth: number;
  floor: 'concrete' | 'asphalt';
  /** colour of painted walls */
  wall?: string;
  ring: number[];
  path: number[];
}

const STREET = 0.2;
const RIM = 0.34;
const HEADROOM = 2.2;
const pairs = (f: number[]): Pt2[] => Array.from({ length: f.length >> 1 }, (_, i) => [f[i * 2], f[i * 2 + 1]]);

/** Distance along the line of the point nearest to (x, z), and the line's length. */
function along(path: Pt2[], x: number, z: number): [number, number] {
  let best = Infinity,
    at = 0,
    len = 0;
  for (let i = 1; i < path.length; i++) {
    const [ax, az] = path[i - 1];
    const dx = path[i][0] - ax,
      dz = path[i][1] - az;
    const L = Math.hypot(dx, dz);
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (L * L || 1)));
    const d = Math.hypot(ax + dx * t - x, az + dz * t - z);
    if (d < best) [best, at] = [d, len + L * t];
    len += L;
  }
  return [at, len];
}

/** Floor level of the ramp at (x, z): eased at the kerb, then an even slope. */
export function rampFloor(r: Ramp, x: number, z: number): number {
  const [s, len] = along(pairs(r.path), x, z);
  const t = s / len;
  return STREET - r.depth * (t < 0.2 ? 2.5 * t * t * 1.111 : (t - 0.1) * 1.111);
}

const inRing = (x: number, z: number, p: Pt2[]) => {
  let c = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++)
    if (p[i][1] > z !== p[j][1] > z && x < ((p[j][0] - p[i][0]) * (z - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) c = !c;
  return c;
};
export const rampAt = (ramps: Ramp[], x: number, z: number) => ramps.find((r) => inRing(x, z, pairs(r.ring)));

/** Ribbed concrete or plain asphalt; u across the lane, v along it, in metres. */
function floorTexture(kind: Ramp['floor']): THREE.CanvasTexture {
  const S = 256;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d')!;
  g.fillStyle = kind === 'concrete' ? '#a5a096' : '#6d6c6a';
  g.fillRect(0, 0, S, S);
  if (kind === 'concrete')
    for (let y = 0; y < S; y += 16) {
      const rib = g.createLinearGradient(0, y, 0, y + 16);
      for (const [at, a] of [[0, 0], [0.55, 0], [0.7, 0.3], [0.85, 0.3], [1, 0]]) rib.addColorStop(at, `rgba(70,66,58,${a})`);
      g.fillStyle = rib;
      g.fillRect(0, y, S, 16);
    }
  mottle(g, false, 1, 0.1);
  mottle(g, true, 1, 0.12);
  return smooth(c);
}

export function buildRamps(ramps: Ramp[]): THREE.Group {
  const group = new THREE.Group();
  group.name = 'garage-ramps';
  const walls = new Map<string, { pos: number[] }>();
  const mouth = { pos: [] as number[] };
  const lamp = { pos: [] as number[] };
  const bars: THREE.BufferGeometry[] = [];
  const kerbs: THREE.BufferGeometry[] = [];
  const quad = (o: { pos: number[] }, a: Pt2, b: Pt2, a0: number, a1: number, b0: number, b1: number) =>
    o.pos.push(a[0], a1, a[1], a[0], a0, a[1], b[0], b0, b[1], a[0], a1, a[1], b[0], b0, b[1], b[0], b1, b[1]);
  const box = (list: THREE.BufferGeometry[], x: number, y: number, z: number, l: number, h: number, w: number, yaw: number) =>
    list.push(new THREE.BoxGeometry(l, h, w).rotateY(yaw).translate(x, y, z));

  for (const r of ramps) {
    const tone = r.wall ?? '#b3aea3';
    const wall = walls.get(tone) ?? { pos: [] };
    walls.set(tone, wall);
    const ring = pairs(r.ring),
      path = pairs(r.path);
    // floor: cross-sections of the outline at right angles to the lane
    const [, len] = along(path, ...path[0]);
    const pos: number[] = [],
      uv: number[] = [];
    let last: [Pt2, Pt2, number, number] | null = null;
    const n = Math.ceil(len / 0.5);
    for (let i = 0; i <= n; i++) {
      let s = (len - 0.04) * (i / n) + 0.02;
      let k = 1;
      const seg = () => Math.hypot(path[k][0] - path[k - 1][0], path[k][1] - path[k - 1][1]);
      while (k < path.length - 1 && s > seg()) s -= seg(), k++;
      const L = seg();
      const dx = (path[k][0] - path[k - 1][0]) / L,
        dz = (path[k][1] - path[k - 1][1]) / L;
      const x = path[k - 1][0] + dx * s,
        z = path[k - 1][1] + dz * s;
      const side = (sg: number): Pt2 => {
        let d = 0.1;
        while (d < 9 && inRing(x - dz * sg * d, z + dx * sg * d, ring)) d += 0.1;
        return [x - dz * sg * (d + 0.1), z + dx * sg * (d + 0.1)];
      };
      const cut: [Pt2, Pt2, number, number] = [side(-1), side(1), rampFloor(r, x, z), (len * i) / n];
      if (last) {
        const [a, b, y0, v0] = last,
          [c, d, y1, v1] = cut;
        for (const [p, y, u, v] of [[a, y0, 0, v0], [d, y1, 1, v1], [c, y1, 0, v1], [a, y0, 0, v0], [b, y0, 1, v0], [d, y1, 1, v1]] as Array<[Pt2, number, number, number]>) {
          pos.push(p[0], y, p[1]);
          uv.push(u, v / 1.6);
        }
      }
      last = cut;
    }
    const fg = new THREE.BufferGeometry();
    fg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    fg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    fg.computeVertexNormals();
    const floor = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ map: floorTexture(r.floor), roughness: 0.95, side: THREE.DoubleSide }));
    floor.receiveShadow = true;
    group.add(floor);

    // walls, kerb and railing round the pit, open where the lane leaves the street
    let acc = 0;
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length];
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const m = Math.max(1, Math.ceil(L / 0.6));
      const at = (t: number): Pt2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      const yaw = -Math.atan2(b[1] - a[1], b[0] - a[0]);
      for (let j = 0; j < m; j++) {
        const p = at(j / m),
          q = at((j + 1) / m);
        const mid = at((j + 0.5) / m);
        const [s] = along(path, ...mid);
        if (s < 0.05) continue;
        const [fp, fq] = [rampFloor(r, ...p), rampFloor(r, ...q)];
        const end = path[path.length - 1];
        if (s > len - 0.05 || (s > len - 1.2 && Math.hypot(mid[0] - end[0], mid[1] - end[1]) < 1.6)) {
          quad(mouth, p, q, fp - 0.3, fp + HEADROOM, fq - 0.3, fq + HEADROOM);
          quad(lamp, at((j + 0.2) / m), at((j + 0.8) / m), fp + HEADROOM - 0.28, fp + HEADROOM - 0.12, fq + HEADROOM - 0.28, fq + HEADROOM - 0.12);
          quad(wall, p, q, fp + HEADROOM, RIM, fq + HEADROOM, RIM);
        } else quad(wall, p, q, fp - 0.3, RIM, fq - 0.3, RIM);
        const w = L / m;
        box(kerbs, mid[0], RIM + 0.08, mid[1], w + 0.12, 0.2, 0.3, yaw);
        for (const y of [0.32, 1.12]) bars.push(new THREE.CylinderGeometry(0.028, 0.028, w + 0.04, 6, 1, true).rotateZ(Math.PI / 2).rotateY(yaw).translate(mid[0], RIM + y, mid[1]));
        for (; acc < w; acc += 0.45) {
          const [x, z] = at((j + acc / w) / m);
          bars.push(new THREE.CylinderGeometry(0.02, 0.02, 0.84, 5, 1, true).translate(x, RIM + 0.7, z));
        }
        acc -= w;
      }
    });
  }

  const mesh = (o: { pos: number[] }, mat: THREE.Material, lift = 0) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(o.pos, 3));
    g.computeVertexNormals();
    const msh = new THREE.Mesh(g, mat);
    msh.renderOrder = lift;
    msh.receiveShadow = true;
    group.add(msh);
  };
  for (const [color, wall] of walls) mesh(wall, new THREE.MeshStandardMaterial({ color, roughness: 0.95, side: THREE.DoubleSide }));
  mesh(mouth, new THREE.MeshBasicMaterial({ color: '#1a1b1e', side: THREE.DoubleSide }));
  mesh(lamp, new THREE.MeshBasicMaterial({ color: '#ffe3a6', side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  for (const [list, color] of [[bars, '#6f7476'], [kerbs, '#bdb8ad']] as Array<[THREE.BufferGeometry[], string]>) {
    if (!list.length) continue;
    const msh = new THREE.Mesh(mergeGeometries(list), new THREE.MeshStandardMaterial({ color, roughness: 0.7 }));
    msh.castShadow = msh.receiveShadow = true;
    group.add(msh);
  }
  return group;
}
