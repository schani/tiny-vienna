import type { FrontMember, FrontPlan, Pieces } from '../plan';
import { BUN, BUR, CAV, CAVH, HOH, NES, braeuner } from './braeunerstrassePieces';
import { MUK, SCH, SEM, SES, STE, ZEH, houses } from './braeunerstrasseHouses';
import { none, setOf } from './suedwestKit';

/** Bräunerstraße and Habsburgergasse from the Graben to the Stallburg, read off photographs storey by storey; see ../README.md. */

const set = setOf('braeuner');
const part = (o: { axes: readonly number[]; length: number }): number[] => o.axes.map((x) => x / o.length);
const flag = (line: number, at: number, y: number, m: string[], s: string | undefined, ink = '#e8e6e0', w = 0.9, h = 1.7): FrontMember => ({ is: 'flag', line, at: [at], y, z: 0.2, flag: { m, pole: 2.2, rise: 38, w, h, ink, ...(s ? { s } : {}) } });

// ---------------------------------------------------------------- Bräunerstraße 3, where Nestroy was born

const B3: FrontPlan = {
  house: 'r1540891', photos: ['commons:Bräunerstr 3.jpg'], shop: -1, open: true, top: 19.5, wall: NES.wall, trim: NES.trim, sashes: NES.sash,
  lines: [{ edges: [0, 1], at: part(NES) }],
  rows: [
    none,
    { y: [5.5, 11.35], w: 1.25, lo: 6.65, hi: 9.65, frame: 0.14, sill: false },
    { y: [11.35, 15.95], w: 1.25, lo: 12.0, hi: 14.45, frame: 0.13, sill: false },
    { y: [15.95, 19.5], w: 1.25, lo: 16.75, hi: 18.3, frame: 0.12, sill: false, sash: [2, 2] },
  ],
  members: [
    ...set('Nestroy', 0), ...set('NestroyUp', 0),
    { is: 'belt', y: [5.5, 5.95], d: 0.22 },
    { is: 'panel', at: [-0.55, 0.5, 1.5, 2.5, 3.5, 4.5, 5.5, 6.5, 7.5, 8.55], w: 0.95, y: [6.3, 11.0], d: 0.05 }, { is: 'panel', at: [-0.55, 0.5, 1.5, 2.5, 3.5, 4.5, 5.5, 6.5, 7.5, 8.55], w: 0.95, y: [11.7, 17.9], d: 0.05 },
    { is: 'cornice', y: [18.62, 19.5], d: 0.72, under: 'none', roof: 'metal#6b7270' },
    { is: 'balcony', at: [4], w: 3.6, y: 5.78, d: 0.95, rail: 'scroll', drop: 0.12, step: 0.6 },
  ],
};

// ---------------------------------------------------------------- Palais Cavriani, between both streets

const cavRows: FrontPlan['rows'] = [
  none,
  { y: [5.6, 10.95], w: 1.35, lo: 7.0, hi: 9.75, frame: 0, sill: false, sash: [2, 4] },
  { y: [10.95, 15.05], w: 1.35, lo: 11.95, hi: 14.15, frame: 0, sill: false },
  { y: [15.05, 18.75], w: 1.35, lo: 16.1, hi: 18.0, frame: 0, sill: false },
  { y: [18.75, 22.8], w: 1.3, lo: 19.7, hi: 21.2, frame: 0, sill: false, sash: [2, 2] },
];
const wide = { w: 2.3, parts: 2, post: 0.18 };
const B8: FrontPlan = {
  house: 'r150038', photos: ['commons:Bräunerstr 8.jpg', 'commons:Habsburgergasse 5-IMG 2633.JPG'], shop: -1, open: true, top: 22.8, wall: CAV.wall, trim: CAV.trim, sashes: CAV.sash,
  lines: [{ edges: [15, 14, 13, 12], at: part(CAV), rows: Object.fromEntries([1, 2, 3, 4].map((k) => [k, { bays: { 3: wide } }])) }, { edges: [6], at: part(CAVH) }],
  rows: cavRows,
  members: [
    ...set('Cavriani', 0), ...set('CavHabsburg', 1),
    { is: 'quoins', line: 0, at: [-0.86, 6.86], y: [6.0, 21.4], w: 0.62, d: 0.06, h: 0.5 },
    { is: 'belt', line: 0, y: [5.55, 6.0], d: 0.24 }, { is: 'belt', line: 1, y: [5.55, 5.95], d: 0.24 },
    { is: 'cornice', y: [21.5, 22.8], d: 0.85, under: 'none', roof: 'metal#6c706e' },
    { is: 'awning', line: 0, over: [-0.6, 2.45], y: 4.25, z: 0.08, awning: { m: '#8e2f2c', d: 1.5, drop: 0.62, valance: 0.2 } }, { is: 'awning', line: 0, over: [3.62, 4.4], y: 4.25, z: 0.08, awning: { m: '#8e2f2c', d: 1.5, drop: 0.62, valance: 0.2 } },
    flag(1, 0.5, 6.5, ['#a3262c'], 'Pertschy', '#ece4d4', 0.9, 2.2),
  ],
};

