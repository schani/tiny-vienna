import { add, bend, cross, dot, euler, applyR, lerp, mid, mul, norm, sub, len, type V3 } from './math.ts';
import { drape, hoop } from './drape.ts';
import { sculptHair, sculptHat, sculptHead, type B3, type Locks, type Traits } from './head.ts';
import type { Sculpt } from './sculpt.ts';

export interface HumanOpt {
  /** pelvis centre. Standing 0.96; seated ~ seat height + 0.12 */
  pelvis?: V3;
  /** torso angles in degrees: lean forward(+), side = toward own left(+), twist = chest yaw toward own left(+) */
  lean?: number;
  side?: number;
  twist?: number;
  /** yaw toward own left(+), pitch down(+), tilt toward own left(+) */
  head?: { yaw?: number; pitch?: number; tilt?: number };
  /** ankle targets (own left is +X). Out-of-reach targets are clamped. */
  footL?: V3;
  footR?: V3;
  /** direction knees point */
  kneeL?: V3;
  kneeR?: V3;
  /** toe yaw in degrees, outward(+) */
  toes?: number;
  /** 0..1, soles kept level however the shins lean */
  level?: number;
  /** wrist targets and the direction elbows point */
  handL?: V3;
  handR?: V3;
  elbowL?: V3;
  elbowR?: V3;
  /** clenched fists (holding a sword grip, a staff) instead of relaxed hands */
  fistL?: boolean;
  fistR?: boolean;
  /**
   * hand closed round a shaft: direction of the shaft toward the thumb side. handL / handR then means the centre of the grip,
   * and the joints' gripL / gripR return it
   */
  holdL?: V3;
  holdR?: V3;
  /** radius of the held shaft (default 0.02) */
  gripRadius?: number;
  /** Model the knuckles and finger joints separately on close or thin grips. */
  fineHands?: boolean;
  /** open hand: where the palm faces, where the fingers point (default along the forearm), curl 0 flat .. 1 half closed, spread 0..1 */
  palmL?: OpenHand;
  palmR?: OpenHand;
  /** 1 = average; 1.25 burly; 0.85 slim */
  girth?: number;
  female?: boolean;
  /** putto / boy proportions: big head, chubby. Final height comes from `scale` (a child is ~1.1 m) */
  child?: boolean;
  /** muscle relief on bare skin: 0 smooth, 1 athletic (default for nude men), 1.6 Hercules */
  muscle?: number;
  /** 0 young .. 1 old: heavier brow, sunken cheeks and eyes */
  age?: number;
  /** open mouth (shouting, straining) */
  shout?: boolean;
  /** features of this particular face */
  traits?: Traits;
  /** details of hair and moustache */
  locks?: Locks;
  /** head, hair and hat get their own finer piece (default true). false keeps the head at the body's cell. */
  face?: boolean;
  /** extra length of the neck in metres */
  neck?: number;
  /** head size factor (1 = life; heroic statues seen from below often 1.08-1.12) */
  headScale?: number;

  tone?: string;
  skin?: string;
  cloth?: string;
  hairTone?: string;

  /**
   * nude | trousers (with boots) | breeches (stockings) | robe (to the ground, any pose) | gown (robe with fitted female bodice)
   * | tunic (to the knee) | coat (knee-length frock coat over trousers) | justaucorps (flared baroque coat over breeches)
   * | cuirass (Roman armour, pteruges) | plate (knight)
   */
  dress?: 'nude' | 'trousers' | 'breeches' | 'robe' | 'gown' | 'tunic' | 'coat' | 'justaucorps' | 'cuirass' | 'plate';
  /** hem height above ground for robe/tunic/coat override */
  hem?: number;
  /**
   * cloak hanging from the shoulders. hem = y of lower edge, sway = drift of the hem, wide = hem half-width,
   * clasp = brooch on a shoulder or a cord across the upper chest (default none)
   */
  cloak?: boolean | { hem?: number; sway?: [number, number]; wide?: number; tone?: string; side?: 'both' | 'left' | 'right'; clasp?: 'left' | 'right' | 'cord' };
  /** toga-style sash from left shoulder across to the right hip */
  sash?: boolean | string;
  /**
   * short | cropped (Roman, close) | curly | wavy (19th c., swept back over the ears) | long (to the shoulders) | bob (medieval page-boy)
   * | bun | wig (18th c. side rolls and queue; alias queue) | allonge (full-bottomed baroque wig) | balding (fringe round the back) | tonsure | bald | none
   */
  hair?: 'short' | 'cropped' | 'curly' | 'wavy' | 'long' | 'bob' | 'bun' | 'wig' | 'queue' | 'allonge' | 'balding' | 'tonsure' | 'bald' | 'none';
  /**
   * full | short (close-trimmed) | curly (Hercules) | long | moustache | drooping (long moustache, Magyar) | sideburns (Franz Joseph: whiskers + moustache, shaved chin)
   * | mutton (mutton chops, no moustache) | goatee (moustache + chin tuft; alias vandyke)
   */
  beard?: 'full' | 'short' | 'curly' | 'long' | 'moustache' | 'drooping' | 'sideburns' | 'mutton' | 'goatee' | 'vandyke';
  /** bicorne | tricorne | laurel | crown | helmet (crested) | cap (beret) | hood | widehat | tophat | halo | mitre | kepi | morion | furcap */
  hat?: string;
  hatTone?: string;
  epaulettes?: string;
}

export interface OpenHand {
  palm?: V3;
  dir?: V3;
  curl?: number;
  spread?: number;
}

export interface Joints {
  head: V3; neck: V3; chest: V3; pelvis: V3;
  shoulderL: V3; shoulderR: V3; elbowL: V3; elbowR: V3; handL: V3; handR: V3;
  kneeL: V3; kneeR: V3; footL: V3; footR: V3;
  /** centre of what the closed or open hand holds */
  gripL: V3; gripR: V3;
  /** direction the face looks, and the head's up */
  look: V3; headUp: V3;
}

/** orthonormal basis whose y is `y`, z as close to `zHint` as possible */
const frame = (y0: V3, zHint: V3): B3 => {
  const y = norm(y0);
  const x = norm(cross(y, zHint));
  return [x, y, cross(x, y)];
};
const perp = (v: V3, axis: V3): V3 => sub(v, mul(axis, v[0] * axis[0] + v[1] * axis[1] + v[2] * axis[2]));

/**
 * Pose a 1.80 m human built around the local origin (feet on y=0, facing +Z). Wrap in s.at({pos, ry, scale}) to place it.
 * Every figure gets its own melted piece (or joins the surrounding s.piece); head, hair and hat are finer pieces of their own.
 * Returns joint positions so you can add attributes.
 */
