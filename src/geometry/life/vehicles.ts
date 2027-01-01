import type { ColorRepresentation } from 'three';
import { CITARO, RAMPINI, SIGHTSEEING } from './buses';
import { COACH_BASE, FIAKER_NOSE, FIAKER_TAIL, PAIR, POLE } from './fiaker';
import { CarMesh } from './carMesh';
import { sizeOf, type CarModel } from './carModels';
import { RideMesh, type Fleet, type Shapes } from './ride';
import { scooterShapes } from './twoWheels';

/** Everything with wheels apart from trams: size, manners, colours. */

export type VehicleKind =
  | 'golf' | 'leon' | 'small' | 'combi' | 'sedan' | 'coupe' | 'electric' | 'suv' | 'fiat' | 'taxi' | 'bussy' | 'van' | 'post' | 'bus' | 'bus12' | 'sight' | 'moto' | 'motoParked' | 'scooter' | 'scooterParked' | 'bike';

export interface Vehicle {
  /** what is built here; or the name of a model made elsewhere */
  shapes?: Shapes;
  model?: CarModel;
  /** hip of whoever drives: aside, up, ahead */
  seat?: [number, number, number];
  /** from the middle to the front axle, its distance to the rear one */
  axle: number;
  base: number;
  front: number;
  rear: number;
  half: number;
  /** m/s, m/s² */
  top: number;
  accel: number;
  /** most moving at once */
  many: number;
  colors: ColorRepresentation[][];
}

/** as they stand in the streets of Vienna: most of them white, grey or black */
const MIX: Array<[string, number]> = [['#dadbda', 9], ['#e3e2dd', 4], ['#101113', 8], ['#08090a', 4], ['#4d5156', 6], ['#6f757a', 5], ['#a3a8ac', 6], ['#2b2e32', 5], ['#15223c', 3], ['#22406e', 3], ['#2f5f93', 1], ['#7c1518', 2], ['#a3191b', 2], ['#8b8372', 1], ['#25332b', 1], ['#5b2a22', 1], ['#b9b2a2', 1]];
// spread out, so that neighbours in the list differ
const PAINT = MIX.flatMap(([c, n], k) => Array.from({ length: n }, (_, i) => [((i + 0.5) / n + k * 0.0137) % 1, c] as const)).sort((a, b) => a[0] - b[0]).map(([, c]) => [c]);
const TAXI = ['#0c0d0e', '#0c0d0e', '#dadbda', '#9da2a6', '#0c0d0e', '#2b2e32', '#4d5156'].map((c) => [c]);
const VAN = ['#dfdfdb', '#dfdfdb', '#d8d9d7', '#b4b8bb', '#dfdfdb', '#15223c', '#2b2e32'].map((c) => [c]);
// Tier and Bird, as photographed in front of the Burgtor
const HIRED = ['#1fa99a', '#1fa99a', '#c9ced1'];
const FRAMES = ['#2b2f33', '#c8c8c4', '#2f5d8a', '#9c2f2a', '#3f6b4c', '#1f1f22'];
const VESPA = ['#e9e4da', '#7fa3a8', '#9c2f2a', '#1e1f22', '#c3c7c9', '#2f4a3c'];

/** a car out of a real model */
const real = (model: CarModel, colors: string[][], many: number, seat: [number, number, number], top = 13): Vehicle => {
  const { front, rear, half, lo, hi } = sizeOf(model);
  return { model, seat, axle: front, base: front - rear, front: hi[2], rear: -lo[2], half, top, accel: 1.7, many, colors };
};
/** the same on two wheels; `half` with the rider's elbows */
const thin = (model: CarModel, colors: string[], half: number, top: number, accel: number, many: number): Vehicle => ({ ...real(model, colors.map((c) => [c]), many, [0, 0, 0], top), seat: undefined, half, accel });
const two = (shapes: Shapes, axle: number, base: number, front: number, rear: number, half: number, top: number, accel: number, many: number, colors: string[][]): Vehicle => ({ shapes, axle, base, front, rear, half, top, accel, many, colors });

