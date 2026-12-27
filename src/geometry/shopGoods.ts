import * as THREE from 'three';
import { canvas, rand, smooth } from './shopTextures';

type Ctx = CanvasRenderingContext2D;
type R = () => number;

/** What stands in shop windows, drawn in metres from the lower left corner of a square tile. */
const TILES = [
  'dresses', 'coats', 'suits', 'luxury', 'bags', 'shoes',
  'jewelry', 'watches', 'books', 'music', 'art', 'antiques',
  'cakes', 'chocolate', 'food', 'tins', 'tables', 'dining',
  'bar', 'pharmacy', 'beauty', 'hair', 'optician', 'gift',
  'florist', 'tech', 'posters', 'home', 'lace', 'blinds',
  'wallBooks', 'wallShelves', 'wallBottles', 'wallPanel', 'wallRail', 'wallCafe',
] as const;
type Tile = (typeof TILES)[number];
const COLS = 6;
const SIZE = 2048;
const PX = 128;
const SPAN = 341 / PX;

const BLACK = '#1b1a1d';
const GOLD = '#c79a45';
const WHITE = '#f3efe7';

function fill(c: Ctx, col: string | CanvasGradient, path: () => void) {
  c.fillStyle = col;
  c.beginPath();
  path();
  c.fill();
}
const mix = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
};
/** lit from the left */
const round = (c: Ctx, col: string, x0: number, x1: number) => {
  const g = c.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, mix(col, -0.18));
  g.addColorStop(0.35, mix(col, 0.2));
  g.addColorStop(1, mix(col, -0.4));
  return g;
};
const rect = (c: Ctx, col: string, x: number, y: number, w: number, h: number, r = 0) => fill(c, col, () => c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)));
const solid = (c: Ctx, col: string, x: number, y: number, w: number, h: number, r = 0) => fill(c, round(c, col, x, x + w), () => c.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)));
const oval = (c: Ctx, col: string | CanvasGradient, x: number, y: number, a: number, b = a) => fill(c, col, () => c.ellipse(x, y, a, b, 0, 0, Math.PI * 2));
const ball = (c: Ctx, col: string, x: number, y: number, a: number, b = a) => {
  const g = c.createRadialGradient(x - a * 0.35, y + b * 0.4, a * 0.05, x, y, Math.max(a, b) * 1.1);
  g.addColorStop(0, mix(col, 0.5));
  g.addColorStop(0.45, col);
  g.addColorStop(1, mix(col, -0.45));
  oval(c, g, x, y, a, b);
};
const line = (c: Ctx, col: string, w: number, ...p: number[]) => {
  c.strokeStyle = col;
  c.lineWidth = w;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(p[0], p[1]);
  if (p.length === 6) c.quadraticCurveTo(p[2], p[3], p[4], p[5]);
  else for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
  c.stroke();
};
/** a body of revolution from half widths at heights */
const turned = (c: Ctx, col: string, x: number, y: number, prof: Array<[number, number]>) => {
  const a = Math.max(...prof.map((p) => p[0]));
  fill(c, round(c, col, x - a, x + a), () => {
    c.moveTo(x - prof[0][0], y + prof[0][1]);
    for (const [r, h] of prof) c.lineTo(x - r, y + h);
    for (const [r, h] of [...prof].reverse()) c.lineTo(x + r, y + h);
    c.closePath();
  });
};
const words = (c: Ctx, text: string, x: number, y: number, size: number, col: string, font = 'Georgia, serif') => {
  c.save();
  c.translate(x, y);
  c.scale(size / 40, -size / 40);
  c.font = `600 40px ${font}`;
  c.textAlign = 'center';
  c.fillStyle = col;
  c.fillText(text, 0, 0);
  c.restore();
};
const pick = <T>(r: R, list: readonly T[]) => list[Math.floor(r() * list.length)];

type Outfit = 'dress' | 'gown' | 'coat' | 'suit' | 'casual';
/** headless-shop dummy, 1.75 m with its base */
function dummy(c: Ctx, x: number, outfit: Outfit, col: string, second: string, skin = '#e9dfd2', y = 0) {
  const at = (dx: number) => x + dx;
  const g = round(c, col, x - 0.26, x + 0.26);
  oval(c, '#a9a6a0', x, y + 0.02, 0.19, 0.025);
  // legs
  const legs = outfit === 'suit' || outfit === 'casual' ? second : skin;
  if (outfit !== 'gown')
    for (const s of [-1, 1])
      fill(c, round(c, legs, x + s * 0.09 - 0.08, x + s * 0.09 + 0.08), () => {
        c.moveTo(at(s * 0.02), y + 0.95);
        c.lineTo(at(s * 0.18), y + 0.95);
        c.quadraticCurveTo(at(s * 0.17), y + 0.5, at(s * 0.13), y + 0.07);
        c.lineTo(at(s * 0.06), y + 0.07);
        c.quadraticCurveTo(at(s * 0.05), y + 0.5, at(s * 0.01), y + 0.9);
      });
  for (const s of [-1, 1]) if (outfit !== 'gown') oval(c, BLACK, x + s * 0.1, y + 0.055, 0.055, 0.03);
  // arms
  const sleeve = outfit === 'dress' || outfit === 'gown' ? skin : mix(col, -0.12);
  for (const s of [-1, 1]) {
    line(c, sleeve, 0.072, at(s * 0.185), y + 1.375, at(s * 0.235), y + 1.12);
    line(c, sleeve, 0.062, at(s * 0.235), y + 1.12, at(s * 0.215), y + 0.86);
    ball(c, skin, at(s * 0.212), y + 0.82, 0.026, 0.04);
  }
  // clothes
  const hem = { dress: 0.52, gown: 0.03, coat: 0.45, suit: 0.78, casual: 0.86 }[outfit];
  const wide = { dress: 0.25, gown: 0.3, coat: 0.23, suit: 0.19, casual: 0.18 }[outfit];
  fill(c, g, () => {
    c.moveTo(at(-0.2), y + 1.42);
    c.quadraticCurveTo(at(-0.08), y + 1.5, at(0), y + 1.44);
    c.quadraticCurveTo(at(0.08), y + 1.5, at(0.2), y + 1.42);
    c.quadraticCurveTo(at(0.17), y + 1.2, at(0.13), y + 1.08);
    c.quadraticCurveTo(at(0.2), y + 0.85, at(wide), y + hem);
    c.quadraticCurveTo(at(0), y + hem - 0.03, at(-wide), y + hem);
    c.quadraticCurveTo(at(-0.2), y + 0.85, at(-0.13), y + 1.08);
    c.quadraticCurveTo(at(-0.17), y + 1.2, at(-0.2), y + 1.42);
  });
  if (outfit === 'coat' || outfit === 'suit') {
    if (outfit === 'suit') {
      fill(c, WHITE, () => (c.moveTo(at(-0.06), y + 1.46), c.lineTo(at(0.06), y + 1.46), c.lineTo(at(0), y + 1.16)));
      line(c, second, 0.028, at(0), y + 1.42, at(0), y + 1.2);
    }
    for (const s of [-1, 1]) line(c, mix(col, -0.45), 0.012, at(s * 0.08), y + 1.45, at(s * 0.09), y + 1.3, at(0), y + 1.15);
    line(c, mix(col, -0.45), 0.01, at(0), y + 1.15, at(0), y + hem);
    for (let i = 0; i < 3; i++) oval(c, mix(col, -0.55), x + 0.03, y + 1.1 - i * 0.12, 0.012);
  } else {
    for (const k of [-0.09, 0.02, 0.11]) line(c, mix(col, -0.22), 0.01, at(k * 0.6), y + 1.02, at(k * 1.2), y + 0.8, at(k * 1.7), y + hem + 0.03);
    if (outfit !== 'casual') line(c, second, 0.03, at(-0.13), y + 1.07, at(0), y + 1.05, at(0.13), y + 1.07);
  }
  // neck and head
  rect(c, skin, x - 0.04, y + 1.4, 0.08, 0.14, 0.03);
  ball(c, skin, x, y + 1.63, 0.083, 0.115);
}

function plinth(c: Ctx, x: number, w: number, h: number, col = '#f1ece2') {
  solid(c, col, x - w / 2, 0, w, h);
  rect(c, mix(col, 0.4), x - w / 2, h - 0.02, w, 0.02);
}