export function human(s: Sculpt, o: HumanOpt = {}): Joints {
  return s.piece(() => s.muted(() => {
    const T = o.tone ?? s.tone;
    const skin = o.skin ?? T;
    const cloth = o.cloth ?? T;
    const hairT = o.hairTone ?? skin;
    const dress = o.dress ?? 'nude';
    const child = !!o.child;
    const fem = !!o.female;
    const g = (o.girth ?? 1) * (child ? 1.22 : fem ? 0.92 : 1);
    const mu = o.muscle ?? (dress === 'nude' && !fem && !child ? 1 : 0);
    const legK = child ? 0.72 : 1;
    const LT = 0.45 * legK;
    const LS = 0.43 * legK;
    const UA = 0.29 * (child ? 0.8 : 1);
    const FA = 0.26 * (child ? 0.8 : 1);
    const pelvis: V3 = o.pelvis ?? [0, child ? 0.7 : 0.96, 0];
    const R = euler(o.lean ?? 0, o.twist ?? 0, -(o.side ?? 0));
    const Rh = euler((o.lean ?? 0) * 0.35, (o.twist ?? 0) * 0.35, -(o.side ?? 0) * 0.5);
    const tr = (p: V3): V3 => add(pelvis, applyR(R, p));
    const X = applyR(R, [1, 0, 0]);
    const Zc = applyR(R, [0, 0, 1]);
    const Yc = applyR(R, [0, 1, 0]);
    const TB: B3 = [X, Yc, Zc];
    const sh = (fem ? 0.152 : 0.178) * (child ? 0.8 : 1) * (0.6 + 0.4 * g);
    const chest = tr([0, 0.36, 0.0]);
    const belly = tr([0, 0.14, 0.01]);
    const neck = tr([0, 0.56, -0.01]);
    const SL = tr([sh, 0.487, 0]);
    const SR = tr([-sh, 0.487, 0]);
    const hipW = (fem ? 0.105 : 0.092) * g;
    const HL = add(pelvis, applyR(Rh, [hipW, -0.04, 0]));
    const HR = add(pelvis, applyR(Rh, [-hipW, -0.04, 0]));

    const footY = 0.07;
    const toe = o.toes ?? 14;
    const FL0 = o.footL ?? [0.12, footY, 0.02];
    const FR0 = o.footR ?? [-0.12, footY, 0.02];
    const { joint: KL, end: FL } = bend(HL, FL0, LT, LS, o.kneeL ?? [0.15, 0, 1]);
    const { joint: KR, end: FR } = bend(HR, FR0, LT, LS, o.kneeR ?? [-0.15, 0, 1]);
    const handK = (child ? 0.78 : fem ? 0.93 : 1.06) * (0.75 + 0.25 * g);
    const armOf = (S: V3, hand: V3 | undefined, elbow: V3 | undefined, sg: number, hold: V3 | undefined) => {
      const pole = elbow ?? [sg * 0.5, -0.2, -0.8];
      const want = hand ?? tr([sg * (sh + 0.1), 0.0, 0.06]);
      let r = bend(S, want, UA, FA, pole);
      if (hold) for (let i = 0; i < 4; i++) r = bend(S, wristOf(want, norm(sub(r.end, r.joint)), hold, sg, handK, o.gripRadius ?? 0.02), UA, FA, pole);
      return r;
    };
    const { joint: EL, end: AL } = armOf(SL, o.handL, o.elbowL, 1, o.holdL);
    const { joint: ER, end: AR } = armOf(SR, o.handR, o.elbowR, -1, o.holdR);

    // head frame
    const hh = (child ? 1.22 : 1) * (o.headScale ?? 1);
    const Hr = euler((o.lean ?? 0) * 0.4 + (o.head?.pitch ?? 0), (o.twist ?? 0) + (o.head?.yaw ?? 0), -(o.side ?? 0) * 0.4 - (o.head?.tilt ?? 0));
    const look = applyR(Hr, [0, 0, 1]);
    const hUp = applyR(Hr, [0, 1, 0]);
    const hX = applyR(Hr, [1, 0, 0]);
    const HB: B3 = [hX, hUp, look];
    const head = add(neck, add(mul(hUp, 0.165 * hh + (o.neck ?? 0)), mul(look, 0.025)));
    const H = (x: number, y: number, z: number): V3 => add(head, add(add(mul(hX, x * hh), mul(hUp, y * hh)), mul(look, z * hh)));

    // head, hair and hat sculpted finer than the body when the body's cell is too coarse for a face
    const bodyCell = s.cell ?? 0.055;
    const headCell = Math.max(bodyCell * 0.26, 0.0066 * s.scale * hh);
    const fine = o.face !== false && headCell < bodyCell * 0.9;
    const hc = fine ? headCell : bodyCell;
    const own = <R>(fn: () => R, c = hc) => s.detail(fn, c, c / bodyCell);

    // ------------------------------------------------ torso
    const loose = dress === 'nude' ? 0 : 0.014;
    s.ell(chest, [0.172 * g * (fem ? 0.9 : 1) + loose, 0.2, 0.118 * g + loose], { m: cloth, k: 0.06, rx: o.lean, ry: o.twist, rz: -(o.side ?? 0) });
    s.limb(belly, add(pelvis, [0, -0.02, 0]), 0.135 * g * (1 - 0.05 * mu) + loose, 0.15 * g * (1 - 0.05 * mu) + loose, { m: cloth, k: 0.1, squash: [Zc, 0.8] });
    s.limb(SL, SR, 0.06 * g + loose, 0.06 * g + loose, { m: cloth, k: 0.07 });
    for (const sx of [-1, 1]) s.limb(tr([sx * 0.03, 0.56, -0.025]), tr([sx * (sh - 0.02), 0.505, -0.012]), 0.042 * g, 0.04 * g, { m: cloth, k: 0.05 });
    if (fem) {
      for (const sx of [-1, 1]) s.ball(tr([sx * 0.075, 0.37, 0.1 * g]), 0.062, { m: cloth, k: 0.04 });
    } else if (dress === 'nude' && mu > 0) {
      const M = 0.6 + 0.4 * mu;
      // beyond athletic the muscles stand apart: tighter joints
      const tight = 1 / Math.max(1, mu);
      const ms = { m: skin, k: 0.022 * tight };
      const hero = Math.min(1, Math.max(0, mu - 1));
      // point on the rib cage, `a` degrees round from the flank to the breastbone
      const rib = (sx: number, a: number, y: number, out: number) => {
        const q = Math.sqrt(Math.max(0.2, 1 - ((y - 0.36) / 0.2) ** 2));
        const w = Math.max(0.172 * q, 0.13) * g + out;
        const d = Math.max(0.118 * q, 0.104) * g + out;
        return tr([sx * w * Math.cos((a * Math.PI) / 180), y, d * Math.sin((a * Math.PI) / 180)]);
      };
      for (const sx of [-1, 1]) {
        // pectorals with a lower edge rising to the armpit
        s.ell(tr([sx * 0.068 * g, 0.4, 0.078 * g + 0.026 * hero]), [0.078 * g, 0.058, 0.038 * M], { ...ms, k: 0.03, basis: frame(add(Yc, mul(X, -sx * 0.3)), add(Zc, mul(X, sx * 0.35))) });
        s.tube([tr([sx * 0.01, 0.348, 0.126 * g]), tr([sx * 0.07 * g, 0.342, 0.122 * g]), tr([sx * 0.128 * g, 0.38, 0.09 * g])], 0.008 + 0.001 * hero, { ...ms, k: 0.022 * tight + 0.012 * hero, cut: true });
        // rectus abdominis blocks and the lower belly
        for (const y of [0.29, 0.215, 0.145]) s.ell(tr([sx * 0.034, y, (y > 0.25 ? 0.098 : 0.096) * g + 0.012 * hero]), [0.034 + 0.008 * hero, 0.036, 0.018 * M], { ...ms, k: 0.02 });
        s.ell(tr([sx * 0.034, 0.05, 0.096 * g]), [0.038, 0.058, 0.018 * M], { ...ms, k: 0.026 * tight });
        // external obliques over the iliac crest, serratus fingers along the ribs
        s.ell(tr([sx * 0.112 * g, 0.1, 0.03]), [0.038, 0.07, 0.062], { ...ms, k: 0.04 * tight, basis: frame(add(Yc, mul(X, -sx * 0.25)), Zc) });
        if (hero > 0) {
          for (let i = 0; i < 4; i++) s.tube([4, 24, 42].map((a) => rib(sx, a + i * 5, 0.345 - i * 0.043 - a * 0.0013, -0.002)), [0.01, 0.0165, 0.008], { ...ms, k: 0.016 });
          s.tube([-30, 5, 36].map((a) => rib(sx, a, 0.085 - Math.abs(a) * 0.0006, 0.01)), [0.024, 0.038, 0.022], { ...ms, k: 0.022 });
          s.tube([tr([sx * 0.138 * g, 0.045, 0.04]), tr([sx * 0.085 * g, -0.01, 0.1 * g]), tr([sx * 0.03 * g, -0.085, 0.1 * g])], 0.011 * hero, { ...ms, k: 0.022, cut: true });
          s.ell(rib(sx, 44, 0.2, -0.006), [0.042, 0.085, 0.026], { ...ms, k: 0.02, basis: frame(add(Yc, mul(X, sx * 0.25)), add(Zc, mul(X, sx * 0.7))) });
          s.tube([rib(sx, 60, 0.315, 0.012), rib(sx, 57, 0.2, 0.012), rib(sx, 62, 0.06, 0.012)], 0.011 * hero, { ...ms, k: 0.012, cut: true });
        } else for (let i = 0; i < 3; i++) s.ell(tr([sx * (0.136 - i * 0.009) * g, 0.325 - i * 0.042, 0.05 + i * 0.012]), [0.014, 0.012, 0.022 * M], { ...ms, k: 0.022 * tight, basis: frame(add(Yc, mul(X, sx * 0.5)), Zc) });
        // latissimus from the armpit in to the waist, shoulder blade, trapezius
        s.ell(tr([sx * 0.118 * g, 0.33, -0.045]), [0.05 * g, 0.125, 0.05 * M], { ...ms, k: 0.05 * tight, basis: frame(add(Yc, mul(X, sx * 0.28)), Zc) });
        s.ell(tr([sx * 0.08, 0.41, -0.082 * g]), [0.055, 0.07, 0.034 * M], { ...ms, k: 0.035 * tight });
        s.limb(tr([sx * 0.03, 0.6, -0.045]), tr([sx * (sh - 0.03), 0.51, -0.02]), 0.04 * M, 0.035, { ...ms, k: 0.04 });
        // neck: sternocleidomastoid from behind the ear to the collarbone notch, collarbones
        s.limb(H(sx * 0.05, -0.06, -0.035), tr([sx * 0.022, 0.53, 0.085]), 0.018, 0.016, { ...ms, k: 0.02 });
        s.limb(tr([sx * 0.025, 0.525, 0.09]), tr([sx * (sh - 0.02), 0.535, 0.02]), 0.014, 0.013, { ...ms, k: 0.015 });
      }
      // spine groove, linea alba
      s.limb(tr([0, 0.45, -0.132 * g]), tr([0, 0.08, -0.12 * g]), 0.01, 0.01, { m: skin, k: 0.035, cut: true });
      if (hero > 0) s.limb(tr([0, 0.47, 0.118 * g]), tr([0, 0.335, 0.15 * g]), 0.012 * hero, 0.015 * hero, { m: skin, k: 0.02, cut: true });
      s.limb(tr([0, 0.34, 0.135 * g]), tr([0, 0.1, 0.13 * g]), 0.006, 0.006, { m: skin, k: 0.012, cut: true });
    } else if (dress === 'nude' || dress === 'cuirass') {
      for (const sx of [-1, 1]) {
        s.ell(tr([sx * 0.078 * g, 0.4, 0.082 * g]), [0.08, 0.06, 0.045], { m: cloth, k: 0.03 });
        s.ell(tr([sx * 0.05 * g, 0.2, 0.09 * g]), [0.045, 0.09, 0.035], { m: cloth, k: 0.03 });
      }
    }
    // buttocks
    if (dress !== 'robe' && dress !== 'gown')
      for (const sx of [-1, 1]) s.ell(add(pelvis, applyR(Rh, [sx * 0.066 * g, -0.03, -0.08 * g])), [0.068 * g, 0.08, 0.055 * g], { m: dress === 'nude' ? skin : cloth, k: 0.05 });
    // ------------------------------------------------ neck
    if (s.castHeads) s.limb(lerp(chest, neck, 0.65), lerp(neck, head, 0.38), 0.087 * g, 0.058 * hh, { m: skin, k: 0.035 });
    else s.limb(neck, head, 0.056 * g, 0.052, { m: skin, k: 0.035 });

    // ------------------------------------------------ arms
    let GL = AL;
    let GR = AR;
    const sleeve = dress === 'nude' || dress === 'cuirass' ? 0 : dress === 'robe' ? 0.026 : 0.012;
    const armM = sleeve ? cloth : skin;
    const armMu = sleeve ? 0 : o.muscle ?? (fem || child ? 0 : dress === 'cuirass' ? 0.7 : mu);
    for (const [S, E, A, sg, fist] of [[SL, EL, AL, 1, o.fistL], [SR, ER, AR, -1, o.fistR]] as Array<[V3, V3, V3, number, boolean | undefined]>) {
      const wr = sleeve ? { wrinkle: { n: 4, amp: dress === 'robe' ? 0.011 : 0.007, phase: sg + 1 } } : {};
      const lean = 1 - 0.13 * Math.min(1, Math.max(0, armMu - 1));
      s.ball(S, 0.058 * g * lean + sleeve, { m: cloth, k: 0.045 });
      s.limb(S, E, 0.049 * g * lean + sleeve, 0.0405 * g * lean + sleeve, { m: armM, k: 0.04, ...wr });
      const fm = lerp(E, A, 0.32);
      const cuff = sleeve * (dress === 'robe' ? 1.9 : 1);
      s.limb(E, fm, 0.041 * g + sleeve, 0.043 * g + sleeve, { m: armM, k: 0.025, ...wr });
      s.limb(fm, A, 0.043 * g + sleeve, 0.0275 * g + cuff, { m: armM, k: 0.02, ...wr });
      const ua = norm(sub(E, S));
      const dir = norm(sub(A, E));
      // side the elbow bends toward (back of the upper arm)
      let bk = perp(sub(E, mid(S, A)), ua);
      if (len(bk) < 0.02) bk = perp(mul(Zc, -1), ua);
      bk = norm(bk);
      if (armMu > 0) {
        const M = 0.6 + 0.4 * armMu;
        const ms = { m: skin, k: 0.02 / Math.max(1, armMu) };
        const out = norm(perp(sub(S, chest), ua));
        // deltoid cap, biceps, triceps, forearm extensors near the elbow
        s.limb(add(S, mul(out, 0.014)), add(lerp(S, E, 0.45), mul(out, 0.02)), 0.057 * g * M, 0.03, { ...ms, k: 0.035 / Math.max(1, armMu) });
        s.limb(add(lerp(S, E, 0.3), mul(bk, -0.022 * M)), add(lerp(S, E, 0.86), mul(bk, -0.018)), 0.036 * g * M, 0.026 * g, ms);
        s.limb(add(lerp(S, E, 0.2), mul(bk, 0.024 * M)), add(lerp(S, E, 0.75), mul(bk, 0.02)), 0.036 * g * M, 0.026 * g, ms);
        s.limb(add(E, mul(bk, -0.01)), add(lerp(E, A, 0.5), mul(bk, -0.005)), 0.042 * g * M, 0.032 * g, ms);
        // furrow between biceps and triceps, and along the forearm
        const hero = Math.min(1, armMu - 1);
        const sd = norm(cross(ua, bk));
        if (hero > 0)
          for (const q of [-1, 1]) {
            s.tube([0.4, 0.62, 0.88].map((u) => add(lerp(S, E, u), mul(sd, q * (0.062 - 0.012 * u) * g))), [0.005, 0.011 * hero, 0.006], { ...ms, k: 0.022, cut: true });
            s.tube([0.05, 0.3, 0.6].map((u) => add(lerp(E, A, u), add(mul(sd, q * (0.05 - 0.014 * u) * g), mul(bk, 0.012)))), [0.005, 0.009 * hero, 0.005], { ...ms, k: 0.018, cut: true });
          }
      }
      // side of the arm plane the palm faces when the hand hangs free
      let pn = cross(ua, dir);
      if (len(pn) < 0.05) pn = cross(dir, Zc);
      if (len(pn) < 0.05) pn = cross(dir, X);
      pn = norm(pn);
      if ((pn[0] * (pelvis[0] - A[0]) + pn[2] * (pelvis[2] - A[2])) < 0) pn = mul(pn, -1);
      const hold = sg > 0 ? o.holdL : o.holdR;
      const open = sg > 0 ? o.palmL : o.palmR;
      const handCell = Math.min(bodyCell, Math.max(bodyCell * 0.36, 0.0085 * s.scale));
      const gripCell = o.fineHands ? Math.min(handCell, 0.0048 * handK * s.scale) : fine ? handCell : bodyCell;
      const anatomy = o.fineHands ? { age: o.age ?? 0.35, child, fem } : undefined;
      const wrist = 0.0275 * g;
      const thumb = norm(sg > 0 ? cross(pn, dir) : cross(dir, pn));
      const grip: V3 = hold || open ? own(() => sculptHand(s, A, dir, sg, skin, handK, { anatomy, closed: !!hold, hold, open, palm: pn, rr: o.gripRadius ?? 0.02, wrist }), gripCell) : add(A, mul(dir, 0.066 * handK));
      // a hand without orders closes round whatever rod or rein the finished work puts into it
      if (!hold && !open) s.later(() => {
        const q = s.shaftNear(grip, 0.07, dir);
        own(() => {
          if (!q) return void sculptHand(s, A, dir, sg, skin, handK, { anatomy, closed: !!fist, palm: pn, rr: 0.011, wrist });
          const axis = dot(q.axis, thumb) < 0 ? mul(q.axis, -1) : q.axis;
          const W = wristOf(q.at, dir, axis, sg, handK, q.r);
          s.limb(sub(A, mul(dir, 0.03)), W, wrist, wrist * 0.95, { m: skin, k: 0.015 });
          sculptHand(s, W, dir, sg, skin, handK, { anatomy, closed: true, hold: axis, palm: pn, rr: q.r, wrist });
        }, gripCell);
      });
      if (sg > 0) GL = grip;
      else GR = grip;
      if (dress === 'justaucorps') s.limb(lerp(E, A, 0.62), lerp(E, A, 0.9), 0.066 * g, 0.074 * g, { m: cloth, k: 0.01 });
    }

    // ------------------------------------------------ legs
    const bareLeg = dress === 'nude' || dress === 'cuirass' || dress === 'tunic';
    const legM = bareLeg || dress === 'breeches' || dress === 'justaucorps' ? skin : cloth;
    const legMu = bareLeg ? o.muscle ?? (fem || child ? 0 : dress === 'nude' ? mu : 0.6) : 0;
    const tl = dress === 'trousers' || dress === 'coat' ? 0.014 : dress === 'plate' ? 0.012 : 0;
    for (const [P, K, F, sg] of [[HL, KL, FL, 1], [HR, KR, FR, -1]] as Array<[V3, V3, V3, number]>) {
      const lean = 1 - 0.1 * Math.min(1, Math.max(0, legMu - 1));
      s.limb(P, K, 0.094 * g * lean + tl, 0.058 * g * lean + tl, { m: dress === 'nude' ? skin : cloth, k: 0.06 });
      const calf = lerp(K, F, 0.3);
      s.limb(K, calf, 0.054 * g + tl, 0.058 * g + tl, { m: legM, k: 0.03 });
      s.limb(calf, F, 0.056 * g + tl, 0.037 * g + tl * 1.4, { m: legM, k: 0.03 });
      const th = norm(sub(K, P));
      const shin = norm(sub(K, F));
      // front of the knee
      let kf = perp(sub(K, mid(P, F)), th);
      if (len(kf) < 0.02) kf = perp(Zc, th);
      kf = norm(kf);
      const kb = norm(perp(kf, shin));
      const med = norm(perp([-sg * X[0], -sg * X[1], -sg * X[2]], th));
      if (tl === 0 && dress !== 'robe' && dress !== 'gown') {
        // calf
        const cm = 0.6 + 0.4 * Math.max(0.5, legMu);
        s.ell(add(lerp(K, F, 0.3), add(mul(kb, -0.022), mul(med, 0.008))), [0.045 * g * cm, 0.1, 0.04 * g * cm], { m: legM, k: 0.03, basis: [norm(cross(shin, kb)), shin, mul(kb, -1)] });
      }
      if (legMu > 0) {
        const M = 0.6 + 0.4 * legMu;
        const ms = { m: skin, k: 0.022 / Math.max(1, legMu) };
        // rectus femoris, vastus lateralis, the vastus medialis teardrop, kneecap
        s.limb(add(lerp(P, K, 0.12), mul(kf, 0.035)), add(lerp(P, K, 0.85), mul(kf, 0.028)), 0.05 * g * M, 0.034 * g, ms);
        s.limb(add(lerp(P, K, 0.15), mul(med, -0.035)), add(lerp(P, K, 0.8), add(mul(med, -0.03), mul(kf, 0.01))), 0.05 * g * M, 0.036 * g, ms);
        s.ell(add(lerp(P, K, 0.8), add(mul(med, 0.034), mul(kf, 0.012))), [0.036 * M, 0.06, 0.034 * M], { ...ms, basis: [med, th, norm(cross(med, th))] });
        s.ball(add(K, mul(kf, 0.036)), 0.026, { ...ms, k: 0.015 });
        // furrows beside the rectus femoris
        const hero = Math.min(1, legMu - 1);
        if (hero > 0)
          for (const q of [-1, 1]) {
            const n = norm(add(kf, mul(med, q * 0.9)));
            s.tube([0.25, 0.5, 0.78].map((u) => add(lerp(P, K, u), mul(n, (0.1 - 0.028 * u) * g))), [0.007, 0.016 * hero, 0.009], { ...ms, k: 0.018, cut: true });
          }
      }
      // foot: heel, arched body, toes
      const ya = (sg * toe * Math.PI) / 180;
      let fd: V3 = [Math.sin(ya), 0, Math.cos(ya)];
      fd = norm(sub(fd, mul(shin, (fd[0] * shin[0] + fd[1] * shin[1] + fd[2] * shin[2]) * 0.85 * (1 - (o.level ?? 0)))));
      const fs = norm(cross(shin, fd));
      const fu = norm(cross(fd, fs));
      const fw = 0.043 * g + (legM === cloth ? tl : 0);
      s.ball(add(add(F, mul(fu, -0.034)), mul(fd, -0.028)), 0.036 * g, { m: legM, k: 0.03 });
      s.ell(add(add(F, mul(fd, 0.075)), mul(fu, -0.046)), [fw, 0.03, 0.105], { m: legM, k: 0.03, basis: [fs, fu, fd] });
      if (legMu > 1)
        own(() => {
          for (let i = 0; i < 5; i++) {
            const at = (z: number, y: number) => add(F, add(mul(fs, sg * (i * 0.0185 - 0.033) * g), add(mul(fd, z - i * i * 0.0022), mul(fu, y))));
            s.tube([at(0.135, -0.048), at(0.168, -0.05), at(0.192 - (i ? 0.006 : 0), -0.063)], i ? 0.0112 * g : 0.0155 * g, { m: skin, k: 0.005 });
          }
        }, bodyCell * 0.5);
      if (dress === 'trousers' || dress === 'plate') s.limb(lerp(K, F, 0.1), lerp(K, F, 0.2), 0.072 * g, 0.068 * g, { m: cloth, k: 0.01 });
    }

    // ------------------------------------------------ skirts
    const hipsM = add(pelvis, [0, 0.02, 0]);
    const kneesM = mid(KL, KR);
    const feetM = mid(FL, FR);
    const spreadK = len(sub(KL, KR)) / 2;
    const spreadF = len(sub(FL, FR)) / 2;
    const waist = tr([0, 0.13, 0]);
    const seated = kneesM[1] > pelvis[1] - 0.25;
    if (dress === 'robe' || dress === 'gown') {
      const hem = o.hem ?? 0.03;
      const bot: V3 = [feetM[0], Math.max(hem + 0.1, Math.min(feetM[1], hem + 0.12)), feetM[2] + 0.01];
      const fit = dress === 'gown' ? 0.85 : 1;
      s.limb(waist, hipsM, 0.13 * g * fit, 0.165 * g, { m: cloth, k: 0.06, folds: { n: 11, amp: 0.006 } });
      const upright = !seated && Math.hypot(feetM[0] - pelvis[0], feetM[2] - pelvis[2]) < 0.3;
      if (!upright) {
        s.limb(hipsM, kneesM, 0.165 * g, 0.15 * g + spreadK * 0.55, { m: cloth, k: 0.07, folds: { n: 9, amp: 0.014, twist: 0.6 }, squash: [norm(cross(sub(kneesM, hipsM), X)), 0.82] });
        s.limb(kneesM, bot, 0.14 * g + spreadK * 0.5, 0.17 * g + spreadF * 0.7, { m: cloth, k: 0.06, folds: { n: 11, amp: 0.026, phase: 0.7, twist: 0.8 } });
        for (const [P, K, F] of [[HL, KL, FL], [HR, KR, FR]] as V3[][]) {
          s.limb(P, K, 0.12 * g, 0.088 * g, { m: cloth, k: 0.09 });
          s.limb(K, [F[0], Math.max(F[1], hem + 0.1), F[2]], 0.085 * g, 0.1 * g, { m: cloth, k: 0.09, folds: { n: 6, amp: 0.012 } });
        }
      } else s.limb(lerp(waist, hipsM, 0.5), lerp(hipsM, kneesM, 0.4), 0.13 * g, 0.14 * g, { m: cloth, k: 0.05, squash: [Zc, 0.8] });
      s.ring(waist, 0.125 * g * fit, 0.016, Yc, { m: cloth, k: 0.01 });
      if (upright) {
        // cloth falling from the belt over the leg that carries less weight
        const at = (p: V3, rx: number, rz: number): V3[] => hoop(p, rx, rz).map((q) => add(p, applyR(R0, sub(q, p))));
        const R0 = euler(0, (o.twist ?? 0) * 0.35, 0);
        const rH = 0.175 * g * fit;
        const rF = 0.2 * g + spreadF * 0.75;
        drape(s, [at(add(waist, [0, 0.01, 0]), 0.128 * g * fit, 0.115 * g * fit), at(hipsM, rH + 0.012, rH * 0.88), at(lerp(hipsM, [feetM[0], hem, feetM[2]], 0.55), (rH + rF) * 0.51, (rH + rF) * 0.47), at([feetM[0], hem, feetM[2] + 0.02], rF, rF * 0.95)], { m: cloth, closed: true, folds: 13, amp: 0.034, top: 0.4, thick: 0.03, hem: 0.012, seed: 2.3 + spreadF * 9 });
      }
      if (dress === 'robe') {
        // blouse gathered over the belt
        const at = (y: number, rx: number, rz: number, z = 0): V3[] => hoop([0, 0, 0], rx, rz).map((q) => tr([q[0], y, q[2] + z]));
        drape(s, [at(0.46, 0.165 * g, 0.115 * g), at(0.3, 0.182 * g, 0.142 * g), at(0.185, 0.172 * g, 0.148 * g), at(0.13, 0.138 * g, 0.122 * g)], { m: cloth, closed: true, folds: 13, amp: 0.02, top: 0.2, thick: 0.03, seed: 5 });
      }
    }
    /** bell-shaped skirt from the waist, cut straight at the hem; open = width of a front opening at the hem */
    const bell = (hemY: number, r0: number, flare: number, amp: number, open = 0) => {
      const hc0: V3 = [kneesM[0] * 0.6 + pelvis[0] * 0.4, hemY, kneesM[2] * 0.6 + pelvis[2] * 0.4];
      const f = (pelvis[1] - hemY) / Math.max(0.3, pelvis[1] - kneesM[1]);
      const r1 = r0 + spreadK * f * 0.7 + flare;
      s.detail(() => {
        s.limb(lerp(waist, hipsM, 0.4), add(hc0, [0, -0.1, 0]), r0, r1 + 0.02, { m: cloth, k: 0.04, folds: { n: 13, amp, twist: 0.3 }, squash: [Zc, 0.84] });
        s.slab(add(hc0, [0, -0.3, 0]), [1.2, 0.6, 1.2], 0.005, { cut: true, k: 0.004 });
        if (open) s.ell(add(hc0, mul(Zc, r1 * 0.85)), [open, (pelvis[1] - hemY) * 1.05, 0.09], { cut: true, k: 0.01, basis: TB });
      }, bodyCell);
    };
    if (dress === 'tunic' || dress === 'cuirass') {
      const t = dress === 'cuirass' ? 0.6 : 0.78;
      s.limb(waist, hipsM, 0.135 * g, 0.165 * g, { m: cloth, k: 0.05 });
      if (seated) {
        for (const [P, K] of [[HL, KL], [HR, KR]] as V3[][])
          s.limb(add(P, [0, 0.03, 0]), lerp(P, K, t), 0.11 * g, 0.105 * g, { m: cloth, k: 0.07, folds: { n: 9, amp: 0.012 } });
      } else {
        bell(o.hem ?? lerp(pelvis, kneesM, t)[1], 0.15 * g, 0.03 * g, dress === 'cuirass' ? 0.016 : 0.012);
      }
      s.ring(waist, 0.14 * g, 0.018, Yc, { m: cloth, k: 0.01 });
      if (dress === 'cuirass') for (const S of [SL, SR]) for (let i = -2; i <= 2; i++)
        s.limb(add(S, mul(Zc, i * 0.03)), add(S, add(mul(Zc, i * 0.045), [S === SL ? 0.05 : -0.05, -0.13, 0])), 0.02, 0.018, { m: cloth, k: 0.008 });
    }
    if (dress === 'coat' || dress === 'justaucorps') {
      const base = dress === 'coat';
      const t = base ? 0.95 : 0.8;
      s.limb(waist, hipsM, 0.142 * g, 0.17 * g, { m: cloth, k: 0.05 });
      if (seated) {
        for (const [P, K, sg] of [[HL, KL, 1], [HR, KR, -1]] as Array<[V3, V3, number]>) {
          const e = lerp(P, K, t);
          s.limb(add(P, [0, 0.02, -0.02]), add(e, [sg * (base ? 0.01 : 0.05), 0, -0.04]), 0.115 * g, (base ? 0.105 : 0.13) * g, { m: cloth, k: 0.05, folds: { n: 7, amp: base ? 0.008 : 0.016, phase: 1 } });
        }
      } else {
        bell(o.hem ?? lerp(pelvis, kneesM, t)[1], 0.15 * g, (base ? -0.01 : 0.05) * g, base ? 0.008 : 0.016, base ? 0.1 : 0.12);
      }
      for (const sx of [-1, 1]) s.limb(tr([sx * 0.03, 0.5, 0.1 * g]), tr([sx * 0.055, 0.16, 0.14 * g]), 0.022, 0.013, { m: cloth, k: 0.01 });
      for (let i = 0; i < 4; i++) s.ball(tr([0.0, 0.42 - i * 0.085, 0.135 * g + (i === 0 ? 0 : 0.008)]), 0.014, { m: cloth, k: 0.004 });
      s.ring(tr([0, 0.55, 0]), 0.062, 0.022, Yc, { m: cloth, k: 0.015 });
    }
    if (dress === 'plate') {
      s.ring(waist, 0.14 * g, 0.018, Yc, { m: cloth, k: 0.008 });
      for (const S of [SL, SR]) s.ell(S, [0.1 * g, 0.085, 0.1 * g], { m: cloth, k: 0.008 });
      for (const K of [KL, KR]) s.ball(K, 0.075 * g, { m: cloth, k: 0.008 });
      for (const E of [EL, ER]) s.ball(E, 0.062 * g, { m: cloth, k: 0.008 });
      for (const [P, K] of [[HL, KL], [HR, KR]] as V3[][]) s.limb(P, lerp(P, K, 0.35), 0.135 * g, 0.13 * g, { m: cloth, k: 0.012 });
    }

    // ------------------------------------------------ cloak & sash
    if (o.cloak) {
      const c = o.cloak === true ? {} : o.cloak;
      const cm = c.tone ?? cloth;
      const hem = c.hem ?? 0.1;
      const wide = c.wide ?? 0.34;
      const [dx, dz] = c.sway ?? [0, -0.12];
      const yT = tr([0, 0.5, 0])[1];
      const down = (t: number, x: number, z: number): V3 => {
        const p = add(tr([0, 0.5, 0]), add(mul(X, x), mul(Zc, z)));
        return [p[0] + dx * t * t, yT + (hem - yT) * t, p[2] + dz * t * t];
      };
      const w1 = sh + 0.05 + (wide - sh) * 0.45;
      // own left half from the front edge to the middle of the back; the right half mirrors it
      const half = (sx: number): V3[][] => [
        [tr([sx * 0.07, 0.535, 0.07]), tr([sx * 0.085, 0.585, 0.0]), tr([sx * 0.05, 0.59, -0.065]), tr([0, 0.58, -0.08])],
        [tr([sx * (sh - 0.03), 0.49, 0.1 * g]), tr([sx * (sh + 0.05), 0.52, 0.02]), tr([sx * (sh - 0.03), 0.5, -0.1 * g]), tr([0, 0.47, -0.14 * g])],
        [down(0.32, sx * w1, -0.02), down(0.3, sx * w1 * 0.95, -0.1), down(0.3, sx * w1 * 0.55, -0.17), down(0.3, 0, -0.18)],
        [down(1, sx * wide, -0.02), down(1, sx * wide * 0.85, -0.12), down(1, sx * wide * 0.45, -0.18), down(1, 0, -0.17)],
      ];
      const [R_, L_] = [half(-1), half(1)];
      const rails = R_.map((r, i) => (c.side === 'left' ? [...L_[i]].reverse() : c.side === 'right' ? r : [...r, ...[...L_[i]].reverse().slice(1)]));
      const one = c.side === 'left' || c.side === 'right';
      drape(s, rails, { m: cm, thick: 0.032, folds: one ? 5 : 8, amp: 0.034, hem: 0.035, seed: 3 + wide * 7 + hem * 5, top: 0.12 });
      if (c.clasp === 'cord') s.tube([tr([-sh * 0.75, 0.5, 0.06]), tr([0, 0.46, 0.13 * g]), tr([sh * 0.75, 0.5, 0.06])], 0.012, { m: cm, k: 0.01 });
      else if (c.clasp) {
        const sx = c.clasp === 'left' ? 1 : -1;
        const p = tr([sx * (sh - 0.05), 0.5, 0.1 * g]);
        s.ring(p, 0.035, 0.012, Zc, { m: cm, k: 0.004 });
        s.ball(add(p, mul(Zc, 0.008)), 0.02, { m: cm, k: 0.004 });
      }
    }
    if (o.sash) {
      const m = typeof o.sash === 'string' ? o.sash : cloth;
      for (const d of [0, 0.045, 0.09])
        s.tube([tr([sh * 0.8, 0.56 - d, -0.02]), tr([0.08, 0.4 - d, 0.13 * g]), tr([-0.08, 0.2 - d, 0.14 * g]), tr([-0.17 * g, 0.05 - d, 0.02]), tr([-0.06, 0.14 - d, -0.13 * g]), tr([sh * 0.8, 0.5 - d, -0.1])], 0.028, { m, k: 0.016 });
    }
    if (o.epaulettes) for (const S of [SL, SR]) s.ell(add(S, [0, 0.05, 0]), [0.085, 0.035, 0.075], { m: o.epaulettes, k: 0.005 });

    // ------------------------------------------------ head, hair, beard, hat
    const hair = o.hair ?? (child ? 'curly' : 'short');
    const covered = hair === 'long' || hair === 'allonge' || hair === 'bob' || hair === 'wavy' || hair === 'wig' || hair === 'queue' || o.hat === 'hood';
    const inHead = <R>(fn: () => R) => (fine ? own(fn) : fn());
    if (!s.castHeads) inHead(() => {
      if (fine) s.limb(lerp(neck, head, 0.3), H(0, -0.05, -0.012), 0.044 * g, 0.046, { m: skin, k: 0.03 });
      sculptHead(s, H, HB, hh, skin, { fem, child, age: o.age ?? 0, shout: !!o.shout, ears: !covered, traits: o.traits });
    });
    s.focus(H(0, -0.01, 0.045), 0.15 * hh);
    // hair and hats need less resolution than the face
    const hc2 = Math.min(bodyCell, hc * 1.3);
    if (!s.castHeads && ((hair !== 'bald' && hair !== 'none') || o.beard)) own(() => sculptHair(s, H, HB, hh, hairT, hair, o.beard, child, o.locks), hc);
    if (o.hat) own(() => sculptHat(s, H, HB, hh, o.hat!, o.hat === 'halo' ? o.hatTone ?? 'gold' : o.hatTone ?? hairT, skin, neck, look, hUp, o.locks?.roomy), hc2);

    return { head, neck, chest, pelvis, shoulderL: SL, shoulderR: SR, elbowL: EL, elbowR: ER, handL: AL, handR: AR, gripL: GL, gripR: GR, kneeL: KL, kneeR: KR, footL: FL, footR: FR, look, headUp: hUp };
  }));
}