// ---------------------------------------------------------------- Bräunerstraße 10, Hohenfeldsches Freihaus

const B10: FrontPlan = {
  house: 'w35265234', photos: ['commons:Bräunerstraße 10-IMG 2598.JPG', 'commons:Hohenfeldschesfreihaus1.jpg', 'commons:Hohenfeldschesfreihaus2.jpg'], shop: -1, open: true, top: 19.4, wall: HOH.wall, trim: HOH.trim, sashes: HOH.sash,
  lines: [{ edges: [24], n: 0 }, { edges: [23], at: part(HOH), out: [[2.5, 5.5, 0.14]] }],
  rows: [
    none,
    { y: [5.2, 9.0], w: 1.4, lo: 5.42, hi: 7.9, frame: 0, sill: false, sash: [2, 4] },
    { y: [9.0, 13.3], w: 1.4, lo: 9.8, hi: 12.1, frame: 0, sill: false },
    { y: [13.3, 16.5], w: 1.32, lo: 13.95, hi: 15.6, frame: 0, sill: false, sash: [2, 2] },
    { y: [16.5, 19.4], w: 1.25, lo: 17.05, hi: 18.25, frame: 0.12, sash: [2, 2] },
  ],
  members: [
    // Blank return to Palais Attems. The door is on the fifth axis of line 1.
    { is: 'wall', line: 0, over: [-1, 1], y: [-1, 0.8], d: 0.06, m: HOH.foot },
    { is: 'wall', line: 0, over: [-1, 1], y: [0.8, 5.2], d: 0, m: HOH.low },
    { is: 'belt', y: [4.92, 5.4], d: 0.28, m: HOH.low },
    ...set('Hohenfeld', 1), ...set('HohUp', 1),
    { is: 'belt', y: [8.98, 9.2], d: 0.16 }, { is: 'belt', y: [16.45, 16.6], d: 0.07 },
    { is: 'cornice', y: [18.55, 19.4], d: 0.66, under: 'blocks', step: 0.62, roof: 'metal#6b6c69' },
    { is: 'sign', line: 1, at: 5.5, y: 3.2, z: 0.1, sign: { shape: 'oval', w: 0.62, h: 0.8, s: ['Sonja', 'Reisch'], m: '#2a3b34', ink: '#d9c27a' } },
  ],
};

// ---------------------------------------------------------------- Habsburgergasse 4, Zum burgundischen Kreuz

const H4: FrontPlan = {
  house: 'w107971973', photos: ['commons:Habsburggasse 4-IMG 2617.JPG'], shop: -1, open: true, top: 23.7, wall: BUR.wall, trim: BUR.trim, sashes: BUR.sash,
  lines: [{ edges: [3], at: part(BUR) }],
  rows: [
    none,
    { y: [8.95, 12.35], w: 1.2, lo: 9.0, hi: 11.4, frame: 0, sill: false },
    { y: [12.35, 16.1], w: 1.18, lo: 12.85, hi: 14.95, frame: 0, sill: false },
    { y: [16.1, 20], w: 1.15, lo: 16.62, hi: 18.4, frame: 0, sill: false },
    { y: [20, 23.7], w: 1.1, lo: 20.55, hi: 21.9, frame: 0.12, sash: [2, 2] },
  ],
  members: [...set('Burgund', 0), { is: 'cornice', y: [22.6, 23.7], d: 0.75, under: 'corbels', step: 0.72, roof: 'metal#6d716f' }],
};

// ---------------------------------------------------------------- Habsburgergasse 3

const H3: FrontPlan = {
  house: 'r18269258', photos: ['commons:Habsbergergasse 3-IMG 2625.JPG'], shop: -1, open: true, top: 26.8, wall: BUN.wall, trim: BUN.trim, sashes: BUN.sash,
  lines: [{ edges: [1], at: part(BUN) }],
  rows: [
    none,
    { y: [11.05, 15.4], w: 1.3, lo: 11.6, hi: 13.95, frame: 0, sill: false, bays: { 0: { w: 1.7, parts: 2, post: 0.14 } } },
    { y: [15.4, 19.2], w: 1.25, lo: 15.95, hi: 17.95, frame: 0, sill: false },
    { y: [19.2, 22.4], w: 1.22, lo: 19.6, hi: 21.45, frame: 0, sill: false },
    { y: [22.4, 26.8], w: 1.2, lo: 23.0, hi: 24.6, frame: 0, sill: false },
  ],
  members: [
    ...set('Bundy', 0), ...set('BundyUp', 0),
    { is: 'belt', y: [15.3, 15.55], d: 0.16 }, { is: 'belt', y: [22.4, 22.55], d: 0.07 },
    { is: 'cornice', y: [25.4, 26.8], d: 0.85, under: 'blocks', step: 0.7, roof: 'metal#79848b' },
  ],
};

