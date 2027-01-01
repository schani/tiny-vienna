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
  k.add(new THREE.ExtrudeGeometry(shape, { depth: y1 - y0, bevelEnabled: true, bevelSegments: 2, bevelThickness: .008, bevelSize: .008 }).rotateX(-Math.PI / 2), color, 0, y0, 0);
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

/** Surveyed outlines. Install the counters separately from the two glazed lifts. */
export function buildStands(buildings: BuildingRecord[], shops: ShopData | null,
  fit: (id: string, title: string, ring: Pt2[], front: number) => THREE.Mesh[]): THREE.Group {
  const group = new THREE.Group();
  group.name = 'stands';
  const layers = { solid: [] as THREE.BufferGeometry[], glass: [] as THREE.BufferGeometry[] };
  buildings.forEach((b, i) => {
    if (!isStand(b)) return;
    const tag = (g: THREE.BufferGeometry) => g.setAttribute('aBld', new THREE.BufferAttribute(new Float32Array(g.getAttribute('position').count).fill(i + 1), 1));
    const solid = new Kit(), glass = new Kit();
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
      // The longest edge of the press booth is shared with fabrari. Serve Stallburggasse.
      const front = b.id === 'w462196757' ? 2 : poi?.e ?? roof.reduce((m, s, e) => (s.len > roof[m].len ? e : m), 0);
      const title = poi?.name || b.name || (b.id === 'w1140381279' ? 'Blumen' : 'Presse');
      for (const m of fit(b.id, title, inset(b.outer,.26), front)) {
        m.userData.buried = true;
        group.add(m);
      }
      slab(solid, b.outer, EAVE, STAND_HEIGHT - .055, '#93948e');
      slab(solid, inset(b.outer, .07), STAND_HEIGHT - .045, STAND_HEIGHT, '#5e5c54');
    }
    for (const [name, kit] of [['solid', solid], ['glass', glass]] as const) {
      if (kit.empty) continue;
      const g = kit.shape();
      tag(g);
      layers[name].push(g);
    }
  });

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
  hang(layers.glass, new THREE.MeshStandardMaterial({ color: '#b9d2d2', transparent: true, opacity: 0.38, roughness: 0.1, side: THREE.DoubleSide, depthWrite: false }));
  return group;
}
