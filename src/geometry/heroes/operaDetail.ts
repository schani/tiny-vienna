import * as THREE from 'three';

/** Surfaces and turned or moulded parts of the State Opera. */

type C2 = CanvasRenderingContext2D;
type P = [number, number];

const chance = (n: number) => {
  const s = Math.sin(n * 91.7 + 11.3) * 43758.5453;
  return s - Math.floor(s);
};

function sheet(w: number, h: number): C2 {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return canvas.getContext('2d', { willReadFrequently: true })!;
}

export function smooth(c: C2, repeat?: [number, number]): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c.canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...repeat);
  }
  return t;
}

/** Coursed ashlar, 4 × 4 m a tile. */
export function ashlar(): THREE.CanvasTexture {
  const px = 1024;
  const c = sheet(px, px);
  c.scale(px / 4, px / 4);
  c.fillStyle = '#b0a596';
  c.fillRect(0, 0, 4, 4);
  for (let r = 0; r < 8; r++) {
    const cuts = [0, 1, 2, 3].map((i) => i + (r % 2) * 0.5 + 0.22 * (chance(r * 5 + i) - 0.5));
    cuts.forEach((x, i) => {
      const w = (cuts[i + 1] ?? cuts[0] + 4) - x;
      const v = chance(r * 7 + i * 3 + 0.4);
      for (const dx of x + w > 4 ? [0, -4] : [0]) {
        const g = c.createLinearGradient(0, r * 0.5, 0, r * 0.5 + 0.5);
        const tone = `hsla(${32 + 4 * v}, ${11 + 4 * chance(i + r)}%, ${62 + 6 * v}%,`;
        g.addColorStop(0, `${tone}1)`);
        g.addColorStop(1, `${tone}0.72)`);
        c.fillStyle = g;
        c.fillRect(x + dx, r * 0.5, w, 0.5);
        const j = c.createLinearGradient(x + dx, 0, x + dx + 0.024, 0);
        j.addColorStop(0, 'rgba(104,88,64,0)');
        j.addColorStop(0.45, 'rgba(104,88,64,0.5)');
        j.addColorStop(1, 'rgba(255,248,232,0)');
        c.fillStyle = j;
        c.fillRect(x + dx, r * 0.5, 0.024, 0.5);
      }
    });
    const j = c.createLinearGradient(0, r * 0.5, 0, r * 0.5 + 0.035);
    j.addColorStop(0, 'rgba(96,80,56,0.1)');
    j.addColorStop(0.4, 'rgba(96,80,56,0.62)');
    j.addColorStop(0.62, 'rgba(255,248,232,0.5)');
    j.addColorStop(1, 'rgba(255,248,232,0)');
    c.fillStyle = j;
    c.fillRect(0, r * 0.5, 4, 0.035);
  }
  for (let i = 0; i < 46; i++) {
    const [x, y, r] = [chance(i) * 4, chance(i + 0.3) * 4, 0.25 + 0.55 * chance(i + 0.6)];
    for (const dx of [-4, 0, 4]) for (const dy of [-4, 0, 4]) {
      if (x + dx + r < 0 || x + dx - r > 4 || y + dy + r < 0 || y + dy - r > 4) continue;
      const g = c.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
      const tint = i % 3 ? '118,98,68' : '255,246,226';
      g.addColorStop(0, `rgba(${tint},0.075)`);
      g.addColorStop(1, `rgba(${tint},0)`);
      c.fillStyle = g;
      c.fillRect(x + dx - r, y + dy - r, 2 * r, 2 * r);
    }
  }
  return smooth(c, [0.25, 0.25]);
}

/** metres one copy of the copper drawing covers */
export const COPPER = 7.2;
/** Sheets 60 cm wide with standing seams, staggered cross welts and rain streaks; light, for tinting. */
export function copper(): THREE.CanvasTexture {
  const px = 1024;
  const c = sheet(px, px);
  c.setTransform(px / COPPER, 0, 0, -px / COPPER, 0, px);
  for (let i = 0; i < 12; i++) {
    const x = i * 0.6;
    const l = 88 + 5 * chance(i + 0.7);
    c.fillStyle = `hsl(150, 6%, ${l}%)`;
    c.fillRect(x, 0, 0.61, COPPER);
    for (let k = 0; k < 7; k++) {
      const [at, w, a] = [x + 0.08 + chance(i * 9 + k) * 0.4, 0.05 + 0.12 * chance(k + i), 0.05 + 0.1 * chance(i * 3 + k)];
      const g = c.createLinearGradient(at - w, 0, at + w, 0);
      const tint = k % 2 ? '60,104,88' : '238,255,248';
      g.addColorStop(0, `rgba(${tint},0)`);
      g.addColorStop(0.5, `rgba(${tint},${a})`);
      g.addColorStop(1, `rgba(${tint},0)`);
      c.fillStyle = g;
      c.fillRect(at - w, 0, 2 * w, COPPER);
    }
    for (let k = 0; k < 4; k++) {
      const y = k * 1.8 + (i % 3) * 0.6 + 0.2;
      const g = c.createLinearGradient(0, y - 0.03, 0, y + 0.02);
      g.addColorStop(0, 'rgba(40,78,66,0)');
      g.addColorStop(0.6, 'rgba(40,78,66,0.42)');
      g.addColorStop(0.75, 'rgba(240,255,250,0.5)');
      g.addColorStop(1, 'rgba(240,255,250,0)');
      c.fillStyle = g;
      c.fillRect(x, y - 0.03, 0.6, 0.05);
    }
    const g = c.createLinearGradient(x - 0.045, 0, x + 0.055, 0);
    g.addColorStop(0, 'rgba(38,76,64,0)');
    g.addColorStop(0.4, 'rgba(38,76,64,0.5)');
    g.addColorStop(0.55, 'rgba(246,255,252,0.85)');
    g.addColorStop(0.7, 'rgba(38,76,64,0.3)');
    g.addColorStop(1, 'rgba(38,76,64,0)');
    c.fillStyle = g;
    for (const dx of i ? [0] : [0, COPPER]) c.setTransform(px / COPPER, 0, 0, -px / COPPER, (dx * px) / COPPER, px), c.fillRect(x - 0.045, 0, 0.1, COPPER);
    c.setTransform(px / COPPER, 0, 0, -px / COPPER, 0, px);
  }
  return smooth(c, [1 / COPPER, 1 / COPPER]);
}

// ---------------------------------------------------------------- reliefs

