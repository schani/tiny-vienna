import type { Awning, Banner, Flag } from './cloth';
import type { Sign } from './signs';
import type { Mat, Part } from '../heroes/iconicKit';
import type { DisplayTile } from '../shopRooms';

/**
 * What photographs show of the front of one house, storey by storey: the data in src/geometry/fronts/streets/<street>.ts; how to write them: README.md.
 * Heights are metres above the pavement, fitted to the eaves of the city's roof model. Along a front things stand by window axis:
 * 0 is the first one from the left, 0.5 the pier between it and the next, -1 the left end of the front and n its right end.
 */
export type Head = 'none' | 'slab' | 'gable' | 'segment' | 'crest' | 'broken' | 'key' | 'swung';

export interface FrontWindow {
  w?: number;
  lo?: number;
  hi?: number;
  arch?: boolean;
  /** lights side by side, with posts `post` wide between them; arched ones have an arch each */
  parts?: number;
  post?: number;
  head?: Head;
  /** height of the frieze under the hood, rise of its gable, how far it stands out */
  frieze?: number;
  rise?: number;
  out?: number;
  /** ornament in the frieze */
  carved?: boolean;
  /** width of the moulded frame; 0: none */
  frame?: number;
  /** small columns or pilasters beside the window instead of a frame */
  posts?: 'columns' | 'pilasters';
  sill?: boolean;
  apron?: 'panel' | 'balusters' | 'carved';
  /** casements across and panes up each */
  sash?: [number, number];
  /** low iron rail before a tall window */
  rail?: boolean;
}

export interface FrontRow extends FrontWindow {
  y: [number, number];
  /** `stripes`: every other course stands out in the colour `rough` */
  face?: 'plain' | 'joints' | 'bands' | 'rough' | 'stripes';
  /** only on these lines */
  lines?: number[];
  /** its own axes, 0 to 1 along the line, where they are not those of the house */
  at?: number[];
  /** height of a course, length of a block, how far blocks stand out */
  course?: number;
  len?: number;
  deep?: number;
  wall?: string;
  rough?: string;
  trim?: string;
  sashes?: string;
  /** by axis; null: no window there */
  bays?: Record<string, FrontWindow | null>;
}

type Span = [number, number];
/** `line`: which of the lines, all of them where missing for bands, the first for the rest */
export type FrontMember = { line?: number | number[]; m?: string } & (
  | { is: 'belt'; y: Span; d: number; teeth?: boolean }
  | { is: 'cornice'; y: Span; d: number; under?: 'corbels' | 'teeth' | 'blocks' | 'none'; step?: number; roof?: string; /** height of a rounded roof of sheet metal on it */ hood?: number }
  | { is: 'balustrade'; y: number; h: number; over?: Span; z?: number; posts?: number[] }
  | { is: 'pilaster'; at: number[]; w: number; y: Span; d: number; order?: 'plain' | 'ionic' | 'corinthian' | 'fluted' | 'panel' | 'gilt' | 'banded' }
  | { is: 'column'; at: number[]; r: number; y: Span; order?: 'plain' | 'corinthian'; out?: number }
  | { is: 'quoins'; at: number[]; y: Span; w: number; d?: number; h?: number }
  | { is: 'balcony'; at?: number[]; w?: number; over?: Span; y: number; d: number; rail?: 'scroll' | 'bars' | 'stone'; drop?: number; step?: number }
  | { is: 'pediment'; over: Span; y: number; h: number; d: number; teeth?: boolean }
  | { is: 'wall'; over: Span; y: Span; d: number; back?: number }
  | { is: 'statue' | 'urn' | 'winged' | 'seated'; at: number[]; y: number; h: number; z?: number }
  | { is: 'text'; s: string; at: number; y: number; h: number; plate?: string; z?: number }
  /** a board that stands out over the street, its middle at y; see signs.ts */
  | { is: 'sign'; at: number; y: number; z?: number; sign: Sign }
  /** cloth over the street, see cloth.ts: `y` is the upper edge of an awning or a banner and the foot of a flag's pole */
  | { is: 'awning'; at?: number[]; w?: number; over?: Span; y: number; z?: number; awning: Awning }
  | { is: 'flag'; at: number[]; y: number; z?: number; flag: Flag }
  | { is: 'banner'; at: number[]; y: number; z?: number; banner: Banner }
  | { is: 'shield' | 'rosette' | 'mask' | 'wreath'; at: number[]; y: number; w: number; h: number; z?: number }
  | { is: 'frieze'; y: Span; over?: Span; motif: 'tendril' | 'rosettes' | 'triglyphs' | 'flutes' | 'panels' | 'waves'; step?: number; z?: number }
  | { is: 'panel'; at: number[]; w: number; y: Span; d?: number }
  | { is: 'atlantes'; at: number[]; w: number; y: Span }
  | { is: 'canopy'; y: Span; d: number; /** a sloping roof with a standing seam at every so many metres */ seams?: number }
  | { is: 'crystal'; over: Span; y: number; h: number; deep: number; cage?: boolean }
  /** a shop window or glazed door (from axis to axis) with a room of shopRooms.ts behind it; `unit`: from and to of the whole shop, whose panes look into one room */
  | { is: 'shop'; kind: Exclude<DisplayTile, 'vacant'>; over: Span; y: Span; z?: number; frame?: string; unit?: Span; seed?: number; door?: boolean; arch?: number }
  | { is: 'piece'; name: string; at: number; y: number }
);

