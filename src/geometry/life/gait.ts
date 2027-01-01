import type { Pt2 } from '../../types';
import { AHEAD, ARM_SWING, BALL, BEHIND, BEND, bodyClock, buildOf, CLOCK, G, GLIDES, HEEL, NARROW, P, POSE } from './bodyMesh';

/**
 * Steps. A foot on the ground keeps its place in the world until the body has moved on far enough; then it swings to where the
 * body will want it next. Nothing here runs on time except the last step of someone who has stopped.
 */

export interface Limbs {
  hip: number;
  hipX: number;
  knee: number;
  ankle: number;
}

/** state of a pair of feet: the ground under each ankle, in the world */
export interface Feet {
  x: [number, number];
  z: [number, number];
  y: [number, number];
  yaw: [number, number];
  /** which foot is in the air, -1 none, and how far it has come */
  swing: number;
  t: number;
  fromX: number;
  fromZ: number;
  fromYaw: number;
  fromY: number;
  /** height of the pelvis below upright, metres; which side the weight is on, -1..1 */
  drop: number;
  sway: number;
  /** height of the ground the body stands on */
  ground: number;
  /** where each foot likes to stand: forwards, and turned out */
  stance: [number, number];
  out: number;
}

export const newFeet = (r: () => number): Feet => ({
  x: [0, 0], z: [0, 0], y: [0, 0], yaw: [0, 0], swing: -1, t: 0, fromX: 0, fromZ: 0, fromYaw: 0, fromY: 0, drop: 0, sway: 0, ground: 0,
  stance: [(r() - 0.5) * 0.1, (r() - 0.5) * 0.1], out: 0.06 + r() * 0.14,
});

const SWING = 2 - AHEAD - BEHIND;
/** a last or first step takes at most this long, seconds */
const SLOWEST = 0.5, QUICKEST = 0.24;

/** metres from one footfall to the next: 0.67 at 1.3 m/s for a man of 1.77 m */
export const stepLength = (speed: number, hip: number) => 0.585 * Math.sqrt((Math.max(0, speed) * hip) / 0.915);

export interface Body {
  x: number;
  z: number;
  yaw: number;
  speed: number;
  /** rad/s */
  turn: number;
}

type Ground = (x: number, z: number) => number;

const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const ease = (t: number) => t * t * (3 - 2 * t);

/** Puts the feet as they are `phase` steps after the left one came down, 0..2. */
export function setFeet(f: Feet, b: Body, l: Limbs, s: number, ground: Ground, phase: number): void {
  const step = stepLength(b.speed, l.hip * s), walks = step > 0.1;
  const fx = Math.sin(b.yaw), fz = Math.cos(b.yaw);
  f.swing = -1;
  for (const i of [0, 1] as const) {
    const u = (phase + i) % 2;
    const side = (i ? 1 : -1) * l.hipX * s * (walks ? NARROW : 1.08);
    let along = walks ? (AHEAD - u) * step : f.stance[i] * s;
    if (walks && u > AHEAD + BEHIND) {
      f.swing = i;
      f.t = (u - AHEAD - BEHIND) / SWING;
      f.fromX = b.x + fx * along + fz * side;
      f.fromZ = b.z + fz * along - fx * side;
      f.fromYaw = b.yaw;
      f.fromY = ground(f.fromX, f.fromZ);
      along += ease(f.t) * 2 * step;
    }
    f.x[i] = b.x + fx * along + fz * side;
    f.z[i] = b.z + fz * along - fx * side;
    f.y[i] = ground(f.x[i], f.z[i]);
    f.yaw[i] = b.yaw + (i ? 1 : -1) * f.out * 0.4;
  }
  f.ground = (f.y[0] + f.y[1]) / 2;
  f.drop = f.sway = 0;
}

/** Someone the shader walks on by itself, at a steady speed and turn. */
export interface Glide {
  since: number;
  /** steps since the left foot came down, 0..2 */
  phase: number;
  step: number;
  /** where each foot stands, or left the ground: metres across and along from the body as it was at `since` */
  x: [number, number];
  z: [number, number];
}
export const newGlide = (): Glide => ({ since: 0, phase: 0, step: 1, x: [0, 0], z: [0, 0] });