/** drawn pixels per metre */
const K = 230;
const [W, H] = [2048, 1024];
/** left, top, width, height in metres */
const SLOTS = {
  frieze: [0, 0, 3.7, 0.95],
  lunette: [0, 1.0, 3.3, 1.65],
  dancer: [3.75, 0, 1.3, 1.3],
  piper: [5.1, 0, 1.3, 1.3],
  rider: [6.45, 0, 1.3, 1.3],
  bearer: [3.75, 1.35, 1.3, 1.3],
  plaque: [5.1, 1.35, 0.95, 1.1],
  bust: [6.1, 1.35, 0.8, 0.8],
  rosette: [6.95, 1.35, 0.8, 0.8],
  rings: [0, 2.7, 1.56, 0.78],
  garland: [1.6, 2.7, 2.6, 0.9],
  grotesque: [7.8, 0, 0.7, 3.2],
  cartouche: [4.25, 2.7, 1.7, 1.7],
  blossom: [6.0, 2.7, 0.5, 0.5],
  plain: [6.95, 2.2, 0.8, 0.4],
  tablet: [6.0, 3.25, 1.75, 1.2],
} satisfies Record<string, [number, number, number, number]>;
export type Slot = keyof typeof SLOTS;

/** rounded ridge along a path, `a` high and `w` wide */
function ridge(c: C2, w: number, a: number, path: (c: C2) => void) {
  c.lineCap = c.lineJoin = 'round';
  for (const [f, k] of [[1, 0.34], [0.78, 0.6], [0.55, 0.8], [0.34, 0.93], [0.16, 1]]) {
    c.lineWidth = w * f;
    const v = Math.round(255 * Math.min(1, a * k));
    c.strokeStyle = `rgb(${v},${v},${v})`;
    c.beginPath();
    path(c);
    c.stroke();
  }
}
const line = (...p: P[]) => (c: C2) => {
  c.moveTo(...p[0]);
  if (p.length === 3) c.quadraticCurveTo(...p[1], ...p[2]);
  else if (p.length === 4) c.bezierCurveTo(...p[1], ...p[2], ...p[3]);
  else c.lineTo(...p[1]);
};
/** rounded lump */
function lump(c: C2, x: number, y: number, rx: number, ry: number, a: number, turn = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  c.scale(rx, ry);
  for (const [f, k] of [[1, 0.4], [0.93, 0.6], [0.82, 0.76], [0.66, 0.88], [0.45, 0.96], [0.22, 1]]) {
    const v = Math.round(255 * Math.min(1, a * k));
    c.fillStyle = `rgb(${v},${v},${v})`;
    c.beginPath();
    c.arc(0, 0, f, 0, 7);
    c.fill();
  }
  c.restore();
}
/** acanthus leaf from (x, y), its midrib along `turn` */
function leaf(c: C2, x: number, y: number, len: number, turn: number, a = 0.6) {
  c.save();
  c.translate(x, y);
  c.rotate(turn);
  for (let i = 5; i >= 0; i--) {
    const t = i / 6;
    for (const s of [-1, 1]) ridge(c, len * 0.13 * (1.15 - t * 0.6), a * (0.75 + 0.2 * t), line([len * t * 0.8, 0], [len * (t * 0.8 + 0.18), s * len * 0.2 * (1 - t * 0.5)], [len * (t * 0.8 + 0.32), s * len * 0.26 * (1 - t * 0.55)]));
  }
  ridge(c, len * 0.09, a, line([0, 0], [len, 0]));
  c.restore();
}
/** tendril winding into a blossom */
function volute(c: C2, x: number, y: number, r: number, from: number, dir: number, a = 0.6) {
  ridge(c, r * 0.16, a, (k) => {
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      const q = from + dir * t * 7.4;
      const R = r * (1 - 0.72 * t);
      k.lineTo(x + Math.cos(q) * R, y + Math.sin(q) * R);
    }
  });
  for (let i = 0; i < 5; i++) {
    const q = from + dir * (0.6 + i * 1.05);
    leaf(c, x + Math.cos(q) * r * (0.96 - i * 0.05), y + Math.sin(q) * r * (0.96 - i * 0.05), r * 0.5, q + dir * 0.9, a * 0.8);
  }
  blossom(c, x, y, r * 0.36, a * 1.2);
}
function blossom(c: C2, x: number, y: number, r: number, a: number) {
  for (let i = 0; i < 6; i++) lump(c, x + Math.cos(i * 1.047) * r * 0.6, y + Math.sin(i * 1.047) * r * 0.6, r * 0.45, r * 0.32, a * 0.8, i * 1.047);
  lump(c, x, y, r * 0.3, r * 0.3, a);
}
/** scroll frieze filling w × h round its middle */
function scroll(c: C2, w: number, h: number) {
  const n = Math.max(1, Math.round(w / 2 / (h * 0.92)));
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    const p = w / 2 / n;
    ridge(c, h * 0.075, 0.55, (k) => {
      for (let i = 0; i <= 60 * n; i++) {
        const x = (i / 60) * p;
        k.lineTo(x, Math.sin((x / p) * Math.PI) * h * 0.36);
      }
    });
    for (let i = 0; i < n; i++) volute(c, (i + 0.52) * p, (i % 2 ? 1 : -1) * h * 0.02, h * 0.36, i % 2 ? 1.6 : -1.6, i % 2 ? -1 : 1);
    c.restore();
  }
  lump(c, 0, 0, h * 0.16, h * 0.3, 0.75);
  for (const s of [-1, 1]) leaf(c, 0, h * 0.34, h * 0.42, -Math.PI / 2 + s * 0.75, 0.7);
}

