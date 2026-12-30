import * as THREE from 'three';
import type { Pt2 } from '../../../types';
import { Part, type Mat, type V3 } from '../../heroes/iconicKit';
import { crossArch } from '../arkaden/passage';

/**
 * Painted vaults of the walk after "Reichsratsstraße 09a" and "07" (Buchhändler) on Wikimedia Commons: white fields between ochre bands, garlands
 * on the groins, a round relief in a gilt rope, and on the arches five fields, three of them with figures in gold on brown. From the fourth arch on
 * the same relief was left white. All pictures lie on one sheet, `rock` is the rough stone of the piers.
 */
const PIC: Mat = 'stain#ffffff', W = 2048, H = 1024;
type Ctx = CanvasRenderingContext2D;
const hash = (a: number, b: number): number => { const k = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return k - Math.floor(k); };

const INKS = [
  { ground: '#c6c5b9', line: '#b98f45', moss: '#a9a998', bead: '#eceae2', gold: '#c79d4b', field: '#c8a258', dark: '#745528', body: '#c0954a', light: '#e2c17c', shade: '#54401f', leaf: '#efece4', under: '#8a744a' },
  { ground: '#d7d4ca', line: '#c4c1b6', moss: '#cbc8bd', bead: '#e9e7df', gold: '#cfccc1', field: '#dcd9cf', dark: '#cac7bc', body: '#dfdcd3', light: '#ecebe4', shade: '#a9a69b', leaf: '#e9e7df', under: '#aeaba0' },
];
type Ink = (typeof INKS)[number];