// ---------------------------------------------------------------- Bräunerstraße 4–6: Steiger's foundation, and the shoemaker Scheer in the same house

const steigerRows: FrontPlan['rows'] = [
  none,
  { y: [4.4, 8.4], w: 1.16, lo: 5.08, hi: 7.25, frame: 0, sill: false, face: 'joints', course: 0.3, len: 0.75, deep: 0.012 },
  { y: [8.4, 12.6], w: 1.14, lo: 9.12, hi: 11.4, frame: 0, sill: false, face: 'joints', course: 0.3, len: 0.75, deep: 0.012 },
  { y: [12.6, 16.3], w: 1.1, lo: 13.27, hi: 15.2, frame: 0, sill: false, sash: [2, 2] },
  { y: [16.3, 22.1], w: 1.08, lo: 17.02, hi: 18.85, frame: 0.1, sill: false, sash: [2, 2] },
];
const steigerMembers: FrontMember[] = [{ is: 'belt', y: [20.0, 20.25], d: 0.1 }, { is: 'cornice', y: [20.95, 22.1], d: 0.72, under: 'corbels', step: 0.47, roof: 'metal#69655f' }];
const B4: FrontPlan = {
  house: 'r2480160', photos: ['commons:Braeunerstr10.jpg', 'commons:Bräunerstraße 08.JPG', 'commons:Bräunerstraße 09.JPG', 'commons:Bräunerstraße 10.JPG'], shop: -1, open: true, top: 22.1, wall: STE.wall, trim: STE.trim, sashes: STE.sash,
  lines: [{ edges: [0], at: part(STE) }], rows: steigerRows,
  members: [...set('Steiger', 0), ...steigerMembers, { is: 'awning', line: 0, over: [-0.4, 4.9], y: 3.75, z: 0.1, awning: { m: '#e6e5e0', d: 1.7, drop: 0.7, valance: 0.26, s: 'DA GENNARO', ink: '#a33a34' } }],
};
const B4S: FrontPlan = {
  house: 'w185706554', photos: ['commons:Bräunerstraße 08.JPG', 'commons:Braeunerstr10.jpg'], shop: -1, open: true, top: 22.1, wall: STE.wall, trim: STE.trim, sashes: STE.sash,
  lines: [{ edges: [0], at: part(SCH) }], rows: steigerRows, members: [...set('Scheer', 0), ...steigerMembers],
};

// ---------------------------------------------------------------- Bräunerstraße 5

const B5: FrontPlan = {
  house: 'r1540890', photos: ['commons:Bräunerstraße 12.JPG', 'commons:Bräunerstraße 13.JPG', 'commons:Bräunerstraße 14.JPG', 'commons:Bräunerstraße 15.JPG'], shop: -1, open: true, top: 23.3, wall: MUK.wall, trim: MUK.trim, sashes: MUK.sash,
  lines: [{ edges: [4], at: part(MUK) }],
  rows: [
    none,
    { y: [5.2, 11.5], w: 1.4, lo: 6.62, hi: 9.6, frame: 0.1, sill: false, sash: [2, 4] },
    { y: [11.5, 16], w: 1.4, lo: 12.3, hi: 14.6, frame: 0.1, sill: false },
    { y: [16, 19.8], w: 1.36, lo: 16.9, hi: 18.95, frame: 0, sill: false },
    { y: [19.8, 23.3], w: 1.32, lo: 20.35, hi: 21.8, frame: 0.12, sash: [2, 2] },
  ],
  members: [
    ...set('Muk', 0), ...set('MukUp', 0),
    { is: 'belt', y: [6.46, 6.64], d: 0.12 }, { is: 'belt', y: [11.35, 11.55], d: 0.12 }, { is: 'belt', y: [19.75, 19.95], d: 0.12 },
    { is: 'cornice', y: [22.1, 23.3], d: 0.95, under: 'corbels', step: 0.98, roof: 'metal#6d706e' },
    { is: 'balcony', at: [5], w: 4.3, y: 5.62, d: 1.05, rail: 'bars', drop: 0.2, step: 0.5 },
    flag(0, 4.35, 6.8, ['#c92b36'], undefined, '#1b1b1d', 1.1, 1.7), flag(0, 5.65, 6.8, ['#c92b36'], undefined, '#1b1b1d', 1.1, 1.7),
  ],
};

// ---------------------------------------------------------------- Habsburgergasse 10

