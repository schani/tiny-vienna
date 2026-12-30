import { type FrontMember, type FrontPlan, type FrontRow, GOLD, type Pieces, spot } from '../plan';
import {
  anchorGate, bandWindows, beadArches, bellDormers, canopy, darkShops, earedHoods, facets, flushWall, flutedColumns, fruitPanels, giltAwnings, grilles, ground, helvetia, keyBelt, lisenes, loggias, mansard, museumGate, plasterFields,
  type PlainStorey, redHeads, shutters, slantDormers, stoneGrid, sunkFields, tavern, terraces, whiteTop,
} from './hoherMarktPieces';

/** Hoher Markt, house by house after photographs; how the plans are written: ../README.md */
export const pieces: Pieces = {};
const shares = (long: number, xs: number[]): number[] => xs.map((x) => x / long);

// ---------------------------------------------------------------- Ankerhof
/** window axes in metres: on the square, on Judengasse, on Bauernmarkt */
const LH = 31.71, XH = [3.35, 7.55, 11.75, 15.95, 20.1, 24.25, 28.4];
const LJ = 39.0, XJ = [2.6, 6.2, 9.85, 13.5, 17.15, 20.8, 24.45, 28.1, 31.6, 36.45];
const LB = 20.14, XB = [2.55, 6.6, 10.1, 13.6, 17.2];
const STONE = '#cbc6bc', TRIM = '#d0cbc1', PATINA = 'metal#5e6f5c';
/** the storeys as they are beside the great order: wide windows without arches, pairs of small ones on top */
const plainJ = (rich: number): Record<string, Partial<FrontRow> | null> => {
  const others = (n: number, f: FrontRow['bays']): FrontRow['bays'] => Object.fromEntries([...Array(n).keys()].filter((i) => i !== rich).map((i) => [i, Object.values(f!)[0]]));
  const n = rich ? 10 : 5;
  return {
    1: { bays: others(n, { 0: { w: 1.7 } }) },
    2: { bays: others(n, { 0: { arch: false, lo: 10.45, hi: 13.6, w: 1.75, frame: 0.12, sash: [2, 3] } }) },
    3: { bays: others(n, { 0: { sill: true } }) },
    4: { bays: others(n, { 0: { sill: true, apron: 'panel' } }) },
    5: { bays: others(n, { 0: { arch: false, hi: 25.3, w: 1.95, post: 0.5 } }) },
  };
};
const ankerRows: FrontRow[] = [
  { y: [-1, -0.9], at: [] },
  { y: [5.2, 8.6], w: 1.75, lo: 6.1, hi: 8.15, frame: 0.14, sill: true, sash: [2, 0], face: 'joints', course: 0.75, len: 1.5 },
  { y: [8.6, 14.6], w: 1.65, lo: 10.45, hi: 13.75, arch: true, frame: 0.1, sash: [2, 3], face: 'joints', course: 0.75, len: 1.5 },
  { y: [14.6, 18.7], w: 1.5, lo: 15.55, hi: 17.85, frame: 0.1, sash: [2, 0] },
  { y: [18.7, 22.95], w: 1.5, lo: 19.55, hi: 21.75, frame: 0.1, sash: [2, 0] },
  { y: [22.95, 28.4], w: 1.9, lo: 23.75, hi: 25.45, arch: true, parts: 2, post: 0.46, frame: 0.07, sill: true, sash: [1, 0] },
];
/** the two short walls at the back, towards the Fischhof */
const LF = 6.67, XF = [1.57, 4.9], LY = 5.52;
const ankerCornice: FrontMember[] = [
  { is: 'belt', y: [8.55, 8.74], d: 0.16, m: TRIM }, { is: 'belt', y: [9.3, 9.48], d: 0.14, m: TRIM }, { is: 'belt', y: [10.28, 10.46], d: 0.2, m: TRIM },
  { is: 'belt', y: [26.35, 26.62], d: 0.24, m: TRIM }, { is: 'belt', y: [28.2, 28.72], d: 0.28, teeth: true, m: TRIM },
  { is: 'cornice', y: [28.7, 30.3], d: 1.05, under: 'blocks', step: 1.5, m: TRIM, roof: 'metal#6b5a4c' },
];
const ANKERHOF: FrontPlan = {
  house: 'context-780', reveal: 0.2, photos: ['pmx:516be64c-fc6c-4b24-83e9-f77fe22d3a2c', 'pmx:9c006182-072a-4e72-ade8-88121c0a9f17', 'pmx:2fd1fca5-9408-4e66-87aa-ad11ee839e2a'],
  shop: -1, open: true, bare: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], top: 30.3, wall: STONE, trim: TRIM, rough: '#c4bfb4', sashes: 'sash#e2e0da',
  lines: [
    { edges: [0, 1, 2], at: shares(LJ, XJ), rows: plainJ(9) },
    { edges: [3, 4, 5, 6, 7], at: shares(LH, XH) },
    { edges: [8, 9], at: [], rows: { 1: null, 2: null, 3: null, 4: null, 5: null } },
    { edges: [10], at: shares(LB, XB), rows: plainJ(0) },
    { edges: [11], at: [], rows: { 1: null, 2: null, 3: null, 4: null, 5: null } },
    { edges: [12], at: shares(LF, XF), rows: { 1: { w: 1.85, sash: [3, 1] }, 2: { w: 1.85, sash: [3, 2] }, 5: null } },
  ],
  rows: ankerRows,
  members: [
    ...ankerCornice.map((m): FrontMember => ({ ...m, line: 'y' in m && Array.isArray(m.y) && m.y[0] > 26 ? [0, 1, 2, 3] : [0, 1, 2, 3, 4, 5] })), { is: 'belt', y: [26.2, 26.36], d: 0.1, line: [4, 5], m: TRIM }, { is: 'belt', y: [14.62, 15.2], d: 0.12, line: [4, 5], m: TRIM }, { is: 'cornice', y: [27.5, 28.4], d: 0.75, under: 'none', line: [4, 5], m: TRIM, roof: 'metal#77857c' }, { is: 'piece', name: 'hoherMarktGarage', line: 5, at: -1, y: 0 }, { is: 'piece', name: 'hoherMarktYard', line: 4, at: -1, y: 0 },
    ...[0, 1, 2, 3].flatMap((line): FrontMember[] => [{ is: 'piece', name: `hoherMarktGround${line}`, line, at: -1, y: 0 }, { is: 'piece', name: `hoherMarktKey${line}`, line, at: -1, y: 14.62 }]),
    { is: 'pilaster', line: 1, at: [spot(shares(LH, XH), 1.0 / LH), spot(shares(LH, XH), 30.72 / LH)], w: 1.35, y: [15.32, 26.35], d: 0.2, order: 'plain' },
    { is: 'piece', name: 'hoherMarktColumns', line: 1, at: -1, y: 0 }, { is: 'piece', name: 'hoherMarktAnkerDress', line: 1, at: -1, y: 0 },
    { is: 'piece', name: 'hoherMarktGate', line: 1, at: 3, y: 0 },
    { is: 'text', line: 1, s: 'LEBENSVERSICHERUNG', at: 0.62, y: 27.2, h: 0.58, m: GOLD }, { is: 'text', line: 1, s: 'HELVETIA', at: 3, y: 27.08, h: 0.86, m: GOLD }, { is: 'text', line: 1, s: 'ELEMENTARVERSICHERUNG', at: 5.3, y: 27.2, h: 0.58, m: GOLD },
    { is: 'piece', name: 'hoherMarktHelvetia', line: 1, at: 5, y: 4.95 },
    { is: 'awning', line: 1, over: [-0.72, 2.28], y: 5.45, awning: { m: '#b9ad9c', d: 2.5, drop: 1.9, valance: 0.3, s: 'JOMA', ink: '#e9e4da', on: 'slope' } },
    { is: 'piece', name: 'hoherMarktMansard', line: 1, at: -1, y: 0 }, { is: 'piece', name: 'hoherMarktDormers', line: 1, at: -1, y: 0 }, { is: 'piece', name: 'hoherMarktSlants', line: 0, at: -1, y: 0 },
  ],
};
// Fischhof: gate of the garage with ribs and a high dark panel, beside it a glazed door; some blinds of the storey over the frieze are down
pieces.hoherMarktGarage = (p) => {
  p.wall(STONE, 0, LF, 0, 5.2, [{ x: XF[0], w: 2.6, lo: 0.02, hi: 4.55 }, { x: XF[1], w: 1.75, lo: 0.02, hi: 4.55 }], 0, 0.35); for (const [a, b] of [[0, XF[0] - 1.48], [XF[0] + 1.48, XF[1] - 1.06], [XF[1] + 1.06, LF]]) p.box('#a7a298', a, b, 0, 0.7, 0, 0.03);
  p.box('#45494d', XF[0] - 1.3, XF[0] + 1.3, 2.85, 4.55, -0.33, -0.27, true); p.box('sash#3c4044', XF[0] - 1.3, XF[0] + 1.3, 0.02, 2.85, -0.35, -0.3); p.detail(0.03, () => { for (let y = 0.1; y < 2.8; y += 0.23) p.box('sash#51565a', XF[0] - 1.28, XF[0] + 1.28, y, y + 0.17, -0.3, -0.285); }); p.box('sash#d8d4c4', XF[0] - 0.75, XF[0] - 0.1, 2.95, 3.12, -0.27, -0.26); p.box('sash#cfcabb', XF[0] - 0.18, XF[0] + 0.18, 1.35, 1.65, -0.285, -0.275);
  p.box('#45494d', XF[1] - 0.875, XF[1] + 0.875, 2.6, 4.55, -0.33, -0.27, true); p.pane({ x: XF[1], w: 1.75, lo: 0.02, hi: 2.6 }, -0.3, 'sash#3c4044', 3, 2, 0.06, '#565d61'); for (const x of XF) { const h = x === XF[0] ? 1.3 : 0.875; for (const s of [-1, 1]) p.box(TRIM, x + s * (h + 0.09) - 0.09, x + s * (h + 0.09) + 0.09, 0, 4.72, 0, 0.05, true); p.box(TRIM, x - h - 0.18, x + h + 0.18, 4.55, 4.72, 0, 0.07, true); p.box('#c4c0b6', x - 0.72, x + 0.72, 15.6, 17.82, -0.2, -0.16, true); }
};
pieces.hoherMarktYard = (p) => { p.wall(STONE, 0, LY, 0, 5.2, [], 0, 0.1); p.box('#a7a298', 0, LY, 0, 0.7, 0, 0.03); };
const doors = (xs: number[], w = 2.7): Array<[number, number, number]> => xs.map((x) => [x, w, 4.6]);
const H = [0, 1, 2, 4, 5, 6].map((i) => XH[i]);
pieces.hoherMarktGround1 = (p, at) => {
  ground(0, LH, 5.2, [...doors(H.slice(0, 3)), [XH[3], 3.0, 5.2], ...doors(H.slice(3))], STONE)(p, at);
  tavern(doors(H.slice(0, 3)), 'sash#3a2c23')(p, at); redHeads(doors(H.slice(3)), '#9fc0b0')(p, at);
};
pieces.hoherMarktGround0 = (p, at) => { ground(0, LJ, 5.2, doors(XJ, 2.3), STONE)(p, at); tavern(doors(XJ.slice(6), 2.3), 'sash#3a2c23')(p, at); redHeads(doors(XJ.slice(0, 6), 2.3), '#a9a59c')(p, at); };
pieces.hoherMarktGround2 = ground(0, 1.34, 5.2, [], STONE);
pieces.hoherMarktGround3 = (p, at) => { ground(0, LB, 5.2, doors(XB, 2.3), STONE)(p, at); redHeads(doors(XB, 2.3), '#a9a59c')(p, at); };
[LJ, LH, 1.34, LB].forEach((l, i) => { pieces[`hoherMarktKey${i}`] = keyBelt(i === 0 ? 34.0 : 0, i === 3 ? 5.0 : l, 14.62, 0.62, 0.24, TRIM); });
pieces.hoherMarktColumns = flutedColumns([0, 1, 2, 3, 4, 5].map((i) => (XH[i] + XH[i + 1]) / 2), 0.55, 15.32, 26.36, TRIM);
pieces.hoherMarktAnkerDress = (p, at) => {
  earedHoods(H, 0.875, 5.75, 8.02, TRIM)(p, at);
  beadArches(XH, 1.2, 10.46, 12.72, TRIM)(p, at);
  sunkFields(XH, 0.95, 17.98, 19.2, TRIM)(p, at);
  fruitPanels(XH, 0.86, 22.12, 22.92, TRIM)(p, at);
  for (const x of XH) if (x !== XH[3]) { p.box('#a7a298', x - 1.08, x + 1.08, 9.48, 10.28, 0, 0.012); p.balustrade(TRIM, x - 1.08, x + 1.08, 9.48, 0.8, 0.06, 0.27, 0.16); }
};
pieces.hoherMarktGate = anchorGate(2.85, 1.0, '#a2968a', 'iron#2a2c2b', '#b3aba0');
pieces.hoherMarktHelvetia = helvetia;
// the roof model has a flatter slope than the photographs; this one covers it
pieces.hoherMarktMansard = mansard([[-3.43, -38.85], [-2.82, -26.36], [-1.63, -12.31], [0, 0], [31.71, 0], [32.98, -0.41], [33.01, -20.56]], 30.3, 36.3, 2.1, 6.2, 'tile#4e545c', PATINA);
pieces.hoherMarktDormers = bellDormers(XH.slice(1, 6).map((x) => [x, 31.25]), 0.1, 1.5, PATINA);
pieces.hoherMarktSlants = slantDormers(XJ.slice(0, 9).map((x) => [x, 31.6]), 0.3, PATINA);

