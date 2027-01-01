import type { Pt2 } from '../../types';
import { bays, corinthian, joints, lines, pilaster, quoins } from './eastKit';
import { offset, Part, type Mat, type V3, type Win } from './iconicKit';
import { scroll } from './palaceKit';

/**
 * Austrian Academy of Sciences in the assembly hall of the old university (Jean Nicolas Jadot, 1753–1755).
 * Square front from Commons "Öaw-akademie-d-w-wien-und-jesuitenkirche…", its depth and vases from the 2025 orthophoto.
 */

const WHITE = '#efede7';
const WALL = 'plaster#e9e6dd';
const LINE = 'plaster#bdb9ae';
const SOCLE = '#d6d2c8';
const FRAME = '#f5f3ee';
const PANE = '#46545d';
const GATE = '#26292a';
const DOOR = '#2c3a34';
const TILE = 'tile#b3674b';
const SLATE = 'seam#717c78';
const OAK = '#a5582b';

const FOOT = 0.2;
const F1 = 7;
const F2 = 15.6;
const EAVE = 18.3;

/** south front on the Bäckerstraße, west front, north front on the Sonnenfelsgasse; the square front runs from S1 to N0 */
const S0: Pt2 = [472.1, -327.9];
const S1: Pt2 = [530, -293.1];
const N0: Pt2 = [544.1, -315.9];
const N1: Pt2 = [489.1, -349.8];