const H10: FrontPlan = {
  house: 'w107974074', photos: ['commons:Habsburgergasse10.jpg', 'commons:Habsburgergasse10-DSC02192.JPG'], shop: 5.8, top: 25, wall: ZEH.wall, trim: ZEH.trim, sashes: ZEH.sash,
  lines: [{ edges: [16], at: part(ZEH) }],
  rows: [
    { y: [5.8, 9.75], at: ZEH.pairs.map((x) => x / ZEH.length), w: 3.3, lo: 6.65, hi: 9.15, frame: 0, sill: false, sash: [4, 3] },
    { y: [9.75, 14], w: 1.15, lo: 11.0, hi: 13.15, frame: 0, sill: false },
    { y: [14, 18.9], w: 1.08, lo: 15.3, hi: 17.5, frame: 0, sill: false, sash: [3, 3] },
    { y: [18.9, 25], w: 1.05, lo: 19.7, hi: 21.6, frame: 0.05, sill: false },
  ],
  members: [...set('Zehn', 0), { is: 'cornice', y: [22.75, 25], d: 0.6, under: 'none', roof: 'metal#75736e' }],
};

// ---------------------------------------------------------------- Habsburgergasse 6–8

const H6: FrontPlan = {
  house: 'w107970444', photos: ['commons:Habsburgergasse 8-IMG 2611.JPG', 'commons:Habsburgergasse 6-IMG 2613.JPG'], shop: -1, open: true, top: 25.65, wall: SES.wall, trim: SES.trim, sashes: SES.sash,
  lines: [{ edges: [9], at: part(SES), out: [[4.46, 7.54, 0.14]] }],
  rows: [
    none,
    { y: [9.75, 14.4], w: 1.24, lo: 10.9, hi: 13.4, frame: 0, sill: false },
    { y: [14.4, 18.75], w: 1.24, lo: 15.2, hi: 17.44, arch: true, frame: 0, sill: false },
    { y: [18.75, 22.2], w: 1.2, lo: 19.36, hi: 20.85, frame: 0, sill: false, sashes: 'sash#8d5f4c' },
    { y: [22.2, 25.65], w: 1.12, lo: 22.84, hi: 23.85, frame: 0.1, sill: false, sash: [2, 1], sashes: 'sash#8d5f4c' },
  ],
  members: [
    ...set('Sechs', 0), ...set('SechsUp', 0),
    { is: 'belt', y: [9.25, 9.75], d: 0.32 }, { is: 'belt', y: [10.72, 10.9], d: 0.16 }, { is: 'belt', y: [15.0, 15.2], d: 0.14 }, { is: 'belt', y: [18.75, 18.95], d: 0.12 }, { is: 'belt', y: [22.1, 22.35], d: 0.16 },
    { is: 'cornice', y: [24.3, 25.65], d: 0.9, under: 'corbels', step: 0.92, roof: 'metal#8e8d88' },
  ],
};

// ---------------------------------------------------------------- Habsburgergasse 7

const four = { w: 2.05, parts: 1, sash: [4, 3] as [number, number] };
const H7: FrontPlan = {
  house: 'r18269259', photos: ['commons:Habsburgergasse 7-IMG 2650.JPG', 'commons:Habsburgergasse 7-IMG 2646.JPG', 'commons:Burgenländisches Priesterseminar.jpg'], shop: -1, open: true, top: 23.8, wall: SEM.wall, trim: SEM.trim, sashes: SEM.sash,
  lines: [{ edges: [0], at: part(SEM), out: [[3.32, 4.68, 0.28]] }],
  rows: [
    none,
    { y: [6.1, 10], w: 1.2, lo: 6.55, hi: 9.0, frame: 0, sill: false, bays: { 4: four } },
    { y: [10, 13.8], w: 1.12, lo: 10.62, hi: 12.45, frame: 0, sill: false, bays: { 4: four } },
    { y: [13.8, 17.4], w: 1.1, lo: 14.47, hi: 16.05, frame: 0, sill: false, bays: { 4: four } },
    { y: [17.4, 23.8], w: 1.08, lo: 17.97, hi: 19.45, frame: 0, sill: false, bays: { 4: four } },
  ],
  members: [
    ...set('Seminar', 0), ...set('SeminarUp', 0),
    { is: 'belt', y: [6.05, 6.5], d: 0.24 }, { is: 'cornice', y: [21.9, 23.8], d: 0.85, under: 'none', roof: 'metal#6f716e' },
    { is: 'pediment', over: [3.32, 4.68], y: 23.7, h: 1.7, d: 0.75 },
  ],
};

export const fronts: FrontPlan[] = [B3, B8, B10, H4, H3, B4, B4S, B5, H10, H6, H7];
export const pieces: Pieces = { ...braeuner, ...houses };
