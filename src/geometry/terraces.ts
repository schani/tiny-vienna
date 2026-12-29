import * as THREE from 'three';
import type { Pt2 } from '../types';
import { coverKind, Ground } from './cover';
import type { DeckItem } from './roofDeck';
import { getStreetscapeData } from './streetscape';
import { PieceKind, type RoofFace, type RoofModel } from './roofModel';

/**
 * Terraces and roof gardens. Where they lie, and where something green grows on them, was found on the orthophoto (cover.ts);
 * which table or deck chair stands where is made up.
 */

const STEP = 0.6;
const inside = (x: number, z: number, ring: Pt2[]) => {
  let odd = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [[xi, zi], [xj, zj]] = [ring[i], ring[j]];
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) odd = !odd;
  }
  return odd;
};
const own = (x: number, z: number, k: number) => {
  const s = Math.sin(x * 12.9898 + z * 78.233 + k * 37.719) * 43758.5453;
  return s - Math.floor(s);
};

/** no two shrubs of the same green */
const leaf = (x: number, z: number) => new THREE.Color().setHSL(0.21 + 0.08 * own(x, z, 11), 0.3 + 0.18 * own(x, z, 12), 0.36 + 0.16 * own(x, z, 13));

export function furnishTerraces(out: DeckItem[], model: RoofModel, building: number, key: string, angleOf: (ring: Pt2[]) => number): void {
  for (const u of getStreetscapeData()?.umbrellas ?? []) {
    if (u.on !== key) continue;
    const f = model.faces.find((f) => inside(u.x, u.z, f.rings[0]));
    if (!f) continue;
    out.push({ kind: u.k === 'round' ? 'dome' : 'canopy', x: u.x, y: f.y(u.x, u.z), z: u.z, angle: u.r, scale: [u.w, 1, u.d], color: new THREE.Color(u.col), building });
    out.push({ kind: 'table', x: u.x, y: f.y(u.x, u.z), z: u.z, angle: u.r + 0.2, scale: 0.9, building });
  }
  for (const f of model.faces) if (f.pitch < 0.06) furnish(out, model, f, building, angleOf(f.rings[0]));
}

function furnish(out: DeckItem[], model: RoofModel, f: RoofFace, building: number, angle: number): void {
  const [ring, ...holes] = f.rings;
  const [c, s] = [Math.cos(angle), Math.sin(angle)];
  const along = ring.map(([x, z]) => x * c + z * s), across = ring.map(([x, z]) => z * c - x * s);
  const [u0, u1, v0, v1] = [Math.min(...along), Math.max(...along), Math.min(...across), Math.max(...across)];
  const [nu, nv] = [Math.ceil((u1 - u0) / STEP), Math.ceil((v1 - v0) / STEP)];
  const at = (i: number, j: number): Pt2 => {
    const [u, v] = [u0 + (i + 0.5) * STEP, v0 + (j + 0.5) * STEP];
    return [u * c - v * s, u * s + v * c];
  };
  const kinds = new Uint8Array(nu * nv);
  const plain: number[] = [];
  let any = 0, leaves = 0;
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const [x, z] = at(i, j);
      const kind = coverKind(x, z);
      if (!inside(x, z, ring) || holes.some((h) => inside(x, z, h))) continue;
      if (kind === Ground.Plain) {
        plain.push(j * nu + i);
        continue;
      }
      kinds[j * nu + i] = kind;
      if (kind === Ground.Leaves) leaves++;
      any++;
    }
  // where things grow in several places somebody sits as well, whatever the floor is made of
  for (const p of model.pieces) if (p.kind === PieceKind.Green && inside(p.x, p.z, ring)) leaves += 6;
  if (leaves > 14 && leaves > plain.length * 0.02) for (const k of plain) kinds[k] = Ground.Paving;
  if (any < 6 && leaves <= 14) return;
  const taken = model.pieces.map((p) => ({ x: p.x, z: p.z, r: Math.hypot(p.l, p.w) / 2, green: p.kind === PieceKind.Green }));
  const kindAt = (i: number, j: number) => (i < 0 || j < 0 || i >= nu || j >= nv ? 0 : kinds[j * nu + i]);
  const put = (kind: DeckItem['kind'], x: number, z: number, r: number, turn: number, scale: DeckItem['scale'], color?: DeckItem['color']) => {
    if (taken.some((t) => Math.hypot(t.x - x, t.z - z) < t.r + r)) return false;
    taken.push({ x, z, r, green: false });
    out.push({ kind, x, y: f.y(x, z), z, angle: -angle + turn, scale, building, color });
    return true;
  };
  // people first take the places where a whole group fits
  for (let j = 2; j < nv - 2; j += 2)
    for (let i = 2; i < nu - 2; i += 2) {
      const [x, z] = at(i, j), dice = own(x, z, 1);
      if (dice > 0.42) continue;
      let open = true;
      for (let a = -2; a <= 2 && open; a++) for (let b = -2; b <= 2 && open; b++) open = kindAt(i + a, j + b) === Ground.Paving;
      if (!open) continue;
      const turn = (own(x, z, 2) > 0.5 ? Math.PI / 2 : 0) + (own(x, z, 3) - 0.5) * 0.3;
      put(dice < 0.13 ? 'parasol' : dice < 0.27 ? 'lounger' : 'table', x, z, dice < 0.13 ? 1.35 : 1.15, turn, 1);
    }
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const kind = kindAt(i, j);
      if (!kind) continue;
      const [x, z] = at(i, j), dice = own(x, z, 4);
      if (kind === Ground.Leaves) {
        // shrubs of all sizes, close together
        if (dice > 0.5) continue;
        const size = 0.55 + 0.85 * own(x, z, 5) ** 2;
        put('shrub', x + (own(x, z, 6) - 0.5) * 0.4, z + (own(x, z, 7) - 0.5) * 0.4, size * 0.3, own(x, z, 8) * 6, [size, size * (0.7 + 0.5 * own(x, z, 9)), size], leaf(x, z));
        continue;
      }
      // troughs stand along the edges
      const [left, right, up, down] = [kindAt(i - 1, j), kindAt(i + 1, j), kindAt(i, j - 1), kindAt(i, j + 1)];
      if (dice > 0.3 || (left && right && up && down)) continue;
      const long = !up || !down;
      const [l, w] = [0.9 + 0.7 * own(x, z, 5), 0.42 + 0.12 * own(x, z, 6)];
      put(own(x, z, 7) > 0.45 ? 'bush' : 'hedge', x, z, l * 0.5, long ? 0 : Math.PI / 2, [l, 0.7 + 0.6 * own(x, z, 8), w], leaf(x, z));
    }
}
