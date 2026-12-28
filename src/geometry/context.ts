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
