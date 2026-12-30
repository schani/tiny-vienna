import type { FrontPlan, Pieces } from '../plan';
import { FUE, GRA, HAW, SIE, north, sevenAxes } from './dorotheergassePieces';
import { DOB, ESK, GAT, LUT, STA, south } from './dorotheergasseSouth';
import { none, setOf } from './suedwestKit';

/** Dorotheergasse from the Graben to the Dorotheum, read off photographs storey by storey; see ../README.md. */

const set = setOf('dorotheer');
const part = (o: { axes: readonly number[]; length: number }): number[] => o.axes.map((x) => x / o.length);

// ---------------------------------------------------------------- no. 3, Graben-Hotel

const N3: FrontPlan = {
  house: 'w135593629', photos: ['commons:GrabenHotel1.JPG', 'commons:Dorotheergasse 03.JPG', 'commons:Dorotheergasse 04.JPG'], shop: -1, open: true, top: 24.75, wall: GRA.wall, trim: GRA.trim, sashes: GRA.sash,
  lines: [{ edges: [0], at: part(GRA) }],
  rows: [
    none,
    { y: [8.3, 12.9], w: 1.2, lo: 9.35, hi: 11.75, frame: 0, sill: false, bays: { 3: null } },
    { y: [12.9, 16.85], w: 1.2, lo: 13.25, hi: 15.45, frame: 0, sill: false, bays: { 3: null } },
    { y: [16.85, 20.35], w: 1.2, lo: 17.05, hi: 19.0, frame: 0, sill: false, bays: { 3: null } },
    { y: [20.35, 24.75], w: 1.15, lo: 20.55, hi: 22.35, frame: 0, sill: false, sash: [2, 2], bays: { 3: null } },
  ],
  members: [
    ...set('Graben', 0), { is: 'cornice', y: [23.3, 24.75], d: 0.8, under: 'corbels', step: 0.85, roof: 'metal#7d8a90' },
    { is: 'awning', line: 0, over: [1.55, 6.4], y: 4.2, z: 0.1, awning: { m: '#7c1f29', d: 1.15, drop: 0.65, valance: 0.3, s: 'TRATTORIA SANTO STEFANO', ink: '#e4d9c4' } },
  ],
};

// ---------------------------------------------------------------- no. 5

const N5: FrontPlan = {
  house: 'w185700706', photos: ['commons:Dorotheergasse 5-IMG 2582.JPG'], shop: -1, open: true, top: 26.5, wall: FUE.wall, trim: FUE.trim, sashes: FUE.sash,
  lines: [{ edges: [5], at: [FUE.bows[0], ...FUE.mid, FUE.bows[1]].map((x) => x / FUE.length) }],
  rows: [
    none,
    { y: [8.6, 13.4], w: 1.62, lo: 10.5, hi: 12.45, frame: 0, sill: false, sash: [4, 3], bays: { 0: null, 3: null } },
    { y: [13.4, 17.4], w: 1.62, lo: 14.55, hi: 16.2, frame: 0, sill: false, sash: [4, 3], bays: { 0: null, 3: null } },
    { y: [17.4, 21.4], w: 1.62, lo: 18.5, hi: 20.0, frame: 0, sill: false, sash: [4, 3], bays: { 0: null, 3: null } },
    { y: [21.4, 26.5], w: 1.5, lo: 22.35, hi: 23.35, frame: 0.06, sill: false, parts: 2, post: 0.22, bays: { 0: { w: 1.4, lo: 21.45, hi: 23.35, parts: 1, sash: [2, 3] }, 3: { w: 1.4, lo: 21.45, hi: 23.35, parts: 1, sash: [2, 3] } } },
  ],
  members: [...set('Fuenf', 0), { is: 'belt', y: [22.0, 22.16], d: 0.1 }],
};

// ---------------------------------------------------------------- no. 6–8, with the Hawelka