/** wrist for a hand gripping a shaft (axis `hold` toward the thumb) at G when the forearm runs along `dir` */
function wristOf(G: V3, dir: V3, hold: V3, sg: number, k: number, rr: number): V3 {
  const { d, p } = handFrame(dir, norm(hold), sg);
  return add(G, add(mul(p, -(rr + 0.012 * k)), add(mul(d, -0.04 * k), mul(dir, -0.026 * k))));
}
/** hand axes of a grip: d across the shaft away from the wrist, p out of the palm */
function handFrame(dir: V3, a: V3, sg: number) {
  let d = perp(dir, a);
  if (len(d) < 0.25) d = perp([-sg * 0.6, 0, 1], a);
  d = norm(d);
  return { d, p: norm(sg > 0 ? cross(d, a) : cross(a, d)) };
}

/** Hand with thumb and four fingers at wrist A of a forearm running along `dir`; sg 1 = own left. Returns the centre of its grip. */
function sculptHand(s: Sculpt, A: V3, dir: V3, sg: number, m: string, k: number, o: { anatomy?: { age: number; child: boolean; fem: boolean }; closed: boolean; hold?: V3; open?: OpenHand; palm: V3; rr: number; wrist: number }): V3 {
  const at = (O: V3, ...t: Array<[V3, number]>) => t.reduce((v, [u, x]) => add(v, mul(u, x * k)), O);
  if (o.closed) {
    const thumb = o.hold ? norm(o.hold) : norm(sg > 0 ? cross(o.palm, dir) : cross(dir, o.palm));
    const { d, p } = handFrame(dir, thumb, sg);
    const a = thumb;
    const G = o.hold
      ? add(A, add(mul(p, o.rr + 0.012 * k), add(mul(d, 0.04 * k), mul(dir, 0.026 * k))))
      : at(A, [d, 0.066], [p, 0.012]);
    const rr = o.rr / k;
    if (!o.hold) s.limb(at(G, [a, -0.03]), at(G, [a, 0.028]), 0.017 * k, 0.017 * k, { m, k: 0.002 });
    const basis: B3 = [a, d, norm(cross(a, d))];
    s.limb(at(A, [dir, -0.03]), at(A, [dir, 0.012]), o.wrist, 0.026 * k, { m, k: 0.01 });
    s.limb(A, at(G, [d, -0.02], [p, -rr - 0.012]), 0.025 * k, 0.026 * k, { m, k: 0.015 });
    s.slab(at(G, [d, -0.004], [p, -rr - 0.015]), [0.082 * k, 0.078 * k, 0.028 * k], 0.0125 * k, { m, k: 0.012, basis });
    if (o.anatomy) {
      const { age, child, fem } = o.anatomy;
      // Thenar pad seated against the shaft, tapering back into the wrist.
      s.ell(at(G, [d, -0.023], [p, -rr - 0.005], [a, 0.018]), [0.023 * k, 0.027 * k, 0.016 * k], { m, basis, k: 0.007 });
      // Follow each phalanx round the shaft. The little finger falls short of the others.
      const radius = (child ? 1.14 : fem ? 0.96 : 1) * (1 - age * 0.045);
      for (let i = 0; i < 4; i++) {
        const x = 0.031 - i * 0.0205;
        const f = [0.0105, 0.011, 0.0103, 0.0091][i] * radius;
        const knuckle = at(G, [a, x], [p, -rr - 0.012], [d, 0.026 - 0.0015 * i]);
        const arc = (degrees: number, lift: number) => {
          const angle = degrees * Math.PI / 180;
          return at(G, [a, x - (0.002 + i * 0.0006) * Math.sin(angle)], [p, -Math.cos(angle) * (rr + f + lift)], [d, Math.sin(angle) * (rr + f + lift)]);
        };
        const tip = [234, 247, 237, 217][i];
        const path = [knuckle, arc(65, 0.006), arc(100, 0.002), arc(135, 0.001), arc(165, 0), arc(193, 0), arc(tip, 0)];
        s.tube(path, [1.16, 1.03, 1, 0.92, 0.96, 0.84, 0.77].map(v => v * f * k), { m, k: 0.0018 * k });
        for (const j of [0, 2, 4]) s.ball(path[j], f * (1.03 + age * 0.08 + (j === 0 ? 0.12 : 0)) * k, { m, k: 0.002 * k });
      }
      const thumbPath = [at(G, [d, -0.027], [p, -rr - 0.011], [a, 0.021]), at(G, [d, -rr - 0.013], [a, 0.034]), at(G, [d, -rr - 0.006], [p, rr + 0.009], [a, 0.036]), at(G, [d, 0.003], [p, rr + 0.024], [a, 0.023])];
      s.tube(thumbPath, [0.018, 0.014, 0.0125, 0.01].map(v => v * k), { m, k: 0.003 * k });
      return G;
    }
    // fingers wrapped round the shaft, thumb closing over them
    const q = (o_: number, deg: number, R: number) => at(G, [a, o_], [p, -Math.cos(deg * 0.01745) * R], [d, Math.sin(deg * 0.01745) * R]);
    for (let i = 0; i < 4; i++) {
      const x = 0.031 - i * 0.0205;
      const f = [0.0108, 0.0112, 0.0108, 0.0095][i];
      const R = rr + f;
      s.tube([q(x, 48, R + 0.012), q(x, 95, R + 0.004), q(x, 150, R), q(x, 205, R), q(x, 250, R)].map((v) => v), [f, f, f * 0.97, f * 0.93, f * 0.85].map((v) => v * k), { m, k: 0.0022 });
      s.ball(q(x, 40, R + 0.013), f * 1.12 * k, { m, k: 0.004 });
    }
    s.tube([at(G, [d, -0.034], [p, -rr - 0.004], [a, 0.026]), at(G, [d, -rr - 0.018], [p, 0.004], [a, 0.043]), at(G, [d, -0.008], [p, rr + 0.02], [a, 0.038]), at(G, [d, 0.014], [p, rr + 0.021], [a, 0.03])], [0.0145, 0.0135, 0.0118, 0.0098].map((v) => v * k), { m, k: 0.004 });
    return G;
  }
  const h = o.open ?? {};
  const d = norm(h.dir ?? dir);
  let p = perp(h.palm ?? o.palm, d);
  p = norm(len(p) < 0.05 ? perp([0, -1, 0.01], d) : p);
  const a = norm(sg > 0 ? cross(p, d) : cross(d, p));
  const c = h.curl ?? 0.45;
  const sp = h.spread ?? 0.25;
  const basis: B3 = [a, d, norm(cross(a, d))];
  s.limb(at(A, [dir, -0.03]), at(A, [d, 0.014]), o.wrist, 0.024 * k, { m, k: 0.01, squash: [p, 0.8] });
  s.slab(at(A, [d, 0.054]), [0.08 * k, 0.092 * k, 0.025 * k], 0.0115 * k, { m, k: 0.016, basis });
  s.ell(at(A, [d, 0.036], [a, 0.022], [p, 0.009]), [0.018 * k, 0.032 * k, 0.015 * k], { m, k: 0.012, basis });
  for (let i = 0; i < 4; i++) {
    const L = [0.077, 0.085, 0.079, 0.064][i];
    const f = [0.0098, 0.0102, 0.0096, 0.0086][i];
    let v = at(A, [d, 0.094 - Math.abs(i - 1) * 0.004], [a, 0.0305 - i * 0.0205]);
    const pts = [v];
    const bent = c * (0.75 + 0.2 * i);
    for (const [part, turn] of [[0.44, 0.45], [0.32, 1.15], [0.24, 1.7]] as const) {
      const th = bent * turn * 1.1;
      v = at(v, [d, Math.cos(th) * L * part], [p, Math.sin(th) * L * part], [a, (1.5 - i) * sp * 0.16 * L * part * 2]);
      pts.push(v);
    }
    s.tube(pts, [f * 1.08, f, f * 0.95, f * 0.8].map((x) => x * k), { m, k: 0.003 });
  }
  const t = 0.5 + sp * 0.7;
  s.tube([at(A, [d, 0.02], [a, 0.022], [p, 0.008]), at(A, [d, 0.05], [a, 0.04 + 0.014 * t], [p, 0.014]), at(A, [d, 0.076], [a, 0.044 + 0.028 * t], [p, 0.02 + 0.014 * c]), at(A, [d, 0.1], [a, 0.043 + 0.034 * t], [p, 0.024 + 0.022 * c])], [0.0155, 0.0125, 0.0115, 0.009].map((v) => v * k), { m, k: 0.007 });
  return at(A, [d, 0.075], [p, 0.03]);
}

