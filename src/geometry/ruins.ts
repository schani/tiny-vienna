import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { createLetterAtlas, letterMaterial, measure, type Setting } from './shopLetters';
import { mark } from '../render/shading';
import earcut from 'earcut';
import type { Pt2 } from '../types';
import { smooth, brickworkTex, rubbleTex, sedumTex, type SurfaceTex } from './streetTextures';

// Remains in the Michaelerplatz excavation, traced from the aerial photo (reference/streets/ortho/michaelerplatz-pit-lb.jpg,
// 39.5 px a metre at 1069 x 1500), heights and masonry after reference/streets/michaelerplatz/1-5.jpg.
const at = (px: number, py: number): Pt2 => [-265.1 + px / 39.5, -227.7 + py / 39.5];

interface Wall {
  h: number;
  brick?: boolean;
  px: number[];
  hole?: number[];
}
const WALLS: Wall[] = [
  { h: 0.95, brick: true, px: [215, 120, 272, 106, 335, 162, 390, 220, 365, 246, 290, 165, 232, 140] },
  { h: 0.95, brick: true, px: [445, 269, 470, 290, 592, 365, 566, 412, 530, 380, 425, 296] },
  { h: 0.8, px: [372, 192, 410, 162, 428, 186, 398, 224] },
  { h: 0.7, px: [438, 258, 456, 232, 476, 217, 495, 246, 466, 274] },
  { h: 1.15, px: [562, 376, 590, 362, 604, 345, 626, 360, 633, 395, 615, 430, 586, 436, 562, 412] },
  { h: 0.9, brick: true, px: [533, 386, 568, 416, 520, 490, 432, 597, 403, 570, 430, 525, 470, 480] },
  { h: 0.55, px: [463, 546, 495, 514, 524, 545, 491, 577], hole: [476, 546, 494, 528, 508, 544, 490, 560] },
  { h: 0.6, px: [370, 262, 412, 281, 355, 372, 333, 345, 350, 300] },
  { h: 0.25, px: [436, 112, 480, 115, 548, 145, 512, 179] },
  { h: 0.5, px: [428, 638, 480, 590, 622, 507, 637, 520, 560, 572, 500, 602, 440, 668] },
  { h: 0.5, px: [442, 684, 500, 632, 572, 584, 589, 601, 540, 642, 458, 716] },
  { h: 0.35, px: [612, 688, 630, 684, 660, 762, 690, 826, 721, 902, 703, 908, 676, 832, 642, 768] },
  { h: 0.45, px: [603, 832, 700, 806, 713, 788, 740, 785, 749, 812, 690, 826, 613, 849] },
  { h: 0.5, px: [545, 973, 660, 926, 747, 890, 749, 863, 766, 862, 776, 904, 735, 916, 640, 952, 553, 993] },
  { h: 0.3, px: [499, 842, 514, 840, 577, 965, 562, 970] },
  { h: 0.4, px: [564, 1022, 640, 994, 692, 974, 672, 993, 570, 1041] },
  { h: 1.35, px: [736, 940, 800, 1060, 871, 1226, 871, 1240, 801, 1298, 768, 1215, 745, 1150, 725, 1130, 650, 1150, 610, 1186, 583, 1086, 660, 1010] },
  { h: 0.7, px: [630, 1212, 720, 1180, 757, 1214, 710, 1233, 690, 1213, 636, 1233] },
  { h: 0.7, px: [653, 1284, 764, 1229, 792, 1290, 776, 1288, 750, 1256, 664, 1301] },
  { h: 0.7, brick: true, px: [851, 812, 881, 890, 852, 1060, 841, 1132, 829, 1118, 800, 1070, 808, 1000, 834, 890], hole: [850, 896, 868, 896, 832, 1060, 817, 1058] },
];
const CELLARS = [
  [377, 238, 391, 222, 443, 270, 424, 296],
  [441, 309, 533, 386, 425, 522, 345, 376],
  [320, 210, 378, 262, 332, 312, 292, 218],
];
const DEEP = 2.2;

const ring = (px: number[]): Pt2[] => {
  const r: Pt2[] = [];
  for (let i = 0; i < px.length; i += 2) r.push(at(px[i], px[i + 1]));
  return r;
};
const area = (r: Pt2[]) => r.reduce((s, [x, z], i) => s + x * r[(i + 1) % r.length][1] - r[(i + 1) % r.length][0] * z, 0) / 2;
const wind = (r: Pt2[], sign: number) => (Math.sign(area(r)) === sign ? r : [...r].reverse());

