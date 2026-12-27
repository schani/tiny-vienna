import { add, bend, cross, euler, applyR, lerp, mul, norm, sub, type V3 } from './math.ts';
import type { Sculpt } from './sculpt.ts';
import { human, type HumanOpt, type Joints } from './figure.ts';

export interface HorseOpt {
  /**
   * stand | walk (one foreleg lifted) | trot | levade (rearing, balanced on bent hind legs) | gallop.
   * Override any hoof with hoofFL/FR/HL/HR (own left is +X, front +Z).
   */
  pose?: 'stand' | 'walk' | 'trot' | 'levade' | 'gallop';
  /** nose-up body pitch in degrees (levade defaults to 38) */
  pitch?: number;
  hoofFL?: V3; hoofFR?: V3; hoofHL?: V3; hoofHR?: V3;
  /** neck: 0 = stretched forward, 1 = upright arched (default .75); turn toward own left in degrees */
  neck?: number;
  turn?: number;
  /** nose angle: 0 = straight out, 90 = straight down (default 55) */
  nose?: number;
  tail?: 'down' | 'flow' | V3[];
  tone?: string;
  maneTone?: string;
  /** saddlecloth tone, or true for same tone */
  saddle?: boolean | string;
  girth?: number;
  wings?: boolean;
}
export interface HorseJoints {
  /** seat position, plus local frame vectors to place a rider */
  seat: V3; up: V3; forward: V3; pitch: number; poll: V3; muzzle: V3; withers: V3; croup: V3; chest: V3;
  hoofFL: V3; hoofFR: V3; hoofHL: V3; hoofHR: V3;
}

