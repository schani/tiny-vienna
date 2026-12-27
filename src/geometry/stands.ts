import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { BuildingRecord, Pt2 } from '../types';
import { Kit } from './kit';
import type { ShopData } from './shopfronts';

/**
 * Free-standing sausage stands, flower stalls and lifts to the underground. They are single storeys of a few square metres; the
 * laser model measured trees and house fronts above many of them, so neither its heights nor the fronts of houses fit.
 * Outlines, names and serving sides are from OpenStreetMap; the look follows the stand at Seilergasse (reference/streets/meta-furniture.json),
 * not a photo of each.
 */
const STANDS: Record<string, 'stand' | 'lift'> = {
  w351265513: 'stand',
  w462196757: 'stand',
  w537251665: 'stand',
  w1140381276: 'stand',
  w1140381277: 'stand',
  w1140381278: 'stand',
  w1140381279: 'stand',
  w1149171746: 'lift',
  w1149171749: 'lift',
  w1184653263: 'stand',
  w1184653264: 'stand',
  w1201803761: 'stand',
  w1201803762: 'stand',
  w1414449504: 'stand',
  w1429933399: 'stand',
};

export const isStand = (b: { id: string }): boolean => b.id in STANDS;
/** top of the roof, above the zero level of the model like all heights of buildings */
export const STAND_HEIGHT = 3.15;

/** the paving */
const G = 0.2;
const EAVE = 2.78;
const STEEL = '#b4b8b8';
const DARK = '#4a4f51';

const middle = (ring: Pt2[]): Pt2 => [ring.reduce((s, p) => s + p[0], 0) / ring.length, ring.reduce((s, p) => s + p[1], 0) / ring.length];

