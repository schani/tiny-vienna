import type { Hall } from '../../render/hall';
import { BOOK_, CLOTH_, FRESCO_, GILT_, IRON_, LAMP_, LEATHER_, PAINT_, PLAIN_, PLASTER_, surfaces, WALNUT_, WAX_, WOOD_ } from '../../render/surfaces';
import { FLOOR, STUFF } from './kit';
import { crowd } from '../../render/crowd';
import { MANY, VISITORS } from './visitors';
import { AROUND, GLASS, PAINT, PANES, POLISHED_, SLAB_, STATUE_ } from './look';

const ONE = [[1, 1]] as const, TWO = [[1, 1], [-1, 1]] as const, FOUR = [[1, 1], [1, -1], [-1, 1], [-1, -1]] as const;
/** Files of which the hall is put together and how each is turned; books and numbers, which differ from side to side, are in `stone`. See inside.ts for what is in them. */
export const PIECES = [{ name: 'side', turns: FOUR }, { name: 'end', turns: TWO }, { name: 'quarter', turns: FOUR }, { name: 'middle', turns: ONE }, { name: 'stairs', turns: ONE }, { name: 'things', turns: ONE }] as const;

/** What the renderer of insides (src/render/nave.ts) has to know about the State Hall. Axes as in kit.ts, heights from the street. */
export const HALL: Hall = {
  key: 'prunksaal',
  title: 'Prunksaal der Nationalbibliothek',
  stuff: STUFF,
  files: { shapes: 'prunksaal/', light: 'prunksaal/light.bin', sheet: 'prunksaal/sheet.webp', more: PIECES },
  paint: { ...PAINT, vaults: 'prunksaal/fresco.webp', backs: 'prunksaal/spines.webp', view: 'prunksaal/view.webp' },
  box: { from: [-57, 0, -18], size: [97, 39, 36], cells: [97, 39, 36], coarse: [49, 20, 18] },
  lamps: [48, 13, 18],
  air: { from: [-39, FLOOR, -8], to: [39, 27, 8], long: 60, top: 26 },
  sun: { mid: [-8, 19, 0], corners: [-57, 40].flatMap((x) => [0, x < 0 ? 28 : 39].flatMap((y) => [-18, 18].map((z): [number, number, number] => [x, y, z]))) },
  places: [
    ...[-34, -26.5, -15, 15, 26.5, 34].map((x): [number, number] => [x, 0]), [0, -4.5], [0, 4.5], [0, -10.5], [0, 10.5],
  ].map(([x, z]): [number, number, number] => [x, FLOOR + 2.4, z]).concat([[-47, 6.5, -4.3], [-42, FLOOR + 1.8, -3.5], [-29.6, 2.6, 4], [-29.6, 2.6, -5]]),
  // c: the place, p: what mirrors; the passage is narrow and low, the stairs rise from its paving to the ceiling over the hall's door
  room: { wide: '( c.y < 4.0 ? 3.42 : 8.5 )', deep: '( c.y < 4.0 ? 9.0 : 6.2 )', low: `( min( c.y, p.y ) < ${FLOOR} ? 0.24 : ${FLOOR} )`, high: `( c.y < 4.0 ? 7.4 : ${FLOOR + 17} )` },
  // on the stairs and below them the paving of the passage
  mirror: (eye) => (eye.y > FLOOR + 0.6 && eye.x > -43.6 ? FLOOR : 0.24),
  leaves: (eye) => eye.y < 7.5 && eye.x > -34 && eye.z < 10.1,
  visitors: VISITORS,
  glsl: {
    crowd: crowd(MANY),
    panes: PANES, around: AROUND, glass: GLASS, high: `( P.x < - 40.0 || P.y < 7.5 ? 1.4 : P.y - ${FLOOR} )`,
    eyes: `  { float usual = dot( day, w ) * 0.008 + uLamps * 0.05, mine = dot( r.light, w ); r.light = mix( r.light, vec3( mine ), 0.18 ) * clamp( pow( usual / max( mine, usual * 0.02 ), 0.7 ), 0.5, 8.0 ); }
`,
    white: [0.84, 1, 1.27],
    surfaces: surfaces([PLAIN_, PLASTER_, POLISHED_, GILT_, WALNUT_, BOOK_, LEATHER_, FRESCO_, SLAB_, WOOD_, IRON_, CLOTH_, PAINT_, WAX_, STATUE_, LAMP_]),
  },
};