class Faces {
  pos: number[] = [];
  uv: number[] = [];
  constructor(private tile: number) {}
  tri(a: number[], b: number[], c: number[], uv: number[][]) {
    this.pos.push(...a, ...b, ...c);
    for (const [u, v] of uv) this.uv.push(u / this.tile, v / this.tile);
  }
  /** Horizontal face; height by corner number. */
  lid(outer: Pt2[], holes: Pt2[][], y: (i: number) => number) {
    const all = [outer, ...holes].flat();
    const starts: number[] = [];
    let n = outer.length;
    for (const h of holes) {
      starts.push(n);
      n += h.length;
    }
    const idx = earcut(all.flat(), starts, 2);
    for (let i = 0; i < idx.length; i += 3) {
      let [a, b, c] = [idx[i], idx[i + 1], idx[i + 2]];
      if (area([all[a], all[b], all[c]]) > 0) [b, c] = [c, b];
      const p = (k: number) => [all[k][0], y(k), all[k][1]];
      this.tri(p(a), p(b), p(c), [all[a], all[b], all[c]]);
    }
  }
  /** Upright faces along a ring, seen from outside when it is wound with positive area. */
  sides(r: Pt2[], low: number, top: (i: number) => number) {
    let u = 0;
    r.forEach((a, i) => {
      const j = (i + 1) % r.length;
      const b = r[j];
      const v = u + Math.hypot(b[0] - a[0], b[1] - a[1]);
      const A = [a[0], low, a[1]], B = [b[0], low, b[1]], C = [b[0], top(j), b[1]], D = [a[0], top(i), a[1]];
      this.tri(A, C, B, [[u, low], [v, C[1]], [v, low]]);
      this.tri(A, D, C, [[u, low], [u, D[1]], [v, C[1]]]);
      u = v;
    });
  }
  mesh(map: SurfaceTex): THREE.Mesh {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: map.tex, roughness: 0.95 }));
    m.castShadow = m.receiveShadow = true;
    return m;
  }
}

/** A recessed mortar bed behind individual fractured faces. Local u runs along
 * the joint and v up the wall. The perimeter sits inside the bed and a
 * smaller, irregular front stands proud of it. */
