import * as THREE from 'three';
import { once, stocked } from '../render/recipes';
import { SHARP } from '../render/sharp';

export interface UvRect {
  u0: number;
  v0: number;
  u1: number;
  v1: number;
}

type Ctx = CanvasRenderingContext2D;

export function canvas(w: number, h: number): [HTMLCanvasElement, Ctx] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

export function smooth(c: HTMLCanvasElement, srgb = true): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c);
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function rand(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 10000) / 10000;
  };
}

/** Drawn surfaces, tinted by the vertex colour. */
const TRIMS = {
  plain: [0, 0, 128, 128],
  panel: [128, 0, 128, 128],
  fluted: [256, 0, 128, 128],
  stone: [384, 0, 128, 128],
  awning: [512, 0, 128, 128],
  stripes: [640, 0, 128, 128],
  gilt: [768, 0, 128, 128],
  pole: [896, 0, 128, 128],
  leaves: [0, 128, 448, 448],
  barred: [448, 128, 256, 320],
  vacant: [704, 128, 288, 288],
  menu: [0, 576, 384, 448],
  cafeMenu: [384, 676, 384, 348],
  granite: [832, 416, 128, 128],
  /** polished stone: shading.ts puts the grain into it and lets the street show in it */
  polish: [896, 896, 128, 128],
  plateShort: [512, 576, 128, 96],
} as const;
export type Trim = keyof typeof TRIMS;

function paint(c: Ctx, col: string | CanvasGradient, x: number, y: number, w: number, h: number, r = 0) {
  c.fillStyle = col;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}

/** raised (or sunk) field with soft edges, light from the upper left */
function field(c: Ctx, x: number, y: number, w: number, h: number, e: number, sunk = false) {
  const [hi, lo] = sunk ? ['rgba(0,0,0,.38)', 'rgba(255,255,255,.3)'] : ['rgba(255,255,255,.55)', 'rgba(0,0,0,.34)'];
  for (const [col, ...p] of [
    [hi, x, y, x + w, y, x + w - e, y + e, x + e, y + e],
    [hi, x, y, x + e, y + e, x + e, y + h - e, x, y + h],
    [lo, x + w, y, x + w, y + h, x + w - e, y + h - e, x + w - e, y + e],
    [lo, x, y + h, x + e, y + h - e, x + w - e, y + h - e, x + w, y + h],
  ] as Array<[string, ...number[]]>) {
    c.fillStyle = col;
    c.beginPath();
    for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
    c.fill();
  }
}

