import {
  LatheGeometry,
  Vector2,
  TorusGeometry,
  Matrix4,
  Vector3,
  CylinderGeometry,
  TubeGeometry,
  CatmullRomCurve3,
  type BufferGeometry,
} from 'three';
import { finish, type Finish, type Studio } from './east.ts';
import type { Thing } from '../types.ts';

export const chrome = finish(0xcac6bf, 0.17, 0.88),
  mirror = finish(0xdedcda, 0.06, 0.96),
  cream = finish(0xfff4e1, 0.24);
export type Point = [number, number, number];

// World-space details, including bent tubes and round mouldings.
export function details(s: Studio) {
  const groups = new Map<string, Thing>();
  function add(key: string, g: () => BufferGeometry, f: Finish, m: Matrix4) {
    const id = key + ':' + JSON.stringify(f);
    let t = groups.get(id);
    if (!t) {
      t = { geometry: g(), surface: typeof f === 'number' ? finish(f) : f, places: [] };
      s.room.things.push(t);
      groups.set(id, t);
    }
    t.places!.push(m);
  }
  function ring(f: Finish, x: number, y: number, z: number, r: number, t: number, pitch = -Math.PI / 2, n = 36) {
    add('r' + [r, t, n], () => new TorusGeometry(r, t, 6, n), f, new Matrix4().makeRotationX(pitch).setPosition(x, y, z));
  }
  function rod(f: Finish, a: Point, b: Point, r: number, top = r, n = 10) {
    const u = new Vector3(...a),
      v = new Vector3(...b),
      d = v.clone().sub(u);
    const m = new Matrix4()
      .lookAt(v, u, Math.abs(d.y) > 0.99 * d.length() ? new Vector3(1, 0, 0) : new Vector3(0, 1, 0))
      .multiply(new Matrix4().makeRotationX(Math.PI / 2));
    add(
      'rod' + [top / r, n],
      () => new CylinderGeometry(top / r, 1, 1, n),
      f,
      m.scale(new Vector3(r, d.length(), r)).setPosition(u.lerp(v, 0.5)),
    );
  }
  function curve(f: Finish, r: number, ...p: Point[]) {
    const line = new CatmullRomCurve3(p.map((v) => new Vector3(...v)));
    add('curve' + [r, ...p.flat()], () => new TubeGeometry(line, p.length * 4, r, 6, false), f, new Matrix4());
  }
  // Turn a profile about y. Each pair is [height, radius], from foot to lip.
  function turned(f: Finish, x: number, y: number, z: number, profile: [number, number][], segments = 24) {
    add(
      'lathe' + [segments, ...profile.flat()],
      () =>
        new LatheGeometry(
          profile.map(([h, r]) => new Vector2(r, h)),
          segments,
        ),
      f,
      new Matrix4().makeTranslation(x, y, z),
    );
  }
  // Keep the paper just proud of the glass on round jars, avoiding floating corners.
  function wrap(id: string, x: number, y: number, z: number, r: number, h: number, arc: number, turn: number) {
    add(
      'wrap' + [r, h, arc],
      () => new CylinderGeometry(r, r, h, 16, 1, true, -arc / 2, arc),
      { ...finish(0xffffff, 0.46), map: 'interiors/' + s.room.slug + '/' + id + '.png' },
      new Matrix4().makeRotationY(turn).setPosition(x, y, z),
    );
  }
  return { ring, rod, curve, turned, wrap };
}