function bag(c: Ctx, x: number, y: number, w: number, col: string) {
  const h = w * 0.72;
  c.strokeStyle = mix(col, -0.35);
  c.lineWidth = w * 0.05;
  c.beginPath();
  c.ellipse(x, y + h * 0.95, w * 0.24, h * 0.5, 0, 0, Math.PI);
  c.stroke();
  fill(c, round(c, col, x - w / 2, x + w / 2), () => {
    c.moveTo(x - w * 0.42, y + h);
    c.lineTo(x + w * 0.42, y + h);
    c.quadraticCurveTo(x + w * 0.47, y + h * 0.5, x + w * 0.5, y + h * 0.06);
    c.quadraticCurveTo(x + w * 0.5, y, x + w * 0.44, y);
    c.lineTo(x - w * 0.44, y);
    c.quadraticCurveTo(x - w * 0.5, y, x - w * 0.5, y + h * 0.06);
    c.quadraticCurveTo(x - w * 0.47, y + h * 0.5, x - w * 0.42, y + h);
  });
  line(c, mix(col, -0.45), w * 0.02, x - w * 0.43, y + h * 0.86, x, y + h * 0.38, x + w * 0.43, y + h * 0.86);
  rect(c, GOLD, x - w * 0.05, y + h * 0.52, w * 0.1, w * 0.07, w * 0.02);
}

function shoe(c: Ctx, x: number, y: number, l: number, col: string, heel: number) {
  fill(c, round(c, col, x, x + l), () => {
    c.moveTo(x, y + heel);
    c.quadraticCurveTo(x - l * 0.04, y + heel + l * 0.3, x + l * 0.06, y + heel + l * 0.34);
    c.quadraticCurveTo(x + l * 0.3, y + heel + l * 0.26, x + l * 0.42, y + heel * 0.5 + l * 0.2);
    c.quadraticCurveTo(x + l * 0.75, y + l * 0.2, x + l, y + l * 0.08);
    c.quadraticCurveTo(x + l * 1.02, y, x + l * 0.9, y);
    c.lineTo(x + l * 0.55, y);
    c.quadraticCurveTo(x + l * 0.3, y + heel * 0.6, x + l * 0.16, y + heel);
  });
  if (heel) fill(c, mix(col, -0.4), () => (c.moveTo(x + l * 0.01, y + heel), c.lineTo(x + l * 0.16, y + heel), c.lineTo(x + l * 0.1, y), c.lineTo(x + l * 0.05, y)));
  oval(c, mix(col, -0.6), x + l * 0.17, y + heel + l * 0.3, l * 0.1, l * 0.03);
}

function books(c: Ctx, r: R, x0: number, x1: number, y: number, top: number) {
  const cols = ['#8c3030', '#2f4d74', '#d8c48a', '#3d6348', '#e9e2d0', '#62406a', '#b9672f', '#25262b', '#a9b6bd', '#d9d3c4'];
  for (let x = x0; x < x1 - 0.02; ) {
    const w = Math.min(0.018 + r() * 0.03, x1 - x), h = (top - y) * (0.68 + r() * 0.28);
    const col = pick(r, cols);
    solid(c, col, x, y, w - 0.002, h);
    if (r() < 0.6) rect(c, mix(col, r() < 0.5 ? 0.55 : -0.4), x + w * 0.2, y + h * 0.68, w * 0.55, h * 0.12);
    x += w;
  }
}

function cover(c: Ctx, r: R, x: number, y: number, w: number, h: number) {
  const col = pick(r, ['#a53a32', '#29507a', '#d9b657', '#ece6d8', '#44705a', '#2b2b30', '#c87848']);
  rect(c, 'rgba(0,0,0,.3)', x + 0.012, y - 0.01, w, h);
  rect(c, col, x, y, w, h, 0.004);
  const ink = col === '#ece6d8' || col === '#d9b657' ? '#2b2b30' : '#f3eee2';
  oval(c, mix(col, 0.35), x + w / 2, y + h * 0.36, w * 0.3, h * 0.2);
  rect(c, ink, x + w * 0.14, y + h * 0.78, w * 0.72, h * 0.05);
  rect(c, ink, x + w * 0.24, y + h * 0.69, w * 0.52, h * 0.03);
}

function bottle(c: Ctx, x: number, y: number, h: number, col: string, label = '#efe7d3') {
  const w = h * 0.15;
  turned(c, col, x, y, [[w, 0], [w, h * 0.58], [w * 0.75, h * 0.68], [w * 0.32, h * 0.76], [w * 0.32, h * 0.93], [w * 0.4, h * 0.94], [w * 0.4, h]]);
  rect(c, label, x - w * 0.9, y + h * 0.18, w * 1.8, h * 0.26);
}

function jar(c: Ctx, x: number, y: number, h: number, col: string, lid = GOLD) {
  solid(c, col, x - h * 0.34, y, h * 0.68, h * 0.84, h * 0.1);
  solid(c, lid, x - h * 0.31, y + h * 0.8, h * 0.62, h * 0.18, h * 0.03);
  rect(c, WHITE, x - h * 0.26, y + h * 0.22, h * 0.52, h * 0.32, 0.005);
}

function shelf(c: Ctx, y: number, col = '#a98a62', x0 = 0, x1 = SPAN) {
  rect(c, 'rgba(0,0,0,.25)', x0, y - 0.07, x1 - x0, 0.05);
  rect(c, col, x0, y - 0.03, x1 - x0, 0.03);
  rect(c, mix(col, 0.35), x0, y - 0.006, x1 - x0, 0.006);
}

function pendant(c: Ctx, x: number, y: number, col = '#ffe3a6') {
  line(c, '#4a3a28', 0.012, x, SPAN, x, y + 0.14);
  const g = c.createRadialGradient(x, y, 0.02, x, y, 0.36);
  g.addColorStop(0, 'rgba(255,226,160,.55)');
  g.addColorStop(1, 'rgba(255,226,160,0)');
  oval(c, g, x, y, 0.36);
  turned(c, col, x, y - 0.08, [[0.16, 0], [0.13, 0.1], [0.05, 0.2], [0.02, 0.24]]);
}

function chair(c: Ctx, x: number, s: 1 | -1, col = '#4a2c1a') {
  // bentwood
  for (const k of [0.02, 0.36]) line(c, col, 0.028, x + s * k, 0, x + s * (k + 0.02), 0.45);
  line(c, col, 0.03, x, 0.45, x - s * 0.06, 0.75, x - s * 0.02, 0.92);
  c.strokeStyle = col;
  c.lineWidth = 0.022;
  c.beginPath();
  c.ellipse(x + s * 0.02, 0.72, 0.05, 0.16, 0, 0, Math.PI * 2);
  c.stroke();
  rect(c, mix(col, 0.25), Math.min(x, x + s * 0.4), 0.43, 0.4, 0.045, 0.02);
}

function cake(c: Ctx, r: R, x: number, y: number, kind: number) {
  const [body, top] = [['#5a2f1c', '#3a1c10'], ['#f0dcb4', '#f7efe0'], ['#e9b7bf', '#c84b5c'], ['#c98f4a', '#8a5527'], ['#dfe5c4', '#9db56a']][kind % 5];
  solid(c, body, x - 0.13, y, 0.26, 0.085, 0.012);
  oval(c, top, x, y + 0.088, 0.13, 0.024);
  rect(c, mix(body, 0.45), x - 0.128, y + 0.038, 0.256, 0.01);
  for (let i = 0; i < 5; i++) ball(c, kind % 5 === 0 ? '#e2b46a' : pick(r, ['#b3202e', '#f6efe2', '#6b3a22']), x - 0.095 + i * 0.047, y + 0.105, 0.016);
}

function stand(c: Ctx, x: number, y: number, h: number, w = 0.17) {
  turned(c, '#e9e6e0', x, y, [[0.08, 0], [0.03, 0.02], [0.018, h * 0.5], [0.03, h - 0.02], [w, h - 0.012], [w, h]]);
}

