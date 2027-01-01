import * as THREE from 'three';
import { BodyMesh, P, POSE, WEAR, wears } from './bodyMesh';
import { bodyShapes, SKELETONS } from './figures';
import { lifeUniforms, RIDER, rng } from './kit';
import { SEATS } from './fiaker';
import { RideMesh, type Fleet } from './ride';
import { helmetShapes } from './twoWheels';
import { outfit, type Role, type Season } from './wardrobe';

/** What nobody wears over bent legs or carries on a ride. */
const NOT_SEATED = ~wears(WEAR.SKIRT, WEAR.COAT, WEAR.CROSSBODY, WEAR.CARRIER, WEAR.PHONE, WEAR.SUNHAT);

interface Posture {
  role: Role;
  kinds: ReadonlyArray<Kind>;
  /** the body's own origin on the vehicle, on the floor below the hip */
  at: [number, number, number];
  /** height of the hip above it; undefined standing upright */
  hip?: number;
  /** ahead of the hip, for the left and the right foot, and how far they stand apart */
  feet: [number, number, number];
  lean: number;
  /** from the middle: aside, up, ahead */
  hands: [number, number, number];
  /** how far the head turns about */
  looks: number;
  pedals?: boolean;
  pack?: boolean;
  helmet?: boolean;
}
type Kind = 'man' | 'woman';
const EITHER: Kind[] = ['man', 'woman', 'man', 'man', 'woman'];

const onCoach = SEATS.map(({ drives, x, z, floor, hip, feet }): Posture => ({
  role: drives ? 'driver' : 'tourist', kinds: drives || x > 0 ? ['man'] : ['woman'], at: [x, floor, z], hip, feet: [feet, feet - 0.04, 0.11], lean: drives ? 0.05 : -0.1,
  hands: drives ? [0.075, 1.8 - floor, 0.52] : [0.07, hip + 0.12, 0.3], looks: drives ? 0.12 : 0.4,
}));
const [seatZ, seatY] = RIDER.hip;
const ON = {
  bike: { role: 'street', kinds: EITHER, at: [0, 0, seatZ], hip: seatY, feet: [0, 0, 0.12], lean: 0.16, hands: [0.25, 1.115, 0.13 - seatZ], looks: 0.15, pedals: true, pack: true },
  scooter: { role: 'street', kinds: EITHER, at: [0, 0.187, -0.07], feet: [0.12, -0.1, 0.05], lean: 0.03, hands: [0.23, 0.955, 0.35], looks: 0.12, pack: true },
  moto: { role: 'street', kinds: ['man'], at: [0, 0.3, -0.2], hip: 0.62, feet: [0.4, 0.4, 0.13], lean: 0.06, hands: [0.3, 0.81, 0.49], looks: 0.1, helmet: true },
} satisfies Record<string, Posture>;
export type Ridden = keyof typeof ON;
/** behind the wheel of a car: seen from close by only, and then by those few that are near */
const WHEEL: Posture = { role: 'street', kinds: ['man', 'woman', 'man', 'woman', 'man'], at: [0, 0, 0], hip: 0.34, feet: [0.6, 0.66, 0.1], lean: -0.2, hands: [0.16, 0.66, 0.42], looks: 0.35 };
const DRIVERS = 14;
const HELMETS = ['#e8e6e0', '#141518', '#8f1f22', '#3b4046', '#d9d3c2', '#1d3148'];

/** shoulder forwards, elbow, inwards, so that the fists meet `hands` */
function arms({ hands: [hx, hy, hz], lean }: Posture, hip: number, kind: Kind, size: number): [number, number, number] {
  const l = SKELETONS[kind];
  const upper = (l.shoulder - l.elbow) * size, fore = (l.elbow - l.wrist + 0.075 * l.arm) * size, up = (l.shoulder - l.hip) * size;
  const y = hip + up * Math.cos(lean) - hy, z = hz - up * Math.sin(lean), aside = hx - (l.shoulderX + 0.017) * size;
  const flat = Math.hypot(y, z), d = Math.min(Math.hypot(flat, aside), upper + fore - 0.005);
  const at = (a: number, b: number, c: number) => Math.acos(Math.max(-1, Math.min(1, (a * a + b * b - c * c) / (2 * a * b))));
  const bend = Math.PI - at(upper, fore, d);
  return [Math.atan2(z, y) - at(upper, d, fore) + lean, bend, -Math.asin(Math.max(-1, Math.min(1, aside / (fore * Math.sin(bend) || 1))))];
}