/** roof planes [x, z, height] from the city's building model */
const ROOF: V3[][] = [
  [[511.61, -310.84, 28.62], [517.23, -307.27, 28.62], [524.27, -318.45, 28.62], [518.66, -322.01, 28.62]],
  [[524.27, -318.45, 26.03], [517.23, -307.27, 26.03], [511.61, -310.84, 26.03], [508.94, -306.61, 26.03], [515.51, -302.44, 26.03], [528.96, -323.77, 26.03], [527.57, -324.65, 26.03], [527.24, -324.86, 26.03], [526.02, -325.62, 26.03], [525.69, -325.83, 26.03], [522.39, -327.92, 26.03], [518.66, -322.01, 26.03]],
  [[479.38, -329.44, 25.82], [478.25, -335.48, 18.8], [473.13, -328.81, 18.8], [472.93, -328.97, 18.41], [472.35, -328.22, 18.41], [472.21, -328.19, 18.27], [472.12, -328.08, 18.27]],
  [[484.7, -336.36, 25.82], [482.83, -341.45, 18.79], [478.67, -336.03, 18.8]],
  [[502.39, -329.98, 18.19], [504.93, -334.12, 25.82], [489.93, -343.17, 25.82], [483.25, -341.99, 18.79], [483.01, -341.68, 18.19]],
  [[489.93, -343.17, 25.82], [488.7, -349.28, 18.61], [488.16, -348.59, 18.61], [488.26, -348.52, 18.79], [483.25, -341.99, 18.79]],
  [[472.18, -327.83, 18.01], [472.31, -327.77, 18.03], [472.44, -327.8, 18.17], [473.42, -327.18, 18.15], [492.02, -316.05, 18.27], [493.32, -315.26, 18.27], [495.91, -319.47, 25.82], [495.05, -319.98, 25.82], [479.38, -329.44, 25.82], [472.12, -328.08, 18.29]],
  [[504.93, -334.12, 25.82], [507.29, -337.95, 18.76], [494.93, -345.83, 18.19], [490.19, -348.86, 17.97], [490.24, -348.98, 17.77], [489.06, -349.75, 17.69], [488.86, -349.49, 18.19], [488.7, -349.28, 18.61], [489.93, -343.17, 25.82]],
  [[500.37, -326.9, 25.82], [500.45, -326.85, 25.82], [500.98, -327.7, 23.74], [502.39, -329.98, 18.19], [483.01, -341.68, 18.19], [482.83, -341.45, 18.79], [484.7, -336.36, 25.82]],
  [[498.11, -323.96, 18.19], [498.52, -323.71, 18.19], [500.45, -326.85, 25.82], [500.37, -326.9, 25.82], [484.7, -336.36, 25.82], [478.67, -336.03, 18.8], [478.49, -335.8, 18.19]],
  [[495.05, -319.98, 25.82], [495.91, -319.47, 25.82], [498.52, -323.71, 18.19], [498.11, -323.96, 18.19], [478.49, -335.8, 18.19], [478.25, -335.48, 18.8], [479.38, -329.44, 25.82]],
  [[494.81, -314.24, 18.9], [496.76, -313.06, 18.9], [497.58, -312.57, 18.91], [497.47, -312.38, 18.61], [497.7, -312.24, 18.61], [497.55, -311.9, 18.1], [499.62, -310.64, 18.09], [501.89, -309.26, 18.09], [503.96, -308.01, 18.09], [504.16, -308.36, 18.65], [504.41, -308.22, 18.66], [504.52, -308.38, 18.93], [505.34, -307.87, 18.91], [507.3, -306.66, 18.89], [508.84, -305.72, 18.87], [508.92, -305.82, 19.05], [509.07, -305.72, 19.05], [509.43, -306.3, 19.98], [508.94, -306.61, 19.99], [511.31, -310.36, 26.09], [496.01, -319.63, 26.09], [493.32, -315.26, 19.04], [493.26, -315.16, 18.88]],
  [[511.31, -310.36, 26.09], [511.61, -310.84, 26.14], [515.51, -317.01, 26.69], [500.24, -326.49, 26.69], [496.01, -319.63, 26.09]],
  [[515.51, -317.01, 26.69], [518.66, -322.01, 26.24], [519.71, -323.67, 26.09], [504.47, -333.36, 26.09], [500.24, -326.49, 26.69]],
  [[519.82, -305.2, 25.74], [519.53, -308.82, 23.74], [517.96, -306.33, 25.74]],
  [[521.81, -303.99, 25.74], [523.4, -306.54, 23.62], [519.82, -305.2, 25.74]],
  [[525.57, -314.32, 25.74], [528.1, -318.34, 25.74], [526.92, -319.09, 24.44], [526.27, -319.5, 23.73], [523.74, -315.48, 23.74]],
  [[527.5, -313.09, 23.62], [530.02, -317.12, 23.62], [529.27, -317.59, 24.44], [528.1, -318.34, 25.74], [525.57, -314.32, 25.74]],
  [[530.49, -298.75, 19.84], [538.57, -311.67, 19.84], [536.8, -312.8, 23.69], [534.28, -308.78, 23.69], [531.34, -304.08, 23.69], [530.16, -302.18, 23.69], [528.68, -299.83, 23.69]],
  [[532.7, -297.39, 19.84], [533.24, -298.27, 19.84], [535.99, -302.92, 19.84], [537.38, -305.18, 19.84], [540.17, -309.73, 19.84], [540.29, -309.68, 19.84], [540.69, -310.33, 19.84], [539.76, -310.92, 19.84], [538.57, -311.67, 19.84], [530.49, -298.75, 19.84]],
  [[538.57, -311.67, 21.68], [539.76, -310.92, 19.84], [540.69, -310.33, 18.39], [540.83, -310.55, 18.39], [541.06, -310.92, 18.4], [541.19, -311.13, 18.4], [542.74, -313.62, 18.41], [542.87, -313.84, 18.41], [543.1, -314.21, 18.41], [543.41, -314.71, 18.42], [543.69, -314.75, 18.13], [543.81, -314.96, 18.15], [543.77, -315.16, 18.33], [536.8, -312.8, 24.44]],
  [[515.1, -302.07, 14.59], [515.39, -302.52, 14.59], [509.43, -306.3, 14.59], [509.07, -305.72, 14.59]],
  [[526.09, -301.4, 25.06], [526.72, -301.02, 25.74], [528.23, -303.43, 25.74], [529.41, -305.31, 25.74], [532.35, -310.01, 25.74], [534.87, -314.03, 25.74], [533.68, -314.79, 24.44], [532.93, -315.26, 23.62], [530.41, -311.24, 23.62], [527.48, -306.54, 23.62], [527.24, -306.17, 23.62], [528.63, -305.29, 25.14], [527.69, -303.81, 25.13], [526.31, -304.68, 23.62], [524.76, -302.2, 23.62]],
  [[528.51, -299.93, 23.8], [528.68, -299.83, 23.62], [530.16, -302.18, 23.62], [531.34, -304.08, 23.62], [534.28, -308.78, 23.62], [536.8, -312.8, 23.62], [536.05, -313.28, 24.44], [534.87, -314.03, 25.74], [532.35, -310.01, 25.74], [529.41, -305.31, 25.74], [528.23, -303.43, 25.74], [526.72, -301.02, 25.74]],
  [[526.92, -319.09, 24.44], [528.1, -318.34, 24.44], [529.27, -317.59, 24.44], [530.02, -317.12, 24.44], [530.58, -316.76, 24.44], [531.48, -316.19, 24.44], [532.37, -315.62, 24.44], [532.93, -315.26, 24.44], [533.68, -314.79, 24.44], [534.87, -314.03, 24.44], [536.05, -313.28, 24.44], [536.8, -312.8, 24.44], [543.77, -315.16, 18.33], [543.53, -315.34, 18.31], [543.29, -315.29, 18.49], [542.27, -315.87, 18.56], [542.19, -315.78, 18.68], [541.26, -316.38, 18.67], [539.67, -317.39, 18.68], [535.8, -319.84, 18.68], [532.88, -321.7, 18.68], [529.06, -324.12, 18.68], [527.79, -324.93, 18.68], [527.57, -324.65, 19.06], [528.87, -323.82, 19.06], [528.96, -323.77, 19.06], [526.27, -319.5, 24.44]],
  [[519.09, -299.65, 22.06], [522.04, -297.86, 22.06], [528.7, -293.83, 22.06], [529.25, -293.39, 21.99], [524.76, -302.2, 25.74], [521.81, -303.99, 25.74], [519.82, -305.2, 25.74], [517.96, -306.33, 25.74], [515.51, -302.44, 22.44], [515.39, -302.52, 22.44], [515.1, -302.07, 22.06]],
  [[519.82, -305.2, 25.74], [521.45, -307.79, 25.74], [522.62, -309.63, 25.74], [525.57, -314.32, 25.74], [523.74, -315.48, 23.74], [520.78, -310.8, 23.74], [519.62, -308.97, 23.74], [519.53, -308.82, 23.74]],
  [[523.4, -306.54, 23.62], [524.56, -308.4, 23.62], [527.5, -313.09, 23.62], [525.57, -314.32, 25.74], [522.62, -309.63, 25.74], [521.45, -307.79, 25.74], [519.82, -305.2, 25.74]],
  [[524.76, -302.2, 23.62], [526.3, -304.67, 23.62], [523.71, -306.34, 23.62], [524.64, -307.82, 23.62], [527.24, -306.17, 23.62], [527.48, -306.54, 23.62], [526.02, -307.47, 23.62], [524.56, -308.4, 23.62], [523.4, -306.54, 23.62], [521.81, -303.99, 23.62]],
  [[527.48, -306.54, 23.62], [530.41, -311.24, 23.62], [532.93, -315.26, 23.62], [532.37, -315.62, 24.44], [531.48, -316.19, 25.74], [528.96, -312.17, 25.74], [526.02, -307.47, 25.74]],
  [[529.25, -293.39, 21.99], [529.66, -293.14, 21.78], [529.7, -292.82, 21.69], [529.9, -292.71, 21.59], [530.12, -292.76, 21.52], [530.28, -292.96, 21.51], [530.21, -293.23, 21.6], [530.48, -293.75, 21.62], [530.71, -294.13, 21.62], [530.83, -294.33, 21.62], [532.38, -296.85, 21.64], [532.51, -297.08, 21.64], [532.7, -297.39, 21.64], [530.49, -298.75, 22.79], [528.68, -299.83, 23.71], [528.51, -299.93, 23.8], [526.72, -301.02, 24.73], [526.09, -301.4, 25.06], [524.76, -302.2, 25.74]],
  [[526.02, -307.47, 25.74], [528.96, -312.17, 25.74], [531.48, -316.19, 25.74], [530.58, -316.76, 24.44], [530.02, -317.12, 23.62], [527.5, -313.09, 23.62], [524.56, -308.4, 23.62]],
  [[519.71, -323.67, 26.09], [522.39, -327.92, 19.46], [522.65, -327.75, 19.46], [525.69, -325.83, 19.45], [525.87, -326.16, 18.96], [522.86, -328.1, 18.93], [522.72, -328.19, 18.92], [521.21, -329.25, 18.82], [519.27, -330.48, 18.81], [518.43, -331, 18.83], [518.52, -331.17, 18.57], [518.29, -331.35, 18.54], [518.5, -331.62, 18.09], [516.45, -332.93, 18.08], [514.22, -334.34, 18.09], [512.15, -335.65, 18.1], [511.95, -335.34, 18.58], [511.73, -335.47, 18.59], [511.63, -335.32, 18.83], [510.8, -335.85, 18.82], [508.86, -337.11, 18.81], [507.37, -338.06, 18.8], [507.3, -337.94, 18.98], [504.47, -333.36, 26.09]],
];

