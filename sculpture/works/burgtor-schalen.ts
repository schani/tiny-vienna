import type { Sculpt } from '../lib/sculpt.ts';
import { works, type Work } from '../lib/work.ts';

/** fire bowl on a stepped block inside a fenced square of flagstones, 4.4 m across */
function bowl(s: Sculpt) {
  const st = '#cfc9bb', iron = '#33383a', BOWL = '#4a4f4c';
  s.farTris = 1500;
  s.stack([{ w: 1.7, d: 1.7, h: 0.84, m: st }, { w: 1.36, d: 1.36, h: 0.17, m: st }], 0);
s.piece(() => {
    s.drum([0, 1.0, 0], [0, 1.05, 0], 0.32, { m: BOWL, k: 0.01 });
    s.ell([0, 1.13, 0], [0.42, 0.1, 0.42], { m: BOWL, k: 0.01 });
    s.drum([0, 1.17, 0], [0, 1.27, 0], 0.34, { m: BOWL, k: 0.02 });
    s.ell([0, 1.27, 0], [0.32, 0.09, 0.32], { m: BOWL, k: 0.02 });
  }, 0.025);
  const R = 2.2, n = 27;
  for (const q of [0, 90, 180, 270]) s.at({ ry: q }, () => {
    s.block([-R, 0.6, R], [0.06, 1.2, 0.06], iron);
    for (const y of [0.16, 0.98]) s.block([0, y, R], [2 * R, 0.045, 0.02], iron);
    s.nearOnly(() => { for (let i = 1; i < n; i++) s.lathe([[0.011, 0.03], [0.011, 1.12], [0.02, 1.15], [0, 1.24]], iron, 5, -R + (2 * R * i) / n, R); });
  });
}

const bowlAt = (id: string, side: string, x: number, z: number): Work => ({
  id, x, z,
  name: 'Fire bowl of the Heldendenkmal',
  place: `Äußeres Burgtor, ${side} of the Ringstraße front`,
  artist: 'Rudolf Wondracek',
  year: '1934',
  about: 'One of two metal fire bowls on stone blocks that belong to the Austrian Heroes’ Monument, made when Rudolf Wondracek turned the Burgtor into a war memorial.',
  facing: 228,
  photo: 'feuerschale',
  series: 'Heldendenkmal',
  clear: 3.5,
  build: bowl,
});

export default works(bowlAt('feuerschale-nord', 'north', -573.8, 43.3), bowlAt('feuerschale-sued', 'south', -539.1, 82.3));