interface Pose { hip: P; chest: P; head: P; arms: [P[], P[]]; legs: [P[], P[]]; drape?: P[][] }
/** low-relief figure; joints on a field of -1..1 */
function body(c: C2, x: number, y: number, r: number, p: Pose) {
  c.save();
  c.translate(x, y);
  c.scale(r, r);
  for (const d of p.drape ?? []) for (const k of [0, 1, 2]) ridge(c, 0.1, 0.42 + 0.06 * k, line(...(d.map(([u, v], i) => [u + (i ? 0.09 * (k - 1) : 0), v + 0.09 * (k - 1)]) as P[])));
  const limb = (j: P[], w: number, a: number) => {
    ridge(c, w, a, line(j[0], j[1]));
    ridge(c, w * 0.78, a, line(j[1], j[2]));
    lump(c, ...j[2], w * 0.5, w * 0.36, a, Math.atan2(j[2][1] - j[1][1], j[2][0] - j[1][0]));
  };
  limb(p.legs[0], 0.21, 0.62);
  limb(p.arms[0], 0.14, 0.6);
  ridge(c, 0.36, 0.82, line(p.hip, p.chest));
  lump(c, ...p.chest, 0.23, 0.2, 0.88);
  lump(c, ...p.hip, 0.2, 0.17, 0.85);
  limb(p.legs[1], 0.23, 0.86);
  limb(p.arms[1], 0.145, 0.92);
  ridge(c, 0.11, 0.8, line(p.chest, p.head));
  lump(c, ...p.head, 0.13, 0.155, 0.98);
  for (let i = 0; i < 7; i++) lump(c, p.head[0] + 0.12 * Math.cos(2.6 + i * 0.52), p.head[1] - 0.03 + 0.14 * Math.sin(2.6 + i * 0.52), 0.05, 0.05, 0.85);
  c.restore();
}
const POSES: Record<'dancer' | 'piper' | 'rider' | 'bearer', Pose> = {
  dancer: { hip: [0.02, 0.12], chest: [-0.06, -0.26], head: [0.02, -0.58], arms: [[[-0.2, -0.34], [-0.48, -0.42], [-0.62, -0.68]], [[0.12, -0.34], [0.4, -0.24], [0.62, -0.42]]], legs: [[[-0.06, 0.2], [-0.4, 0.36], [-0.62, 0.62]], [[0.1, 0.2], [0.22, 0.52], [0.12, 0.86]]], drape: [[[-0.6, -0.66], [0.2, 0.3], [0.6, 0.1], [0.62, -0.4]]] },
  piper: { hip: [-0.1, 0.24], chest: [0, -0.16], head: [0.12, -0.48], arms: [[[0.16, -0.24], [0.38, -0.02], [0.4, -0.34]], [[-0.16, -0.22], [0.02, 0.06], [0.34, -0.28]]], legs: [[[0, 0.3], [0.4, 0.26], [0.5, 0.66]], [[-0.1, 0.32], [0.24, 0.42], [0.14, 0.84]]], drape: [[[-0.2, 0.1], [-0.6, 0.2], [-0.5, 0.6], [-0.2, 0.82]], [[0.2, -0.46], [0.52, -0.32], [0.66, -0.2]]] },
  rider: { hip: [0, 0.02], chest: [0.06, -0.34], head: [0.12, -0.64], arms: [[[0.2, -0.38], [0.46, -0.3], [0.6, -0.08]], [[-0.1, -0.36], [-0.34, -0.2], [-0.2, 0.02]]], legs: [[[0.06, 0.1], [0.4, 0.26], [0.34, 0.64]], [[-0.02, 0.12], [0.26, 0.36], [0.02, 0.7]]], drape: [[[-0.72, 0.3], [-0.3, 0.72], [0.4, 0.86], [0.74, 0.2]], [[-0.7, 0.3], [-0.76, -0.1], [-0.42, -0.06]]] },
  bearer: { hip: [0, 0.14], chest: [0.02, -0.24], head: [-0.06, -0.54], arms: [[[0.18, -0.32], [0.42, -0.5], [0.28, -0.76]], [[-0.18, -0.32], [-0.44, -0.46], [-0.24, -0.76]]], legs: [[[0.08, 0.22], [0.34, 0.46], [0.56, 0.72]], [[-0.08, 0.24], [-0.14, 0.56], [-0.3, 0.84]]], drape: [[[-0.4, -0.8], [0, -0.98], [0.4, -0.8]], [[0.2, 0.0], [0.66, 0.1], [0.5, 0.5]]] },
};
/** head in profile on its shoulders */
function profile(c: C2, r: number) {
  lump(c, 0.02 * r, 0.82 * r, 0.5 * r, 0.32 * r, 0.6);
  ridge(c, 0.28 * r, 0.72, line([0.02 * r, 0.6 * r], [-0.02 * r, 0.1 * r]));
  lump(c, 0, -0.16 * r, 0.33 * r, 0.42 * r, 0.86);
  lump(c, 0.2 * r, 0.08 * r, 0.14 * r, 0.18 * r, 0.82);
  ridge(c, 0.09 * r, 0.9, line([0.27 * r, -0.2 * r], [0.38 * r, -0.04 * r]));
  for (let i = 0; i < 12; i++) lump(c, -0.1 * r + 0.3 * r * Math.cos(1.9 + i * 0.3), -0.24 * r + 0.34 * r * Math.sin(1.9 + i * 0.3), 0.1 * r, 0.08 * r, 0.96, i);
}

