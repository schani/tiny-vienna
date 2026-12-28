import * as THREE from 'three';
import { note } from '../render/recipes';
import { canvas, type UvRect } from './shopTextures';

export type Face =
  | 'grotesk' | 'bold' | 'light' | 'geometric' | 'heavy' | 'condensed' | 'didone' | 'roman' | 'classic' | 'humanist'
  | 'script' | 'slab' | 'rounded' | 'italic' | 'jugendstil';

/** How a sign is set: typeface, capitals, gap between letters in parts of the type size. */
export interface Setting {
  face: Face;
  caps?: boolean;
  track?: number;
}

/** Fonts that come with the common systems, the closest first. */
export const FONTS: Record<Face, string> = {
  grotesk: '500 # "Helvetica Neue", Helvetica, Arial, "Liberation Sans", Roboto, sans-serif',
  bold: '700 # "Helvetica Neue", Helvetica, Arial, "Liberation Sans", Roboto, sans-serif',
  light: '300 # "Helvetica Neue", "Segoe UI", Roboto, Arial, sans-serif',
  geometric: '500 # Futura, "Century Gothic", "Avenir Next", "URW Gothic", Roboto, sans-serif',
  heavy: '800 # "Avenir Next", "Arial Black", "Helvetica Neue", Roboto, sans-serif',
  condensed: '700 # "Avenir Next Condensed", "Arial Narrow", "Roboto Condensed", "Helvetica Neue", sans-serif',
  didone: '400 # Didot, "Bodoni 72", "Bodoni MT", "Playfair Display", "Noto Serif Display", Georgia, serif',
  roman: '600 # "Times New Roman", Times, "Liberation Serif", "Noto Serif", serif',
  classic: '600 # Baskerville, "Baskerville Old Face", "Palatino Linotype", Palatino, Georgia, "Noto Serif", serif',
  humanist: '500 # Optima, Candara, "Gill Sans", "Gill Sans MT", "Noto Sans", sans-serif',
  script: '700 # "Snell Roundhand", "Segoe Script", "Apple Chancery", "Dancing Script", cursive',
  slab: '700 # Rockwell, "Rockwell Nova", "American Typewriter", "Roboto Slab", Georgia, serif',
  rounded: '700 # "Arial Rounded MT Bold", "Varela Round", "Avenir Next", Verdana, sans-serif',
  italic: 'italic 600 # Baskerville, Georgia, "Times New Roman", "Noto Serif", serif',
  jugendstil: '700 # "Herculanum", "Copperplate", "Copperplate Gothic Bold", "Palatino Linotype", Georgia, serif',
};
/** pixels per letter height while measuring */
const EM = 100;
/** the same in the sheet, and how far from its outline a letter's distances reach there */
const PX = 64;
const REACH = 6;
const WIDTH = 2048;

export interface Measure {
  /** in parts of the type size: ink left and right of the start, above and below the base line, height of a capital */
  left: number;
  right: number;
  up: number;
  down: number;
  cap: number;
}

const fontAt = (face: Face, px: number) => FONTS[face].replace('#', `${px}px`);

let ruler: CanvasRenderingContext2D | undefined;
const sizes = new Map<string, Measure>();
const caps = new Map<Face, number>();
const keyOf = (text: string, s: Setting) => `${s.face}|${s.track ?? 0}|${text}`;

export function measure(text: string, s: Setting): Measure {
  const key = keyOf(text, s);
  let m = sizes.get(key);
  if (m) return m;
  ruler ??= canvas(8, 8)[1];
  ruler.font = fontAt(s.face, EM);
  let cap = caps.get(s.face);
  if (cap === undefined) caps.set(s.face, (cap = ruler.measureText('H').actualBoundingBoxAscent / EM));
  const t = ruler.measureText(text);
  const gaps = ([...text].length - 1) * (s.track ?? 0);
  m = { left: t.actualBoundingBoxLeft / EM, right: t.actualBoundingBoxRight / EM + gaps, up: Math.max(cap, t.actualBoundingBoxAscent / EM), down: Math.max(0, t.actualBoundingBoxDescent / EM), cap };
  sizes.set(key, m);
  return m;
}

