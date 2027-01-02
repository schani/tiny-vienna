import { husk } from './reeds';
import * as T from 'three';
import { Batch, V, pi, tau, offset, random, type Point, pigment } from './kit';
import { leaf } from './blade';
import type { Site } from './foliage';

type Surface = ReturnType<typeof pigment>;
export function canopy(b: Batch, m: Surface, site: Site) {
  const { x, y, z, h, kind, r = h * 0.33 } = site,
    R = random(773 + Math.floor(x * 717 - z * 919)),
    o = new V(x, y, z);
  if (kind === 'palm') {
    // Palms nearest the curved glass grow back into the roomy centre.
    const tip = offset(o, z > 3 ? pi : R() * tau, z > 3 ? r * 0.65 : r * 0.11, h - 0.79 * r);
    const trunk = tip.clone().sub(o);
    let prev = o;
    for (let i = 1; i <= 23; i++) {
      const t = i / 23,
        p = offset(o.clone().addScaledVector(trunk, t), 1.8, 0.09 * Math.sin(pi * t), 0);
      if (b.bark) {
        const axis = p.clone().sub(prev);
        const radius = 0.124 - 0.043 * t;
        b.put(
          'ringed palm',
          husk,
          b.bark,
          prev.clone().lerp(p, 0.5),
          new V(radius, axis.length() * 1.066, radius),
          new T.Quaternion().setFromUnitVectors(new V(0, 1, 0), axis.normalize()),
          i > 18 ? 0x87924b : 0xab9164,
          0.87 + R() * 0.25,
        );
      } else b.rod(prev, p, 0.124 - 0.043 * t, i > 18 ? 0x7c894d : 0x907958, 1);
      b.rod(p, p.clone().add(new V(0, 0.022, 0)), 0.13 - 0.043 * t, 0x615342, 1);
      prev = p;
    }
    // Pinnae grow from paired nodes on an arching rachis. Low leaves
    // bend away from the crown while new upright leaves are still folded.
    for (let j = 0; j < 16; j++) {
      const a = 2.4 * j + R() * 0.27,
        f = j / 16,
        l = r * (0.79 + 0.18 * R()),
        e = 0.26 + f * 1.08;
      let q = tip;
      for (let k = 1; k <= 21; k++) {
        const t = k / 21,
          p = offset(tip, a, l * t * Math.cos(e * 0.79), l * t * (Math.sin(e) - (0.97 - 0.84 * f) * t));
        b.rod(q, p, 0.026 * (1 - 0.91 * t), 0x7c893f, 1);
        if (k >= 3)
          for (const side of [-1, 1]) {
            const len = l * (0.115 + 0.246 * Math.sin(pi * t));
            leaf(
              b,
              m,
              'palm',
              j % 3,
              p,
              a + side * (1.34 - 0.91 * t),
              0.18 + f * 0.59 - t * 0.72,
              0.27 * side,
              len,
              l * 0.037,
              0x588144,
              0.72 + 0.41 * R(),
            );
          }
        q = p;
      }
    }
  } else if (kind === 'ficus') {
    const fork = offset(o, R() * tau, h * 0.025, h * 0.36);
    b.rod(o, fork, h * 0.021, 0x765e47);
    for (let j = 0; j < 7; j++) {
      const a = j * 2.4,
        t = j / 7,
        p = offset(fork, a, r * (0.49 - 0.32 * t), h * (0.11 + 0.38 * t));
      b.rod(fork, p, h * 0.009, 0x7b654f);
      if (y < 1 && j < 4) {
        const root = random(7345 + j + Math.floor(-x * 31));
        for (let i = 0; i < 6; i++) {
          let v = fork.clone().lerp(p, 0.46 + 0.53 * root());
          const l = (v.y - y) * (0.36 + 0.62 * root());
          for (let u = 0; u < 5; u++) {
            const q = offset(v, root() * tau, 0.016 + 0.035 * root(), -l / 5);
            b.rod(v, q, 0.009 - 0.0013 * u, i % 2 ? 0x795532 : 0x62543a, 0.89);
            v = q;
          }
        }
      }
      for (let k = 0; k < 8; k++) {
        const d = a + 1.9 * (R() - 0.5),
          q = offset(p, d, r * (0.17 + 0.35 * R()), h * (R() * 0.14 - 0.015));
        b.rod(p, q, h * 0.0039, 0x6a553d);
        for (let w = 0; w < 4; w++) {
          const u = d + 2.4 * w,
            end = offset(q, u, r * 0.21, r * (R() - 0.42) * 0.49);
          b.rod(q, end, 0.009, 0x675a36);
          for (let i = 0; i < 8; i++) {
            const at = q.clone().lerp(end, (i + 1) / 8);
            leaf(
              b,
              m,
              'oval',
              i % 3,
              at,
              u + (i % 2 ? 1 : -1) * R() * 1.7,
              R() * 0.97 - 0.64,
              R() - 0.5,
              0.132 + r * 0.059,
              0.062 + r * 0.032,
              i === 7 ? 0x82a841 : 0x3f7740,
              0.62 + 0.63 * R(),
            );
          }
        }
      }
    }
  }
}