function pot(c: Ctx, r: R, x: number, y: number, h: number, flowers: string[]) {
  turned(c, pick(r, ['#8a5a3c', '#e8e2d6', '#5b6468']), x, y, [[0.09, 0], [0.12, 0.2], [0.13, 0.2], [0.13, 0.23]]);
  for (let i = 0; i < 9; i++) {
    const a = (i - 4) * 0.045 + (r() - 0.5) * 0.04, t = h * (0.65 + r() * 0.35);
    line(c, pick(r, ['#3f6b3a', '#547f45', '#2f5633']), 0.012, x + a * 0.3, y + 0.22, x + a * 0.6, y + t * 0.7, x + a, y + t);
    fill(c, '#4a7a40', () => c.ellipse(x + a * 0.7 + 0.03, y + t * 0.72, 0.05, 0.018, 0.7, 0, Math.PI * 2));
  }
  for (let i = 0; i < 9; i++) {
    const fx = x + (r() - 0.5) * 0.4, fy = y + h * (0.62 + r() * 0.42), col = pick(r, flowers);
    for (let k = 0; k < 5; k++) oval(c, col, fx + Math.cos(k * 1.257) * 0.024, fy + Math.sin(k * 1.257) * 0.024, 0.021);
    oval(c, mix(col, -0.3), fx, fy, 0.013);
  }
}

function picture(c: Ctx, r: R, x: number, y: number, w: number, h: number, kind: number) {
  rect(c, 'rgba(0,0,0,.28)', x + 0.02, y - 0.025, w, h);
  solid(c, kind % 3 ? '#b18a45' : '#2b2622', x, y, w, h, 0.005);
  const e = 0.045;
  c.save();
  c.beginPath();
  c.rect(x + e, y + e, w - 2 * e, h - 2 * e);
  c.clip();
  const g = c.createLinearGradient(0, y, 0, y + h);
  if (kind % 3 === 1) {
    // landscape
    g.addColorStop(0, '#4c5a35');
    g.addColorStop(0.45, '#8a9a62');
    g.addColorStop(0.5, '#e0d3b4');
    g.addColorStop(1, '#7f9cb0');
    rect(c, '#888888', x, y, w, h);
    fill(c, g, () => c.rect(x, y, w, h));
    for (let i = 0; i < 5; i++) ball(c, '#52663c', x + w * (0.1 + r() * 0.8), y + h * (0.4 + r() * 0.1), w * 0.1, h * 0.09);
  } else if (kind % 3 === 2) {
    // portrait
    rect(c, '#3c2f26', x, y, w, h);
    ball(c, '#4a2f33', x + w / 2, y + h * 0.18, w * 0.36, h * 0.3);
    ball(c, '#d9b490', x + w / 2, y + h * 0.6, w * 0.13, h * 0.15);
    oval(c, '#3a2417', x + w / 2, y + h * 0.71, w * 0.14, h * 0.07);
  } else {
    // abstract
    rect(c, '#efe8da', x, y, w, h);
    for (let i = 0; i < 6; i++) {
      c.globalAlpha = 0.85;
      oval(c, pick(r, ['#c4502f', '#264b73', '#d9a530', '#30302f', '#7fa39a']), x + w * r(), y + h * r(), w * (0.08 + r() * 0.2), h * (0.05 + r() * 0.18));
    }
    c.globalAlpha = 1;
  }
  c.restore();
}

function bust(c: Ctx, x: number, y: number, h: number, col: string, jewel: string, r: R) {
  fill(c, round(c, col, x - h * 0.36, x + h * 0.36), () => {
    c.moveTo(x - h * 0.12, y + h);
    c.quadraticCurveTo(x - h * 0.12, y + h * 0.72, x - h * 0.38, y + h * 0.6);
    c.quadraticCurveTo(x - h * 0.42, y + h * 0.2, x - h * 0.24, y);
    c.lineTo(x + h * 0.24, y);
    c.quadraticCurveTo(x + h * 0.42, y + h * 0.2, x + h * 0.38, y + h * 0.6);
    c.quadraticCurveTo(x + h * 0.12, y + h * 0.72, x + h * 0.12, y + h);
  });
  const n = 15;
  for (let i = 0; i <= n; i++) {
    const a = Math.PI * (i / n);
    ball(c, jewel, x - Math.cos(a) * h * 0.2, y + h * 0.66 - Math.sin(a) * h * 0.3, h * (0.02 + 0.022 * Math.sin(a)));
  }
  if (r() < 0.6) ball(c, pick(r, ['#2f6f5a', '#a3243a', '#2a4a92']), x, y + h * 0.31, h * 0.055, h * 0.07);
}