const HEAD = new Float32Array(3);

interface Rider {
  kind: Kind;
  slot: number;
  posture: Posture;
  seed: number;
  size: number;
  hip: number;
  arms: [number, number, number];
}

/** Coachmen, passengers and riders: the bodies of the people in the streets, seated on what moves. */
export class Crew {
  readonly group = new THREE.Group();
  private readonly meshes: Record<Kind, BodyMesh>;
  private readonly coaches: Rider[][];
  private readonly riders: Record<Ridden, Rider[]>;
  private readonly helmets: RideMesh;
  private readonly drivers: Array<Rider & { by: number }>;

  /** as many as there are places in the meshes of the vehicles */
  constructor(coaches: number, ridden: Record<Ridden, number>) {
    let seed = 7001;
    const shapes = bodyShapes(), many: Record<Kind, number> = { man: 0, woman: 0 };
    const sit = (posture: Posture, n: number): Rider => {
      const kind = posture.kinds[n % posture.kinds.length], l = SKELETONS[kind], size = posture.helmet ? 1 : 0.97 + ((n * 7) % 10) * 0.007;
      const hip = posture.hip ?? (l.hip - 0.02) * size;
      return { kind, slot: many[kind]++, posture, seed: seed++, size, hip, arms: arms(posture, hip, kind, size) };
    };
    this.coaches = Array.from({ length: coaches }, (_, c) => onCoach.map((p) => sit(p, c)));
    const row = (k: Ridden) => Array.from({ length: ridden[k] }, (_, n) => sit(ON[k], n));
    this.riders = { bike: row('bike'), scooter: row('scooter'), moto: row('moto') };
    this.drivers = Array.from({ length: DRIVERS }, (_, n) => ({ ...sit(WHEEL, n), by: -1 }));
    this.meshes = { man: new BodyMesh(shapes.man, many.man, 'riders-man', undefined, 'man'), woman: new BodyMesh(shapes.woman, many.woman, 'riders-woman', undefined, 'woman') };
    for (const k of ['man', 'woman'] as const) {
      while (this.meshes[k].alloc() >= 0);
      this.group.add(this.meshes[k].mesh);
    }
    this.helmets = new RideMesh(helmetShapes(), Math.max(1, ridden.moto), 'helmets');
    for (let n = 0; n < ridden.moto; n++) this.helmets.dress(this.helmets.take(), [HELMETS[n % HELMETS.length]]);
    this.group.add(this.helmets.mesh);
    this.setSeason('spring');
  }

  setSeason(season: Season): void {
    for (const r of [...this.coaches, ...Object.values(this.riders), this.drivers].flat()) {
      const look = outfit(rng(r.seed), r.kind, r.posture.role, season);
      look.floor = r.posture.at[1];
      look.mask &= NOT_SEATED;
      if (!r.posture.pack) look.mask &= ~wears(WEAR.BACKPACK);
      if (r.posture === WHEEL) look.mask &= ~wears(WEAR.CAP, WEAR.BEANIE);
      if (r.posture.helmet) look.mask &= ~wears(WEAR.CAP, WEAR.BEANIE);
      this.meshes[r.kind].dress(r.slot, look);
    }
  }

  /** seats them on coach `c`; the guests are `away` 0..1 */
  drive(c: number, coaches: Fleet, yaw: number, hidden: number, away: number): void {
    for (const r of this.coaches[c]) this.pose(r, coaches, c, yaw, r.posture.role === 'driver' ? hidden : Math.max(hidden, away), 0);
  }
  /** seats rider `i` on vehicle `i` that has rolled `s` metres */
  ride(kind: Ridden, i: number, on: Fleet, yaw: number, hidden: number, s: number): void {
    const r = this.riders[kind][i];
    this.pose(r, on, i, yaw, hidden, s);
    if (!r.posture.helmet) return;
    if (hidden >= 0.99) return this.helmets.hide(i);
    const l = SKELETONS[r.kind], { at, lean } = r.posture, up = (l.neck - l.hip) * r.size;
    on.toWorld(i, at[0], at[1] + r.hip + up * Math.cos(lean) + (l.chin - l.neck + 0.195) * r.size, at[2] + up * Math.sin(lean) + 0.045, HEAD, 0);
    this.helmets.pose(i, HEAD[0], HEAD[1], HEAD[2], yaw, r.size * 1.07, false);
    this.helmets.move(i, 0, 0, 0, 0, hidden);
  }