const LIFTS = AHEAD + BEHIND;
const turned = (x: number, z: number, a: number): Pt2 => [x * Math.cos(a) + z * Math.sin(a), z * Math.cos(a) - x * Math.sin(a)];
/** across, along and yaw after `t` seconds: the shader's bWay */
const way = (b: Body, t: number): [number, number, number] => {
  const bend = Math.max(-BEND, Math.min(BEND, (b.turn * t) / 2)), chord = b.speed * t * (1 - (bend * bend) / 6);
  return [Math.sin(bend) * chord, Math.cos(bend) * chord, 2 * bend];
};
/** where a foot that came down `u` steps ago comes down next */
const landing = (b: Body, g: Glide, u: number, side: number): Pt2 => {
  const [x, z, yaw] = way(b, ((2 - u) * g.step) / b.speed);
  const [tx, tz] = turned(side, AHEAD * g.step, yaw);
  return [x + tx, z + tz];
};
/** the shader's bStride: a foot after `age` seconds, less than four steps, and how many steps ago it came down */
const footAt = (b: Body, g: Glide, i: 0 | 1, half: number, age: number): [number, number, number] => {
  const side = i ? half : -half;
  let was = (g.phase + i) % 2, u = was + (b.speed * age) / g.step, from: Pt2 = [g.x[i], g.z[i]];
  if (u > 2) {
    // down by now, and soon up again
    from = landing(b, g, was, side);
    was -= 2;
    u -= 2;
  }
  if (u <= LIFTS) return [...from, u];
  const [x, z] = landing(b, g, was, side), e = ease(Math.min(1, (u - LIFTS) / SWING));
  return [from[0] + (x - from[0]) * e, from[1] + (z - from[1]) * e, u];
};

const ageOf = (g: Glide) => (Math.fround(bodyClock.value) - Math.fround(g.since) + CLOCK) % CLOCK;

/** Moves a body on to this moment, as the shader does. The feet are then where they are, also the one in the air: `aim` must follow. */
export function advance(b: Body, g: Glide, half: number): void {
  const age = ageOf(g);
  if (!age) return;
  g.since = bodyClock.value;
  const [x, z, yaw] = way(b, age);
  for (const i of [0, 1] as const) {
    const [fx, fz] = footAt(b, g, i, half, age);
    [g.x[i], g.z[i]] = turned(fx - x, fz - z, -yaw);
  }
  const [dx, dz] = turned(x, z, b.yaw);
  b.x += dx;
  b.z += dz;
  b.yaw = wrap(b.yaw + yaw);
  g.phase = (g.phase + (b.speed * age) / g.step) % 2;
}

/** After a new speed or turn: the standing foot stays, the one in the air goes on from where it is to another place. */
export function aim(b: Body, g: Glide, step: number, half: number): void {
  const i = g.phase < 1 ? 0 : 1;
  const was = g.phase % 1, due = AHEAD - g.z[i] / step;
  g.step = step;
  let share = Math.max(0, Math.min(LIFTS - 1 + 1e-4, due));
  if (was > LIFTS - 1) {
    // the other foot is in the air and stays there, with time left to reach the ground
    share = Math.max(LIFTS - 1 + 1e-4, Math.min(due, Math.max(was, 0.75), 0.95));
    const k = i ? 0 : 1, [x, z] = landing(b, g, 1 + share, k ? half : -half);
    if (Math.hypot(x - g.x[k], z - g.z[k]) > (1 - ease((1 + share - LIFTS) / SWING)) * 2 * step + 0.1) share = Math.min(share, 0.75);
  }
  g.phase = (i + share) % 2;
  for (const k of [0, 1] as const) {
    const u = (g.phase + k) % 2;
    if (u <= LIFTS) continue;
    const e = ease((u - LIFTS) / SWING), [x, z] = landing(b, g, u, k ? half : -half);
    g.x[k] = (g.x[k] - x * e) / (1 - e);
    g.z[k] = (g.z[k] - z * e) / (1 - e);
  }
}

/** Takes over the feet as they stand; or `phase` steps into the walk. */
export function takeFeet(b: Body, g: Glide, f: Feet | null, step: number, half: number, phase = 0): void {
  for (const i of [0, 1] as const) {
    const u = (phase + i) % 2;
    [g.x[i], g.z[i]] = f ? turned(f.x[i] - b.x, f.z[i] - b.z, -b.yaw) : [i ? half : -half, (AHEAD - u + 2 * ease(Math.max(0, (u - LIFTS) / SWING))) * step];
  }
  g.phase = f ? (f.swing >= 0 ? (LIFTS + SWING * f.t + 2 - f.swing) % 2 : g.z[0] > g.z[1] ? 0 : 1) : phase;
  g.since = bodyClock.value;
}

/** Whether the shader can go on from here: not from two feet that both stand far back. */
export const inStride = (b: Body, f: Feet, step: number): boolean =>
  f.swing >= 0 || Math.max(...f.x.map((x, i) => (x - b.x) * Math.sin(b.yaw) + (f.z[i] - b.z) * Math.cos(b.yaw))) > (AHEAD - 0.3) * step;