// ---------------------------------------------------------------- the row of 1950, 6 to 9 and Judengasse 1
/** one long front in three records: 24 axes, two stacks of loggias of three axes each; metres from the left end of the row */
const STEP = 2.92, FOOT = 4.55, FLOOR = 2.965, floorY = (k: number) => 7.5 + FLOOR * (k - 1), EAVE = 25.3;
const CREAM = '#cdc8bd', WHITE = 'sash#e6e4de', stacks: Array<[number, number]> = [[4, 6], [17, 19]];
/** a piece of the row from `start`, `long` metres */
const part = (house: string, name: string, start: number, long: number, edges: number[], side?: { edges: number[]; long: number; n: number }): FrontPlan => {
  const all = Array.from({ length: 24 }, (_, i) => i).filter((i) => (i + 0.5) * STEP > start && (i + 0.5) * STEP < start + long), xs = all.map((i) => (i + 0.5) * STEP - start), at = shares(long, xs);
  const bay = (i: number) => stacks.find(([a, b]) => i >= a && i <= b);
  const cut = stacks.map(([a, b]): [number, number] => [Math.max(0, a * STEP + 0.12 - start), Math.min(long, (b + 1) * STEP - 0.12 - start)]).filter(([a, b]) => b > a);
  const upper = (k: number): FrontRow => ({
    y: [k ? floorY(k) : FOOT, k < 6 ? floorY(k + 1) : EAVE], w: 1.12, lo: k ? floorY(k) + 0.62 : 5.3, hi: k ? floorY(k) + 2.42 : 7.05, frame: 0, sill: true, sash: [2, 0],
    bays: Object.fromEntries(all.flatMap((i, j) => { const s = bay(i); return !s ? [] : [[j, !k || i === s[0] + 1 ? null : { w: i === s[0] ? 1.9 : 1.1, lo: floorY(k) + 0.06, hi: floorY(k) + 2.3, sill: false }]]; })),
  });
  const rows = [0, 1, 2, 3, 4, 5, 6].map(upper), names = ['Low', 'Loggias', 'Grilles', 'Terraces', 'Canopy'].map((n) => `hoherMarkt${name}${n}`);
  pieces[names[0]] = (p, o) => cut.forEach(([a, b]) => flushWall(a, b, FOOT, floorY(1) - 0.02, all.filter(bay).map((i): [number, number, number, number] => [(i + 0.5) * STEP - start, 1.12, 5.3, 7.05]).filter(([x]) => x > a && x < b), CREAM, WHITE)(p, o));
  pieces[names[1]] = (p, o) => cut.forEach(([a, b]) => { const mid = stacks.map(([s]) => (s + 1.45) * STEP - start).find((x) => x > a && x < b) ?? 0; loggias(a, b, [1, 2, 3, 4, 5, 6].map(floorY), [a === 0, b === long], mid, CREAM, WHITE)(p, o); });
  const low = (us: number[], skip: number[]): Array<[number, number, number]> => us.flatMap((x, j) => skip.includes(j) ? [] : [0, 1, 2, 3, 4, 5, 6].map((k): [number, number, number] => [x, 1.12, k ? floorY(k) + 0.62 : 5.3]));
  pieces[names[2]] = grilles(low(xs, all.flatMap((i, j) => (bay(i) ? [j] : []))), 'sash#dedbd3');
  pieces[names[3]] = terraces(0, long, [EAVE, 28.0], 30.9, [-1.15, -2.5], ['sash#dcd9d1', 'sash#8fae8c'], '#beb8ab', STEP, [start ? 0 : 1.25, side ? 1.25 : 0], [false, !!side]);
  pieces[names[4]] = canopy(0, long + (side ? 1.6 : 0), 4.25, 2.0, '#c4b9a4', 'metal#5e635e');
  const members: FrontMember[] = names.map((n): FrontMember => ({ is: 'piece', name: n, line: 0, at: -1, y: 0 }));
  if (side) {
    const us = Array.from({ length: side.n }, (_, i) => ((i + 0.5) * side.long) / side.n);
    pieces[`hoherMarkt${name}SideGrilles`] = grilles(low(us, []), 'sash#dedbd3');
    pieces[`hoherMarkt${name}SideTop`] = terraces(0, side.long, [EAVE, 28.0], 30.9, [-1.15, -2.5], ['sash#dcd9d1', 'sash#8fae8c'], '#beb8ab', STEP, [1.25, 0], [true, false]);
    members.push({ is: 'piece', name: `hoherMarkt${name}SideGrilles`, line: 1, at: -1, y: 0 }, { is: 'piece', name: `hoherMarkt${name}SideTop`, line: 1, at: -1, y: 0 });
  }
  return {
    house, photos: ['commons:Hoher Markt Wien stitched a 20009 PD.jpg', 'pmx:4132d5a6-6856-4b4b-9d0b-0a288147ff95', 'pmx:9c006182-072a-4e72-ade8-88121c0a9f17'], shop: FOOT, top: EAVE, wall: CREAM, trim: '#b5b0a4', sashes: WHITE,
    lines: [{ edges, at, out: cut.map(([a, b]) => [spot(at, a / long), spot(at, b / long), -1.05]) }, ...(side ? [{ edges: side.edges, n: side.n, rows: Object.fromEntries(rows.map((_, k) => [k, { bays: {} }])) }] : [])],
    rows, members,
  };
};
const N9 = part('context-1703', 'North9', 0, 14.58, [10]), N8 = part('context-2700', 'North8', 14.58, 39.02, [0, 1]), J1 = part('context-44', 'North1', 53.6, 16.46, [3], { edges: [4], long: 15.43, n: 5 });
J1.members.push({ is: 'text', s: 'SCHNEIDER ATELIER', at: 3.6, y: 4.68, h: 0.52, z: 1.95, m: 'metal#a59c78' });