function drawTrim(k: Trim, c: Ctx, w: number, h: number) {
  const r = rand(99);
  paint(c, '#fff', 0, 0, w, h);
  const across = (stops: Array<[number, string]>, vertical = false) => {
    const g = vertical ? c.createLinearGradient(0, 0, 0, h) : c.createLinearGradient(0, 0, w, 0);
    for (const [t, col] of stops) g.addColorStop(t, col);
    return g;
  };
  switch (k) {
    case 'panel':
      paint(c, '#dcdcdc', 0, 0, w, h);
      field(c, 14, 18, w - 28, h - 36, 7);
      paint(c, '#f4f4f4', 21, 25, w - 42, h - 50);
      break;
    case 'fluted':
      for (let i = 0; i < 5; i++) {
        const g = c.createLinearGradient(12 + i * 21, 0, 32 + i * 21, 0);
        g.addColorStop(0, '#8f8f8f');
        g.addColorStop(0.5, '#d4d4d4');
        g.addColorStop(1, '#ffffff');
        paint(c, g, 14 + i * 21, 8, 15, h - 16, 6);
      }
      break;
    case 'stone':
      for (let i = 0; i < 90; i++) {
        const [x, y, a] = [r() * w, r() * h, 4 + r() * 12];
        const g = c.createRadialGradient(x, y, 0, x, y, a);
        const col = r() < 0.5 ? '205,205,205' : '255,255,255';
        g.addColorStop(0, `rgba(${col},.5)`);
        g.addColorStop(1, `rgba(${col},0)`);
        paint(c, g, x - a, y - a, a * 2, a * 2);
      }
      break;
    case 'granite':
      paint(c, '#8a8783', 0, 0, w, h);
      for (let i = 0; i < 900; i++) {
        const [x, y, a] = [r() * w, r() * h, 1 + r() * 2.2];
        paint(c, ['#5f5c59', '#74716d', '#c9c4bc', '#dedad3', '#a8a29a'][Math.floor(r() * 5)], x - a, y - a, a * 2, a * 1.7, a);
      }
      c.strokeStyle = 'rgba(255,255,255,.35)';
      c.lineWidth = 1.2;
      c.strokeRect(5, 5, w - 10, h - 10);
      break;
    case 'awning':
      paint(c, across([[0, '#ffffff'], [0.7, '#efefef'], [1, '#d8d8d8']], true), 0, 0, w, h);
      for (let i = 1; i < 4; i++) paint(c, 'rgba(0,0,0,.12)', (i * w) / 4 - 0.7, 0, 1.4, h);
      break;
    case 'stripes':
      for (let i = 0; i < 6; i++) paint(c, '#6e6e6e', ((i + 0.25) * w) / 6, 0, w / 12, h);
      break;
    case 'gilt':
      paint(c, across([[0, '#c9b98c'], [0.3, '#fffbe8'], [0.55, '#e3d3a4'], [1, '#a99768']], true), 0, 0, w, h);
      field(c, 10, 10, w - 20, h - 20, 8);
      break;
    case 'pole':
      paint(c, across([[0, '#a8a8a8'], [0.35, '#ffffff'], [1, '#808080']]), 0, 0, w, h);
      break;
    case 'leaves': {
      // two wings of a Viennese house door with raised fields
      paint(c, '#d2d2d2', 0, 0, w, h);
      c.globalAlpha = 0.1;
      for (let i = 0; i < 120; i++) paint(c, '#5a5a5a', r() * w, 0, 0.8, h);
      c.globalAlpha = 1;
      for (const x of [0, w / 2]) {
        const [a, b] = [x + 26, w / 2 - 52];
        for (const [y, t] of [[26, 176], [226, 54], [304, 116]]) {
          field(c, a, y, b, t, 7, true);
          field(c, a + 22, y + 18, b - 44, t - 36, 9);
          paint(c, '#e6e6e6', a + 31, y + 27, b - 62, Math.max(1, t - 54));
        }
        field(c, x + 2, 2, w / 2 - 4, h - 4, 4);
      }
      paint(c, '#3c3c3c', w / 2 - 1.5, 0, 3, h);
      paint(c, across([[0, '#8a8a8a'], [0.4, '#ffffff'], [1, '#8a8a8a']]), w / 2 - 9, 0, 6, h);
      paint(c, '#9a9a9a', 0, h - 20, w, 20);
      break;
    }
    case 'barred': {
      paint(c, '#efeae0', 0, 0, w, h);
      const pane = (x: number, y: number, pw: number, ph: number) => {
        const g = c.createLinearGradient(x, y, x + pw, y + ph);
        g.addColorStop(0, '#5d7488');
        g.addColorStop(0.45, '#33414e');
        g.addColorStop(1, '#27323c');
        paint(c, g, x, y, pw, ph);
        // curtain gathered to the side
        const s = x < w / 2 ? x : x + pw * 0.45;
        const t = c.createLinearGradient(s, 0, s + pw * 0.55, 0);
        for (let i = 0; i <= 6; i++) t.addColorStop(i / 6, i % 2 ? 'rgba(236,230,216,.85)' : 'rgba(190,182,166,.7)');
        paint(c, t, s, y, pw * 0.55, ph);
      };
      for (const x of [12, w / 2 + 6]) {
        pane(x, 12, w / 2 - 18, 82);
        pane(x, 106, w / 2 - 18, h - 118);
      }
      for (let i = 0; i < 7; i++) paint(c, across([[0, '#17181a'], [1, '#17181a']]), 16 + i * ((w - 36) / 6), 0, 4, h);
      for (const y of [58, 160, 262]) paint(c, '#17181a', 0, y, w, 5);
      break;
    }
    case 'vacant':
      paint(c, '#e2dac2', 0, 0, w, h);
      for (let i = 0; i < 4; i++) {
        paint(c, 'rgba(120,104,70,.22)', (i * w) / 4, 0, 1.6, h);
        paint(c, 'rgba(255,255,255,.22)', (i * w) / 4 + 10, 0, 26, h);
      }
      paint(c, 'rgba(0,0,0,.18)', 87, 98, 118, 84);
      paint(c, '#faf8f2', 84, 94, 118, 84);
      c.fillStyle = '#b3262c';
      c.font = '700 20px Arial, sans-serif';
      c.textAlign = 'center';
      c.fillText('Zu vermieten', 143, 130, 108);
      c.fillStyle = '#44423e';
      c.font = '13px Arial, sans-serif';
      c.fillText('Geschäftslokal', 143, 154);
      break;
    case 'cafeMenu':
    case 'menu': {
      paint(c, across([[0, '#8a6a3a'], [0.4, '#d9b870'], [1, '#6e5228']]), 0, 0, w, h);
      paint(c, '#fbf7ea', 10, 10, w - 20, h - 20);
      c.strokeStyle = '#92663c';
      c.strokeRect(18, 18, w - 36, h - 36);
      const cafe = k === 'cafeMenu';
      const dishes = cafe ?
        [['Kleiner Brauner','3,60'],['Wiener Melange','4,90'],['Einspänner','5,60'],['Heiße Schokolade','5,40'],['Apfelstrudel','6,20'],['Topfenstrudel','6,40']] :
        [['Frittatensuppe','5,90'],['Grießnockerlsuppe','6,20'],['Krautfleckerl','13,80'],['Wiener Saftgulasch','18,90'],['Tafelspitz','25,60'],['Wiener Schnitzel','26,90'],['Erdäpfelsalat','4,80'],['Kaiserschmarrn','12,40']];
      c.fillStyle = '#3a2a20';
      c.textAlign = 'center';
      c.font = 'italic 600 37px Georgia, serif';
      c.fillText(cafe ? 'Kaffee & Mehlspeisen' : 'Wiener Küche', w / 2, 66, w - 70);
      for (const [i, [dish, price]] of dishes.entries()) {
        const y = 109 + i * (h-145) / dishes.length;
        c.textAlign = 'left';
        c.font = '500 24px Georgia, serif';
        c.fillText(dish, 35, y, 225);
        c.textAlign = 'right';
        c.fillText(price + ' €', w - 35, y, 82);
      }
      break;
    }
    case 'plateShort': {
      // enamel plate: white rim on blue
      const e = 7;
      paint(c, across([[0, '#2f63b4'], [1, '#17448f']], true), 0, 0, w, h);
      c.strokeStyle = '#f4f6f8';
      c.lineWidth = 3.5;
      c.beginPath();
      c.roundRect(e, e, w - 2 * e, h - 2 * e, 7);
      c.stroke();
      break;
    }
  }
}