/** a child with a scarf, `t` tall, feet at the origin, head up; `pose` moves arms and legs */
function putto(c: Ctx, t: number, pose: number, ink: Ink): void {
  const s = (pts: Pt2[], w: number, col: string, dx = 0, dy = 0): void => { c.strokeStyle = col; c.lineWidth = w * t; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo((x + dx) * t, (-y + dy) * t) : c.moveTo((x + dx) * t, (-y + dy) * t))); c.stroke(); };
  const g = pose ? -1 : 1, limbs: Array<[Pt2[], number]> = [
    [[[0.02 * g, 0.44], [0.13 * g, 0.26], [0.09 * g, 0.03], [0.16 * g, 0.0]], 0.095], [[[-0.05 * g, 0.44], [-0.1 * g, 0.24], [-0.22 * g, 0.08], [-0.27 * g, 0.09]], 0.095],
    [[[0, 0.68], [0.0, 0.48]], 0.2], [[[0.08 * g, 0.72], [0.21 * g, 0.79], [0.27 * g, 0.94]], 0.065], [[[-0.08 * g, 0.72], [-0.22 * g, 0.62], [-0.26 * g, 0.5]], 0.065],
  ];
  const veil: Pt2[] = [[-0.3 * g, 0.42], [-0.24 * g, 0.55], [-0.3 * g, 0.75], [-0.12 * g, 0.98], [0.12 * g, 1.03], [0.28 * g, 0.96], [0.33 * g, 0.8]];
  s(veil, 0.06, ink.shade, 0.012, 0.012); s(veil, 0.045, ink.body); s(veil, 0.012, ink.light, -0.008, -0.01);
  for (const [p, w] of limbs) s(p, w * 1.12, ink.shade, 0.014, 0.014);
  for (const [p, w] of limbs) s(p, w, ink.body);
  for (const [p, w] of limbs) s(p, w * 0.4, ink.light, -w * 0.18, -w * 0.12);
  const ball = (x: number, y: number, r: number, col: string): void => { c.fillStyle = col; c.beginPath(); c.arc(x * t, -y * t, r * t, 0, 7); c.fill(); };
  ball(0.03 * g + 0.012, 0.858, 0.088, ink.shade); ball(0.03 * g, 0.865, 0.083, ink.body); ball(0.01 * g, 0.885, 0.045, ink.light); ball(0.02 * g, 0.93, 0.04, ink.dark);
}
/** row of beads from x0 to x1 (or upright) */
function beads(c: Ctx, x0: number, y0: number, x1: number, y1: number, step: number, r: number, ink: Ink): void {
  const l = Math.hypot(x1 - x0, y1 - y0), n = Math.round(l / step);
  for (let i = 0; i <= n; i++) { const [x, y] = [x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n]; c.fillStyle = ink.shade; c.fillRect(x - r, y - r + 1, 2 * r + 1.5, 2 * r + 1); c.fillStyle = ink.bead; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
}
/** running tendril of gold */
function tendril(c: Ctx, x0: number, x1: number, y: number, a: number, ink: Ink): void {
  const n = Math.max(2, Math.round((x1 - x0) / (a * 4.4))), w = (x1 - x0) / n;
  for (const [col, lw, o] of [[ink.shade, 5, 1.5], [ink.gold, 4, 0], [ink.light, 1.3, -1]] as Array<[string, number, number]>) for (let i = 0; i < n; i++) {
    const x = x0 + (i + 0.5) * w, s = i % 2 ? 1 : -1; c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.arc(x + o, y + o + s * a * 0.15, a * 0.62, s > 0 ? 0.4 : 3.6, s > 0 ? 5.2 : 8.4); c.stroke(); c.beginPath(); c.moveTo(x - w / 2 + o, y - s * a * 0.6 + o); c.quadraticCurveTo(x + o, y - s * a * 1.1 + o, x + w / 2 + o, y + s * a * 0.6 + o); c.stroke();
    c.fillStyle = col; c.beginPath(); c.arc(x + o, y + o + s * a * 0.15, lw * 0.7, 0, 7); c.fill();
  }
}
/** underside of an arch laid out flat, 2048 × 256: spring at the left and at the right */
function arch(c: Ctx, ink: Ink): void {
  c.fillStyle = ink.ground; c.fillRect(0, 0, W, 256);
  for (const m of [0, 1]) { const y = (v: number, h: number): number => (m ? 256 - v - h : v); for (const [v, h, col] of [[6, 4, ink.line], [14, 7, ink.leaf], [23, 3, ink.moss], [30, 4, ink.line]] as Array<[number, number, string]>) { c.fillStyle = col; c.fillRect(0, y(v, h), W, h); } }
  const cuts = [22, 402, 792, 1256, 1646, 2026];
  cuts.slice(0, 5).forEach((x0, i) => {
    const x1 = cuts[i + 1];
    if (i % 2) {
      // plain field in two frames
      for (const [d, col] of [[16, ink.leaf], [24, ink.moss], [30, ink.gold], [40, ink.leaf], [52, ink.shade], [54, ink.line], [59, ink.field]] as Array<[number, string]>) { c.fillStyle = col; c.fillRect(x0 + d, 26 + d * 0.72, x1 - x0 - 2 * d, 204 - 1.44 * d); }
      return;
    }
    beads(c, x0 + 14, 50, x1 - 14, 50, 13, 3.6, ink); beads(c, x0 + 14, 206, x1 - 14, 206, 13, 3.6, ink);
    if (i === 2) { tendril(c, x0 + 60, x1 - 60, 66, 9, ink); tendril(c, x0 + 60, x1 - 60, 190, 9, ink); } else { tendril(c, x0 + 40, x1 - 40, 66, 9, ink); tendril(c, x0 + 40, x1 - 40, 190, 9, ink); }
    const [a, b] = [x0 + 46, x1 - 46]; c.fillStyle = ink.light; c.fillRect(a - 4, 80, b - a + 8, 96); c.fillStyle = ink.dark; c.fillRect(a, 84, b - a, 88);
    // fine gold hatching behind the figure
    c.globalAlpha = 0.35; c.fillStyle = ink.gold; for (let x = a + 3; x < b; x += 5) c.fillRect(x, 84, 1.4, 88); c.globalAlpha = 1;
    c.save();
    if (i === 0) { c.translate(a + 26, 130); c.rotate(Math.PI / 2); c.scale(0.8, 1); putto(c, 225, 0, ink); } else if (i === 4) { c.translate(b - 26, 128); c.rotate(-Math.PI / 2); c.scale(0.8, 1); putto(c, 225, 1, ink); }
    else { for (const s of [-1, 1]) { c.save(); c.translate((a + b) / 2 + s * 28, 132); c.rotate((s * Math.PI) / 2); c.scale(0.78, 1); putto(c, 128, s > 0 ? 1 : 0, ink); c.restore(); } }
    c.restore();
  });
  for (const x of cuts.slice(1, 5)) { for (const d of [-9, 9]) beads(c, x + d, 40, x + d, 216, 12, 3.6, ink); c.fillStyle = ink.leaf; c.fillRect(x - 4, 38, 8, 180); }
}
/** leaves and flowers tied to a cord, 2048 × 40 */
function garland(c: Ctx, ink: Ink, seed: number): void {
  c.fillStyle = ink.under; c.fillRect(0, 0, W, 40);
  for (let i = 0; i < 74; i++) {
    const x = (i + 0.5) * (W / 74), leaf = (dx: number, y: number, a: number, col: string, k = 1): void => { c.fillStyle = col; c.beginPath(); c.ellipse(x + dx, y, 9.5 * k, 5 * k, a, 0, 7); c.fill(); };
    for (const s of [-1, 1]) { leaf(1.5, 20 + s * 9 + 1.5, s * 0.7, ink.shade); leaf(0, 20 + s * 9, s * 0.7, ink.leaf); }
    const gold = hash(i, seed) > 0.45; leaf(12, 21.5, 0, ink.shade, 0.75); leaf(11, 20, 0, gold ? ink.gold : ink.bead, 0.75); c.fillStyle = ink.light; c.beginPath(); c.arc(x + 9, 18, 2, 0, 7); c.fill();
  }
}
/** round relief with children among scarfs, 360 × 360 */
function relief(c: Ctx): void {
  const ink: Ink = { ...INKS[1], ground: '#dddbd4', dark: '#cfcdc6', body: '#e4e3dd', light: '#f4f3ef', shade: '#a6a6a2' };
  const g = c.createRadialGradient(170, 165, 30, 180, 180, 180); g.addColorStop(0, '#e2e1db'); g.addColorStop(1, '#cfcec8'); c.fillStyle = g; c.fillRect(0, 0, 360, 360);
  for (const [x, y, a, s, p] of [[108, 262, 0.5, 158, 0], [262, 270, -0.35, 165, 1], [178, 180, 0.1, 120, 0]]) { c.save(); c.translate(x, y); c.rotate(a); putto(c, s, p, ink); c.restore(); }
  for (const [col, o] of [[ink.shade, 3], [ink.light, 0]] as Array<[string, number]>) { c.strokeStyle = col; c.lineWidth = 6; c.beginPath(); c.moveTo(48 + o, 170 + o); c.bezierCurveTo(90 + o, 40 + o, 260 + o, 30 + o, 312 + o, 160 + o); c.moveTo(60 + o, 290 + o); c.quadraticCurveTo(180 + o, 340 + o, 300 + o, 292 + o); c.stroke(); }
}
/** where the pictures lie: rows of the sheet */
const ROW = { arch: [0, 256], garland: [528, 568], rope: [640, 664], relief: [704, 1016] };
const sheet = (): THREE.CanvasTexture => {
  const el = document.createElement('canvas'); el.width = W; el.height = H; const c = el.getContext('2d')!;
  c.fillStyle = '#c6c5b9'; c.fillRect(0, 0, W, H);
  INKS.forEach((ink, k) => {
    const part = (y: number, h: number, draw: () => void): void => { c.save(); c.translate(0, y); c.beginPath(); c.rect(0, 0, W, h); c.clip(); draw(); c.restore(); };
    part(k * 256, 256, () => arch(c, ink)); part(520 + k * 56, 56, () => { c.fillStyle = ink.under; c.fillRect(0, 0, W, 56); c.translate(0, 8); garland(c, ink, k); });
    part(636 + k * 32, 32, () => { c.fillStyle = ink.gold; c.fillRect(0, 0, W, 32); for (let x = -20; x < W; x += 22) for (const [col, w, o] of [[ink.shade, 5, 0], [ink.light, 4, 8]] as Array<[string, number, number]>) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x + o, 32); c.lineTo(x + o + 16, 0); c.stroke(); } });
  });
  c.save(); c.translate(0, 704); c.scale(312 / 360, 312 / 360); c.beginPath(); c.rect(0, 0, 360, 360); c.clip(); relief(c); c.restore();
  const t = new THREE.CanvasTexture(el); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.name = 'vault-stadiongasse'; return t;
};
/** stone worked with the point: short ridges and hollows in all directions, lit from above; it repeats after 2.2 m */
const rock = (): THREE.CanvasTexture => {
  const n = 768, el = document.createElement('canvas'); el.width = el.height = n; const c = el.getContext('2d')!;
  c.fillStyle = '#ecebe8'; c.fillRect(0, 0, n, n); c.lineCap = 'round';
  for (let i = 0; i < 5200; i++) {
    const [x, y, a, l] = [hash(i, 1) * n, hash(i, 2) * n, hash(i, 3) * Math.PI, 3 + 8 * hash(i, 4)], [dx, dy] = [Math.cos(a) * l, Math.sin(a) * l * 0.7], deep = hash(i, 5);
    for (const ox of [-n, 0, n]) for (const oy of [-n, 0, n]) {
      if (x + ox < -14 || x + ox > n + 14 || y + oy < -14 || y + oy > n + 14) continue;
      c.strokeStyle = deep > 0.72 ? '#a7a49c' : '#c3c1ba'; c.lineWidth = 2 + 2.2 * deep; c.beginPath(); c.moveTo(x + ox - dx / 2, y + oy - dy / 2); c.lineTo(x + ox + dx / 2, y + oy + dy / 2); c.stroke();
      c.strokeStyle = '#ffffff'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(x + ox - dx / 2, y + oy - dy / 2 + 3); c.lineTo(x + ox + dx / 2, y + oy + dy / 2 + 3); c.stroke();
    }
  }
  const t = new THREE.CanvasTexture(el); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.name = 'rock-stadiongasse'; return t;
};
const kept = new Map<string, THREE.MeshStandardMaterial>();
/** for `meshes`: the sheet of pictures and the rough stone */
export function dress(kind: string, usual: () => THREE.MeshStandardMaterial): THREE.MeshStandardMaterial {
  if (kind !== 'stain' && kind !== 'ashlar') return usual();
  let m = kept.get(kind);
  if (!m) kept.set(kind, (m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86, map: kind === 'stain' ? sheet() : rock() })));
  return m;
}