/** From the shader's feet to one's own. */
export function giveFeet(b: Body, g: Glide, f: Feet, l: Limbs, s: number, ground: Ground): void {
  f.swing = -1;
  for (const i of [0, 1] as const) {
    const [dx, dz] = turned(g.x[i], g.z[i], b.yaw), u = (g.phase + i) % 2;
    f.x[i] = b.x + dx;
    f.z[i] = b.z + dz;
    f.y[i] = ground(f.x[i], f.z[i]);
    f.yaw[i] = b.yaw + (i ? 0.05 : -0.05);
    if (u <= LIFTS) continue;
    f.swing = i;
    f.t = (u - LIFTS) / SWING;
  }
  f.ground = (f.y[0] + f.y[1]) / 2;
  f.drop = f.sway = 0;
  const i = f.swing as 0 | 1;
  if (f.swing < 0) return;
  // the foot in the air must have left the ground where the rest of its swing begins just here
  const [x, z] = [f.x[i], f.z[i]], e = Math.max(0.01, Math.min(0.98, ease(f.t)));
  Object.assign(f, { fromX: x, fromZ: z, fromY: f.y[i], fromYaw: f.yaw[i] });
  stepFeet(f, b, l, s, 0, ground);
  f.fromX = x - (f.x[i] - x) / (1 - e);
  f.fromZ = z - (f.z[i] - z) / (1 - e);
}

/** Leaves someone to the shader. Arms and head go into the pose as if they stood. */
export function writeGlide(p: Float32Array, o: number, b: Body, g: Glide, l: Limbs, climb: number, swingL: number, swingR: number): void {
  p[o + G.SPEED] = b.speed;
  p[o + G.TURN] = b.turn;
  p[o + G.SINCE] = g.since;
  p[o + G.PHASE] = g.phase;
  p[o + G.CLIMB] = climb;
  p[o + G.STEP] = g.step;
  p[o + G.BUILD] = buildOf(l.hip, l.ankle, l.hipX);
  p[o + G.SWING_L] = swingL;
  p[o + G.SWING_R] = swingR;
  p[o + G.LX] = g.x[0];
  p[o + G.LZ] = g.z[0];
  p[o + G.RX] = g.x[1];
  p[o + G.RZ] = g.z[1];
  p[o + P.FADE] += GLIDES;
}

/** Advances the feet by `dt` under a body that has already moved. `s`: size of the person. */
export function stepFeet(f: Feet, b: Body, l: Limbs, s: number, dt: number, ground: Ground): void {
  const hip = l.hip * s;
  const fx = Math.sin(b.yaw), fz = Math.cos(b.yaw);
  const step = stepLength(b.speed, hip);
  const moving = Math.min(1, b.speed / 0.25);
  const wide = l.hipX * s * (1.08 - (1.08 - NARROW) * moving);
  const local = (i: number) => (f.x[i] - b.x) * fx + (f.z[i] - b.z) * fz;
  if (f.swing < 0) {
    // the foot most out of place goes first
    let worst = 1, foot = -1;
    const back = BEHIND * Math.max(step, 0.2 * hip);
    for (const i of [0, 1] as const) {
      const along = local(i), side = (f.x[i] - b.x) * fz - (f.z[i] - b.z) * fx;
      const turned = Math.abs(wrap(f.yaw[i] - b.yaw - (i ? 1 : -1) * f.out));
      const off = Math.abs(side - (i ? 1 : -1) * wide);
      const need = moving > 0.3
        ? Math.max(-along / back, off / (0.24 * hip), turned / 0.9)
        : Math.max(Math.hypot(along - f.stance[i] * s, off) / (0.085 * hip), turned / 0.35);
      if (need > worst) {
        worst = need;
        foot = i;
      }
    }
    if (foot >= 0) {
      f.swing = foot;
      f.t = 0;
      f.fromX = f.x[foot];
      f.fromZ = f.z[foot];
      f.fromY = f.y[foot];
      f.fromYaw = f.yaw[foot];
    }
  }
  if (f.swing >= 0) {
    const i = f.swing as 0 | 1, sg = i ? 1 : -1;
    // down again before the leg that carries the body runs out of reach
    const reach = Math.max(0, local(1 - i) + (1 - AHEAD) * step);
    const rate = Math.max(step > 0.05 ? b.speed / (SWING * step) : 0, 1 / SLOWEST, Math.min(1 / QUICKEST, ((1 - f.t) * b.speed) / (reach + 0.01)));
    f.t = Math.min(1, f.t + rate * dt);
    // where the body will be when the foot comes down
    const left = (1 - f.t) / rate;
    const yaw = b.yaw + b.turn * left, mid = b.yaw + b.turn * left * 0.5;
    const ahead = AHEAD * step * moving + f.stance[i] * s * (1 - moving);
    const gx = Math.sin(yaw), gz = Math.cos(yaw);
    const toX = b.x + Math.sin(mid) * b.speed * left + gx * ahead + gz * sg * wide;
    const toZ = b.z + Math.cos(mid) * b.speed * left + gz * ahead - gx * sg * wide;
    const e = ease(f.t);
    f.x[i] = f.fromX + (toX - f.fromX) * e;
    f.z[i] = f.fromZ + (toZ - f.fromZ) * e;
    f.y[i] = f.fromY + (ground(toX, toZ) - f.fromY) * e;
    f.yaw[i] = f.fromYaw + wrap(yaw + sg * f.out * (1 - 0.6 * moving) - f.fromYaw) * e;
    if (f.t >= 1) f.swing = -1;
  }
  f.ground += ((f.y[0] + f.y[1]) / 2 - f.ground) * Math.min(1, dt * 9);
  const weight = f.swing < 0 ? 0 : f.swing ? -1 : 1;
  f.sway += (weight - f.sway) * Math.min(1, dt * 7);
}