export const VEHICLES: Record<VehicleKind, Vehicle> = {
  golf: real('hatch', PAINT, 36, [0.36, 0.6, 0]),
  leon: real('leon', PAINT, 20, [0.37, 0.58, -0.06]),
  small: real('c3', PAINT, 16, [0.35, 0.65, 0.02]),
  combi: real('estate', PAINT, 40, [0.37, 0.6, 0]),
  sedan: real('mkz', PAINT, 24, [0.38, 0.56, 0.14]),
  coupe: real('coupe', PAINT, 14, [0.37, 0.53, -0.06]),
  electric: real('tesla', PAINT, 16, [0.38, 0.55, 0.14]),
  suv: real('etron', PAINT, 36, [0.37, 0.69, 0]),
  fiat: real('mini', PAINT, 20, [0.35, 0.47, -0.06]),
  taxi: real('taxi', TAXI, 36, [0.38, 0.56, 0.14]),
  bussy: real('bussy', PAINT, 16, [0.47, 0.98, 0.78]),
  van: real('van', VAN, 20, [0.49, 1.06, 0.93], 12),
  post: real('van', [['#ffcc00']], 10, [0.49, 1.06, 0.93], 12),
  bus: { shapes: RAMPINI(), axle: 2.02, base: 4.37, front: 4.05, rear: 4.05, half: 1.1, top: 10, accel: 1.1, many: 14, colors: [['#ffffff']] },
  bus12: { shapes: CITARO(), axle: 3.38, base: 5.9, front: 6.04, rear: 6.05, half: 1.28, top: 11, accel: 1.1, many: 8, colors: [['#ffffff']] },
  sight: { shapes: SIGHTSEEING(), axle: 2.9, base: 5.4, front: 5.54, rear: 5.5, half: 1.25, top: 9, accel: 1, many: 4, colors: [['#ffffff']] },
  moto: thin('vespa', VESPA, 0.4, 12, 1.9, 10),
  motoParked: thin('vespa', VESPA, 0.4, 0, 0, 0),
  scooter: two(scooterShapes(true), 0.52, 0.98, 0.65, 0.62, 0.3, 5.5, 1.2, 10, HIRED.map((c) => [c])),
  scooterParked: two(scooterShapes(false), 0.52, 0.98, 0.65, 0.62, 0.3, 0, 0, 0, HIRED.map((c) => [c])),
  bike: thin('bike', FRAMES, 0.32, 5.6, 1, 22),
};
/** room for `capacity` of a kind; `drives`: with lamps on */
export const fleetOf = (k: VehicleKind, capacity: number, name: string, floor?: (x: number, z: number) => number, drives = true): Fleet => {
  const v = VEHICLES[k];
  return v.model ? new CarMesh(v.model, capacity, name, floor, drives) : new RideMesh(v.shapes!, capacity, name, floor);
};
export const lengthOf = (k: VehicleKind) => VEHICLES[k].front + VEHICLES[k].rear;

/** pair of horses and coach; the leading point is the middle of the horses */
export const FIAKER = { front: FIAKER_NOSE, tail: POLE + COACH_BASE + FIAKER_TAIL, half: PAIR + 0.32, coach: 0.86 };
export const FIAKER_LEN = FIAKER.front + FIAKER.tail;
/** coat with mane and lower legs, for one pair each; ear bonnets */
export const HORSES: string[][][] = [
  [['#6b3f24', '#1c1512'], ['#5e3620', '#1c1512']],
  [['#231b18', '#15110f'], ['#2c211c', '#15110f']],
  [['#1d1817', '#141110'], ['#211a18', '#141110']],
  [['#cfcac0', '#9a958d'], ['#dedad1', '#b5b0a7']],
  [['#e3dfd6', '#c4bfb6'], ['#b9b5ad', '#716d68']],
  [['#7a4a2a', '#2a1c15'], ['#6b3f24', '#1c1512']],
  [['#3b2a20', '#1a1412'], ['#6b3f24', '#1c1512']],
];
export const BONNETS = ['#a5262b', '#a5262b', '#e9e6df', '#2a3a5e', '#1d1d20'];
/** body, wheels, upholstery */
// Lacquer, running gear and upholstery. The pole is iron-shod ash.
export const COACHES = [
  ['#18171b', '#272427', '#70232c'], ['#171e1c', '#20312c', '#46272a'], ['#1b1c24', '#363039', '#66282d'],
  ['#202128', '#21232a', '#34343c'], ['#1b2624', '#303a35', '#543526'], ['#241a1e', '#382129', '#542129'], ['#181c29', '#262835', '#303954'],
];
