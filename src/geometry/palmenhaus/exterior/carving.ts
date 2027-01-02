import * as THREE from 'three';

type Point = [number, number, number];
type Relief = [...Point, number?];
type Knot = [number, number, number, number];
type Slice = () => Promise<void>;
const tau = 2 * Math.PI;
const { sin, cos, sqrt, exp, abs, max, min } = Math;
const stone = new THREE.Color('#ded9d1');

// An indexed surface for all the carvings in one small area. Joining the
// first and last meridians also keeps the polished edges continuous.
class Surface {
  private xyz: number[] = [];
  private rgb: number[] = [];
  private indices: number[] = [];
  constructor(readonly close: boolean) {}

  rows(n: number, count: number, at: (u: number, v: number) => Relief, shade = 1, loop = true) {
    const start = this.xyz.length / 3;
    const w = loop ? n : n + 1;
    for (let j = 0; j <= count; j++) for (let i = 0; i < w; i++) {
      const [x, y, z, patina = 1] = at(i / n, j / count);
      const mottling = 0.96 + 0.03 * sin(x * 35 + y * 22) + 0.045 * sin(y * 87 + z * 53);
      const k = shade * mottling * patina;
      this.xyz.push(x, y, z);
      this.rgb.push(stone.r * k, stone.g * k, stone.b * k);
      if (j && i < n) {
        const a = start + (j - 1) * w + i, b = i === w - 1 ? a + 1 - w : a + 1;
        this.indices.push(a, b, a + w, b, b + w, a + w);
      }
    }
  }

  oval(x: number, y: number, z: number, w: number, h: number, d: number, shade = 1) {
    this.rows(this.close ? 12 : 7, this.close ? 8 : 5, (u, v) => {
      const a = u * tau, b = (v - 0.5) * Math.PI;
      return [x + w * sin(a) * cos(b), y + h * sin(b), z + d * cos(a) * cos(b)];
    }, shade);
  }

  /** Tapered stone ribbons. Parallel transport keeps the cross section from
   * twisting when the path curls back on itself. */
  curl(path: Knot[], shade = 1, depth = 1) {
    const curve = new THREE.CatmullRomCurve3(path.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    const n = (path.length - 1) * (this.close ? 4 : 2);
    const right = new THREE.Vector3(), front = new THREE.Vector3(0, 0, 1);
    const p = new THREE.Vector3(), tangent = new THREE.Vector3();
    let r = 0;
    this.rows(this.close ? 9 : 5, n, (u, v) => {
      if (!u) {
        curve.getPoint(v, p);
        curve.getTangent(v, tangent);
        right.crossVectors(tangent, front).normalize();
        front.crossVectors(right, tangent).normalize();
        const t = v * (path.length - 1), i = Math.min(path.length - 2, Math.floor(t));
        r = max(0.0001, THREE.MathUtils.lerp(path[i][3], path[i + 1][3], t - i));
      }
      const dx = r * sin(tau * u), dz = depth * r * cos(tau * u);
      return [p.x + dx * right.x + dz * front.x, p.y + dx * right.y + dz * front.y, p.z + dx * right.z + dz * front.z];
    }, shade);
  }

  mesh() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.xyz, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.rgb, 3));
    g.setIndex(this.indices);
    g.computeVertexNormals();
    const mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88 }));
    mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
  }
}

