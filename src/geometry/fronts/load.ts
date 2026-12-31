import { BROUGHT, HOUSE_STREETS, LOAD_STREET } from 'virtual:fronts-index';
import { BASE_PIECES } from './basePieces';
import type { FrontPlan, Pieces } from './plan';

/** Lazily loads only the street front modules needed by a square of houses, caching loaded streets per worker. */

export const BROUGHT_FRONTS: ReadonlySet<string> = new Set(BROUGHT);

const loaded = new Map<string, Promise<{ fronts: FrontPlan[]; pieces: Pieces }>>();

export interface LoadedFronts {
  fronts: ReadonlyMap<string, FrontPlan>;
  pieces: Pieces;
  brought: ReadonlySet<string>;
}

export async function loadFrontsFor(houseIds: Iterable<string>): Promise<LoadedFronts> {
  const needed = new Set<string>();
  for (const id of houseIds) {
    const streets = HOUSE_STREETS[id];
    if (streets) for (const s of streets) needed.add(s);
  }
  const fronts = new Map<string, FrontPlan>();
  const pieces: Pieces = { ...BASE_PIECES };
  if (needed.size) {
    const mods = await Promise.all([...needed].map((s) => {
      let p = loaded.get(s);
      if (!p) loaded.set(s, (p = LOAD_STREET[s]()));
      return p;
    }));
    for (const mod of mods) {
      for (const f of mod.fronts) fronts.set(f.house, f);
      Object.assign(pieces, mod.pieces);
    }
  }
  return { fronts, pieces, brought: BROUGHT_FRONTS };
}