/** All reliefs of the house on one sheet: drawn as heights, then lit from the upper left. */
export function reliefs(): THREE.CanvasTexture {
  const c = sheet(W, H);
  const draw = (slot: Slot, ground: number, f: (c: C2, w: number, h: number) => void) => {
    const [x, y, w, h] = SLOTS[slot];
    c.save();
    c.scale(K, K);
    c.beginPath();
    c.rect(x, y, w, h);
    c.clip();
    c.translate(x + w / 2, y + h / 2);
    const v = Math.round(ground * 255);
    c.fillStyle = `rgb(${v},${v},${v})`;
    c.fillRect(-w / 2, -h / 2, w, h);
    c.globalCompositeOperation = 'lighten';
    f(c, w, h);
    c.restore();
  };
  c.fillStyle = '#404040';
  c.fillRect(0, 0, W, H);
  draw('frieze', 0.16, (k, w, h) => scroll(k, w * 0.97, h * 0.86));
  draw('lunette', 0.16, (k, w, h) => {
    for (const s of [-1, 1]) {
      k.save();
      k.scale(s, 1);
      volute(k, w * 0.33, h * 0.24, h * 0.17, 2.4, 1);
      volute(k, w * 0.41, h * 0.38, h * 0.09, 2.4, 1);
      leaf(k, w * 0.27, h * 0.46, h * 0.36, -0.9, 0.55);
      leaf(k, w * 0.3, h * 0.46, h * 0.3, -0.2, 0.55);
      leaf(k, w * 0.26, h * 0.04, h * 0.28, -0.8, 0.5);
      k.restore();
    }
  });
  for (const [name, pose] of Object.entries(POSES)) draw(name as Slot, 0.2, (k) => body(k, 0, 0.02, 0.6, pose));
  draw('plaque', 0.16, (k) => {
    k.scale(0.76, 0.86);
    body(k, 0, 0, 0.58, POSES.rider);
    for (const s of [-1, 1]) leaf(k, s * 0.5, 0.58, 0.4, -1.57 - s * 0.2, 0.5);
  });
  draw('bust', 0.2, (k) => profile(k, 0.36));
  draw('rosette', 0.12, (k) => {
    ridge(k, 0.1, 0.8, (q) => q.arc(0, 0, 0.35, 0, 7));
    for (let i = 0; i < 8; i++) {
      const q = (i * Math.PI) / 4;
      ridge(k, 0.05, 0.75, line([0, 0], [Math.cos(q) * 0.34, Math.sin(q) * 0.34]));
      ridge(k, 0.045, 0.75, (e) => e.arc(Math.cos(q + 0.39) * 0.27, Math.sin(q + 0.39) * 0.27, 0.1, q + 0.39 - 1.7, q + 0.39 + 1.7));
    }
    lump(k, 0, 0, 0.08, 0.08, 0.9);
  });
  // a ring, then crossing straps
  draw('rings', 0.03, (k, w, h) => {
    for (const x of [-w / 4 - w, -w / 4, w - w / 4]) {
      ridge(k, 0.15, 0.72, (q) => q.arc(x, 0, 0.27, 0, 7));
      lump(k, x, 0, 0.075, 0.075, 0.6);
    }
    for (const s of [-1, 1]) ridge(k, 0.13, 0.7, line([w / 4 - 0.38, s * h * 0.46], [w / 4 + 0.38, -s * h * 0.46]));
    lump(k, w / 4, 0, 0.13, 0.13, 0.78);
    for (const y of [-h / 2, h / 2]) ridge(k, 0.1, 0.7, line([-w, y], [w, y]));
  });
  draw('garland', 0.24, (k, w) => {
    for (const s of [-1, 1]) {
      for (let i = 0; i <= 26; i++) {
        const t = i / 26;
        const x = s * (0.18 + t * (w / 2 - 0.28));
        const y = -0.22 + Math.sin(t * Math.PI) * 0.38;
        const r = 0.05 + 0.055 * Math.sin(t * Math.PI);
        for (const o of [-0.75, 0.75, 0]) lump(k, x, y + o * r, r * 0.8, r * 0.62, 0.62 + 0.22 * (1 - Math.abs(o)), i * 1.3 + o);
      }
      ridge(k, 0.07, 0.55, line([s * (w / 2 - 0.1), -0.26], [s * (w / 2 - 0.02), 0], [s * (w / 2 - 0.1), 0.34]));
    }
    lump(k, 0, 0, 0.17, 0.2, 0.75);
    lump(k, 0, 0, 0.1, 0.12, 0.95);
    for (const s of [-1, 1]) volute(k, s * 0.17, -0.27, 0.1, s > 0 ? 3 : 0, s, 0.6);
  });
  draw('grotesque', 0.14, (k, w, h) => {
    ridge(k, 0.045, 0.5, line([0, h * 0.46], [0, -h * 0.46]));
    for (let i = 0; i < 4; i++) {
      const y = h * (0.36 - i * 0.235);
      lump(k, 0, y, 0.1, 0.15, 0.8);
      blossom(k, 0, y - 0.24, 0.11, 0.7);
      for (const s of [-1, 1]) {
        k.save();
        k.translate(0, y);
        k.scale(s, 1);
        volute(k, w * 0.27, -0.2, 0.12, 2.6, -1, 0.6);
        leaf(k, 0.05, 0.1, 0.28, -0.5, 0.6);
        k.restore();
      }
    }
  });
  draw('cartouche', 0.2, (k) => {
    for (let i = 0; i < 40; i++) {
      const q = (i / 40) * Math.PI * 2;
      for (const d of [0.7, 0.62]) lump(k, Math.cos(q) * d, Math.sin(q) * d, 0.075, 0.045, 0.62, q + 1.9 + (d > 0.65 ? 0.6 : -0.6));
    }
    lump(k, 0, 0.04, 0.38, 0.44, 0.6);
    profile(k, 0.42);
    for (const s of [-1, 1]) volute(k, s * 0.3, -0.42, 0.13, s > 0 ? 3 : 0, s, 0.7);
  });
  draw('blossom', 0.24, (k) => blossom(k, 0, 0, 0.21, 0.85));

  const image = c.getImageData(0, 0, W, H);
  const d = image.data;
  const height = new Uint8Array(W * H);
  for (let i = 0; i < height.length; i++) height[i] = d[i * 4];
  for (let y = 0; y < H; y++) {
    const up = Math.max(0, y - 1) * W, down = Math.min(H - 1, y + 1) * W, row = y * W;
    const farUp = Math.max(0, y - 6) * W, farDown = Math.min(H - 1, y + 6) * W;
    for (let x = 0; x < W; x++) {
      const [l, r] = [x ? x - 1 : 0, x < W - 1 ? x + 1 : x];
      const h = height[row + x];
      const nx = (height[row + l] - height[row + r]) * 0.018;
      const ny = (height[up + x] - height[down + x]) * 0.018;
      const lit = (0.76 - 0.36 * nx - 0.52 * ny) / Math.sqrt(1 + nx * nx + ny * ny);
      // hollows keep dirt and shade
      const round = (height[farUp + x] + height[farDown + x] + height[row + Math.max(0, x - 6)] + height[row + Math.min(W - 1, x + 6)]) / 4;
      const hole = h < 20 ? 0.42 : 1;
      const v = hole * Math.max(0.16, Math.min(1.12, lit * 1.12 + 0.12)) * (1 - Math.max(0, Math.min(0.5, (round - h) * 0.005))) * (0.84 + 0.16 * Math.min(1, h / 70));
      const i = (row + x) * 4;
      d[i] = 226 * v;
      d[i + 1] = 210 * v;
      d[i + 2] = 180 * v;
    }
  }
  c.putImageData(image, 0, 0);

  const [tx, ty, tw, th] = SLOTS.tablet;
  c.scale(K, K);
  const g = c.createLinearGradient(tx, ty, tx + tw, ty + th);
  g.addColorStop(0, '#b3a894');
  g.addColorStop(0.5, '#a89c88');
  g.addColorStop(1, '#afa38e');
  c.fillStyle = g;
  c.fillRect(tx, ty, tw, th);
  c.textAlign = 'center';
  for (const [dx, colour] of [[0.008, '#6d5a36'], [0, '#e2b545']] as const) {
    c.fillStyle = colour;
    const put = (s: string, y: number, size: number, w: number) => {
      c.font = `${size}px "UnifrakturCook","Old English Text MT","Luminari","Zapfino",serif`;
      c.fillText(s, tx + tw / 2 + dx, ty + y + dx, w);
    };
    put('Kaiser', 0.34, 0.3, 0.8);
    put('Franz Joseph I', 0.72, 0.38, 1.6);
    put('1868', 1.05, 0.3, 0.6);
  }
  const [px, py, pw, ph] = SLOTS.plain;
  c.fillStyle = '#b8ad9e';
  c.fillRect(px, py, pw, ph);
  return smooth(c);
}

/** texture coordinates of a point u, v (0..1, v up) in a slot */
const inSlot = (slot: Slot, u: number, v: number): P => {
  const [x, y, w, h] = SLOTS[slot];
  const e = 0.012;
  return [((x + e + u * (w - 2 * e)) * K) / W, 1 - ((y + h - e - v * (h - 2 * e)) * K) / H];
};

/** Flat relief w × h facing +z, middle at the origin. `crop`: share of the drawing's width shown. */
export function reliefPlane(slot: Slot, w: number, h: number, crop = 1): THREE.BufferGeometry {
  const g = new THREE.PlaneGeometry(w, h);
  const uv = g.getAttribute('uv');
  for (let i = 0; i < 4; i++) uv.setXY(i, ...inSlot(slot, 0.5 + (uv.getX(i) - 0.5) * crop, uv.getY(i)));
  return g;
}

export function reliefDisc(slot: Slot, r: number, seg = 28, half = false): THREE.BufferGeometry {
  const g = new THREE.CircleGeometry(r, seg, 0, half ? Math.PI : Math.PI * 2);
  const [p, uv] = [g.getAttribute('position'), g.getAttribute('uv')];
  for (let i = 0; i < p.count; i++) uv.setXY(i, ...inSlot(slot, 0.5 + p.getX(i) / r / 2, half ? p.getY(i) / r : 0.5 + p.getY(i) / r / 2));
  return g;
}

