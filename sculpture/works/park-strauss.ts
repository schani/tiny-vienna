import type { V3 } from '../lib/math.ts';
import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { letter } from '../letters.ts';
import { boss, cable } from '../ornament.ts';
import type { V2 } from './park-lib.ts';

// The arch scan includes the stairs and planters. Keep the real flower bed in front.
const rnd = (i: number) => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
function ground(s: Sculpt) {
  // round the front: a low hedge and the flower bed inside it
  const oval = (k: number, n = 40): V2[] => Array.from({ length: n + 1 }, (_, i) => { const a = -Math.PI / 2 + (i / n) * Math.PI; return [Math.sin(a) * 4.75 * k, 1.75 + 3.0 * Math.max(0.0, Math.cos(a)) ** 0.62 * k]; });
  cable(s, oval(1, 28).map(([x, z]): V3 => [x, 0.2, z]), 0.26, { n: 7, front: null, far: true, m: 'hedge' });
  { const o = oval(1, 90); o.forEach(([x, z], k) => { for (let q = 0; q < 3; q++) boss(s, [x + (rnd(k * 3 + q) - 0.5) * 0.3, 0.36 + 0.08 * rnd(k + q * 9), z + (rnd(k * 5 + q) - 0.5) * 0.3], [1, 0, 0], [0, 0, 1], [0, 1, 0], [0.11, 0.1, 0.09], { n: 4, front: null, m: 'hedge' }); }); }
  const inner = oval(0.95);
  s.frustum(inner, inner, 0, 0.2, 'hedge');
  bed(s, (u, v) => { const x = (u - 0.5) * 8.6, m = 3.0 * Math.max(0, 1 - (x / 4.75) ** 2) ** 0.31 * 0.9 - 0.15; return [x, 0.2, 2.15 + v * Math.max(0, m - 0.4)]; }, 46, 12, 0.075, ['flowerRed', 'marble', 'flowerRed', '#7c2a2c', 'marble']);
}
function bed(s: Sculpt, at: (u: number, v: number) => V3, n: number, m: number, r: number, tones: string[]) {
  for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) { const q = i * 31 + k * 17, p = at((i + 0.2 + 0.6 * rnd(q)) / n, (k + 0.2 + 0.6 * rnd(q + 1)) / m); boss(s, p, [1, 0, 0], [0, 0, 1], [0, 1, 0], [r, r, r * (0.8 + 0.9 * rnd(q + 2))], { n: 4, front: null, m: tones[Math.floor(rnd(q + 3) * tones.length)] }); }
}
const w = { place: 'Stadtpark', artist: 'Edmund Hellmer', year: '1921', photo: 'strauss', x: 678.7, z: 255.0, facing: 309 };
export default works({
  ...w, id: 'strauss', name: 'Johann Strauss monument',
  about: 'The Waltz King plays his violin before a marble arch on which couples rise from the waves of the Danube. The bronze figure is gilded.',
  build: (s) => {
    for (const [text, y] of [['JOHANN', 1.685], ['STRAUSS', 1.585]] as const)
      letter(s, text, [0, y, 0.945], 0.073, undefined, '#837552', { face: 'sans', depth: 0.007, track: 0.12, bend: 0.49 });
  },
}, {
  ...w, id: 'strauss-bogen', name: 'Arch of the Johann Strauss monument', fixed: true,
  about: 'Couples dance and embrace in the marble arch behind Johann Strauss, rising from the waves of the Danube.',
  build: ground,
});
