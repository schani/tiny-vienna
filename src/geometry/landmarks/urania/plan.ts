import { Part } from '../../heroes/iconicKit';
import { bend } from '../../heroes/eastKit';
import type { Pt2 } from '../../../types';

/** Plan of the Urania from the city's survey and laser heights. Lines run left to right seen from outside: the north side goes west, the south side east. */

export interface End { c: Pt2; r: number; a: number; half: number; pitch: number }
/** round ends: centre, radius of the wall behind the columns, direction of the middle and half the arc (degrees from south to east), angle between two columns */
export const WEST: End = { c: [1013, -603.9], r: 6.7, a: 262, half: 78, pitch: 28 };
export const EAST: End = { c: [1053.2, -599.75], r: 6.5, a: 88.5, half: 68.5, pitch: 24 };
/** the foot and the main cornice stand out further than the wall between the columns, the attic nearly as far */
export const [FOOT, LIP, OVER] = [0.65, 0.6, 0.5];
export const TOWER: Pt2 = [1048.85, -608.05];
/** the building lies this much off the compass, degrees */
export const TILT = -6.7;

export const arc = (e: End, out: number, n: number): Pt2[] => Array.from({ length: n + 1 }, (_, i): Pt2 => {
  const a = ((e.a - e.half + (2 * e.half * i) / n) * Math.PI) / 180;
  return [e.c[0] + Math.sin(a) * (e.r + out), e.c[1] + Math.cos(a) * (e.r + out)];
});
type Line = [Pt2, Pt2];
const [w, e] = [arc(WEST, LIP, 36), arc(EAST, LIP, 34)];
export const N0: Line = [[1045.6, -609.75], [1022.9, -612.4]];
export const N1: Line = [[1022.2, -611.9], [1015.1, -612.8]];
export const N2: Line = [N1[1], w[0]];
export const S0: Line = [w[w.length - 1], [1012.5, -596.35]];
export const S1: Line = [[1013, -595.4], [1018.54, -594.81]];
export const S2: Line = [[1019.83, -594.09], [1044.43, -591.19]];
export const S3: Line = [[1045.95, -591.71], [1051.43, -591.03]];
export const S4: Line = [S3[1], e[0]];
export const E5: Line = [e[e.length - 1], [1052.4, -608.2]];

/** the tall wall with its cornice, from the tower round the north, west, south and east to the tower again; hollows are filled in by `between` */
export const between = (a: Pt2, b: Pt2, sag: number, n = 6): Pt2[] => Array.from({ length: n - 1 }, (_, i): Pt2 => {
  const t = (i + 1) / n;
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const d = 4 * t * (1 - t) * sag;
  return [a[0] + (b[0] - a[0]) * t - ((b[1] - a[1]) / l) * d, a[1] + (b[1] - a[1]) * t + ((b[0] - a[0]) / l) * d];
});
/** hollow corners between the fronts of the street side, metres deep */
export const HOLLOW = -0.32;
export const RING: Pt2[] = [
  ...N0, ...N1, ...w, S0[1], ...S1, ...between(S1[1], S2[0], HOLLOW), ...S2, ...between(S2[1], S3[0], HOLLOW), ...S3, ...e, E5[1],
];

/** block of rooms towards the canal, as high as the main cornice */
export const BLOCK: Pt2[] = [[1046, -612.4], [1044.6, -613.2], [1043.3, -615.2], [1038, -615.95], [1031.7, -616.8], [1026.6, -617.5], [1022.3, -614.7], [1022, -612.2]];
/** glazed oriel in its middle */
export const ORIEL: Pt2[] = [[1038, -615.95], [1036.7, -617.6], [1033.6, -618], [1031.7, -616.8]];
/** café pavilion: edge of its roof, and the balcony round it */
export const CAFE: Pt2[] = [[1055.1, -607.6], [1055.3, -609.5], [1053.9, -611.8], [1051.6, -614.2], [1048.6, -616.6], [1046, -618.6], [1043.8, -620], [1041.6, -620.9], [1039.4, -621.35], [1035.2, -621.6], [1031.8, -621.3], [1020.4, -619.75], [1018.7, -619.35], [1017.3, -618.3], [1016.45, -616.9], [1015.9, -615], [1015.6, -612.8]];
export const BALCONY: Pt2[] = [[1055.9, -607.2], [1056.1, -610.3], [1055, -612.1], [1052.7, -614.1], [1049.1, -616.4], [1049.9, -617.9], [1045.7, -619.8], [1046.2, -621.3], [1044.2, -622.3], [1042, -622.9], [1040, -623.2], [1038, -623.4], [1036, -623.5], [1034, -623.45], [1032, -623.3], [1015.6, -620.9], [1014.7, -620.6], [1014.35, -619.8], [1014, -617.6], [1013.7, -615.5], [1013.4, -613.1]];
/** cinema: edge of the roof with its round nose, and the walls under it */
export const HALL: Pt2[] = [[1008.6, -610.2], [1007.9, -611], [1007.1, -611.55], [1006, -611.8], [1002.9, -611.5], [989.2, -609.6], [986.1, -609], [984.9, -608.7], [983.6, -608], [982.5, -606.9], [981.7, -605.6], [981.35, -604], [981.45, -602.5], [982, -601.1], [982.8, -599.9], [984, -599], [985.4, -598.4], [987, -598.05], [1002.7, -596.1], [1013, -594.9]];
export const CINEMA: Pt2[] = [[1007.6, -609.4], [1006.4, -610.6], [1004.4, -611.2], [1002.75, -611.2], [988, -609.05], [987.1, -608.5], [986.88, -607.6], [986.87, -605.91], [986.9, -601.3], [986.82, -600.2], [987.15, -599.12], [987.93, -598.4], [988.89, -598.1], [1002.84, -596.4], [1012.6, -595.25]];

/** front from a to b on a curve that stands out by `sag` in the middle, or is hollow when it is negative; the part's x = 0 is the middle */
export function curved(p: Part, a: Pt2, b: Pt2, sag: number, draw: (f: Part, half: number) => void, step = 0.7) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
  const r = (l * l / 4 + sag * sag) / (2 * Math.abs(sag));
  const k = Math.sign(sag);
  const f = new Part();
  draw(f, r * Math.asin(l / 2 / r));
  const m = sag - k * r;
  bend(p, f, (a[0] + b[0]) / 2 + n[0] * m, (a[1] + b[1]) / 2 + n[1] * m, k * r, Math.atan2(n[0], n[1]), step);
}
/** front wrapped round one of the ends */
export function round(p: Part, e: End, draw: (f: Part, half: number, pitch: number) => void) {
  const f = new Part();
  const k = (Math.PI / 180) * e.r;
  draw(f, e.half * k, e.pitch * k);
  bend(p, f, ...e.c, e.r, (e.a * Math.PI) / 180, 0.7);
}