const N6: FrontPlan = {
  house: 'r1541446', photos: ['commons:Dorotheergasse 06.JPG'], shop: -1, open: true, top: 28.5, wall: HAW.wall, trim: HAW.trim, sashes: HAW.sash,
  lines: [{ edges: [14], at: part(HAW) }],
  rows: [
    none,
    { y: [8.05, 11.75], w: 1.24, lo: 8.65, hi: 10.6, frame: 0, sill: false, sash: [2, 4], bays: { 3: { w: 1.1 }, 7: { w: 1.1 } } },
    { y: [11.75, 15.3], w: 1.24, lo: 12.2, hi: 14.05, frame: 0, sill: false, sash: [2, 4], bays: { 3: { w: 1.1, lo: 11.9 }, 7: { w: 1.1, lo: 11.9 } } },
    { y: [15.3, 18.75], w: 1.24, lo: 15.7, hi: 17.45, frame: 0, sill: false, sash: [2, 4], bays: { 3: { w: 1.1, lo: 15.4 }, 7: { w: 1.1, lo: 15.4 } } },
    { y: [18.75, 22.5], w: 1.2, lo: 19.15, hi: 20.75, frame: 0.05, sill: false },
    { y: [22.5, 25.4], w: 1.1, lo: 23.15, hi: 24.5, frame: 0.05, sill: false, wall: '#a3a6a5' },
    { y: [25.4, 28.5], w: 1.0, lo: 26.1, hi: 27.4, frame: 0.1, sill: false, wall: 'metal#626b70', trim: 'metal#6d767b' },
  ],
  members: [
    ...set('Hawelka', 0), { is: 'belt', y: [11.72, 11.95], d: 0.12 }, { is: 'belt', y: [15.22, 15.45], d: 0.12 }, { is: 'belt', y: [18.75, 18.98], d: 0.12 },
    { is: 'cornice', y: [21.6, 22.6], d: 0.6, under: 'none', roof: 'metal#5d666b' },
    { is: 'sign', line: 0, at: 4.4, y: 4.6, z: 0.3, sign: { shape: 'neon', w: 1.5, h: 1.4, s: ['Köö', 'CAFE'], m: '#1f2123', ink: '#e0564c' } },
    { is: 'sign', line: 0, at: 7.5, y: 5.2, z: 0.2, sign: { w: 1.4, h: 0.4, s: ['Berlitz'], m: '#27509a', ink: '#eef0f2' } },
  ],
};

// ---------------------------------------------------------------- no. 7

const sieben = { w: 1.05, frame: 0, sill: false } as const;
const N7: FrontPlan = {
  house: 'w135593625', photos: ['commons:Dorotheergasse 7, 1010 Wien, Austria.jpg'], shop: -1, open: true, top: 27.3, wall: SIE.wall, trim: SIE.trim, sashes: SIE.sash,
  lines: [{ edges: [11], at: sevenAxes(SIE.left) }, { edges: [10], at: sevenAxes(SIE.right) }],
  rows: [none, { ...sieben, y: [5.0, 9.2], lo: 5.45, hi: 7.4 }, { ...sieben, y: [9.2, 13.4], lo: 9.7, hi: 11.5 }, { ...sieben, y: [13.4, 16.4], lo: 13.85, hi: 15.45 }, { y: [16.4, 27.3], at: [] }],
  members: [...set('SiebenLeft', 0), ...set('SiebenRight', 1)],
};

// ---------------------------------------------------------------- no. 9, Palais Starhemberg

const N9: FrontPlan = {
  house: 'r1825539', photos: ['commons:Starhemberg-dorotheergasse.jpg', 'commons:Dorotheergasse 09.JPG'], shop: -1, open: true, top: 14.2, wall: STA.wall, trim: STA.trim, sashes: STA.sash,
  lines: [{ edges: [5, 4, 3], at: STA.axesL.map((x) => x / STA.left) }, { edges: [2], at: [0.5] }, { edges: [1, 0], at: STA.axesR.map((x) => x / STA.right) }],
  rows: [none, { y: [5.1, 10.0], w: 1.36, lo: 6.22, hi: 9.35, frame: 0, sill: false, sash: [2, 4] }, { y: [10.0, 14.2], w: 1.36, lo: 10.86, hi: 12.9, frame: 0, sill: false, sash: [2, 3] }],
  members: [...set('StarLeft', 0), ...set('StarGate', 1), ...set('StarRight', 2), { is: 'cornice', y: [13.02, 14.2], d: 0.75, under: 'blocks', step: 0.62, roof: 'metal#7f8a86' }],
};

// ---------------------------------------------------------------- no. 10, Palais Dietrichstein