function belt(p: Part, x0: number, x1: number, z: number) {
  p.run([[x0, z], [x1, z]], [[0.03, F1 - 0.75], [0.1, F1 - 0.7], [0.1, F1 - 0.45], [0.2, F1 - 0.3], [0.38, F1 - 0.12], [0.4, F1], [0, F1 + 0.06]], WHITE);
}

function entablature(p: Part, x0: number, x1: number, z: number) {
  p.run([[x0, z], [x1, z]], [[0.05, 13.65], [0.05, 13.9], [0.1, 13.92], [0.1, 14.2], [0.04, 14.24], [0.04, 14.8], [0.24, 14.95], [0.3, 15.15], [0.72, 15.28], [0.78, 15.5], [0, F2 + 0.05]], WHITE);
}

function eaves(p: Part, x0: number, x1: number, z: number) {
  p.run([[x0, z], [x1, z]], [[0.04, EAVE - 0.5], [0.12, EAVE - 0.42], [0.4, EAVE - 0.2], [0.44, EAVE - 0.02], [0, EAVE + 0.03]], WHITE);
}

/** grooved ground floor with a plinth and small cellar lights */
function rustic(p: Part, x0: number, x1: number, z: number, wins: Win[], cellars: number[]) {
  p.wall(WALL, x0, x1, FOOT, F1, wins, z, 0.55);
  joints(p, LINE, x0, x1, 1.35, F1 - 0.75, 0.52, z, wins.map((o) => ({ ...o, w: o.w - 0.2 })), 0.05);
  const stops = [x0, ...wins.filter((o) => o.lo < 1).flatMap((o) => [o.x - o.w / 2, o.x + o.w / 2]), x1];
  for (let i = 0; i < stops.length; i += 2) {
    p.box(SOCLE, stops[i], stops[i + 1], FOOT, 1.3, z, z + 0.12);
    p.box(SOCLE, stops[i], stops[i + 1], 1.3, 1.38, z, z + 0.17);
  }
  for (const x of cellars) {
    p.box(GATE, x - 0.24, x + 0.24, 0.4, 0.8, z + 0.12, z + 0.125);
    p.arc(GATE, x, 0.8, 0, 0.24, z + 0.12, z + 0.125, 0, Math.PI, 6);
  }
}

