import type { ColorRepresentation } from 'three';
import { CITARO, RAMPINI, SIGHTSEEING } from './buses';
import { BUSSY, COMBI, FIAT, GOLF, postHorn, SEDAN, shapesOf, SPRINTER, SUV, taxiSign, type CarSpec } from './cars';
import { COACH_BASE, FIAKER_NOSE, FIAKER_TAIL, PAIR, POLE } from './fiaker';
import type { Shapes } from './ride';
import { bicycleShapes, motoShapes, scooterShapes } from './twoWheels';

/** Everything with wheels apart from trams: size, manners, colours. */

export type VehicleKind =
  | 'golf' | 'combi' | 'sedan' | 'suv' | 'fiat' | 'taxi' | 'bussy' | 'van' | 'post' | 'bus' | 'bus12' | 'sight' | 'moto' | 'motoParked' | 'scooter' | 'scooterParked' | 'bike';

export interface Vehicle {
  shapes: Shapes;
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

const PAINT = ['#d9dbdc', '#1e1f22', '#f4f4f2', '#8d9296', '#5c6166', '#2b3e5c', '#7a1f22', '#b7bcc0', '#3e4a3d', '#c3b8a5', '#1d2c48', '#a7a9ac', '#ffffff', '#3a3b3f', '#b5432f'].map((c) => [c]);
const TAXI = ['#1b1b1d', '#1b1b1d', '#e9eaec', '#b9bdc1', '#1b1b1d', '#2b2c30', '#d4d6d8'].map((c) => [c]);
const VAN = ['#f4f4f2', '#f4f4f2', '#e9eaec', '#c7cbcf', '#f4f4f2', '#1d2c48'].map((c) => [c]);
// Tier and Bird, as photographed in front of the Burgtor
const HIRED = ['#1fa99a', '#1fa99a', '#c9ced1'];
const FRAMES = ['#2b2f33', '#c8c8c4', '#2f5d8a', '#9c2f2a', '#3f6b4c', '#1f1f22'];
const VESPA = ['#e9e4da', '#7fa3a8', '#9c2f2a', '#1e1f22', '#c3c7c9', '#2f4a3c'];

const car = (s: CarSpec, colors: string[][], many: number, shapes = shapesOf(s), top = 13): Vehicle => ({
  shapes, axle: s.axles[0], base: s.axles[0] - s.axles[1], front: Math.max(...s.line.map((p) => p[0])), rear: -Math.min(...s.line.map((p) => p[0])), half: s.half, top, accel: 1.7, many, colors,
});
const two = (shapes: Shapes, axle: number, base: number, front: number, rear: number, half: number, top: number, accel: number, many: number, colors: string[][]): Vehicle => ({ shapes, axle, base, front, rear, half, top, accel, many, colors });

export const VEHICLES: Record<VehicleKind, Vehicle> = {
  golf: car(GOLF, PAINT, 44),
  combi: car(COMBI, PAINT, 40),
  sedan: car(SEDAN, PAINT, 36),
  suv: car(SUV, PAINT, 36),
  fiat: car(FIAT, PAINT, 20),
  taxi: car(SEDAN, TAXI, 36, shapesOf(SEDAN, taxiSign(SEDAN))),
  bussy: car(BUSSY, PAINT, 16),
  van: car(SPRINTER, VAN, 20, undefined, 12),
  post: car(SPRINTER, [['#ffcc00']], 10, shapesOf(SPRINTER, postHorn), 12),
  bus: { shapes: RAMPINI(), axle: 2.02, base: 4.37, front: 4.05, rear: 4.05, half: 1.1, top: 10, accel: 1.1, many: 14, colors: [['#ffffff']] },
  bus12: { shapes: CITARO(), axle: 3.38, base: 5.9, front: 6.04, rear: 6.05, half: 1.28, top: 11, accel: 1.1, many: 8, colors: [['#ffffff']] },
  sight: { shapes: SIGHTSEEING(), axle: 2.9, base: 5.4, front: 5.54, rear: 5.5, half: 1.25, top: 9, accel: 1, many: 4, colors: [['#ffffff']] },
  moto: two(motoShapes(true), 0.68, 1.28, 0.95, 0.9, 0.36, 12, 1.9, 10, VESPA.map((c) => [c])),
  motoParked: two(motoShapes(false), 0.68, 1.28, 0.95, 0.9, 0.36, 0, 0, 0, VESPA.map((c) => [c])),
  scooter: two(scooterShapes(true), 0.52, 0.98, 0.65, 0.62, 0.3, 5.5, 1.2, 10, HIRED.map((c) => [c])),
  scooterParked: two(scooterShapes(false), 0.52, 0.98, 0.65, 0.62, 0.3, 0, 0, 0, HIRED.map((c) => [c])),
  bike: two(bicycleShapes(), 0.57, 1.07, 0.92, 0.86, 0.32, 5.6, 1, 22, FRAMES.map((c) => [c])),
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
export const COACHES = [
  ['#e9e6df', '#eceae4', '#6b1d2a'], ['#e9e6df', '#eceae4', '#33343a'], ['#17161a', '#ece8df', '#7a1f22'], ['#17161a', '#17161a', '#7a1f22'], ['#1e3328', '#ece8df', '#3c2a24'], ['#8e2226', '#8e2226', '#2a2320'], ['#1c2440', '#cfd3d8', '#2a3e5e'],
];