  private pose({ kind, slot, posture: q, seed, size, hip, arms: [a, e, inwards] }: Rider, on: Fleet, i: number, yaw: number, fade: number, s: number): void {
    if (fade >= 0.99) return this.meshes[kind].hide(slot);
    const { p } = this.meshes[kind], o = slot * POSE, l = SKELETONS[kind], time = lifeUniforms.uTime.value;
    on.toWorld(i, q.at[0], q.at[1], q.at[2], p, o);
    p[o + P.SCALE] = size;
    p[o + P.SIN] = Math.sin(yaw);
    p[o + P.COS] = Math.cos(yaw);
    p[o + P.LX] = -q.feet[2] / size;
    p[o + P.RX] = q.feet[2] / size;
    if (q.pedals) {
      const [cz, cy] = RIDER.crank, turn = (s / RIDER.turn + 0.25) * Math.PI * 2, z = Math.sin(turn) * RIDER.arm, y = Math.cos(turn) * RIDER.arm;
      // the ball of the foot on the pedal
      const back = cz - q.at[2] - 0.12;
      p[o + P.LZ] = (back + z) / size;
      p[o + P.LY] = (cy + y + 0.015) / size;
      p[o + P.RZ] = (back - z) / size;
      p[o + P.RY] = (cy - y + 0.015) / size;
      p[o + P.LP] = 0.12 - Math.sin(turn) * 0.1;
      p[o + P.RP] = 0.12 + Math.sin(turn) * 0.1;
    } else {
      p[o + P.LZ] = q.feet[0] / size;
      p[o + P.RZ] = q.feet[1] / size;
    }
    p[o + P.LYAW] = q.pedals ? 0 : -0.12;
    p[o + P.RYAW] = q.pedals ? 0 : 0.12;
    p[o + P.DROP] = l.hip - hip / size;
    p[o + P.FADE] = fade;
    const pull = q.role === 'driver' ? Math.sin(time * 1.3 + seed) * 0.03 : 0;
    p[o + P.LA] = a + pull;
    p[o + P.RA] = a - pull;
    p[o + P.LE] = p[o + P.RE] = e;
    p[o + P.LI] = p[o + P.RI] = inwards;
    p[o + P.LEAN] = q.lean;
    p[o + P.HEAD_YAW] = (Math.sin(time * 0.31 + seed) + Math.sin(time * 0.17 + seed * 2.3)) * q.looks;
    p[o + P.HEAD_PITCH] = 0.05 - q.lean;
  }

  /** Who sits in the car number `id`, whose hip belongs at `seat`; nobody in one that is far off. */
  steer(id: number, on: Fleet, i: number, seat: [number, number, number], yaw: number, hidden: number, near: boolean): void {
    let r = this.drivers.find((d) => d.by === id);
    if (!near) {
      if (r) this.getOut(id);
      return;
    }
    // the same one whenever there is a choice
    if (!r) for (let k = 0; k < DRIVERS && !r; k++) if (this.drivers[(id * 5 + k) % DRIVERS].by < 0) r = this.drivers[(id * 5 + k) % DRIVERS];
    if (!r) return;
    r.by = id;
    r.posture = { ...WHEEL, at: [seat[0], seat[1] - WHEEL.hip!, seat[2]] };
    this.pose(r, on, i, yaw, hidden, 0);
  }

  leave(c: number): void {
    for (const r of this.coaches[c]) this.meshes[r.kind].hide(r.slot);
  }
  getOut(id: number): void {
    for (const r of this.drivers) if (r.by === id) this.meshes[r.kind].hide(r.slot), (r.by = -1);
  }
  dismount(kind: Ridden, i: number): void {
    const r = this.riders[kind][i];
    this.meshes[r.kind].hide(r.slot);
    if (r.posture.helmet) this.helmets.hide(i);
  }

  commit(): void {
    this.meshes.man.commit();
    this.meshes.woman.commit();
    this.helmets.commit();
  }
}
