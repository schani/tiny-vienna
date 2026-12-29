import * as THREE from 'three';
import type { CityData, Pt2 } from '../../types';
import { drawn } from './hofburgSkins';
import { garland, shell } from './hofburgOrnament';
import { BIBLIOTHEK, FLOOR, HOFDURCHGANG, lengthOf, LEOPOLD, MICHAELERTOR, type Passage, REICHSKANZLEI, ROTUNDA, SCHWEIZERTOR } from './hofburgWays';
import { Part, partMaterials, partMeshes, STREET, type Tint } from './neueBurg';

/** Insides of the ways through the Hofburg, see hofburgWays.ts: the domed hall of the Michaelertor and the vaulted passages. */

type P3 = [number, number, number];

/** four corners, seen from `eye` whichever way round they come */
function face(p: Part, m: Tint, [a, b, c, d]: [P3, P3, P3, P3], eye: P3, light = 1) {
  const u = new THREE.Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2]), v = new THREE.Vector3(d[0] - b[0], d[1] - b[1], d[2] - b[2]);
  if (u.cross(v).dot(new THREE.Vector3(eye[0] - a[0], eye[1] - a[1], eye[2] - a[2])) > 0) p.quad(m, a, b, c, d, light);
  else p.quad(m, d, c, b, a, light);
}

interface Look {
  wall: Tint;
  vault: Tint;
  /** ribs, pilasters and mouldings */
  rib: Tint;
  /** metres between the ribs */
  bay: number;
  /** how many of the bays have a lantern: every nth */
  lamps?: number;
}

/** lantern on a rod from the crown of a vault at height `top` */
function lantern(p: Part, x: number, z: number, top: number, y: number, s = 1) {
  p.limb('iron', [x, top, z], [x, y + 0.75 * s, z], 0.02, 0.02, 6);
  p.lathe('iron', [[0.03, y + 0.78 * s], [0.22 * s, y + 0.6 * s], [0.24 * s, y + 0.56 * s]], x, z, 8);
  p.lathe('glass', [[0.13 * s, y], [0.2 * s, y + 0.56 * s]], x, z, 8);
  p.lathe('iron', [[0, y - 0.1 * s], [0.14 * s, y - 0.02], [0.14 * s, y + 0.02]], x, z, 8);
  for (let k = 0; k < 4; k++) {
    const [c, n] = [Math.cos(k * Math.PI / 2 + 0.785), Math.sin(k * Math.PI / 2 + 0.785)];
    p.limb('iron', [x + c * 0.14 * s, y, z + n * 0.14 * s], [x + c * 0.21 * s, y + 0.58 * s, z + n * 0.21 * s], 0.014, 0.014, 4);
  }
}