function atticWindow(p: Part, x: number, z: number): Win {
  const o: Win = { x, w: 1.2, lo: 16.05, hi: 17.6 };
  p.pane(o, z - 0.24, FRAME, 2, 2, 0.08, PANE);
  p.surround(WHITE, o, z, 0.15, 0.05, 0.1);
  return o;
}

/** n equal axes: arched windows below, tall windows under gables and bows in turn, low windows above the cornice */
function wing(p: Part, x0: number, x1: number, n: number) {
  const axes = bays(x0, x1, n);
  const low = axes.map((x): Win => ({ x, w: 1.55, lo: 1.75, hi: 5.7, arch: true }));
  rustic(p, x0, x1, 0, low, axes);
  for (const o of low) {
    p.pane(o, -0.5, FRAME, 3, 5, 0.07, PANE);
    p.box(WHITE, o.x - 0.85, o.x + 0.85, 1.6, 1.75, -0.4, 0.08);
  }
  belt(p, x0, x1, 0);
  const high = axes.map((x): Win => ({ x, w: 1.45, lo: 8, hi: 11.75 }));
  p.wall(WALL, x0, x1, F1, F2, high, 0);
  for (const [i, o] of high.entries()) {
    p.pane(o, -0.25, FRAME, 3, 6, 0.06, PANE);
    p.surround(WHITE, o, 0, 0.2, 0.1, 0.18);
    p.box(WHITE, o.x - 0.75, o.x + 0.75, 7.3, 7.7, 0, 0.06);
    for (const s of [-1, 1]) p.box(WHITE, o.x + s * 0.72 - 0.1, o.x + s * 0.72 + 0.1, 7.5, 7.82, 0, 0.18);
    p.hood(WHITE, o.x, 1.05, 12.4, 0, i % 2 ? 2 : 1, 0.5, 0.62);
    for (const s of [-1, 1]) p.box(WHITE, o.x + s * 0.98 - 0.09, o.x + s * 0.98 + 0.09, 11.6, 12.4, 0, 0.3);
  }
  entablature(p, x0, x1, 0);
  p.wall(WALL, x0, x1, F2, EAVE, axes.map((x) => atticWindow(p, x, -0.1)), -0.1);
  eaves(p, x0, x1, -0.1);
}

/** bay beside the portal: iron gate under a mask, window behind a balustrade */
function gateBay(p: Part, x0: number, x1: number, gate: boolean) {
  const x = (x0 + x1) / 2;
  const z = 0.15;
  const o: Win = { x, w: 2.1, lo: FOOT, hi: 5.5, arch: true };
  rustic(p, x0, x1, z, [o], []);
  p.flat(GATE, x - 1.05, x + 1.05, FOOT, 4.45, z - 0.5);
  p.arc(GATE, x, 4.45, 0, 1.05, z - 0.52, z - 0.5, 0, Math.PI, 8);
  if (gate) {
    p.railing('#3d4243', x - 1.05, x + 1.05, FOOT, 4.1, z - 0.42, 0.17, 0.045);
    p.box('#3d4243', x - 1.05, x + 1.05, 3.4, 3.5, z - 0.46, z - 0.38);
    for (const a of lines(0.3, Math.PI - 0.3, 6)) p.limb('#3d4243', [x, 4.4, z - 0.42], [x + Math.cos(a), 4.45 + Math.sin(a), z - 0.42], 0.025, 0.02, 3);
  }
  p.arc(WALL, x, 4.45, 1.05, 1.3, z, z + 0.06, 0, Math.PI, 10);
  belt(p, x0, x1, z);
  const u: Win = { x, w: 1.7, lo: F1 + 0.1, hi: 12 };
  p.wall(WALL, x0, x1, F1, F2, [u], z, 0.4);
  p.pane(u, z - 0.38, FRAME, 4, 7, 0.06, PANE);
  p.surround(WHITE, u, z, 0.32, 0.1, 0);
  p.balustrade(WHITE, x - 1.05, x + 1.05, F1 + 0.06, 1, z + 0.12, 0.3, 0.2);
  p.box(WHITE, x - 1.3, x + 1.3, 12.35, 12.6, z, z + 0.36);
  joints(p, LINE, x0, x1, F1 + 1.1, 13.4, 0.52, z, [{ ...u, w: 2.8, hi: 13.4 }], 0.05);
  entablature(p, x0, x1, z);
  p.wall(WALL, x0, x1, F2, EAVE, [atticWindow(p, x, 0)], 0);
  eaves(p, x0, x1, 0);
}