/** Row of pierced panels w long and h high, seen from both sides. */
export function ringStrip(w: number, h: number): THREE.BufferGeometry {
  const n = Math.max(1, Math.round(w / h / 2));
  const [pos, uv, normal]: number[][] = [[], [], []];
  for (let i = 0; i < n; i++) {
    const [a, b] = [-w / 2 + (i * w) / n, -w / 2 + ((i + 1) * w) / n];
    for (const s of [1, -1]) {
      const at: Array<[number, number]> = s > 0 ? [[a, 0], [b, 0], [b, h], [a, h]] : [[b, 0], [a, 0], [a, h], [b, h]];
      for (const k of [0, 1, 2, 0, 2, 3]) {
        pos.push(at[k][0], at[k][1], s * 0.1);
        uv.push(...inSlot('rings', (at[k][0] - a) / (b - a), at[k][1] / h));
        normal.push(0, 0, s);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return g;
}

// ---------------------------------------------------------------- windows

/** left, top, width, height in metres of the glazing drawings */
const PANES = {
  casement: [0, 0, 1.2, 2.7],
  transom: [1.25, 0, 1.2, 1.1],
  tall: [2.5, 0, 0.9, 2.9],
  plain: [1.25, 1.15, 1.2, 1.5],
} satisfies Record<string, [number, number, number, number]>;
export type Pane = keyof typeof PANES;
const PK = 150;

/** Glass with its glazing bars; also says where it glows in the evening. */
export function glazing(): THREE.CanvasTexture {
  const c = sheet(512, 512);
  c.scale(PK, PK);
  c.fillStyle = '#7a3a33';
  c.fillRect(0, 0, 4, 4);
  for (const [name, [x, y, w, h]] of Object.entries(PANES)) {
    const g = c.createLinearGradient(x, y, x + w * 0.5, y + h);
    g.addColorStop(0, '#5a6a75');
    g.addColorStop(0.32, '#3b4851');
    g.addColorStop(1, '#262d33');
    c.fillStyle = g;
    c.fillRect(x, y, w, h);
    c.fillStyle = 'rgba(170,190,204,0.13)';
    c.beginPath();
    c.moveTo(x, y + h * 0.5);
    c.lineTo(x + w * 0.62, y);
    c.lineTo(x + w * 0.95, y);
    c.lineTo(x, y + h * 0.78);
    c.fill();
    const bar = (a: number, b: number, e: number, f: number, t: number) => {
      for (const [dt, colour] of [[0.012, 'rgba(20,14,12,0.55)'], [0, '#74372f']] as const) {
        c.strokeStyle = colour;
        c.lineWidth = t + dt;
        c.beginPath();
        c.moveTo(x + a, y + b);
        c.lineTo(x + e, y + f);
        c.stroke();
      }
    };
    if (name === 'casement') {
      for (const u of [1 / 3, 2 / 3]) bar(w * u, 0, w * u, h, 0.035);
      for (const v of [0.25, 0.5, 0.75]) bar(0, h * v, w, h * v, v === 0.5 ? 0.06 : 0.035);
    } else if (name === 'transom') {
      const [cx, cy, r] = [w / 2, h / 2, 0.21];
      for (const s of [-1, 1]) {
        bar(cx + s * r, cy, cx + s * w * 0.5, cy, 0.035);
        bar(cx, cy + s * r, cx, cy + s * h * 0.5, 0.035);
      }
      for (const [dt, colour] of [[0.012, 'rgba(20,14,12,0.55)'], [0, '#74372f']] as const) {
        c.strokeStyle = colour;
        c.lineWidth = 0.04 + dt;
        c.beginPath();
        c.arc(x + cx, y + cy, r, 0, 7);
        c.stroke();
      }
    } else if (name === 'tall') {
      bar(w / 2, 0, w / 2, h, 0.035);
      for (const v of [0.24, 0.49, 0.74]) bar(0, h * v, w, h * v, 0.035);
    }
  }
  return smooth(c);
}
export function panePlane(slot: Pane, w: number, h: number): THREE.BufferGeometry {
  const [x, y, sw, sh] = PANES[slot];
  const g = new THREE.PlaneGeometry(w, h);
  const uv = g.getAttribute('uv');
  for (let i = 0; i < 4; i++) uv.setXY(i, ((x + 0.01 + uv.getX(i) * (sw - 0.02)) * PK) / 512, 1 - ((y + 0.01 + (1 - uv.getY(i)) * (sh - 0.02)) * PK) / 512);
  return g;
}
/** Glass under a round head: w wide, h to the springing, foot at the origin. */
export function paneArch(slot: Pane, w: number, h: number, seg = 12): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(w / 2, 0);
  s.lineTo(w / 2, h);
  s.absarc(0, h, w / 2, 0, Math.PI, false);
  const g = new THREE.ShapeGeometry(s, seg);
  const [x, y, sw, sh] = PANES[slot];
  const [p, uv] = [g.getAttribute('position'), g.getAttribute('uv')];
  const top = h + w / 2;
  for (let i = 0; i < p.count; i++) uv.setXY(i, ((x + 0.01 + (p.getX(i) / w + 0.5) * (sw - 0.02)) * PK) / 512, 1 - ((y + 0.01 + (1 - p.getY(i) / top) * (sh - 0.02)) * PK) / 512);
  return g;
}

/** Louvred shutters, 1 m of height a tile, light, for tinting. */
export function louvres(): THREE.CanvasTexture {
  const c = sheet(16, 256);
  for (let i = 0; i < 8; i++) {
    const g = c.createLinearGradient(0, i * 32, 0, i * 32 + 32);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.55, '#d8d4d2');
    g.addColorStop(0.75, '#5a5352');
    g.addColorStop(1, '#443e3e');
    c.fillStyle = g;
    c.fillRect(0, i * 32, 16, 32);
  }
  return smooth(c, [1, 1]);
}

// ---------------------------------------------------------------- shapes

/** Box without the face towards the wall; `sides` false also leaves out the ends. */
export function slab(w: number, h: number, d: number, sides = true): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(w, h, d);
  const all = g.getIndex()!.array;
  // three's order of faces: +x −x +y −y +z −z
  g.setIndex([...all].slice(sides ? 0 : 12, 30));
  return g;
}

