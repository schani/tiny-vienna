import * as THREE from 'three';
import { SHARP } from '../../render/sharp';
import { ROOF_SPAN, seamTexture, tileTexture } from '../roofSheets';

type Ctx = CanvasRenderingContext2D;

/** Drawing of w × h pixels that covers tileW × tileH metres. */
export function drawn(w: number, h: number, draw: (c: Ctx) => void, tileW = 1, tileH = 1): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = w * SHARP;
  canvas.height = h * SHARP;
  const c = canvas.getContext('2d')! as Ctx;
  c.scale(SHARP, SHARP);
  draw(c);
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1 / tileW, 1 / tileH);
  t.anisotropy = 8;
  return t;
}

const kept = new Map<string, THREE.CanvasTexture>();
const once = (key: string, make: () => THREE.CanvasTexture) => {
  let t = kept.get(key);
  if (!t) kept.set(key, (t = make()));
  return t;
};
/** coverings in light greys for UV in metres, tinted by the colour of the material */
export const roofTiles = () => once('tile', () => { const t = tileTexture(); t.repeat.setScalar(1 / ROOF_SPAN.tile); return t; });
export const roofSeams = () => once('seam', () => { const t = seamTexture(); t.repeat.setScalar(1 / ROOF_SPAN.seam); return t; });

const chance = (n: number) => {
  const s = Math.sin(n * 127.1 + 7.7) * 43758.5453;
  return s - Math.floor(s);
};
const blend = (c: Ctx, x0: number, y0: number, x1: number, y1: number, stops: Array<[number, string]>) => {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [t, col] of stops) g.addColorStop(t, col);
  return g;
};

/** one metal sheet: welt along its left edge and at its foot */
export const metalSheet = (base: string, light: string, seam: string, tileW: number, tileH: number) =>
  drawn(128, 128, (c) => {
    c.fillStyle = blend(c, 0, 0, 128, 0, [[0, seam], [0.03, base], [0.3, light], [0.75, light], [0.92, base], [0.955, '#ffffff'], [0.97, light], [1, seam]]);
    c.fillRect(0, 0, 128, 128);
    c.fillStyle = blend(c, 0, 118, 0, 128, [[0, light], [0.35, light], [0.75, seam], [1, base]]);
    c.fillRect(6, 118, 114, 10);
  }, tileW, tileH);

/** smooth courses parted by sunk joints */
export const bands = (stone: string, joint: string, course: number, gap = 0.12) =>
  drawn(8, 256, (c) => {
    c.fillStyle = blend(c, 0, 0, 0, 256, [[0, stone], [1 - gap - 0.03, stone], [1 - gap, '#fbf6ea'], [1 - gap + 0.02, joint], [0.975, joint], [1, stone]]);
    c.fillRect(0, 0, 8, 256);
  }, 1, course);

/** a rough-dressed course between smooth ones, 2 × 1 m */
export const roughCourses = () =>
  drawn(512, 256, (c) => {
    c.fillStyle = '#ece5d7';
    c.fillRect(0, 0, 512, 256);
    c.fillStyle = '#d9d1c2';
    c.fillRect(0, 70, 512, 118);
    for (let i = 0; i < 900; i++) {
      const [x, y, r] = [chance(i) * 512, 76 + chance(i + 0.3) * 106, 3 + 5 * chance(i + 0.6)];
      for (const dx of [-512, 0, 512]) {
        if (x + dx < -r || x + dx > 512 + r) continue;
        const g = c.createRadialGradient(x + dx - r * 0.3, y - r * 0.4, 0, x + dx, y, r);
        g.addColorStop(0, 'rgba(240,233,220,0.75)');
        g.addColorStop(0.6, 'rgba(205,196,180,0.5)');
        g.addColorStop(1, 'rgba(150,140,124,0)');
        c.fillStyle = g;
        c.fillRect(x + dx - r, y - r, 2 * r, 2 * r);
      }
    }
    c.fillStyle = blend(c, 0, 62, 0, 76, [[0, 'rgba(236,229,215,1)'], [0.5, 'rgba(252,247,236,1)'], [1, 'rgba(217,209,194,0)']]);
    c.fillRect(0, 62, 512, 14);
    c.fillStyle = blend(c, 0, 180, 0, 204, [[0, 'rgba(120,111,98,0)'], [0.45, 'rgba(120,111,98,0.95)'], [1, 'rgba(160,150,135,0)']]);
    c.fillRect(0, 180, 512, 24);
  }, 2, 1);

/** flutes of a column, one per tile */
export const flutes = (n: number) =>
  drawn(64, 4, (c) => {
    c.fillStyle = blend(c, 0, 0, 64, 0, [[0, '#f4eee1'], [0.16, '#f4eee1'], [0.22, '#a79f90'], [0.5, '#d9d1c2'], [0.78, '#eae3d5'], [0.86, '#f4eee1'], [1, '#f4eee1']]);
    c.fillRect(0, 0, 64, 4);
  }, 1 / n, 1);