/** middle of the long fronts: portal under a balcony, three round-headed windows between pilasters, gable */
function portal(p: Part, x0: number, x1: number) {
  const z = 0.75;
  const x = (x0 + x1) / 2;
  const o: Win = { x, w: 2, lo: FOOT, hi: 5.3, arch: true };
  rustic(p, x0, x1, z, [o], []);
  p.pane(o, z - 0.5, DOOR, 2, 4, 0.16, '#37473f');
  p.arc(WALL, x, 4.3, 1, 1.25, z, z + 0.08, 0, Math.PI, 10);
  for (const s of [-1, 1]) {
    scroll(p, WHITE, x + s * 1.85, 3.95, 6.5, z, 1.4, 0.9);
  }
  belt(p, x0, x1, z);
  p.box(WHITE, x - 2.9, x + 2.9, 6.5, 6.75, z, z + 1.6);
  p.box(WHITE, x - 3.05, x + 3.05, 6.75, F1 + 0.05, z, z + 1.75);
  p.balustrade(WHITE, x - 2.1, x + 2.1, F1 + 0.05, 1, z + 1.5, 0.3, 0.22);
  for (const s of [-1, 1]) p.box(WHITE, Math.min(x + s * 2.1, x + s * 2.9), Math.max(x + s * 2.1, x + s * 2.9), F1 + 0.05, F1 + 1.05, z, z + 1.62);

  const axes = [x - 2.15, x, x + 2.15];
  const u = axes.map((c): Win => ({ x: c, w: 1.25, lo: F1 + 0.1, hi: 11.9, arch: true }));
  p.wall(WALL, x0, x1, F1, F2, u, z, 0.4);
  for (const q of u) {
    p.pane(q, z - 0.38, FRAME, 2, 5, 0.07, PANE);
    p.surround(WHITE, q, z, 0.17, 0.12, 0);
    for (const s of [-1, 1]) p.box(WHITE, q.x + s * 0.72 - 0.14, q.x + s * 0.72 + 0.14, 11.1, 11.3, z, z + 0.18);
  }
  for (const c of [x0 + 0.42, x - 1.075, x + 1.075, x1 - 0.42]) pilaster(p, WHITE, c, 0.52, F1 + 0.1, 13.65, z, 0.16, 'corinthian');
  p.run([[x0, 0], [x0, z], [x1, z], [x1, 0]], [[0.05, 13.65], [0.05, 13.9], [0.1, 13.92], [0.1, 14.2], [0.04, 14.24], [0.04, 14.8], [0.24, 14.95], [0.3, 15.15], [0.72, 15.28], [0.78, 15.5], [0, F2 + 0.05]], WHITE);
  const h = 1.75;
  p.prism(WALL, [[x0, F2], [x1, F2], [x, F2 + h]], 0, z - 0.05);
  for (const s of [-1, 1]) {
    const e = x + s * ((x1 - x0) / 2 + 0.7);
    const r: Pt2[] = [[e, F2], [e, F2 + 0.28], [x, F2 + h + 0.36], [x, F2 + h]];
    p.prism(WHITE, s > 0 ? r : r.reverse(), 0, z + 0.7);
  }
  p.wall(WALL, x0, x1, F2, EAVE, [], 0);
  eaves(p, x0, x1, 0);
}

