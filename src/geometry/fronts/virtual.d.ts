declare module 'virtual:fronts-index' {
  import type { FrontPlan, Pieces } from './plan';
  /** Building id -> list of street keys needed for its front plan and any referenced pieces. */
  export const HOUSE_STREETS: Record<string, string[]>;
  /** Building ids absorbed into another house's front plan (`parts`). */
  export const BROUGHT: string[];
  /** Lazy dynamic importers for each street module. */
  export const LOAD_STREET: Record<string, () => Promise<{ fronts: FrontPlan[]; pieces: Pieces }>>;
}
