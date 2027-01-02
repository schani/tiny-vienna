import * as T from 'three';
import { Batch, V, offset, random, pigment, tau } from './kit';
import { palmBark } from './reeds';
import { blade } from './blade';
import { veins, paint } from './pattern';
import { shoot } from './understory';
import { sprig } from './sprig';
import { frame, presence } from './outside';
import type { Site } from './foliage';

// These trunks are visible through the open doors. Keep their silhouettes
// and branch junctions independent of which side of the sill the eye is on.
export async function entrance(root: T.Group, sites: Site[], checkpoint: () => Promise<void>) {
  const trunks = new Batch(),
    crown = new Batch(),
    R = random(9251);
  const fig = await sprig(true),
    palm = pigment(await veins('palm'), true);
  const rings = await palmBark();
  const bark = pigment(
    await paint((u, v, n) => {
      const a = u * tau;
      const groove = Math.sin(37 * a + 3 * Math.sin(13 * v + a)) + Math.sin(71 * a + 5 * Math.cos(9 * v - a));
      const stain = Math.sin(5 * a + 9 * v + Math.sin(v * 27)) * Math.cos(13 * a + v * 19);
      const k = 168 + 18 * groove + 42 * stain + 57 * n;
      return [k + 9, k, k - 14];
    }, 256),
  );
  for (const { x, y, z, h, r = 2, kind } of sites) {
    const isPalm = kind === 'palm';
    const base = new V(x, y, z),
      top = offset(base, x, 0.17, isPalm ? h - 0.79 * r : h * 0.36);
    const axis = top.clone().sub(base);
    const radius = isPalm ? 0.135 : 0.185;
    trunks.put(
      isPalm ? 'entrance palm' : 'entrance fig',
      () => {
        const g = new T.CylinderGeometry(0.64, 1, 1, 15, isPalm ? 54 : 17, true);
        const p = g.attributes.position,
          uv = g.attributes.uv;
        for (let i = 0; i < p.count; i++) {
          const a = uv.getX(i) * tau,
            t = uv.getY(i),
            j = Math.floor(i / 16);
          const flare = Math.pow(1 - t, 9);
          const scale =
            1 +
            flare * (0.49 + 0.26 * Math.sin(5 * a)) +
            (isPalm
              ? (j % 3 === 1 ? 0.059 : 0) + 0.022 * Math.sin(7 * a + t * 8)
              : 0.09 * Math.sin(6 * a + t * 9) + 0.047 * Math.sin(a * 11 - t * 13));
          p.setXYZ(
            i,
            p.getX(i) * scale + 0.32 * Math.sin(t * tau),
            p.getY(i) + 0.004 * Math.sin(a * 3 + 11 * t),
            p.getZ(i) * scale,
          );
          if (isPalm) uv.setY(i, t * 18);
        }
        g.computeVertexNormals();
        return g;
      },
      isPalm ? rings : bark,
      base.clone().lerp(top, 0.5),
      new V(radius, axis.length(), radius),
      new T.Quaternion().setFromUnitVectors(new V(0, 1, 0), axis.normalize()),
      isPalm ? 0xb89773 : 0x97826b,
    );
    if (isPalm) {
      for (let j = 0; j < 15; j++) {
        const a = j * 2.4 + R() * 0.31,
          f = j / 15,
          e = 0.32 + f * 1.11,
          l = r * (0.81 + 0.19 * R());
        let q = top;
        for (let k = 1; k <= 15; k++) {
          const t = k / 15,
            p = offset(top, a, l * t * Math.cos(0.78 * e), l * t * (Math.sin(e) - (0.91 - 0.75 * f) * t));
          crown.rod(q, p, 0.02 * (1 - 0.9 * t), 0x788644, 1);
          if (k > 2)
            for (const side of [-1, 1]) {
              const len = l * (0.105 + 0.234 * Math.sin(Math.PI * t)) * (0.91 + 0.17 * R());
              crown.put(
                'arching pinnae',
                () => blade('palm', 1).userData.far,
                palm,
                p,
                new V(l * 0.023, len, len),
                new T.Quaternion().setFromEuler(
                  new T.Euler(t * 0.77 - 0.14 - f * 0.54, a + side * (1.4 - 0.93 * t + 0.11 * R()), side * 0.36, 'YXZ'),
                ),
                j < 2 ? 0x89813a : 0x618043,
                0.73 + 0.46 * R(),
              );
            }
          q = p;
        }
      }
    } else {
      for (let j = 0; j < 7; j++) {
        const a = j * 2.4,
          t = j / 7,
          p = offset(top, a, r * (0.53 - 0.35 * t), h * (0.13 + 0.34 * t));
        const elbow = offset(top.clone().lerp(p, 0.47), a + 0.8, 0.23, 0.1);
        crown.rod(top, elbow, 0.092 - 0.04 * t, 0x796451);
        crown.rod(elbow, p, 0.057 - 0.02 * t, 0x705b47);
        for (let k = 0; k < 4; k++) {
          const d = a + 2.8 * (R() - 0.5),
            tip = offset(p, d, r * (0.19 + 0.27 * R()), h * (R() * 0.13 - 0.021));
          crown.rod(p, tip, 0.02, 0x70543a);
          const s = 0.94 + 0.57 * R();
          crown.put(
            'entrance twigs',
            () => shoot('fig', 3),
            fig,
            tip,
            new V(s, s, s),
            new T.Quaternion().setFromEuler(new T.Euler(0.3 + 1.52 * R(), d, 0.54 * R() - 0.27, 'YXZ')),
            0xe7efbe,
          );
        }
      }
    }
  }
  rings.map!.wrapT = T.RepeatWrapping;
  const group = new T.Group();
  group.add(...trunks.meshes(), ...crown.meshes());
  root.add(group);
  const { group: core } = await frame(sites, checkpoint);
  root.add(core);
  const show = presence(group),
    silhouette = presence(core);
  return (x: number, z: number) => {
    const d = Math.hypot(x + 16.95, z + 0.65);
    silhouette(T.MathUtils.smoothstep(d, 21, 26) * (1 - T.MathUtils.smoothstep(d, 100, 120)));
    show(1 - T.MathUtils.smoothstep(d, 25, 34));
  };
}