/** long front; the wing on its left has `left` axes, the one on its right `right` axes */
function longFront(p: Part, l: number, c: number, left: number, right: number) {
  wing(p, 0, c - 9.05, left);
  gateBay(p, c - 9.05, c - 3.8, true);
  portal(p, c - 3.8, c + 3.8);
  gateBay(p, c + 3.8, c + 9.05, true);
  wing(p, c + 9.05, l, right);
  for (const [x, s] of [[0, 1], [l, -1]] as const) quoins(p, WHITE, x, s, F1 + 0.8, 13.6, 0, 0.6, 0.6, 0.52, 0.06);
  for (const x of [c - 9.05, c + 9.05]) {
    p.limb('#8b8e8a', [x, 1, 0.3], [x, EAVE - 0.4, 0.3], 0.07, 0.07, 5);
    p.lathe('#6d7f76', [[0.1, EAVE - 0.9], [0.24, EAVE - 0.55], [0.26, EAVE - 0.3]], x, 0.35, 6);
  }
}

/** storeys rising above the attic: plain wall with windows */
function plainStorey(p: Part, a: Pt2, b: Pt2, y0: number, y1: number, wins: Win[]) {
  p.on(a, b, (q, l) => {
    q.wall(WHITE, 0, l, y0, y1, wins, 0, 0.2);
    for (const o of wins) {
      q.pane(o, -0.18, FRAME, 2, 3, 0.07, PANE);
      q.surround(WHITE, o, 0, 0.12, 0.05, 0.1);
    }
    q.run([[0, 0], [l, 0]], [[0.03, y1 - 0.4], [0.3, y1 - 0.14], [0.32, y1], [0, y1 + 0.03]], WHITE);
  });
}

/** wall fountain in an arched niche */
function fountain(p: Part, x: number, z: number) {
  const d = 0.8;
  p.arc(WALL, x, 4.6, 1.3, 1.62, z, z + 0.08, 0, Math.PI, 12);
  p.flat('#dedad0', x - 1.3, x + 1.3, 1.6, 4.6, z - d);
  p.arc('#dedad0', x, 4.6, 0, 1.3, z - d - 0.02, z - d, 0, Math.PI, 12);
}