class Masonry {
  pos: number[] = [];
  colors: number[] = [];
  constructor(private rnd: () => number) {}
  face(a: number[], b: number[], c: number[], color: THREE.Color, light: number) {
    this.pos.push(...a, ...b, ...c);
    for (let i = 0; i < 3; i++) this.colors.push(color.r * light, color.g * light, color.b * light);
  }
  piece(point: (u: number, v: number, depth: number) => number[], width: number, height: number, depth: number, clay: boolean, tone: string, shade = 1, course = false) {
    const random = this.rnd;
    const color = new THREE.Color(tone).multiplyScalar(shade * (0.82 + random() * 0.32));
    const bevel = clay ? 0.055 : 0.26;
    if (course) {
      // On upright faces only the projecting facets are visible. Two
      // high points on a shallow ridge break up the face above the mortar.
      const corner = (a: number, b: number) => point(a * width * (1 - random() * bevel), b * height * (1 - random() * bevel), -0.004);
      const a = corner(-0.5, -0.5), b = corner(0.5, -0.5), c = corner(0.5, 0.5), d = corner(-0.5, 0.5);
      const e = point(width * (-0.41 + random() * bevel), -0.21 * height, depth);
      const f = point(width * (0.41 - random() * bevel), 0.21 * height, depth * (0.82 + random() * 0.18));
      this.face(a, b, e, color, 0.83);
      this.face(b, f, e, color, 0.95);
      this.face(b, c, f, color, 0.74);
      this.face(c, d, f, color, 1);
      this.face(d, e, f, color, 0.92);
      this.face(d, a, e, color, 0.81);
      return;
    }
    const rim = clay ? [[0, 0], [1, 0], [1, 1], [0, 1]] : [[0, 0.2], [0.14, 0], [0.95, 0], [1, 0.77], [0.89, 1], [0.04, 1]];
    const back: number[][] = [], front: number[][] = [];
    for (const [u, v] of rim) {
      const x = (u - 0.5) * (1 - random() * bevel), y = (v - 0.5) * (1 - random() * bevel);
      back.push(point(x * width, y * height, -0.012));
      const cut = (0.4 + random()) * bevel;
      front.push(point(x * width * (1 - cut), y * height * (1 - cut), depth * (0.72 + random() * 0.28)));
    }
    for (let i = 0; i < rim.length; i++) {
      const j = (i + 1) % rim.length;
      this.face(back[i], back[j], front[j], color, 0.74);
      this.face(back[i], front[j], front[i], color, 0.89);
      if (i > 0 && j) this.face(front[0], front[i], front[j], color, 1);
    }
  }
  courses(r: Pt2[], low: number, tops: number[], clay: boolean, cellar = false) {
    const random = this.rnd;
    const palette = clay ? ['#aa7054', '#9e624b', '#7d5344', '#bf8e6b', '#a48370', '#c1a38b'] :
      ['#93897a', '#928678', '#a99e8a', '#aea597', '#8d887e', '#796e60', '#9b9282'];
    const pick = () => palette[Math.floor(random() * palette.length)];
    r.forEach(([x, z], i) => {
      const j = (i + 1) % r.length;
      const dx = r[j][0] - x, dz = r[j][1] - z, len = Math.hypot(dx, dz);
      const ux = dx / len, uz = dz / len;
      const H = (t: number) => tops[i] + (tops[j] - tops[i]) * t / len;
      const at = (s: number, y: number, d: number) => [x + ux * s + uz * d, y, z + uz * s - ux * d];
      // Below the visible return of the cellar lip the brick lining
      // continues in the bonded courses of the recessed backing.
      for (let y = cellar ? low + DEEP - 0.67 : low; y < Math.max(tops[i], tops[j]);) {
        const step = clay ? 0.10 : 0.112 + random() * 0.17;
        for (let a = 0; a < len;) {
          const w = Math.min(len - a, clay ? 0.285 * (a ? 0.8 + random() * 0.48 : 0.45 + random() * 0.55) : 0.115 + random() * 0.58);
          const s = a + w / 2;
          a += w;
          const h = Math.min(step, H(s) - y);
          if (h < 0.035 || w < 0.045) continue;
          this.piece((u, v, d) => at(s - u, y + h / 2 + v, d), w, h, clay ? 0.029 : 0.018 + random() * 0.055, clay, pick(), cellar ? 0.32 + 0.65 * (y - low) / DEEP : 1, true);
        }
        y += step;
      }
      if (cellar) return;
      for (let a = 0; a < len;) {
        const w = Math.min(len - a, clay ? 0.29 : 0.115 + random() * 0.53);
        const s = a + w / 2;
        a += w;
        if (w < 0.055) continue;
        this.piece((u, v, d) => at(s + u, H(s + u) + d, v - 0.105), w, clay ? 0.205 : 0.16 + random() * 0.21, 0.028 + random() * (clay ? 0.038 : 0.059), clay, pick(), 1.08);
        if (random() < 0.19) {
          // Blades spring from the exposed bed at the end of a stone.
          const root = a - 0.012, base = H(root);
          for (let k = 0; k < 8; k++) {
            const d = -0.08 + random() * 0.08, h = 0.06 + random() * 0.14;
            const leaf = new THREE.Color(random() < 0.6 ? '#757835' : '#8b9045');
            const l = at(root - 0.008, base - 0.01, d), r = at(root + 0.008, base - 0.01, d);
            const tip = at(root + random() * 0.14 - 0.07, base + h, d + random() * 0.15 - 0.05);
            this.face(l, r, tip, leaf, 1);
            this.face(r, l, tip, leaf, 0.85);
          }
        }
      }
    });
  }
  mesh() {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(this.colors, 3));
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.97 }));
    mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
  }
}

