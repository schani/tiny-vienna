import * as T from 'three';
import { Batch, V, pi, tau, offset, random, type Point, pigment } from './kit';
import { leaf } from './blade';
import type { Site } from './foliage';

type Surface = ReturnType<typeof pigment>;
// Tour 2. Suspended coir-lined wire basket with small paired wax leaves.
// The ears of the sling converge on the underside of the wooden span.
function basket(b: Batch, m: Surface, p: Point, R: () => number) {
  const knot = offset(p, 0, 0, 0.77);
  for (let i = 0; i < 14; i++) {
    const a = (i * tau) / 14;
    let last = offset(p, 0, 0, -0.15);
    for (let j = 1; j <= 5; j++) {
      const e = (j * pi) / 10,
        r = 0.215 * Math.sin(e),
        y = -0.15 * Math.cos(e);
      const next = offset(p, a, r, y);
      b.rod(last, next, 0.003, 0x483425, 1);
      b.rod(next, offset(p, a + tau / 14, r, y), 0.0025, 0x594736, 1);
      last = next;
    }
    if (i % 5 === 0) b.rod(last, knot, 0.003, 0x4c4a39, 1);
  }
  for (let i = 0; i < 21; i++) b.ball(offset(p, i * 2.4, 0.129, -0.036), 0.08, 0.081, 0.08, i % 3 ? 0x64452f : 0x784d36);
  for (let j = 0; j < 8; j++) {
    const a = j * 2.4,
      run = 7 + Math.floor(R() * 15);
    let prev = offset(p, a, 0.15, -0.024);
    for (let i = 0; i < run; i++) {
      const at = offset(p, a + 0.21 * Math.sin(0.57 * i), 0.24 + 0.043 * Math.sin(0.49 * i), 0.037 - 0.048 * i);
      b.rod(prev, at, 0.0026, 0x5e6f35, 1);
      for (const side of [-1, 1])
        leaf(
          b,
          m,
          'oval',
          i % 3,
          at,
          a + side * (0.83 + 0.83 * R()),
          0.4 - R() * 1.45,
          R() - 0.5,
          0.087,
          0.055,
          i % 3 ? 0x66914a : 0x96b567,
        );
      prev = at;
    }
  }
}

export function bank(b: Batch, m: Surface, site: Site) {
  const { kind, x, y, z, h } = site,
    o = new V(x, y, z),
    R = random(382 + Math.floor(119 * x - z * 597));
  if (kind === 'basket') basket(b, m, o, R);
  if (kind === 'lettuce') {
    for (let j = 0; j < 10; j++) {
      const a = j * 2.4,
        p = offset(o, a, 0.19 * R(), 0),
        l = 0.035 + 0.044 * R();
      for (let k = 0; k < 9; k++)
        leaf(b, m, 'petal', k % 3, p, k * 2.4 + a, 0.28 + 0.12 * k, R() * 0.27, l, l * 0.66, k > 6 ? 0xc9e37a : 0x97ba58);
    }
  }
  if (kind === 'bromeliad') {
    for (let j = 0; j < 25; j++) {
      const t = j / 25,
        a = j * 2.4 + R() * 0.31;
      leaf(
        b,
        m,
        'lance',
        j % 3,
        o,
        a,
        0.28 + 1.22 * t,
        R() * 0.6 - 0.3,
        h * (1.1 - 0.7 * t),
        h * 0.18,
        t > 0.8 ? 0xd7482a : t > 0.55 ? 0xbc7a37 : 0x74893c,
      );
    }
  }
  if (kind === 'papaya') {
    const top = offset(o, 1.3, 0.102, h * 0.81);
    // Diamond scars left by the spiralling petioles. The stem bows
    // toward the window, with the last section upright under the fruit.
    let prev = o;
    for (let i = 1; i <= 40; i++) {
      const t = i / 40,
        r = 0.084 - 0.029 * t;
      const at = offset(o.clone().lerp(top, t), 0.4, 0.135 * Math.sin(pi * t), 0);
      b.rod(prev, at, r, i % 5 ? 0x948e7f : 0x88816f, 0.992);
      for (let j = 0; j < 2; j++) {
        const a = i * 2.399 + j * pi;
        const q = new T.Quaternion().setFromEuler(new T.Euler(0.07, a, 0.785, 'YXZ'));
        b.put(
          'leaf scar',
          () => new T.SphereGeometry(1, 4, 2),
          b.solid,
          offset(at, a, r * 0.94, -0.019),
          new V(0.032, 0.039, 0.009),
          q,
          i % 3 ? 0x776e60 : 0xaca490,
        );
      }
      prev = at;
    }
    for (let i = 0; i < 6; i++) {
      const base = offset(top, 2.4 * i, 0.055, -0.33 - 0.055 * i);
      const fruit = offset(base, 2.4 * i, 0.113, -0.112);
      b.rod(base, fruit, 0.011, 0x8a953a);
      b.put(
        'papaya fruit',
        () => new T.SphereGeometry(1, 10, 7),
        b.solid,
        fruit,
        new V(0.083, 0.144, 0.083),
        new T.Quaternion().setFromUnitVectors(new V(0, -1, 0), fruit.clone().sub(base).normalize()),
        i === 5 ? 0xabb241 : 0x618335,
      );
    }
    for (let j = 0; j < 14; j++) {
      const t = j / 14,
        a = j * 2.4,
        base = offset(top, 0, 0, -0.26 + t * 0.26);
      const p = offset(base, a, 0.72 - 0.36 * t, 0.07 + 0.46 * t);
      b.rod(base, p, 0.012, 0x8ca04c);
      for (let i = -3; i <= 3; i++) {
        const d = a + i * 0.69;
        const l = 0.41 - 0.057 * Math.abs(i);
        leaf(b, m, 'lance', j % 3, p, d, 0.4 * t - 0.03, 0.08 * i, l, 0.14, 0x57863e);
        for (const s of [-1, 1])
          leaf(b, m, 'oval', 0, offset(p, d, l * 0.35, 0), d + s * 0.48, -0.05, 0, l * 0.48, 0.09, 0x58853a);
      }
    }
  }
}