/** square front: fountains and gables at the ends, columns before the three middle axes */
function squareFront(p: Part, l: number) {
  const e = 6.6;
  const m = l / 2;
  const step = (l - 2 * e) / 3;
  const front = 0.35;
  const back = -1;
  const top = 19.4;
  const eagles = 21.1;
  for (const [x0, x1] of [[0, e], [l - e, l]]) {
    const x = (x0 + x1) / 2;
    rustic(p, x0, x1, front, [{ x, w: 2.6, lo: 1.6, hi: 5.9, arch: true }], []);
    fountain(p, x, front);
    belt(p, x0, x1, front);
    const o: Win = { x, w: 1.75, lo: 8.15, hi: 12 };
    p.wall(WALL, x0, x1, F1, F2, [o], front, 0.4);
    p.pane(o, front - 0.36, FRAME, 4, 6, 0.06, PANE);
    p.surround(WHITE, o, front, 0.24, 0.1, 0);
    p.balustrade(WHITE, x - 1.35, x + 1.35, F1 + 0.1, 0.95, front + 0.14, 0.3, 0.2);
    p.hood(WHITE, x, 1.6, 12.35, front, 0, 0.55);
    for (const s of [-1, 1]) {
      p.box(WHITE, x + s * 1.35 - 0.12, x + s * 1.35 + 0.12, 11.3, 12.4, front, front + 0.32);
      for (const d of [0.62, 1.55]) {
        const c = s < 0 ? x0 + d : x1 - d;
        p.box(WHITE, c - 0.44, c + 0.44, F1 + 0.1, 8.1, front, front + 0.2);
        pilaster(p, WHITE, c, 0.72, 8.1, 13.65, front, 0.16, 'corinthian');
        pilaster(p, WHITE, c, 0.6, F2 + 0.3, top - 0.35, front - 0.3, 0.14, 'ionic');
      }
    }
    entablature(p, x0, x1, front);
    p.wall(WALL, x0, x1, F2, top, [], front - 0.3, 0.3);
    const h = 1.85;
    p.prism(WALL, [[x0, F2], [x1, F2], [x, F2 + h]], front - 0.3, front + 0.05);
    for (const s of [-1, 1]) {
      const r: Pt2[] = [[x + s * (e / 2 + 0.7), F2], [x + s * (e / 2 + 0.7), F2 + 0.28], [x, F2 + h + 0.36], [x, F2 + h]];
      p.prism(WHITE, s > 0 ? r : r.reverse(), front - 0.3, front + 0.7);
    }
  }
  // middle: the wall lies back behind the columns
  const axes = bays(e, l - e, 3);
  const low = axes.map((x, i): Win => (i === 1 ? { x, w: 2.3, lo: FOOT, hi: 5.6, arch: true } : { x, w: 1.75, lo: 1.75, hi: 5.6, arch: true }));
  rustic(p, e, l - e, 0, low, []);
  low.forEach((o, i) => {
    if (i === 1) {
      p.pane({ ...o, lo: 4.3 }, -0.45, OAK, 4, 1, 0.1, '#51331f');
      p.box(OAK, o.x - 1.15, o.x + 1.15, 0.25, 4.35, -0.5, -0.4);
      for (const s of [-1, 1]) for (const [y0, y1] of [[0.6, 1.6], [1.9, 3.9]]) p.box('#bd6a37', o.x + s * 0.57 - 0.4, o.x + s * 0.57 + 0.4, y0, y1, -0.4, -0.35);
    } else p.pane(o, -0.45, FRAME, 4, 6, 0.06, PANE);
    p.arc(WALL, o.x, o.hi - o.w / 2, o.w / 2, o.w / 2 + 0.28, 0, 0.07, 0, Math.PI, 12);
  });
  belt(p, e, l - e, 0);
  const high = axes.map((x): Win => ({ x, w: 1.5, lo: 8.1, hi: 11.7 }));
  p.wall(WALL, e, l - e, F1, 13.65, high, back, 0.25);
  for (const x of [e, l - e]) p.box(WALL, x - 0.02, x + 0.02, F1, 13.65, back, front);
  p.quad(SOCLE, [e, F1 + 0.02, 0], [l - e, F1 + 0.02, 0], [l - e, F1 + 0.02, back], [e, F1 + 0.02, back]);
  p.quad('#cfcbc0', [e, 13.65, back], [l - e, 13.65, back], [l - e, 13.65, 0], [e, 13.65, 0], 0.7);
  high.forEach((o, i) => {
    p.pane(o, back - 0.22, FRAME, 3, 6, 0.06, PANE);
    p.surround(WHITE, o, back, 0.22, 0.12, 0);
    p.box(WHITE, o.x - 1.1, o.x + 1.1, 11.95, 12.3, back, back + 0.12);
    p.hood(WHITE, o.x, 1.2, 12.25, back, i === 1 ? 1 : 2, 0.5, 0.65);
    p.balustrade(WHITE, o.x - 1.35, o.x + 1.35, F1 + 0.06, 1, -0.2, 0.3, 0.22);
  });
  const cols = [e + 0.5, e + step - 0.48, e + step + 0.48, l - e - step - 0.48, l - e - step + 0.48, l - e - 0.5];
  for (const x of cols) {
    p.box(WHITE, x - 0.47, x + 0.47, F1, 8.1, -0.75, 0.12, true);
    corinthian(p, WHITE, x, -0.3, 8.1, 13.65, 0.31);
  }
  entablature(p, e, l - e, 0);
  const lights = axes.map((x): Win => ({ x, w: 1.4, lo: 16.7, hi: 18.2 }));
  p.wall(WALL, e, l - e, F2, top, lights, -0.35, 0.3);
  lights.forEach((o) => {
    p.pane(o, -0.6, FRAME, 2, 2, 0.08, PANE);
    p.surround(WHITE, o, -0.35, 0.18, 0.08, 0.12);
  });
  for (const x of [e + 0.55, e + step, l - e - step, l - e - 0.55]) {
    p.box(WHITE, x - 0.45, x + 0.45, F2, 16.3, -0.35, 0.4);
    for (const s of [-1, 1]) pilaster(p, WHITE, x + s * 0.72, 0.36, F2 + 0.1, top - 0.35, -0.35, 0.1, 'ionic');
  }
  for (const [x0, x1, z] of [[0, e, front - 0.3], [e, l - e, -0.35], [l - e, l, front - 0.3]]) {
    p.run([[x0, z], [x1, z]], [[0.05, top - 0.35], [0.15, top - 0.3], [0.5, top - 0.02], [0.55, top + 0.15], [-0.1, top + 0.2]], WHITE);
    p.box(WHITE, x0, x1, top + 0.15, 20.75, z - 0.6, z, true);
    p.box(WHITE, x0, x1, 20.75, 20.95, z - 0.7, z + 0.1, true);
  }
  p.box(WHITE, m - 3.5, m + 3.5, top + 0.2, eagles, -1, -0.15, true);
  p.box(WHITE, m - 3.65, m + 3.65, eagles, eagles + 0.2, -1.1, -0.02, true);
  p.text('#8d887c', 'FRANCISCVS · I · MARIA · THERESIA · AVGG', m, 20.45, 0.2, -0.14, 0);
  p.text('#8d887c', 'SCIENTIIS · ET · ARTIB · RESTITVT · POSVERVNT · MDCCLIII', m, 20.08, 0.15, -0.14, 0);
  for (const s of [-1, 1]) {
    for (const x of [0.6, 2, e - 1.9, e - 0.6]) p.urn(WHITE, s < 0 ? x : l - x, 20.95, front - 0.6, 1.6);
  }
  for (const [x, s] of [[0, 1], [l, -1]] as const) quoins(p, WHITE, x, s, F1 + 0.8, 13.6, front, 0.14, 0.14, 0.52, 0.02);
}