/** Moulding swept round a half circle that springs at y = 0; profile points are [radius, z] from the inside out. */
export function arcMould(profile: P[], seg = 12, a0 = 0, a1 = Math.PI): THREE.BufferGeometry {
  const [pos, uv]: number[][] = [[], []];
  const index: number[] = [];
  for (let j = 0; j + 1 < profile.length; j++) {
    const from = pos.length / 3;
    for (let i = 0; i <= seg; i++) {
      const a = a0 + ((a1 - a0) * i) / seg;
      for (const [r, z] of [profile[j], profile[j + 1]]) {
        pos.push(Math.cos(a) * r, Math.sin(a) * r, z);
        uv.push(0, 0);
      }
    }
    for (let i = 0; i < seg; i++) index.push(from + i * 2, from + i * 2 + 1, from + i * 2 + 3, from + i * 2, from + i * 2 + 3, from + i * 2 + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

export const turned = (profile: P[], seg = 12): THREE.BufferGeometry => new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), seg);

/** unit baluster: 0.72 m high, foot at the origin */
const BALUSTER: P[] = [[0.085, 0], [0.085, 0.07], [0.05, 0.1], [0.1, 0.27], [0.05, 0.56], [0.09, 0.72]];
/** Turned balusters in a row along x. */
export function balusters(len: number, step = 0.42, seg = 6): THREE.BufferGeometry {
  const n = Math.max(1, Math.floor(len / step));
  const one = turned(BALUSTER, seg).toNonIndexed();
  return repeated(one, n, (i) => -len / 2 + ((i + 0.5) * len) / n);
}
/** Parapet of small round arches along x, h high, open right through. */
export function arcadeStrip(len: number, h: number, d: number, step = 0.46): THREE.BufferGeometry {
  const n = Math.max(1, Math.round(len / step));
  const w = len / n;
  const r = w * 0.31;
  const spring = h - r - 0.1;
  const at: P[] = [[-r, 0], ...Array.from({ length: 5 }, (_, i): P => [-Math.cos((i / 4) * Math.PI) * r, spring + Math.sin((i / 4) * Math.PI) * r]), [r, 0]];
  const rim: P[] = [[-w / 2, 0], [-w / 2, spring], ...at.slice(2, -2).map(([x]): P => [x * (w / 2 / r), h]), [w / 2, spring], [w / 2, 0]];
  const pos: number[] = [];
  const quad = (a: number[], b: number[], c: number[], e: number[]) => pos.push(...a, ...b, ...c, ...a, ...c, ...e);
  for (let i = 0; i + 1 < at.length; i++) {
    for (const z of [d / 2, -d / 2]) {
      const [p, q, u, v] = [[...at[i], z], [...at[i + 1], z], [...rim[i + 1], z], [...rim[i], z]];
      if (z > 0) quad(p, v, u, q);
      else quad(p, q, u, v);
    }
    quad([...at[i], -d / 2], [...at[i], d / 2], [...at[i + 1], d / 2], [...at[i + 1], -d / 2]);
  }
  const one = new THREE.BufferGeometry();
  one.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  one.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
  one.computeVertexNormals();
  return repeated(one, n, (i) => -len / 2 + (i + 0.5) * w);
}
function repeated(one: THREE.BufferGeometry, n: number, x: (i: number) => number): THREE.BufferGeometry {
  const out = new THREE.BufferGeometry();
  for (const [name, a] of Object.entries(one.attributes)) {
    const all = new Float32Array(a.array.length * n);
    for (let i = 0; i < n; i++) {
      all.set(a.array, i * a.array.length);
      if (name === 'position') for (let k = 0; k < a.count; k++) all[i * a.array.length + k * 3] += x(i);
    }
    out.setAttribute(name, new THREE.Float32BufferAttribute(all, a.itemSize));
  }
  return out;
}

/** Scroll bracket under a cornice: w wide, h high, d deep, its back on z = 0 and its top on y = 0. */
export function bracket(w: number, h: number, d: number): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(d, 0);
  s.bezierCurveTo(d * 1.04, -h * 0.34, d * 0.72, -h * 0.42, d * 0.5, -h * 0.4);
  s.bezierCurveTo(d * 0.3, -h * 0.42, d * 0.42, -h * 0.94, 0, -h);
  const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false, curveSegments: 4 });
  return g.translate(0, 0, -w / 2).rotateY(-Math.PI / 2);
}

/** palm frond or strap leaf: `len` long, hanging, along +x */
export function frond(len: number, w: number, droop: number): THREE.BufferGeometry {
  const pos: number[] = [];
  const at = (t: number, s: number): number[] => {
    const half = (w / 2) * Math.sin(Math.PI * Math.min(1, 0.08 + t * 0.92)) ** 0.7;
    return [Math.sin(t * 1.35) * len * 0.78, len * (0.5 * t - droop * t * t) - Math.abs(s) * half * 0.35, s * half];
  };
  for (let i = 0; i < 6; i++) {
    const [a, b] = [i / 6, (i + 1) / 6];
    for (const [p, q] of [[-1, 0], [0, 1]]) pos.push(...at(a, p), ...at(a, q), ...at(b, q), ...at(a, p), ...at(b, q), ...at(b, p));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
  g.computeVertexNormals();
  return g;
}

/** Back wall of one loggia bay, 4.65 × 8.4 m: painted lunette, door and arabesques. */
export function loggiaWall(): THREE.CanvasTexture {
  const [w, h] = [4.65, 8.4];
  const c = sheet(512, 912);
  c.scale(512 / w, 912 / h);
  c.fillStyle = '#a58a5e';
  c.fillRect(0, 0, w, h);
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, 'rgba(48,28,14,0.6)');
  g.addColorStop(0.35, 'rgba(60,36,18,0.12)');
  g.addColorStop(1, 'rgba(60,36,18,0.34)');
  const [cx, spring] = [w / 2, 3.35];
  // pilasters with arabesques at both sides
  for (const s of [-1, 1]) {
    c.fillStyle = '#c7b38c';
    c.fillRect(cx + s * 1.98 - 0.26, spring - 0.1, 0.52, h - spring);
    c.fillStyle = '#6d3a2a';
    c.fillRect(cx + s * 1.98 - 0.17, spring + 0.3, 0.34, h - spring - 1.4);
    c.strokeStyle = '#d9b769';
    c.lineWidth = 0.025;
    for (let y = spring + 0.5; y < h - 1.4; y += 0.42) {
      for (const d of [-1, 1]) {
        c.beginPath();
        c.arc(cx + s * 1.98 + d * 0.07, y, 0.065, 0, 5.2);
        c.stroke();
      }
      c.beginPath();
      c.moveTo(cx + s * 1.98, y - 0.2);
      c.lineTo(cx + s * 1.98, y + 0.2);
      c.stroke();
    }
  }
  // lunette
  c.save();
  c.beginPath();
  c.arc(cx, spring, 1.62, Math.PI, 0);
  c.closePath();
  c.fillStyle = '#4a4234';
  c.fill();
  c.clip();
  const sky = c.createLinearGradient(0, spring - 1.6, 0, spring);
  sky.addColorStop(0, '#5a6674');
  sky.addColorStop(0.6, '#8f8468');
  sky.addColorStop(1, '#54482f');
  c.fillStyle = sky;
  c.fillRect(cx - 1.7, spring - 1.7, 3.4, 1.7);
  c.fillStyle = 'rgba(28,30,30,0.55)';
  c.fillRect(cx - 1.7, spring - 1.7, 3.4, 1.7);
  c.strokeStyle = 'rgba(196,164,104,0.75)';
  c.lineCap = 'round';
  for (const [r, t] of [[0.62, 0.05], [0.52, 0.02]]) {
    c.lineWidth = t;
    c.beginPath();
    c.arc(cx, spring - 0.74, r, 0, 7);
    c.stroke();
  }
  for (const s of [-1, 1]) for (const [x, y, r] of [[0.98, 0.42, 0.26], [1.3, 0.2, 0.14], [0.82, 1.02, 0.13]]) {
    c.lineWidth = r * 0.14;
    c.beginPath();
    for (let i = 0; i <= 30; i++) {
      const q = (i / 30) * 8;
      c.lineTo(cx + s * (x + Math.cos(q) * r * (1 - i / 42)), spring - y - Math.sin(q) * r * (1 - i / 42));
    }
    c.stroke();
  }
  c.restore();
  for (const [r, colour, t] of [[1.62, '#cdb27a', 0.09], [1.74, '#6d3a2a', 0.06], [1.82, '#cdb27a', 0.05]] as const) {
    c.strokeStyle = colour;
    c.lineWidth = t;
    c.beginPath();
    c.arc(cx, spring, r, Math.PI, 0);
    c.stroke();
  }
  c.fillStyle = '#d2c09a';
  c.fillRect(0, spring - 0.06, w, 0.3);
  c.fillStyle = '#7b6440';
  c.fillRect(0, spring + 0.16, w, 0.05);
  c.fillStyle = '#ccb991';
  c.fillRect(cx - 1.5, h - 4.5, 3.0, 4.5);
  c.fillStyle = '#b6a179';
  c.fillRect(cx - 1.38, h - 4.36, 2.76, 4.36);
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  return smooth(c);
}

