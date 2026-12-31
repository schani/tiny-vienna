import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { letter } from '../letters.ts';

// The survey gives three granite treads, a landing and two long stone troughs.
function ground(s: Sculpt) {
  const course = (front: number, bottom: number, top: number, count: number) => {
    const w = 6.12 / count;
    for (let i = 0; i < count; i++) {
      s.block([(i + 0.5) * w - 3.06, (top + bottom) / 2, (front - 2.23) / 2],
        [w - 0.009, top - bottom, front + 2.23], '#747a81');
    }
  };
  course(3.57, -0.04, 0.064, 4);
  course(3.1, 0.064, 0.38, 3);
  course(2.47, 0.38, 0.69, 4);
  // The first moulding of the central pedestal sits below the scan cut.
  s.block([0, 0.76, 0.495], [1.21, 0.15, 1.22], 'graniteLight');
  for (const side of [-1, 1]) {
    const x = side * 3.615;
    s.block([x, 0.33, 0.46], [1.12, 0.72, 5.12], '#747a81');
    s.block([x, 0.795, 2.23], [0.94, 0.21, 1.34], 'graniteLight');
    s.block([x, 0.927, 2.23], [1, 0.054, 1.4], 'graniteLight');
    for (const end of [-1, 1]) {
      s.block([x + 0.441 * end, 1.015, 2.23], [0.096, 0.13, 1.36], 'graniteLight');
      s.block([x, 1.015, 2.23 + 0.632 * end], [0.786, 0.13, 0.096], 'graniteLight');
    }
  }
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
