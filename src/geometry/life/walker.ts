import { ARM_SWING, NARROW, P, POSE, WEAR, type BodyMesh } from './bodyMesh';
import { advance, aim, giveFeet, inStride, newFeet, newGlide, setFeet, stepFeet, stepLength, takeFeet, writeFeet, writeGlide, type Body, type Feet, type Limbs } from './gait';
import { SKELETONS, type BodyKind } from './figures';

/** One person on foot: moves only the way they face, with the speed, turning and acceleration of a person. */

const WAKE = 0.7, BRAKE = 1.5, STOP = 3;
/** rad/s and rad/s² */
const TURN = 1.9, TURN_WAKE = 7;
export const TOP_SPEED = 1.8;
/** slower than this nobody is left to the shader, m/s */
const STROLL = 0.25;

/** shoulder forwards, elbow, inwards for the left and the right arm; share of the arms' swing left and right; head down */
type Gesture = readonly [number, number, number, number, number, number, number, number, number];
export const GESTURES = {
  free: [0.02, 0.22, 0.15, 0.02, 0.22, 0.15, 1, 1, 0.03],
  lead: [.08, .76, 0, .02, .22, .15, .14, 1, .03],
  carry: [0.02, 0.24, 0.15, 0.02, 0.1, 0, 1, 0.25, 0.03],
  pockets: [-0.2, 0.62, 0.33, -0.2, 0.62, 0.33, 0.12, 0.12, 0.05],
  folded: [0.42, 1.75, 1.25, 0.36, 1.8, 1.3, 0, 0, 0],
  phone: [0.02, 0.25, 0.2, 0.42, 1.72, 0.55, 0.7, 0, 0.42],
  photo: [0.95, 1.15, 0.62, 0.95, 1.15, 0.62, 0, 0, -0.02],
  call: [0.02, 0.25, 0.2, 0.55, 2.35, 0.15, 0.7, 0, 0.06],
  umbrella: [0.02, 0.24, 0.15, 0.42, 1.85, 0.5, 1, 0, 0],
  flag: [0.05, 0.3, 0.2, 2.45, 0.35, 0, 0.8, 0, 0],
  flyers: [0.35, 1.45, 0.75, 0.15, 0.6, 0.3, 0.2, 0.5, 0],
  talk: [0.25, 1.15, 0.6, 0.35, 1.25, 0.35, 0, 0, 0],
  eat: [0.35, 1.45, 0.7, 0.75, 1.95, 0.55, 0, 0, 0.12],
  accordion: [0.3, 1.45, 0.25, 0.3, 1.45, 0.25, 0, 0, 0.12],
  lap: [0.42, 0.85, 0.6, 0.42, 0.85, 0.6, 0, 0, 0.1],
  read: [0.5, 1.3, 0.75, 0.55, 1.25, 0.6, 0, 0, 0.5],
  bouquet: [0.3, 1.3, 0.95, 0.35, 1.3, 0.85, 0, 0, 0],
  /** a mug in the right hand, the other in the pocket, round the mug as well, or showing how large it was; and drinking */
  mug: [-0.2, 0.62, 0.33, 0.3, 1.5, 0.42, 0, 0, 0.02],
  warm: [0.36, 1.52, 0.62, 0.32, 1.52, 0.5, 0, 0, 0.04],
  tell: [0.3, 1.3, 0.35, 0.28, 1.5, 0.4, 0, 0, 0],
  sip: [-0.1, 0.55, 0.3, 0.86, 2.12, 0.62, 0, 0, -0.12],
  sipWarm: [0.8, 2.1, 0.7, 0.86, 2.12, 0.62, 0, 0, -0.12],
  linked: [0.2, 1.35, 0.8, 0.02, 0.2, 0.1, 0, 1, 0],
} satisfies Record<string, Gesture>;
export type GestureName = keyof typeof GESTURES;

const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

// Seated close to a table, keep the elbows by the ribs. Fold the hands
// in toward the lap or raise them above the rim throughout the gesture.
const DINING: Partial<Record<GestureName, Gesture>> = {
  lap: [-.07, 1.38, 1.06, -.07, 1.38, 1.06, 0, 0, .1],
  talk: [.16, 2.13, .6, .19, 2.11, .35, 0, 0, 0],
  eat: [.15, 2.09, .7, .34, 2.22, .55, 0, 0, .12],
};

