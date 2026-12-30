import type { V2 } from '../heroes/churchKit';
import type { HallKit } from './kit';
import { END, OUTER } from './plan';

/** The paving is one plain; its pattern, measured in "Innere Stadt, 1010 Vienna (66)" (Panoramio, Commons), is drawn by `SLAB_` in slabs.ts. The round step and the pedestal of the emperor stand on it. */
export function floor(k: HallKit) {
  const X = 12.6, Z = 17.6, W = OUTER + 0.1, E = END + 1.2;
  k.deck('slab:#ffffff', ([[-E, -W], [-X, -W], [-X, -Z], [X, -Z], [X, -W], [E, -W], [E, W], [X, W], [X, Z], [-X, Z], [-X, W], [-E, W]] as V2[]), 0);
  k.lathe('red:#6d3a2c', [[1.24, -0.02], [1.24, 0.1], [1.235, 0.13], [1.215, 0.155], [1.19, 0.165], [0, 0.166]], 0, 0, 96);
}