// Photo 035. One continuous relief, from the brow shelf over the cheek bones
// to the two lobes of the muzzle. Carve the eyes, nostrils and mouth into it.
function mask(s: Surface) {
  const blob = (x: number, y: number, w: number, h: number) => exp(-((x / w) ** 2 + (y / h) ** 2));
  s.rows(s.close ? 72 : 30, s.close ? 76 : 32, (u, v) => {
    const x = (u - 0.5) * 0.7, y = (v - 0.5) * 0.76, a = abs(x);
    const skull = 0.219 * sqrt(max(0, 1 - (a / 0.274) ** 2 - ((y - 0.042) / 0.298) ** 2));
    const eye = y - 0.051 - (a - 0.108) * 0.17;
    const cheek = blob(a - 0.166, y + 0.014, 0.096, 0.089);
    const brow = blob(a - 0.112, eye - 0.046, 0.098, 0.033);
    const nose = blob(x, y + 0.062, 0.073, 0.148);
    const tip = blob(x, y + 0.096, 0.088, 0.052);
    const muzzle = blob(a - 0.076, y + 0.133, 0.074, 0.065);
    const jaw = blob(x, y + 0.248, 0.112, 0.09);
    const mouth = blob(x, y + 0.184 + 0.58 * x * x, 0.094, 0.021);
    const snout = blob(a - 0.046, y + 0.108 - 0.3 * (a - 0.046), 0.02, 0.013);
    const socket = blob(a - 0.109, eye, 0.052, 0.038);
    const z = skull + 0.051 * cheek + 0.055 * brow + 0.12 * nose + 0.096 * tip + 0.113 * muzzle
      + 0.224 * jaw - 0.09 * mouth - 0.065 * snout - 0.047 * socket;
    const shadow = max(mouth, socket, snout, 0.64 * blob(x, y + 0.134, 0.035, 0.015));
    const grain = sin(136 * x + 17 * y) * sin(92 * y + 33 * x);
    return [x, y + 1.254, 4.138 + z + 0.003 * grain, (0.93 + grain * 0.084) * (1 - 0.84 * shadow)];
  }, 0.967, false);
  s.curl([[-0.083,1.068,4.35,0], [0,1.073,4.355,0.024], [0.083,1.068,4.35,0]], 0.19);
  for (const t of [-1, 1]) {
    s.oval(t * 0.11, 1.306, 4.327, 0.035, 0.021, 0.024, 0.42);
    s.curl([[t * 0.057,1.292,4.37,0], [t * 0.098,1.323,4.366,0.012], [t * 0.15,1.328,4.332,0.009], [t * 0.175,1.332,4.274,0]], 0.86);
    s.oval(t * 0.227, 1.489, 4.196, 0.081, 0.073, 0.06, 0.82);
    s.curl([[t * 0.155,1.467,4.22,0.025], [t * 0.246,1.558,4.226,0.028], [t * 0.304,1.502,4.225,0.024], [t * 0.269,1.424,4.211,0.007]]);
  }
}

async function mane(s: Surface, pause: Slice) {
  for (const side of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      const a = (i + 0.43) * 0.32 + 0.037 * sin(i * 6.8 + side);
      const stretch = 0.94 + 0.09 * sin(i * 3.7 + side);
      const lock = (r: number, d: number, z: number, w: number): Knot =>
        [side * stretch * r * sin(a + d), 1.283 + 1.05 * r * cos(a + d), 4.147 + z, w];
      // A curling tip leaves an undercut at the end of each swept ridge.
      s.curl([lock(0.139, 0.019, 0.08, 0.031), lock(0.231, -0.14, 0.108, 0.064),
        lock(0.313, -0.064, 0.065, 0.062), lock(0.314, 0.113, 0.067, 0.042),
        lock(0.267, 0.148, 0.105, 0.03), lock(0.259, 0.065, 0.139, 0.006)], 0.76 + 0.11 * stretch);
      if (s.close) s.curl([lock(0.148, 0.026, 0.153, 0), lock(0.228, -0.11, 0.162, 0.017),
        lock(0.303, -0.064, 0.121, 0.014), lock(0.322, 0.103, 0.104, 0.008),
        lock(0.282, 0.15, 0.122, 0)], 0.99);
    }
    await pause();
    // Overlapping leaves carry the fruit festoon under the chin.
    for (let j = 0; j < 10; j++) {
      const a = (j + 0.35) * 0.163, x = side * 0.34 * cos(a), y = 1.276 - 0.696 * sin(a);
      const t = 0.89 + 0.11 * sin(j * 19 + side);
      s.oval(x, y, 4.18, 0.065 * t, 0.079 * t, 0.059, 0.89);
      s.curl([[x, y + 0.063, 4.184, 0.006], [x - side * 0.043, y + 0.021, 4.232, 0.041],
        [x - side * 0.081, y - 0.004, 4.245, 0.035], [x - side * 0.132, y - 0.026, 4.19, 0.003]], 0.98, 0.53);
    }
    await pause();
  }
}

