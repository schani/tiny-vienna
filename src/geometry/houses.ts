import * as THREE from 'three';
import type { BuiltHouses } from './houseWorks';
import { unpack } from './parcel';

export interface City {
  houses: THREE.Group;
  /** the shops in the ground floors of landmarks */
  shops: THREE.Group;
  /** windows that light up at night */
  glowing: THREE.MeshStandardMaterial[];
  shopsGlowing: THREE.MeshStandardMaterial[];
  chimneyTops: BuiltHouses['chimneyTops'];
}

/** stacks that smoke */
const SMOKING = 140;

/** Puts together the shares that the workers have built, in their order. */
export function receiveHouses(built: BuiltHouses[]): City {
  const city: City = { houses: new THREE.Group(), shops: new THREE.Group(), glowing: [], shopsGlowing: [], chimneyTops: [] };
  city.houses.name = 'buildings';
  for (const b of built) {
    const { group, materials } = unpack(b.houses);
    city.houses.add(...group.children);
    city.glowing.push(...b.glowing.map((i) => materials[i] as THREE.MeshStandardMaterial));
    city.chimneyTops.push(...b.chimneyTops);
    if (!b.shops) continue;
    const front = unpack(b.shops);
    city.shops = front.group;
    city.shopsGlowing = b.shopsGlowing.map((i) => front.materials[i] as THREE.MeshStandardMaterial);
  }
  const { chimneyTops: all } = city, n = Math.min(SMOKING, all.length);
  city.chimneyTops = Array.from({ length: n }, (_, i) => all[Math.floor(((i + 0.5) * all.length) / n)]);
  return city;
}
