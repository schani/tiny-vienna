import type { FrontPlan, FrontRow, Pieces } from '../plan';
import { ROWS, SF, schaufler } from './schauflergassePieces';
import { setOf } from './suedwestKit';

/** Schauflergasse from the Michaelerplatz to the Ballhausplatz, read off photographs storey by storey; see ../README.md. */

const set = setOf('schaufler');
const bare = { frame: 0, sill: false } as const;
const share = (x: readonly number[], length: number): number[] => x.map((v) => v / length);

// ---------------------------------------------------------------- no. 6: two wings with single windows, the middle with pairs

const pairs = share(SF.axes.flatMap((x) => [x - SF.pair, x + SF.pair]), SF.mid), one = share(SF.axes, SF.mid);
const Y: ReadonlyArray<[number, number]> = [[SF.base, 8.6], [8.6, 13.2], [13.2, 17.1], [17.1, 20.8], [20.8, SF.top]];
const row = (k: number, wall: string): FrontRow[] => { const [lo, hi] = ROWS[k], o = { ...bare, y: Y[k], lo, hi, wall, sash: [2, 0] as [number, number] }; return [{ ...o, lines: [0, 4], w: SF.w }, k === 1 ? { ...o, lines: [2], at: one, w: 1.7 } : { ...o, lines: [2], at: pairs, w: 0.98, sash: [1, 0] }, { ...o, lines: [1, 3], at: [] }]; };
const F6: FrontPlan = {
  house: 'w295821881', photos: ['commons:Schauflergasse 6-IMG 1749.JPG'], shop: SF.base, top: SF.top, wall: SF.wall, trim: SF.trim, sashes: SF.sash, base: SF.low,
  lines: [{ edges: [1], at: share(SF.sideL, SF.left) }, { edges: [2] }, { edges: [3, 4], at: one }, { edges: [5] }, { edges: [6], at: share(SF.sideR, SF.right) }],
  rows: Y.flatMap((_, k) => row(k, k ? SF.wall : SF.low)),
  members: [...set('Left', 0), ...set('Mid', 2), ...set('Right', 4), { is: 'cornice', y: [25.2, SF.top], d: 0.75, under: 'none', roof: 'metal#59615f' },
    { is: 'awning', line: 0, over: [-0.9, 2.6], y: 4.1, z: 0.1, awning: { m: '#1f6f68', stripe: '#2f857c', strip: 0.14, d: 1.3, drop: 0.7, valance: 0.22 } }, { is: 'awning', line: 2, over: [-0.95, 0.75], y: 4.1, z: 0.1, awning: { m: '#1f6f68', stripe: '#2f857c', strip: 0.14, d: 1.3, drop: 0.7, valance: 0.22 } },
    { is: 'awning', line: 2, over: [2.75, 4.95], y: 4.1, z: 0.1, awning: { m: '#cfccc6', stripe: '#a8a7a3', strip: 0.1, d: 1.1, drop: 0.5, valance: 0.24 } }, { is: 'awning', line: 4, over: [-0.9, 2.9], y: 4.1, z: 0.1, awning: { m: '#cfccc6', stripe: '#a8a7a3', strip: 0.1, d: 1.1, drop: 0.5, valance: 0.24 } }],
};

export const fronts: FrontPlan[] = [F6];
export const pieces: Pieces = schaufler;