/** Warmblood horse, 1.6 m at the withers, 2.4 m long, hooves on y=0, facing +Z. */
export function horse(s: Sculpt, o: HorseOpt = {}): HorseJoints {
  return s.piece(() => {
    const m = o.tone ?? s.tone;
    const mm = o.maneTone ?? m;
    const g = o.girth ?? 1;
    const pose = o.pose ?? 'walk';
    const pitch = o.pitch ?? (pose === 'levade' ? 38 : pose === 'gallop' ? 8 : 0);
    const R = euler(-pitch, 0, 0);
    // rotate about the hip
    const hip: V3 = pose === 'levade' ? [0, 1.08, -0.42] : [0, 1.22, -0.6];
    const B = (x: number, y: number, z: number): V3 => add(hip, applyR(R, [x, y, z]));
    const up = applyR(R, [0, 1, 0]);
    const fwd = applyR(R, [0, 0, 1]);

    const croup = B(0, 0.1, -0.06);
    const barrel = B(0, -0.02, 0.5);
    const chest = B(0, 0.0, 1.0);
    const withers = B(0, 0.28, 0.92);
    s.ell(B(0, 0.04, -0.04), [0.27 * g, 0.3 * g, 0.36], { m, k: 0.12, rx: -pitch });
    s.ell(barrel, [0.29 * g, 0.31 * g, 0.62], { m, k: 0.14, rx: -pitch });
    s.ell(chest, [0.26 * g, 0.33 * g, 0.34], { m, k: 0.12, rx: -pitch });
    s.limb(B(0, 0.2, 0.4), withers, 0.14, 0.12, { m, k: 0.12 });
    for (const sx of [-1, 1]) {
      s.ell(B(sx * 0.17 * g, -0.02, -0.08), [0.15, 0.3, 0.26], { m, k: 0.06, rx: -pitch + 12 });
      s.ell(B(sx * 0.17 * g, -0.0, 1.02), [0.12, 0.28, 0.18], { m, k: 0.05, rx: -pitch - 18 });
    }

    // legs
    const P: Record<string, V3[]> = {
      stand: [[0.17, 0, 0.5], [-0.17, 0, 0.42], [0.17, 0, -0.78], [-0.17, 0, -0.62]],
      walk: [[0.17, 0, 0.4], [-0.17, 0.42, 0.92], [0.17, 0, -0.95], [-0.17, 0, -0.45]],
      trot: [[0.17, 0.05, 0.25], [-0.17, 0.55, 0.95], [0.17, 0, -0.42], [-0.17, 0.22, -1.1]],
      levade: [[0.18, 1.35, 0.95], [-0.18, 1.2, 0.88], [0.2, 0, -0.5], [-0.2, 0, -0.32]],
      gallop: [[0.16, 0.65, 1.15], [-0.16, 0.5, 1.0], [0.16, 0, -1.05], [-0.16, 0, -0.85]],
    };
    const hf = P[pose];
    const hFL = o.hoofFL ?? hf[0];
    const hFR = o.hoofFR ?? hf[1];
    const hHL = o.hoofHL ?? hf[2];
    const hHR = o.hoofHR ?? hf[3];
    const foreleg = (sx: number, h: V3) => {
      const sh = B(sx * 0.17 * g, -0.18, 1.0);
      const kn = bend(sh, add(h, [0, 0.12, 0]), 0.46, 0.44, add(mul(fwd, 1), [0, 0.15, 0]));
      const fet = kn.end;
      s.limb(sh, kn.joint, 0.115, 0.062, { m, k: 0.08 });
      s.ball(kn.joint, 0.066, { m, k: 0.02 });
      s.limb(kn.joint, fet, 0.052, 0.042, { m, k: 0.02 });
      const down = norm(sub(fet, kn.joint));
      const toe = add(fet, add(mul(down, 0.09), mul(fwd, 0.05)));
      s.ball(fet, 0.052, { m, k: 0.02 });
      s.limb(fet, toe, 0.044, 0.07, { m, k: 0.015 });
      return toe;
    };
    const hindleg = (sx: number, h: V3) => {
      const st = B(sx * 0.17 * g, -0.16, 0.02);
      // hip->stifle->hock->fetlock: solve hock behind, stifle in front
      const fet = add(h, [0, 0.12, 0]);
      const hock = bend(st, fet, 0.5, 0.46, [0, 0.1, -1]);
      const stifle = add(lerp(st, hock.joint, 0.42), mul(fwd, 0.1));
      s.limb(st, stifle, 0.2, 0.135, { m, k: 0.09 });
      s.limb(stifle, hock.joint, 0.125, 0.062, { m, k: 0.06 });
      s.ball(hock.joint, 0.068, { m, k: 0.02 });
      s.limb(hock.joint, hock.end, 0.056, 0.046, { m, k: 0.02 });
      s.ball(hock.end, 0.054, { m, k: 0.02 });
      const toe = add(hock.end, [0, -0.085, 0.045]);
      s.limb(hock.end, toe, 0.046, 0.072, { m, k: 0.015 });
      return toe;
    };
    const tFL = foreleg(1, hFL);
    const tFR = foreleg(-1, hFR);
    const tHL = hindleg(1, hHL);
    const tHR = hindleg(-1, hHR);

    // neck & head
    const n = o.neck ?? 0.75;
    const turn = ((o.turn ?? 0) * Math.PI) / 180;
    const el = 0.35 + n * 0.75 + (pitch * Math.PI) / 180 * 0.45;
    const nd: V3 = [Math.sin(turn) * Math.cos(el), Math.sin(el), Math.cos(turn) * Math.cos(el)];
    const nb = B(0, 0.14, 1.1);
    const poll = add(nb, mul(nd, 0.66));
    const crest = add(add(nb, mul(nd, 0.38)), mul(norm([-nd[0] * nd[1], Math.hypot(nd[0], nd[2]), -nd[2] * nd[1]]), 0.09));
    s.limb(B(0, 0.02, 1.08), add(nb, mul(nd, 0.4)), 0.235, 0.15, { m, k: 0.12, squash: [[1, 0, 0], 0.75] });
    s.tube([withers, crest, poll], [0.13, 0.11, 0.095], { m, k: 0.08, squash: [[1, 0, 0], 0.8] });
    const na = ((o.nose ?? 55) * Math.PI) / 180;
    const t2 = turn * 1.3;
    const hd: V3 = [Math.sin(t2) * Math.cos(na), -Math.sin(na), Math.cos(t2) * Math.cos(na)];
    const muzzle = add(poll, mul(hd, 0.5));
    const side = norm(cross([0, 1, 0], [Math.sin(t2), 0, Math.cos(t2)]));
    s.limb(poll, lerp(poll, muzzle, 0.45), 0.125, 0.1, { m, k: 0.05, squash: [side, 0.82] });
    s.limb(lerp(poll, muzzle, 0.4), muzzle, 0.1, 0.075, { m, k: 0.03, squash: [side, 0.88] });
    const jaw = add(lerp(poll, muzzle, 0.22), mul(norm(cross(side, hd)), -0.05));
    s.ball(jaw, 0.095, { m, k: 0.04 });
    for (const sx of [-1, 1]) {
      const e = add(poll, add(mul(side, sx * 0.055), [0, 0.07, 0]));
      s.limb(e, add(e, add(mul(side, sx * 0.015), [0, 0.11, 0.01])), 0.03, 0.01, { m, k: 0.01 });
    }
    // mane
    for (let i = 0; i < 9; i++) {
      const t = i / 8;
      const p = t < 0.5 ? lerp(withers, crest, t * 2) : lerp(crest, poll, t * 2 - 1);
      const q = add(p, [-0.1, 0.04, 0]);
      s.tube([add(p, [0, 0.09, -0.02]), add(q, [-0.03, -0.04, -0.04]), add(q, [-0.02, -0.17, -0.06])], [0.045, 0.045, 0.022], { m: mm, k: 0.02 });
    }
    s.limb(add(poll, [0, 0.08, 0.02]), add(lerp(poll, muzzle, 0.35), mul(norm(cross(side, hd)), 0.08)), 0.035, 0.015, { m: mm, k: 0.02 });
    // tail
    const dock = B(0, 0.12, -0.36);
    const tail: V3[] = Array.isArray(o.tail)
      ? o.tail
      : o.tail === 'flow'
        ? [dock, add(dock, [0, 0.08, -0.22]), add(dock, [0, -0.2, -0.5]), add(dock, [0, -0.62, -0.66])]
        : [dock, add(dock, [0, 0.0, -0.16]), add(dock, [0, -0.4, -0.22]), add(dock, [0, -0.85, -0.17])];
    s.tube(tail, tail.map((_, i) => [0.055, 0.085, 0.11, 0.05][Math.min(3, i)]), { m: mm, k: 0.05, folds: { n: 6, amp: 0.014, twist: 1.5 } });

    const seat = B(0, 0.36, 0.5);
    if (o.saddle) {
      const sm = typeof o.saddle === 'string' ? o.saddle : m;
      s.ell(B(0, 0.05, 0.42), [0.315 * g, 0.31, 0.34], { m: sm, k: 0.01, rx: -pitch });
      s.ell(B(0, 0.3, 0.5), [0.17, 0.07, 0.27], { m: sm, k: 0.03, rx: -pitch });
      s.tube([B(0.2 * g, 0.1, 1.2), B(0, -0.06, 1.33), B(-0.2 * g, 0.1, 1.2)], 0.022, { m: sm, k: 0.01 });
      for (const sx of [-1, 1]) s.limb(add(muzzle, mul(side, sx * 0.05)), B(sx * 0.07, 0.42, 0.72), 0.012, 0.012, { m: sm, k: 0.004 });
    }
    if (o.wings) {
      // long Pegasus wings
      for (const sx of [-1, 1]) {
        const root = B(sx * 0.18, 0.2, 0.75);
        const dir = norm([sx * 0.55, 0.9, -0.55]);
        const span = 1.55;
        const tip = add(root, mul(dir, span));
        s.tube([root, add(lerp(root, tip, 0.5), [0, 0.15, 0.1]), tip], [0.1, 0.1, 0.04], { m, k: 0.04 });
        for (let i = 0; i < 9; i++) {
          const t = (i + 0.4) / 9;
          const a = add(lerp(root, tip, t), [0, Math.sin(t * Math.PI) * 0.13, 0.05]);
          const L = 0.55 + 0.55 * Math.sin((0.2 + t * 0.6) * Math.PI);
          s.limb(a, add(a, [sx * 0.12 * t, -L * 0.55, -L * 0.8]), 0.13, 0.085, { m, k: 0.03, squash: [[1, 0, 0], 0.6] });
        }
      }
    }
    return { seat, up, forward: fwd, pitch, poll, muzzle, withers, croup, chest, hoofFL: tFL, hoofFR: tFR, hoofHL: tHL, hoofHR: tHR };
  });
}