/**
 * Writes feet and pelvis of a person into the pose. The same place, size and yaw must go into the pose, or the feet slide.
 * `balance`: constrain the pelvis during a close-up human step.
 */
export function writeFeet(p: Float32Array, o: number, f: Feet, b: Body, l: Limbs, s: number, dt: number, balance = false): void {
  const fx = Math.sin(b.yaw), fz = Math.cos(b.yaw);
  const step = Math.max(0.25 * l.hip, stepLength(b.speed, l.hip * s) / s);
  const effort = Math.min(1, b.speed / 0.7);
  const leg = (l.hip - l.ankle) * 0.985;
  // During braking or a sideways avoidance step, the route can outrun both
  // feet. Keep the pelvis within half a step of their support segment. Shift
  // the render origin and compensate both leg targets, never the footfalls.
  let x = b.x, z = b.z;
  if (balance) {
    const sway = p[o + P.SWAY] * s;
    const ax = f.x[0] - x - fz * sway, az = f.z[0] - z + fx * sway;
    const ux = f.x[1] - f.x[0], uz = f.z[1] - f.z[0];
    const t = Math.min(1, Math.max(0, -(ax * ux + az * uz) / (ux * ux + uz * uz || 1)));
    const dx = ax + t * ux, dz = az + t * uz, d2 = dx * dx + dz * dz;
    const reach = step * s * 0.49;
    if (d2 > reach * reach) {
      const k = 1 - reach / Math.sqrt(d2);
      x += dx * k;
      z += dz * k;
      p[o + P.X] = x;
      p[o + P.Z] = z;
    }
  }
  let drop = 0.004;
  for (const i of [0, 1] as const) {
    const dx = (f.x[i] - x) / s, dz = (f.z[i] - z) / s;
    const along = dx * fx + dz * fz, side = dx * fz - dz * fx;
    let lift = (f.y[i] - f.ground) / s, pitch: number;
    const off = -0.68 * effort, on = 0.3 * effort;
    if (f.swing === i) {
      const t = f.t;
      pitch = t < 0.45 ? -off + (off + 0.1 * effort) * ease(t / 0.45) : 0.1 * effort - (0.1 * effort + on) * ease((t - 0.45) / 0.55);
      lift += Math.sin(Math.PI * t) * (0.035 + 0.02 * effort) * (l.hip / 0.915);
    } else {
      // rolls from the heel over the ball of the foot
      const k = along / step;
      pitch = k > 0.24 ? -on * Math.min(1, (k - 0.24) / (AHEAD - 0.24)) : k < -0.16 ? -off * Math.min(1, ((-0.16 - k) / (BEHIND - 0.16)) ** 1.4) : 0;
    }
    const at = o + (i ? P.RX : P.LX);
    p[at] = side;
    p[at + 1] = along;
    p[at + 2] = lift;
    p[at + 3] = pitch;
    p[o + (i ? P.RYAW : P.LYAW)] = wrap(f.yaw[i] - b.yaw);
    if (f.swing === i) continue;
    // how low the hip must come for the leg to reach
    const piv = (pitch > 0 ? BALL : HEEL) * l.hip;
    const yaw = f.yaw[i] - b.yaw;
    const roll = piv - Math.cos(pitch) * piv + Math.sin(pitch) * l.ankle;
    const ankleZ = along + Math.cos(yaw) * roll, ankleY = lift + Math.sin(pitch) * piv + Math.cos(pitch) * l.ankle;
    const across = side + Math.sin(yaw) * roll - (i ? 1 : -1) * l.hipX - p[o + P.SWAY];
    drop = Math.max(drop, l.hip - ankleY - Math.sqrt(Math.max(0.01, leg * leg - ankleZ * ankleZ - across * across)));
  }
  f.drop = drop > f.drop ? drop : Math.max(drop, f.drop - 0.5 * dt);
  p[o + P.DROP] = f.drop;
}