export function buildNeueAula(): Part {
  const p = new Part();
  p.on(S0, S1, (q, l) => longFront(q, l, l / 2, 7, 7));
  p.on(N0, N1, (q, l) => longFront(q, l, 33.8, 7, 6));
  p.on(N1, S0, (q, l) => {
    wing(q, 0, l, 8);
    for (const [x, s] of [[0, 1], [l, -1]] as const) quoins(q, WHITE, x, s, F1 + 0.8, 13.6, 0, 0.6, 0.6, 0.52, 0.06);
  });

  p.on(S1, N0, squareFront);

  // the core lies behind the loggia of the square front
  const back = (a: Pt2, b: Pt2): Pt2 => { const k = 1 / Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
  const ring = offset([S0, back(S1, S0), back(N0, N1), N1], -0.6, true);
  p.volume(ring, FOOT, EAVE - 0.1, SOCLE, WALL);
  const steep = (f: V3[], slope: number): Mat => (slope > 0.6 ? TILE : slope > 0.02 && slope < 0.2 ? SLATE : f[0][2] > 25 ? '#d8d4c6' : TILE);
  p.faces(ROOF, steep, 18.6, WHITE);

  // upper hall: raised block across the building, storey beside it towards the square
  const at = (t: number, out: number): Pt2 => {
    const k = Math.hypot(S1[0] - S0[0], S1[1] - S0[1]);
    const [u, v] = [(S1[0] - S0[0]) / k, (S1[1] - S0[1]) / k];
    return [S0[0] + u * t - v * out, S0[1] + v * t + u * out];
  };
  const tall = (x: number): Win => ({ x, w: 1.25, lo: 19.7, hi: 23.4, arch: true });
  plainStorey(p, at(42.5, -0.35), at(50.3, -0.35), EAVE, 26.1, [tall(2.5), tall(5.4)]);
  p.volume([at(42.5, -0.35), at(50.3, -0.35), at(50.3, -1), at(42.5, -1)], 26, 26.1, '#d8d4c6', null);
  plainStorey(p, at(50.3, -0.12), at(66, -0.12), EAVE, 22.1, bays(0, 13.4, 4).map((x): Win => ({ x, w: 1.15, lo: 19.3, hi: 21.1 })));
  p.on([526.9, -325.1], [522.4, -327.9], (q, l) => {
    const o = tall(l / 2);
    q.wall(WHITE, 0, l, EAVE, 26.1, [o], 0.05, 0.2);
    q.pane(o, -0.14, FRAME, 2, 3, 0.07, PANE);
  });
  p.on([508.94, -306.61], [515.51, -302.44], (q, l) => q.railing('#6b706e', 0.2, l - 0.2, 26.05, 1, -0.2, 0.3, 0.03));

  // rooflight strip on the flat roof, round-topped dormers in the tiles
  const mid = (a: Pt2, b: Pt2, t: number): Pt2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  p.on([505.9, -321.6], [513.8, -316.6], (q, l) => {
    q.box('#dfe2df', 0, l, 26.4, 27.5, -1, 1, true);
    for (const x of bays(0, l, 5)) q.box('glass#5c6b72', x - 0.7, x + 0.7, 27.5, 27.56, -0.75, 0.75);
    for (const x of [1.4, 5.8]) q.lathe('#4c5154', [[0.3, 27.56], [0.3, 28], [0, 28.05]], x, 0, 8);
  });
  for (const [a, b, s] of [[[498.7, -315.9], [508.6, -309.8], 1], [[510.6, -332.6], [520.4, -326.4], -1]] as Array<[Pt2, Pt2, number]>)
    for (const t of [0.05, 0.36, 0.66, 0.96]) {
      const c = mid(a, b, t);
      const q = new Part();
      q.arc(TILE, 0, 21.8, 0.55, 0.75, -1.6, 0.6, 0, Math.PI, 8);
      q.box(WHITE, -0.62, 0.62, 20.7, 21.8, -0.8, 0.55);
      q.pane({ x: 0, w: 1, lo: 21, hi: 22.35, arch: true }, 0.58, FRAME, 2, 0, 0.07, PANE);
      p.add(q, c[0], 0, c[1], s > 0 ? -0.545 : Math.PI - 0.545);
    }
  // chimneys and lifts between the ridges of the western part
  for (const [x, z] of [[487.5, -336.8], [485.2, -333.3], [490.6, -330.8]] as Pt2[]) p.chimney(x, z, 19, 23.4, 3.2, 0.9, -0.54, '#e4e0d6');
  p.volume([[492.9, -335.4], [496.4, -333.3], [494.6, -330.4], [491.1, -332.5]], 18.5, 22.6, 'glass#9aa8ac', '#dfe0db');
  return p;
}