// ---------------------------------------------------------------- 3, the house of the Römermuseum
const L3 = 23.02, X3 = [0, 1, 2, 3, 4, 5, 6].map((i) => 1.72 + i * 3.263), Y3 = [0, 1, 2, 3, 4].map((k) => 7.3 + k * 3.6);
const N3: FrontPlan = {
  house: 'context-59', photos: ['commons:Wien 01 Hoher Markt a.jpg', 'commons:Hoher Markt Wien 20091006 001.JPG'], shop: 4.1, top: 25.3, base: '#aeada8', wall: '#b9b8b1', trim: '#c3c1b9', sashes: 'metal#a9975c',
  lines: [{ edges: [3], at: shares(L3, X3) }],
  rows: [{ y: [4.1, 7.3], w: 2.55, lo: 4.4, hi: 6.95, frame: 0, sill: false, sash: [1, 0], bays: { 0: null } }, ...Y3.map((y): FrontRow => ({ y: [y, y + 3.6], w: 1.62, lo: y + 0.82, hi: y + 2.77, frame: 0, sill: false, sash: [1, 0] }))],
  members: [
    { is: 'belt', y: [7.14, 7.3], d: 0.1, m: '#c3c1b9' }, { is: 'cornice', y: [25.0, 25.3], d: 0.4, under: 'none', m: '#b9b8b0', roof: 'metal#5c6660' },
    { is: 'piece', name: 'hoherMarktGrid', at: -1, y: 0 }, { is: 'piece', name: 'hoherMarktTop3', at: -1, y: 0 }, { is: 'piece', name: 'hoherMarktMuseum', at: -1, y: 0 }, { is: 'piece', name: 'hoherMarktBand3', at: -1, y: 0 },
  ],
};
pieces.hoherMarktGrid = stoneGrid(L3, X3, 1.24, Y3, 3.55, '#c5c3bb');
pieces.hoherMarktTop3 = whiteTop(0, L3, 25.3, 28.0, 1.9, X3, 0.78);
pieces.hoherMarktBand3 = (p, at) => { bandWindows(X3.slice(1).map((x) => [x, 2.55, 4.4, 6.95]), 'metal#55585a', 'metal#a08f58')(p, at); for (const x of X3.slice(1)) { p.box('#c5c3bb', x + 1.24, x + 2.02, 4.1, 7.2, 0, 0.07); if (x === X3[1]) p.box('#c5c3bb', x - 2.02, x - 1.24, 4.1, 7.2, 0, 0.07); } };
pieces.hoherMarktMuseum = museumGate(0.42, 3.05, 6.75);

