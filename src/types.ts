import type { BuildingArchetype } from './palette';

export type Pt2 = [number, number];

export interface BuildingRecord {
  id: string;
  name: string;
  address: string;
  btype: string;
  minH: number;
  h: number;
  levels: number | null;
  roofShape: string;
  roofH: number;
  roofOrient: string;
  roofDir: number | null;
  roofColor: string;
  orthoRoofColor?: string;
  roofMat: string;
  wallColor: string;
  wallMat: string;
  isPart: boolean;
  outer: Pt2[];
  holes: Pt2[][];
}

export interface RoadRecord {
  pts: Pt2[];
  kind: string;
  width: number;
  name: string;
}

export interface AreaRecord {
  outer: Pt2[];
  kind?: string;
  name: string;
}

export interface TreeRecord {
  x: number;
  z: number;
  h: number;
  r: number;
  conifer: boolean;
  /** metres over the level of the street: on a quay or a bastion */
  off?: number;
  /** genus, where the tree cadastre or OpenStreetMap names it */
  s?: string;
  /** crown colour in the orthophoto */
  col: string;
  /** level it stands on, where that isn't the street */
  y?: number;
}

export interface LandmarkRecord {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  lon: number;
  lat: number;
  x: number;
  z: number;
  /** what its button flies to */
  view: { x: number; z: number; zoom: number; azimuth: number; tilt: number };
}

export interface CourtyardRecord {
  x: number;
  z: number;
  r: number;
}

export interface CityData {
  meta: {
    name: string;
    center: { lat: number; lon: number };
    bbox: { minLon: number; minLat: number; maxLon: number; maxLat: number };
    bounds: { halfX: number; halfZ: number };
    sources: string[];
  };
  buildings: BuildingRecord[];
  roads: RoadRecord[];
  plazas: AreaRecord[];
  parks: AreaRecord[];
  water: AreaRecord[];
  tramLines: Pt2[][];
  trees: TreeRecord[];
  landmarks: LandmarkRecord[];
  courtyards: CourtyardRecord[];
}

/** what a photo shows of an ordinary building's front (public/data/facades.json) */
/** `at` snaps to the nearest corner of the house within 2.5 m, else to the nearest edge; storeys count from the pavement as 1 */
export type FacadeFeature = { at: [number, number]; w: number } & (
  | {
      type: 'bay';
      from: number;
      /** beyond the storeys of the house it rises above the eaves */
      to: number;
      depth?: number;
      cap?: 'dome' | 'onion' | 'cone';
      /** a corner bay in line with both streets instead of eight-sided */
      square?: boolean;
      /** the house corner itself is rounded */
      round?: boolean;
      wall?: string;
      win?: FacadeRecord['win'] | BuildingArchetype;
      roof?: string;
    }
  | { type: 'gable'; h: number; shape: 'stepped' | 'curved' | 'pointed' }
  | { type: 'balcony'; from: number; to: number }
  /** wall without windows */
  | { type: 'blank'; from: number; to: number }
);

export interface FacadeRecord {
  /** wall colour in even daylight; missing where no photo shows it */
  wall?: string;
  kind: BuildingArchetype;
  /** rows of windows from the pavement to the eaves, shop zone included */
  storeys?: number;
  /** the shop zone takes in a low mezzanine */
  mezz?: boolean;
  /** distance between window axes in metres */
  bay?: number;
  /** windows that differ from the usual ones of the kind */
  win?: 'shutters' | 'ribbon' | 'french';
  /** colour of the ground floor where it differs */
  base?: string;
  /** rows of windows from the pavement that `base` covers; the shop zone where missing */
  baseRows?: number;
  /** colour of window surrounds, sills and string courses where it differs from the wall */
  trim?: string;
  /** round-arched ground floor */
  arch?: boolean;
  features?: FacadeFeature[];
  /** OSM has the house twice; only the building named here is drawn */
  copyOf?: string;
  /** pmx:<Panoramax id>, kartaview:<photo id>, commons:<file> or a path under reference/streets; facts:<source> where only records give kind and storeys */
  photo: string;
}

export type Mood = 'afternoon' | 'golden' | 'evening';
