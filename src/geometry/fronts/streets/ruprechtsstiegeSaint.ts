import earcut from 'earcut';
import type { Mat, Part, V3 } from '../../heroes/iconicKit';
import type { Pt } from './laneKit';

/**
 * Saint Rupert scratched into the plaster of the house beside the Ruprechtsstiege (C. M. May, 1956): bishop with crook, mitre and salt tub, boats on
 * both sides, a band and the name under him. Points were read off the frontal photograph (in its pixels, y down); X and Y turn them into metres on the wall.
 */
const X = (x: number): number => 0.086 + x / 333, Y = (y: number): number => 3.25 + (2575 - y) / 323;
const DARK = '#5f5f59', DEEP = '#4a4a45', MID = '#8c8476', FOLD = '#a1988a', LIGHT = '#b3a99a', PALE = '#c6bdad', RED = '#7b4536', BROWN = '#8a4b30', BAND = '#76716a';
const at = (o: Pt[]): Pt[] => o.map(([x, y]): Pt => [X(x), Y(y)]);
/** flat field of any outline */
const field = (g: Part, m: Mat, o: Pt[], z: number): void => {
  const p = at(o), t = earcut(p.flat());
  for (let i = 0; i < t.length; i += 3) { const [a, b, c] = [p[t[i]], p[t[i + 1]], p[t[i + 2]]], s = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); const v = (s > 0 ? [a, b, c] : [a, c, b]).map(([x, y]): V3 => [x, y, z]) as [V3, V3, V3]; g.tri(m, ...v); }
};
/** scratched line of even width */
const line = (g: Part, m: Mat, o: Pt[], w: number, z: number, closed = false): void => {
  const p = at(o), h = w / 666; if (closed) p.push(p[0]);
  for (let i = 0; i + 1 < p.length; i++) { const [a, b] = [p[i], p[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, [u, v] = [((b[0] - a[0]) / l) * h, ((b[1] - a[1]) / l) * h]; g.quad(m, [a[0] - u + v, a[1] - v - u, z], [b[0] + u + v, b[1] + v - u, z], [b[0] + u - v, b[1] + v + u, z], [a[0] - u - v, a[1] - v + u, z]); }
};
const ring = (x: number, y: number, r: number, n = 20, a0 = 0, a1 = Math.PI * 2): Pt[] => Array.from({ length: n + (a1 - a0 < 6.2 ? 1 : 0) }, (_, i): Pt => { const a = a0 + ((a1 - a0) * i) / n; return [x + r * Math.cos(a), y + r * Math.sin(a)]; });
const rect = (a: number, b: number, c: number, d: number): Pt[] => [[a, c], [b, c], [b, d], [a, d]];
const [Z0, Z1, Z2, Z3, Z4] = [0.004, 0.009, 0.014, 0.019, 0.024];
const L = 1360;

const cope = (g: Part): void => {
  field(g, DARK, [[395, 650], [460, 628], [520, 640], [745, 640], [800, 632], [875, 655], [885, 850], [915, 940], [940, 1040], [962, 1170], [985, 1360], [1010, 1500], [1022, 1590], [1028, 1700], [1018, 1785], [985, 1840], [920, 1885], [850, 1915], [828, 1935], [820, 1965], [812, 2190], [466, 2190], [456, 1925], [430, 1885], [350, 1845], [290, 1810], [258, 1770], [250, 1690], [258, 1590], [280, 1380], [300, 1250], [320, 1100], [335, 970], [350, 905], [372, 870], [378, 780], [390, 690]], Z0);
  // folds
  for (const [a, b, c, d, y0, y1] of [[356, 372, 300, 332, 930, 1590], [388, 402, 344, 380, 925, 1585], [424, 440, 410, 442, 920, 1580], [866, 884, 852, 880, 955, 1590], [898, 912, 934, 968, 960, 1595]]) { field(g, MID, [[a, y0], [b, y0 - 6], [d, y1], [c, y1]], Z1); g.detail(0.05, () => field(g, FOLD, [[a + 4, y0 + 30], [a + 9, y0 + 30], [(c + d) / 2 + 4, y1], [c + 6, y1]], Z2)); }
  field(g, FOLD, [[400, 652], [455, 634], [455, 648], [416, 662], [410, 780], [398, 780]], Z1); field(g, FOLD, [[800, 640], [866, 660], [862, 792], [846, 780], [842, 678], [800, 655]], Z1);
  for (const o of [[[380, 860], [428, 795], [432, 806], [388, 872]], [[376, 890], [430, 850], [430, 862], [380, 900]]] as Pt[][]) field(g, MID, o, Z1);
  // hems with zigzag and round patches
  for (const [o, d] of [[[[288, 1600], [366, 1578], [450, 1582], [462, 1752], [274, 1770], [262, 1690]], [[276, 1634], [314, 1602], [358, 1634], [402, 1592], [446, 1630], [450, 1692], [440, 1722], [405, 1696], [372, 1738], [345, 1696], [306, 1738], [270, 1690]]], [[[836, 1585], [905, 1592], [945, 1590], [1000, 1604], [1016, 1712], [1006, 1786], [826, 1770]], [[848, 1640], [902, 1602], [944, 1634], [986, 1600], [1010, 1628], [1018, 1690], [985, 1732], [938, 1720], [904, 1760], [868, 1716], [842, 1740]]]] as Array<[Pt[], Pt[]]>) { field(g, PALE, o, Z1); field(g, DEEP, d, Z2); }
  for (const [x, y] of [[314, 1664], [402, 1658], [898, 1668], [976, 1680]]) field(g, MID, ring(x, y, 34, 14), Z3);
  for (const o of [[[308, 1746], [345, 1714], [370, 1742]], [[378, 1742], [405, 1714], [442, 1740]], [[846, 1762], [868, 1733], [894, 1764]], [[915, 1764], [938, 1738], [966, 1770]]] as Pt[][]) field(g, DEEP, o, Z2);
};

const gown = (g: Part): void => {
  field(g, FOLD, [[598, 738], [694, 738], [708, 792], [714, 980], [724, 1034], [776, 1070], [776, 1452], [820, 1455], [812, 2188], [512, 2188], [506, 1455], [498, 915], [514, 810], [560, 768]], Z1);
  // stole and the folds beside it
  field(g, LIGHT, [[588, 762], [652, 762], [652, 1286], [572, 1286], [574, 800]], Z2); for (const [x, w] of [[566, 9], [606, 5], [659, 9], [688, 7]]) line(g, MID, [[x, 800], [x - (x < 600 ? 4 : 0), 1284]], w, Z3);
  for (const [a, b, y0, y1, m] of [[524, 546, 960, 1290, LIGHT], [716, 742, 1120, 1300, LIGHT], [748, 764, 1100, 1300, MID], [786, 800, 1100, 1300, LIGHT], [812, 824, 1090, 1300, LIGHT]] as Array<[number, number, number, number, Mat]>) field(g, m, rect(a, b, y0, y1), Z2);
  line(g, DEEP, [[779, 1080], [779, 1300]], 5, Z3);
  // lower half
  field(g, MID, rect(512, 814, 1568, 2186), Z2); for (const [a, b, m] of [[532, 580, LIGHT], [664, 744, LIGHT], [590, 654, '#7f776a'], [752, 770, FOLD], [788, 804, FOLD]] as Array<[number, number, Mat]>) field(g, m, rect(a, b, 1572, 2182), Z3);
  g.detail(0.05, () => { for (const x of [686, 716, 738]) line(g, MID, [[x, 1590], [x + 4, 2170]], 4, Z4); });
  // bands across: monogram, crosses, fringe
  field(g, DEEP, rect(570, 686, 1290, 1312), Z2); field(g, LIGHT, rect(506, 820, 1316, 1442), Z2); field(g, FOLD, rect(566, 686, 1322, 1440), Z3); field(g, DEEP, rect(506, 820, 1446, 1466), Z2); field(g, LIGHT, rect(506, 820, 1470, 1506), Z2); field(g, BAND, rect(510, 820, 1510, 1554), Z3); field(g, DEEP, rect(510, 820, 1554, 1566), Z3);
  g.detail(0.05, () => { line(g, DARK, ring(618, 1378, 50, 22), 9, Z4, true); line(g, DARK, [[618, 1332], [618, 1424]], 8, Z4); for (const s of [-1, 1]) line(g, DARK, [[618 - 32, 1378 - s * 34], [618 + 32, 1378 + s * 34]], 7, Z4); line(g, DARK, ring(630, 1348, 12, 9), 6, Z4, true); line(g, DARK, ring(822, 1378, 42, 14, Math.PI / 2, Math.PI * 1.5), 8, Z4);
    for (const x of [532, 728]) for (const [u, v] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const k = x < 600 && u < 0 ? 0.8 : 1; field(g, DEEP, [[x - 5 * v - 0 * u, 1378 + 5 * u], [x + 32 * u * k - 14 * v, 1378 + 32 * v + 14 * u], [x + 32 * u * k + 14 * v, 1378 + 32 * v - 14 * u], [x + 5 * v, 1378 - 5 * u]], Z4); }
    for (const [a, n] of [[514, 5], [688, 8]]) for (let k = 0; k < n; k++) field(g, LIGHT, rect(a + k * 10, a + k * 10 + 6, 1442, 1474), Z3); for (const [a, b] of [[524, 540], [552, 572], [600, 628], [640, 700], [736, 752], [762, 774], [786, 806]]) field(g, FOLD, rect(a, b, 1514, 1550), Z4); });
};

const crook = (g: Part): void => {
  for (const [o, w] of [[[[474, 470], [482, 806]], 26], [[[486, 912], [503, 2196]], 20]] as Array<[Pt[], number]>) { line(g, RED, o, w, Z4); line(g, PALE, o, 7, 0.028); }
  field(g, MID, [[455, 318], [494, 318], [490, 476], [458, 476]], Z1); line(g, RED, [[474, 345], [474, 462]], 9, Z2); for (const y of [322, 338, 470]) line(g, FOLD, [[450, y], [497, y]], 9, Z2);
  field(g, MID, [[424, 224], [452, 188], [480, 190], [510, 204], [510, 230], [490, 234], [496, 276], [486, 318], [456, 318], [450, 272], [428, 250]], Z1); field(g, FOLD, [[440, 220], [470, 196], [482, 250], [474, 300], [462, 300], [462, 262]], Z2);
  line(g, RED, ring(463, 128, 70, 26, -2.6, 2.1), 14, Z2); line(g, DARK, ring(463, 128, 58, 24, -2.6, 2.1), 9, Z2); line(g, RED, [[402, 90], [394, 130], [404, 180], [436, 222]], 16, Z2); line(g, PALE, [[412, 96], [406, 134], [416, 176], [446, 212]], 7, Z3);
  g.detail(0.05, () => { field(g, RED, ring(460, 126, 12, 9), Z3); for (let k = 0; k < 7; k++) { const a = (k * Math.PI * 2) / 7; field(g, DARK, ring(460 + 24 * Math.cos(a), 126 + 24 * Math.sin(a), 11, 9), Z3); } });
};

const head = (g: Part): void => {
  field(g, DARK, [[535, 438], [735, 438], [738, 488], [715, 528], [735, 574], [726, 620], [702, 660], [640, 678], [574, 662], [545, 622], [532, 570], [555, 530], [527, 482]], Z1);
  field(g, FOLD, [[560, 446], [710, 446], [712, 496], [700, 556], [560, 556], [554, 498]], Z2); field(g, PALE, [[632, 538], [690, 552], [724, 594], [726, 626], [704, 598], [632, 562], [566, 598], [545, 626], [546, 592], [578, 552]], Z3); field(g, MID, [[588, 584], [632, 566], [686, 586], [692, 645], [640, 668], [588, 652]], Z3);
  field(g, PALE, [[624, 452], [642, 452], [654, 520], [642, 536], [616, 532], [611, 518]], Z3);
  g.detail(0.05, () => { for (const s of [-1, 1]) { const m = (x: number): number => 633 + s * x; line(g, DARK, [[m(10), 474], [m(26), 456], [m(72), 462], [m(84), 474]], 8, Z4); field(g, PALE, ring(m(44), 478, 16, 10).map(([x, y]): Pt => [x, 478 + (y - 478) * 0.65]), Z3); field(g, DEEP, ring(m(43), 478, 7, 8), Z4); line(g, DARK, [[m(62), 494], [m(46), 512], [m(58), 532]], 6, Z4); for (const k of [0, 1, 2]) line(g, LIGHT, [[m(62 + k * 12), 590 + k * 4], [m(70 + k * 9), 622], [m(56 + k * 13), 654 - k * 8]], 6, Z4); } line(g, DEEP, [[608, 556], [656, 556]], 6, Z4); });
  // mitre
  const M: Pt[] = [[632, 140], [662, 166], [702, 236], [768, 348], [742, 444], [528, 440], [497, 344], [560, 230], [604, 160]], inner = (k: number): Pt[] => M.map(([x, y]): Pt => [632 + (x - 632) * k, 330 + (y - 330) * k]);
  field(g, DARK, M, Z2); field(g, PALE, inner(0.9), Z3); field(g, RED, inner(0.84), Z4); field(g, FOLD, inner(0.77), 0.028); line(g, RED, [[542, 427], [730, 430]], 9, 0.03); line(g, PALE, [[540, 416], [734, 418]], 6, 0.03);
  g.detail(0.05, () => { const z = 0.033; field(g, RED, rect(624, 642, 216, 276), z); field(g, RED, rect(588, 680, 260, 274), z); field(g, PALE, ring(632, 292, 12, 9), 0.036); field(g, PALE, [[620, 304], [644, 304], [652, 344], [644, 370], [656, 400], [610, 400], [620, 366], [612, 344]], 0.036); field(g, LIGHT, [[618, 316], [600, 262], [606, 250], [626, 300]], 0.036); field(g, LIGHT, [[646, 316], [664, 262], [658, 250], [638, 300]], 0.036); line(g, PALE, [[616, 312], [596, 300]], 8, 0.036); line(g, PALE, [[648, 316], [674, 312]], 8, 0.036); for (const x of [571, 696]) { field(g, DARK, rect(x - 23, x + 23, 365, 380), z); field(g, DARK, rect(x - 8, x + 8, 350, 395), z); field(g, PALE, rect(x - 14, x + 14, 369, 376), 0.036); field(g, PALE, rect(x - 4, x + 4, 358, 387), 0.036); } });
  // collar and clasp
  for (const [o, c] of [[[[512, 598], [540, 624], [546, 658], [506, 668], [488, 632]], [514, 636]], [[[754, 588], [796, 604], [792, 642], [766, 666], [732, 642]], [762, 630]]] as Array<[Pt[], Pt]>) { field(g, DARK, o, Z2); field(g, RED, o.map(([x, y]): Pt => [c[0] + (x - c[0]) * 0.8, c[1] + (y - c[1]) * 0.8]), Z3); field(g, PALE, o.map(([x, y]): Pt => [c[0] + (x - c[0]) * 0.52, c[1] + (y - c[1]) * 0.52]), Z4); }
  field(g, DARK, rect(504, 758, 680, 736), Z2); field(g, PALE, rect(512, 750, 687, 729), Z3); for (const x of [530, 580, 684, 734]) field(g, RED, rect(x - 5, x + 5, 689, 727), Z4); for (const x of [556, 709]) { field(g, DEEP, rect(x - 9, x + 9, 704, 712), Z4); field(g, DEEP, rect(x - 4, x + 4, 698, 718), Z4); }
};

const hands = (g: Part): void => {
  field(g, DARK, [[434, 812], [476, 798], [514, 814], [516, 904], [482, 922], [444, 904], [424, 862]], 0.028); field(g, LIGHT, [[440, 818], [476, 805], [508, 818], [510, 898], [482, 914], [450, 898], [432, 860]], 0.032);
  g.detail(0.05, () => { for (const [a, b, c] of [[838, 846, 848], [862, 868, 872], [886, 888, 894]]) line(g, MID, [[452, a], [484, b], [508, c]], 6, 0.036); });
  // salt tub with two hoops, held from below
  field(g, DARK, [[696, 776], [716, 796], [846, 796], [868, 782], [866, 846], [846, 986], [716, 986], [698, 846]], Z2); field(g, FOLD, [[704, 788], [718, 804], [846, 804], [860, 794], [858, 846], [838, 976], [724, 976], [706, 846]], Z3);
  for (const [a, b] of [[738, 744], [790, 788], [822, 812]]) field(g, LIGHT, [[a - 10, 850], [a + 12, 850], [b + 10, 944], [b - 8, 944]], Z4); field(g, PALE, [[704, 832], [860, 832], [858, 848], [706, 848]], Z4); field(g, PALE, [[720, 944], [846, 944], [843, 960], [722, 960]], Z4); field(g, '#8d7a68', [[724, 962], [842, 962], [840, 976], [725, 976]], Z4);
  field(g, DARK, [[712, 986], [738, 978], [836, 978], [864, 996], [854, 1086], [802, 1092], [726, 1046], [710, 1014]], 0.028); field(g, LIGHT, [[718, 992], [740, 985], [834, 985], [857, 1000], [847, 1078], [804, 1084], [731, 1040], [717, 1012]], 0.032);
  g.detail(0.05, () => { for (const o of [[[722, 1004], [780, 1010], [826, 1024]], [[728, 1026], [782, 1034], [822, 1046]], [[744, 1046], [792, 1056], [818, 1064]]] as Pt[][]) line(g, MID, o, 6, 0.036); });
};

/** rower: body, two arms, a pole */
const rower = (g: Part, x: number, y: number, s: number, pole: Pt): void => { line(g, DARK, [[x, y], [x - s * 14, y + 34], [x - s * 4, y + 58]], 11, Z1); field(g, DARK, ring(x + s * 5, y - 8, 7, 8), Z1); line(g, DARK, [[x, y + 8], [x + s * 18, y + 18]], 6, Z1); line(g, RED, [[x + s * 10, y - 6], pole], 5, Z1); };
const boats = (g: Part): void => {
  field(g, BAND, rect(112, 1162, L + 842, L + 944), Z0); g.detail(0.05, () => { for (let k = 0; k < 13; k++) { const x = 124 + k * 80 + (k % 3) * 17; field(g, k % 2 ? '#7f7a72' : '#6d6861', rect(x, x + 30 + (k % 4) * 9, L + 846, L + 940), Z1); } });
  field(g, MID, [[75, L + 726], [182, L + 792], [466, L + 795], [466, L + 778], [330, L + 782], [215, L + 780]], Z0); field(g, RED, [[75, L + 726], [150, L + 742], [270, L + 772], [240, L + 776], [150, L + 757]], Z1); field(g, DARK, [[290, L + 764], [366, L + 762], [366, L + 776], [300, L + 777]], Z1); field(g, DARK, [[336, L + 780], [466, L + 778], [466, L + 794], [326, L + 792]], Z1);
  for (const y of [735, 750, 766, 805, 818]) line(g, DARK, [[y > 800 ? 112 : 370, L + y], [466, L + y]], y > 800 ? 7 : 9, Z1); line(g, RED, [[369, L + 755], [369, L + 696], [402, L + 698], [394, L + 709], [402, L + 720], [369, L + 720]], 6, Z1);
  field(g, MID, [[814, L + 784], [966, L + 794], [1200, L + 750], [1200, L + 760], [1078, L + 797], [814, L + 803]], Z0); field(g, DARK, [[814, L + 786], [966, L + 795], [940, L + 802], [814, L + 803]], Z1); line(g, RED, [[930, L + 770], [1060, L + 772], [1200, L + 752]], 9, Z1); for (const y of [735, 750, 766]) line(g, DARK, [[814, L + y], [836, L + y]], 9, Z1); for (const y of [806, 820]) line(g, DARK, [[814, L + y], [1146, L + y - 2]], 7, Z1);
  field(g, DARK, [[850, L + 745], [876, L + 745], [882, L + 780], [844, L + 780]], Z1); rower(g, 258, L + 718, 1, [290, L + 704]); rower(g, 978, L + 716, -1, [938, L + 776]); rower(g, 1010, L + 716, -1, [1020, L + 796]); rower(g, 1122, L + 704, -1, [1106, L + 798]);
};
const words = (g: Part): void => {
  const C: Array<[string, number]> = [['S', 148], ['T', 252], ['R', 380], ['U', 485], ['P', 604], ['R', 704], ['E', 806], ['C', 905], ['H', 1014], ['T', 1143]]; for (const [s, x] of C) g.text(BROWN, s, X(x), Y(L + 1080), 0.4, Z1, 0, 6.4, true); line(g, BROWN, [[280, L + 1018], [308, L + 1018]], 5, Z1); line(g, BROWN, [[294, L + 1002], [294, L + 1034]], 5, Z1);
  g.detail(0.04, () => { g.text(BROWN, 'C', X(594), Y(L + 1108), 0.055, Z1, 0, 6.4); g.text(BROWN, 'M', X(666), Y(L + 1108), 0.055, Z1, 0, 6.4); g.text(BROWN, 'MAY', X(624), Y(L + 1134), 0.055, Z1, 0, 6.4); });
};
export const saint = (g: Part): void => { cope(g); gown(g); crook(g); head(g); hands(g); boats(g); words(g); };