/**
 * Seat a rider. Options are the human() options with hands relative to the RIDER frame (seat at pelvis height 0.96, facing +Z).
 * By default both hands hold the reins. Returns the joints in the horse's frame, ready for props.
 */
export function rider(s: Sculpt, h: HorseJoints, o: HumanOpt = {}): Joints {
  const scale = 1.12; // sculptors favour the rider over the horse
  const pos = add(h.seat, [0, -0.9 * scale, 0]);
  const j = s.at({ pos, scale }, () =>
    human(s, {
      pelvis: [0, 0.98, -0.02],
      lean: h.pitch * 0.15,
      footL: [0.36, 0.3, 0.26],
      footR: [-0.36, 0.3, 0.26],
      kneeL: [0.6, 0.2, 1],
      kneeR: [-0.6, 0.2, 1],
      handL: [0.07, 1.2, 0.36],
      handR: [-0.07, 1.18, 0.36],
      elbowL: [0.7, -0.5, -0.3],
      elbowR: [-0.7, -0.5, -0.3],
      dress: 'trousers',
      ...o,
    })
  );
  const P = (v: V3): V3 => add(pos, mul(v, scale));
  return { ...j, head: P(j.head), neck: P(j.neck), chest: P(j.chest), pelvis: P(j.pelvis), shoulderL: P(j.shoulderL), shoulderR: P(j.shoulderR),
    elbowL: P(j.elbowL), elbowR: P(j.elbowR), handL: P(j.handL), handR: P(j.handR), kneeL: P(j.kneeL), kneeR: P(j.kneeR), footL: P(j.footL), footR: P(j.footR) };
}