export class Walker implements Body {
  x = 0;
  z = 0;
  yaw = 0;
  speed = 0;
  turn = 0;
  readonly limbs: Limbs;
  readonly feet: Feet;
  gesture: GestureName = 'free';
  /** where the head turns, against the body */
  gaze = 0;
  /** height above the street of the step or lawn they stand on; null follows the ground */
  y: number | null = null;
  /** 0 out of the picture .. 1 there */
  here = 1;
  /** height of the seat, 0 standing */
  seat = 0;
  legsOut = 0.42;
  atTable = false;
  seatPitch = 0;
  seatLift = 0;
  private armPose() {
    return this.atTable ? DINING[this.gesture] ?? GESTURES[this.gesture] : GESTURES[this.gesture];
  }
  private readonly arms = [...GESTURES.free] as number[];
  private head = 0;
  private lookIn = 0;
  private lean = 0;
  private settled = false;
  /** while the shader walks them on */
  private readonly glide = newGlide();
  private glides = false;
  private clock: number;

  constructor(readonly mesh: BodyMesh, readonly slot: number, readonly kind: BodyKind, readonly size: number, private readonly R: () => number) {
    this.limbs = SKELETONS[kind];
    this.feet = newFeet(R);
    this.clock = R() * 100;
  }

  /** Heads for `yaw` at `want` m/s; `free` is how far the way ahead is clear, metres. */
  move(yaw: number, want: number, free: number, dt: number): void {
    const off = wrap(yaw - this.yaw);
    const sharp = Math.abs(off);
    this.pace(want, free, sharp, dt);
    const spin = this.spin(want, off);
    this.turn += Math.max(-TURN_WAKE * dt, Math.min(TURN_WAKE * dt, spin - this.turn));
    if (Math.abs(this.turn * dt) > sharp && this.turn * off > 0) this.turn = off / dt;
    const mid = this.yaw + (this.turn * dt) / 2;
    this.x += Math.sin(mid) * this.speed * dt;
    this.z += Math.cos(mid) * this.speed * dt;
    this.yaw = wrap(this.yaw + this.turn * dt);
  }

  private pace(want: number, free: number, sharp: number, dt: number): void {
    let limit = Math.min(TOP_SPEED, want);
    limit *= sharp < 0.5 ? 1 : sharp < 1.3 ? 1 - ((sharp - 0.5) / 0.8) * 0.72 : sharp < 1.9 ? 0.14 : 0;
    limit = Math.min(limit, Math.sqrt(2 * BRAKE * Math.max(0, free - 0.12)));
    const hard = free < 0.35 ? STOP : BRAKE;
    this.speed = Math.max(0, this.speed + Math.max(-hard * dt, Math.min(WAKE * dt, limit - this.speed)));
  }

  private spin(want: number, off: number): number {
    // nobody leans into a bend like a runner
    const most = Math.min(TURN, 1.5 / Math.max(0.4, this.speed));
    return want < 0.05 && this.speed < 0.05 && Math.abs(off) < 0.06 ? 0 : Math.max(-most, Math.min(most, off * 3));
  }

  /** Looks towards (x, z) for so many seconds, as far as the neck goes. */
  heed(x: number, z: number, seconds: number): void {
    this.gaze = Math.max(-1.15, Math.min(1.15, wrap(Math.atan2(x - this.x, z - this.z) - this.yaw)));
    this.lookIn = seconds;
  }

  /** half the width between the feet of someone who walks */
  private get half(): number {
    return this.limbs.hipX * this.size * NARROW;
  }

  /** Brings someone the shader has walked on to where the picture shows them. */
  catchUp(): void {
    if (this.glides) advance(this, this.glide, this.half);
  }

  /** Takes someone back from the shader as the picture shows them; true if there was need to. */
  land(ground: (x: number, z: number) => number): boolean {
    if (!this.glides) return false;
    this.catchUp();
    this.glides = false;
    this.lean = 0.035;
    this.mesh.p[this.slot * POSE + P.SWAY] = 0;
    giveFeet(this, this.glide, this.feet, this.limbs, this.size, this.y === null ? ground : () => ground(this.x, this.z) + this.y!);
    return true;
  }

