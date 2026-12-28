import * as THREE from 'three';
import { BodyMesh, P, POSE, WEAR, wears } from './bodyMesh';
import { bodyShapes, SKELETONS } from './figures';
import { lifeUniforms, rng } from './kit';
import { SEATS } from './fiaker';
import { RIDER, type RideMesh } from './ride';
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
  bike: { role: 'street', kinds: EITHER, at: [0, 0, seatZ], hip: seatY, feet: [0, 0, 0.1], lean: 0.2, hands: [0.285, 1.075, 0.2 - seatZ], looks: 0.15, pedals: true, pack: true },
  scooter: { role: 'street', kinds: EITHER, at: [0, 0.187, -0.07], feet: [0.12, -0.1, 0.05], lean: 0.03, hands: [0.23, 0.955, 0.35], looks: 0.12, pack: true },
  moto: { role: 'street', kinds: ['man'], at: [0, 0.335, -0.27], hip: 0.6, feet: [0.42, 0.42, 0.13], lean: 0.1, hands: [0.31, 0.71, 0.61], looks: 0.1, helmet: true },
} satisfies Record<string, Posture>;
export type Ridden = keyof typeof ON;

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
    this.meshes = { man: new BodyMesh(shapes.man, many.man, 'riders-man', undefined, 'man'), woman: new BodyMesh(shapes.woman, many.woman, 'riders-woman', undefined, 'woman') };
    for (const k of ['man', 'woman'] as const) {
      while (this.meshes[k].alloc() >= 0);
      this.group.add(this.meshes[k].mesh);
    }
    this.setSeason('spring');
  }

  setSeason(season: Season): void {
    for (const r of [...this.coaches, ...Object.values(this.riders)].flat()) {
      const look = outfit(rng(r.seed), r.kind, r.posture.role, season);
      look.mask &= NOT_SEATED;
      if (!r.posture.pack) look.mask &= ~wears(WEAR.BACKPACK);
      if (r.posture.helmet) look.mask &= ~wears(WEAR.CAP, WEAR.BEANIE, WEAR.SHORT_HAIR);
      // under a helmet there is no room for a real head of hair
      this.meshes[r.kind].dress(r.slot, look, r.posture.helmet);
    }
  }

  /** seats them on coach `c`; the guests are `away` 0..1 */
  drive(c: number, coaches: RideMesh, yaw: number, hidden: number, away: number): void {
    for (const r of this.coaches[c]) this.pose(r, coaches, c, yaw, r.posture.role === 'driver' ? hidden : Math.max(hidden, away), 0);
  }
  /** seats rider `i` on vehicle `i` that has rolled `s` metres */
  ride(kind: Ridden, i: number, on: RideMesh, yaw: number, hidden: number, s: number): void {
    this.pose(this.riders[kind][i], on, i, yaw, hidden, s);
  }

  private pose({ kind, slot, posture: q, seed, size, hip, arms: [a, e, inwards] }: Rider, on: RideMesh, i: number, yaw: number, fade: number, s: number): void {
    if (fade >= 0.99) return this.meshes[kind].hide(slot);
    const { p } = this.meshes[kind], o = slot * POSE, l = SKELETONS[kind], time = lifeUniforms.uTime.value;
    on.toWorld(i, q.at[0], q.at[1], q.at[2], p, o);
    p[o + P.SCALE] = size;
    p[o + P.SIN] = Math.sin(yaw);
    p[o + P.COS] = Math.cos(yaw);
    p[o + P.LX] = -q.feet[2] / size;
    p[o + P.RX] = q.feet[2] / size;
    if (q.pedals) {
      const [cz, cy] = RIDER.crank, turn = (s / RIDER.turn) * Math.PI * 2, z = Math.sin(turn) * RIDER.arm, y = Math.cos(turn) * RIDER.arm;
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

  leave(c: number): void {
    for (const r of this.coaches[c]) this.meshes[r.kind].hide(r.slot);
  }
  dismount(kind: Ridden, i: number): void {
    const r = this.riders[kind][i];
    this.meshes[r.kind].hide(r.slot);
  }

  commit(): void {
    this.meshes.man.commit();
    this.meshes.woman.commit();
  }
}
