import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { SIDES, type V2 } from './park-lib.ts';

/** Two Hannaks carry a third one home from the wine; a dog and the empty jug below (Rudolf Schmidt, cast stone, rough and blocky) */
const ST = 'conglomerate';
function fountain(s: Sculpt) {
  s.nearTris = 74000; s.farTris = 5200; s.tone = ST;
  // oblong basin with cut corners on a set-back foot, two steps to drink from
  const oct = (w: number, d: number, c: number): V2[] => [[w / 2 - c, d / 2], [w / 2, d / 2 - c], [w / 2, -d / 2 + c], [w / 2 - c, -d / 2], [-w / 2 + c, -d / 2], [-w / 2, -d / 2 + c], [-w / 2, d / 2 - c], [-w / 2 + c, d / 2]];
  const W = 3.4, D = 2.9, C = 0.92;
  s.frustum(oct(W - 0.24, D - 0.24, C - 0.06), oct(W - 0.24, D - 0.24, C - 0.06), 0, 0.22, ST);
  s.frustum(oct(W, D, C), oct(W, D, C), 0.22, 0.62, ST);
  { const a = oct(W, D, C), b = oct(W - 0.4, D - 0.4, C - 0.08); for (let i = 0; i < 8; i++) { const j = (i + 1) % 8, q: V2[] = [a[i], a[j], b[j], b[i]]; s.frustum(q, q, 0.62, 1.08, ST); } }
  s.water(oct(W - 0.38, D - 0.38, C - 0.08), 0.93);
  for (const x of [-1, 1]) s.block([x * 1.72, 0.09, 0.0], [0.42, 0.18, 1.1], ST);
  s.block([0.1, 0.09, 1.52], [1.2, 0.18, 0.42], ST);
  s.block([0, 1.18, 0], [1.42, 1.16, 1.0], ST); s.block([0, 1.8, 0], [1.38, 0.1, 0.96], ST);
  // fish heads spouting on every face
  for (const [x, z, ry] of [[0.4, 0.5, 0], [-0.4, 0.5, 0], [0.4, -0.5, 180], [-0.4, -0.5, 180], [0.71, 0, 90], [-0.71, 0, -90]]) s.at({ pos: [x, 1.38, z], ry }, () => s.piece(() => {
    s.tube([[0, 0.03, -0.05], [0, 0.03, 0.08], [0, 0.0, 0.17]], [0.095, 0.085, 0.055], { k: 0.02, m: 'marbleGrey' });
    s.tube([[0, -0.02, 0.12], [0, -0.05, 0.24]], 0.034, { cut: true, k: 0.01 }); s.tube([[-0.05, -0.035, 0.13], [0, 0.005, 0.21], [0.05, -0.035, 0.13]], 0.02, { k: 0.01, m: 'marbleGrey' });
    for (const q of SIDES) { s.ball([q * 0.066, 0.055, 0.09], 0.024, { k: 0.006, m: 'marbleGrey' }); s.ball([q * 0.084, 0.058, 0.1], 0.011, { cut: true, k: 0.004 }); s.tube([[q * 0.085, 0.1, 0.02], [q * 0.105, 0.03, 0.0], [q * 0.08, -0.05, 0.02]], 0.012, { cut: true, k: 0.01 }); }
  }, 0.0145));
}
export default works({
  id: 'hannakenbrunnen', name: 'Hannakenbrunnen', place: 'Am Gestade', artist: 'Rudolf Schmidt', year: '1937',
  about: 'Revellers in Hannak dress carry a tipsy friend home. The fountain recalls the farmhands from Moravia who once lodged in this quarter; a barber is said to have grown rich on them.',
  x: -34.66, z: -800.07, facing: 0, photo: 'hannakenbrunnen', clear: 2, build: fountain,
});
