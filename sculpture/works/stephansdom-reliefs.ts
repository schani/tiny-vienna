import { human, type HumanOpt } from '../lib/figure.ts';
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
  // "Wien - Stephansdom, Heidentürme" (Commons): an upright figure between bowed ones, a half figure in the lunette; the subject is not legible
  id: 'dom-epitaph-nord', name: 'Epitaph an der Westfassade', place: 'Stephansdom', photo: 'stephansdom-details', fixed: true, artist: '', year: '16th century',
  about: 'Relief of a memorial on the west front of St. Stephen’s.', ...at(-32.05, -10.2), y: 3.2, facing: 305, scale: 0.5,
  build: (s) => {
    s.tone = '#b5a78f';
    s.nearTris = 12000;
    s.farTris = 500;
    const who = (x: number, y: number, z: number, ry: number, o: HumanOpt) => s.at({ pos: [x, y, z], ry }, () => s.piece(() => { human(s, { dress: 'robe', headScale: 1.2, ...o }); }, 0.03));
    who(0, 0.04, 0, 0, { hair: 'long', beard: 'short', handL: [0.36, 1.2, 0.14], handR: [-0.36, 1.2, 0.14] });
    for (const x of [-1, 1]) {
      who(x * 0.42, 0.02, 0.02, -x * 52, { hair: x > 0 ? 'bob' : 'curly', lean: 16, handL: [0.14, 1.1, 0.4], handR: [-0.14, 1.1, 0.4] });
      who(x * 0.66, 0.02, 0.05, -x * 64, { hair: x > 0 ? 'curly' : 'bob', beard: x > 0 ? 'full' : undefined, pelvis: [0, 0.5, 0], lean: 22, footL: [0.12, 0.08, -0.4], footR: [-0.12, 0.08, 0.2], kneeR: [0, 0.4, 1], handL: [0.1, 0.92, 0.42], handR: [-0.1, 0.92, 0.42] });
    }
    s.at({ pos: [0, 1.28, -0.02] }, () => s.piece(() => {
      human(s, { dress: 'robe', headScale: 1.2, hair: 'long', beard: 'full', handL: [0.42, 1.36, 0.12], handR: [-0.42, 1.36, 0.12] });
      s.slab([0, 0.45, 0], [2, 1, 2], 0, { cut: true });
    }, 0.03));
  },
},
);