/** Lit shop front: shelves behind a curtain of small lamps. */
export function shopWindow(): THREE.CanvasTexture {
  const [w, h] = [2.2, 2.9];
  const c = sheet(384, 512);
  c.scale(384 / w, 512 / h);
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#4a3018');
  g.addColorStop(0.55, '#8a5f30');
  g.addColorStop(1, '#4d331c');
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  const goods = ['#8e3b2c', '#f0e2c0', '#4e6a4a', '#d9a441', '#3f5e78', '#e8d8d0'];
  for (let r = 0; r < 4; r++) {
    const y = 1.25 + r * 0.45;
    c.fillStyle = '#5c3a1e';
    c.fillRect(0.08, y, w - 0.16, 0.035);
    for (let i = 0, x = 0.16; x < w - 0.24; i++) {
      const [bw, bh] = [0.07 + 0.09 * chance(r * 13 + i), 0.13 + 0.2 * chance(r * 7 + i + 0.3)];
      c.fillStyle = goods[Math.floor(chance(r * 5 + i * 3 + 0.6) * goods.length)];
      c.beginPath();
      c.roundRect(x, y - bh, bw, bh, [bw * 0.35, bw * 0.35, 0.01, 0.01]);
      c.fill();
      c.fillStyle = 'rgba(255,240,206,0.3)';
      c.fillRect(x + bw * 0.16, y - bh * 0.86, bw * 0.16, bh * 0.76);
      x += bw + 0.025 + 0.05 * chance(i + r * 3);
    }
  }
  for (let i = 0; i < 150; i++) {
    const [x, y] = [0.06 + Math.floor(chance(i) * 21) * 0.1, 0.05 + chance(i + 0.4) * 1.05];
    const f = c.createRadialGradient(x, y, 0, x, y, 0.045);
    f.addColorStop(0, 'rgba(255,246,214,1)');
    f.addColorStop(0.3, 'rgba(255,214,126,0.9)');
    f.addColorStop(1, 'rgba(255,190,90,0)');
    c.fillStyle = f;
    c.fillRect(x - 0.05, y - 0.05, 0.1, 0.1);
  }
  return smooth(c);
}

export function lettering(w: number, h: number, ground: string, draw: (c: C2) => void): THREE.CanvasTexture {
  const c = sheet(Math.round(w * 200), Math.round(h * 200));
  c.scale(200, 200);
  c.fillStyle = ground;
  c.fillRect(0, 0, w, h);
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  draw(c);
  return smooth(c);
}

/** Drops the sides of upright boxes that lie within one of the solids. All of them hang in `root` at right angles. */
export function dropBuried(root: THREE.Object3D, solids: THREE.Mesh[]): void {
  root.updateMatrixWorld(true);
  const inverse = root.matrixWorld.clone().invert();
  const [m, box, p] = [new THREE.Matrix4(), new THREE.Box3(), new THREE.Vector3()];
  const bounds = solids.map((s) => {
    s.geometry.computeBoundingBox();
    return s.geometry.boundingBox!.clone().applyMatrix4(m.multiplyMatrices(inverse, s.matrixWorld)).expandByScalar(0.004);
  });
  root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.geometry?.type !== 'BoxGeometry' || solids.includes(mesh)) return;
    const g = mesh.geometry;
    m.multiplyMatrices(inverse, mesh.matrixWorld);
    g.computeBoundingBox();
    box.copy(g.boundingBox!).applyMatrix4(m);
    const near = bounds.filter((b) => b.intersectsBox(box));
    const index = g.getIndex()!;
    const at = g.getAttribute('position');
    const kept: number[] = [];
    for (let i = 0; i < index.count; i += 6) {
      const side = Array.from({ length: 6 }, (_, k) => index.getX(i + k));
      const corners = side.map((k) => p.fromBufferAttribute(at, k).applyMatrix4(m).clone());
      if (!near.some((b) => corners.every((c) => b.containsPoint(c)))) kept.push(...side);
    }
    if (kept.length < index.count) g.setIndex(kept);
  });
}

/**
 * The two carriage drives and the arcades between them. Each web springs
 * from two capitals, rises to a transverse arch and then to the centre.
 * The red fillets follow both the ribs and the octagonal lamp surround.
 * commons.wikimedia.org/wiki/File:Perspective_Wiener_Staatsoper.jpg
 * commons.wikimedia.org/wiki/File:Galerie_Staatsoper_Vienne.jpg
 */