  /**
   * Leaves the next `dt` seconds to the shader. False for those who stand, set off, stop or turn round, and where a step on the way is not `open`:
   * they need `move` and `show`.
   */
  walkOn(yaw: number, want: number, free: number, dt: number, ground: (x: number, z: number) => number, open: (x: number, z: number, x1: number, z1: number) => boolean): boolean {
    const was = this.speed, off = wrap(yaw - this.yaw);
    if (this.seat || Math.abs(off) > 1.3) return false;
    this.pace(want, free, Math.abs(off), dt);
    if (this.speed < STROLL || (this.settled && !this.glides && !inStride(this, this.feet, stepLength(this.speed, this.limbs.hip * this.size)))) {
      this.speed = was;
      return false;
    }
    this.turn = this.spin(want, off);
    if (Math.abs(this.turn * dt) > Math.abs(off)) this.turn = off / dt;
    // and a hand's breadth further, for the next look may come a little late
    const long = dt + 0.15 / this.speed;
    for (let k = 1, n = Math.ceil((this.speed * long) / 0.06), { x, z } = this; k <= n; k++) {
      const a = this.yaw + (this.turn * long * (k - 0.5)) / n, x1 = x + (Math.sin(a) * this.speed * long) / n, z1 = z + (Math.cos(a) * this.speed * long) / n;
      if (!open(x, z, x1, z1)) {
        this.speed = was;
        return false;
      }
      [x, z] = [x1, z1];
    }
    const { glide, limbs, size: s, mesh: { p }, half } = this, o = this.slot * POSE;
    const step = stepLength(this.speed, limbs.hip * s);
    if (!this.glides) takeFeet(this, glide, this.settled ? this.feet : null, step, half, (this.R() < 0.5 ? 1 : 0) + this.R() * 0.2);
    aim(this, glide, step, half);
    this.glides = this.settled = true;
    const at = (x: number, z: number) => (this.y === null ? ground(x, z) : ground(this.x, this.z) + this.y);
    const y = at(this.x, this.z), d = this.speed * dt, mid = this.yaw + (this.turn * dt) / 2;
    const g = GESTURES[this.gesture], { arms } = this;
    for (let i = 0; i < 9; i++) arms[i] = g[i];
    p[o] = this.x;
    p[o + 1] = y;
    p[o + 2] = this.z;
    p[o + P.SCALE] = s;
    p[o + P.SIN] = Math.sin(this.yaw);
    p[o + P.COS] = Math.cos(this.yaw);
    p[o + P.HEAD_YAW] = this.head;
    p[o + P.HEAD_PITCH] = g[8];
    p[o + P.FADE] = 1 - this.here;
    for (let i = 0; i < 3; i++) {
      p[o + P.LA + i] = g[i];
      p[o + P.RA + i] = g[3 + i];
    }
    writeGlide(p, o, this, glide, limbs, (at(this.x + Math.sin(mid) * d, this.z + Math.cos(mid) * d) - y) / d, g[6], g[7]);
    return true;
  }

  /** neither walks, turns nor puts a foot elsewhere */
  get rests(): boolean {
    return this.speed === 0 && Math.abs(this.turn) < 0.02 && this.feet.swing < 0 && !this.glides;
  }

  /** out of sight the feet need no care */
  forget(): void {
    this.settled = this.glides = false;
  }