export const createTrimAtlas = () => once('trim', (): { map: THREE.CanvasTexture; rect: (k: Trim) => UvRect } => {
  const S = 1024;
  const [c, ctx] = canvas(S * SHARP, S * SHARP);
  ctx.scale(SHARP, SHARP);
  for (const [k, [x, y, w, h]] of Object.entries(TRIMS) as Array<[Trim, readonly number[]]>) {
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.rect(0, 0, w, h);
    ctx.clip();
    drawTrim(k, ctx, w, h);
    ctx.restore();
  }
  return {
    map: stocked('trim', smooth(c)),
    rect: (k) => {
      const [x, y, w, h] = TRIMS[k];
      const e = w === 128 && h === 128 ? 5 : 1.5;
      return { u0: (x + e) / S, u1: (x + w - e) / S, v0: 1 - (y + h - e) / S, v1: 1 - (y + e) / S };
    },
  };
});

/** Hanging signs (Nasenschilder). */
export const ICONS = [
  'apotheke', 'cafe', 'beer', 'wine', 'cutlery', 'cocktail', 'bank', 'trafik',
  'icecream', 'pretzel', 'scissors', 'glasses', 'ring', 'book', 'ornament', 'hotel',
  'cake', 'cinema', 'casino', 'watch', 'kameel', 'sacher', 'demel', 'medallionNavy',
  'roundBlack', 'flagUS', 'starbucks', 'spectacles',
] as const;
export type Icon = (typeof ICONS)[number];
/** signs whose outline is not a disc filling the tile */
export const OPEN_ICONS = new Set<Icon>(['apotheke', 'ornament', 'kameel', 'demel', 'flagUS', 'spectacles']);

