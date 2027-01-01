import type { Sculpt } from '../lib/sculpt.ts';
import type { Work } from '../lib/work.ts';
import { courses } from './hofburg-loewen.ts';

// Axes of the bridge piers, in the frame of the Schweizertor. Unlike the
// square piers the animals stand at an angle to the former drawbridge.
function guard(side: number) {
  const a = Math.atan2(0.7, 0.714), c = Math.cos(a), s = Math.sin(a);
  const u = side * 4.6, v = -7.04, turn = side * 25;
  return {
    x: -334.3 + u * c + v * s, z: -105.1 - u * s + v * c, facing: 360 - a * 180 / Math.PI + turn,
    place: 'In der Burg, Schweizertor', artist: 'Unknown', year: '18th century',
    wall: 'w293340846', fixed: true, preserveFar: true, photo: 'schweizertor-loewen',
    build(sculpt: Sculpt) {
      sculpt.at({ ry: turn }, () => courses(sculpt, [
        [0.093, 0.89, 0.89, '#aa9985'], [0.205, 0.87, 0.87, '#bfad97'],
        [0.258, 0.84, 0.84, '#d4c5ae'], [0.303, 0.75, 0.75, '#c9bca6'],
        [0.361, 0.71, 0.71, '#b5aa97'], [1.244, 0.68, 0.68, '#d2c5ae'],
        [1.285, 0.73, 0.73, '#baa994'], [1.415, 0.70, 0.70, '#b2a48e'],
        [1.462, 0.76, 0.76, '#978c7e'], [1.511, 0.83, 0.83, '#bdb2a3'],
        [1.573, 0.91, 0.91, '#a29988'], [1.615, 0.92, 0.92, '#c6bca8'],
      ]));
    },
  };
}
export default [
  { ...guard(1), id: 'schweizertor-bindenschild', name: 'Löwe mit dem Bindenschild',
    about: 'The crowned lion to the left of the bridge holds the barred shield of New Austria.' },
  { ...guard(-1), id: 'schweizertor-adler', name: 'Löwe mit dem Fünfadlerschild',
    about: 'The companion to the right of the bridge guards the five eagles of Old Austria.' },
] satisfies Work[];
