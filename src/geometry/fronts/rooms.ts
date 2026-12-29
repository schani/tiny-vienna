import * as THREE from 'three';
import type { Mat, Part } from '../heroes/iconicKit';
import { roomMaterial, roomOf, type DisplayTile } from '../shopRooms';

/**
 * Shop windows for ground floors that a front draws itself: the same glass, rooms and goods as in shopfronts.ts.
 * The pane travels through the kit as a colour whose kind holds what the shader has to know, so it can be moved and copied like anything else, but not mirrored.
 */
export interface Shop {
  kind: Exclude<DisplayTile, 'vacant'>;
  /** left end and width along the front: all panes of a shop look into this one room */
  from: number;
  width: number;
  /** 0 to 1: another number, another room */
  seed: number;
  /** how high its floor lies above the pavement */
  floor?: number;
}

const KIND = 'room:';

/** a pane at depth z; `frame`: colour of the thin frame along its edges; `run`: the stretch of glass it is part of; `door`: a door leaf with its handle at the right */
export function shopPane(p: Part, shop: Shop, x0: number, x1: number, y0: number, y1: number, z: number, frame: string, run: [number, number] = [x0, x1], door = false, empty = door): void {
  const { room, shop: own } = roomOf(shop.kind, x1 - x0, y1 - y0, x0 - shop.from, y0 - (shop.floor ?? 0), shop, [run[0] - shop.from, run[1] - shop.from], door, empty);
  const m: Mat = `${KIND}${[...room, ...own].map((v) => +v.toFixed(4)).join(',')}#${frame.slice(frame.indexOf('#') + 1)}`;
  p.quad(m, [x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]);
}

let glass: THREE.MeshStandardMaterial | undefined;
/** the one material of all these panes */
export const shopGlass = (): THREE.MeshStandardMaterial => (glass ??= roomMaterial());

/** stands for a pane until `furnish` has seen it */
export function paneSkin(kind: string): THREE.MeshStandardMaterial | null {
  if (!kind.startsWith(KIND)) return null;
  const m = new THREE.MeshStandardMaterial();
  m.userData.room = kind.slice(KIND.length).split(',').map(Number);
  return m;
}

const CORNERS = [0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1];
/** gives the mesh of a pane its room; false where it is none */
export function furnish(mesh: THREE.Mesh): boolean {
  const room = (mesh.material as THREE.Material).userData.room as number[] | undefined;
  if (!room) return false;
  const g = mesh.geometry, n = g.getAttribute('position').count;
  const fill = (size: number, at: (i: number, k: number) => number) => new THREE.BufferAttribute(Float32Array.from({ length: n * size }, (_, j) => at(Math.floor(j / size), j % size)), size);
  g.setAttribute('uv', fill(2, (i, k) => CORNERS[(i % 6) * 2 + k]));
  g.setAttribute('aRoom', fill(4, (_, k) => room[k]));
  g.setAttribute('aShop', fill(4, (_, k) => room[4 + k]));
  mesh.material = shopGlass();
  mesh.castShadow = false;
  return true;
}
