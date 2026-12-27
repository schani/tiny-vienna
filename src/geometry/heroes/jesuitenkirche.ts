import type { Pt2 } from '../../types';
import { JESUIT, JESUIT_RING } from './edgeRoofs';
import type { Part, Win } from './iconicKit';
import { roof } from './palaceKit';
import { underRoof } from './edgeKit';
import { Lean, setBack } from './westKit';

/**
 * Nave and choir of the Jesuitenkirche (Universitätskirche Mariä Himmelfahrt), Dr.-Ignaz-Seipel-Platz (1623–1627); front and towers are in churchJesuit.ts.
 * Outline from OpenStreetMap, roofs and heights from the city's LOD2.1 model. No photograph of the sides was used: their windows are assumed.
 */
const WHITE = '#efece1';
const BUFF = '#d9c3a2';
const TILE = 'tile#6a5146';
const SHEET = 'seam#7f9187';
const LEAD = '#57504a';

/** wall over the aisles, with the windows between the buttresses */
function clerestory(p: Part, len: number, n: number) {
  const w = len / n;
  const wins = Array.from({ length: n }, (_, i): Win => ({ x: (i + 0.5) * w, w: 2.2, lo: 15.6, hi: 20.4, arch: true }));
  p.wall(WHITE, 0, len, 13, 22.9, wins, 0.05, 0.3);
  wins.forEach((o) => {
    p.pane(o, -0.2, '#50575d', 4, 7, 0.05, '#4d6076');
    p.surround(BUFF, o, 0.05, 0.25, 0.1, 0.2);
  });
  p.run([[0, 0.05], [len, 0.05]], [[0.02, 22], [0.15, 22.1], [0.45, 22.5], [0.55, 22.85], [-0.2, 23]], BUFF);
}

export function buildJesuitenkirche(): Part {
  const p = new Lean();
  const r = JESUIT_RING;
  const [a, b] = [r[9], r[0]];
  const body = setBack(JESUIT.filter((f) => f.every((v) => v[2] < 36)), [a, b], 0.75, false, 3).filter((f) => !f.every((v) => v[2] > 28 && v[2] < 34));
  roof(p, body, 13, (_f, s) => (s > 0.15 ? TILE : undefined), SHEET, WHITE);
  r.forEach((u, i) => {
    if (i < 9 && i !== 2) underRoof(p, body, u, r[(i + 1) % r.length], { wall: WHITE, sash: LEAD, rows: [], bay: 5 }, 23);
  });
  p.on(r[2], r[3], (q, len) => q.flat(WHITE, 0, len, 0.2, 22.9, 0));
  p.on([579.8, -366.1], [554.9, -324.8], (q, len) => clerestory(q, len, 7));
  p.on([568, -317.6], [585.6, -347.5], (q, len) => clerestory(q, len, 5));
  return p;
}