/** walls and barrel vault from z0 back to z1, the ribs across it */
function vault(p: Part, hw: number, spring: number, z0: number, z1: number, look: Look) {
  const n = 18, eye: P3 = [0, spring * 0.6, (z0 + z1) / 2], l = z0 - z1, bays = Math.max(1, Math.round(l / look.bay));
  for (const s of [-1, 1]) {
    face(p, look.wall, [[s * hw, STREET, z0], [s * hw, STREET, z1], [s * hw, spring, z1], [s * hw, spring, z0]], eye);
    face(p, look.rib, [[s * (hw - 0.05), STREET, z0], [s * (hw - 0.05), STREET, z1], [s * (hw - 0.05), 1.1, z1], [s * (hw - 0.05), 1.1, z0]], eye, 0.93);
    face(p, look.rib, [[s * (hw - 0.05), 1.1, z0], [s * (hw - 0.05), 1.1, z1], [s * hw, 1.1, z1], [s * hw, 1.1, z0]], [0, 4, eye[2]]);
    // moulding where the vault begins
    const w = (o: number) => s * (hw - o);
    face(p, look.rib, [[w(0), spring - 0.22, z0], [w(0), spring - 0.22, z1], [w(0.11), spring - 0.08, z1], [w(0.11), spring - 0.08, z0]], [0, 0, eye[2]], 0.9);
    face(p, look.rib, [[w(0.11), spring - 0.08, z0], [w(0.11), spring - 0.08, z1], [w(0.11), spring, z1], [w(0.11), spring, z0]], eye);
    face(p, look.rib, [[w(0.11), spring, z0], [w(0.11), spring, z1], [w(0), spring, z1], [w(0), spring, z0]], [0, 99, eye[2]]);
  }
  const at = (r: number, i: number): Pt2 => [Math.cos((Math.PI * i) / n) * r, spring + Math.sin((Math.PI * i) / n) * r];
  for (let i = 0; i < n; i++) {
    const [a, b] = [at(hw, i), at(hw, i + 1)], [na, nb] = [i, i + 1].map((k): P3 => [-Math.cos((Math.PI * k) / n), -Math.sin((Math.PI * k) / n), 0]);
    p.soft(look.vault, [...a, z1], [...a, z0], [...b, z0], na, na, nb);
    p.soft(look.vault, [...a, z1], [...b, z0], [...b, z1], na, nb, nb);
  }
  for (let k = 0; k <= bays; k++) {
    const [f, t] = [z0 - (l * k) / bays + (k === bays ? 0.5 : k ? 0.25 : 0), z0 - (l * k) / bays - (k === 0 ? 0.5 : k < bays ? 0.25 : 0)];
    for (const s of [-1, 1]) p.box(look.rib, Math.min(s * hw, s * (hw - 0.12)), Math.max(s * hw, s * (hw - 0.12)), STREET, spring, t, f, true);
    for (let i = 0; i < n; i++) {
      const [a, b, c, d] = [at(hw - 0.12, i), at(hw - 0.12, i + 1), at(hw, i + 1), at(hw, i)];
      face(p, look.rib, [[...a, t], [...a, f], [...b, f], [...b, t]], [0, spring, (f + t) / 2]);
      face(p, look.rib, [[...a, f], [...b, f], [...c, f], [...d, f]], [0, spring, f + 9], 0.96);
      face(p, look.rib, [[...a, t], [...b, t], [...c, t], [...d, t]], [0, spring, t - 9], 0.96);
    }
    if (look.lamps && k < bays && k % look.lamps === Math.floor(look.lamps / 2)) lantern(p, 0, (f + t) / 2 - l / bays / 2 - (k ? 0 : -0.25), spring + hw, spring + hw * 0.3, hw > 2 ? 1.5 : 1);
  }
}

/** stone frame round the end of a passage in a plain wall, front toward +z */
function portal(p: Part, m: Tint, hw: number, spring: number, z: number, back = -0.35) {
  p.arched(m, -hw - 0.45, hw + 0.45, STREET, spring + hw + 0.45, 0, hw - 0.12, spring, z + back, z + 0.12, 20);
  p.box(m, -hw - 0.5, hw + 0.5, spring + hw + 0.45, spring + hw + 0.62, z + back, z + 0.24);
  p.box(m, -0.2, 0.2, spring + hw - 0.14, spring + hw + 0.45, z, z + 0.2);
  for (const s of [-1, 1]) {
    p.box(m, s * (hw + 0.16) - 0.31, s * (hw + 0.16) + 0.31, spring - 0.16, spring, z, z + 0.19);
    p.box(m, s * (hw + 0.16) - 0.31, s * (hw + 0.16) + 0.31, STREET, 0.75, z, z + 0.17);
  }
}