/** Lion, 1.0 m at the shoulder, facing +Z. pose: stand | sit | lie. */
export function lion(s: Sculpt, o: { tone?: string; pose?: 'stand' | 'sit' | 'lie'; turn?: number; female?: boolean } = {}) {
  return s.piece(() => {
    const m = o.tone ?? s.tone;
    const p = o.pose ?? 'stand';
    const y = p === 'lie' ? 0.32 : 0.78;
    const hy = p === 'stand' ? 0.76 : p === 'sit' ? 0.34 : 0.3;
    const chest: V3 = [0, y, 0.45];
    const hip: V3 = [0, hy, -0.45];
    s.limb(hip, chest, 0.21, 0.25, { m, k: 0.1 });
    for (const sx of [-1, 1]) {
      if (p === 'lie') s.tube([[sx * 0.18, 0.25, 0.4], [sx * 0.2, 0.08, 0.6], [sx * 0.17, 0.07, 1.0]], [0.12, 0.08, 0.08], { m, k: 0.05 });
      else s.tube([[sx * 0.15, y - 0.1, 0.45], [sx * 0.16, 0.38, 0.5], [sx * 0.16, 0.07, 0.52], [sx * 0.16, 0.06, 0.64]], [0.12, 0.08, 0.065, 0.075], { m, k: 0.05 });
      if (p === 'stand') s.tube([[sx * 0.15, hy - 0.05, -0.45], [sx * 0.17, 0.42, -0.35], [sx * 0.17, 0.28, -0.56], [sx * 0.17, 0.06, -0.5], [sx * 0.17, 0.06, -0.36]], [0.15, 0.11, 0.07, 0.065, 0.07], { m, k: 0.05 });
      else s.tube([[sx * 0.18, hy, -0.4], [sx * 0.26, 0.26, -0.1], [sx * 0.26, 0.07, -0.3], [sx * 0.25, 0.07, 0.05]], [0.17, 0.13, 0.08, 0.075], { m, k: 0.06 });
    }
    const a = ((o.turn ?? 0) * Math.PI) / 180;
    const fd: V3 = [Math.sin(a), 0, Math.cos(a)];
    const hd = add(chest, add([0, 0.36, 0.1], mul(fd, 0.12)));
    if (!o.female) {
      s.ell(add(hd, [0, -0.1, -0.06]), [0.27, 0.32, 0.22], { m, k: 0.06 });
      for (let i = 0; i < 12; i++) {
        const t = (i / 12) * 6.283;
        s.limb(add(hd, mul(fd, -0.02)), add(hd, add([Math.cos(t) * 0.25 * fd[2], Math.sin(t) * 0.25 - 0.03, -Math.cos(t) * 0.25 * fd[0]], mul(fd, 0.02))), 0.09, 0.045, { m, k: 0.02 });
      }
    }
    s.ball(hd, 0.17, { m, k: 0.04 });
    s.limb(add(hd, mul(fd, 0.1)), add(hd, add(mul(fd, 0.23), [0, -0.05, 0])), 0.095, 0.075, { m, k: 0.03 });
    const X: V3 = [fd[2], 0, -fd[0]];
    for (const sx of [-1, 1]) s.ball(add(hd, add(mul(X, sx * 0.12), [0, 0.13, 0])), 0.045, { m, k: 0.015 });
    s.tube([add(hip, [0, 0.02, -0.18]), add(hip, [0.1, p === 'stand' ? -0.2 : -0.22, -0.42]), add(hip, [0.28, p === 'stand' ? -0.5 : -0.24, -0.42])], [0.045, 0.035, 0.03], { m, k: 0.03 });
    s.ball(add(hip, [0.32, p === 'stand' ? -0.55 : -0.23, -0.42]), 0.06, { m, k: 0.02 });
    return { head: hd, chest, hip };
  });
}