function draw(name: Tile, c: Ctx, r: R) {
  const S = SPAN;
  switch (name) {
    case 'dresses':
      dummy(c, 0.42, 'dress', '#a8323c', '#2b2024');
      dummy(c, 1.18, 'casual', '#ece4d4', '#33465e', '#efe6da');
      dummy(c, 1.9, 'dress', '#2f4d47', GOLD);
      plinth(c, 2.36, 0.34, 0.5);
      bag(c, 2.36, 0.5, 0.27, '#c08a56');
      break;
    case 'coats':
      dummy(c, 0.5, 'coat', '#b98d5c', '#2b2b2e');
      dummy(c, 1.3, 'gown', '#23283a', '#b9b4aa');
      dummy(c, 2.1, 'coat', '#55565c', '#c9b79a');
      break;
    case 'suits':
      dummy(c, 0.45, 'suit', '#28303f', '#28303f');
      dummy(c, 1.25, 'suit', '#6b6256', '#4a443c');
      plinth(c, 2.05, 0.62, 0.62, '#5b4230');
      for (let i = 0; i < 4; i++) solid(c, ['#e9eef2', '#c4d3e0', '#e9d9d6', '#f3efe7'][i], 1.8, 0.62 + i * 0.05, 0.38, 0.047, 0.015);
      shoe(c, 2.08, 0.82 - 0.2, 0.27, '#5a2f1c', 0.02);
      line(c, '#7a2430', 0.05, 1.88, 1.35, 1.88, 0.98);
      line(c, '#28406a', 0.05, 2.02, 1.35, 2.02, 0.98);
      line(c, '#8a8a90', 0.02, 1.78, 1.36, 2.32, 1.36);
      break;
    case 'luxury':
      plinth(c, 0.45, 0.46, 0.78);
      bag(c, 0.45, 0.78, 0.36, BLACK);
      dummy(c, 1.3, 'coat', '#ded3c0', '#2b2b2e');
      plinth(c, 2.12, 0.46, 0.5);
      bag(c, 2.12, 0.5, 0.33, '#8a5a34');
      break;
    case 'bags':
      plinth(c, 0.36, 0.42, 0.42);
      plinth(c, 0.98, 0.42, 0.86);
      plinth(c, 1.62, 0.42, 0.58);
      plinth(c, 2.24, 0.42, 1.02);
      bag(c, 0.36, 0.42, 0.34, '#a5402f');
      bag(c, 0.98, 0.86, 0.32, '#d8c19a');
      bag(c, 1.62, 0.58, 0.36, '#26354a');
      bag(c, 2.24, 1.02, 0.3, '#6d3f22');
      break;
    case 'shoes':
      for (const [x, w, h] of [[0.4, 0.6, 0.3], [1.06, 0.6, 0.62], [1.72, 0.6, 0.42], [2.34, 0.5, 0.8]]) plinth(c, x, w, h, '#e6ddce');
      shoe(c, 0.16, 0.3, 0.25, '#23211f', 0.08);
      shoe(c, 0.44, 0.3, 0.25, '#23211f', 0.08);
      shoe(c, 0.82, 0.62, 0.27, '#7a4526', 0.025);
      shoe(c, 1.1, 0.62, 0.27, '#7a4526', 0.025);
      shoe(c, 1.48, 0.42, 0.25, '#a8323c', 0.09);
      shoe(c, 1.76, 0.42, 0.25, '#a8323c', 0.09);
      shoe(c, 2.2, 0.8, 0.27, '#d9cfbd', 0.02);
      break;
    case 'jewelry':
      rect(c, '#2b2230', 0, 0, S, 0.62);
      rect(c, '#4b3a50', 0, 0.6, S, 0.02);
      for (let i = 0; i < 4; i++) bust(c, 0.36 + i * 0.65, 0.62, 0.3 + (i % 2) * 0.1, i % 2 ? '#e9e1d4' : '#1f1a22', i % 2 ? GOLD : '#eef2f6', r);
      for (let i = 0; i < 9; i++) {
        const x = 0.1 + i * 0.3;
        solid(c, '#efe8dc', x, 0.42, 0.1, 0.07, 0.02);
        c.strokeStyle = i % 2 ? '#dfe3e8' : GOLD;
        c.lineWidth = 0.009;
        c.beginPath();
        c.arc(x + 0.05, 0.505, 0.024, 0, Math.PI * 2);
        c.stroke();
        ball(c, '#f6fbff', x + 0.05, 0.535, 0.01);
      }
      break;
    case 'watches':
      rect(c, '#23272d', 0, 0, S, 0.6);
      rect(c, '#59616a', 0, 0.585, S, 0.015);
      for (let i = 0; i < 6; i++) {
        const x = 0.24 + i * 0.44, y = 0.6 + (i % 2) * 0.14;
        if (i % 2) solid(c, '#e9e4da', x - 0.1, 0.6, 0.2, 0.14);
        line(c, pick(r, ['#5a3420', '#1c1c20', '#b9bdc2']), 0.055, x, y, x, y + 0.27);
        ball(c, i % 3 ? '#c9ccd0' : GOLD, x, y + 0.14, 0.062);
        oval(c, i % 2 ? '#f4f1ea' : '#1d2c4a', x, y + 0.14, 0.047);
        for (let k = 0; k < 12; k++) oval(c, i % 2 ? '#333333' : '#e6e6e6', x + Math.sin(k * 0.5236) * 0.038, y + 0.14 + Math.cos(k * 0.5236) * 0.038, 0.0035);
        line(c, i % 2 ? '#222222' : '#f0f0f0', 0.006, x - 0.018, y + 0.155, x, y + 0.14, x + 0.028, y + 0.155);
      }
      break;
    case 'books':
      plinth(c, 0.66, 1.1, 0.5, '#6b4a32');
      plinth(c, 1.98, 1.1, 0.72, '#6b4a32');
      for (let i = 0; i < 4; i++) cover(c, r, 0.16 + i * 0.26, 0.5, 0.2, 0.29);
      for (let i = 0; i < 4; i++) cover(c, r, 1.48 + i * 0.26, 0.72, 0.2, 0.29);
      for (let i = 0; i < 6; i++) solid(c, pick(r, ['#8c3030', '#2f4d74', '#d8c48a', '#3d6348', '#e9e2d0']), 0.2 + r() * 0.03, i * 0.05, 0.3, 0.046);
      for (let i = 0; i < 5; i++) cover(c, r, 0.2 + i * 0.5, 0.06, 0.18, 0.26);
      break;
    case 'music':
      for (const [x, k] of [[0.5, 1], [1.25, 1.25], [2.05, 1]]) {
        const y = 0.3;
        plinth(c, x, 0.5, 0.3, '#4a3022');
        for (const [dy, a] of [[0.13, 0.13], [0.33, 0.1]]) ball(c, '#9a4f22', x, y + dy * k, a * k, 0.13 * k);
        rect(c, '#2a1a12', x - 0.014 * k, y + 0.12 * k, 0.028 * k, 0.6 * k);
        for (const s of [-1, 1]) line(c, '#2a1a12', 0.008, x + s * 0.05 * k, y + 0.16 * k, x + s * 0.035 * k, y + 0.22 * k, x + s * 0.05 * k, y + 0.29 * k);
        ball(c, '#7a3c1a', x, y + 0.73 * k, 0.022 * k);
      }
      break;
    case 'art':
      picture(c, r, 0.16, 0.62, 0.86, 0.66, 1);
      picture(c, r, 1.2, 0.5, 0.5, 0.66, 2);
      picture(c, r, 1.86, 0.44, 0.68, 0.86, 0);
      for (const [x, y] of [[0.59, 0.62], [1.45, 0.5], [2.2, 0.44]]) for (const s of [-1, 0, 1]) line(c, '#6b4a32', 0.025, x, y + 0.05, x + s * 0.24, 0);
      break;
    case 'antiques':
      // chest with brass handles, clock, vase, chair
      solid(c, '#6d3f22', 0.2, 0.1, 1.1, 0.72, 0.02);
      for (let i = 0; i < 3; i++) {
        rect(c, '#8a5530', 0.25, 0.15 + i * 0.22, 1, 0.19, 0.01);
        for (const x of [0.5, 1]) oval(c, GOLD, x, 0.245 + i * 0.22, 0.035, 0.014);
      }
      for (const x of [0.24, 1.2]) rect(c, '#4a2a18', x, 0, 0.06, 0.1);
      turned(c, '#3a5a86', 0.45, 0.82, [[0.05, 0], [0.12, 0.14], [0.13, 0.22], [0.05, 0.33], [0.07, 0.36]]);
      turned(c, GOLD, 0.95, 0.82, [[0.14, 0], [0.12, 0.05], [0.07, 0.08], [0.11, 0.18], [0.11, 0.3], [0.03, 0.38], [0.01, 0.44]]);
      oval(c, WHITE, 0.95, 1.05, 0.075);
      line(c, BLACK, 0.007, 0.95, 1.1, 0.95, 1.05, 0.985, 1.05);
      picture(c, r, 1.5, 1.0, 0.9, 0.7, 1);
      solid(c, '#7d2f33', 1.72, 0.42, 0.5, 0.1, 0.03);
      solid(c, '#7d2f33', 1.76, 0.56, 0.42, 0.4, 0.12);
      for (const x of [1.73, 2.17]) line(c, '#6d3f22', 0.04, x, 0.44, x - 0.02, 0);
      break;
    case 'cakes':
      rect(c, '#efe6d8', 0, 0, S, 0.56);
      rect(c, '#fffaf0', 0, 0.54, S, 0.025);
      for (let i = 0; i < 6; i++) {
        const h = 0.1 + ((i * 7) % 3) * 0.12;
        stand(c, 0.24 + i * 0.44, 0.565, h);
        cake(c, r, 0.24 + i * 0.44, 0.565 + h, i * 2 + 1);
      }
      for (let i = 0; i < 9; i++) {
        solid(c, pick(r, ['#e9b7bf', '#c98f4a', '#5a2f1c', '#f0dcb4']), 0.1 + i * 0.29, 0.3, 0.13, 0.07, 0.03);
        ball(c, '#b3202e', 0.165 + i * 0.29, 0.385, 0.017);
      }
      break;
    case 'chocolate':
      rect(c, '#3b2318', 0, 0, S, 0.5);
      rect(c, GOLD, 0, 0.49, S, 0.012);
      for (let i = 0; i < 4; i++) {
        const x = 0.36 + i * 0.66;
        for (let k = 0; k < 4; k++) for (let j = 0; j < 4 - k; j++) ball(c, (j + k) % 3 ? '#4a2614' : '#e6d2ae', x - 0.15 + k * 0.05 + j * 0.1, 0.55 + k * 0.085, 0.048);
        const bx = x + 0.33;
        if (i < 3) {
          const col = ['#7a1f2c', '#214437', '#d9b45a'][i];
          solid(c, col, bx - 0.13, 0.5, 0.26, 0.17, 0.01);
          rect(c, mix(col, 0.6), bx - 0.015, 0.5, 0.03, 0.17);
          for (const s of [-1, 1]) oval(c, mix(col, 0.6), bx + s * 0.04, 0.69, 0.042, 0.02);
        }
      }
      break;
    case 'food':
      rect(c, '#8a6a46', 0, 0, S, 0.5);
      for (let i = 0; i < 14; i++) line(c, '#6b4f32', 0.006, 0.1 + i * 0.19, 0, 0.1 + i * 0.19, 0.5);
      rect(c, '#b08c60', 0, 0.48, S, 0.03);
      for (let i = 0; i < 5; i++) jar(c, 0.14 + i * 0.2, 0.51, 0.17 + (i % 2) * 0.05, pick(r, ['#a8481f', '#c99a2e', '#7a1f2c', '#5d7034']));
      for (let i = 0; i < 4; i++) bottle(c, 1.24 + i * 0.13, 0.51, 0.34, pick(r, ['#2f4426', '#5b2028', '#c4b25a']));
      ball(c, '#e0b24c', 1.98, 0.63, 0.17, 0.12);
      fill(c, '#f4dc92', () => (c.moveTo(1.98, 0.63), c.lineTo(2.15, 0.6), c.lineTo(2.1, 0.7)));
      for (let i = 0; i < 3; i++) ball(c, '#c48a4a', 2.28 + i * 0.13, 0.575, 0.08, 0.06);
      line(c, '#8a8a90', 0.015, 0, 1.85, S, 1.85);
      for (let i = 0; i < 5; i++) line(c, i % 2 ? '#8a3a2a' : '#6e2a22', 0.07, 0.3 + i * 0.24, 1.78, 0.32 + i * 0.24, 1.45);
      break;
    case 'tins':
      for (let y = 0; y < 8; y++)
        for (let x = 0; x < 6; x++) {
          const [tx, ty] = [0.06 + x * 0.445, 0.1 + y * 0.32];
          solid(c, '#d9cf3c', tx, ty, 0.34, 0.2, 0.06);
          rect(c, '#efe66a', tx + 0.03, ty + 0.03, 0.28, 0.14, 0.04);
          words(c, 'Nuri', tx + 0.17, ty + 0.07, 0.1, '#2f7a3c', 'Georgia, serif');
        }
      break;
    case 'tables':
    case 'dining':
      for (const x of [0.66, 2.0]) {
        const cloth = name === 'dining';
        chair(c, x - 0.52, 1);
        chair(c, x + 0.52, -1);
        if (cloth) {
          fill(c, round(c, '#f1ece2', x - 0.42, x + 0.42), () => (c.moveTo(x - 0.38, 0.75), c.lineTo(x + 0.38, 0.75), c.quadraticCurveTo(x + 0.4, 0.5, x + 0.44, 0.24), c.lineTo(x - 0.44, 0.24), c.quadraticCurveTo(x - 0.4, 0.5, x - 0.38, 0.75)));
          for (const s of [-1, 1]) turned(c, '#dfe8ec', x + s * 0.2, 0.75, [[0.035, 0], [0.006, 0.01], [0.006, 0.09], [0.04, 0.13], [0.034, 0.2]]);
          rect(c, WHITE, x - 0.012, 0.75, 0.024, 0.16);
          ball(c, '#ffd27a', x, 0.94, 0.02, 0.035);
        } else {
          line(c, '#2f2a26', 0.045, x, 0.04, x, 0.72);
          rect(c, '#2f2a26', x - 0.22, 0.02, 0.44, 0.03, 0.01);
          oval(c, '#e4dfd6', x, 0.735, 0.36, 0.03);
          turned(c, WHITE, x - 0.14, 0.75, [[0.05, 0], [0.025, 0.012], [0.045, 0.07]]);
          turned(c, WHITE, x + 0.16, 0.75, [[0.05, 0], [0.025, 0.012], [0.045, 0.07]]);
          turned(c, '#8a5a34', x + 0.02, 0.75, [[0.05, 0], [0.06, 0.05], [0.02, 0.06]]);
        }
        pendant(c, x, 1.95);
      }
      break;
    case 'bar':
      solid(c, '#4a2418', 0, 0, S, 1.02);
      for (let i = 0; i < 5; i++) rect(c, '#5e3222', 0.06 + i * 0.53, 0.12, 0.44, 0.76, 0.01);
      rect(c, '#8f5a36', 0, 1.0, S, 0.06);
      line(c, GOLD, 0.03, 0, 0.16, S, 0.16);
      for (let i = 0; i < 4; i++) {
        const x = 0.36 + i * 0.64;
        solid(c, '#6e1f26', x - 0.17, 0.72, 0.34, 0.08, 0.035);
        line(c, '#b0b0b4', 0.03, x, 0.72, x, 0.06);
        oval(c, '#8a8a8e', x, 0.03, 0.16, 0.025);
      }
      for (let i = 0; i < 4; i++) turned(c, '#e6eef2', 0.6 + i * 0.5, 1.06, [[0.035, 0], [0.006, 0.01], [0.006, 0.1], [0.055, 0.17]]);
      break;
    case 'pharmacy':
      rect(c, '#f0ece2', 0, 0, S, 0.6);
      rect(c, '#2f7f54', 0, 0.5, S, 0.03);
      for (let i = 0; i < 8; i++) {
        const x = 0.06 + i * 0.33, h = 0.16 + r() * 0.12, col = pick(r, ['#dfe9ef', '#cfe3d4', '#f0e2c4', '#e6cfd2']);
        solid(c, col, x, 0.6, 0.24, h, 0.006);
        rect(c, pick(r, ['#2f7f54', '#2f5f9a', '#b3343c']), x, 0.6 + h * 0.62, 0.24, h * 0.16);
      }
      for (let i = 0; i < 4; i++) {
        turned(c, '#f4f1ea', 0.36 + i * 0.64, 0.9, [[0.07, 0], [0.1, 0.05], [0.1, 0.22], [0.06, 0.27], [0.08, 0.29], [0.02, 0.36]]);
        rect(c, '#2f5f9a', 0.29 + i * 0.64, 1.0, 0.14, 0.06, 0.02);
      }
      shelf(c, 0.9, '#8a6a46');
      break;
    case 'beauty':
      rect(c, '#f6f0ee', 0, 0, S, 0.62);
      for (let i = 0; i < 11; i++) {
        const x = 0.14 + i * 0.24, h = 0.13 + r() * 0.13, col = pick(r, ['#e8b4bd', '#e6d3a6', '#c4d9de', '#d9c4dc', '#33333a', '#e3a07c']);
        solid(c, col, x - 0.045, 0.62, 0.09, h * 0.72, 0.012);
        solid(c, i % 2 ? GOLD : '#d9dbde', x - 0.022, 0.62 + h * 0.72, 0.044, h * 0.3, 0.008);
      }
      ball(c, '#ecd8c8', 1.33, 1.55, 0.01);
      break;
    case 'hair':
      for (const x of [0.62, 1.98]) {
        solid(c, '#b9b4ae', x - 0.36, 0.9, 0.72, 1.05, 0.03);
        const g = c.createLinearGradient(x - 0.3, 0.9, x + 0.3, 1.9);
        g.addColorStop(0, '#9fb2ba');
        g.addColorStop(0.5, '#dfe9ec');
        g.addColorStop(1, '#a8bac2');
        fill(c, g, () => c.roundRect(x - 0.31, 0.95, 0.62, 0.95, 0.02));
        solid(c, '#26262a', x - 0.27, 0.46, 0.54, 0.13, 0.05);
        solid(c, '#2f2f34', x - 0.24, 0.6, 0.48, 0.48, 0.1);
        line(c, '#b0b0b4', 0.06, x, 0.46, x, 0.05);
        oval(c, '#8a8a8e', x, 0.03, 0.24, 0.03);
      }
      break;
    case 'optician':
      for (const [y, k] of [[0.55, 0], [0.92, 0.18], [1.29, 0]]) {
        rect(c, 'rgba(210,228,234,.75)', 0.05, y - 0.02, S - 0.1, 0.02);
        for (let i = 0; i < 5; i++) {
          const x = 0.32 + k + i * 0.48, col = pick(r, ['#1d1d20', '#7a4a26', '#a8323c', GOLD, '#2f4d74']);
          c.strokeStyle = col;
          c.lineWidth = 0.013;
          for (const s of [-1, 1]) {
            c.fillStyle = i % 3 === 1 ? 'rgba(40,44,50,.8)' : 'rgba(190,215,225,.45)';
            c.beginPath();
            c.ellipse(x + s * 0.055, y + 0.05, 0.043, 0.036, 0, 0, Math.PI * 2);
            c.fill();
            c.stroke();
          }
          line(c, col, 0.011, x - 0.013, y + 0.056, x, y + 0.066, x + 0.013, y + 0.056);
        }
      }
      break;
    case 'gift':
      rect(c, '#7a5638', 0, 0, S, 0.45);
      shelf(c, 0.48, '#a3794e');
      shelf(c, 0.98, '#a3794e');
      for (let i = 0; i < 5; i++) {
        // snow globes and mugs
        const x = 0.24 + i * 0.54;
        ball(c, '#c4dbe6', x, 0.61, 0.085);
        fill(c, '#5b6b74', () => (c.moveTo(x - 0.045, 0.56), c.lineTo(x, 0.67), c.lineTo(x + 0.045, 0.56)));
        solid(c, '#6d2f26', x - 0.075, 0.48, 0.15, 0.06, 0.01);
        const col = pick(r, ['#b3343c', '#f0ebe0', '#264b73', '#d9a530']);
        solid(c, col, x + 0.17, 0.48, 0.1, 0.12, 0.01);
        c.strokeStyle = col;
        c.lineWidth = 0.014;
        c.beginPath();
        c.arc(x + 0.28, 0.54, 0.03, -1.5, 1.5);
        c.stroke();
      }
      for (let i = 0; i < 4; i++) {
        const x = 0.3 + i * 0.66;
        for (let k = 0; k < 3; k++) for (let j = 0; j < 3 - k; j++) {
          ball(c, '#c22f36', x - 0.09 + k * 0.045 + j * 0.09, 1.02 + k * 0.075, 0.042);
          oval(c, '#e8c35a', x - 0.09 + k * 0.045 + j * 0.09, 1.02 + k * 0.075, 0.02);
        }
        ball(c, '#a3713f', x + 0.33, 1.06, 0.075, 0.085);
        ball(c, '#a3713f', x + 0.33, 1.19, 0.06);
        for (const s of [-1, 1]) ball(c, '#8a5a2e', x + 0.33 + s * 0.045, 1.245, 0.02);
      }
      break;
    case 'florist':
      for (let i = 0; i < 5; i++) pot(c, r, 0.28 + i * 0.53, i % 2 ? 0.42 : 0, 0.75, [['#d9485c', '#e88a98'], ['#f0cf52', '#f6e9b0'], ['#f3efe7', '#e6d3e6'], ['#a356a8', '#d9a0d6'], ['#e07a3a', '#f0b27a']][i]);
      for (const i of [1, 3]) solid(c, '#6b5138', 0.28 + i * 0.53 - 0.2, 0, 0.4, 0.42);
      break;
    case 'tech':
      rect(c, '#c9b492', 0.05, 0.72, S - 0.1, 0.05, 0.01);
      for (const x of [0.2, 1.3, 2.42]) rect(c, '#ab9572', x, 0, 0.06, 0.72);
      for (let i = 0; i < 5; i++) {
        const x = 0.34 + i * 0.5, w = i % 2 ? 0.09 : 0.32, h = i % 2 ? 0.18 : 0.21;
        solid(c, '#2a2b2f', x - w / 2, 0.79, w, h, 0.012);
        const g = c.createLinearGradient(x - w / 2, 0.8, x + w / 2, 1);
        g.addColorStop(0, ['#2f6fb0', '#c4506a', '#3f8f7a'][i % 3]);
        g.addColorStop(1, ['#a8d0ea', '#f0c06a', '#c4e0a8'][i % 3]);
        fill(c, g, () => c.rect(x - w / 2 + 0.012, 0.802, w - 0.024, h - 0.024));
      }
      break;
    case 'posters': {
      const bills: Array<[string, string, string, string]> = [['#7a1f2c', '#f0d89a', 'KONZERT', 'Mozart · Strauss'], ['#1f3a5a', '#f3efe7', 'THEATER', 'Heute 19.30 Uhr'], ['#e6d9b8', '#2b2b30', 'WIEN', 'Ausstellung']];
      bills.forEach(([bg, ink, big, small], i) => {
        const x = 0.1 + i * 0.86;
        rect(c, 'rgba(0,0,0,.3)', x + 0.015, 0.6 - 0.02, 0.74, 1.08);
        rect(c, '#3a3632', x, 0.6, 0.74, 1.08);
        rect(c, bg, x + 0.03, 0.63, 0.68, 1.02);
        words(c, big, x + 0.37, 1.44, 0.13, ink, 'Futura, Arial, sans-serif');
        ball(c, mix(ink, -0.1), x + 0.37, 1.13, 0.2);
        ball(c, bg, x + 0.45, 1.16, 0.15);
        words(c, small, x + 0.37, 0.78, 0.065, ink);
      });
      break;
    }
    case 'home':
      solid(c, '#8a6a46', 0.15, 0.68, 1.5, 0.05, 0.01);
      for (const x of [0.22, 1.52]) rect(c, '#75583a', x, 0, 0.06, 0.68);
      for (let i = 0; i < 3; i++) {
        const x = 0.42 + i * 0.46;
        for (let k = 0; k < 4; k++) oval(c, k % 2 ? '#d3dde6' : WHITE, x, 0.74 + k * 0.016, 0.13, 0.016);
        turned(c, WHITE, x, 0.8, [[0.05, 0], [0.075, 0.05], [0.06, 0.1], [0.02, 0.12], [0.012, 0.15]]);
      }
      turned(c, '#c4a45a', 2.1, 0, [[0.16, 0], [0.02, 0.04], [0.02, 1.2], [0.2, 1.2], [0.13, 1.5]]);
      solid(c, '#5d6e66', 1.78, 0.2, 0.66, 0.26, 0.05);
      solid(c, '#6b7e75', 1.8, 0.44, 0.62, 0.4, 0.1);
      break;
    case 'lace': {
      for (const x of [0.66, 2]) pendant(c, x, 1.9);
      line(c, GOLD, 0.025, 0, 1.22, S, 1.22);
      rect(c, 'rgba(244,239,228,.86)', 0, 0.3, S, 0.9);
      for (let i = 0; i < 30; i++) {
        const x = i * 0.0916;
        line(c, 'rgba(180,168,146,.45)', 0.014, x, 1.2, x + 0.015, 0.8, x, 0.32);
      }
      for (let i = 0; i < 24; i++) {
        const x = 0.055 + i * 0.111;
        oval(c, 'rgba(244,239,228,.95)', x, 0.3, 0.056, 0.045);
        oval(c, 'rgba(120,96,70,.6)', x, 0.3, 0.02);
        for (let k = 0; k < 6; k++) oval(c, 'rgba(150,130,104,.5)', x + Math.cos(k * 1.05) * 0.03, 0.44 + Math.sin(k * 1.05) * 0.03, 0.009);
      }
      break;
    }
    case 'blinds':
      for (let x = 0; x < 30; x++) solid(c, '#dcdcd8', x * 0.089, 0, 0.082, S);
      break;
    case 'wallBooks':
      rect(c, '#3f2a1c', 0, 0, S, S);
      for (let y = 0; y < 7; y++) {
        for (let k = 0; k < 3; k++) books(c, r, 0.04 + k * 0.89, 0.86 + k * 0.89, 0.05 + y * 0.38, 0.05 + y * 0.38 + 0.31);
        shelf(c, 0.05 + y * 0.38, '#7a5638');
      }
      for (let k = 0; k < 4; k++) rect(c, '#6b4a30', k * 0.89 - 0.02, 0, 0.04, S);
      break;
    case 'wallShelves':
      rect(c, '#d9ccb6', 0, 0, S, S);
      for (let y = 0; y < 6; y++) {
        const base = 0.06 + y * 0.44;
        for (let x = 0.08; x < S - 0.3; ) {
          const kind = r();
          if (kind < 0.4) {
            for (let k = 0; k < 4; k++) solid(c, pick(r, ['#c4b498', '#5d6e80', '#8a4a3c', '#e9e2d4', '#4d5a4a']), x, base + k * 0.06, 0.27, 0.055, 0.02);
            x += 0.34;
          } else if (kind < 0.7) {
            solid(c, pick(r, ['#a3713f', '#3a3a40', '#c9b48c', '#74343a']), x, base, 0.22, 0.2 + r() * 0.1, 0.01);
            x += 0.28;
          } else {
            jar(c, x + 0.08, base, 0.2, pick(r, ['#7d8f88', '#b98a5a', '#4a5a72']));
            x += 0.2;
          }
        }
        shelf(c, base, '#9a7a54');
      }
      for (let k = 0; k < 3; k++) rect(c, '#8a6a46', k * 1.31, 0, 0.04, S);
      break;
    case 'wallBottles':
      rect(c, '#3a211a', 0, 0, S, S);
      for (let y = 0; y < 6; y++) {
        const base = 0.06 + y * 0.44;
        const g = c.createLinearGradient(0, base, 0, base + 0.4);
        g.addColorStop(0, 'rgba(255,190,110,.55)');
        g.addColorStop(1, 'rgba(255,190,110,.05)');
        fill(c, g, () => c.rect(0, base, S, 0.38));
        for (let x = 0.07; x < S - 0.05; x += 0.105) bottle(c, x, base, 0.27 + r() * 0.08, pick(r, ['#33502c', '#6e2a24', '#b98a3a', '#cfd9dc', '#3a5a6e', '#8a4a20']));
        shelf(c, base, '#8a5a34');
      }
      break;
    case 'wallPanel': {
      const g = c.createLinearGradient(0, 0, 0, S);
      g.addColorStop(0, '#c4b196');
      g.addColorStop(1, '#efe4cf');
      fill(c, g, () => c.rect(0, 0, S, S));
      for (let i = 0; i < 3; i++) {
        c.strokeStyle = 'rgba(120,98,70,.5)';
        c.lineWidth = 0.02;
        c.strokeRect(0.12 + i * 0.89, 0.9, 0.65, 1.55);
        c.strokeRect(0.12 + i * 0.89, 0.16, 0.65, 0.56);
        const l = c.createRadialGradient(0.445 + i * 0.89, 2.4, 0.02, 0.445 + i * 0.89, 2.2, 0.75);
        l.addColorStop(0, 'rgba(255,244,214,.9)');
        l.addColorStop(1, 'rgba(255,244,214,0)');
        fill(c, l, () => c.rect(i * 0.89, 1.2, 0.89, S - 1.2));
      }
      break;
    }
    case 'wallRail':
      rect(c, '#e3d9c8', 0, 0, S, S);
      for (const [y, l] of [[1.05, 0.72], [2.3, 0.9]]) {
        line(c, '#77716a', 0.025, 0, y, S, y);
        for (let x = 0.1; x < S - 0.05; x += 0.085) {
          const col = pick(r, ['#2b2f3a', '#8a3a3c', '#cdbb9a', '#5a6b80', '#efe9de', '#5c6650', '#a8683c', '#74747a']);
          solid(c, col, x - 0.045, y - l * (0.8 + r() * 0.2), 0.082, l * 0.78, 0.02);
        }
      }
      break;
    case 'wallCafe':
      rect(c, '#b58a5c', 0, 0, S, S);
      rect(c, '#5c3a26', 0, 0, S, 1.05);
      for (let i = 0; i < 4; i++) rect(c, '#6e4830', 0.06 + i * 0.67, 0.12, 0.55, 0.76, 0.01);
      rect(c, '#7d543a', 0, 1.03, S, 0.05);
      for (let i = 0; i < 2; i++) {
        solid(c, '#a87f3c', 0.22 + i * 1.33, 1.25, 0.9, 1.05, 0.02);
        const g = c.createLinearGradient(0, 1.3, 0, 2.3);
        g.addColorStop(0, '#8f7a5e');
        g.addColorStop(1, '#e9d7ae');
        fill(c, g, () => c.rect(0.28 + i * 1.33, 1.31, 0.78, 0.93));
      }
      break;
  }
}