// ---------------------------------------------------------------- 4
const L4 = 17.62, X4 = [1.75, 4.55, 7.3, 10.05, 12.8, 15.75], Y4 = [0, 1, 2, 3].map((k) => 7.4 + k * 3.65), FIELD = '#c3bba6';
/** only its front plane has storeys up to 22 m; what the records show above stands back and is drawn here */
const N4: FrontPlan = {
  house: 'context-118', photos: ['commons:Wien 01 Hoher Markt a.jpg'], shop: 4.2, top: 22.2, clear: 22.4, base: '#b5b1a8', wall: FIELD, trim: '#b5ad99', sashes: 'sash#e6e4dd',
  lines: [{ edges: [4], at: shares(L4, X4) }],
  rows: [{ y: [4.2, 7.2], w: 2.15, lo: 4.75, hi: 6.75, parts: 3, post: 0.08, frame: 0.05, sill: true, wall: '#b1ada4', trim: '#6b4f38', sashes: 'sash#6b4f38' }, ...Y4.map((y, k): FrontRow => ({ y: [k ? y : 7.2, k < 3 ? y + 3.65 : 21.75], w: 1.6, lo: y + 0.9, hi: y + 2.75, parts: 3, post: 0.05, frame: 0.04, sill: true, sash: [1, 0] }))],
  members: [
    { is: 'belt', y: [7.12, 7.3], d: 0.14, m: '#a39f96' }, { is: 'cornice', y: [21.75, 22.2], d: 0.75, under: 'none', m: '#c0b8a4', roof: 'metal#73786f' },
    { is: 'piece', name: 'hoherMarktFields4', at: -1, y: 0 }, { is: 'piece', name: 'hoherMarktShutters4', at: -1, y: 0 }, { is: 'piece', name: 'hoherMarktTop4', at: -1, y: 0 },
  ],
};
pieces.hoherMarktFields4 = plasterFields(L4, [...X4.slice(0, 5).map((x, i) => (x + X4[i + 1]) / 2), 0.35, L4 - 0.35], Y4.flatMap((y) => [y + 0.78, y + 2.88]), 7.3, 21.75, '#a59d89');
pieces.hoherMarktShutters4 = shutters(([[1, 1, 1], [1, 2, 0.55], [2, 0, 1], [2, 1, 1], [2, 2, 1], [2, 3, 0.4], [3, 2, 1], [4, 1, 1], [4, 2, 1], [4, 3, 1], [5, 1, 1], [5, 3, 0.3], [0, 0, 0.35]] as Array<[number, number, number]>).map(([i, k, t]) => [X4[i], 1.6, Y4[k] + 0.9, Y4[k] + 2.75, t]), '#5e4a3c');
pieces.hoherMarktTop4 = terraces(0, L4, [21.95, 25.0], 27.9, [-1.25, -2.5], ['metal#a3a59d', 'metal#8d9a90'], FIELD, 3.5, [0, 0]);

