import { Batch, V, offset, random, pi, pigment } from './kit';
import { leaf, type Blade } from './blade';
import { veins } from './pattern';
import { bank } from './bank';
import { canopy, undergrowth } from './canopy';
export type Site = {
  kind:
    | 'banana'
    | 'fern'
    | 'pothos'
    | 'palm'
    | 'fan'
    | 'ficus'
    | 'schefflera'
    | 'lantana'
    | 'hibiscus'
    | 'orchid'
    | 'moss'
    | 'vine'
    | 'papaya'
    | 'lettuce'
    | 'bromeliad'
    | 'alocasia'
    | 'croton'
    | 'basket';
  x: number;
  y: number;
  z: number;
  h: number;
  r?: number;
  yaw?: number;
};
export async function foliage(b: Batch, sites: Site[]) {
  const maps = new Map<string, ReturnType<typeof pigment>>();
  let time = performance.now();
  for (const site of sites) {
    const { kind, x, y, z, h, r, yaw = 0 } = site;
    const R = random(71296 + Math.floor(x * 3491 + y * 122 + z * 63)),
      o = new V(x, y, z);
    const paint = async (kind: Blade) => {
      const id = kind === 'alocasia' || kind === 'pothos' || kind === 'banana' || kind === 'fern' ? kind : 'oval';
      if (!maps.has(id)) maps.set(id, pigment(await veins(id), true));
      return maps.get(id)!;
    };
    if (kind === 'banana' || kind === 'fern') {
      const musa = kind === 'banana',
        m = await paint(kind),
        n = musa ? 8 : 19,
        top = offset(o, yaw, 0.016 * h, musa ? 0.46 * h : 0);
      if (musa) {
        b.rod(o, offset(top, yaw, 0, -h * 0.1), h * 0.047, 0x81804a);
        for (let j = 0; j < 7; j++) {
          const a = j * 2.4;
          b.rod(
            offset(o, a, h * 0.021, 0),
            offset(top, a, h * 0.029, (j - 5) * 0.011 * h),
            0.022 * h,
            j % 2 ? 0x95a04e : 0x778b4a,
          );
        }
        leaf(b, m, 'banana', 0, top, yaw + 0.13, 1.47, 0.81, h * 0.54, h * 0.058, 0x97ba54);
        b.rod(offset(top, yaw, 0, -0.14 * h), top, 0.015 * h, 0x9fba68);
        for (let j = 0; j < 16; j++) {
          const a = j * 2.4;
          b.rod(
            offset(o, a, h * 0.038, 0),
            offset(top, a, h * 0.026, -R() * 0.18 * h),
            0.008 * h,
            j % 3 ? 0x9d9958 : 0x80603c,
          );
        }
        for (let j = 0; j < 23; j++) {
          const a = j * 2.4,
            t = 0.03 + R() * 0.23;
          const shoulder = offset(o, a, h * 0.046, h * t);
          b.rod(offset(o, a, h * 0.047, 0), shoulder, 0.012 * h, j % 2 ? 0x967748 : 0xb49957);
          const flap = offset(shoulder, a, 0.025 * h, -t * h * 0.24);
          b.rod(shoulder, flap, 0.01 * h, 0x8f6c39);
          b.rod(flap, offset(flap, a + 0.4, 0.015 * h, -t * h * 0.56), 0.0028 * h, 0x775132);
        }
      }
      for (let i = 0; i < n; i++) {
        const t = i / n,
          a = yaw + i * 2.4 + R() * 0.34,
          e = (musa ? 0.29 : 0.49) + t * 1.13,
          reach = (r ?? h * (musa ? 0.65 : 0.98)) * (musa ? 1 - 0.32 * t : 0.62 + 0.42 * R());
        const start = offset(top, a, musa ? reach * 0.24 : h * 0.035, musa ? (t * 0.14 - 0.065) * h : 0.03 * h);
        if (musa) b.rod(offset(top, a, 0, -h * 0.12), start, h * 0.012, 0x829443);
        else b.rod(o, start, h * 0.013, 0x65862a);
        leaf(
          b,
          m,
          kind,
          musa ? Math.floor(3.98 * (1 - t)) : i % 4,
          start,
          a,
          e,
          (R() - 0.5) * 0.79,
          reach * (musa ? 0.94 + 0.31 * t : 1 + 0.51 * t),
          reach * (musa ? 0.351 : 0.237),
          t > 0.81 ? 0x829f5c : musa ? 0x4f8a55 : 0x9cc550,
          0.72 + R() * 0.48,
        );
      }
    } else if (kind === 'alocasia') {
      const m = await paint('alocasia');
      for (let i = 0; i < 9; i++) {
        const a = 2.4 * i + R() * 0.51,
          t = i / 9;
        const tip = offset(o, a, (0.15 + 0.16 * R()) * (1 - 0.47 * t), h * (0.49 + 0.47 * t));
        b.rod(o, tip, 0.0067, 0x738343);
        const l = 0.3 + 0.15 * R();
        leaf(
          b,
          m,
          'alocasia',
          i % 4,
          tip,
          a,
          0.72 * t - 0.28 - R() * 0.37,
          R() * 1.19 - 0.61,
          l,
          l * (0.64 + 0.22 * R()),
          0x68964d,
          0.75 + R() * 0.52,
        );
      }
    } else if (kind === 'croton') {
      const m = await paint('oval');
      const tip = offset(o, R() * 6, 0.13, h * 0.91);
      b.rod(o, tip, 0.014, 0x674a2e);
      for (let i = 0; i < 27; i++) {
        const t = i / 27;
        leaf(
          b,
          m,
          'lance',
          i % 3,
          o.clone().lerp(tip, 0.28 + t * 0.72),
          i * 2.4 + R() * 0.4,
          t * 1.43 - 0.31,
          0.16 + 0.38 * R(),
          0.26 + R() * 0.18,
          0.08 + 0.04 * R(),
          [0xcd642e, 0xb79a33, 0x938437, 0xa74725][i % 4],
        );
      }
    } else if (kind === 'pothos') {
      const m = await paint(kind),
        n = Math.ceil(h / 0.073);
      let a = o;
      for (let i = 1; i <= n; i++) {
        const t = i / n,
          d = yaw + Math.sin(t * 9) * 0.51,
          angle = d + (i % 2 ? 1 : -1) * (0.73 + 0.85 * R()),
          p = offset(o, d, y < 1.2 ? 0.047 - 0.205 * Math.min(1, (t * h) / 1.96) : 0.05, h * t);
        const l = (r ?? 0.14) * (0.31 + 0.59 * R() + 0.1 * t),
          tip = offset(p, angle, l * 0.28, l * 0.19);
        b.rod(a, p, 0.009, 0x64763a);
        b.rod(p, tip, 0.004, 0x819947);
        a = p;
        const root = offset(p, d - 0.3, 0.019, -0.067);
        b.rod(p, root, 0.0029, 0x8d6943);
        b.rod(root, offset(root, d + 1, 0.021, -R() * 0.17), 0.0018, 0x725037);
        leaf(
          b,
          m,
          'pothos',
          i % 4,
          tip,
          angle,
          -0.07 - R() * 0.99,
          (R() - 0.5) * 1.18,
          l,
          l * 0.84,
          0x57a437,
          0.63 + R() * 0.61,
        );
      }
    } else if (kind === 'ficus' || kind === 'palm') canopy(b, await paint('oval'), site);
    else if (kind === 'basket' || kind === 'lettuce' || kind === 'bromeliad' || kind === 'papaya')
      bank(b, await paint('oval'), site);
    else undergrowth(b, await paint('oval'), site);
    if (performance.now() - time > 4) {
      await new Promise((r) => setTimeout(r, 0));
      time = performance.now();
    }
  }
}
