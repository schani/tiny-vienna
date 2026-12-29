import type { Sculpt } from '../lib/sculpt.ts';
import { works } from '../lib/work.ts';
import { dotted } from './rest-lib.ts';
import type { V2 } from './park-lib.ts';
import rathaus from './ringhaus-rathaus.ts';

/** Copy of the iron man on the tower of the City Hall, on a pedestal in the park, where he can be seen from near */
const M = '#b9b1a3', P = '#43372e';
function copy(s: Sculpt) {
  const sq = (w: number): V2[] => [[-w / 2, w / 2], [w / 2, w / 2], [w / 2, -w / 2], [-w / 2, -w / 2]];
  s.lathe([[1.62, 0], [1.62, 0.13], [1.58, 0.16], [0, 0.17]], '#a8a297', 48);
  s.frustum(sq(1.48), sq(1.44), 0.16, 0.3, M); s.frustum(sq(1.44), sq(1.28), 0.3, 0.33, M); s.frustum(sq(1.27), sq(1.17), 0.33, 2.62, M); s.lathe([[0.53, 2.62], [0.53, 2.76], [0.5, 2.79], [0, 2.8]], M, 40);
  // bronze tablet in the slope of the front
  s.at({ pos: [0, 1.83, 0.605], rx: -1.15 }, () => {
    s.block([0, 0, 0], [0.88, 0.56, 0.045], P); for (const e of [-1, 1]) { s.block([0, e * 0.27, 0.012], [0.9, 0.022, 0.05], P); s.block([e * 0.44, 0, 0.012], [0.022, 0.56, 0.05], P); }
    ['1882 SCHUF ALEXANDER NEHR DEN', 'RATHAUSMANN', '1985 RESTAURIERTEN DIESES WAHRZEICHEN WIENS DIE', 'WIENER STADTWERKE - GASWERKE', 'BÜRGERMEISTER PROF. DR. HELMUT ZILK', 'ERFÜLLTE DEN WUNSCH DER BEVÖLKERUNG UND LIESS', 'IM SEPTEMBER 1986 VON PROF. FRITZ TIEFENTHALER', 'DIESE NACHBILDUNG ANFERTIGEN'].forEach((t, i) => dotted(s, t, [0, 0.21 - i * 0.056, 0.0235], 0.028, -0.8, '#80705f', { face: 'sans', depth: 0.004 }));
  });
  // the copy is dark; the figure on the tower asks for its own green tone
  let tone = '#3f3f3e'; Object.defineProperty(s, 'tone', { configurable: true, enumerable: true, get: () => tone, set: (v: string) => { tone = v === 'bronzeGreen' ? '#3f3f3e' : v; } });
  s.at({ pos: [0, 3.14, 0] }, () => rathaus.find((w) => w.id === 'rathausmann')!.build(s));
  Object.defineProperty(s, 'tone', { configurable: true, enumerable: true, writable: true, value: tone });
}
export default works({
  id: 'rathausmann-kopie', name: 'Rathausmann (copy)', place: 'Rathauspark', artist: 'Fritz Tiefenthaler, after Alexander Nehr', year: '1986',
  about: 'Copy of the 3.4 m iron man on the tower of the City Hall, made when the original was restored.',
  x: -852.07, z: -442.07, facing: 100, photo: 'rathausmann-kopie', clear: 2, build: copy,
});