export function buildRuins(pit: Pt2[], floorY: number): THREE.Group {
  const g = new THREE.Group();
  const sedum = sedumTex(), stones = rubbleTex(), bricks = brickworkTex();
  const floor = new Faces(sedum.metres), rubble = new Faces(stones.metres), brick = new Faces(bricks.metres);
  const cellars = CELLARS.map(ring);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const relief = new Masonry(rnd);
  floor.lid(pit, cellars, () => floorY);
  for (const c of cellars) {
    relief.courses(wind(c, -1), floorY - DEEP, c.map(() => floorY + 0.02), true, true);
    brick.sides(wind(c, -1), floorY - DEEP, () => floorY + 0.02);
    rubble.lid(c, [], () => floorY - DEEP);
  }
  const inside = (x: number, z: number, r: Pt2[]) => {
    let yes = false;
    r.forEach(([a, b], j) => {
      const [c, d] = r[(j + 1) % r.length];
      if (b > z !== d > z && x < a + (z - b) * (c - a) / (d - b)) yes = !yes;
    });
    return yes;
  };
  for (const w of WALLS) {
    const f = w.brick ? brick : rubble;
    const broken = (px: number[], sign: number) => {
      const r = ring(px), out: Pt2[] = [];
      r.forEach((a, i) => {
        const b = r[(i + 1) % r.length];
        const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (w.brick ? 0.3 : 0.54)));
        for (let k = 0; k < n; k++) out.push([a[0] + ((b[0] - a[0]) * k) / n + (rnd() - 0.5) * 0.09, a[1] + ((b[1] - a[1]) * k) / n + (rnd() - 0.5) * 0.09]);
      });
      return wind(out, sign);
    };
    const outer = broken(w.px, 1), hole = w.hole && broken(w.hole, -1);
    const tops = Array.from({ length: outer.length + (hole?.length ?? 0) }, () => floorY + w.h + (rnd() - 0.5) * (w.brick ? 0.034 : 0.082));
    relief.courses(outer, floorY, tops, !!w.brick);
    // Rubble and small pale inclusions in the massive garden wall core.
    if (w.h > 1.3) {
      const xs = outer.map(p => p[0]), zs = outer.map(p => p[1]);
      for (let x = Math.min(...xs); x < Math.max(...xs); x += 0.27 + rnd() * 0.14)
        for (let z = Math.min(...zs); z < Math.max(...zs); z += 0.21 + rnd() * 0.12) {
          const a = x + rnd() * 0.145, b = z + rnd() * 0.11;
          if (!inside(a, b, outer)) continue;
          relief.piece((u, v, d) => [a + u, floorY + w.h + d, b - v], 0.18 + rnd() * 0.15, 0.13 + rnd() * 0.14,
            0.018 + rnd() * 0.058, false, rnd() < 0.27 ? '#aba190' : '#897e70');
        }
    }
    if (hole) relief.courses(hole, floorY, tops.slice(outer.length), true);
    f.lid(outer, hole ? [hole] : [], (i) => tops[i]);
    f.sides(outer, floorY - 0.05, (i) => tops[i]);
    if (hole) f.sides(hole, floorY - 0.05, (i) => tops[outer.length + i]);
  }
  // The light, reused lintel spans the narrow cellar neck (photo 2).
  const lintel = at(410, 258);
  relief.piece((u, v, d) => [lintel[0] + 0.78 * u + 0.625 * v, floorY + 0.96 + d, lintel[1] + 0.625 * u - 0.78 * v], 1.82, 0.56, 0.19, true, '#d2c6ad');
  for (let i = 0; i < 800; i++) {
    const [x, z] = at(150 + rnd() * 760, 115 + rnd() * 1220);
    if (!inside(x, z, pit) || cellars.some(r => inside(x, z, r))) continue;
    const coin = rnd() < 0.25, leaf = !coin && rnd() < 0.6;
    const w = coin ? 0.025 : 0.045 + rnd() * 0.115, angle = rnd() * Math.PI;
    const a = Math.cos(angle), b = Math.sin(angle);
    relief.piece((u, v, d) => [x + a * u + b * v, floorY + d, z + b * u - a * v],
      w, w * (coin ? 1 : 0.59), coin ? 0.005 : leaf ? 0.014 : w * 0.47, false,
      coin ? '#c69a59' : leaf ? (rnd() < 0.4 ? '#9f5027' : '#ae7436') : '#ac9c80');
  }
  g.add(relief.mesh(), floor.mesh(sedum), rubble.mesh(stones), brick.mesh(bricks));
  return g;
}

/** Hollein's granite lining. Each cross-section meets the bisector of the
 * adjoining panels, so there are no cylinder ends or overlapping caps. */
