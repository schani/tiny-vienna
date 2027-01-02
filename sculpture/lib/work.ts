import type { Sculpt } from './sculpt.ts';
import type { V3 } from './math.ts';

/** One monument in the city. */
export interface Work {
  id: string;
  name: string;
  /** location line, e.g. "Burggarten" */
  place: string;
  artist: string;
  year: string;
  /** one or two plain sentences */
  about: string;
  /** world metres (x = east, z = south) */
  x: number;
  z: number;
  /** base elevation above street (default 0.2); niches and roofs set this */
  y?: number;
  /** compass bearing the front looks at: 0 N, 90 E, 180 S, 270 W */
  facing: number;
  scale?: number;
  /** folder key(s) in reference/photos whose first image is shown on the info card */
  photo: string;
  /** groups repeated small works in the tour (e.g. the 20 Neue Burg figures) */
  series?: string;
  /** radius kept free of trees and street furniture */
  clear?: number;
  /** belongs to a building: no stop of the tour, and a click on it goes to the building */
  fixed?: boolean;
  /** the same sculpture at more places, for repeated ornament */
  also?: Array<{ x: number; z: number; y?: number; facing: number; scale?: number }>;
  /** building it is fixed to, when that is not the nearest one */
  wall?: string;
  /** what the tour shows of a work too small to see beside its base: height above the base, height of the view, both in metres */
  close?: [number, number];
  /** animated water: ballistic jets in local metres; v = launch velocity m/s */
  jets?: Array<{ from: V3; v: V3; n?: number }>;
  /** baked but left out of the city, e.g. while its site is missing from the map */
  hidden?: boolean;
  /** Pack the coarse mesh directly when merging nearby vertices would tear a thin relief. */
  preserveFar?: boolean;
  /** A separate scan in the coordinate system of another tour entry. */
  partOf?: string;
  build: (s: Sculpt) => void;
}
export const works = (...w: Work[]) => w;