// ---------------------------------------------------------------- 5, on the corner of Tuchlauben
const L5 = 23.14, X5 = [2.0, 5.5, 9.0, 13.66, 17.16, 20.66], T5 = 21.66, GREY5 = '#aea79d', WHITE5 = '#d0ccc4', SEAM5 = '#938c83';
const storeys5: PlainStorey[] = [{ lo: 5.55, hi: 7.75, hood: 8.45, panel: [4.7, 5.4] }, { lo: 10.05, hi: 12.2, hood: 12.95, panel: [9.12, 9.92] }, { lo: 14.05, hi: 15.55 }, { lo: 17.35, hi: 18.85 }];
const belts5: Array<[number, number, number]> = [[4.55, 4.7, 0.1], [5.4, 5.55, 0.12], [8.8, 9.1, 0.22], [9.92, 10.05, 0.1], [13.3, 13.45, 0.1], [16.45, 16.8, 0.18], [19.55, 20.3, 0.5]];
const N5: FrontPlan = {
  house: 'context-365', photos: ['commons:Hoher Markt Vienna Sept 2006 002.jpg', 'commons:Wien 01 Hoher Markt a.jpg', 'pmx:4132d5a6-6856-4b4b-9d0b-0a288147ff95'], shop: 4.55, top: 20.3, wall: GREY5, trim: WHITE5, rough: '#a8a197', sashes: 'sash#eceae4',
  lines: [{ edges: [13], at: shares(L5, X5) }, { edges: [14, 15, 0, 1, 2], at: [], out: [[-1, 0, -1.3]], rows: { 0: null, 1: null, 2: null, 3: null } }, { edges: [3], n: 7, pad: [2.1, 1.7] }],
  rows: storeys5.map((s, k): FrontRow => ({ y: [[4.55, 8.8, 13.3, 16.6][k], [8.8, 13.3, 16.6, 19.6][k]], w: 1.15, lo: s.lo, hi: s.hi, frame: 0.16, sill: true, head: s.hood ? 'slab' : 'none', frieze: s.hood ? s.hood - s.hi - 0.34 : 0, out: 0.26, sash: [2, s.hood ? 3 : 2], face: 'joints', course: 0.45, len: 1.5 })),
  members: [
    ...belts5.slice(0, 6).map(([a, b, d]): FrontMember => ({ is: 'belt', line: [0, 2], y: [a, b], d })), { is: 'cornice', line: [0, 2], y: [19.55, 20.3], d: 0.5, under: 'none', roof: 'metal#8a5a45' },
    { is: 'piece', name: 'hoherMarktRound5', line: 1, at: -1, y: 0 }, { is: 'piece', name: 'hoherMarktLisenes5', line: 0, at: -1, y: 0 }, { is: 'piece', name: 'hoherMarktLisenes5T', line: 2, at: -1, y: 0 },
  ],
};
pieces.hoherMarktRound5 = (p, at) => {
  const path: Array<[number, number]> = [[0.05, -0.12], [2.75, 0.62], [5.72, 0.86], [8.62, 0.5], [11.4, -0.2]];
  facets(path, 4.55, 19.6, 1.15, storeys5, belts5, GREY5, SEAM5, WHITE5, 'sash#eceae4')(p, at);
  p.run(path, [[0.5, 20.3], [0.42, 20.42], [-2.2, 21.9]], 'tile#8f5a45');
};
const spans5: Array<[number, number]> = [[5.6, 8.75], [10.1, 16.4], [16.85, 19.5]];
pieces.hoherMarktLisenes5 = (p, at) => { lisenes([L5 - 0.55, 11.33], 0.85, spans5, WHITE5, '#beb8ae')(p, at); for (const a of X5) for (const [u, v] of [[4.72, 5.38], [9.14, 9.9]]) p.box(WHITE5, a - 0.68, a + 0.68, u, v, 0, 0.04); };
pieces.hoherMarktLisenes5T = (p, at) => { lisenes([0.55], 0.85, spans5, WHITE5, '#beb8ae')(p, at); for (let i = 0; i < 7; i++) for (const [u, v] of [[4.72, 5.38], [9.14, 9.9]]) { const a = 2.1 + (i * (T5 - 3.8)) / 6; p.box(WHITE5, a - 0.68, a + 0.68, u, v, 0, 0.04); } };

