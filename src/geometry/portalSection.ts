import type { ThroughWay } from './throughWays';
import type { Pt2 } from '../types';

export const riseOf = (way: ThroughWay) => way.finish === 'singer' ? 1.34 : way.finish === 'orderCourt' ? 0.82 : way.width / 2;
export const springOf = (way: ThroughWay) => way.finish === 'tea' ? 2.78 : way.finish === 'orderGate' ? 1.6 : way.finish === 'domherren' ? 2.6 : way.finish === 'singer' ? 2.54 : way.finish === 'orderCourt' ? 2.38 : way.gilded ? 3.35 : 2.28;
export const ceiling = (way: ThroughWay) =>
  way.finish === 'zwettl' ? 3.1 : way.joins ? 2.34 : way.skylight ? 5.35 : way.arcade ? 3.45 : springOf(way) + riseOf(way);

// One cross section for the arch cut into the wall and the vault.
// A shallow segment has its centre below the springing.
export function barrel(way: ThroughWay): Pt2[] | undefined {
  if (way.finish === 'zwettl' || way.skylight || way.arcade || way.joins) return;
  const r = way.width / 2, h = ceiling(way), rise = riseOf(way);
  const radius = (r * r + rise * rise) / (2 * rise);
  const start = Math.acos(Math.min(1, r / radius));
  return Array.from({ length: 34 }, (_, j) => {
    const angle = start + (Math.PI - 2 * start) * j / 33;
    return [-radius * Math.cos(angle), j === 16 || j === 17 ? h : h - radius + radius * Math.sin(angle)] as Pt2;
  });
}
