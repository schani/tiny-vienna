import type * as THREE from 'three';

/**
 * Code patched into a material cannot travel from a worker to the page. What patched it does: its name and what it was given,
 * noted here in the order of the patches; geometry/parcel.ts applies them anew on arrival.
 */
export type RecipeName = 'laid' | 'strewn' | 'covered' | 'facade' | 'letters' | 'rooms' | 'ownGlow' | 'flap';
export type Recipe = [name: RecipeName, ...args: unknown[]];

const notes = new WeakMap<THREE.Material, Recipe[]>();
export const recipesOf = (mat: THREE.Material): Recipe[] => notes.get(mat) ?? [];
export const note = (mat: THREE.Material, ...recipe: Recipe): void => void notes.set(mat, [...recipesOf(mat), recipe]);

/** Pictures that all parts of the houses use. Each worker draws them, one sends them. */
export const stock = new Map<string, THREE.Texture>();
export function stocked<T extends THREE.Texture>(name: string, t: T): T {
  t.name = `stock-${name}`;
  stock.set(t.name, t);
  return t;
}