export interface Letter {
  rect: UvRect;
  /** its cell round the start of the base line, in parts of the type size */
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

export interface LetterAtlas {
  texture: THREE.Texture;
  letters: (text: string, s: Setting) => Letter[];
}

const advances = new Map<string, number>();
/** from the start of `a` to that of `b` after it, kerned */
function advance(face: Face, a: string, b: string): number {
  const key = `${face}|${a}${b}`;
  let w = advances.get(key);
  if (w === undefined) {
    ruler!.font = fontAt(face, EM);
    advances.set(key, (w = (ruler!.measureText(a + b).width - ruler!.measureText(b).width) / EM));
  }
  return w;
}

/** least of the values along one line of the grid, each raised by the square of its distance (Felzenszwalb and Huttenlocher) */
function distances(grid: Float64Array, from: number, step: number, n: number, f: Float64Array, v: Uint16Array, z: Float64Array) {
  v[0] = 0;
  z[0] = -1e20;
  z[1] = 1e20;
  f[0] = grid[from];
  for (let q = 1, k = 0; q < n; q++) {
    f[q] = grid[from + q * step];
    let s = 0;
    do {
      const r = v[k];
      s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2;
    } while (s <= z[k] && --k > -1);
    v[++k] = q;
    z[k] = s;
    z[k + 1] = 1e20;
  }
  for (let q = 0, k = 0; q < n; q++) {
    while (z[k + 1] < q) k++;
    const r = v[k];
    grid[from + q * step] = f[r] + (q - r) * (q - r);
  }
}

/**
 * Every letter of every typeface once, as distances from its outline: sharp at any size.
 * Half way up the red channel lies the outline itself.
 */
export function createLetterAtlas(wanted: Array<{ text: string; setting: Setting }>): LetterAtlas {
  const used = new Map<Face, Set<string>>();
  for (const { text, setting } of wanted) {
    let set = used.get(setting.face);
    if (!set) used.set(setting.face, (set = new Set()));
    for (const ch of text) if (ch !== ' ') set.add(ch);
  }
  const places: Array<{ face: Face; ch: string; left: number; up: number; x: number; y: number; w: number; h: number }> = [];
  for (const [face, set] of used) {
    for (const ch of set) {
      const m = measure(ch, { face });
      ruler!.font = fontAt(face, EM);
      const top = ruler!.measureText(ch);
      const left = Math.ceil(m.left * PX) + REACH;
      const up = Math.ceil((top.actualBoundingBoxAscent / EM) * PX) + REACH;
      places.push({ face, ch, left, up, x: 0, y: 0, w: left + Math.ceil(m.right * PX) + REACH, h: up + Math.ceil((top.actualBoundingBoxDescent / EM) * PX) + REACH });
    }
  }
  places.sort((a, b) => b.h - a.h);
  let x = 0, y = 0, row = 0;
  for (const p of places) {
    if (x + p.w > WIDTH) {
      x = 0;
      y += row;
      row = 0;
    }
    p.x = x;
    p.y = y;
    x += p.w;
    row = Math.max(row, p.h);
  }
  const height = Math.max(4, 4 * Math.ceil((y + row) / 4));
  const c = document.createElement('canvas');
  [c.width, c.height] = [WIDTH, height];
  // drawn in plain memory: it is read back at once
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.fillStyle = '#fff';
  let face = '';
  for (const p of places.slice().sort((a, b) => (a.face < b.face ? -1 : a.face > b.face ? 1 : 0))) {
    if (p.face !== face) ctx.font = fontAt((face = p.face), PX);
    ctx.fillText(p.ch, p.x + p.left, p.y + p.up);
  }
  const ink = ctx.getImageData(0, 0, c.width, c.height).data;
  const data = new Uint8Array(WIDTH * height);
  const most = Math.max(4, ...places.map((p) => p.w * p.h));
  const outer = new Float64Array(most), inner = new Float64Array(most);
  const f = new Float64Array(WIDTH), z = new Float64Array(WIDTH + 1), v = new Uint16Array(WIDTH);
  const cells = new Map<string, Letter>();
  for (const { face, ch, left, up, x, y, w, h } of places) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const a = ink[((y + j) * WIDTH + x + i) * 4 + 3] / 255;
        const d = 0.5 - a;
        outer[j * w + i] = a === 0 ? 1e20 : d > 0 ? d * d : 0;
        inner[j * w + i] = a === 1 ? 1e20 : d < 0 ? d * d : 0;
      }
    }
    for (const grid of [outer, inner]) {
      for (let i = 0; i < w; i++) distances(grid, i, w, h, f, v, z);
      for (let j = 0; j < h; j++) distances(grid, j * w, 1, w, f, v, z);
    }
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const d = Math.sqrt(inner[j * w + i]) - Math.sqrt(outer[j * w + i]);
        data[(y + j) * WIDTH + x + i] = Math.max(0, Math.min(255, Math.round(255 * (0.5 + d / (2 * REACH)))));
      }
    }
    cells.set(`${face}|${ch}`, {
      rect: { u0: x / WIDTH, u1: (x + w) / WIDTH, v0: (y + h) / height, v1: y / height },
      x0: -left / PX,
      x1: (w - left) / PX,
      y0: (up - h) / PX,
      y1: up / PX,
    });
  }
  const texture = new THREE.DataTexture(data, WIDTH, height, THREE.RedFormat);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return {
    texture,
    letters: (text, s) => {
      const out: Letter[] = [];
      let at = 0;
      let last = '';
      for (const ch of text) {
        if (last) at += advance(s.face, last, ch) + (s.track ?? 0);
        const cell = cells.get(`${s.face}|${ch}`);
        if (cell) out.push({ ...cell, x0: at + cell.x0, x1: at + cell.x1 });
        last = ch;
      }
      return out;
    },
  };
}