/** a piece of the sheet, x and y in its dots, on a quad that looks towards e */
function lay(p: Part, q: readonly [V3, V3, V3, V3], uv: Pt2[], e: V3, light = 1): void {
  const [a, b, c] = q, n = [(b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])];
  const o = n[0] * (e[0] - a[0]) + n[1] * (e[1] - a[1]) + n[2] * (e[2] - a[2]) > 0 ? [0, 1, 2, 3] : [3, 2, 1, 0];
  for (const t of [[0, 1, 2], [0, 2, 3]]) { p.rooms[p.tint.length] = t.flatMap((k) => [uv[o[k]][0] / W, 1 - uv[o[k]][1] / H]); p.tri(PIC, q[o[t[0]]], q[o[t[1]]], q[o[t[2]]], light); }
}

/** groin vault over a bay with garlands on its groins and the round relief where they meet */
export function vault(p: Part, painted: boolean, x0: number, x1: number, z0: number, z1: number, y: number, rise: number, groin: (field: Mat, edge: Mat, line: Mat) => void): void {
  groin(painted ? '#dedcd4' : '#d9d6cc', painted ? '#b9b9ab' : '#d3d0c6', painted ? '#c19a52' : '#cfccc1');
  const [cx, cz, hx, hz] = [(x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2], eye: V3 = [cx, y - 3, cz], row = painted ? 0 : 1, R = 0.68;
  const [g0, g1] = ROW.garland.map((v) => v + 56 * row), m = 12, cos = (q: number): number => 1 - (1 - q) ** 1.6;
  for (const [u, v] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) p.curve(() => {
    const l = Math.hypot(hx, hz), side: V3 = [(-v * hz) / l, 0, (u * hx) / l], g = (s: number, o: number, d: number): V3 => [cx + u * s * hx + side[0] * o, y + rise * Math.sqrt(Math.max(0, 1 - s * s)) - d, cz + v * s * hz + side[2] * o];
    for (let i = 0; i < m; i++) { const [a, b] = [0.2 + 0.8 * cos(i / m), 0.2 + 0.8 * cos((i + 1) / m)], [s, t] = [(i * W) / m, ((i + 1) * W) / m], mid = (g0 + g1) / 2; for (const k of [-1, 1]) lay(p, [g(a, 0, 0.11), g(b, 0, 0.11), g(b, k * 0.1, 0.0), g(a, k * 0.1, 0.0)], [[s, mid], [t, mid], [t, k < 0 ? g0 : g1], [s, k < 0 ? g0 : g1]], eye); }
  });
  // relief, the rope round it, four leaves on its rim
  const top = y + rise - 0.2, n = 28, [q0, q1] = ROW.relief, [r0, r1] = ROW.rope.map((v) => v + 32 * row), ring = (i: number, r: number, h: number): V3 => [cx + Math.cos((i * Math.PI * 2) / n) * r, h, cz + Math.sin((i * Math.PI * 2) / n) * r], mid = (q0 + q1) / 2, half = (q1 - q0) / 2 - 3;
  p.curve(() => { for (let i = 0; i < n; i += 2) { const uv = (k: number): Pt2 => [half + 3 + Math.sin((k * Math.PI * 2) / n) * half, mid - Math.cos((k * Math.PI * 2) / n) * half], c: V3 = [cx, top, cz]; lay(p, [c, ring(i, R - 0.06, top), ring(i + 1, R - 0.06, top), ring(i + 2, R - 0.06, top)], [[half + 3, mid], uv(i), uv(i + 1), uv(i + 2)], eye); } });
  p.curve(() => { const prof: Pt2[] = [[R - 0.08, top], [R - 0.04, top - 0.06], [R + 0.04, top - 0.06], [R + 0.08, top], [R + 0.08, top + 0.2]]; for (let i = 0; i < n; i++) for (let j = 0; j + 1 < prof.length; j++) { const [a, b] = [prof[j], prof[j + 1]], [s, t] = [(i * 1980) / n, ((i + 1) * 1980) / n], [v0, v1] = [r0 + ((r1 - r0) * j) / 4, r0 + ((r1 - r0) * (j + 1)) / 4]; lay(p, [ring(i, a[0], a[1]), ring(i + 1, a[0], a[1]), ring(i + 1, b[0], b[1]), ring(i, b[0], b[1])], [[s, v0], [t, v0], [t, v1], [s, v1]], j < 2 ? [cx, eye[1], cz] : [cx + Math.cos(((i + 0.5) * Math.PI * 2) / n) * 9, eye[1], cz + Math.sin(((i + 0.5) * Math.PI * 2) / n) * 9]); } });
  p.detail(0.1, () => { for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2, at = (r: number, h: number): V3 => [cx + Math.cos(a) * r, top + h, cz + Math.sin(a) * r]; p.ball(painted ? '#c19a52' : '#dcd9cf', at(R + 0.13, -0.01), [0.09, 0.06, 0.09], 6); p.ball(painted ? '#e9e6de' : '#dcd9cf', at(R + 0.24, 0.04), [0.07, 0.05, 0.07], 6); } });
}
/** arch across the walk with the five fields on its underside; in the frame of its middle */
export function painted(p: Part, on: boolean, m: Mat, half: number, y: number, rise: number, thick: number, z0: number, z1: number): void {
  const n = 28, row = on ? 0 : 256;
  crossArch(p, m, half, y, rise, thick, z0, z1, null, null, n);
  p.curve(() => { for (let i = 0; i < n; i++) { const at = (k: number, z: number): V3 => { const t = Math.PI * (1 - k / n); return [Math.cos(t) * (half - 0.012), y + Math.sin(t) * (rise - 0.012), z]; }, [s, t] = [(i * W) / n, ((i + 1) * W) / n]; lay(p, [at(i, z0 + 0.03), at(i + 1, z0 + 0.03), at(i + 1, z1 - 0.03), at(i, z1 - 0.03)], [[s, row + 254], [t, row + 254], [t, row + 2], [s, row + 2]], [0, y, 0], 0.96); } });
}
