/**
 * What photographs show of the front of one house, storey by storey: the data in src/geometry/fronts/<street>.ts.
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
  | { is: 'shield' | 'rosette' | 'mask' | 'wreath'; at: number[]; y: number; w: number; h: number; z?: number }
  | { is: 'frieze'; y: Span; over?: Span; motif: 'tendril' | 'rosettes' | 'triglyphs' | 'flutes' | 'panels' | 'waves'; step?: number; z?: number }
  | { is: 'panel'; at: number[]; w: number; y: Span; d?: number }
  | { is: 'atlantes'; at: number[]; w: number; y: Span }
  | { is: 'canopy'; y: Span; d: number; /** a sloping roof with a standing seam at every so many metres */ seams?: number }
  | { is: 'crystal'; over: Span; y: number; h: number; deep: number; cage?: boolean }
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
  /** its upper end; higher walls of the roof model stay plain */
  top: number;
  /** height above which the roof model shows only a tower that this front brings itself */
  clear?: number;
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