const N10: FrontPlan = {
  house: 'w108526345', photos: ['commons:Wien Palais Dietrichstein an der Dorotheergasse.jpg', 'commons:Dorotheergasse 10, F1.jpg'], shop: -1, open: true, top: 23.9, wall: DOB.wall, trim: DOB.trim, sashes: DOB.sash,
  lines: [{ edges: [9], at: part(DOB) }],
  rows: [
    none,
    { y: [5.2, 9.7], w: 1.36, lo: 5.95, hi: 8.65, frame: 0, sill: false, sash: [2, 4] },
    { y: [9.7, 14.05], w: 1.36, lo: 10.62, hi: 13.05, frame: 0, sill: false, sash: [2, 4] },
    { y: [14.05, 18.1], w: 1.32, lo: 15.0, hi: 17.0, frame: 0, sill: false, sash: [2, 3] },
    { y: [18.1, 23.9], w: 1.28, lo: 18.95, hi: 20.45, frame: 0, sill: false, sash: [2, 2] },
  ],
  members: [...set('Doblinger', 0), { is: 'belt', y: [18.1, 18.3], d: 0.1 }, { is: 'cornice', y: [22.3, 23.9], d: 0.85, under: 'corbels', step: 0.72, roof: 'metal#77827f' }],
};

// ---------------------------------------------------------------- no. 11, the Jewish Museum in Palais Eskeles

const N11: FrontPlan = {
  house: 'w135593636', photos: ['commons:Palais Eskeles1.JPG'], shop: -1, open: true, top: 13.4, wall: ESK.wall, trim: ESK.trim, sashes: ESK.sash,
  lines: [{ edges: [0], at: part(ESK) }],
  rows: [none, { y: [5.05, 9.6], w: 1.18, lo: 5.5, hi: 8.05, frame: 0, sill: false, sash: [2, 4] }, { y: [9.6, 13.4], w: 1.16, lo: 10.02, hi: 12.0, frame: 0, sill: false, sash: [2, 3] }],
  members: [...set('Eskeles', 0), { is: 'cornice', y: [12.62, 13.4], d: 0.62, under: 'teeth', roof: 'metal#7f8a86' }, { is: 'pediment', over: [0.526, 4.47], y: 13.4, h: 3.3, d: 0.6, teeth: true }],
};

// ---------------------------------------------------------------- no. 12, Palais Gatterburg

const gate = { sash: [2, 4] as [number, number], frame: 0, sill: false } as const;
const N12: FrontPlan = {
  house: 'w1033448502', photos: ['commons:Dorotheergasse 16.JPG', 'commons:Palais Gatterburg Dorotheergasse 12.JPG'], shop: -1, open: true, top: 21.1, wall: GAT.wall, trim: GAT.trim, sashes: GAT.sash,
  lines: [{ edges: [11, 12, 13, 14, 15, 16, 17, 18, 19], at: part(GAT) }],
  rows: [none, { ...gate, y: [4.4, 9.85], w: 1.5, lo: 5.6, hi: 8.65 }, { ...gate, y: [9.85, 15.0], w: 1.46, lo: 11.2, hi: 13.95 }, { ...gate, y: [15.0, 21.1], w: 1.42, lo: 16.3, hi: 18.35, sash: [2, 3] }],
  members: [...set('Gatterburg', 0), { is: 'cornice', y: [19.7, 21.1], d: 0.85, under: 'blocks', step: 0.8, roof: 'metal#77827f' }],
};

// ---------------------------------------------------------------- no. 18, the Lutheran church

const L = LUT.length, mid = [3, 4], church = { w: 1.0, frame: 0, sill: false } as const;
const N18: FrontPlan = {
  house: 'w129791886', photos: ['commons:Wien - Lutherische Stadtkirche (2).JPG', 'commons:Ev Stiftskirche Dorotheer Gasse.jpg'], shop: -1, open: true, top: 14.5, wall: LUT.wall, trim: LUT.trim, sashes: LUT.sash,
  lines: [{ edges: [9, 10, 11], at: LUT.axes.map((x, i) => (i === 3 ? LUT.mid - 3.85 : i === 4 ? LUT.mid + 3.85 : x) / L) }],
  rows: [none, { ...church, y: [4.3, 7.6], lo: 5.15, hi: 6.95 }, { ...church, y: [7.6, 11.0], lo: 8.33, hi: 10.05 }, { ...church, y: [11.0, 14.5], lo: 11.72, hi: 13.25, bays: Object.fromEntries(mid.map((k) => [k, { w: 0.9, lo: 12.86, hi: 13.5 }])) }],
  members: [...set('Luther', 0), { is: 'flag', line: 0, at: [5.5], y: 10.9, flag: { m: ['#b9322f', '#e8e6e0', '#b9322f'], w: 0.8, h: 2.4, pole: 2.2 } as never }],
};

export const fronts: FrontPlan[] = [N3, N5, N6, N7, N9, N10, N11, N12, N18];
export const pieces: Pieces = { ...north, ...south };
