import type { V3 } from '../lib/math.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { cable, plate, skin, turned } from '../ornament.ts';
import { letter } from '../letters.ts';
import { SIDES, TAU, type V2 } from './park-lib.ts';
import { onlyNear } from './rest-lib.ts';

/** Weather house in the Rathauspark: signs of the zodiac in mosaic by Maria Biljan-Bilger, instruments behind glass under a wide roof */
const K = '#2b2524', VI = '#8d7391', GR = '#4f8a63', TU = '#3a9cc0', BR = '#73593f', BL = '#3550b4', RE = '#c22b38', YE = '#deb41f', GY = '#74767d', DB = '#51434a', WH = '#e6e2d8', LB = '#7fc0d4';
const W = 0.76, Y0 = 0.2, HM = 0.72;
/** point of the photograph on the face: x across, y up */
type Map = (p: V2) => V2;
const slanted = (x0: number, x1: number, t0: number, t1: number, b0: number, b1: number): Map => ([px, py]) => { const u = (px - x0) / (x1 - x0), t = t0 + (t1 - t0) * u, b = b0 + (b1 - b0) * u; return [(u - 0.5) * W, Y0 + ((b - py) / (b - t)) * HM]; };
function painter(s: Sculpt, M: Map) {
  const z = W / 2, F = (m: string) => ({ m, front: null });
  const fill = (m: string, p: V2[], l = 2) => plate(s, p.map(M), z - 0.002, z + l * 0.0022, F(m));
  const line = (p: V2[], w = 0.016, m = K, l = 3) => { const q = p.map(M), n = q.length, side = (e: number) => q.map((a, i): V2 => { const b = q[Math.max(0, i - 1)], c = q[Math.min(n - 1, i + 1)], dx = c[0] - b[0], dy = c[1] - b[1], L = Math.hypot(dx, dy) || 1; return [a[0] - (dy / L) * w * 0.5 * e, a[1] + (dx / L) * w * 0.5 * e]; }); plate(s, [...side(1), ...side(-1).reverse()], z - 0.002, z + l * 0.0022, F(m)); };
  const disc = (m: string, c: V2, r: number, l = 3) => { const q = M(c); plate(s, Array.from({ length: 14 }, (_, i): V2 => { const a = (i / 14) * TAU; return [q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r]; }), z - 0.002, z + l * 0.0022, F(m)); };
  const loop = (p: V2[], w?: number, m?: string) => line([...p, p[0]], w, m);
  return { fill, line, disc, loop };
}
/** white joints between the stones, staggered from row to row */
function joints(s: Sculpt, x0: number, x1: number, y0: number, y1: number, z: number, d = 0.03, m = '#b5aca2') {
  const P: V3[] = [], T: number[] = [], w = 0.0014, quad = (a: number, b: number, c: number, e: number) => { const i = P.length; P.push([a, c, z], [b, c, z], [b, e, z], [a, e, z]); T.push(i, i + 1, i + 2, i, i + 2, i + 3); };
  const n = Math.round((y1 - y0) / d); for (let r = 0; r <= n; r++) { const y = y0 + ((y1 - y0) * r) / n; quad(x0, x1, y - w, y + w); if (r < n) for (let x = x0 + d * (0.3 + 0.5 * ((r * 7) % 5) * 0.2); x < x1; x += d * (0.85 + 0.3 * (((r * 13 + Math.round(x * 97)) % 7) / 7))) quad(x - w, x + w, y, y + (y1 - y0) / n); }
  onlyNear(s, () => skin(s, P, T, { m, front: null }));
}
const front: Map = ([x, y]) => [((x - 382) / 615) * W, Y0 + ((742 - y) / 602) * HM];
function capricornAndFish(s: Sculpt) {
  const { fill, line, disc, loop } = painter(s, front);
  fill(VI, [[75, 140], [432, 140], [432, 464], [75, 464]], 1); fill(GR, [[75, 470], [432, 470], [432, 742], [75, 742]], 1); fill(TU, [[444, 140], [690, 140], [690, 742], [444, 742]], 1); line([[438, 140], [438, 742]], 0.017); line([[75, 467], [432, 467]], 0.016);
  // goat
  const back: V2[] = [[200, 180], [210, 240], [250, 282], [310, 307], [370, 320], [405, 314], [424, 332]]; line(back, 0.044); line(back, 0.02, BR, 4);
  fill(BR, [[108, 292], [140, 246], [186, 236], [207, 258], [190, 302], [166, 330], [140, 352], [114, 332]]); loop([[108, 292], [140, 246], [186, 236], [207, 258], [190, 302], [166, 330], [140, 352], [114, 332]], 0.013); disc(WH, [165, 262], 0.012, 4); disc(K, [165, 262], 0.006, 5); line([[120, 306], [150, 322]], 0.008, WH, 4);
  line([[142, 236], [132, 200], [147, 168], [182, 156], [202, 166]], 0.017); line([[168, 238], [160, 206], [186, 180], [226, 172], [248, 192]], 0.017);
  fill(BL, [[212, 300], [250, 322], [330, 346], [390, 360], [390, 390], [330, 398], [270, 384], [236, 386], [218, 350]]); line([[186, 300], [196, 350], [192, 400], [166, 452]], 0.018); line([[212, 300], [220, 360], [236, 392], [300, 404], [390, 396], [414, 362], [424, 332]], 0.013);
  for (const l of [[[192, 398], [202, 440], [180, 457]], [[236, 396], [247, 436], [240, 458]], [[310, 404], [296, 436], [320, 457]], [[390, 398], [384, 430], [350, 426], [330, 455]], [[402, 394], [410, 438], [429, 455]]] as V2[][]) line(l, 0.015);
  line([[430, 290], [371, 215], [338, 180]], 0.012); line([[300, 205], [322, 248], [348, 244], [371, 215], [402, 186], [396, 152], [370, 156]], 0.012);
  // two fishes, head to tail
  const f1: V2[] = [[145, 548], [210, 506], [290, 488], [360, 491], [408, 515], [425, 538], [395, 565], [320, 582], [240, 580], [180, 565]], f2: V2[] = [[80, 642], [130, 606], [210, 597], [290, 605], [350, 630], [372, 648], [330, 680], [260, 703], [180, 705], [110, 680]];
  fill('#8c8578', f1); fill('#7d766c', f2); [BR, GY, BL, GY, BR].forEach((m, i) => { fill(m, [[214 + i * 21, 516], [229 + i * 21, 513], [222 + i * 21, 572], [207 + i * 21, 570]], 3); fill(i % 2 ? GY : BR, [[252 + i * 20, 612], [266 + i * 20, 616], [262 + i * 16, 688], [250 + i * 16, 692]], 3); }); fill(BL, [[205, 694], [224, 642], [246, 696]], 3); loop(f1); loop(f2);
  for (const c of [[345, 527], [178, 642]] as V2[]) { disc(K, c, 0.037, 4); disc(WH, c, 0.026, 5); disc(GR, c, 0.017, 6); disc(RE, c, 0.009, 7); }
  loop([[145, 548], [86, 500], [100, 548], [80, 602]], 0.014); loop([[372, 648], [430, 604], [418, 648], [430, 692]], 0.014);
  // sun-headed creature with the tail of a fish
  fill(GY, [[480, 332], [520, 312], [560, 346], [602, 312], [640, 316], [668, 346], [672, 420], [640, 500], [602, 560], [555, 606], [510, 550], [478, 480], [465, 400]]); fill(RE, [[545, 402], [546, 456], [602, 470], [642, 482], [625, 522], [590, 566], [555, 592], [520, 550], [490, 480], [502, 450]], 3); fill(BL, [[590, 450], [656, 404], [656, 470]], 3); fill(VI, [[482, 340], [520, 330], [530, 380], [500, 440], [474, 420]], 3);
  loop([[480, 332], [520, 312], [560, 346], [602, 312], [640, 316], [668, 346], [672, 420], [640, 500], [602, 560], [555, 606], [510, 550], [478, 480], [465, 400]], 0.017);
  for (let i = 0; i < 15; i++) { const a = -0.72 + (i / 14) * (Math.PI + 1.44), c = Math.cos(a), d = -Math.sin(a); line([[572 + c * 58, 232 + d * 56], [572 + c * 98, 232 + d * 92]], 0.012); } disc(K, [572, 232], 0.062, 3); disc('#8d8394', [572, 232], 0.05, 4); for (const x of [555, 594]) { disc(WH, [x, 224], 0.012, 5); disc(K, [x, 224], 0.006, 6); } line([[575, 215], [566, 246], [580, 250]], 0.006, K, 5); line([[556, 262], [574, 268], [592, 260]], 0.007, RE, 5); line([[566, 285], [566, 330]], 0.02);
  line([[448, 288], [500, 350], [590, 440]], 0.012); line([[590, 446], [660, 400]], 0.011); line([[640, 484], [690, 562]], 0.014);
  fill(BL, [[450, 684], [520, 650], [552, 612], [560, 650], [520, 684]], 2); fill(VI, [[556, 612], [602, 650], [688, 722], [630, 688], [575, 658]], 2); line([[555, 606], [520, 650], [447, 682], [520, 690], [575, 656], [632, 688], [689, 728], [602, 650], [555, 606]], 0.014);
}
function ramTwinsLion(s: Sculpt) {
  const { fill, line, disc, loop } = painter(s, slanted(2108, 2446, 235, 178, 778, 652));
  fill(DB, [[2108, 235], [2326, 198], [2326, 462], [2108, 500]], 1); fill(YE, [[2332, 197], [2446, 178], [2446, 424], [2332, 460]], 1); fill('#4a3b36', [[2108, 505], [2446, 432], [2446, 652], [2108, 778]], 1); line([[2329, 198], [2329, 462]], 0.014); line([[2108, 502], [2446, 430]], 0.016);
  // ram
  for (const [c, r] of [[[2146, 262], 0.05], [[2214, 262], 0.07]] as [V2, number][]) { disc(K, c, r, 2); disc('#a77f95', c, r * 0.78, 3); disc(K, c, r * 0.45, 4); disc('#a77f95', c, r * 0.25, 5); }
  fill(BR, [[2150, 345], [2176, 300], [2200, 305], [2198, 350], [2170, 392], [2152, 378]]); loop([[2150, 345], [2176, 300], [2200, 305], [2198, 350], [2170, 392], [2152, 378]], 0.012); disc(WH, [2180, 325], 0.011, 5);
  fill('#4d9a4f', [[2205, 322], [2290, 302], [2314, 332], [2304, 402], [2216, 420], [2200, 370]]); loop([[2205, 322], [2290, 302], [2314, 332], [2304, 402], [2216, 420], [2200, 370]], 0.018); for (const x of [2212, 2236, 2284, 2304]) line([[x, 412], [x - 6, 445], [x + 5, 470]], 0.014);
  // twins
  for (const [c, m] of [[[2372, 222], '#c0504a'], [[2408, 214], '#b7a98f']] as [V2, string][]) { disc(K, c, 0.043, 2); disc(m, c, 0.031, 3); disc(K, [c[0] - 5, c[1] - 4], 0.006, 4); disc(K, [c[0] + 6, c[1] - 5], 0.006, 4); }
  fill(K, [[2342, 345], [2374, 262], [2392, 340]], 3); fill('#4d9a4f', [[2392, 334], [2416, 256], [2440, 322]], 3); fill(LB, [[2412, 250], [2442, 220], [2442, 300]], 2); fill(LB, [[2348, 436], [2364, 348], [2394, 428]], 3); fill(RE, [[2398, 426], [2404, 342], [2440, 408]], 3); line([[2342, 345], [2374, 262], [2392, 340], [2416, 256], [2440, 322]], 0.009, K, 4); line([[2346, 300], [2374, 285], [2410, 278], [2442, 262]], 0.009, K, 4);
  // lion
  fill(GY, [[2262, 532], [2330, 480], [2382, 498], [2364, 600], [2272, 642]]); fill('#6a5470', [[2386, 528], [2430, 584], [2392, 640]], 3); line([[2248, 524], [2330, 470], [2400, 486], [2434, 560], [2436, 640]], 0.016); line([[2272, 642], [2262, 690], [2242, 712]], 0.014); line([[2364, 600], [2352, 650], [2368, 672]], 0.014); line([[2434, 560], [2400, 620], [2406, 656]], 0.012);
  fill('#5d4a3e', [[2116, 560], [2150, 520], [2210, 512], [2256, 540], [2264, 620], [2236, 690], [2180, 728], [2130, 700], [2112, 630]], 3); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, c = Math.cos(a), d = Math.sin(a); line([[2186 + c * 44, 612 + d * 66], [2186 + c * 78, 616 + d * 106]], 0.01, K, 4); }
  fill('#7c6d9c', [[2146, 562], [2216, 556], [2210, 640], [2178, 688], [2148, 640]], 5); loop([[2146, 562], [2216, 556], [2210, 640], [2178, 688], [2148, 640]], 0.012, K); for (const x of [2163, 2199]) { disc(WH, [x, 590], 0.019, 6); disc(K, [x, 592], 0.009, 7); } fill(RE, [[2166, 640], [2190, 636], [2178, 662]], 6);
}
function scalesCrabScorpion(s: Sculpt) {
  const { fill, line, disc, loop } = painter(s, slanted(850, 1092, 190, 262, 672, 835));
  fill('#7d5f74', [[850, 190], [978, 228], [978, 758], [850, 672]], 1); fill(YE, [[984, 230], [1092, 262], [1092, 835], [984, 762]], 1); line([[981, 229], [981, 760]], 0.016);
  // scales and the bearer
  line([[908, 212], [868, 345]], 0.009); line([[908, 212], [905, 395]], 0.009); line([[908, 212], [940, 372]], 0.009); line([[860, 262], [955, 282]], 0.012);
  const pan = (m: string, x: number, y: number, r: number) => { fill(m, [[x - r, y], [x + r, y + 6], [x + r * 0.75, y + 26], [x, y + 38], [x - r * 0.75, y + 24]], 3); loop([[x - r, y], [x + r, y + 6], [x + r * 0.75, y + 26], [x, y + 38], [x - r * 0.75, y + 24]], 0.009); }; pan(YE, 868, 350, 16); pan('#4d9a4f', 902, 396, 15); pan(LB, 938, 378, 18);
  const man: V2[] = [[878, 486], [900, 474], [936, 492], [932, 545], [944, 605], [930, 700], [914, 700], [908, 610], [896, 600], [884, 668], [868, 655], [868, 560]]; fill(LB, man, 3); loop(man, 0.013); disc(K, [900, 456], 0.04, 3); disc(LB, [900, 456], 0.029, 4); line([[936, 492], [960, 540], [966, 640]], 0.012, '#4a3b36'); line([[868, 520], [856, 580], [860, 640]], 0.01);
  // crab with striped shell
  for (let i = 0; i < 6; i++) fill(i % 2 ? '#5c8a55' : '#3e3a3a', [[1006, 372 + i * 28], [1070, 390 + i * 28], [1068, 418 + i * 28], [1008, 400 + i * 28]], 3); const shell: V2[] = [[1012, 372], [1040, 350], [1068, 386], [1080, 450], [1066, 530], [1040, 560], [1010, 520], [998, 440]]; loop(shell, 0.014); for (const x of [1026, 1054]) { disc(WH, [x, 392], 0.018, 5); disc(K, [x, 392], 0.009, 6); }
  line([[1014, 372], [996, 330], [1006, 280], [1022, 262]], 0.016); line([[1006, 300], [1026, 292]], 0.012); line([[1064, 384], [1084, 340], [1078, 300], [1062, 280]], 0.016); line([[1078, 316], [1060, 312]], 0.012); for (let i = 0; i < 4; i++) { line([[1000, 440 + i * 28], [986, 452 + i * 28]], 0.01); line([[1078, 455 + i * 26], [1091, 474 + i * 26]], 0.01); }
  // scorpion
  [[1040, 612, 0.034], [1044, 652, 0.03], [1050, 688, 0.027], [1058, 722, 0.024], [1070, 752, 0.022], [1080, 780, 0.02]].forEach(([x, y, r]) => { disc(K, [x, y], r, 3); disc('#8a6a4a', [x, y], r * 0.6, 4); }); for (const q of SIDES) { line([[1040, 606], [1040 + q * 30, 590 + q * 8], [1040 + q * 40, 570 + q * 8]], 0.012); for (let i = 0; i < 3; i++) line([[1044, 640 + i * 30], [1044 + q * (34 + i * 3), 655 + i * 30 + q * 10], [1044 + q * 42, 690 + i * 28 + q * 10]], 0.009); }
}
function build(s: Sculpt) {
  s.nearTris = 30000; const z = W / 2, ST = '#c4c2ba', ME = '#9a9c98', F = (m: string) => ({ m, front: null });
  // slate courses of the foot
  s.block([0, 0.1, 0], [0.67, 0.2, 0.67], ST); onlyNear(s, () => { for (let r = 0; r < 4; r++) s.at({ ry: r * 90 }, () => { for (let i = 1; i < 9; i++) { cable(s, [[-0.335, i * 0.0225, 0.336], [0.335, i * 0.0225, 0.336]], 0.0018, { m: '#85837c', n: 3, front: null }); for (const x of [-0.2, 0.03, 0.22]) { const q = x + 0.09 * Math.sin(i * 2.4 + r); cable(s, [[q, i * 0.0225, 0.336], [q, i * 0.0225 + 0.0225, 0.336]], 0.0018, { m: '#85837c', n: 3, front: null }); } } }); });
  s.block([0, Y0 + HM / 2, 0], [W - 0.002, HM, W - 0.002], '#6f6273'); s.block([0, 1.635, 0], [W - 0.03, 1.43, W - 0.03], '#55689f');
  const zu = z - 0.015, strip = (m: string, x0: number, x1: number, y0 = Y0 + HM, y1 = 2.35) => { plate(s, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], zu - 0.002, zu + 0.004, { ...F(m), far: true }); joints(s, x0, x1, y0, y1, zu + 0.0055); }, e = zu;
  onlyNear(s, () => capricornAndFish(s)); joints(s, -z, z, Y0, Y0 + HM, z + 0.0175);
  strip('#3f55b8', -e, -0.23); strip(VI, 0.23, e);
  // case of the instruments
  s.block([0, 1.62, zu], [0.46, 1.4, 0.05], ME); s.block([0, 1.655, zu + 0.022], [0.385, 1.27, 0.02], '#dedcd4');
  for (const [i, y] of [2.06, 1.74, 1.42].entries()) { const c = zu + 0.034; plate(s, Array.from({ length: 28 }, (_, k): V2 => [Math.cos((k / 28) * TAU) * 0.128, y + Math.sin((k / 28) * TAU) * 0.128]), c - 0.004, c, { ...F('#f4f2ea'), far: true });
    onlyNear(s, () => { cable(s, Array.from({ length: 29 }, (_, k): V3 => [Math.cos((k / 28) * TAU) * 0.128, y + Math.sin((k / 28) * TAU) * 0.128, c]), 0.0035, { m: '#55544f', n: 4, front: null }); for (let k = 0; k < 41; k++) { const a = -2.2 + (k / 40) * 4.4, r = k % 5 ? 0.108 : 0.1; cable(s, [[Math.sin(a) * r, y + Math.cos(a) * r, c + 0.001], [Math.sin(a) * 0.117, y + Math.cos(a) * 0.117, c + 0.001]], k % 5 ? 0.0009 : 0.0018, { m: '#22211f', n: 3, front: null }); } const a = [1.15, -0.95, 1.5][i]; cable(s, [[-Math.sin(a) * 0.03, y - Math.cos(a) * 0.03, c + 0.004], [Math.sin(a) * 0.09, y + Math.cos(a) * 0.09, c + 0.004]], 0.0028, { m: '#22211f', n: 4, front: null }); });
    letter(s, ['Thermometer', 'Barometer', 'Hygrometer'][i], [0, y - 0.075, c + 0.001], 0.011, undefined, '#22211f', { face: 'roman', depth: 0.0005 }); }
  letter(s, 'Giarolli', [0, 1.15, zu + 0.033], 0.034, 0.16, '#33312e', { face: 'sans', depth: 0.0005 }); letter(s, 'AUGENOPTIKER', [0, 1.11, zu + 0.033], 0.016, 0.16, '#33312e', { face: 'sans', depth: 0.0005 });
  for (const x of [-0.21, 0.21]) s.block([x, 1.64, zu + 0.03], [0.022, 1.36, 0.03], ME); for (const y of [0.95, 0.99, 2.31]) s.block([0, y, zu + 0.03], [0.44, 0.024, 0.034], ME);
  onlyNear(s, () => cable(s, [[-0.3, 2.31, z + 0.1], [0.3, 2.31, z + 0.1]], 0.018, { m: '#f3f1ea', n: 8, front: null })); s.block([0, 2.34, z + 0.1], [0.66, 0.025, 0.07], '#c9c8c2'); for (const x of SIDES) s.block([x * 0.31, 2.315, z + 0.1], [0.03, 0.05, 0.05], '#c9c8c2');
  s.at({ ry: 90 }, () => { onlyNear(s, () => ramTwinsLion(s)); joints(s, -z, z, Y0, Y0 + HM, z + 0.0175); strip('#4a9fb4', -e, -0.17); strip('#6e5240', 0.24, e); s.block([0.035, 1.64, zu], [0.41, 1.4, 0.016], '#dc9c33'); onlyNear(s, () => { for (let k = 0; k < 9; k++) cable(s, Array.from({ length: 16 }, (_, i): V3 => { const a = i * 0.42 + k; return [0.035 + 0.15 * Math.sin(a * (1 + 0.1 * k)) * (0.5 + 0.05 * k), 1.35 + 0.12 * k * 0.8 + 0.14 * Math.cos(a), zu + 0.009]; }), 0.0012, { m: '#8a5a1e', n: 3, front: null }); }); });
  s.at({ ry: -90 }, () => { onlyNear(s, () => scalesCrabScorpion(s)); joints(s, -z, z, Y0, Y0 + HM, z + 0.0175); strip(YE, -e, -0.25); strip('#3f55b8', 0.2, e); s.block([-0.025, 1.64, zu], [0.45, 1.4, 0.016], '#2c78b4'); });
  // the back is on no photograph: plain mosaic
  s.at({ ry: 180 }, () => { plate(s, [[-z, Y0], [z, Y0], [z, Y0 + HM], [-z, Y0 + HM]], z - 0.002, z + 0.002, { ...F(VI), far: true }); joints(s, -z, z, Y0, Y0 + HM, z + 0.004); strip('#3f55b8', -e, e); });
  // roof of sheet metal with raised seams, ball and spike
  const sq = (w: number): V2[] => [[-w, w], [w, w], [w, -w], [-w, -w]]; s.frustum(sq(0.98), sq(1.02), 2.35, 2.36, '#aeada6'); s.frustum(sq(1.02), sq(1.02), 2.36, 2.45, '#cfcec7'); s.frustum(sq(1.05), sq(1.05), 2.45, 2.475, '#8d9190'); s.frustum(sq(1.05), sq(0.12), 2.475, 2.58, '#8d9190');
  onlyNear(s, () => { for (let r = 0; r < 4; r++) s.at({ ry: r * 90 }, () => { for (const x of [-0.7, -0.35, 0, 0.35, 0.7]) cable(s, [[x, 2.478, 1.05], [x * 0.2, 2.585, 0.12]], 0.011, { m: '#7f8382', n: 4, front: null }); }); });
  turned(s, [0, 2.57, 0], [[0.11, 0], [0.06, 0.05], [0.035, 0.09], [0.05, 0.12], [0.085, 0.17], [0.09, 0.21], [0.07, 0.26], [0.035, 0.29], [0.02, 0.34], [0.004, 0.5]], 14, { m: '#76807c', front: null, far: true });
}
export default works({
  id: 'wetterhaeuschen-rathauspark', name: 'Wetterhäuschen', place: 'Rathauspark', artist: 'Maria Biljan-Bilger', year: '1955',
  about: 'Mosaics with signs of the zodiac below, thermometer, barometer and hygrometer behind glass.', x: -822.58, z: -388.15, facing: 120, photo: 'wetterhaus2', clear: 1.4, build,
});