export type DisplayTile =
  | 'fashion' | 'fashion2' | 'men' | 'luxury' | 'luxury2' | 'jewelry' | 'watches' | 'shoes' | 'books' | 'art' | 'antiques' | 'cafe' | 'restaurant' | 'bar'
  | 'sweets' | 'food' | 'supermarket' | 'pharmacy' | 'beauty' | 'optician' | 'gift' | 'tech' | 'bank' | 'hotel' | 'tobacco' | 'cinema' | 'vacant'
  | 'generic' | 'generic2' | 'chocolate' | 'fastfood' | 'bags' | 'florist' | 'music' | 'hair' | 'lace' | 'tins' | 'ribbon' | 'home';

interface Room {
  /** near the glass, taking turns from pane to pane */
  goods: Tile[];
  back: Tile;
  /** a room to walk into rather than a display case */
  deep?: boolean;
  /** has writing, so it cannot be turned round */
  fixed?: boolean;
}

const ROOMS: Record<Exclude<DisplayTile, 'vacant'>, Room> = {
  fashion: { goods: ['dresses', 'coats', 'luxury'], back: 'wallRail', deep: true },
  fashion2: { goods: ['coats', 'shoes', 'dresses'], back: 'wallRail', deep: true },
  men: { goods: ['suits', 'shoes', 'suits'], back: 'wallRail', deep: true },
  luxury: { goods: ['luxury', 'coats', 'bags', 'dresses'], back: 'wallPanel' },
  luxury2: { goods: ['bags', 'dresses', 'luxury'], back: 'wallPanel' },
  jewelry: { goods: ['jewelry', 'watches', 'jewelry'], back: 'wallPanel' },
  watches: { goods: ['watches', 'watches'], back: 'wallPanel' },
  shoes: { goods: ['shoes', 'bags'], back: 'wallShelves', deep: true },
  bags: { goods: ['bags', 'luxury'], back: 'wallPanel' },
  books: { goods: ['books', 'books'], back: 'wallBooks', deep: true },
  music: { goods: ['music', 'music'], back: 'wallPanel' },
  art: { goods: ['art', 'art'], back: 'wallPanel', deep: true },
  antiques: { goods: ['antiques', 'art'], back: 'wallPanel', deep: true },
  cafe: { goods: ['tables', 'cakes', 'tables'], back: 'wallCafe', deep: true },
  restaurant: { goods: ['dining', 'tables', 'dining'], back: 'wallCafe', deep: true },
  fastfood: { goods: ['tables', 'tables'], back: 'wallCafe', deep: true },
  bar: { goods: ['bar', 'bar'], back: 'wallBottles', deep: true },
  sweets: { goods: ['cakes', 'chocolate', 'cakes'], back: 'wallCafe', deep: true },
  chocolate: { goods: ['chocolate', 'chocolate'], back: 'wallShelves' },
  food: { goods: ['food', 'food'], back: 'wallBottles', deep: true },
  supermarket: { goods: ['food', 'food'], back: 'wallShelves', deep: true },
  tins: { goods: ['tins', 'tins'], back: 'wallPanel', fixed: true },
  pharmacy: { goods: ['pharmacy', 'pharmacy'], back: 'wallShelves', deep: true },
  beauty: { goods: ['beauty', 'beauty'], back: 'wallShelves', deep: true },
  hair: { goods: ['hair', 'hair'], back: 'wallPanel', deep: true },
  optician: { goods: ['optician', 'optician'], back: 'wallShelves', deep: true },
  gift: { goods: ['gift', 'home'], back: 'wallShelves', deep: true },
  florist: { goods: ['florist', 'florist'], back: 'wallShelves', deep: true },
  tech: { goods: ['tech', 'tech'], back: 'wallPanel', deep: true },
  bank: { goods: ['blinds', 'blinds'], back: 'wallPanel' },
  hotel: { goods: ['dining', 'home'], back: 'wallCafe', deep: true },
  tobacco: { goods: ['posters', 'posters'], back: 'wallShelves', fixed: true },
  cinema: { goods: ['posters', 'posters'], back: 'wallPanel', fixed: true },
  lace: { goods: ['lace', 'lace'], back: 'wallCafe', deep: true },
  ribbon: { goods: ['blinds', 'lace'], back: 'wallCafe', deep: true },
  home: { goods: ['home', 'gift'], back: 'wallShelves', deep: true },
  generic: { goods: ['home', 'gift', 'bags'], back: 'wallShelves', deep: true },
  generic2: { goods: ['bags', 'home'], back: 'wallPanel' },
};

