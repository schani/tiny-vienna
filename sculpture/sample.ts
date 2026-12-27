import { works } from '../lib/work.ts';
import { human, putto } from '../lib/figure.ts';
import { horse, rider, lion, eagle, dolphin } from '../lib/animals.ts';
import { letter } from '../letters.ts';
const b = { name: '', place: '', artist: '', year: '', about: '', x: 0, z: 0, facing: 0, photo: '' };
export default works(
  { ...b, id: 'sample-people', build: (s) => {
    const D = ['nude', 'trousers', 'breeches', 'robe', 'gown', 'tunic', 'coat', 'justaucorps', 'cuirass', 'plate'] as const;
    const hats = [undefined, 'bicorne', 'tricorne', 'hood', 'laurel', 'furcap', 'widehat', undefined, 'helmet', 'morion'];
    const hair = ['short', 'short', 'wig', 'none', 'bun', 'short', 'short', 'allonge', 'short', 'short'] as const;
    D.forEach((d, i) => s.at({ pos: [(i % 5) * 1.1 - 2.2, 0, i < 5 ? 0 : 1.6] }, () => human(s, { tone: i % 2 ? 'bronze' : 'marble', dress: d, hat: hats[i], hair: hair[i], female: d === 'gown', footL: [0.14, 0.07, 0.12], handR: [-0.35, 1.35, 0.4], cloak: i > 7, beard: (['full', 'sideburns', undefined, 'long'] as const)[i] })));
  } },
  { ...b, id: 'sample-horses', build: (s) => {
    s.tone = 'bronze';
    s.at({ pos: [-2, 0, 0] }, () => { const h = horse(s, { pose: 'walk', saddle: true }); rider(s, h, { hat: 'bicorne', dress: 'coat' }); });
    s.at({ pos: [0.4, 0, 0] }, () => { const h = horse(s, { pose: 'levade', tail: 'flow', turn: 20 }); rider(s, h, { hat: 'tricorne', dress: 'justaucorps', handR: [-0.5, 1.6, 0.5] }); });
    s.at({ pos: [2.6, 0, 0] }, () => { horse(s, { pose: 'stand', wings: true }); });
  } },
  { ...b, id: 'sample-beasts', build: (s) => {
    s.tone = 'marble';
    s.at({ pos: [-2.4, 0, 0] }, () => lion(s)); s.at({ pos: [-1.2, 0, 0] }, () => lion(s, { pose: 'sit', turn: 30 })); s.at({ pos: [0, 0, 0] }, () => eagle(s)); s.at({ pos: [1.3, 0, 0] }, () => dolphin(s)); s.at({ pos: [2.4, 0, 0] }, () => putto(s));
    s.stack([{ w: 1.4, h: 0.2 }, { w: 1.1, h: 0.9 }, { w: 1.3, h: 0.15 }], 0, 4, 0); letter(s, 'WIEN', [4, 0.65, 0.55], 0.22, undefined, 'gold', { depth: 0.03 });
  } },
);
