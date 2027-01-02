import { copyMaterial } from '../../render/copyMaterial';
import { apse, chain, pier, sidePortal, trophy } from './michaelerHall';
import { cupola } from './michaelerkuppel';
import * as THREE from 'three';
import type { GridLamp } from '../../render/lightGrid';
import type { CityData, Pt2 } from '../../types';
import { schweizerVault } from './schweizerVault';
import { drawn } from './hofburgSkins';
import { garland, scroll, shell } from './hofburgOrnament';
import { BIBLIOTHEK, FLOOR, HOFDURCHGANG, lengthOf, LEOPOLD, MICHAELERTOR, type Passage, REICHSKANZLEI, ROTUNDA, SCHAUFLER, SCHAUFLERTOR, SCHWEIZERTOR, SWISS_HALL, swissPoint } from './hofburgWays';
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
  links?: boolean;
}

const globes = new WeakMap<Part, P3[]>();

/** lantern on a rod from the crown of a vault at height `top` */
function lantern(p: Part, x: number, z: number, top: number, y: number, s = 1, links = false) {
  if (!globes.has(p)) globes.set(p, []);
  globes.get(p)!.push([x, y + 0.28 * s, z]);
  if (links) chain(p, x, z, y + 0.75 * s, top);
  else p.limb('iron', [x, top, z], [x, y + 0.75 * s, z], 0.02, 0.02, 6);
  p.lathe('iron', [[0.03, y + 0.78 * s], [0.22 * s, y + 0.6 * s], [0.24 * s, y + 0.56 * s]], x, z, 8);
  p.lathe(links ? 'red' : 'glass', [[0.13 * s, y], [0.2 * s, y + 0.56 * s]], x, z, 8);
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
    if (look.lamps && k < bays && k % look.lamps === Math.floor(look.lamps / 2)) lantern(p, 0, (f + t) / 2 - l / bays / 2 - (k ? 0 : -0.25), spring + hw, spring + hw * 0.3, hw > 2 ? 1.5 : 1, look.links);
  }
}

