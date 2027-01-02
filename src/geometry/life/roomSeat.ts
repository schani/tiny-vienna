import { BALL } from './bodyMesh';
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
  w.atTable = true;
  // Keep the ball of each foot over the rail, even on the shortest legs.
  w.legsOut = rest ? (rest.forward - .08) / w.size : (.332 + variation * .012) / w.size;
  // Shorter shins cannot reach level ground with a horizontal thigh.
  // Roll the heel up about the end of the sole instead of lowering the
  // knee into the chair. bLeg pivots at BALL, so compensate to the toe.
  if (!rest) {
    const toe = .194 * (w.kind === 'woman' ? .88 : 1);
    const { hip, knee, ankle } = w.limbs;
    const pitch = Math.max(0, (.54 / w.size - knee) / (toe - .03));
    w.seatPitch = pitch;
    w.seatLift = (toe - BALL * hip) * Math.sin(pitch);
    w.legsOut -= BALL * hip * (1 - Math.cos(pitch)) + ankle * Math.sin(pitch);
  }
  w.feet.stance[0] *= .18;
  w.feet.stance[1] *= .18;
}
