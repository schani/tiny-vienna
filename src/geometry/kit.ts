import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { setShapes } from '../render/detail';
import { joined } from './joined';
import { printMat } from './press';
import { cellOf, type Print } from './prints';

export type P3 = [number, number, number];
export type Xf = [x: number, y: number, z: number, yaw: number, scale?: number];

/** zoom from which furniture shows its full shape */
export const CLOSE = 7;
/** parts smaller than this many metres are left out from afar */
const SMALL = 0.18;

const M = new THREE.Matrix4();
const Q = new THREE.Quaternion();
const E = new THREE.Euler();
const S = new THREE.Vector3();
const P = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);

const sides = (r: number) => (r < 0.03 ? 6 : r < 0.08 ? 10 : r < 0.2 ? 16 : r < 0.45 ? 24 : 40);
const fewSides = (r: number) => (r < 0.08 ? 4 : r < 0.3 ? 7 : 12);

/** Turned profile [radius, height] from bottom to top; edges sharper than 35° stay crisp. */
function turned(profile: Array<[number, number]>, n: number): THREE.BufferGeometry {
  const pts = profile.map(([r, y]) => new THREE.Vector2(Math.max(r, 0.0001), y));
  const runs: THREE.Vector2[][] = [[pts[0]]];
  for (let i = 1; i < pts.length; i++) {
    runs[runs.length - 1].push(pts[i]);
    if (i === pts.length - 1) break;
    const a = pts[i].clone().sub(pts[i - 1]), b = pts[i + 1].clone().sub(pts[i]);
    if (a.dot(b) < 0.82 * a.length() * b.length()) runs.push([pts[i]]);
  }
  return mergeGeometries(runs.map((r) => new THREE.LatheGeometry(r, n)))!;
}

/** The profile without the points that lie within 3 cm of the line between their neighbours. */
function plain(profile: Array<[number, number]>): Array<[number, number]> {
  const a = profile[0], b = profile[profile.length - 1];
  const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
  let far = 0.03, at = 0;
  profile.forEach(([r, y], i) => {
    const d = Math.abs((r - a[0]) * dy - (y - a[1]) * dx) / len;
    if (i && i < profile.length - 1 && d > far) [far, at] = [d, i];
  });
  return at ? [...plain(profile.slice(0, at + 1)), ...plain(profile.slice(at)).slice(1)] : [a, b];
}

/** Vertex-coloured shapes, each with a coarse twin for the view from afar. */
export class Kit {
  /** Optional surface coordinates in the assembled model's frame. */
  coordinates?: (x:number,y:number,z:number)=>[number,number];
  private readonly parts: THREE.BufferGeometry[] = [];
  private readonly coarse: THREE.BufferGeometry[] = [];
  private readonly prints: THREE.BufferGeometry[] = [];

  get empty(): boolean {
    return !this.parts.length;
  }