/** Round hall, its middle at 0, the Michaelerplatz toward +z; `back` is where the way to In der Burg leaves. */
function rotunda(front: number, back: number): Part {
  const p = new Part(), { r: R, arch, niche } = ROTUNDA, TOP = 12.5, EYE: P3 = [0, 5, 0];
  /** direction by its turn from +z toward +x */
  const dir = (t: number): Pt2 => [Math.sin(t), Math.cos(t)];
  const q = Math.PI / 4, HALF = Math.PI / 2;
  const open = [
    ...[front, back].map((t) => ({ t, ...arch, deep: 0, end: true })),
    ...[HALF, -HALF].map((t) => ({ t: front + t, ...arch, deep: 0.8, end: false })),
    ...[1, 3, 5, 7].map((k) => ({ t: front + q * k, ...niche, deep: 0.9, end: false })),
  ].map((o) => ({ ...o, t: Math.atan2(Math.sin(o.t), Math.cos(o.t)), half: Math.asin(o.hw / R) }));
  const off = (a: number, b: number) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  const at = (t: number, y: number, r = R): P3 => [Math.sin(t) * r, y, Math.cos(t) * r];
  const inward = (t: number): P3 => [-Math.sin(t), 0, -Math.cos(t)];
  /** strip of the round wall between two heights that may differ from side to side */
  const strip = (m: Tint, a: number, b: number, [a0, a1]: Pt2, [b0, b1]: Pt2, r = R) => {
    const [na, nb] = [inward(a), inward(b)];
    p.soft(m, at(a, a0, r), at(b, b1, r), at(b, b0, r), na, nb, nb);
    p.soft(m, at(a, a0, r), at(a, a1, r), at(b, b1, r), na, na, nb);
  };
  /** ring that juts out into the room, its profile as [out, y] from below */
  const ring = (m: Tint, a: number, b: number, profile: Pt2[], n = Math.ceil(Math.abs(b - a) / 0.09)) => {
    for (let i = 0; i < n; i++) {
      const [u, v] = [a + ((b - a) * i) / n, a + ((b - a) * (i + 1)) / n];
      for (let k = 0; k + 1 < profile.length; k++) {
        const [[o0, y0], [o1, y1]] = [profile[k], profile[k + 1]];
        const c = at((u + v) / 2, (y0 + y1) / 2, R - (o0 + o1) / 2), d = inward((u + v) / 2), h = Math.hypot(o1 - o0, y1 - y0);
        // outward of the profile: into the room, and down where it widens
        const eye: P3 = [c[0] + (d[0] * (y1 - y0)) / h, c[1] - (o1 - o0) / h, c[2] + (d[2] * (y1 - y0)) / h];
        face(p, m, [at(u, y0, R - o0), at(v, y0, R - o0), at(v, y1, R - o1), at(u, y1, R - o1)], eye, o1 > o0 ? 0.88 : 1);
      }
    }
  };

  // wall with its openings
  const cuts = [...open.flatMap((o) => Array.from({ length: 25 }, (_, i) => o.t - o.half + (o.half * i) / 12)), ...Array.from({ length: 72 }, (_, i) => -Math.PI + (i * Math.PI) / 36)]
    .map((t) => Math.atan2(Math.sin(t), Math.cos(t))).sort((a, b) => a - b).filter((t, i, l) => !i || t - l[i - 1] > 1e-4);
  cuts.forEach((a, i) => {
    const b = i + 1 < cuts.length ? cuts[i + 1] : cuts[0] + 2 * Math.PI, o = open.find((e) => Math.abs(off((a + b) / 2, e.t)) < e.half);
    const low = (t: number) => (o ? o.spring + Math.sqrt(Math.max(0, o.hw * o.hw - (Math.sin(off(t, o.t)) * R) ** 2)) : STREET);
    strip('lining', a, b, [low(a), TOP], [low(b), TOP]);
  });

  for (const { t, hw, spring, deep, end } of open) {
    // straight reveal, in a frame whose +z points out of the hall
    const f = new Part(), z0 = Math.sqrt(R * R - hw * hw) - 0.02, z1 = R + (end ? 0.35 : deep), n = 20;
    const eye: P3 = [0, spring, z0];
    for (const s of [-1, 1]) face(f, 'chalk', [[s * hw, STREET, z0], [s * hw, STREET, z1], [s * hw, spring, z1], [s * hw, spring, z0]], eye);
    const on = (k: number, r = hw): Pt2 => [Math.cos((Math.PI * k) / n) * r, spring + Math.sin((Math.PI * k) / n) * r];
    const zAt = (x: number) => Math.sqrt(Math.max(0, R * R - x * x)) - 0.02;
    for (let k = 0; k < n; k++) {
      const [a, b] = [on(k), on(k + 1)];
      face(f, 'chalk', [[...a, zAt(a[0])], [...a, z1], [...b, z1], [...b, zAt(b[0])]], eye, 0.95);
      // moulding round the arch
      const [c, d] = [on(k, hw + 0.42), on(k + 1, hw + 0.42)], near = (x: number) => zAt(x) - 0.14;
      face(f, 'white', [[...a, near(a[0])], [...b, near(b[0])], [...d, near(d[0])], [...c, near(c[0])]], [0, spring, 0]);
      face(f, 'white', [[...a, near(a[0])], [...a, zAt(a[0]) + 0.02], [...b, zAt(b[0]) + 0.02], [...b, near(b[0])]], eye);
      face(f, 'creamShade', [[...c, near(c[0])], [...c, zAt(c[0]) + 0.05], [...d, zAt(d[0]) + 0.05], [...d, near(d[0])]], [c[0] * 9, spring + 60, 0]);
    }
    if (end) {
      // what is left between the arch and the way that comes in here
      const g = new Part(), toHall = t === front;
      if (toHall) f.arched('lining', -hw - 0.4, hw + 0.4, STREET, 13, 0, hw, spring, R + 0.1, z1, 24);
      else {
        g.arched('lining', -hw - 0.2, hw + 0.2, STREET, spring + hw + 0.3, 0, REICHSKANZLEI.hw - 0.12, spring, -0.3, 0, 24);
        f.add(g, 0, 0, z1 - 0.3, Math.PI);
      }
    } else {
      // blind arch: a door, over it a window or a shell
      const g = new Part(), big = hw > 2, w = big ? 1.35 : 0.9, h = big ? 6 : 4.4;
      g.pane('lining', 0, hw, STREET, spring, 0);
      g.quad('oak', [-w, STREET, 0.05], [w, STREET, 0.05], [w, h, 0.05], [-w, h, 0.05]);
      for (const s of [-1, 1]) {
        g.box('white', s * (w + 0.16) - 0.16, s * (w + 0.16) + 0.16, STREET, h, 0, 0.16);
        for (const [y0, y1] of [[2.4, 3.2], [3.4, h - 0.2]]) g.box('oak', (s * w) / 2 - w * 0.34, (s * w) / 2 + w * 0.34, y0, y1, 0, 0.1, false, 0.86);
      }
      g.box('sash', -0.03, 0.03, STREET, h, 0, 0.12);
      g.box('white', -w - 0.42, w + 0.42, h, h + 0.3, 0, 0.3);
      if (big) {
        g.box('white', -hw, hw, spring - 0.25, spring, 0, 0.25);
        g.pane('glass', 0, hw - 0.5, spring, spring, 0.05, 20);
        g.arc('white', 0, spring, hw - 0.5, hw - 0.25, 0, 0.14, 0, Math.PI, 20);
        for (let k = 1; k < 8; k++) g.limb('sash', [0, spring, 0.09], [Math.cos((Math.PI * k) / 8) * (hw - 0.5), spring + Math.sin((Math.PI * k) / 8) * (hw - 0.5), 0.09], 0.035, 0.03, 4);
        for (const r of [0.8, 1.75]) g.arc('sash', 0, spring, r - 0.04, r + 0.04, 0.05, 0.12, 0, Math.PI, 20);
      } else g.strands('white', [...shell(0, spring + 0.3, 0.12, 0.7, 9), ...garland(0, spring + 0.1, 1.05, 0.06, 0.08, 0.25, Math.PI - 0.25, 11)]);
      f.add(g, 0, 0, z1, Math.PI);
    }
    p.add(f, 0, 0, 0, t);
  }

  // between the great arches: columns of red marble, an entablature on them
  for (const k of [1, 3, 5, 7]) {
    const mid = front + q * k, w = q - Math.asin(arch.hw / R) - 0.062;
    ring('white', mid - w, mid + w, [[0, 8.45], [0.16, 8.5], [0.2, 8.75], [0.2, 9], [0.36, 9.1], [0.42, 9.24], [0, 9.3]]);
    for (const s of [-1, 1]) {
      const t = mid + s * (w - 0.075), [x, , z] = at(t, 0, R - 0.32), g = new Part();
      g.box('white', -0.44, 0.44, STREET, 3, -0.4, 0.5);
      g.box('white', -0.5, 0.5, 3, 3.16, -0.4, 0.56);
      g.lathe('white', [[0.41, 3.16], [0.42, 3.26], [0.34, 3.36], [0.33, 3.42]], 0, 0.02, 20);
      g.lathe('marble', [[0.315, 3.42], [0.315, 5.2], [0.27, 7.68]], 0, 0.02, 20);
      g.capital(0, 0.02, 7.66, 8.45, 0.3);
      p.add(g, x, 0, z, t + Math.PI);
    }
  }
  // trophies in the spandrels, as far as a garland says so
  for (const k of [1, 3, 5, 7]) {
    const g = new Part(), t = front + q * k;
    g.strands('chalk', [...shell(0, 11.2, 0.12, 0.75, 9), ...garland(0, 11.4, 1.35, 0.06, 0.13, Math.PI + 0.35, 2 * Math.PI - 0.35, 13)]);
    const [x, , z] = at(t, 0, R - 0.02);
    p.add(g, x, 0, z, t + Math.PI);
  }
  ring('white', -Math.PI, Math.PI, [[0, TOP - 0.5], [0.12, TOP - 0.45], [0.12, TOP - 0.15], [0.3, TOP], [0.62, TOP + 0.2], [0.66, TOP + 0.42], [0, TOP + 0.5]], 72);

  // coffered dome with a lit eye
  const D0 = TOP + 0.45, DH = 8.6, r0 = R, eyeR = 1.5, end = Math.acos(eyeR / r0), up = (a: number): Pt2 => [Math.cos(a) * r0, D0 + Math.sin(a) * DH];
  const N = 72, rows = 24;
  for (let j = 0; j < rows; j++) {
    const [[ra, ya], [rb, yb]] = [up((end * j) / rows), up((end * (j + 1)) / rows)];
    for (let i = 0; i < N; i++) {
      const [u, v] = [(i * 2 * Math.PI) / N, ((i + 1) * 2 * Math.PI) / N], field = i % 3 && j % 4 && j < 20;
      const n = (t: number, a: number): P3 => { const [c, h] = [Math.cos(a) / r0, Math.sin(a) / DH], l = Math.hypot(c, h); return [(-Math.sin(t) * c) / l, -h / l, (-Math.cos(t) * c) / l]; };
      const [a, b] = [(end * j) / rows, (end * (j + 1)) / rows], m: Tint = field ? 'creamShade' : j >= 20 && j < 22 ? 'white' : 'lining';
      p.soft(m, at(u, ya, ra), at(v, yb, rb), at(v, ya, ra), n(u, a), n(v, b), n(v, a));
      p.soft(m, at(u, ya, ra), at(u, yb, rb), at(v, yb, rb), n(u, a), n(u, b), n(v, b));
    }
  }
  const top = up(end)[1];
  for (let i = 0; i < 24; i++) {
    const [u, v] = [(i * Math.PI) / 12, ((i + 1) * Math.PI) / 12];
    face(p, 'white', [at(u, top, eyeR), at(v, top, eyeR), at(v, top + 1, eyeR), at(u, top + 1, eyeR)], [0, top, 0]);
    face(p, 'white', [at(u, top + 1, eyeR), at(v, top + 1, eyeR), at(v, top + 1, 0), at(u, top + 1, 0)], EYE);
  }
  // the great lantern in the middle
  p.limb('iron', [0, top + 1, 0], [0, 9.4, 0], 0.035, 0.035, 6);
  lantern(p, 0, 0, 9.6, 7.4, 2.4);
  return p;
}