export function graniteRim(r: Pt2[], floor: number, rim: number) {
  const pos: number[] = [], uv: number[] = [];
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  let seed = 839;
  const rnd = () => ((seed = seed * 16807 % 2147483647) / 2147483647);
  ctx.fillStyle = '#b4b0aa';
  ctx.fillRect(0, 0, 1024, 512);
  // Runoff from joints darkens the first course. The cap occupies the
  // upper quarter of the atlas, with its own narrow joints.
  for (let i = 0; i < 85; i++) {
    const x = rnd() * 1024, w = 2 + rnd() * 23;
    const stain = ctx.createLinearGradient(x, 128, x, 180 + rnd() * 310);
    stain.addColorStop(0, 'rgba(53,48,42,0.18)');
    stain.addColorStop(1, 'rgba(63,61,58,0)');
    ctx.fillStyle = stain;
    ctx.beginPath();
    ctx.moveTo(x - w, 128);
    ctx.lineTo(x + w, 128);
    ctx.lineTo(x + w * 0.2, 500);
    ctx.lineTo(x - w * 0.5, 500);
    ctx.fill();
  }
  ctx.fillStyle = '#cbc6ba';
  ctx.fillRect(0, 0, 1024, 128);
  for (let i = 0; i < 100000; i++) {
    ctx.fillStyle = rnd() < 0.5 ? 'rgba(31,29,28,0.21)' : 'rgba(255,252,235,0.28)';
    ctx.fillRect(rnd() * 1024, rnd() * 512, 1 + rnd(), 1);
  }
  ctx.fillStyle = '#716c66';
  for (let i = 0; i < 8; i++) ctx.fillRect(i * 128, 0, 1.1, 512);
  for (const y of [128, 256, 384]) ctx.fillRect(0, y, 1024, 1.3);
  const normal = r.map(([x, z], i) => {
    const [bx, bz] = r[(i + 1) % r.length];
    const l = Math.hypot(bx - x, bz - z) * Math.sign(area(r));
    return [(bz - z) / l, (x - bx) / l];
  });
  const profile = [[0, floor - 0.04, 0.003], [0, rim + 0.59, 0.749]];
  for (let i = 0; i <= 12; i++) {
    const a = Math.PI * i / 12;
    profile.push([0.19 - 0.19 * Math.cos(a), rim + 0.595 + 0.19 * Math.sin(a), 0.752 + 0.12 * i / 12]);
  }
  profile.push([0.38, rim - 0.45, 0.998]);
  const section = r.map(([x, z], i) => {
    const a = normal[(i + r.length - 1) % r.length], b = normal[i];
    const k = 1 / (1 + a[0] * b[0] + a[1] * b[1]);
    return profile.map(([d, y]) => [x + d * (a[0] + b[0]) * k, y, z + d * (a[1] + b[1]) * k]);
  });
  const normals: number[] = [];
  let u = 0;
  section.forEach((a, i) => {
    const b = section[(i + 1) % r.length];
    const v = u + Math.hypot(a[0][0] - b[0][0], a[0][2] - b[0][2]) / 10;
    const across = profile.map((_, k) => {
      const angle = Math.PI * Math.max(0, Math.min(1, (k - 2) / 12));
      return [-normal[i][0] * Math.cos(angle), Math.sin(angle), -normal[i][1] * Math.cos(angle)];
    });
    for (let k = 1; k < a.length; k++) {
      for (const j of [k-1,k-1,k,k,k-1,k]) normals.push(...across[j]);
      const y = profile[k - 1][2], t = profile[k][2];
      pos.push(...a[k - 1], ...b[k - 1], ...a[k], ...a[k], ...b[k - 1], ...b[k]);
      uv.push(u, y, v, y, u, t, u, t, v, y, v, t);
    }
    u = v;
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: smooth(canvas), side: THREE.DoubleSide, roughness: 0.76 }));
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

/** Interpretive plaque on the railing. Heading and period names from
 * https://www.wienmuseum.at/die_ausgrabungen_am_michaelerplatz
 * Diagram follows the same aerial tracing as the exhibit. */
