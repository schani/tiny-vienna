import type { Pt2 } from '../../../types';

/** Outer wall in stretches, left to right seen from the street, from the city's survey. */
export type Kind = 'wing' | 'corner' | 'round' | 'paired' | 'gabled' | 'colonnade' | 'rear' | 'river' | 'back' | 'short';
export interface Leg { a: Pt2; b: Pt2; kind: Kind }
const list: [number, number, number, number, Kind][] = [
  // Stubenring, from north to south
  [970.95, -513.03, 969.47, -504.92, 'corner'], [970.07, -504.81, 963.59, -467.35, 'wing'], [962.05, -467.62, 960.78, -460.08, 'paired'],
  [960.34, -460.16, 957.48, -444.23, 'gabled'], [957.92, -444.18, 951.29, -406.34, 'colonnade'], [950.78, -406.47, 948.03, -390.57, 'gabled'],
  [948.46, -390.49, 947.15, -382.97, 'paired'], [948.69, -382.7, 941.99, -344.84, 'wing'], [941.32, -344.93, 940.07, -337.68, 'corner'],
  [939.35, -337.77, 935.72, -318.08, 'wing'],
  // round corner and Vordere Zollamtsstraße
  [936.93, -317.82, 937.16, -315.28, 'round'], [937.16, -315.28, 938.36, -312.81, 'round'], [938.36, -312.81, 940.24, -311.06, 'round'], [940.24, -311.06, 942.59, -310.08, 'round'],
  [942.39, -309.28, 951.25, -307.22, 'corner'], [951.43, -308.01, 991.44, -298.46, 'wing'], [991.28, -297.65, 1000.08, -295.68, 'corner'], [1000.28, -296.47, 1005.49, -295.27, 'short'],
  [1005.49, -295.27, 1007.8, -300.21, 'short'], [1008.55, -299.86, 1019.19, -322.97, 'wing'], [1018.46, -323.3, 1020.77, -328.27, 'short'], [1020.77, -328.27, 1003.92, -340.71, 'wing'],
  // towards the river
  [1003.92, -340.71, 1009.63, -372.88, 'wing'], [1009.63, -372.88, 1015.06, -372.01, 'back'], [1015.06, -372.01, 1016.23, -378.58, 'corner'], [1017.31, -378.31, 1020.07, -394.19, 'rear'],
  [1019.33, -394.33, 1026.04, -432.18, 'river'], [1026.7, -432.02, 1029.5, -447.9, 'rear'], [1028.42, -448.09, 1029.59, -454.57, 'corner'], [1029.59, -454.57, 1018.8, -456.46, 'back'],
  [1018.8, -456.46, 1024.69, -489.91, 'wing'],
  // north side
  [1024.77, -490.81, 1018.81, -496.55, 'corner'], [1018.34, -496.07, 995.52, -518.08, 'wing'], [996.01, -518.56, 990.04, -524.35, 'corner'],
  [988.95, -524.47, 971.75, -513.79, 'wing'],
];
export const LEGS: Leg[] = list.map(([ax, az, bx, bz, kind]) => ({ a: [ax, az], b: [bx, bz], kind }));
export const long = ({ a, b }: { a: Pt2; b: Pt2 }) => Math.hypot(b[0] - a[0], b[1] - a[1]);
/** outer wall as a closed line */
export const RING: Pt2[] = LEGS.flatMap((l, i): Pt2[] => {
  const n = LEGS[(i + 1) % LEGS.length];
  return Math.hypot(l.b[0] - n.a[0], l.b[1] - n.a[1]) > 0.05 ? [l.a, l.b] : [l.a];
});