/** Paving: granite setts, a strip of flags along either side. It lies on the ground, not on the building. */
function paving(): { add(ring: Pt2[], along: number): void; mesh(): THREE.Mesh } {
  const pos: number[] = [], uv: number[] = [];
  return {
    add(ring, along) {
      const [c, s] = [Math.cos(along), Math.sin(along)];
      for (const t of THREE.ShapeUtils.triangulateShape(ring.map(([x, z]) => new THREE.Vector2(x, z)), [])) {
        const [a, b, d] = t.map((i) => ring[i]), up = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]) < 0;
        for (const [x, z] of up ? [a, b, d] : [a, d, b]) pos.push(x, FLOOR, z), uv.push(x * c + z * s, z * c - x * s);
      }
    },
    mesh() {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.computeVertexNormals();
      g.setAttribute('aBld', new THREE.BufferAttribute(new Float32Array(pos.length / 3), 1));
      const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: setts(), roughness: 0.82 }));
      m.receiveShadow = true;
      m.name = 'hofburg-setts';
      return m;
    },
  };
}
const setts = () => drawn(512, 512, (c) => {
  const chance = (n: number) => { const s = Math.sin(n * 91.7 + 3.1) * 43758.5453; return s - Math.floor(s); };
  c.fillStyle = '#6d6961';
  c.fillRect(0, 0, 512, 512);
  // 12 rows of 8 on two metres
  const [h, w] = [512 / 12, 64];
  for (let j = 0; j < 12; j++) for (let i = -1; i < 9; i++) {
    const k = j * 8 + ((i + 8) % 8), v = 142 + chance(k) * 34, x = i * w + (j % 2 ? w / 2 : 0);
    c.fillStyle = `rgb(${v},${v - 3},${v - 10})`;
    c.beginPath();
    c.roundRect(x + 2.5, j * h + 2.5, w - 5, h - 5, 6);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,0.10)';
    c.fillRect(x + 7, j * h + 5, w - 14, 5);
  }
}, 2, 2);

