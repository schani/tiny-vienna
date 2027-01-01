import { letter } from '../letters.ts';
import { works } from '../lib/work.ts';

/** Reliefs on the outside walls; places on the cathedral's own axes as in stephansdom.ts. */
const T = (-35 * Math.PI) / 180;
const at = (u: number, v: number) => ({ x: 219.82 + u * Math.cos(T) + v * Math.sin(T), z: -275.37 - u * Math.sin(T) + v * Math.cos(T) });

export default works(
{
  // Panoramax 76a721e3: nude figure with a cloth, arms bent before the body, on a bracket under a hood
  id: 'dom-schmerzensmann', name: 'Schmerzensmann', place: 'Stephansdom', photo: 'stephansdom-details', fixed: true, artist: '', year: '15th century',
  about: 'Man of Sorrows on the pier beside the Singertor.', ...at(-9.1, 22.86), y: 2.95, facing: 215, scale: 1,
  build: (s) => {
    s.tone = '#6f675a';
    s.block([0, -0.02, 0.12], [0.74, 0.1, 0.4]);
    s.frustum([[-0.14, -0.06], [0.14, -0.06], [0.14, 0.08], [-0.14, 0.08]].reverse() as Array<[number, number]>, [[-0.32, -0.06], [0.32, -0.06], [0.32, 0.28], [-0.32, 0.28]].reverse() as Array<[number, number]>, -0.36, -0.07);
    s.block([0, 2.12, 0.14], [0.86, 0.08, 0.5]);
  },
},
{
  id: 'dom-epitaph-nord', name: 'Epitaph für Augustin Holdt', place: 'Stephansdom', photo: 'dom-epitaph-nord', fixed: true, artist: '', year: '1512',
  about: 'The Crucifixion beneath God the Father on the west front of St. Stephen’s.', ...at(-32.05, -10.2), y: 3.2, facing: 305, scale: 0.5,
  build: (s) => {
    letter(s, 'IESUS NAZARENUS REX IUDEORUM 1512', [0, 2.065, 0.307], 0.082, 1.62, '#624f3f');
  },
},
);