/** Letters take their shape from the distances in the red channel and glow in their own colour. */
export function letterMaterial(texture: THREE.Texture, glow: string, metalness: number): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    alphaMap: texture,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    roughness: 0.4,
    metalness,
    emissive: new THREE.Color(glow),
    emissiveIntensity: 0,
  });
  return lettered(mat);
}

/** Sharp edges from the distances in the texture. */
export function lettered(mat: THREE.MeshStandardMaterial): THREE.MeshStandardMaterial {
  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <alphamap_fragment>',
        `vec2 letterStep = max( fwidth( vAlphaMapUv ) * vec2( textureSize( alphaMap, 0 ) ), 1e-5 );
float letterRange = max( ${REACH.toFixed(1)} * ( 1.0 / letterStep.x + 1.0 / letterStep.y ), 1.0 );
diffuseColor.a *= clamp( ( texture2D( alphaMap, vAlphaMapUv ).r - 0.5 ) * letterRange + 0.5, 0.0, 1.0 );
if ( diffuseColor.a < 0.02 ) discard;`,
      )
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance *= vColor;');
  };
  note(mat, 'letters');
  mat.customProgramCacheKey = () => 'letters';
  return mat;
}

const LINKS = new Set(['und', 'am', 'im', 'in', 'zum', 'zur', 'by', 'der', 'die', 'das', 'the', 'of', 'for', 'de', 'du', 'bei', 'von', 'vom', 'at']);
/** Without what a shortened name cannot end in. */
export function trimEnd(words: string[]): string[] {
  const out = words.slice();
  while (out.length > 1 && (LINKS.has(out[out.length - 1].toLowerCase()) || !/[\p{L}\p{N}]/u.test(out[out.length - 1]))) out.pop();
  if (out.length) out[out.length - 1] = out[out.length - 1].replace(/[,\-:/+]+$/, '');
  return out;
}