export function undergrowth(b: Batch, m: Surface, site: Site) {
  const { kind, x, y, z, h, yaw = 0, r = h * 0.39 } = site,
    o = new V(x, y, z),
    R = random(1627 + Math.floor(x * 233 + y * 551 - z * 135));
  if (kind === 'vine') {
    let prev = o;
    for (let i = 1; i <= Math.ceil(h / 0.12); i++) {
      const t = i / Math.ceil(h / 0.12),
        p = offset(o, yaw + t * 5, 0.076 * Math.sin(pi * t), -h * t);
      b.rod(prev, p, 0.013 - 0.007 * t, 0x6c593c, 1);
      if (i % 4) leaf(b, m, 'oval', i % 3, p, yaw + i * 2.4, -0.63 - R() * 0.57, 0.44 * R(), 0.17, 0.123, 0x81ac46);
      prev = p;
    }
    return;
  }
  if (kind === 'moss') {
    for (let i = 0; i < 5; i++) {
      const p = offset(o, R() * tau, r * R() * 0.77, h * R() * 0.32);
      b.put(
        'moss',
        () => new T.SphereGeometry(1, 6, 3),
        b.solid,
        p,
        new V(0.63 * r, h, 0.49 * r),
        new T.Quaternion().setFromAxisAngle(new V(0, 1, 0), i),
        [0x596f2c, 0x8b9341, 0x687534][i % 3],
        0.74 + 0.44 * R(),
      );
      for (let j = 0; j < 4; j++)
        leaf(b, m, 'lance', 0, offset(p, j, r * 0.18, h * 0.85), j, 0.6 + R(), 0, h * 0.37, h * 0.095, 0x9da842);
    }
    return;
  }
  if (kind === 'orchid') {
    const bloom = R() < 0.19 ? 0xe9dacc : 0xc93b92;
    for (let i = 0; i < 8; i++) leaf(b, m, 'lance', i % 3, o, i * 2.4, 0.35 + R(), 0.38, h * 0.61, h * 0.19, 0x548738);
    let prev = o;
    for (let i = 1; i <= 9; i++) {
      const p = offset(o, yaw, h * 0.38 * (i / 9) ** 2, h * Math.sin(i * 0.18));
      b.rod(prev, p, 0.0041, 0x567235, 1);
      prev = p;
      if (i > 4) flower(b, m, p, yaw + (i % 2 ? 1 : -1) * 0.72, 0.048, bloom);
    }
    return;
  }
  if (kind === 'fan') {
    for (let i = 0; i < 10; i++) {
      const a = i * 2.4,
        e = 0.26 + i * 0.124,
        p = offset(o, a, r * Math.cos(e) * 0.75, h * 0.62 * Math.sin(e));
      b.rod(o, p, 0.011, 0x688735);
      for (let j = -7; j <= 7; j++)
        leaf(
          b,
          m,
          'palm',
          i % 3,
          p,
          a + j * 0.162,
          e * (1 - 0.004 * j * j),
          j * 0.13,
          h * 0.39,
          h * 0.068,
          0x71a045,
          0.77 + 0.36 * R(),
        );
    }
    return;
  }
  const raised = y > 4 && kind === 'schefflera';
  const umb = kind === 'schefflera',
    top = offset(o, yaw, raised ? h * (0.09 + 0.19 * R()) : 0.03, h * (raised ? 0.26 + 0.28 * R() : 0.48));
  b.rod(o, top, h * 0.015, 0x665637);
  for (let i = 0; i < 8; i++) {
    const a = i * 2.4 + yaw,
      t = i / 8,
      p = offset(top, a, r * (raised ? 0.51 + R() * 0.77 : 0.68) * (1 - t * 0.54), h * (0.36 * t + 0.1 * R()));
    b.rod(top, p, h * 0.007, 0x637838);
    if (umb) {
      for (let j = 0; j < 8; j++)
        leaf(
          b,
          m,
          'oval',
          j % 3,
          p,
          (j * pi) / 4,
          0.23 + 0.45 * R(),
          0.15,
          h * (raised ? 0.16 + 0.11 * R() : 0.17),
          h * (raised ? 0.109 : 0.066),
          raised ? 0x59813f : 0x6d9e3c,
        );
    } else {
      for (let k = 0; k < 7; k++)
        leaf(
          b,
          m,
          'oval',
          k % 3,
          top.clone().lerp(p, k / 7),
          a + 2.4 * k,
          0.24 + R() * 0.61,
          0.21,
          h * 0.17,
          h * 0.103,
          0x609445,
        );
      if (kind === 'hibiscus' && i % 2) flower(b, m, p, a, 0.078, 0xe52d35);
      if (kind === 'lantana' && i % 3 === 0) {
        for (let j = 0; j < 19; j++) {
          const f = Math.sqrt(j / 19);
          b.ball(offset(p, j * 2.4, 0.036 * f, 0.034 * (1 - f * f)), 0.009, 0.009, 0.009, j > 10 ? 0xe26933 : 0xffc73f);
        }
      }
    }
  }
}
function flower(b: Batch, m: Surface, p: Point, yaw: number, r: number, c: number) {
  b.ball(p, r * 0.24, r * 0.23, r * 0.23, 0xf2ba42);
  for (let j = 0; j < 5; j++) {
    const d = (j * tau) / 5;
    leaf(
      b,
      m,
      'petal',
      j % 2,
      p,
      yaw + Math.atan2(Math.sin(d), 0.31),
      Math.asin(Math.cos(d) * 0.94),
      d,
      r,
      r * 0.89,
      c,
      1.7,
    );
  }
  b.rod(p, offset(p, yaw, r * 1.2, -r * 0.26), 0.002, 0xf6ba45);
}