  /** Feet, arms and head for this frame, into the mesh. `ground` gives the height of the street, terrain included. */
  show(dt: number, ground: (x: number, z: number) => number): void {
    const { mesh, limbs, size: s, feet, arms } = this;
    const { p } = mesh;
    const o = this.slot * POSE;
    this.clock += dt;
    const at = this.y === null ? ground : () => ground(this.x, this.z) + this.y!;
    if (!this.settled) {
      // In a distant pose this slot held the right foot’s forward offset (G.RZ).
      // Re-entering the view skips land(), even at a standstill.
      p[o + P.SWAY] = 0;
      setFeet(feet, this, limbs, s, at, this.R() * 2);
      const g = this.armPose();
      for (let i = 0; i < 9; i++) arms[i] = g[i];
      this.settled = true;
    } else if (!this.seat) stepFeet(feet, this, limbs, s, dt, at);
    p[o] = this.x;
    p[o + 1] = feet.ground;
    p[o + 2] = this.z;
    p[o + P.SCALE] = s;
    p[o + P.SIN] = Math.sin(this.yaw);
    p[o + P.COS] = Math.cos(this.yaw);
    p[o + P.FADE] = 1 - this.here;
    const still = Math.max(0, 1 - this.speed / 0.3);
    if (this.seat) {
      for (const at of [P.LX, P.RX]) {
        const side = at === P.LX ? -1 : 1;
        p[o + at] = side * (limbs.hipX + 0.02);
        p[o + at + 1] = this.legsOut + feet.stance[side < 0 ? 0 : 1];
        p[o + at + 2] = this.seatLift;
        p[o + at + 3] = this.seatPitch;
      }
      p[o + P.LYAW] = -feet.out;
      p[o + P.RYAW] = feet.out;
      p[o + P.DROP] = limbs.hip - this.seat / s;
    } else {
      // weight shifts from one leg to the other
      const idle = Math.sin(this.clock * 0.37) + Math.sin(this.clock * 0.23 + 1);
      const sway = feet.sway * 0.022 * (1 - still) + idle * 0.014 * still;
      p[o + P.SWAY] += (sway * (limbs.hip / 0.915) - p[o + P.SWAY]) * Math.min(1, dt * 6);
      writeFeet(p, o, feet, this, limbs, s, dt, true);
    }

    const k = Math.min(1, dt * 4.5);
    const g = this.armPose();
    for (let i = 0; i < 9; i++) arms[i] += (g[i] - arms[i]) * k;
    if ((this.lookIn -= dt) < 0) {
      this.lookIn = 1 + this.R() * 3.5;
      this.gaze = this.R() < 0.4 ? 0 : (this.R() - 0.5) * (still > 0.5 ? 1.5 : 0.7);
    }
    this.head += (this.gaze * (arms[8] > 0.3 ? 0.15 : 1) - this.head) * Math.min(1, dt * 3);
    p[o + P.HEAD_YAW] = this.head + this.turn * 0.18;
    p[o + P.HEAD_PITCH] = arms[8] + Math.sin(this.clock * 0.6) * 0.02;
    this.lean += ((this.speed > 0.1 ? 0.035 : this.gesture === 'accordion' ? 0.05 : 0) - this.lean) * k;
    p[o + P.LEAN] = this.lean + (this.seat ? -0.04 : Math.sin(this.clock * 1.4) * 0.006 * still);
    // each arm swings with the leg across from it
    const swing = (p[o + P.LZ] - p[o + P.RZ]) * (0.915 / limbs.hip) * (this.seat ? 0 : ARM_SWING);
    const busy = this.gesture === 'talk' || this.gesture === 'tell' || this.gesture === 'accordion' || this.gesture === 'eat' ? this.busy() : 0;
    const l = -swing * arms[6], r = swing * arms[7];
    // the hand with the mug keeps still
    const tells = this.gesture === 'tell', full = tells ? 0.15 : 1;
    p[o + P.LA] = arms[0] + l + (this.gesture === 'accordion' ? 0 : busy * (tells ? 0.18 : 0.12));
    p[o + P.LE] = arms[1] + Math.max(0, l) * 0.9 + (this.gesture === 'accordion' ? 0 : busy * (tells ? 0.32 : 0.2));
    p[o + P.LI] = arms[2] - (this.gesture === 'accordion' ? busy * 0.3 : 0);
    p[o + P.RA] = arms[3] + r + busy * full * (this.gesture === 'eat' ? 0.25 : 0.15);
    p[o + P.RE] = arms[4] + Math.max(0, r) * 0.9 + busy * full * (this.gesture === 'eat' ? 0.4 : 0.25);
    p[o + P.RI] = arms[5] - (this.gesture === 'accordion' ? busy * 0.3 : 0);
  }

  /** -1..1, gestures of hands that talk, eat or play */
  private busy(): number {
    const t = this.clock;
    return this.gesture === 'accordion' ? Math.sin(t * 2.3) : Math.max(-1, Math.min(1, Math.sin(t * 1.1) * 1.4 + Math.sin(t * 2.7) * 0.5));
  }

  hide(): void {
    this.mesh.hide(this.slot);
    this.forget();
  }
}

/** what the hands do, from what they hold */
export function hands(mask: number): GestureName {
  const has = (w: number) => ((mask >>> w) & 1) === 1;
  return has(WEAR.ACCORDION) ? 'accordion' : has(WEAR.FLAG) ? 'flag' : has(WEAR.UMBRELLA) ? 'umbrella' : has(WEAR.VEIL) ? 'bouquet' : has(WEAR.MOZART) ? 'flyers' : has(WEAR.PHONE) ? 'phone' : has(WEAR.CARRIER) ? 'carry' : 'free';
}