/** The ring drawn in by `d`, all about its middle. */
function inset(ring: Pt2[], d: number): Pt2[] {
  const [cx, cz] = middle(ring);
  const r = Math.min(...ring.map(([x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    const len = Math.hypot(u - x, v - z);
    // notches and cut corners do not count
    return len < 0.7 ? Infinity : Math.abs((u - x) * (cz - z) - (v - z) * (cx - x)) / len;
  }));
  const s = 1 - Math.min(0.5, d / r);
  return ring.map(([x, z]) => [cx + (x - cx) * s, cz + (z - cz) * s]);
}

function slab(k: Kit, ring: Pt2[], y0: number, y1: number, color: string): void {
  const shape = new THREE.Shape(ring.map(([x, z]) => new THREE.Vector2(x, -z)));
  k.add(new THREE.ExtrudeGeometry(shape, { depth: y1 - y0, bevelEnabled: false }).rotateX(-Math.PI / 2), color, 0, y0, 0);
}

interface Side {
  at: Pt2;
  /** outwards */
  n: Pt2;
  len: number;
  /** turns +z outwards */
  yaw: number;
}
function sidesOf(ring: Pt2[]): Side[] {
  const [cx, cz] = middle(ring);
  return ring.map(([ax, az], i) => {
    const [bx, bz] = ring[(i + 1) % ring.length];
    const len = Math.hypot(bx - ax, bz - az) || 1e-6;
    const at: Pt2 = [(ax + bx) / 2, (az + bz) / 2];
    const n: Pt2 = [(bz - az) / len, (ax - bx) / len];
    if (n[0] * (at[0] - cx) + n[1] * (at[1] - cz) < 0) n.forEach((v, k) => (n[k] = -v));
    return { at, n, len, yaw: Math.atan2(n[0], n[1]) };
  });
}

/** Names in red on pale boards, one under the other in a texture. */
function nameBoards(names: string[]): THREE.MeshStandardMaterial {
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = [1024, 64 * names.length];
  const c = canvas.getContext('2d')!;
  c.fillStyle = '#ece8dc';
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.fillStyle = '#b3261f';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.font = '700 50px "Arial Narrow", Arial, sans-serif';
  names.forEach((name, i) => c.fillText(name.toUpperCase(), 512, i * 64 + 35, 980));
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  return new THREE.MeshStandardMaterial({ map, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0, roughness: 0.6 });
}

/** `glowing` gets the materials that light up in the evening. */
export function buildStands(buildings: BuildingRecord[], shops: ShopData | null, glowing: THREE.MeshStandardMaterial[]): THREE.Group {
  const group = new THREE.Group();
  group.name = 'stands';
  const layers = { solid: [] as THREE.BufferGeometry[], lit: [] as THREE.BufferGeometry[], glass: [] as THREE.BufferGeometry[], names: [] as THREE.BufferGeometry[] };
  const names: string[] = [];
  const signs: Array<{ g: THREE.BufferGeometry; row: number }> = [];

  buildings.forEach((b, i) => {
    if (!isStand(b)) return;
    const tag = (g: THREE.BufferGeometry) => g.setAttribute('aBld', new THREE.BufferAttribute(new Float32Array(g.getAttribute('position').count).fill(i + 1), 1));
    const solid = new Kit(), lit = new Kit(), glass = new Kit();
    const roof = sidesOf(b.outer);

    if (STANDS[b.id] === 'lift') {
      const H = STAND_HEIGHT - 0.14;
      const walls = inset(b.outer, 0.12);
      for (const { at, n, len, yaw } of sidesOf(walls)) {
        if (len < 0.4) continue;
        glass.box(len, H - G, 0.03, '#ffffff', at[0], (G + H) / 2, at[1], yaw);
        for (const y of [G + 0.06, 2.35, H - 0.06]) solid.box(len, 0.09, 0.08, '#8f989c', at[0], y, at[1], yaw);
        for (const s of [-1, 1]) solid.box(0.08, H, 0.08, '#8f989c', at[0] + (n[1] * s * len) / 2, H / 2, at[1] - (n[0] * s * len) / 2, yaw);
      }
      slab(solid, b.outer, H, STAND_HEIGHT, '#8f989c');
    } else {
      const poi = shops?.pois.find((p) => p.b === b.id && p.name);
      const front = roof[poi?.e ?? roof.reduce((m, s, e) => (s.len > roof[m].len ? e : m), 0)];
      // the outline is that of the roof
      const walls = inset(b.outer, 0.32);
      slab(solid, walls, 0, EAVE, DARK);
      for (const { at, n, len, yaw } of sidesOf(walls)) {
        const put = (k: Kit, w: number, h: number, d: number, color: string, y: number, out: number, along = 0) =>
          k.box(w, h, d, color, at[0] + n[0] * out + n[1] * along, y, at[1] + n[1] * out - n[0] * along, yaw);
        const facing = n[0] * front.n[0] + n[1] * front.n[1];
        if (len < 0.7 || facing < -0.6) {
          // closed, with a door
          put(solid, len, EAVE - G, 0.05, STEEL, (G + EAVE) / 2, 0.02);
          if (len > 1.4) {
            put(solid, 0.86, 2.02, 0.03, '#8b9091', G + 1.03, 0.05);
            put(solid, 0.04, 0.16, 0.05, DARK, G + 1.05, 0.08, 0.34);
          }
          continue;
        }
        put(solid, len, 0.95, 0.06, '#dedfda', G + 0.6, 0.02);
        put(solid, len, 0.1, 0.07, '#a8322a', G + 0.86, 0.03);
        put(solid, len, 0.42, 0.06, STEEL, EAVE - 0.21, 0.02);
        put(lit, len - 0.08, 1.2, 0.02, '#a79f8c', G + 1.7, 0.01);
        const panes = Math.max(1, Math.round(len / 0.95));
        for (let k = 0; k <= panes; k++) put(solid, 0.05, 1.24, 0.07, STEEL, G + 1.7, 0.02, (k / panes - 0.5) * (len - 0.05));
        // shelf with bottles and tins behind the panes
        for (let x = 0.2 - len / 2, k = 0; x < len / 2 - 0.15; x += 0.14, k++) if (k % 5 !== 3) put(solid, 0.075, 0.16 + (k % 3) * 0.05, 0.02, ['#a8322a', '#3f5a34', '#d9b04a', '#e8e4d8', '#7a4a26'][(k * 7 + i) % 5], G + 1.3, 0.025, x);
        if (facing > 0.6) {
          put(solid, len + 0.1, 0.05, 0.34, '#c6cacb', G + 1.1, 0.19);
          // menu board
          put(solid, Math.min(0.6, len / 3), 0.62, 0.03, '#ece8dc', G + 1.92, 0.05, len / 2 - Math.min(0.6, len / 3) / 2 - 0.08);
        }
      }
      slab(solid, b.outer, EAVE, STAND_HEIGHT - 0.04, '#8d9293');
      slab(solid, inset(b.outer, 0.12), STAND_HEIGHT - 0.04, STAND_HEIGHT, '#5f6564');
      if (poi) {
        const { at, n, len, yaw } = front;
        const g = new THREE.PlaneGeometry(Math.min(len - 0.1, 4.2), 0.27).rotateY(yaw).translate(at[0] + n[0] * 0.012, (EAVE + STAND_HEIGHT - 0.04) / 2, at[1] + n[1] * 0.012).toNonIndexed();
        tag(g);
        signs.push({ g, row: names.push(poi.name) - 1 });
      }
    }
    for (const [name, kit] of [['solid', solid], ['lit', lit], ['glass', glass]] as const) {
      if (kit.empty) continue;
      const g = kit.shape();
      tag(g);
      layers[name].push(g);
    }
  });

  for (const { g, row } of signs) {
    const uv = g.getAttribute('uv');
    for (let k = 0; k < uv.count; k++) uv.setY(k, 1 - (row + 1 - uv.getY(k)) / names.length);
    layers.names.push(g);
  }
  const window = new THREE.MeshStandardMaterial({ vertexColors: true, emissive: '#ffdf9e', emissiveIntensity: 0, roughness: 0.25 });
  const hang = (parts: THREE.BufferGeometry[], mat: THREE.Material, casts = false) => {
    if (!parts.length) return;
    const m = new THREE.Mesh(mergeGeometries(parts)!, mat);
    m.castShadow = casts;
    m.receiveShadow = true;
    // stands level on the paving
    m.userData.buried = true;
    group.add(m);
  };
  hang(layers.solid, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.15 }), true);
  hang(layers.lit, window);
  hang(layers.glass, new THREE.MeshStandardMaterial({ color: '#b9d2d2', transparent: true, opacity: 0.38, roughness: 0.1, side: THREE.DoubleSide, depthWrite: false }));
  if (names.length) {
    const boards = nameBoards(names);
    hang(layers.names, boards);
    glowing.push(boards);
  }
  glowing.push(window);
  return group;
}