export function operaVault(width: number, length: number, spring: number, rise: number) {
  const plaster = 0, stone = 1, red = 2;
  // Share coordinates within each web. The two opposite mouldings keep
  // separate normals on their seam. Painted bands follow the plaster.
  const parts = [plaster, stone, red].map(() => {
    const ids = new Map<number[],number>(), positions: number[] = [], indices: number[] = [];
    return {
      ids,
      triangle(a: number[], b: number[], c: number[]) {
        for (const point of [a,b,c]) {
          let index = ids.get(point);
          if (index === undefined) {
            index = positions.length/3;
            ids.set(point,index);
            positions.push(...point);
          }
          indices.push(index);
        }
      },
      geometry() {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(positions,3));
        g.setIndex(indices);
        g.computeVertexNormals();
        return g;
      },
    };
  });
  const crown = 6.68;
  // One eighth of the bay. t measures distance to the transverse arch,
  // s runs from the midrib to the diagonal. The ribs are part of the
  // shell, so the red edges cannot float or fight with the plaster.
  type Point = [number, number, number];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const swap of [false, true]) {
    // Distances to the midrib (positive) and arris (negative), in metres.
    // The divider at 0.5 is the only point that moves with the web.
    const profile = [
      [0, .07, stone], [.045, .045, plaster], [.06, 0, red], [.09, 0, plaster],
      [.112, 0, red], [.134, 0, plaster], [0.5, 0, plaster], [-.204, 0, red],
      [-.18, 0, plaster], [-.155, 0, red], [-.116, 0, plaster], [-.092, .008, stone],
      [-.067, .065, stone], [-.031, .046, stone], [0, .096, stone],
    ];
    // A circular suspension rose within a four-part octagon. The double
    // bands return across the arch and around the perimeter of the boss.
    const courses = [
      [0, .145, stone], [.104, .125, stone], [.12, .073, stone], [.14, .084, red],
      [.154, .052, -1], [.271, .052, red], [.286, .075, stone], [.308, .107, stone],
      [.33, .035, red], [.345, 0, plaster], [.356, 0, red], [.366, 0, -1],
      [.51, 0, -1], [.67, 0, -1], [.79, 0, -1], [.887, 0, red], [.898, 0, plaster],
      [.909, 0, red], [.925, .01, stone], [.941, .07, stone], [.968, .055, stone], [1, .155, stone],
    ];
    const ring = (i: number) => profile.map(([offset, depth], j): Point => {
      const [r, drop] = courses[i];
      const span = (swap ? width : length) / 2;
      const run = r * span;
      const s = j === profile.length-1 ? 1 : offset < 0 ? 1 + offset / Math.max(.49, run) :
        offset === .5 ? .45 : offset / Math.max(.49, run);
      const octagon = 1 + .41421 * s;
      const shape = r <= .14 ? Math.hypot(1,s) : octagon;
      const t = r / (1 + (shape - 1) * Math.max(0, Math.min(1, (.67-r)/.30)));
      const u = t * s;
      const y = spring + rise * Math.sqrt(Math.max(0, 1-u*u)) +
        (crown-spring-rise)*(1-t*t) - drop - depth * Math.min(1,r/.32);
      return [sx * width/2 * (swap ? u : t), y, sz * length/2 * (swap ? t : u)];
    });
    let last = ring(0);
    for (let i=1; i<courses.length; i++) {
      const row = ring(i);
      for (let j=1; j<profile.length; j++) {
        const band = courses[i-1][2];
        const paint = profile[j-1][2];
        // The four inset panels return at the diagonals, skipping the
        // longitudinal and transverse midribs inside the octagon.
        const inset = j === 8 ? red : stone;
        const into = parts[band < 0 ? (i === 5 ? inset : paint) : band];
        const a = last[j-1], b = row[j-1], c = row[j], d = last[j];
        const flip = (sx === sz) === swap;
        into.triangle(a, flip ? c : b, flip ? b : c);
        if (i > 1) into.triangle(a, flip ? d : c, flip ? c : d);
      }
      // Folded cable on the two faces of each diagonal moulding. Derive
      // its foot from the actual mesh, including the last steep course.
      if (i >= 12) {
        const a = last.at(-2)!, b = row.at(-2)!, c = row.at(-1)!, d = last.at(-1)!;
        const n = Math.max(1, Math.round(Math.hypot(b[0]-a[0], b[1]-a[1], b[2]-a[2])/.13));
        for (let k=0; k<n; k++) {
          const at = (t: number, u: number, relief: number) => {
            const v = (k+t)/n;
            return a.map((x,j) => (x + v*(b[j]-x))*(1-u) + (d[j]+v*(c[j]-d[j]))*u - (j===1 ? relief : 0));
          };
          const tip = at(.95,.94,0), edge = at(.52,.04,.008), root = at(.04,.8,0), fold = at(.56,.57,.032);
          const flip = (sx === sz) === swap;
          parts[stone].triangle(root, flip ? fold : edge, flip ? edge : fold);
          parts[stone].triangle(edge, flip ? fold : tip, flip ? tip : fold);
        }
      }
      last = row;
    }
  }
  const result = parts.map(part => part.geometry());
  // Materials split the vertex buffers. Share the normal at a change
  // of paint on the same web, but keep the abrupt edges of the ribs.
  const ns = result.map(g => g.getAttribute('normal'));
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  for (let i = 0; i < parts.length; i++) for (let j = i + 1; j < parts.length; j++) {
    for (const [point, u] of parts[i].ids) {
      const v = parts[j].ids.get(point);
      if (v === undefined) continue;
      a.fromBufferAttribute(ns[i], u);
      b.fromBufferAttribute(ns[j], v);
      if (a.dot(b) < 0.9) continue;
      a.add(b).normalize();
      ns[i].setXYZ(u, a.x, a.y, a.z);
      ns[j].setXYZ(v, a.x, a.y, a.z);
    }
  }
  return result;
}

/** Folded stone leaves. Each blade has two faces at its midvein and
 * returns into the moulding at the tip, as on the Opera capitals. */
export function operaLeaves(radius: number, count: number, width: number, relief: number, inner = 0) {
  const p: number[] = [];
  for (let i = 0; i < count; i++) {
    const a = 2 * Math.PI * i / count, c = Math.cos(a), s = Math.sin(a);
    const point = (t: number, u: number, h: number) => {
      const r = inner + (radius - inner) * t;
      return [c*r - s*u*width, -h*relief, s*r + c*u*width];
    };
    const base = point(0,0,0), ridge = point(.55,0,1), tip = point(1,0,.2);
    for (const side of [-1,1]) {
      const edge = point(.63,side,.33);
      if (side > 0) p.push(...base,...ridge,...edge,...ridge,...tip,...edge);
      else p.push(...base,...edge,...ridge,...ridge,...edge,...tip);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
  g.computeVertexNormals();
  return g;
}

/** Engaged shafts, alternating hollows and fillets below the capital. */
export function operaShaft(r: number, top: number) {
  const g = turned([[1.21*r,.24],[1.21*r,.52],[1.1*r,.59],[1.16*r,.66],[r,.73],
    [.93*r,top-.45],[r,top-.405],[.95*r,top-.37],[1.06*r,top-.34],[1.06*r,top-.29],
    [1.19*r,top-.17],[1.21*r,top-.11],[1.32*r,top-.08],[1.32*r,top]],24);
  const pos = g.getAttribute('position');
  for (let i=0;i<pos.count;i++) {
    const y = pos.getY(i);
    if (y < .72 || y > top-.44 || Math.cos(12*Math.atan2(pos.getX(i),pos.getZ(i))) < 0) continue;
    pos.setXYZ(i,pos.getX(i)*.92,y,pos.getZ(i)*.92);
  }
  g.computeVertexNormals();
  return g;
}
