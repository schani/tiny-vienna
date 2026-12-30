import type { FrontPlan, Pieces } from '../plan';
import { GOE, LOO, ORP, TER, middle } from './spiegelgasseMiddle';
import { LOB, PRA, TWE, upper } from './spiegelgassePieces';
import { ARI, PIN, SZE, north } from './spiegelgasseNorth';
import { none, setOf } from './suedwestKit';

/** Spiegelgasse from the Graben to Lobkowitzplatz, read off photographs storey by storey; see ../README.md. */

const set = setOf('spiegel');
const share = (x: readonly number[], length: number): number[] => x.map((v) => v / length);
const bare = { frame: 0, sill: false } as const;

// ---------------------------------------------------------------- Lobkowitzplatz 3

const lob = { ...bare, w: 1.16, sash: [2, 3] as [number, number] };
const S25: FrontPlan = {
  house: 'r2499108', photos: ['commons:LobkowitzplatzNr3.jpg', 'commons:20231222.Wien.Lobkowitzplatz.-02.jpg'], shop: -1, open: true, top: 20.0, wall: LOB.wall, trim: LOB.trim, sashes: LOB.sash,
  lines: [{ edges: [14], at: share(LOB.axesS, LOB.side), out: [[2 - 0.5, 4.5, LOB.outS[2]]] }, { edges: [13, 12], at: share(LOB.axes, LOB.square), out: [[2.5, 6.5, LOB.out[2]]] }],
  rows: [none, { ...lob, y: [4.4, 8.0], lo: 4.95, hi: 7.15 }, { ...lob, y: [8.0, 11.9], lo: 8.98, hi: 11.05 }, { ...lob, y: [11.9, 15.5], lo: 12.58, hi: 14.55 }, { ...lob, y: [15.5, 20.0], lo: 16.05, hi: 17.4, sash: [2, 2] }],
  members: [...set('LobSide', 0), ...set('LobSquare', 1), { is: 'cornice', y: [18.35, 18.95], d: 0.42, under: 'none', roof: 'metal#8d8f8c' }, { is: 'belt', y: [19.75, 20.0], d: 0.14 }],
};

// ---------------------------------------------------------------- no. 23

const twe = { ...bare, w: 1.2, sash: [2, 3] as [number, number] };
const S23: FrontPlan = {
  house: 'r1552545', photos: ['commons:Wien 01 Spiegelgasse 23 a.jpg'], shop: -1, open: true, top: 19.75, wall: TWE.wall, trim: TWE.trim, sashes: TWE.sash,
  lines: [{ edges: [2], at: share(TWE.axes, TWE.length) }],
  rows: [none, { ...twe, y: [5.45, 9.4], lo: 5.98, hi: 8.08 }, { ...twe, y: [9.4, 12.9], lo: 9.78, hi: 11.88 }, { ...twe, y: [12.9, 16.1], lo: 13.08, hi: 15.1 }, { ...twe, y: [16.1, 19.75], lo: 16.35, hi: 18.15 }],
  members: [...set('Twenty3', 0), { is: 'cornice', y: [18.95, 19.75], d: 0.6, under: 'none', roof: 'metal#6d7a72' }],
};

// ---------------------------------------------------------------- no. 21

