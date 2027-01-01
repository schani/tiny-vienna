import type { BuildingRecord, Pt2 } from '../types';

export const contextId = (i: number): string => `context-${i}`;

/** Building records for the blocks, so clicks and the cut-away treat them like any other building; `meta` is [name, address, courtyards]. */
export const contextRecords = (context: Array<Array<number | string>>, meta: Array<[string, string, Pt2[][]?]>): BuildingRecord[] =>
  context.map((rec, i) => ({
    id: contextId(i),
    name: meta[i]?.[0] ?? '',
    address: meta[i]?.[1] ?? '',
    btype: '',
    minH: 0,
    h: rec[0] as number,
    levels: null,
    roofShape: (rec[0] as number) > 6 ? 'hipped' : 'flat',
    roofH: 0,
    roofOrient: '',
    roofDir: null,
    roofColor: '',
    roofMat: '',
    wallColor: '',
    wallMat: '',
    isPart: false,
    outer: Array.from({ length: (rec.length - 2) >> 1 }, (_, k) => [rec[2 + k * 2], rec[3 + k * 2]] as [number, number]),
    holes: meta[i]?.[2] ?? [],
  }));

// The Antiquariat frontage extends the surveyed wall of context-2649
// to the adjoining palace. The survey splits the block along a tile edge
// and leaves out the ground below this part of the bookshop.
export const BOOKSHOP_WIDTH = 9.5;
const length = Math.hypot(11.72, 5.5);
export const BOOKSHOP_FOOTPRINT: Pt2[] = [
  [683.57, -148.3],
  [683.57 + 11.72 * BOOKSHOP_WIDTH / length, -148.3 + 5.5 * BOOKSHOP_WIDTH / length],
  [691.72, -142.99],
  [689.74, -143.93],
  [683.57, -143.93],
];