/** Where a sole really is, in the world, after the leg's reach: the shader's own sum. For checks. */
export function soleInWorld(p: Float32Array, o: number, l: Limbs, right: boolean): [number, number, number] {
  const at = o + (right ? P.RX : P.LX);
  const yaw = p[o + (right ? P.RYAW : P.LYAW)], pitch = p[at + 3];
  const piv = (pitch > 0 ? BALL : HEEL) * l.hip;
  const f = [Math.sin(yaw), Math.cos(yaw)];
  const along = piv - Math.cos(pitch) * piv + Math.sin(pitch) * l.ankle;
  const ankle = [p[at] + f[0] * along, p[at + 2] + Math.sin(pitch) * piv + Math.cos(pitch) * l.ankle, p[at + 1] + f[1] * along];
  const hip = [(right ? 1 : -1) * l.hipX + p[o + P.SWAY], l.hip - p[o + P.DROP], 0];
  const v = ankle.map((a, i) => a - hip[i]);
  const r = Math.hypot(...v), k = Math.min(1, ((l.hip - l.ankle) * 0.9995) / r);
  // what the leg cannot reach pulls the foot along
  const dx = p[at] + v[0] * (k - 1), dy = p[at + 2] + v[1] * (k - 1), dz = p[at + 1] + v[2] * (k - 1);
  const s = p[o + P.SCALE], sin = p[o + P.SIN], cos = p[o + P.COS];
  return [p[o] + s * (cos * dx + sin * dz), p[o + 1] + s * dy, p[o + 2] + s * (cos * dz - sin * dx)];
}

/** The full pose of someone the shader walks on: the shader's own sum. For checks. */
export function poseNow(p: Float32Array, o: number, l: Limbs): Float32Array {
  const q = p.slice(o, o + POSE);
  if (q[P.FADE] < GLIDES) return q;
  const b: Body = { x: q[P.X], z: q[P.Z], yaw: Math.atan2(q[P.SIN], q[P.COS]), speed: q[G.SPEED], turn: q[G.TURN] };
  const g: Glide = { since: q[G.SINCE], phase: q[G.PHASE], step: q[G.STEP], x: [q[G.LX], q[G.RX]], z: [q[G.LZ], q[G.RZ]] };
  const age = ageOf(g), half = l.hipX * q[P.SCALE] * NARROW;
  const f = newFeet(() => 0.5), y = q[P.Y] + q[G.CLIMB] * b.speed * age;
  for (const i of [0, 1] as const) {
    const [x, z, u] = footAt(b, g, i, half, age), [dx, dz] = turned(x, z, b.yaw);
    f.x[i] = b.x + dx;
    f.z[i] = b.z + dz;
    f.y[i] = y;
    if (u <= LIFTS || u >= 2) continue;
    f.swing = i;
    f.t = (u - LIFTS) / SWING;
  }
  advance(b, g, half);
  f.yaw = [b.yaw - 0.05, b.yaw + 0.05];
  f.ground = y;
  q[P.X] = b.x;
  q[P.Y] = y;
  q[P.Z] = b.z;
  q[P.SIN] = Math.sin(b.yaw);
  q[P.COS] = Math.cos(b.yaw);
  const [left, right] = [q[G.SWING_L], q[G.SWING_R]];
  q[P.SWAY] = 0;
  writeFeet(q, 0, f, b, l, q[P.SCALE], 0);
  const swing = (q[P.RZ] - q[P.LZ]) * (0.915 / l.hip) * ARM_SWING;
  q[P.LA] += swing * left;
  q[P.LE] += Math.max(0, swing) * 0.9 * left;
  q[P.RA] -= swing * right;
  q[P.RE] += Math.max(0, -swing) * 0.9 * right;
  q[P.LEAN] = l.hipX ? 0.035 : 0;
  q[P.FADE] -= GLIDES;
  return q;
}
