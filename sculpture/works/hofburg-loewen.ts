import type { Sculpt } from '../lib/sculpt.ts';
import type { Work } from '../lib/work.ts';
import { ORIGIN, TURN } from '../../src/geometry/heroes/neueBurgSite.ts';

// Each course has a short weathered bevel at its arris. Its bed is level even
// where the pavement falls away to the east of the portico.
export function courses(s: Sculpt, rows: [number, number, number, string][]) {
  let bottom = -0.13;
  for (const [top, width, depth, tone] of rows) {
    const ring = (inset: number) => {
      const x = width / 2 - inset, z = depth / 2 - inset, b = 0.014;
      return [[-x + b, -z], [x - b, -z], [x, -z + b], [x, z - b],
        [x - b, z], [-x + b, z], [-x, z - b], [-x, -z + b]] as [number, number][];
    };
    const face = ring(0), edge = ring(0.009);
    s.frustum(edge, face, bottom, bottom + 0.008, tone);
    s.frustum(face, face, bottom + 0.008, top - 0.009, tone);
    s.frustum(face, edge, top - 0.009, top, tone);
    bottom = top;
  }
}

function rampPier(s: Sculpt) {
  courses(s, [
    [0.14, 1.36, 2.19, '#8c867b'], [0.19, 1.33, 2.16, '#a7a194'],
    [0.81, 1.25, 2.08, '#b1aa9c'], [1.49, 1.25, 2.08, '#c8beaa'],
    [1.55, 1.29, 2.12, '#b5af9e'], [1.61, 1.34, 2.17, '#aaa392'],
    [1.69, 1.43, 2.26, '#ccc6b7'], [1.73, 1.41, 2.24, '#9b978e'],
  ]);
}

// Looking from Prinz Eugen, the first and third lions face left. Each
// carriageway has a right-pawed and a left-pawed animal, with distinct tails.
function ramp(u: number, sign: number) {
  const c = Math.cos(TURN), s = Math.sin(TURN), v = -29.29;
  return { x: ORIGIN[0] + u * c + v * s, z: ORIGIN[1] - u * s + v * c, facing: (360 + sign * 90 - TURN * 180 / Math.PI) % 360 };
}
const drive = {
  name: 'Löwe an der Auffahrtsrampe', place: 'Neue Burg, Heldenplatz', artist: 'Fritz Zerritsch',
  year: '1913', wall: 'w1041903648', fixed: true, preserveFar: true, build: rampPier,
};
export default [
  { ...drive, id: 'neueburg-loewe-rechts', photo: 'neueburg-loewe-rechts',
    about: 'A seated lion in brown sandstone from Hořice rests its right forepaw on a heraldic shield.',
    ...ramp(39.15, 1), also: [ramp(-18.51, 1)] },
  { ...drive, id: 'neueburg-loewe-links', photo: 'neueburg-loewe-links',
    about: 'The second of the two lions at each approach to the National Library holds its shield with the left paw.',
    ...ramp(18.51, -1), also: [ramp(-39.15, -1)] },
] satisfies Work[];
