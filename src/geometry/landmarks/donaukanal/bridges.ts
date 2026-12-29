import type { Part } from '../../heroes/iconicKit';
import { Part as P } from '../../heroes/iconicKit';
import { ringField } from '../water/banks';
import { beamed, pole, type Span } from '../water/bridge';
import { frame } from '../water/deck';
import type { Plan } from '../water/plan';

/**
 * The five road bridges, all rebuilt after 1945. Plan, height and camber of the decks from the survey; the shapes below from photographs:
 * haunched beams of concrete or steel that rest on short piers at the edge of the lower quays.
 */
const CONCRETE = '#a19b8f', GREEN = '#8fb083', STEEL = '#75856f';
const base: Span = { supports: [], mid: 1.25, over: 3.1, end: 1.3, pier: { foot: 2.2, flare: 1.1, n: 4, w: 3 }, low: -9, beams: 4, m: CONCRETE, pierM: CONCRETE, rail: GREEN };
export const ROADS: Record<string, Span> = {
  // Augartenbrücke: steel, on piers faced with stone
  '5566739': { ...base, supports: [-36.5, -26.6, 26.6, 36.5], m: STEEL, over: 2.6, mid: 1.4, beams: 6, pier: { foot: 2.4, flare: 0.1, n: 1, w: 25.6 }, pierM: 'ashlar#a59d8e' },
  // Salztorbrücke, 1961: the slimmest
  '5567365': { ...base, supports: [-42, -27.2, 27.2, 42], mid: 1.0, over: 2.7, beams: 3, pier: { foot: 1.7, flare: 0.5, n: 3, w: 2.6 } },
  // Marienbrücke, 1953
  '5567694': { ...base, supports: [-37.5, -26, 28.6, 38], mid: 1.2, over: 2.9, beams: 5, pier: { foot: 1.4, flare: 0.4, n: 5, w: 2.2 } },
  // Schwedenbrücke, 1955
  '5566404': { ...base, supports: [-37.5, -27.6, 27.6, 38.3] },
  // Aspernbrücke, 1951: steel
  '5567518': { ...base, supports: [-40, -26, 25.6, 40], m: '#4d6452', mid: 1.3, over: 2.9, beams: 8, pier: { foot: 1.9, flare: 0.05, n: 2, w: 10.4 }, pierM: 'ashlar#a59d8e', skew: 0.316 },
};
export function bridges(solid: Part, iron: Part, plan: Plan) {
  for (const d of plan.decks) {
    const s = ROADS[d.id];
    if (!s) continue;
    const old = d.id === '5566739';
    beamed(solid, iron, d, s, undefined, old ? ringField : undefined, old ? 1.65 : 2.4);
    const q = new P();
    const f = frame(solid, d);
    for (const x of [-30, 0, 30]) for (const side of [-1, 1]) {
      const z = side * (Math.min(...f.ring.map((r) => Math.abs(r[1])).filter((v) => v > 8)) - 0.7);
      pole(q, x, f.y(x, z) + 0.1, z, 8.5, GREEN);
    }
    f.put(q);
  }
}
