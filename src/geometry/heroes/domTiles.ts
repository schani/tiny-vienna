import * as THREE from 'three';
import { SHARP } from '../../render/sharp';
import { chance, smooth } from './churchKit';

/**
 * The glazed tiles of the cathedral: rounded lower ends, laid in courses that are shifted by half a tile.
 * Colours after "Roof st Stephen Vienna", "Stephansdom Dach Suedseite" and "Wien - Stephansdom, Dach, nordseitige Wappen", Commons.
 */
const GLAZE = {
  white: [222, 226, 224], dark: [52, 46, 50], grey: [140, 150, 152], green: [66, 108, 84], yellow: [212, 182, 104],
  mauve: [172, 156, 151], red: [150, 62, 60], orange: [180, 110, 52], steel: [150, 172, 194], blue: [44, 56, 118], leaf: [104, 140, 78], coal: [34, 38, 48], brown: [58, 48, 44],
} as const;
export type Glaze = keyof typeof GLAZE;
/** colour of the tile whose middle lies `t` tiles from the left in course `r`, counted from the top */
export type Laid = (t: number, r: number) => Glaze;

const TONES = 5;
/** ready drawn tiles of one size */
function tray(tw: number, th: number) {
  const cache = new Map<string, HTMLCanvasElement>();
  const h = th * 1.42;
  return (name: Glaze, tone: number): HTMLCanvasElement => {
    const key = name + tone;
    const have = cache.get(key);
    if (have) return have;
    const c = document.createElement('canvas');
    [c.width, c.height] = [Math.ceil(tw) + 1, Math.ceil(h) + 2];
    const g = c.getContext('2d') as CanvasRenderingContext2D;
    const k = 0.9 + 0.2 * chance(tone, name.length);
    const warm = (chance(tone + 9, name.length) - 0.5) * (name === 'dark' || name === 'coal' ? 14 : 20);
    const [r, a, b] = GLAZE[name];
    const rgb = (m: number) => `rgb(${(r * k + warm) * m},${a * k * m},${(b * k - warm) * m})`;
    const shape = (inset: number) => {
      const [x0, x1, low, w] = [inset, tw - inset, h - inset, tw / 2 - inset];
      g.beginPath();
      g.moveTo(x0, 0);
      g.lineTo(x1, 0);
      g.lineTo(x1, low - w * 0.78);
      g.bezierCurveTo(x1, low - w * 0.24, x1 - w * 0.5, low, x0 + w, low);
      g.bezierCurveTo(x0 + w * 0.5, low, x0, low - w * 0.24, x0, low - w * 0.78);
      g.closePath();
    };
    shape(0);
    g.fillStyle = 'rgba(16,14,16,0.85)';
    g.fill();
    shape(Math.max(0.5, tw * 0.035));
    const f = g.createLinearGradient(0, 0, 0, h);
    f.addColorStop(0.3, rgb(0.72));
    f.addColorStop(0.5, rgb(0.97));
    f.addColorStop(0.86, rgb(1.05));
    f.addColorStop(1, rgb(0.82));
    g.fillStyle = f;
    g.fill();
    cache.set(key, c);
    return c;
  };
}
/** draws n tiles in each of m courses at (x, y) of the canvas; tw and th are pixels */
export function lay(g: CanvasRenderingContext2D, x: number, y: number, n: number, m: number, tw: number, th: number, at: Laid) {
  const tile = tray(tw, th);
  g.save();
  g.beginPath();
  g.rect(x, y, n * tw, m * th);
  g.clip();
  // from the eaves up: every course covers the heads of the one below
  for (let r = m; r >= -1; r--) {
    const q = (r + m) % m;
    const half = (q % 2) / 2;
    for (let i = half ? -1 : 0; i < n; i++) {
      const j = (i + n) % n;
      g.drawImage(tile(at(j + 0.5 + half, q), Math.floor(chance(j + 3, q + 5) * TONES)), x + (i + half) * tw, y + r * th);
    }
  }
  g.restore();
}
/** a field of tiles as a texture that repeats */
export function tiles(n: number, m: number, tw: number, th: number, at: Laid) {
  const c = document.createElement('canvas');
  [c.width, c.height] = [Math.round(n * tw * SHARP), Math.round(m * th * SHARP)];
  lay(c.getContext('2d') as CanvasRenderingContext2D, 0, 0, n, m, tw * SHARP, th * SHARP, at);
  const t = smooth(new THREE.CanvasTexture(c));
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return { map: t, cols: n, rows: m };
}
