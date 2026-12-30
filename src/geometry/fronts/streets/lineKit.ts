import { type FrontMember, type FrontRow, spot } from '../plan';

/** a storey without windows */
export const NONE: FrontRow = { y: [-1, -0.9], at: [] };
/** axes of a line in metres from its left end: shares for `at`, places in axes for members, pieces on it */
export const place = (line: number, long: number, xs: number[]) => {
  const at = xs.map((x) => x / long), on = (x: number): number => spot(at, x / long);
  return { at, long, xs, line, on, put: (name: string, x?: number, y = 0): FrontMember => ({ is: 'piece', name, line, at: x === undefined ? -1 : on(x), y }) };
};
export const from = (a: number, n: number, step: number): number[] => Array.from({ length: n }, (_, k) => a + k * step);