// Looking back to In der Burg, the rollers flank the arch directly below
// Upper Austria. The guard door is to its right (negative local x).
// Commons: Schweizertor_2009_IMG_7088b.JPG and 13-05-24-wien-RalfR-130.jpg.
function swissHall(p: Part) {
  const { hw, spring } = SCHWEIZERTOR, { left, right, top, front, rear, wicket } = SWISS_HALL;
  const entry = new Part();
  entry.arched('putty', -right, -wicket - 0.55, STREET, top, 0, hw - 0.12, spring, 0, front);
  entry.arched('putty', -wicket - 0.55, -left, STREET, top, -wicket, 0.5, 1.93, -0.08, front, 24, true);
  for (const sign of [-1, 1]) {
    const x = sign * 1.49;
    entry.box('gateDark', x - 0.15, x + 0.15, 4.10, 4.68, front, front + 0.024, true);
    entry.box('iron', x - 0.115, x + 0.115, 4.12, 4.66, front + 0.023, front + 0.03);
    entry.limb('bronze', [x - 0.095, 4.4, front - 0.07], [x + 0.095, 4.4, front - 0.07], 0.175, 0.175, 18);
    entry.limb('iron', [x - 0.012, 4.4, front - 0.07], [x + 0.012, 4.4, front - 0.07], 0.18, 0.18, 18);
  }
  entry.arc('gateDark', 0, spring, 1.53, 1.69, front - 0.04, front + 0.06, 0, Math.PI, 32);
  for (const side of [-1, 1]) {
    const x = side * 1.61;
    entry.box('gateDark', x - 0.08, x + 0.08, STREET, spring, front - 0.04, front + 0.06);
    entry.ball('gateDark', [side * 1.54, FLOOR - 0.04, front + 0.08], [0.36, 0.24, 0.32], 16);
  }
  entry.box('gateDark', -wicket - 0.05, -wicket + 0.05, 3.36, 4.32, front, front + 0.026);
  entry.box('iron', -wicket - 0.027, -wicket + 0.027, 3.39, 4.29, front + 0.026, front + 0.032);
  p.add(entry, 0, 0, 0, Math.PI);
  p.arched('putty', left, right, STREET, top, 0, hw - 0.12, spring, -lengthOf(SCHWEIZERTOR), -rear, 32);
  for (const x of [left, right]) {
    const dir = x < 0 ? 1 : -1, out = x + dir * 0.055;
    face(p, 'putty', [[x, STREET, -front], [x, STREET, -rear], [x, top, -rear], [x, top, -front]], [0, 2, -6], 0.92);
    p.box('grey', Math.min(x, out), Math.max(x, out), STREET, 0.56, -rear, -front, true, 0.68);
    p.box('gateDark', Math.min(x, out), Math.max(x, out), top - 0.14, top, -rear, -front, true);
  }
  for (const d of [front, rear]) p.box('gateDark', left, right, top - 0.14, top, -d - 0.06, -d + 0.06, true);
  const z = -(front + rear) / 2;
  p.box('gateDark', right - 0.11, right, STREET, 3.38, z - 1, z + 1, true);
  for (const side of [-1, 1]) {
    const c = z + 0.45 * side;
    p.box('wood', right - 0.14, right - 0.1, STREET, 3.2, c - 0.44, c + 0.44, true);
    const jamb = z + side * 0.95;
    p.box('gateDark', right - 0.21, right - 0.1, STREET, 3.38, jamb - 0.065, jamb + 0.065, true);
    for (const y of [0.94, 2.38]) {
      p.box('sash', right - 0.165, right - 0.14, y - 0.56, y + 0.56, c - 0.32, c + 0.32, true);
      for (const s of [-1, 1]) {
        const rail = y + s * 0.56, stile = c + s * 0.34;
        p.box('wood', right - 0.19, right - 0.14, rail - 0.028, rail + 0.028, c - 0.32, c + 0.32, true);
        p.box('wood', right - 0.19, right - 0.14, y - 0.59, y + 0.59, stile - 0.025, stile + 0.025, true);
      }
    }
    p.ball('bronze', [right - 0.205, 1.38, z + side * 0.1], 0.055);
    // Paired carved scrolls under the lintel.
    for (let j = 0; j < 9; j++) {
      const a = j * Math.PI / 18, b = a + Math.PI / 18;
      const at = (t: number): P3 => [right - 0.41 + 0.21 * Math.cos(t), 3.11 + 0.21 * Math.sin(t), jamb];
      p.limb('wood', at(a), at(b), 0.078, 0.078, 6);
    }
    p.ball('wood', [right - 0.38, 3.31, jamb], [0.1, 0.095, 0.09]);
  }
  p.box('wood', right - 0.46, right, 3.38, 3.51, z - 1.18, z + 1.18, true);
  // Wall brackets, clear of the painting and the walking line.
  for (const d of [front + 1.7, rear - 1.7]) {
    p.box('iron', left, left + 0.09, 3.02, 4.03, -d - 0.08, -d + 0.08, true);
    p.limb('iron', [left, 3.96, -d], [left + 0.57, 3.96, -d], 0.035, 0.025);
    p.limb('iron', [left, 3.38, -d], [left + 0.5, 3.96, -d], 0.026, 0.024);
    lantern(p, left + 0.56, -d, 3.96, 3.14, 0.91);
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

/** Way from In der Burg to the Schauflergasse between the groups of Hercules, after photographs on Commons (Wien, Hofburg, Reichskanzleitrakt-20160625-002.jpg). */
function schauflertor(): Part {
  const p = new Part(), { hw, spring } = SCHAUFLERTOR, { room, exit } = SCHAUFLER, z1 = -room.from, z2 = -room.to, OUT = -lengthOf(SCHAUFLERTOR), n = 18;
  vault(p, hw, spring, -0.1, z1, { wall: 'lining', vault: 'chalk', rib: 'white', bay: 4, lamps: 2 });
  // end of the vault over the low room, a wreath with a shield on it
  const at = (i: number): Pt2 => [Math.cos((Math.PI * i) / n) * hw, spring + Math.sin((Math.PI * i) / n) * hw], back: P3 = [0, 6, 0];
  for (let i = 0; i < n; i++) { const [a, b] = [at(i), at(i + 1)]; face(p, 'chalk', [[a[0], room.top, z1], [b[0], room.top, z1], [...b, z1], [...a, z1]], back); }
  p.box('white', -hw, hw, room.top - 0.3, room.top + 0.12, z1 - 0.3, z1 + 0.16, true);
  p.strands('white', [...garland(0, 7.35, 1.15, z1 + 0.06, 0.12, 0, Math.PI * 2, 26), ...shell(0, 8.45, z1 + 0.1, 0.5, 7), ...[-1, 1].flatMap((s) => [scroll(s * 0.42, 7.75, z1 + 0.06, 0.34, s > 0 ? Math.PI : 0, -s * 1.3, 0.06), scroll(s * 0.36, 6.95, z1 + 0.06, 0.26, s > 0 ? Math.PI : 0, s * 1.2, 0.05)])]);
  // low room
  const eye: P3 = [(room.x0 + room.x1) / 2, 2.5, (z1 + z2) / 2], { x0, x1, top } = room;
  for (const x of [x0, x1]) { face(p, 'lining', [[x, STREET, z1], [x, STREET, z2], [x, top, z2], [x, top, z1]], eye); face(p, 'white', [[x, top - 0.35, z1], [x, top - 0.35, z2], [x + (x < 0 ? 0.14 : -0.14), top - 0.05, z2], [x + (x < 0 ? 0.14 : -0.14), top - 0.05, z1]], eye); }
  face(p, 'chalk', [[x0, top, z1], [x1, top, z1], [x1, top, z2], [x0, top, z2]], eye);
  face(p, 'lining', [[x0, STREET, z1], [-hw, STREET, z1], [-hw, top, z1], [x0, top, z1]], eye);
  p.box('lining', x0, exit.x0, STREET, top, OUT, z2, true); p.box('lining', exit.x1, x1, STREET, top, OUT, z2, true); p.box('lining', exit.x0, exit.x1, exit.top, top, OUT, z2, true);
  p.quad('white', [exit.x0, exit.top, z2], [exit.x0, exit.top, OUT], [exit.x1, exit.top, OUT], [exit.x1, exit.top, z2], 0.9);
  for (const x of [-1.5, 0.05, 1.6]) { p.box('white', x, x + 0.6, STREET, 4.7, z2, z2 + 0.12); p.box('white', x - 0.06, x + 0.66, 4.55, 4.75, z2, z2 + 0.2); p.box('white', x - 0.05, x + 0.65, STREET, 0.8, z2, z2 + 0.18); }
  p.box('wood', 0.75, 1.55, STREET, 2.75, z2, z2 + 0.05); p.box('white', 0.68, 1.6, 2.75, 2.9, z2, z2 + 0.1);
  lantern(p, -0.9, (z1 + z2) / 2, top, 3.4, 1);
  // stone frame on the Schauflergasse
  for (const x of [exit.x0, exit.x1]) p.box('sandLight', Math.min(x, x + (x === exit.x0 ? -0.4 : 0.4)), Math.max(x, x + (x === exit.x0 ? -0.4 : 0.4)), STREET, exit.top + 0.4, OUT - 0.14, OUT + 0.05, true);
  p.box('sandLight', exit.x0 - 0.4, exit.x1 + 0.4, exit.top, exit.top + 0.4, OUT - 0.14, OUT + 0.05, true); p.box('sandLight', exit.x0 - 0.5, exit.x1 + 0.5, exit.top + 0.4, exit.top + 0.55, OUT - 0.28, OUT + 0.05, true);
  // iron gate: fixed sides, both leaves folded back into the hall
  const g = new Part(), W = 0.92, TOP = 5.7;
  g.box('iron', 0, W, STREET + 0.06, 1.05, -0.03, 0.03, true);
  for (const y of [1.05, 1.42, 3.4, 5.25]) g.box('iron', 0, W, y, y + 0.06, -0.035, 0.035, true);
  for (let i = 0; i < 8; i++) { const x = 0.05 + (i * (W - 0.1)) / 7, h = TOP + (i % 2 ? 0.22 : 0); g.limb('iron', [x, 1.05, 0], [x, h, 0], 0.016, 0.016, 5); g.lathe('iron', [[0.018, h], [0.045, h + 0.07], [0, h + 0.26]], x, 0, 5); }
  for (const s of [-1, 1]) {
    p.add(g, s > 0 ? hw - 0.04 - W : -hw + 0.04, 0, -0.62);
    const hinge = s * (hw - 0.08 - W); p.box('iron', hinge - 0.06, hinge + 0.06, STREET, 6.1, -0.68, -0.56, true); p.ball('iron', [hinge, 6.18, -0.62], 0.1, 8);
    for (const k of [0, 1]) p.add(g, hinge, 0, -0.72 - k * W, Math.PI / 2);
  }
  return p;
}

/** Round hall, its middle at 0, the Michaelerplatz toward +z; `back` is where the way to In der Burg leaves. */
function rotunda(front: number, back: number, lamps: GridLamp[]): Part {
  const p = new Part(), { r: R, arch, niche } = ROTUNDA, TOP = 12.5;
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
        g.arched('lining', -hw - 0.2, hw + 0.2, STREET, spring + hw + 0.3, 0, REICHSKANZLEI.hw - 0.12, REICHSKANZLEI.spring, -0.3, 0, 24);
        g.arc('trim',0,REICHSKANZLEI.spring,REICHSKANZLEI.hw-.12,REICHSKANZLEI.hw+.09,0,.12);
        g.strands('chalk',shell(0,10.06,.1,.62));
        f.add(g, 0, 0, z1 - 0.3, Math.PI);
      }
    } else {
      const g = new Part();
      if (hw === arch.hw) sidePortal(g, hw, spring);
      // Start the apse inside the reveal. Extending its rim towards the
      // viewer past z0 leaves a vertical slit in oblique views.
      else apse(g, hw, spring, deep);
      f.add(g, 0, 0, z1, Math.PI);
    }
    p.add(f, 0, 0, 0, t);
  }

  // Each concave bay is flanked by a pale pier. The lettering on
  // the two museum panels is visible in Falk2, I09 518 (2017).
  for (const k of [1, 3, 5, 7]) {
    const mid = front + q * k;
    for (const s of [-1, 1]) {
      const t = mid + s * (q - Math.asin(arch.hw/R) + Math.asin(niche.hw/R))/2;
      const [x, , z] = at(t, 0, R - .08), g = new Part();
      const museum = (k === 1 && s === 1) || (k === 3 && s === -1);
      const lines = museum ? (k === 1 ? ['IMPERIAL APARTMENTS','SISI MUSEUM','SILVER COLLECTION'] :
        ['KAISERAPPARTEMENTS','SISI MUSEUM','SILBERKAMMER']) : [];
      pier(g, lines);
      const [lx, ly, lz] = at(t, 4.37, R - .58);
      lamps.push({ x: ROTUNDA.c[0] + lx, y: ly, z: ROTUNDA.c[1] + lz, color: '#ffd09a', power: 1.3, reach: 5 });
      g.box('chalk',-.63,.63,8.39,8.55,-.12,.2);
      g.box('white',-.67,.67,8.55,8.67,-.12,.27);
      trophyAt(g,s);
      p.add(g, x, 0, z, t + Math.PI);
    }
  }
  function trophyAt(g:Part,s:number){
    const relief=new Part();
    trophy(relief,s);
    // Bend the cast to the curved wall. Its highest folds stand
    // 15 cm proud. Keep the side edges bedded in the spandrel.
    const { pos, nor, light, count } = relief.raw;
    for(let i=0;i<count;i++) {
      // The projecting folds are light, with soot left between the folds.
      const d=(pos[9*i+2]+pos[9*i+5]+pos[9*i+8])/3;
      light[i]*=.58+.44*Math.min(1,Math.max(0,d/.37));
    }
    for(let i=0;i<count*9;i+=3){
      const x=pos[i]*1.43;
      pos[i]=x;
      pos[i+1]*=1.12;
      pos[i+2]=R-.08-Math.sqrt(R*R-x*x)+.038+.288*pos[i+2];
      // Transform the soft normals by the inverse transpose.
      const z=nor[i+2]/.288, nx=nor[i]/1.43-z*x/Math.sqrt(R*R-x*x), ny=nor[i+1]/1.12;
      const scale=127/(Math.hypot(nx,ny,z)||1);
      nor[i]=Math.round(nx*scale);nor[i+1]=Math.round(ny*scale);nor[i+2]=Math.round(z*scale);
    }
    g.add(relief,0,10.57,0);
  }
  ring('white', -Math.PI, Math.PI, [[0, TOP - 0.5], [0.12, TOP - 0.45], [0.12, TOP - 0.15], [0.3, TOP], [0.62, TOP + 0.2], [0.66, TOP + 0.42], [0, TOP + 0.5]], 72);

  // The gilt gallery is at the foot of the vault. The grille above
  // the centre supports no lantern (see I09 518 Michaelertrakt, Kuppel).
  ring('lining', -Math.PI, Math.PI, [[0,12.95],[0,13.16],[.18,13.23],[.18,13.39],[.065,13.44],[0,13.55],[0,14.23],[.07,14.28],[.17,14.33],[.17,14.46],[.045,14.52],[0,14.54],[0,14.85],[.24,15],[.28,15.12],[.54,15.24],[.6,15.49],[.4,15.56],[0,15.57],[0,16.5]], 80);
  for(let i=0;i<160;i++){
    const a=i*Math.PI/80,b=a+.024;
    p.quad('trim',at(a,14.51,R-.16),at(b,14.51,R-.16),at(b,14.86,R-.16),at(a,14.86,R-.16));
    p.quad('putty',at(a,14.51,R-.16),at(b,14.51,R-.16),at(b,14.51),at(a,14.51),.7);
    for(const t of [a,b])p.quad('chalk',at(t,14.51),at(t,14.51,R-.16),at(t,14.86,R-.16),at(t,14.86));
  }
  for(let i=0;i<96;i++){
    const t=2*Math.PI*i/96,b=2*Math.PI*(i+1)/96;
    for(const h of [15.63,16.35])p.limb('gold',at(t,h,R-.42),at(b,h,R-.42),.035,.035,4);
    p.limb('bronze',at(t,15.54,R-.42),at(t,16.38,R-.42),.036,.036,4);
    // Gilt swags between balusters and the dark lamps behind them.
    for(let j=0;j<6;j++){
      const pt=(k:number)=>at(t+(b-t)*k/6,16.24-.2*Math.sin(k*Math.PI/6),R-.44);
      p.limb('gold',pt(j),pt(j+1),j%2?.048:.025,j%2?.025:.048,4);
    }
    if(i%6===0) {
      const lamp=new Part(),[x,,z]=at(t,0,R-.26);
      lamp.box('iron',-.48,.48,15.75,16.29,-.09,.063,true);
      lamp.box('leadLight',-.422,.422,15.805,16.24,.062,.074);
      p.add(lamp,x,0,z,t+Math.PI);
    }
    for(const h of [15.72,16.32])p.limb('gold',at(t,h-.073,R-.42),at(t,h+.073,R-.42),.077,.052,5);
  }
  cupola(p,front);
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

