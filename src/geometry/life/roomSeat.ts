import type { Walker } from './walker';

/** Metres above the floor and ahead of the seat centre, at the shoe sole. */
export interface Footrest {
  height: number;
  forward: number;
}

export function sit(w: Walker, height: number, rest: Footrest | undefined, variation: number) {
  // Walker solves both legs relative to the plane under the shoes. Raising
  // this plane must leave the pelvis at the same absolute seat height.
  const rise = rest?.height ?? 0;
  w.y = (w.y ?? 0) + rise;
  w.seat = height + .105 - rise;
  // Keep the ball of each foot over the rail, even on the shortest legs.
  w.legsOut = rest ? (rest.forward - .08) / w.size : .31 + variation * .035;
  w.feet.stance[0] *= rest ? .18 : .4;
  w.feet.stance[1] *= rest ? .18 : .4;
}