export interface FrontLine {
  /** edges of the record's outline that make this line; several lie more or less in one straight line */
  edges: number[];
  /** number of axes, evenly spaced between the margins `pad` in metres */
  n?: number;
  pad?: Span;
  /** or their places, 0 to 1 */
  at?: number[];
  /** stretches that stand out from the wall: from, to (by axis), metres */
  out?: Array<[number, number, number]>;
  /** differences from the storeys of the house, by number of the storey; null: no windows */
  rows?: Record<string, Partial<FrontRow> | null>;
}

export interface FrontPlan {
  house: string;
  photos: string[];
  /** top of the shop zone, where this front begins */
  shop: number;
  /** the ground floor is drawn by pieces of this front, `shop` is -1: `check` does not ask for storeys there */
  open?: boolean;
  /** where pieces of this front draw the ground floor, so that shopfronts.ts puts nothing there: whole edges, or stretches [edge, from, to] in metres from the edge's left end as seen from the street; with `open` the city leaves out its wall under `shop` on whole edges too */
  bare?: Array<number | [number, number, number]>;
  /** where columns or figures of this front stand before the shops: the stretches [edge, from, to] between them that take the names over the shops, in metres as in `bare` */
  names?: Array<[number, number, number]>;
  /** its upper end; higher walls of the roof model stay plain */
  top: number;
  /** A surveyed roof whose street faces the front rebuilds, leaving the courtyard and deck in place. */
  roof?: (model: import('../roofModel').RoofModel) => import('../roofModel').RoofModel;
  /** Setback of the survey wall behind custom attic glazing, by line in metres. */
  atticDepth?: Record<number, number>;
  /** Lines with their own mansard drip, parapet or glazed roof frame in place of another survey cornice. */
  atticTrim?: number[];
  /** Details shared by several planes, e.g. a single folded cap around a corner. */
  finish?: (part: Part, lines: import('./build').Line[]) => void;
  /** on a slope: metres that the pavement lies below the foot of the house, and the height up to which the front is drawn out for it; heights in the plan count from the pavement */
  drop?: Span;
  /** height above which the roof model shows only a tower that this front brings itself */
  clear?: number;
  /** the roof model's faces that reach above this height anywhere are left out, for a wrongly tilted face whose place this front covers */
  tilted?: number;
  /** a place [x, z]: the roof model's face over it is left out, for one that hangs in the air */
  stray?: [number, number];
  /** parts of buildings with a record of their own (a dome) that this front brings itself: the city leaves them out */
  parts?: string[];
  /**
   * how far the panes lie behind the wall, in metres; the frame stands 9 cm before them. Missing: 0.1 in houses that facades.json calls `palais` or
   * `biedermeier`, whose outer windows are flush with the wall, 0.2 in all others. Give 0.2 where such a house was built after about 1840.
   */
  reveal?: number;
  /** where the attic stands free above the roof behind: its lines, and how many metres of wall its back needs */
  back?: { line: number | number[]; down: number };
  /** colour of the shop zone where it is another */
  base?: string;
  wall: string;
  trim: string;
  rough?: string;
  sashes?: string;
  lines: FrontLine[];
  rows: FrontRow[];
  members: FrontMember[];
}

/** where a thing of its own stands on the plane z = 0 of its front */
export interface Place { length?: number; x0: number; x1: number; y: number; h: number; deep: number; m: Mat }
/** things drawn by hand, for members `piece`; names are shared by all streets */
export type Pieces = Record<string, (p: Part, at: Place) => void>;

export const GOLD = 'metal#d8ab3c';

/** place of a point, 0 to 1 along a front, counted in window axes that lie at `at` */
export const spot = (at: number[], t: number): number => {
  const n = at.length;
  if (t <= at[0]) return t / at[0] - 1;
  if (t >= at[n - 1]) return n - 1 + (t - at[n - 1]) / (1 - at[n - 1]);
  const i = at.findIndex((v) => v > t) - 1;
  return i + (t - at[i]) / (at[i + 1] - at[i]);
};