const pra = { ...bare, w: 1.1, sash: [2, 2] as [number, number] }, P = PRA.pairs, L = PRA.length, C = PRA.mid;
const S21: FrontPlan = {
  house: 'w109567423', photos: ['commons:Wien 01 Spiegelgasse 21 a.jpg'], shop: -1, open: true, top: 24.9, wall: PRA.wall, trim: PRA.trim, sashes: PRA.sash,
  lines: [{ edges: [25], at: share([...P.slice(0, 4), C, ...P.slice(4)], L) }],
  rows: [
    none,
    { ...bare, y: [4.4, 7.9], at: share([PRA.ends[0], 5.8, 10.5, C, 19.4, 24.1, PRA.ends[1]], L), w: 3.7, lo: 4.7, hi: 6.95, frame: 0.1, sill: true, sash: [3, 2], bays: { 0: { w: 1.5, sash: [2, 2] }, 3: { w: 1.6, sash: [2, 2] }, 6: { w: 1.5, sash: [2, 2] } } },
    { ...pra, y: [7.9, 11.95], lo: 8.75, hi: 11.05, bays: { 4: { w: 1.3 } } }, { ...pra, y: [11.95, 15.95], at: share([...P.slice(0, 4), C - 0.62, C + 0.62, ...P.slice(4)], L), lo: 12.6, hi: 14.8, bays: { 4: { w: 0.95 }, 5: { w: 0.95 } } }, { ...pra, y: [15.95, 20.0], lo: 16.4, hi: 18.45, bays: { 4: { w: 1.3 } } },
    { ...bare, y: [20.0, 24.9], at: share([PRA.ends[0], ...[5.65, 10.55, C, 19.29, 24.19].flatMap((x) => [x - 0.95, x, x + 0.95]), PRA.ends[1]], L), w: 0.6, lo: 20.65, hi: 22.85, frame: 0.08, sash: [2, 3], bays: { 0: { w: 1.2 }, 16: { w: 1.2 }, 2: { w: 0.95 }, 5: { w: 0.95 }, 8: { w: 0.95 }, 11: { w: 0.95 }, 14: { w: 0.95 } } },
  ],
  members: [...set('Prause', 0), { is: 'cornice', y: [24.2, 24.9], d: 0.8, under: 'none', roof: 'metal#6f777a' }],
};

// ---------------------------------------------------------------- no. 9, Göttweigerhof

const goe = { ...bare, w: 1.24, sash: [2, 3] as [number, number] };
const S9: FrontPlan = {
  house: 'r18269256', photos: ['commons:Wien 01 Spiegelgasse 09 a.jpg', 'commons:Göttweihergasse 07.JPG'], shop: -1, open: true, top: 21.6, wall: GOE.wall, trim: GOE.trim, sashes: GOE.sash,
  lines: [{ edges: [0], at: share(GOE.axes, GOE.spiegel) }, { edges: [1, 2], at: [] }, { edges: [3], at: share(GOE.axesG, GOE.goettweih) }, { edges: [4], at: [] }, { edges: [5], at: share(GOE.axesB, GOE.seiler) }],
  rows: [none, { ...goe, y: [5.05, 9.2], lo: 5.6, hi: 7.78 }, { ...goe, y: [9.2, 13.2], lo: 9.78, hi: 11.9 }, { ...goe, y: [13.2, 17.3], lo: 13.9, hi: 16.94, arch: true, sash: [2, 4] }, { ...goe, y: [17.3, 21.6], lo: 17.55, hi: 19.42 }],
  members: [...set('GoeSpiegel', 0), ...set('GoeCornerA', 1), ...set('GoeSide', 2), ...set('GoeCornerB', 3), ...set('GoeSeiler', 4), { is: 'cornice', y: [20.4, 21.6], d: 0.7, under: 'blocks', step: 0.5, roof: '#8a4a3c' }],
};

// ---------------------------------------------------------------- no. 11 (Seilergasse 12)

const ter = { ...bare, w: 1.16, sash: [2, 3] as [number, number] }, wide = (n: number) => ({ 0: { w: 1.72 }, [n - 1]: { w: 1.72 } });
const terRow = (y: [number, number], lo: number, hi: number) => [{ ...ter, y, lo, hi, lines: [0, 1, 3, 4], bays: wide(TER.axes.length) }, { ...ter, y, lo, hi, lines: [2], bays: wide(TER.axesG.length) }];
const S11: FrontPlan = {
  house: 'r2266229', photos: ['commons:Seilergasse 12-IMG 2570.JPG', 'commons:Göttweihergasse 06.JPG'], shop: -1, open: true, top: 23.5, wall: TER.wall, trim: TER.trim, sashes: TER.sash,
  lines: [{ edges: [3], at: share(TER.axes, TER.seiler) }, { edges: [4], at: [] }, { edges: [5], at: share(TER.axesG, TER.goettweih) }, { edges: [6, 7], at: [] }, { edges: [8], at: share(TER.axes, TER.spiegel) }],
  rows: [none, ...terRow([5.6, 10.9], 7.05, 9.5), ...terRow([10.9, 15.0], 11.55, 13.75), ...terRow([15.0, 18.3], 15.5, 17.2), ...terRow([18.3, 23.5], 18.8, 20.5)],
  members: [...set('TerSeiler', 0), ...set('TerCornerA', 1), ...set('TerSide', 2), ...set('TerCornerB', 3), ...set('TerSpiegel', 4), { is: 'cornice', y: [22.4, 23.5], d: 0.8, under: 'none', roof: 'metal#77736c' }],
};

