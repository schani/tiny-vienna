import { Part } from '../../heroes/iconicKit';
import { both, face } from './frame';
import { pavilion, wing } from './wings';

export function outer(w: Part) {
  const P = 11.5;
  // inner ends reach back to the wings; which end that is depends on the side of the building
  const D = 0.75;
  const four = [pavilion(P, 1, true, [D, 0.02]), pavilion(P, 1, true, [0.02, D]), pavilion(P, 0, false, [0.02, D]), pavilion(P, 0, false, [D, 0.02])];
  both([65.4, -7.9], [76.9, -7.9], (a, b, s) => face(w, four[s > 0 ? 0 : 1], a, b));
  both([76.9, -7.9], [76.9, -19.4], (a, b, s) => face(w, four[s > 0 ? 2 : 3], a, b));
  both([76.9, -120.6], [76.9, -132.1], (a, b, s) => face(w, four[s > 0 ? 3 : 2], a, b));
  both([76.9, -132.1], [65.4, -132.1], (a, b, s) => face(w, four[s > 0 ? 2 : 3], a, b));
  both([76.3, -19.4], [76.3, -54.8], (a, b, s) => wing(w, a, b, 10, s > 0 ? 9 : 2));
  both([76.3, -85.1], [76.3, -120.6], (a, b, s) => wing(w, a, b, 10, s > 0 ? -1 : 7));
  both([65.4, -131.65], [19.3, -131.65], (a, b) => wing(w, a, b, 13));
}