  /** `few`: the same shape with fewer faces */
  add(g: THREE.BufferGeometry, color: string | null, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1, few: THREE.BufferGeometry | null = g): this {
    M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, rz, 'XYZ')), S.set(sx, sy, sz));
    g.computeBoundingBox();
    const size = g.boundingBox!.getSize(new THREE.Vector3()).multiply(S);
    const near = this.dress(g, color);
    this.parts.push(near);
    if (few && Math.max(size.x, size.y, size.z) >= SMALL) this.coarse.push(few === g ? near : this.dress(few, color));
    return this;
  }

  private dress(g: THREE.BufferGeometry, color: string | null): THREE.BufferGeometry {
    const geo = g.index ? g.toNonIndexed() : g.clone();
    geo.applyMatrix4(M);
    // A null tint preserves a pre-painted mesh, e.g. the worn stair treads.
    if (color !== null) {
      const c = new THREE.Color(color);
      const cols = new Float32Array(geo.getAttribute('position').count * 3);
      for (let i = 0; i < cols.length; i += 3) cols.set([c.r, c.g, c.b], i);
      geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    }
    for (const k of Object.keys(geo.attributes)) if (k !== 'position' && k !== 'normal' && k !== 'color') geo.deleteAttribute(k);
    if (this.coordinates) {
      const pos=geo.getAttribute('position'), uv=new THREE.BufferAttribute(new Float32Array(pos.count*2),2);
      for(let i=0;i<pos.count;i++) uv.setXY(i,...this.coordinates(pos.getX(i),pos.getY(i),pos.getZ(i)));
      geo.setAttribute('uv',uv);
    }
    return geo;
  }

  box(w: number, h: number, d: number, color: string, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0): this {
    return this.add(new THREE.BoxGeometry(w, h, d), color, x, y, z, rx, ry, rz);
  }

  /** box with rounded edges */
  pad(w: number, h: number, d: number, r: number, color: string, x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0): this {
    return this.add(new RoundedBoxGeometry(w, h, d, r < 0.025 ? 1 : 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), color, x, y, z, rx, ry, rz, 1, 1, 1, new THREE.BoxGeometry(w, h, d));
  }

  cyl(rt: number, rb: number, h: number, color: string, x = 0, y = 0, z = 0, rx = 0, rz = 0, sx = 1, sz = 1): this {
    const r = Math.max(rt, rb);
    return this.add(new THREE.CylinderGeometry(rt, rb, h, sides(r)), color, x, y, z, rx, 0, rz, sx, 1, sz, new THREE.CylinderGeometry(rt, rb, h, fewSides(r), 1, r < 0.08));
  }

  /** flat-sided cylinder, one corner turned by `ry` */
  prism(n: number, rt: number, rb: number, h: number, color: string, x = 0, y = 0, z = 0, ry = 0): this {
    const g = new THREE.CylinderGeometry(rt, rb, h, n).toNonIndexed();
    g.computeVertexNormals();
    return this.add(g, color, x, y, z, 0, ry, 0);
  }

  sphere(r: number, color: string, x = 0, y = 0, z = 0, sy = 1): this {
    const n = r < 0.05 ? 8 : r < 0.12 ? 14 : 24;
    return this.add(new THREE.SphereGeometry(r, n, Math.ceil(n * 0.7)), color, x, y, z, 0, 0, 0, 1, sy, 1, new THREE.SphereGeometry(r, r < 0.2 ? 6 : 10, r < 0.2 ? 4 : 7));
  }

  /** profile [radius, height] from bottom to top, turned about the axis. Give adjoining rings the same segment count to keep seams closed. */
  turn(profile: Array<[number, number]>, color: string, x = 0, y = 0, z = 0, sx = 1, sz = 1, segments?: number): this {
    const r = Math.max(...profile.map((p) => p[0]));
    return this.add(turned(profile, segments ?? sides(r)), color, x, y, z, 0, 0, 0, sx, 1, sz, turned(plain(profile), fewSides(r)));
  }

  /** straight round rod of thickness `t` */
  bar(a: P3, b: P3, t: number, color: string): this {
    const along = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const len = along.length();
    const q = new THREE.Quaternion().setFromUnitVectors(UP, along.normalize());
    const rod = (n: number, open = false) => new THREE.CylinderGeometry(t / 2, t / 2, len, n, 1, open).applyQuaternion(q);
    return this.add(rod(sides(t / 2)), color, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, 0, 0, 0, 1, 1, 1, rod(3, true));
  }

  /** straight square bar of thickness `t` */
  beam(a: P3, b: P3, t: number, color: string): this {
    const along = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const len = along.length(), flat = Math.hypot(along.x, along.z);
    const g = new THREE.BoxGeometry(t, t, len).rotateX(-Math.atan2(along.y, flat)).rotateY(Math.atan2(along.x, along.z));
    return this.add(g, color, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  }

  /** round tube along a smooth curve through the points */
  tube(pts: P3[], t: number, color: string, closed = false, steps = pts.length * 5): this {
    const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), closed, 'centripetal');
    return this.add(new THREE.TubeGeometry(curve, steps, t / 2, t > 0.05 ? 10 : 6, closed), color, 0, 0, 0, 0, 0, 0, 1, 1, 1, new THREE.TubeGeometry(curve, pts.length, t / 2, 3, closed));
  }

  /** ring about the x axis when `ry` is 0 */
  ring(r: number, t: number, color: string, x = 0, y = 0, z = 0, ry = 0, rx = 0): this {
    return this.add(new THREE.TorusGeometry(r, t / 2, 6, Math.max(20, sides(r) + 6)).rotateY(Math.PI / 2), color, x, y, z, rx, ry, 0, 1, 1, 1, new THREE.TorusGeometry(r, t / 2, 3, 9).rotateY(Math.PI / 2));
  }

  /** printed panel facing +z before the turns */
  print(name: Print, w: number, h: number, x = 0, y = 0, z = 0, ry = 0, rx = 0): this {
    return this.label(new THREE.PlaneGeometry(w, h), name, x, y, z, ry, rx);
  }

  oval(name: Print, w: number, h: number, x = 0, y = 0, z = 0, ry = 0, rx = 0): this {
    return this.label(new THREE.CircleGeometry(0.5, 40).scale(w, h, 1), name, x, y, z, ry, rx);
  }

  /** print round an upright drum, from angle `a0` to `a1` (0: facing +z) */
  wrap(name: Print, r: number, h: number, y: number, a0: number, a1: number, x = 0, z = 0, sx = 1, sz = 1, paste = false): this {
    const g = new THREE.CylinderGeometry(r, r, h, Math.max(6, Math.ceil((a1-a0) * (paste ? 16 : 10))), paste ? 12 : 1, true, a0, a1-a0).scale(sx,1,sz);
    if (paste) {
      // Paper lifts slightly where a sheet overlaps an older one. Keep
      // the frayed silhouette in the mesh rather than staining the ink.
      const { position: p, uv } = g.attributes;
      for (let i = 0; i < p.count; i++) {
        const u = uv.getX(i), v = uv.getY(i), t = u*72 + a0*87 + v*42;
        const edge = Math.max(Math.abs(u-0.5),Math.abs(v-0.5)) === 0.5;
        const curl = edge ? 0.002 + 0.002 * Math.sin(t) : 0.00045 * Math.cos(t);
        const a = a0 + u*(a1-a0) + (u === 1 || u === 0 ? 0.003 * Math.sin(t*19) : 0);
        p.setXYZ(i,(r+curl)*Math.sin(a),p.getY(i) + (v === 1 || v === 0 ? 0.002 * Math.sin(t*3) : 0),(r+curl)*Math.cos(a));
      }
      g.computeVertexNormals();
    }
    return this.label(g, name, x, y, z, 0, 0);
  }

  private label(g: THREE.BufferGeometry, name: Print, x: number, y: number, z: number, ry: number, rx: number): this {
    const [u0, v0, u1, v1] = cellOf(name);
    const uv = g.getAttribute('uv');
    for (let i = 0; i < uv.count; i++) uv.setXY(i, u0 + (u1 - u0) * uv.getX(i), v0 + (v1 - v0) * uv.getY(i));
    const strip = (g.index ? g.toNonIndexed() : g).applyMatrix4(M.compose(P.set(x, y, z), Q.setFromEuler(E.set(rx, ry, 0, 'YXZ')), S.set(1, 1, 1)));
    strip.userData.design = name;
    this.prints.push(strip);
    return this;
  }

  /** turns everything so far about the x axis */
  turned(rx: number): this {
    for (const g of new Set([...this.parts, ...this.coarse, ...this.prints])) g.rotateX(rx);
    return this;
  }

  shape(): THREE.BufferGeometry {
    return finish(this.parts);
  }

  /** the coarse twin */
  far(): THREE.BufferGeometry {
    return this.coarse.length ? finish(this.coarse) : this.shape();
  }

  printed(cells?: Record<string,number[]>): THREE.BufferGeometry | null {
    if (!this.prints.length) return null;
    if (cells) for (const strip of this.prints) {
      const key=strip.userData.design;
      const [a,b,c,d]=cellOf(key), [u,v,w,h]=cells[key];
      const uv=strip.getAttribute('uv');
      for(let i=0;i<uv.count;i++) uv.setXY(i,u+(uv.getX(i)-a)*(w-u)/(c-a),v+(uv.getY(i)-b)*(h-v)/(d-b));
    }
    const g = finish(this.prints);
    // Used only while building the street index, before tiling.
    g.userData.designs = this.prints.map(strip => {
      const { position, normal } = strip.attributes;
      const p = new THREE.Vector3(), n = new THREE.Vector3(), v = new THREE.Vector3();
      for (let i = 0; i < position.count; i++) {
        p.add(v.fromBufferAttribute(position, i));
        n.add(v.fromBufferAttribute(normal, i));
      }
      return { p: p.divideScalar(position.count), n: n.normalize(), name: strip.userData.design };
    });
    return g;
  }
}