// ---------------------------------------------------------------- no. 13, with the shop by Adolf Loos

const loo = { ...bare, w: 1.2, sash: [2, 3] as [number, number] }, lu = LOO.up;
const S13: FrontPlan = {
  house: 'w170277883', photos: ['commons:Wien 01 Spiegelgasse 13 a.jpg', 'commons:Spiegelgasse 13, Adolf Loos.jpg'], shop: -1, open: true, top: 25.3, wall: LOO.wall, trim: LOO.trim, sashes: LOO.sash,
  lines: [{ edges: [0], at: share(LOO.up, LOO.length) }],
  rows: [
    none, { ...loo, y: [4.9, 8.4], at: share(LOO.low, LOO.length), w: 1.3, lo: 5.15, hi: 7.75, sashes: LOO.brown, bays: { 0: { w: 1.0 }, 1: { w: 1.0 }, 7: { w: 1.8, sash: [3, 3] }, 8: { w: 1.8, sash: [3, 3] } } },
    { ...loo, y: [8.4, 13.0], lo: 10.2, hi: 12.55 }, { ...loo, y: [13.0, 16.9], lo: 14.0, hi: 16.3 },
    { ...loo, y: [16.9, 20.4], at: share([lu[0], 6.2, 7.7, lu[1], lu[2], lu[3], 18.35, 19.85, lu[4], lu[5]], LOO.length), lo: 17.4, hi: 19.7, bays: { 1: { w: 1.0, lo: 18.68 }, 2: { w: 1.0, lo: 18.68 }, 6: { w: 1.0, lo: 18.68 }, 7: { w: 1.0, lo: 18.68 } } },
    { ...loo, y: [20.4, 25.3], at: share([2.7, 6.2, 7.7, 10.6, 13.1, 15.6, 18.35, 19.85, 22.6, 25.4], LOO.length), w: 1.0, lo: 21.3, hi: 23.15 },
  ],
  members: [...set('Loos', 0), { is: 'cornice', y: [24.2, 25.3], d: 0.8, under: 'corbels', roof: 'metal#7a8590' }],
};

// ---------------------------------------------------------------- no. 10

const orp = { ...bare, w: 1.24, sash: [2, 3] as [number, number] };
const S10: FrontPlan = {
  house: 'w135593630', photos: ['commons:Wien 01 Spiegelgasse 10 a.jpg'], shop: -1, open: true, top: 26.9, wall: ORP.wall, trim: ORP.trim, sashes: ORP.sash,
  lines: [{ edges: [4], at: share(ORP.axes, ORP.length) }],
  rows: [none, { ...orp, y: [7.35, 11.2], lo: 7.95, hi: 9.8, wall: ORP.low }, { ...orp, y: [11.2, 15.0], lo: 11.45, hi: 14.0 }, { ...orp, y: [15.0, 18.9], lo: 15.95, hi: 17.95 }, { ...orp, y: [18.9, 26.9], lo: 20.05, hi: 21.65, sash: [2, 2] }],
  members: [...set('Orpheus', 0)],
};

// ---------------------------------------------------------------- no. 6, Palais Széchenyi: the map's bulge in the middle is the bow, which is drawn with the pieces