// Two snakes curl back on themselves at either side and knot across the
// shoulder. Their undersides follow the urn rather than a flat elevation.
function handles(s: Surface) {
  for (const side of [-1, 1]) {
    const p = (x: number, y: number, z: number, w: number): Knot => [x * side, y, z + 3.5, w];
    s.curl([p(0.016,3.458,0.46,0.011), p(0.088,3.482,0.47,0.042), p(0.229,3.416,0.429,0.055),
      p(0.411,3.42,0.267,0.048), p(0.493,3.518,0.152,0.047), p(0.547,3.57,0.083,0.043),
      p(0.605,3.522,0.05,0.046), p(0.593,3.444,0.07,0.047), p(0.496,3.387,0.105,0.035),
      p(0.442,3.338,0.13,0.018)], 0.96);
    s.curl([p(0.501,3.396,0.104,0.024), p(0.555,3.474,0.117,0.032), p(0.541,3.51,0.104,0.018),
      p(0.528,3.485,0.09,0.002)], 0.88);
    s.curl([p(0.414,3.406,0.21,0.012), p(0.492,3.375,0.15,0.037), p(0.529,3.31,0.058,0.038),
      p(0.503,3.226,0.028,0)], 1, 0.52);
  }
  s.curl([[0.05,3.431,3.976,0.01], [-0.045,3.4,3.981,0.034], [-0.108,3.481,3.968,0.037],
    [-0.08,3.556,3.922,0.03], [-0.009,3.564,3.923,0.034], [0.051,3.557,3.92,0.008]]);
  s.oval(-0.003, 3.581, 3.946, 0.009, 0.008, 0.009, 0.62);
  for (let i = 0; i < 12; i++) {
    const a = tau * i / 12;
    const at = (r: number, h: number, w: number): Knot => [r * sin(a), h, 3.5 + r * cos(a), w];
    s.curl([at(0.096,3.803,0.022), at(0.232,3.786,0.046), at(0.315,3.725,0.04),
      at(0.339,3.632,0.023), at(0.309,3.593,0.003)], 0.94, 0.58);
  }
  for (let j = 0; j < 6; j++) s.oval(0.101 * sin(j * tau / 6), 3.8, 3.5 + 0.101 * cos(j * tau / 6), 0.073, 0.072, 0.075, 0.95);
  s.oval(0, 3.863, 3.5, 0.094, 0.087, 0.093);
}

// The trophy over the arch is an empty helmet with a nose guard, cheek
// pieces and a swept crest, between oak and laurel branches (032/033).
function helmet(s: Surface) {
  s.rows(s.close ? 40 : 20, 12, (u, v) => {
    const a = u * tau, b = v * 1.55, r = 0.235 * cos(b) * (1 + 0.027 * cos(a * 10));
    return [sin(a) * r, 7.936 + 0.298 * sin(b), 2.428 + cos(a) * r];
  });
  s.oval(0, 7.935, 2.417, 0.227, 0.022, 0.224, 0.37);
  s.curl([[0,7.815,2.669,0.012], [0,7.947,2.675,0.026], [0,8.108,2.637,0.03], [0,8.238,2.45,0.02]]);
  s.curl([[0,7.761,2.339,0.051], [-0.036,7.618,2.366,0.042], [0.043,7.54,2.357,0.03], [0.052,7.444,2.299,0.006]]);
  for (const t of [-1, 1]) {
    s.curl([[t * 0.207,8.016,2.423,0.055], [t * 0.198,7.883,2.417,0.063],
      [t * 0.173,7.725,2.43,0.041], [t * 0.148,7.66,2.461,0.007]], 0.98, 1.65);
    s.curl([[0,8.16,2.411,0.043], [t * 0.051,8.304,2.402,0.073], [t * 0.187,8.31,2.391,0.097],
      [t * 0.266,8.181,2.382,0.073], [t * 0.242,8.075,2.334,0.007]]);
    s.curl([[0,7.672,2.302,0.022], [t * 0.38,7.811,2.243,0.031], [t * 0.83,7.931,2.211,0.019],
      [t * 1.07,8.138,2.125,0.004]], 0.88);
    for (let i = 0; i < 9; i++) {
      const x = 0.29 + i * 0.091, y = 7.736 + x * 0.29;
      const d = i % 2 ? -1 : 1;
      const end = t === -1 ? 0.047 : 0.008;
      s.curl([[t * x,y,2.201,0.01], [t * (x + 0.074),y + d * 0.092,2.195,0.063],
        [t * (x + 0.204),y + d * 0.15,2.162,0.069], [t * (x + 0.283),y + d * 0.225,2.106,end]], 0.96, 0.48);
    }
  }
}

async function carve(urn: boolean, close: boolean, pause: Slice) {
  const surface = new Surface(close);
  if (urn) {
    mask(surface);
    await pause();
    await mane(surface, pause);
    handles(surface);
  } else helmet(surface);
  await pause();
  const mesh = surface.mesh();
  await pause();
  return mesh;
}

export async function pavilionCarvings(group: THREE.Group, high: boolean, pause: Slice) {
  for (const urn of [true, false]) {
    const lod = new THREE.LOD();
    lod.name = urn ? 'Löwenmaske' : 'Helm';
    lod.position.set(urn ? 32.3 : 39.5, urn ? 1.96 : 8, urn ? 3.7 : 2.3);
    for (const close of high ? [true, false] : [false]) {
      const mesh = await carve(urn, close, pause);
      mesh.position.set(0, -lod.position.y, -lod.position.z);
      lod.addLevel(mesh, close || !high ? 0 : 14, 0.1);
    }
    group.add(lod);
  }
}
