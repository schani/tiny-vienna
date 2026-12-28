import { furniture } from './furniture';
import type { InKit } from './insideKit';
import { shell } from './shell';

/** Draws the whole inside of the cathedral; scripts/bake_dom_shape.ts makes clusters of it, scripts/check_dom.ts looks for things that run into each other. */
export function layout(k: InKit): void {
  shell(k);
  furniture(k);
}