/** Numbers the window shader reads for one pane: its size, what is in it and how it is turned; `turn` counts the panes of a shop. */
export function roomOf(kind: DisplayTile, w: number, h: number, seed: number, turn = 0, door = false): [number, number, number, number] {
  const room = ROOMS[kind === 'vacant' ? 'generic' : kind];
  const n = room.goods.length;
  const [a, b] = [room.goods[turn % n], room.goods[(turn + 1) % n]];
  const flags = (room.deep || door ? 1 : 0) + (door ? 2 : 0) + (!room.fixed && turn & 1 ? 4 : 0);
  return [w, h, TILES.indexOf(a) + TILES.indexOf(b) * 64 + TILES.indexOf(room.back) * 4096, flags + ((seed >>> 3) % 89) / 100];
}

let goods: THREE.CanvasTexture | undefined;
function goodsTexture(): THREE.CanvasTexture {
  if (goods) return goods;
  const [c, ctx] = canvas(SIZE, SIZE);
  TILES.forEach((name, i) => {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, (i % COLS) * 341, Math.floor(i / COLS) * 341);
    ctx.beginPath();
    ctx.rect(0, 0, 341, 341);
    ctx.clip();
    ctx.transform(PX, 0, 0, -PX, 0, 341);
    draw(name, ctx, rand(i * 7919 + 17));
    ctx.restore();
  });
  goods = smooth(c);
  goods.premultiplyAlpha = true;
  return goods;
}