function finish(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const g = mergeGeometries(parts, false)!;
  g.computeBoundingSphere();
  return g;
}

const dummy = new THREE.Object3D();

export function instanced(group: THREE.Group, what: Kit | THREE.BufferGeometry, mat: THREE.Material, xfs: Xf[], shadow = true, name = ''): THREE.InstancedMesh | null {
  if (!xfs.length) return null;
  const ms = xfs.map(([x, y, z, yaw, s = 1]) => {
    dummy.position.set(x, y, z);
    dummy.rotation.set(0, yaw, 0);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    return dummy.matrix.clone();
  });
  return instancedM(group, what, mat, ms, shadow, name);
}

/** Instances with full matrices, for stretched pieces. */
export function instancedM(group: THREE.Group, what: Kit | THREE.BufferGeometry, mat: THREE.Material, ms: THREE.Matrix4[], shadow = false, name = ''): THREE.InstancedMesh | null {
  if (!ms.length) return null;
  const hang = (geo: THREE.BufferGeometry, m: THREE.Material, casts: boolean) => {
    const im = new THREE.InstancedMesh(geo, m, ms.length);
    ms.forEach((x, i) => im.setMatrixAt(i, x));
    im.castShadow = casts;
    im.receiveShadow = true;
    im.name = name;
    im.computeBoundingSphere();
    group.add(im);
    return im;
  };
  if (!(what instanceof Kit)) return hang(what, mat, shadow);
  const printed = what.printed();
  if (printed) hang(printed, printMat(), false);
  const im = hang(joined(what.shape()), mat, shadow);
  const far = joined(what.far());
  const tris = (g: THREE.BufferGeometry) => (g.index ? g.index.count : g.getAttribute('position').count) / 3;
  // Switch dense street furniture (bentwood chairs, coffee tables with china,
  // fluted lamps, steel drums) to its coarse twin beyond 50 m on foot.
  setShapes(im, im.geometry, far, CLOSE, far, tris(far) < tris(im.geometry) * 0.7 ? far : undefined, 50);
  return im;
}

/** One still mesh of the kit in its full shape, with its prints. */
export function still(group: THREE.Group, kit: Kit, mat: THREE.Material, shadow = true): void {
  if (kit.empty) return;
  const m = new THREE.Mesh(kit.shape(), mat);
  m.castShadow = shadow;
  m.receiveShadow = true;
  group.add(m);
  const printed = kit.printed();
  if (printed) group.add(new THREE.Mesh(printed, printMat()));
}