/** Lion-mask waterspout on a wall facing +Z; r = mask radius. Water leaves from about [p.x, p.y - 0.3r, p.z + 0.7r]. */
export function lionMask(s: Sculpt, p: V3, r: number, m?: string) {
  s.piece(() => {
    s.ell(p, [r, r * 1.05, r * 0.45], { m, k: r * 0.1 });
    for (let i = 0; i < 10; i++) {
      const t = (i / 10) * 6.283;
      s.ball(add(p, [Math.cos(t) * r * 0.95, Math.sin(t) * r, 0]), r * 0.3, { m, k: r * 0.1 });
    }
    s.ell(add(p, [0, -r * 0.25, r * 0.45]), [r * 0.42, r * 0.36, r * 0.35], { m, k: r * 0.1 });
    s.ball(add(p, [0, -r * 0.38, r * 0.75]), r * 0.18, { m, k: r * 0.05, cut: true });
  }, Math.min(0.055, r * 0.14));
}

/** Eagle, ~0.9 m tall, facing +Z, perched at y=0. spread 0 = folded wings, 1 = fully spread. heads: 2 for the imperial Doppeladler. */
export function eagle(s: Sculpt, o: { tone?: string; spread?: number; heads?: 1 | 2; span?: number } = {}) {
  s.piece(() => {
    const m = o.tone ?? s.tone;
    s.limb([0, 0.3, -0.05], [0, 0.62, 0.04], 0.15, 0.13, { m, k: 0.05 });
    s.limb([0, 0.28, -0.08], [0, 0.04, -0.28], 0.1, 0.08, { m, k: 0.04, squash: [[0, 1, 0.6], 0.5] });
    const hs = o.heads === 2 ? [-1, 1] : [0];
    for (const h of hs) {
      const hd: V3 = [h * 0.14, 0.88, 0.08];
      s.limb([h * 0.04, 0.66, 0.04], hd, 0.085, 0.065, { m, k: 0.03 });
      const bk: V3 = h ? [h * 0.15, -0.03, 0.02] : [0, -0.03, 0.15];
      s.limb(hd, add(hd, bk), 0.045, 0.016, { m, k: 0.015 });
    }
    for (const sx of [-1, 1]) {
      s.limb([sx * 0.07, 0.22, 0.02], [sx * 0.09, 0.03, 0.08], 0.06, 0.04, { m, k: 0.02 });
      const sp = o.spread ?? 0.8;
      const span = o.span ?? 0.85;
      const tip: V3 = [sx * (0.2 + span * sp), 0.7 + 0.35 * sp, -0.12];
      const root: V3 = [sx * 0.12, 0.64, -0.02];
      s.tube([root, add(lerp(root, tip, 0.5), [0, 0.08, 0]), tip], [0.07, 0.06, 0.03], { m, k: 0.03 });
      for (let i = 0; i < 6; i++) {
        const a = lerp(root, tip, (i + 0.5) / 6);
        s.limb(a, add(a, [sx * 0.05 * i * sp, -0.42 - 0.05 * Math.sin(i), -0.05]), 0.06, 0.03, { m, k: 0.015, squash: [[0, 0, 1], 0.45] });
      }
    }
  });
}

/** Baroque dolphin: big head at `pos` end of the curl, tail in the air. ~1 m. Facing +Z, belly on y=0. */
export function dolphin(s: Sculpt, o: { tone?: string } = {}) {
  s.piece(() => {
    const m = o.tone ?? s.tone;
    s.tube([[0, 0.2, 0.28], [0, 0.24, 0], [0, 0.22, -0.28], [0, 0.45, -0.5], [0.05, 0.75, -0.42], [0.08, 0.9, -0.2]], [0.17, 0.2, 0.15, 0.1, 0.065, 0.045], { m, k: 0.06 });
    s.limb([0, 0.18, 0.32], [0, 0.14, 0.55], 0.13, 0.06, { m, k: 0.04 });
    s.ball([0, 0.36, 0.34], 0.09, { m, k: 0.04 });
    for (const sx of [-1, 1]) {
      s.ball([sx * 0.12, 0.27, 0.36], 0.04, { m, k: 0.01 });
      s.sheet([[[sx * 0.15, 0.18, 0.1], [sx * 0.15, 0.2, -0.1]], [[sx * 0.36, 0.08, -0.05], [sx * 0.34, 0.1, -0.16]]], 0.04, { m, k: 0.03 });
      s.sheet([[[0.08, 0.88, -0.2], [0.08, 0.94, -0.16]], [[0.08 + sx * 0.22, 0.98, -0.12], [0.08 + sx * 0.18, 1.08, -0.08]]], 0.04, { m, k: 0.03 });
    }
  });
}

