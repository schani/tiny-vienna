import type { Pt2 } from '../../types';

/** public/data/traffic.json, written by scripts/build_traffic.py */
export interface TrafficData {
  bounds: { halfX: number; halfZ: number; ex: number; ez: number };
  kinds: string[];
  names: string[];
  nodes: Pt2[];
  /** [from, to, flags(1 car, 2 bus, 4 carriage, 8 oneway way), lanes, width, kindIdx, nameIdx, pts] */
  edges: Array<[number, number, number, number, number, number, number, Pt2[]]>;
  /** left / through / right bit masks by edge, leftmost lane first */
  laneTurns?: Record<number, number[]>;
  noTurns?: Record<number, number[]>;
  driveways?: Pt2[][];
  signals: number[];
  signalPts: Pt2[];
  crossings: Pt2[];
  parking: Array<{ pts: Pt2[]; side: number; type: string; orient: string; w: number; name: string }>;
  busRoutes: Array<{ ref: string; name: string; edges: number[]; stops: number[] }>;
  tramRoutes: Array<{ ref: string; name: string; pts: Pt2[]; stops: number[] }>;
  stops: Array<{ x: number; z: number; name: string; lines: string[] }>;
  /** x, z, yaw, height in dm, paint where the photo shows it */
  parkedCars?: Array<[number, number, number, number?, string?]>;
  fiakerStands: Array<{ x: number; z: number; angle: number; address: string; hours: string; node: number }>;
  taxiRanks: Array<{ pts: Pt2[]; n: number; hours: string; address: string }>;
  loadingZones: Array<{ x: number; z: number; angle: number; len: number; from_: string | null; to: string | null; address: string }>;
  zones: Array<{ kind: string; name: string; ring: Pt2[] }>;
  walkNodes: Pt2[];
  /** [a, b, kind(0 corridor, 1 road with sidewalks), roadWidth, density, pts, 1 where it is off the level of the streets] */
  walkEdges: Array<[number, number, number, number, number, Pt2[], number?]>;
}

/** Something on the move, for the camera and those on foot; fx, fz is its heading. */
export interface Mover {
  kind: 'tram' | 'fiaker' | 'car' | 'bus';
  x: number;
  z: number;
  fx: number;
  fz: number;
  speed: number;
  id: number;
}