export function excavationPanel(a: Pt2, b: Pt2, rim: number) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#393937';
  ctx.fillRect(0, 0, 1024, 384);
  const lines = ['Die Ausgrabungen am Michaelerplatz', 'Vindobona · Canabae legionis', 'Limesstraße und Straße nach Scarbantia', 'Renaissance · Paradeisgartel', 'Wohnhäuser des frühen 19. Jahrhunderts', 'Stadtarchäologie Wien · 1990/91'];
  const wanted = lines.map((text, i) => ({ text, setting: { face: i ? 'grotesk' : 'bold' } as Setting }));
  const atlas = createLetterAtlas(wanted), quads: THREE.BufferGeometry[] = [];
  const ink = new THREE.Color('#eee8d8').toArray();
  wanted.forEach(({ text, setting }, i) => {
    const m = measure(text, setting), h = i ? 0.036 : 0.058;
    const w = Math.min(h, (i ? 0.76 : 1.24) / (m.right + m.left));
    const baseline = i ? 0.092 - (i - 1) * 0.066 : 0.174;
    for (const { rect, x0, x1, y0, y1 } of atlas.letters(text, setting)) {
      const g = new THREE.PlaneGeometry((x1-x0)*w, (y1-y0)*h);
      const uv = g.getAttribute('uv');
      for (let k = 0; k < 4; k++) uv.setXY(k, uv.getX(k) ? rect.u1 : rect.u0, uv.getY(k) ? rect.v1 : rect.v0);
      g.setAttribute('color', new THREE.Float32BufferAttribute([...ink,...ink,...ink,...ink], 3));
      quads.push(g.translate(-0.63 + (x0+x1)*w/2, baseline + (y0+y1)*h/2, 0.024));
    }
  });
  ctx.save();
  ctx.translate(790, 210);
  ctx.rotate(1.22);
  ctx.scale(0.218, 0.218);
  ctx.translate(-525, -690);
  for (const w of WALLS) {
    ctx.beginPath();
    for (let i = 0; i < w.px.length; i += 2) ctx.lineTo(w.px[i], w.px[i + 1]);
    ctx.closePath();
    ctx.fillStyle = w.brick ? '#df9d75' : '#d3cbbb';
    ctx.fill();
  }
  ctx.restore();
  const geo = new THREE.BoxGeometry(1.36, 0.51, 0.045);
  const uv = geo.getAttribute('uv');
  for (let i = 0; i < uv.count; i++) if (i < 16 || i >= 20) uv.setXY(i, 0.012, 0.012);
  const panel = new THREE.Group();
  const board = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: smooth(canvas, false), roughness: 0.64 }));
  mark(board.material, 'G_CLEAN');
  const letters = new THREE.Mesh(mergeGeometries(quads), letterMaterial(atlas.texture, '#000000', 0.05));
  letters.receiveShadow = true;
  panel.add(board, letters);
  const yaw = Math.atan2(b[1] - a[1], a[0] - b[0]);
  panel.rotation.order = 'YXZ';
  panel.rotation.set(-0.46, yaw, 0);
  panel.position.set((a[0] + b[0]) / 2 + Math.sin(yaw) * 0.22, rim + 1.08, (a[1] + b[1]) / 2 + Math.cos(yaw) * 0.22);
  board.castShadow = board.receiveShadow = true;
  return panel;
}

/** White cover over the canal: a vault with ribs along it. */
export function ribbedCover(length: number) {
  const geo = new THREE.CylinderGeometry(0.8, 0.8, length, 96, 1, true, 0, Math.PI);
  const p = geo.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getX(i), p.getZ(i));
    const k = 1 - 0.035 * Math.abs(Math.sin(a * 12));
    p.setX(i, p.getX(i) * k);
    p.setZ(i, p.getZ(i) * k);
  }
  geo.computeVertexNormals();
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;
  let seed = 1586;
  const rnd = () => ((seed = seed * 16807 % 2147483647) / 2147483647);
  ctx.fillStyle = '#c9c5b9';
  ctx.fillRect(0, 0, 256, 1024);
  // U wraps the semicircle. Runoff crosses the ribs, with moss collecting
  // in their troughs and at the two damp feet.
  for (let i = 0; i < 340; i++) {
    const x = rnd() < 0.5 ? 0 : 256, y = rnd() * 1024;
    const streak = ctx.createLinearGradient(x, y, x + (x ? -1 : 1) * (12 + rnd() * 105), y);
    streak.addColorStop(0, 'rgba(73,61,45,0.24)');
    streak.addColorStop(1, 'rgba(91,78,61,0)');
    ctx.fillStyle = streak;
    ctx.fillRect(0, y, 256, 0.5 + rnd() * 4);
  }
  for (let i = 0; i < 2800; i++) {
    const trough = Math.floor(rnd() * 12);
    const x = (trough + 0.5) * 256 / 12 + rnd() * 6 - 3, y = rnd() * 1024;
    const foot = trough === 0 || trough === 11;
    ctx.fillStyle = foot ? 'rgba(67,75,33,0.38)' : 'rgba(93,84,63,0.14)';
    ctx.fillRect(x,y,1+rnd()*3,2+rnd()*19);
    if (rnd() < (foot ? 0.18 : 0.01)) {
      ctx.fillStyle = rnd() < 0.5 ? '#976635' : '#785539';
      ctx.beginPath();
      ctx.ellipse(x,y,2,4,rnd()*3,0,2*Math.PI);
      ctx.fill();
    }
  }
  const pipe = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: smooth(canvas, false), roughness: 0.76, side: THREE.DoubleSide }));
  pipe.receiveShadow = true;
  return pipe;
}