/** Chubby winged child. Same options as human(); pass wings:false for a plain boy. Outside another piece it gets a cell fitting its scale. */
export function putto(s: Sculpt, o: HumanOpt & { wings?: boolean } = {}): Joints {
  return s.piece(() => {
    const j = human(s, { child: true, dress: 'nude', hair: 'curly', ...o });
    if (o.wings !== false)
      for (const sx of [-1, 1] as const) wing(s, add(j.chest, [sx * 0.05, 0.05, -0.1]), [sx * 0.75, 0.5, -0.5], 0.42, { m: o.tone });
    return j;
  }, Math.min(0.055, Math.max(0.018, 0.036 * s.scale)));
}

/** Feathered wing from `root`, its leading edge running along `dir` for `span` metres, feathers hanging down/back. */
export function wing(s: Sculpt, root: V3, dir: V3, span: number, o: { m?: string; droop?: number } = {}) {
  const d = norm(dir);
  const droop: V3 = norm([-d[0] * 0.15, -1, -0.12]);
  const n = 7;
  const tip = add(root, mul(d, span));
  const arch = (t: number): V3 => add(lerp(root, tip, t), [0, Math.sin(t * Math.PI) * span * 0.16, 0]);
  s.tube([root, arch(0.33), arch(0.66), tip], [span * 0.07, span * 0.075, span * 0.06, span * 0.035], { m: o.m, k: 0.03 });
  for (let i = 0; i < n; i++) {
    const t = (i + 0.6) / n;
    const a = arch(t);
    const L = span * (o.droop ?? 0.75) * (0.5 + 0.5 * Math.sin((0.25 + t * 0.6) * Math.PI));
    const b = add(a, add(mul(droop, L), mul(d, span * 0.22 * t)));
    s.limb(a, b, Math.max(0.055, span * 0.095), Math.max(0.045, span * 0.065), { m: o.m, k: span * 0.03, squash: [norm(cross(d, droop)), 0.65] });
  }
}