/** Broken rock filling the ellipsoid r around p: flat fracture faces, sharp edges, steps along the strata. `tilt` leans it, in degrees. */
export function crag(s: Sculpt, p: V3, r: V3, o: { m?: string; n?: number; seed?: number; cell?: number; rz?: number; rx?: number } = {}) {
  const rnd = (i: number, k: number) => {
    const v = Math.sin(i * 127.1 + k * 311.7 + (o.seed ?? 1) * 74.7) * 43758.5453;
    return v - Math.floor(v);
  };
  const n = o.n ?? 5;
  const R = Math.max(...r);
  const q = euler(o.rx ?? 0, 0, o.rz ?? 0);
  s.detail(() => {
    for (let b = 0; b < n; b++) {
      const big = b === 0;
      const c: V3 = big ? [0, 0, 0] : [(rnd(b, 1) - 0.5) * 1.1, (rnd(b, 2) - 0.75) * 0.9, (rnd(b, 3) - 0.35) * 0.9];
      const size = big ? 0.86 : 0.4 + 0.3 * rnd(b, 4);
      const planes = Array.from({ length: 15 }, (_, i): [V3, number] => {
        const y = 1 - ((i + 0.5) / 15) * 2;
        const a = i * 2.39996 + rnd(b, 5) * 6;
        const w = Math.sqrt(1 - y * y);
        return [norm([Math.cos(a) * w + (rnd(i, b + 6) - 0.5) * 0.7, y + (rnd(i, b + 7) - 0.5) * 0.7, Math.sin(a) * w + (rnd(i, b + 8) - 0.5) * 0.7]), size * (0.68 + 0.3 * rnd(i, b + 9))];
      });
      const at = add(p, applyR(q, [c[0] * r[0], c[1] * r[1], c[2] * r[2]]));
      const k = Math.min(...r);
      s.shape((x, y, z) => {
        const l = [x - at[0], y - at[1], z - at[2]];
        const u: V3 = [(q[0] * l[0] + q[3] * l[1] + q[6] * l[2]) / r[0], (q[1] * l[0] + q[4] * l[1] + q[7] * l[2]) / r[1], (q[2] * l[0] + q[5] * l[1] + q[8] * l[2]) / r[2]];
        let d = -9;
        for (const [n_, h] of planes) d = Math.max(d, u[0] * n_[0] + u[1] * n_[1] + u[2] * n_[2] - h);
        // chipped steps
        const st = Math.sin(u[1] * 9 + u[0] * 5 + b) + Math.sin(u[0] * 11 - u[2] * 8 + u[1] * 4 + b * 2);
        return (d - 0.035 * Math.sign(st) * Math.min(1, Math.abs(st) * 3)) * k * 0.75;
      }, at, R * size * 1.15, { m: o.m, k: 0.004 });
    }
  }, o.cell ?? 0.024, 0.8);
}

/** Lumpy natural rock mass inside the ellipsoid r around p. */
export function rocks(s: Sculpt, p: V3, r: V3, o: { m?: string; n?: number; seed?: number; cell?: number } = {}) {
  let q = (o.seed ?? 1) * 9301 + 49297;
  const rnd = () => ((q = (q * 9301 + 49297) % 233280) / 233280);
  s.piece(() => {
    s.ell(p, mul(r, 0.72), { m: o.m, k: 0.06 });
    const n = o.n ?? 22;
    for (let i = 0; i < n; i++) {
      const a = rnd() * 6.283;
      const y = rnd() * 2 - 1;
      const c = Math.sqrt(1 - y * y) * 0.72;
      const z = 0.16 + rnd() * 0.2;
      s.slab(add(p, [Math.cos(a) * c * r[0], y * 0.65 * r[1], Math.sin(a) * c * r[2]]), [r[0] * z * 1.4, r[1] * z * 1.3, r[2] * z * 1.4], 0.03, { m: o.m, k: 0.05, rx: rnd() * 60, ry: rnd() * 90, rz: rnd() * 60 });
    }
  }, o.cell ?? 0.08);
}