export interface Casement {
  /** opening in metres */
  w: number;
  h: number;
  /** lights across and up */
  cols: number;
  rows: number;
  /** heavier rails, as fractions of the height from the top */
  transoms: number[];
  frame?: string;
  bar?: string;
  grille?: boolean;
}
/** a whole window over UV 0..1: casement, glazing bars, curtains behind the glass; `lit` is what glows at night */
export function casement(o: Casement): { map: THREE.CanvasTexture; lit: THREE.CanvasTexture } {
  const k = 96;
  const [W, H] = [Math.round(o.w * k), Math.round(o.h * k)];
  const frame = o.frame ?? '#5b3529';
  const F = 8;
  const rows = [0, ...o.transoms, 1].map((t) => t * H);
  const each = (fn: (x: number, y: number, w: number, h: number, i: number) => void) => {
    // lights fill the fields between the heavy rails
    const n = rows.length - 1;
    let i = 0;
    for (let f = 0; f < n; f++) {
      const [a, b] = [rows[f] + F, rows[f + 1] - F];
      const r = Math.max(1, Math.round((o.rows * (rows[f + 1] - rows[f])) / H));
      for (let y = 0; y < r; y++)
        for (let x = 0; x < o.cols; x++) {
          const half = Math.floor((x * 2) / o.cols);
          const [l, rr] = half ? [W / 2 + F, W - F] : [F, W / 2 - F];
          const per = o.cols / 2;
          const q = x % per;
          fn(l + ((rr - l) * q) / per + 2, a + ((b - a) * y) / r + 2, (rr - l) / per - 4, (b - a) / r - 4, i++);
        }
    }
  };
  const bars = (c: Ctx, col: string) => {
    c.fillStyle = col;
    for (let x = 0.5; x < W / 16; x++) c.fillRect(x * 16 - 1.5, 0, 3, H);
    for (const t of [0.12, 0.48, 0.9]) c.fillRect(0, H * t - 2, W, 5);
  };
  const map = drawn(W, H, (c) => {
    c.fillStyle = frame;
    c.fillRect(0, 0, W, H);
    each((x, y, w, h, i) => {
      c.fillStyle = 'rgba(20,14,10,0.55)';
      c.fillRect(x - 2, y - 2, w + 4, h + 4);
      c.fillStyle = blend(c, 0, 0, W * 0.4, H, [[0, '#6b7885'], [0.35, '#46515f'], [1, '#2c333d']]);
      c.fillRect(x, y, w, h);
      // curtain drawn to the side of the room
      const s = x + w / 2 < W / 2;
      const edge = s ? W * 0.24 : W * 0.76;
      c.save();
      c.beginPath();
      c.rect(x, y, w, h);
      c.clip();
      for (let u = 0; u < W * 0.24; u += 7) {
        const px = s ? u : W - u - 7;
        c.fillStyle = blend(c, px, 0, px + 7, 0, [[0, 'rgba(190,184,170,0.5)'], [0.5, 'rgba(226,220,206,0.55)'], [1, 'rgba(160,154,142,0.5)']]);
        if (s ? px < edge : px > edge - 7) c.fillRect(px, 0, 7, H);
      }
      c.fillStyle = `rgba(214,226,236,${0.05 + 0.1 * chance(i + o.w)})`;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + w * 0.8, y);
      c.lineTo(x, y + h * 0.8);
      c.fill();
      c.restore();
    });
    // light and shade on the frame
    c.fillStyle = 'rgba(255,235,215,0.16)';
    for (const t of rows) c.fillRect(0, t - F, W, 2);
    c.fillRect(W / 2 - F, 0, 2, H);
    c.fillStyle = 'rgba(0,0,0,0.3)';
    c.fillRect(W / 2 - 1, 0, 2, H);
    if (o.grille) {
      c.save();
      c.translate(2, 2);
      bars(c, 'rgba(0,0,0,0.35)');
      c.restore();
      bars(c, '#1f1e1e');
    }
  });
  const lit = drawn(W / 2, H / 2, (c) => {
    c.scale(0.5, 0.5);
    c.fillStyle = '#000000';
    c.fillRect(0, 0, W, H);
    c.fillStyle = '#ffffff';
    each((x, y, w, h) => c.fillRect(x, y, w, h));
    if (o.grille) bars(c, '#000000');
  });
  return { map, lit };
}

/** one light of a glazed wall with its bars at the edges */
export const light = (glass: string, bar: string, tileW: number, tileH: number, plain = false) =>
  drawn(64, 64, (c) => {
    c.fillStyle = bar;
    c.fillRect(0, 0, 64, 64);
    if (!plain) {
      c.fillStyle = 'rgba(40,36,32,0.6)';
      c.fillRect(5, 5, 54, 54);
    }
    c.fillStyle = glass;
    c.fillRect(6, 7, 52, 51);
    if (plain) return;
    c.fillStyle = blend(c, 6, 7, 50, 58, [[0, 'rgba(226,236,240,0.32)'], [0.45, 'rgba(226,236,240,0.08)'], [0.5, 'rgba(226,236,240,0)'], [1, 'rgba(0,0,0,0.12)']]);
    c.fillRect(6, 7, 52, 51);
  }, tileW, tileH);