const f = (n: number) => n.toFixed(4);

/** Window panes: behind each lies a lit room with goods, computed in the shader. The vertex colour is that of the frame. */
export function roomMaterial(): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, emissive: new THREE.Color('#ffe6c4'), emissiveIntensity: 0 });
  const tex = { value: goodsTexture() };
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uGoods = tex;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>
attribute vec4 aRoom;
flat varying vec4 vRoom;
flat varying vec3 vOut;
varying vec2 vPane;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vRoom = aRoom;
vPane = uv * aRoom.xy;
vOut = normalize( vec3( normal.x, 0.0, normal.z ) );`);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>
uniform sampler2D uGoods;
flat varying vec4 vRoom;
flat varying vec3 vOut;
varying vec2 vPane;
vec4 goodsAt( float tile, vec2 q, vec2 gx, vec2 gy ) {
vec2 cell = vec2( mod( tile, 6.0 ), floor( tile / 6.0 ) );
vec2 at = ( vec2( cell.x, 0.0 ) + vec2( clamp( q.x / ${f(SPAN)}, 0.006, 0.994 ), 0.0 ) ) * ${f(341 / SIZE)};
at.y = 1.0 - ( cell.y + 1.0 - clamp( q.y / ${f(SPAN)}, 0.004, 0.994 ) ) * ${f(341 / SIZE)};
return textureGrad( uGoods, at, gx, gy );
}`)
      .replace('#include <color_fragment>', `
vec2 pane = vPane, size = vRoom.xy;
// from the pane to the eye; on foot every spot is seen from another side
vec3 toEye = ( isOrthographic ? vec3( 0.0, 0.0, 1.0 ) : normalize( vViewPosition ) ) * mat3( viewMatrix );
float vFacing = max( dot( toEye, vOut ), 0.12 );
vec2 vSlope = -vec2( dot( toEye, vec3( vOut.z, 0.0, -vOut.x ) ), toEye.y ) / vFacing;
float flags = floor( vRoom.w ), seed = fract( vRoom.w );
bool deep = mod( flags, 2.0 ) > 0.5, door = mod( flags, 4.0 ) > 1.5, turned = flags > 3.5;
float tA = mod( vRoom.z, 64.0 ), tB = mod( floor( vRoom.z / 64.0 ), 64.0 ), tC = floor( vRoom.z / 4096.0 );
vec2 gx = dFdx( vPane ) * ${f(PX / SIZE)}, gy = dFdy( vPane ) * ${f(PX / SIZE)};
float D = door ? 2.8 : deep ? 2.4 : 1.0, near = door ? 9.0 : deep ? 0.55 : 0.42;
float zf = vSlope.y < 0.0 ? pane.y / -vSlope.y : 99.0;
float zc = vSlope.y > 0.0 ? ( size.y + 0.3 - pane.y ) / vSlope.y : 99.0;
// the shop goes on beside the pane; how far is another matter in every shop
float aside = isOrthographic || ! deep || door ? 0.3 : 1.2 + 2.0 * seed;
float zs = vSlope.x < 0.0 ? ( pane.x + aside ) / -vSlope.x : ( size.x + aside - pane.x ) / max( vSlope.x, 1e-4 );
float z = min( min( D, zc ), min( zf, zs ) );
vec2 hit = pane + vSlope * z;
vec3 room;
if ( z == D ) room = goodsAt( tC, vec2( mod( hit.x + seed * 9.0, ${f(SPAN)} ), hit.y ), gx, gy ).rgb * ( deep ? 0.72 : 0.92 );
else if ( z == zf ) {
float plank = smoothstep( 0.0, 0.012, abs( fract( hit.x / 0.16 + seed ) - 0.5 ) * 0.16 - 0.002 );
room = vec3( 0.40, 0.27, 0.17 ) * ( 0.86 + 0.14 * plank );
} else if ( z == zc ) {
// a white ceiling with rows of spots
vec2 spot = vec2( hit.x + seed * 3.0, z + 0.3 );
room = mix( vec3( 0.7, 0.68, 0.63 ), vec3( 1.5, 1.4, 1.2 ), smoothstep( 0.07, 0.05, length( ( fract( spot / 0.9 ) - 0.5 ) * 0.9 ) ) );
} else if ( isOrthographic ) room = vec3( 0.62, 0.54, 0.44 );
else room = goodsAt( tC, vec2( mod( z + seed * 7.0, ${f(SPAN)} ), hit.y ), gx, gy ).rgb * 0.7;
room *= 1.0 - 0.32 * z / D;
// by day it is darker inside than on the street
if ( ! isOrthographic ) room *= 0.62;
vec2 g = pane + vSlope * near;
float gX = g.x + seed * 5.0;
if ( turned ) gX = 20.0 - gX;
float turn = floor( gX / ${f(SPAN)} );
float tile = mod( turn, 2.0 ) < 0.5 ? tA : tB;
if ( z == zf ) room *= 1.0 - 0.5 * goodsAt( tile, vec2( gX - turn * ${f(SPAN)}, 0.05 ), gx, gy ).a * exp( -4.0 * abs( z - near ) );
if ( z > near ) {
vec4 thing = goodsAt( tile, vec2( gX - turn * ${f(SPAN)}, g.y ), gx, gy );
room = thing.rgb + room * ( 1.0 - thing.a );
}
float inner = min( min( pane.x, size.x - pane.x ), min( pane.y, size.y - pane.y ) );
// frame, with the shade it throws on the pane
float px = max( fwidth( pane.x ), fwidth( pane.y ) );
float rail = door ? 0.085 : 0.045;
float bars = min( inner - rail, door ? pane.y - 0.24 : 9.0 );
if ( door && size.y > 2.7 ) bars = min( bars, abs( pane.y - 2.25 ) - 0.035 );
float open = clamp( bars / px + 0.5, 0.0, 1.0 );
room *= 0.6 + 0.4 * smoothstep( 0.0, 0.1, bars );
float sheen = 0.05 + 0.4 * pow( 1.0 - vFacing, 4.0 ) + 0.09 * smoothstep( 0.2, 1.0, sin( pane.x * 1.1 + pane.y * 0.8 + seed * 40.0 ) );
if ( ! isOrthographic ) sheen = 0.03;
vec3 glassy = room * 0.62 * ( 1.0 - sheen ) + vec3( 0.66, 0.74, 0.80 ) * sheen;
vec3 frameCol = vColor * ( inner < 0.012 ? 0.7 : 1.0 );
if ( door ) {
vec2 grip = abs( pane - vec2( size.x - 0.15, 1.1 ) );
float bar = clamp( ( 0.014 - grip.x ) / px + 0.5, 0.0, 1.0 ) * clamp( ( 0.26 - grip.y ) / px + 0.5, 0.0, 1.0 );
glassy = mix( glassy, vec3( 0.42, 0.32, 0.17 ), bar );
room *= 1.0 - bar;
}
diffuseColor.rgb = mix( frameCol, glassy, open );
vec3 lit = room * open * ( 1.0 - sheen );`)
      // the glass is clean and mirrors the street and the sky, the frame is painted
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix( 0.26, isOrthographic ? 0.3 : 0.06, open );')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance = totalEmissiveRadiance * ( lit + 0.06 * open ) + lit * 0.24;');
  };
  mat.customProgramCacheKey = () => 'shop-room';
  return mat;
}