// ---------------------------------------------------------------- Bauernmarkt 20 to 24, the second house of the Anker
const LS = 43.24, XS = Array.from({ length: 9 }, (_, i) => 4.6 + i * 4.36), LL = 22.85, XL = [3.4, 7.4, 11.4, 15.4, 19.4];
const high = (y: number) => 15.3 + (y - 15.3) * 1.085, PALE = '#d1cec6', PALET = '#d6d3cb', COPPER = 'metal#6d9a86';
const SCHENKER: FrontPlan = {
  house: 'context-133', photos: ['commons:Wien-Hoher Markt-04-Fiaker-2009-gje.jpg', 'pmx:2fd1fca5-9408-4e66-87aa-ad11ee839e2a', 'pmx:516be64c-fc6c-4b24-83e9-f77fe22d3a2c', 'pmx:9c006182-072a-4e72-ade8-88121c0a9f17'],
  shop: -1, open: true, bare: [0, 1], top: 31.7, wall: PALE, trim: PALET, rough: '#c9c6be', sashes: 'sash#e4e2dc',
  lines: [{ edges: [0], at: shares(LS, XS) }, { edges: [1], at: shares(LL, XL) }],
  rows: [
    { y: [-1, -0.9], at: [] },
    { y: [5.2, 8.6], w: 2.5, lo: 5.75, hi: 8.05, frame: 0, sill: false, sash: [4, 0] },
    { y: [8.6, 14.6], w: 1.75, lo: 10.45, hi: 13.75, arch: true, frame: 0.1, sash: [2, 3], face: 'joints', course: 0.75, len: 1.5 },
    { y: [14.6, high(18.7)], w: 2.15, lo: 15.75, hi: 18.05, parts: 3, post: 0.08, frame: 0.1, sill: true, sash: [1, 2] },
    { y: [high(18.7), high(22.95)], w: 2.15, lo: high(19.6), hi: high(21.75), parts: 3, post: 0.08, frame: 0.1, sill: true, sash: [1, 2] },
    { y: [high(22.95), 29.6], w: 2.1, lo: high(23.7), hi: high(25.5), arch: true, parts: 2, post: 0.34, frame: 0.08, sill: true, sash: [1, 0] },
  ],
  members: [
    { is: 'belt', y: [8.55, 8.74], d: 0.16 }, { is: 'belt', y: [10.28, 10.46], d: 0.2 }, { is: 'belt', y: [high(26.0), high(26.3)], d: 0.2 }, { is: 'belt', y: [29.3, 29.85], d: 0.28, teeth: true },
    { is: 'cornice', y: [29.85, 31.7], d: 1.05, under: 'blocks', step: 1.45, roof: 'metal#6f8f7f' },
    { is: 'pilaster', line: 0, at: [-0.62, 0.5, 1.5, 2.5, 3.5, 4.5, 5.5, 6.5, 7.5, spot(shares(LS, XS), 41.7 / LS)], w: 1.3, y: [15.32, high(26.0)], d: 0.14, order: 'plain' },
    { is: 'pilaster', line: 1, at: [spot(shares(LL, XL), 1.3 / LL), 0.5, 1.5, 2.5, 3.5, spot(shares(LL, XL), 21.5 / LL)], w: 1.2, y: [15.32, high(26.0)], d: 0.14, order: 'plain' },
    ...[0, 1].map((line): FrontMember => ({ is: 'piece', name: `hoherMarktSchenker${line}`, line, at: -1, y: 0 })),
    { is: 'piece', name: 'hoherMarktSchenkerRoof', line: 0, at: -1, y: 0 },
  ],
};
const dress = (long: number, xs: number[], gilt: boolean): Pieces[string] => (p, at) => {
  const holes = xs.map((x): [number, number, number] => [x, 2.6, 4.9]);
  ground(0, long, 5.2, holes, PALE)(p, at); darkShops(holes)(p, at); if (gilt) giltAwnings(xs, 1.25)(p, at);
  keyBelt(0, long, 14.62, 0.62, 0.24, PALET)(p, at); beadArches(xs, 1.25, 10.46, 12.72, PALET)(p, at); fruitPanels(xs, 0.9, high(22.15), high(22.95), PALET)(p, at); sunkFields(xs, 1.1, high(18.05), high(19.2), PALET)(p, at);
};
pieces.hoherMarktSchenker0 = dress(LS, XS, true); pieces.hoherMarktSchenker1 = dress(LL, XL, true);
pieces.hoherMarktSchenkerRoof = (p, at) => {
  mansard([[0, -11.4], [0, 0], [LS, 0], [43.35, -LL]], 31.7, 36.2, 1.9, 6.4, 'tile#5f5a5e', COPPER, 37.4)(p, at);
  bellDormers(XS.slice(0, 7).map((x) => [x, 32.5]), 0.1, 1.5, COPPER)(p, at); slantDormers(XS.slice(7).map((x) => [x, 32.8]), 0.3, COPPER)(p, at);
};

export const fronts: FrontPlan[] = [ANKERHOF, N9, N8, J1, N3, N4, N5, SCHENKER];