export const createIconAtlas = () => once('icons', (): { map: THREE.CanvasTexture; rect: (i: Icon) => UvRect } => {
  const S = 128;
  const [W, H] = [1024, 512];
  const [c, ctx] = canvas(W, H);
  ICONS.forEach((name, i) => {
    ctx.save();
    ctx.translate((i % 8) * S + 2, Math.floor(i / 8) * S + 2);
    ctx.scale(1.24, 1.24);
    drawIcon(name, ctx);
    ctx.restore();
  });
  const map = stocked('icons', smooth(c));
  map.premultiplyAlpha = false;
  return {
    map,
    rect: (name) => {
      const i = ICONS.indexOf(name);
      const x = (i % 8) * S + 2, y = Math.floor(i / 8) * S + 2;
      return { u0: x / W, u1: (x + 124) / W, v0: 1 - (y + 124) / H, v1: 1 - y / H };
    },
  };
});

/** in a square of 100 units */
function drawIcon(name: Icon, c: Ctx) {
  const disc = (col: string, r: number, x = 50, y = 50) => {
    c.fillStyle = col;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  };
  const board = (bg: string, rim: string) => {
    disc(rim, 50);
    disc(bg, 45);
    c.strokeStyle = rim;
    c.lineWidth = 1;
    c.beginPath();
    c.arc(50, 50, 41.5, 0, Math.PI * 2);
    c.stroke();
  };
  const shape = (col: string, d: string) => {
    c.fillStyle = col;
    c.fill(new Path2D(d));
  };
  const stroke = (col: string, w: number, d: string) => {
    c.strokeStyle = col;
    c.lineWidth = w;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.stroke(new Path2D(d));
  };
  const text = (t: string, y: number, size: number, col: string, font = 'Georgia, "Times New Roman", serif', style = '600') => {
    c.fillStyle = col;
    c.font = `${style} ${size}px ${font}`;
    c.textAlign = 'center';
    c.fillText(t, 50, y, 84);
  };
  const script = '"Snell Roundhand", "Segoe Script", "Apple Chancery", "Dancing Script", cursive';
  const gold = '#d9b45a';
  switch (name) {
    case 'apotheke':
      shape('#14642c', 'M31 1h38v30h30v38h-30v30h-38v-30h-30v-38h30z');
      shape('#35b552', 'M35 5h30v30h30v30h-30v30h-30v-30h-30v-30h30z');
      shape('#e8f8ea', 'M42 15h16v27h27v16h-27v27h-16v-27h-27v-16h27z');
      shape('#d8312c', 'M45 18h10v27h27v10h-27v27h-10v-27h-27v-10h27z');
      break;
    case 'cafe':
      board('#2a1f18', gold);
      shape('#f4efe6', 'M26 44h40c0 18-6 28-13 28h-14c-7 0-13-10-13-28z');
      stroke('#f4efe6', 4.5, 'M66 49c12-2 12 14-3 14');
      shape(gold, 'M20 75h52c-4 6-48 6-52 0z');
      stroke('#d8d0c0', 3, 'M38 36c-5-6 5-9 0-15M52 36c-5-6 5-9 0-15');
      break;
    case 'beer':
      board('#1f3a2a', gold);
      shape('#e9b13a', 'M28 38h34v38h-34z');
      stroke('#e9b13a', 5, 'M64 45h8c4 0 4 22 0 22h-8');
      shape('#fffaf0', 'M25 40c-4-10 6-14 10-10c3-8 16-7 18-1c7-5 15 3 11 11z');
      stroke('#c48a22', 2.5, 'M37 46v24M45 46v24M53 46v24');
      break;
    case 'wine':
      board('#5a1f28', gold);
      stroke('#f0e8da', 2.5, 'M33 24h34c2 22-6 32-17 32s-19-10-17-32z');
      shape('#b3283c', 'M34 37h32c-1 11-7 17-16 17s-15-6-16-17z');
      stroke('#f0e8da', 3.5, 'M50 56v20M37 77h26');
      break;
    case 'cutlery':
      board('#f4efe6', '#3a2a1e');
      stroke('#3a2a1e', 3, 'M30 22v16c0 7 12 7 12 0v-16M36 22v56');
      stroke('#3a2a1e', 5, 'M36 48v29');
      shape('#3a2a1e', 'M60 22c10 4 12 20 6 32v24h-6z');
      break;
    case 'cocktail':
      board('#1a1a22', '#d94a8a');
      shape('#7ad0e6', 'M24 28h52l-26 27z');
      stroke('#e6e6f0', 3.5, 'M22 27h56M50 55v22M36 78h28');
      disc('#d94a3a', 5, 62, 24);
      break;
    case 'bank':
      board('#ffffff', '#1f4a8a');
      shape('#1f4a8a', 'M22 38l28-16l28 16v5h-56z');
      for (const x of [28, 41, 53, 66]) c.fillRect(x, 46, 6, 20);
      c.fillRect(22, 69, 56, 6);
      break;
    case 'trafik':
      board('#141414', '#9a9a9a');
      text('Tabak', 45, 27, '#e2e2e2', script, '700');
      text('Trafik', 72, 27, '#e2e2e2', script, '700');
      break;
    case 'demel':
      c.save();
      c.scale(1, 0.72);
      c.translate(0, 19);
      disc(gold, 50);
      disc('#121212', 46.5);
      c.restore();
      text('DEMEL', 53, 20, gold);
      text('K. u. K. HOFZUCKERBÄCKER', 62, 6, gold);
      text('WIEN', 73, 8, gold);
      stroke(gold, 2, 'M50 22v12M43 25c2 6 12 6 14 0M44 35h12');
      break;
    case 'medallionNavy':
      board('#1a2a4e', gold);
      stroke(gold, 3, 'M50 24l7 18l19 1l-15 12l5 19l-16-11l-16 11l5-19l-15-12l19-1z');
      break;
    case 'starbucks':
      disc('#1a1c1a', 50);
      disc('#0a6a42', 47);
      disc('#f4f4f0', 27);
      shape('#0a6a42', 'M50 27c14 0 16 14 14 24c-1 8 3 14 5 19c-10 7-28 7-38 0c2-5 6-11 5-19c-2-10 0-24 14-24z');
      shape('#f4f4f0', 'M50 38c7 0 9 7 7 14c-2 6-12 6-14 0c-2-7 0-14 7-14z');
      for (const [t, y] of [['STARBUCKS', 18], ['COFFEE', 92]] as Array<[string, number]>) text(t, y, 11, '#f4f4f0', 'Arial, sans-serif', '700');
      break;
    case 'spectacles':
      for (const x of [25, 75]) {
        disc(gold, 24, x, 52);
        disc('#2436b8', 20, x, 52);
        disc('#d3dde6', 14, x, 52);
      }
      stroke(gold, 5, 'M44 42c4-6 8-6 12 0');
      break;
    case 'roundBlack':
      board('#141414', '#e8e4dc');
      text('TRZEŚNIEWSKI', 48, 13, '#f4f1ea', 'Arial, sans-serif', '700');
      text('BUFFET', 64, 13, '#f4f1ea', 'Arial, sans-serif', '700');
      stroke('#d8312c', 5, 'M36 77h26M54 70l9 7l-9 7');
      break;
    case 'flagUS':
      for (let k = 0; k < 13; k++) {
        c.fillStyle = k % 2 ? '#f4f0e6' : '#b8282e';
        c.fillRect(0, 18 + k * 5, 100, 5.1);
      }
      c.fillStyle = '#2a3a7a';
      c.fillRect(0, 18, 42, 35);
      for (let y = 0; y < 5; y++) for (let x = 0; x < 6; x++) disc('#f4f0e6', 1.5, 5 + x * 6.4, 22 + y * 6.6);
      break;
    case 'icecream':
      board('#fff4f8', '#e86a9a');
      shape('#d9a05a', 'M35 50h30l-15 34z');
      stroke('#a8743a', 1.5, 'M40 52l16 18M60 52l-16 18');
      disc('#f2b0c2', 14, 39, 42);
      disc('#f6e3b0', 14, 61, 42);
      disc('#8a5a3a', 14, 50, 29);
      break;
    case 'pretzel':
      board('#f4ead6', '#8a5a2a');
      stroke('#8a4a1c', 9, 'M36 70c30-10 42-44 20-44c-10 0-8 14-6 20c2-6 4-20-6-20c-22 0-10 34 20 44');
      stroke('#c98238', 4, 'M36 69c30-10 41-42 20-42c-9 0-7 13-6 19c1-6 3-19-6-19c-21 0-10 32 20 42');
      break;
    case 'scissors':
      board('#ffffff', '#2a2a2a');
      stroke('#2a2a2a', 4, 'M42 62l20-40M58 62l-20-40M44 70a8 8 0 1 1-16 0a8 8 0 1 1 16 0M72 70a8 8 0 1 1-16 0a8 8 0 1 1 16 0');
      break;
    case 'glasses':
      board('#ffffff', '#2a2a2a');
      for (const x of [32, 68]) {
        disc('#2a2a2a', 15, x, 52);
        disc('#c9e2ee', 11, x, 52);
      }
      stroke('#2a2a2a', 4, 'M46 48c2-4 6-4 8 0M18 48l-4-4M82 48l4-4');
      break;
    case 'ring':
      board('#1f1f22', gold);
      stroke('#e8c35a', 5.5, 'M68 60a18 18 0 1 1-36 0a18 18 0 1 1 36 0');
      shape('#eef6ff', 'M39 25h22l7 8l-18 14l-18-14z');
      stroke('#9fb6cc', 1.5, 'M32 33h36M44 33l6 13l6-13');
      break;
    case 'book':
      board('#2a3a2a', gold);
      shape('#f4efe6', 'M50 34c-8-7-20-7-28-4v40c8-3 20-3 28 4c8-7 20-7 28-4v-40c-8-3-20-3-28 4z');
      stroke('#8a7a5a', 2, 'M50 35v38M28 40c6-1 11 0 16 3M28 50c6-1 11 0 16 3M72 40c-6-1-11 0-16 3M72 50c-6-1-11 0-16 3');
      break;
    case 'ornament':
      stroke('#1f1f1f', 4, 'M4 8h92');
      stroke('#1f1f1f', 3, 'M50 8v12');
      shape(gold, 'M50 18c26 0 34 16 34 34s-14 32-34 42c-20-10-34-24-34-42s8-34 34-34z');
      shape('#2a1f18', 'M50 24c22 0 28 14 28 28s-12 27-28 35c-16-8-28-21-28-35s6-28 28-28z');
      stroke(gold, 3, 'M38 40c0 26 24 26 24 0M50 36v34M40 72h20');
      break;
    case 'hotel':
      board('#1f2a44', gold);
      text('HOTEL', 58, 22, '#e8c35a');
      stroke('#e8c35a', 2, 'M28 66h44M28 34h44');
      break;
    case 'cake':
      board('#fff4ec', gold);
      shape('#7a4a2a', 'M22 52h56v22h-56z');
      shape('#fffaf4', 'M22 52v-8h56v8c-4 9-10 9-14 0c-4 9-10 9-14 0c-4 9-10 9-14 0c-4 9-10 9-14 0z');
      disc('#c92f3f', 6, 50, 37);
      break;
    case 'watch':
      board('#1f1f22', gold);
      disc('#f4efe2', 33);
      for (let k = 0; k < 12; k++) disc('#26262a', k % 3 ? 1.6 : 3, 50 + Math.sin(k * 0.5236) * 27, 50 - Math.cos(k * 0.5236) * 27);
      stroke('#26262a', 4, 'M37 42l13 8l18-13');
      break;
    case 'cinema':
      board('#1a1a1a', '#e8c35a');
      shape('#d93a3a', 'M20 40h60v24h-60z');
      text('KINO', 59, 19, '#fff6dc', 'Arial, sans-serif', '700');
      for (let k = 0; k < 16; k++) disc('#fff0b0', 2, 50 + Math.cos(k * 0.3927) * 37, 50 + Math.sin(k * 0.3927) * 37);
      break;
    case 'kameel':
      // gilt disc crowned by a black camel (Zum Schwarzen Kameel)
      disc('#8a6a1a', 32, 50, 66);
      disc('#d9b03a', 30, 50, 66);
      text('KAMEEL', 71, 12, '#3a2a10');
      shape('#1a1614', 'M20 36c-2-10 6-14 10-12c3-10 11-10 13-1c4-9 12-9 14 2c5 0 7-6 8-13c1-6 6-9 12-7c1 3-2 5-6 5c0 10-3 20-9 22l2 16h-4l-4-13h-20l-3 13h-4l0-15c-3-2-4-2-5 4z');
      break;
    case 'sacher': {
      // burgundy scalloped seal with gilt script
      c.fillStyle = '#5e1624';
      c.beginPath();
      for (let k = 0; k <= 96; k++) {
        const a = (k / 96) * Math.PI * 2, q = 46.5 + 2.5 * Math.cos(a * 16);
        c.lineTo(50 + Math.cos(a) * q, 50 + Math.sin(a) * q);
      }
      c.fill();
      stroke(gold, 1.5, 'M90 50a40 40 0 1 1-80 0a40 40 0 1 1 80 0');
      text('Hotel', 36, 17, gold, script, '700');
      text('Sacher', 58, 26, gold, script, '700');
      text('Wien', 76, 17, gold, script, '700');
      break;
    }
    case 'casino':
      board('#1a1a2a', '#e8c35a');
      c.save();
      c.translate(50, 50);
      c.rotate(0.3);
      paint(c, '#c8102e', -21, -21, 42, 42, 7);
      for (const [x, y] of [[-11, -11], [11, -11], [0, 0], [-11, 11], [11, 11]]) disc('#ffffff', 4, x, y);
      c.restore();
      break;
  }
}

/** Soft radial pool used as an additive light spill on the pavement in front of lit shop windows. */
export function createGlowTexture(): THREE.CanvasTexture {
  const [c, ctx] = canvas(32, 32);
  const g = ctx.createRadialGradient(16, 4, 1, 16, 4, 28);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.5, 'rgba(160,160,160,1)');
  g.addColorStop(1, 'rgba(0,0,0,1)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 32, 32);
  const t = stocked('glow', new THREE.CanvasTexture(c));
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
