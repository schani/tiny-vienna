import type * as THREE from 'three';

/**
 * Code patched into a material cannot travel from a worker to the page. What patched it does: its name and what it was given,
 * noted here in the order of the patches; geometry/parcel.ts applies them anew on arrival.
 */
export type RecipeName = 'passageLight' | 'teaLight' | 'enamel' | 'masonry' | 'signalLens' | 'tabletStone' | 'engraved' | 'press' | 'glazedRoof' | 'laid' | 'strewn' | 'covered' | 'facade' | 'letters' | 'rooms' | 'ownGlow' | 'flap' | 'paved' | 'dirty' | 'gravel';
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

const drawn = new Map<string, unknown>();
/** Draws a picture the first time it is asked for: a worker builds many parts of the city that share it. */
export function once<T>(name: string, draw: () => T): T {
  if (!drawn.has(name)) drawn.set(name, draw());
  return drawn.get(name) as T;
}

let blank = false;
/** Only one worker sends the pictures in stock; the others needed them for their measures, and get a hundred megabytes back. `more`: others that nobody needs again */
export function wipe(more: THREE.Texture[]): void {
  for (const { image } of [...stock.values(), ...more]) image.width = image.height = 0;
  blank = true;
}
/** to be drawn anew if they were wiped */
export function redraw(): void {
  if (!blank) return;
  drawn.clear();
  stock.clear();
  blank = false;
}