const sze = { ...bare, sash: [2, 3] as [number, number] }, szeMid = share([...SZE.axes.slice(0, 4), SZE.mid, ...SZE.axes.slice(4)], SZE.length);
const S6: FrontPlan = {
  house: 'w135593624', photos: ['commons:20231222.Wien.Spiegelgasse.-04.jpg', 'commons:20231222.Wien.Spiegelgasse.-03.jpg', 'commons:Palais Szechenyi-Spiegelgasse 6.JPG', 'commons:Wien 01 Spiegelgasse 06 a.jpg'], shop: -1, open: true, top: 24.7, wall: SZE.wall, trim: SZE.trim, sashes: SZE.sash,
  lines: [{ edges: [6, 7, 8, 9], at: share(SZE.axes, SZE.length) }],
  rows: [none, { ...sze, y: [5.55, 10.9], w: 1.5, lo: 6.85, hi: 9.5 }, { ...sze, y: [10.9, 14.9], w: 1.32, lo: 11.5, hi: 13.55 }, { ...sze, y: [14.9, 17.9], w: 1.24, lo: 15.65, hi: 17.2, wall: SZE.high }, { ...sze, y: [17.9, 20.9], at: szeMid, w: 1.24, lo: 18.6, hi: 20.3, wall: SZE.high, bays: { 4: { w: 1.24, lo: 18.3 } } }, { ...sze, y: [20.9, 24.7], at: szeMid, w: 1.24, lo: 21.5, hi: 22.95, sash: [2, 2], wall: SZE.high }],
  members: [...set('Szechenyi', 0), { is: 'cornice', y: [23.9, 24.7], d: 1.0, under: 'none', roof: 'metal#6f7675' }],
};

// ---------------------------------------------------------------- no. 4

const ari = { ...bare, w: 0.8, sash: [1, 2] as [number, number], at: share(ARI.ends.flatMap((x) => [x - 0.55, x + 0.55]), ARI.length) };
const S4: FrontPlan = {
  house: 'w135593633', photos: ['commons:Miethaus Spiegelgasse 4, Vienna.jpg'], shop: -1, open: true, top: 24.8, wall: ARI.wall, trim: ARI.trim, sashes: ARI.sash,
  lines: [{ edges: [14], at: share(ARI.top, ARI.length) }],
  rows: [none, { ...ari, y: [7.7, 12.0], lo: 8.75, hi: 10.75 }, { ...ari, y: [12.0, 15.9], lo: 12.55, hi: 14.55 }, { ...ari, y: [15.9, 19.6], lo: 16.45, hi: 18.4 }, { ...bare, y: [19.6, 24.8], w: 1.8, lo: 20.35, hi: 22.3, sash: [3, 2] }],
  members: [...set('Arion', 0), { is: 'cornice', y: [23.6, 24.8], d: 0.8, under: 'blocks', step: 1.0, roof: 'metal#747a79' }],
};

// ---------------------------------------------------------------- nos. 3 and 5

const pin = { ...bare, sash: [2, 3] as [number, number] }, pinMid = share([...PIN.axes.slice(0, 4), PIN.mid, ...PIN.axes.slice(4)], PIN.length);
const S3: FrontPlan = {
  house: 'r18269257', photos: ['commons:Wien 01 Spiegelgasse 03 a.jpg'], shop: -1, open: true, top: 26.0, wall: PIN.wall, trim: PIN.trim, sashes: PIN.sash,
  lines: [{ edges: [0, 1, 2, 3, 4], at: share(PIN.axes, PIN.length) }],
  rows: [none, { ...pin, y: [10.1, 14.75], w: 1.36, lo: 10.9, hi: 13.3, arch: true }, { ...pin, y: [14.75, 18.8], w: 1.24, lo: 15.35, hi: 17.45 }, { ...pin, y: [18.8, 21.6], at: pinMid, w: 1.12, lo: 19.25, hi: 20.65, sash: [2, 2] }, { ...pin, y: [21.6, 26.0], at: pinMid, w: 1.08, lo: 21.95, hi: 23.3, sash: [2, 2] }],
  members: [...set('Pinschof', 0), { is: 'cornice', y: [24.46, 26.0], d: 0.9, under: 'blocks', step: 0.62, roof: 'metal#67788a' }],
};

export const fronts: FrontPlan[] = [S25, S23, S21, S9, S11, S13, S10, S6, S4, S3];
export const pieces: Pieces = { ...upper, ...middle, ...north };