export function buildHofburgPassages(data: CityData, emissive: THREE.MeshStandardMaterial[]): THREE.Group {
  const g = new THREE.Group(), mats = partMaterials(), floor = paving();
  g.name = 'hofburg-passages';
  emissive.push(mats.glass);
  /** puts a part with its +z out of the arch at `a` */
  const put = (part: Part, { a, b }: Passage, id: string) => {
    const world = new Part();
    world.add(part, a[0], 0, a[1], Math.atan2(a[0] - b[0], a[1] - b[1]));
    g.add(...partMeshes(world, mats, data.buildings.findIndex((e) => e.id === id)));
  };
  const pave = (p: Passage, before: number, after: number) => {
    const l = lengthOf(p), d = [(p.b[0] - p.a[0]) / l, (p.b[1] - p.a[1]) / l], at = (t: number, s: number): Pt2 => [p.a[0] + d[0] * t - d[1] * s, p.a[1] + d[1] * t + d[0] * s];
    floor.add([at(-before, -p.hw), at(-before, p.hw), at(l + after, p.hw), at(l + after, -p.hw)], Math.atan2(d[1], d[0]) + Math.PI / 2);
  };

  // Michaelertor: hall behind the gate, dome, way to In der Burg
  {
    const p = new Part(), l = lengthOf(MICHAELERTOR);
    vault(p, MICHAELERTOR.hw, MICHAELERTOR.spring, -2.2, -l, { wall: 'lining', vault: 'creamShade', rib: 'chalk', bay: 5 });
    lantern(p, 0, -6.6, MICHAELERTOR.spring + MICHAELERTOR.hw, 8.4, 1.9);
    put(p, MICHAELERTOR, 'w1108356918');
    const { c } = ROTUNDA, turn = ({ a }: Passage) => Math.atan2(a[0] - c[0], a[1] - c[1]), world = new Part();
    world.add(rotunda(turn(MICHAELERTOR), turn(REICHSKANZLEI)), c[0], 0, c[1]);
    g.add(...partMeshes(world, mats, data.buildings.findIndex((e) => e.id === 'w1108356918')));
    const k = new Part();
    vault(k, REICHSKANZLEI.hw, REICHSKANZLEI.spring, -0.1, -lengthOf(REICHSKANZLEI), { wall: 'lining', vault: 'chalk', rib: 'white', bay: 4.6, lamps: 2 });
    put(k, REICHSKANZLEI, 'w1108356919');
    pave(MICHAELERTOR, 0.3, 1.1);
    pave(REICHSKANZLEI, 0.5, 1.1);
    floor.add(Array.from({ length: 48 }, (_, i): Pt2 => [c[0] + Math.sin((i * Math.PI) / 24) * (ROTUNDA.r + 0.05), c[1] + Math.cos((i * Math.PI) / 24) * (ROTUNDA.r + 0.05)]), turn(MICHAELERTOR));
  }
  // Leopoldinischer Trakt: the fronts have arches of their own
  for (const way of LEOPOLD) {
    const p = new Part();
    vault(p, way.hw, way.spring, -0.1, -lengthOf(way) + 0.1, { wall: 'chalk', vault: 'white', rib: 'chalk', bay: 5.4, lamps: 2 });
    put(p, way, 'w1105055550');
    pave(way, 0.5, 0.5);
  }
  // Schweizertor, and from its yard to the Josefsplatz
  for (const [way, id, look, from, ends] of [
    [SCHWEIZERTOR, 'w293340846', { wall: 'putty', vault: 'chalk', rib: 'gateRed', bay: 4.4, lamps: 3 }, -0.7, [false, true]],
    [HOFDURCHGANG, 'w293340846', { wall: 'chalk', vault: 'white', rib: 'putty', bay: 5.1, lamps: 2 }, 0, [true, true]],
    [BIBLIOTHEK, 'w293340845', { wall: 'chalk', vault: 'white', rib: 'putty', bay: 4.8, lamps: 3 }, 0, [true, true]],
  ] as Array<[Passage, string, Look, number, [boolean, boolean]]>) {
    const p = new Part(), l = lengthOf(way);
    vault(p, way.hw, way.spring, from, -l, look);
    if (ends[0]) portal(p, 'sandLight', way.hw, way.spring, 0);
    if (ends[1]) {
      const far = new Part();
      portal(far, 'sandLight', way.hw, way.spring, 0);
      p.add(far, 0, 0, -l, Math.PI);
    }
    put(p, way, id);
    pave(way, 0.4, 0.4);
  }
  g.add(floor.mesh());
  return g;
}