export function buildHofburgPassages(data: CityData, emissive: THREE.MeshStandardMaterial[], lamps: GridLamp[] = []): THREE.Group {
  const g = new THREE.Group(), mats = partMaterials(), floor = paving();
  g.name = 'hofburg-passages';
  const plaster = copyMaterial(mats.stone);
  plaster.side = THREE.DoubleSide;
  plaster.defines = { ...plaster.defines, G_CLEAN: '', G_CUPOLA: '' };
  emissive.push(mats.glass);
  /** puts a part with its +z out of the arch at `a` */
  const put = (part: Part, way: Passage, id: string) => {
    const { a, b } = way;
    const world = new Part();
    const angle = Math.atan2(a[0] - b[0], a[1] - b[1]);
    world.add(part, a[0], 0, a[1], angle);
    for (const [x, y, z] of globes.get(part) ?? []) lamps.push({
      x: a[0] + x * Math.cos(angle) + z * Math.sin(angle), y,
      z: a[1] - x * Math.sin(angle) + z * Math.cos(angle),
      color: '#ffd29b', power: 2.4, reach: 9,
    });
    const interior = way === MICHAELERTOR || way === REICHSKANZLEI;
    g.add(...partMeshes(world, interior ? { ...mats, stone: plaster } : mats, data.buildings.findIndex((e) => e.id === id)));
  };
  const pave = (p: Passage, before: number, after: number) => {
    const l = lengthOf(p), d = [(p.b[0] - p.a[0]) / l, (p.b[1] - p.a[1]) / l], at = (t: number, s: number): Pt2 => [p.a[0] + d[0] * t - d[1] * s, p.a[1] + d[1] * t + d[0] * s];
    floor.add([at(-before, -p.hw), at(-before, p.hw), at(l + after, p.hw), at(l + after, -p.hw)], Math.atan2(d[1], d[0]) + Math.PI / 2);
  };

  // Michaelertor: hall behind the gate, dome, way to In der Burg
  {
    const p = new Part(), l = lengthOf(MICHAELERTOR);
    vault(p, MICHAELERTOR.hw, MICHAELERTOR.spring, -2.2, -l, { wall: 'lining', vault: 'creamShade', rib: 'chalk', bay: 5 });
    lantern(p, 0, -6.6, MICHAELERTOR.spring + MICHAELERTOR.hw, 8.4, 1.9, true);
    put(p, MICHAELERTOR, 'w1108356918');
    const { c } = ROTUNDA, turn = ({ a }: Passage) => Math.atan2(a[0] - c[0], a[1] - c[1]), world = new Part();
    world.add(rotunda(turn(MICHAELERTOR), turn(REICHSKANZLEI), lamps), c[0], 0, c[1]);
    g.add(...partMeshes(world, { ...mats, stone: plaster }, data.buildings.findIndex((e) => e.id === 'w1108356918')));
    const k = new Part();
    vault(k, REICHSKANZLEI.hw, REICHSKANZLEI.spring, -0.1, -lengthOf(REICHSKANZLEI), { wall: 'lining', vault: 'chalk', rib: 'white', bay: 4.6, lamps: 2, links: true });
    put(k, REICHSKANZLEI, 'w1108356919');
    pave(MICHAELERTOR, 0.3, 1.1);
    pave(REICHSKANZLEI, 0.5, 1.1);
    put(schauflertor(), SCHAUFLERTOR, 'w1108356919');
    const { a, b } = SCHAUFLERTOR, len = lengthOf(SCHAUFLERTOR), d = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], on = (t: number, s: number): Pt2 => [a[0] + d[0] * t - d[1] * s, a[1] + d[1] * t + d[0] * s], { room, exit } = SCHAUFLER;
    for (const [t0, t1, s0, s1] of [[-0.5, room.from, -SCHAUFLERTOR.hw, SCHAUFLERTOR.hw], [room.from, room.to, room.x0, room.x1], [room.to, len + 0.6, exit.x0, exit.x1]]) floor.add([on(t0, s0), on(t0, s1), on(t1, s1), on(t1, s0)], Math.atan2(d[1], d[0]) + Math.PI / 2);
    floor.add(Array.from({ length: 48 }, (_, i): Pt2 => [c[0] + Math.sin((i * Math.PI) / 24) * (ROTUNDA.r + 1.02), c[1] + Math.cos((i * Math.PI) / 24) * (ROTUNDA.r + 1.02)]), turn(MICHAELERTOR));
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
    if (way === SCHWEIZERTOR) {
      swissHall(p);
      g.add(schweizerVault());
      const { left, right, wicket, front, rear } = SWISS_HALL;
      for (const [x0, x1, d0, d1] of [[left, right, front, rear], [wicket - 0.5, wicket + 0.5, -0.4, front],
        [-way.hw, way.hw, -0.4, front], [-way.hw, way.hw, rear, l + 0.4]])
        floor.add([swissPoint(d0, x0), swissPoint(d1, x0), swissPoint(d1, x1), swissPoint(d0, x1)], Math.atan2(way.b[1] - way.a[1], way.b[0] - way.a[0]) + Math.PI / 2);
    } else vault(p, way.hw, way.spring, from, -l, look);
    if (ends[0]) portal(p, 'sandLight', way.hw, way.spring, 0);
    if (ends[1]) {
      const far = new Part();
      portal(far, 'sandLight', way.hw, way.spring, 0);
      p.add(far, 0, 0, -l, Math.PI);
    }
    put(p, way, id);
    if (way !== SCHWEIZERTOR) pave(way, 0.4, 0.4);
  }
  g.add(floor.mesh());
  return g;
}
