import * as THREE from 'three';
import { mark } from '../../render/shading';
import { rng } from '../life/kit';

const V = THREE.Vector3;
const radial = (a: number, r: number, y: number) => new V(Math.sin(a) * r, y, Math.cos(a) * r);

// The two halves of a compound leaf fold about the rachis. Each half carries
// two toothed lateral leaflets and half the terminal leaflet. Reuse the opaque
// centre of that terminal leaflet for shoots and the old wood below them.
export function roseFoliage() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const p = c.getContext('2d')!;
  p.strokeStyle = '#c7c693';
  p.lineWidth = 1.9;
  p.beginPath();
  p.moveTo(64, 128);
  p.lineTo(64, 36);
  p.stroke();
  function blade(x: number, y: number, a: number, l: number, w: number) {
    p.save();
    p.translate(x, y);
    p.rotate(a);
    p.beginPath();
    for (const s of [-1, 1])
      for (let j = 0; j <= 32; j++) {
        const t = s < 0 ? j / 32 : 1 - j / 32;
        p.lineTo(s * w * Math.pow(Math.sin(Math.PI * t ** 0.86), 0.81) * (j % 2 ? 0.91 : 1), -l * t);
      }
    p.fillStyle = '#f2f6e8';
    p.fill();
    p.strokeStyle = '#d1d6b0';
    p.lineWidth = 0.85;
    p.beginPath();
    for (const s of [-1, 1])
      for (let j = 1; j < 6; j++) {
        p.moveTo(0, (-l * j) / 8);
        p.lineTo(s * w * 0.81, (-l * (j + 1.2)) / 8);
      }
    p.stroke();
    p.strokeStyle = '#ffffcf';
    p.lineWidth = 1.45;
    p.beginPath();
    p.moveTo(0, 0);
    p.lineTo(0, -l * 0.89);
    p.stroke();
    p.restore();
  }
  for (const s of [-1, 1]) {
    blade(64, 114, s * 1.13, 55, 17);
    blade(64, 81, s * 0.89, 63, 18);
  }
  blade(64, 53, 0, 51, 16);
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshStandardMaterial({ map, vertexColors: true, side: THREE.DoubleSide, roughness: 0.31, alphaTest: 0.41 });
  mark(mat, 'G_CLEAN', 'G_LEAF', 'G_ROSE');
  return mat;
}

// Centred on the graft, within a metre. Share indexed rings and fold edges,
// and keep the eight independent growth habits in the original memory budget.
class Crown {
  pos: number[] = [];
  uv: number[] = [];
  col: number[] = [];
  index: number[] = [];
  add(p: THREE.Vector3, tone: string, gain = 1, u = 0.5, v = 0.74) {
    this.pos.push(p.x, p.y, p.z);
    this.uv.push(u * 255, v * 255);
    const c = new THREE.Color(tone).multiplyScalar(gain * 255);
    this.col.push(Math.min(255, c.r), Math.min(255, c.g), Math.min(255, c.b));
    return this.pos.length / 3 - 1;
  }
  strip(i: number, n: number, wrap = false) {
    for (let j = 0; j < n - (wrap ? 0 : 1); j++) {
      const a = i + j,
        b = i + ((j + 1) % n);
      this.index.push(a, a + n, b, b, a + n, b + n);
    }
  }
  cane(from: THREE.Vector3, to: THREE.Vector3, r: number, end: number, tone: string, n = 3) {
    const dir = to.clone().sub(from).normalize();
    const x = dir
        .clone()
        .cross(new V(0, 0, 1))
        .normalize(),
      z = x.clone().cross(dir);
    const i = this.pos.length / 3;
    for (const [k, p] of [from, to].entries())
      for (let j = 0; j < n; j++) {
        const a = (2 * Math.PI * j) / n,
          w = k ? end : r;
        this.add(
          p
            .clone()
            .addScaledVector(x, w * Math.cos(a))
            .addScaledVector(z, w * Math.sin(a)),
          tone,
          0.7 + 0.3 * k
        );
      }
    this.strip(i, n, true);
  }
  // Old wood has a continuous taper. Rings share their vertices across
  // bends. The ridges widen at former buds and at pruning cuts.
  wood(path: THREE.Vector3[], girth: number, a: number) {
    const n = 6,
      start = this.pos.length / 3;
    for (let k = 0; k < path.length; k++) {
      const axis = path[Math.min(k + 1, path.length - 1)]
        .clone()
        .sub(path[Math.max(0, k - 1)])
        .normalize();
      const x = axis
          .clone()
          .cross(radial(a + 1.57, 1, 0))
          .normalize(),
        z = x.clone().cross(axis);
      const r = girth * (1 - (0.64 * k) / (path.length - 1)) * (k % 2 === 0 ? 1.21 : 0.89);
      for (let j = 0; j < n; j++) {
        const t = (j * Math.PI * 2) / n,
          rr = r * (1 + 0.124 * Math.sin(j * 7 + k * 3));
        const p = path[k]
          .clone()
          .addScaledVector(x, rr * Math.cos(t))
          .addScaledVector(z, rr * Math.sin(t));
        this.add(p, j % 2 ? '#675c49' : '#514b3d', 0.89 + 0.28 * Math.sin(j + k * 4));
      }
      if (k) this.strip(start + (k - 1) * n, n, true);
    }
  }
  done(leaf: boolean) {
    const g = new THREE.BufferGeometry();
    g.setIndex(this.index);
    g.setAttribute(
      'position',
      new THREE.Int16BufferAttribute(
        this.pos.map((x) => Math.round(32767 * x)),
        3,
        true
      )
    );
    g.setAttribute('color', new THREE.Uint8BufferAttribute(this.col.map(Math.round), 3, true));
    if (leaf) g.setAttribute('uv', new THREE.Uint8BufferAttribute(this.uv.map(Math.round), 2, true));
    g.computeVertexNormals();
    const normals = g.getAttribute('normal').array;
    g.setAttribute(
      'normal',
      new THREE.Int8BufferAttribute(
        Array.from(normals, (x) => Math.round(x * 127)),
        3,
        true
      )
    );
    return g;
  }
}

function flower(f: Crown, tip: THREE.Vector3, a: number, size: number, age: number, fine: boolean) {
  const axis = radial(a, 0.84, age > 0.9 ? 0.06 : 1.3 - age).normalize();
  const u = radial(a + Math.PI / 2, 1, 0),
    v = axis.clone().cross(u);
  // Overlapping whorls. Each petal climbs a curved cup, then turns out at
  // the lip. The outer petals unfurl and sag first, leaving a tight heart.
  const n = age < 0.2 ? 7 : age > 0.78 ? 16 : 12;
  const point = (t: number, r: number, h: number) =>
    tip
      .clone()
      .addScaledVector(axis, h * size)
      .addScaledVector(u, r * size * Math.cos(t))
      .addScaledVector(v, r * size * Math.sin(t));
  // A single ruffled cup at street distance. Reuse the same tip and
  // axis so that a bloom never jumps to another stem as detail changes.
  if (!fine) {
    const base = f.add(tip, '#732838');
    for (let j = 0; j < 6; j++) {
      const r = (0.32 + age * 0.92) * (j % 2 ? 0.86 : 1);
      f.add(point(j * Math.PI / 3, r, j % 2 ? 0.68 : 0.83), j % 2 ? '#ffdcd8' : '#fffcf0');
    }
    const eye = f.add(point(0, 0, 0.57), '#a34d56');
    for (let j = 0; j < 6; j++) {
      const a = base + j + 1, b = base + (j + 1) % 6 + 1;
      f.index.push(base, b, a, a, b, eye);
    }
    return;
  }
  for (let j = 0; j < n; j++) {
    const t = j * 2.4 + 0.12 * Math.sin(7 * j),
      q = 1 - j / n;
    const open = age * q,
      w = 0.87 + 0.39 * (1 - q);
    const radius = (0.07 + 0.96 * q) * (0.29 + age * 0.88);
    const height = 0.78 + 0.27 * Math.sin(Math.PI * q) - open * open * 0.52 + 0.058 * Math.sin(t * 5);
    const rim = q < 0.4 ? '#efb5af' : age > 0.9 ? '#ffe8c8' : '#fffaf5';
    const at = f.add(tip, '#712d3b');
    const rolled = q > 0.78 && age > 0.24;
    const divisions = rolled ? 3 : 2;
    for (let k = 0; k <= divisions; k++) {
      const x = (2 * k) / divisions - 1;
      const a = t + x * w,
        lift = height + q * (-0.24 * x * x + 0.06 * x + 0.041 * Math.sin(5 * x + j));
      const lip = radius * (0.47 + 0.43 * age + 0.34 * open + 0.033 * Math.sin(9 * x + j) - 0.22 * x * x);
      f.add(point(a - 0.16, radius * (0.72 + 0.35 * (1 - age)) * (1 - 0.27 * x * x), 0.46 * lift), '#cf8e92');
      f.add(point(a, lip, lift), rim, 0.92 + 0.07 * x);
      const stride = rolled ? 3 : 2;
      const i = at + 1 + stride * k,
        prev = i - stride;
      if (rolled) f.add(point(a, lip + 0.072 * (1 - x * x), lift - 0.081 * (1 - x * x)), '#ffe6dc');
      if (k) {
        f.index.push(at, prev, i, prev, prev + 1, i, prev + 1, i + 1, i);
        if (rolled) f.index.push(prev + 1, prev + 2, i + 1, prev + 2, i + 2, i + 1);
      }
    }
  }
}

export function roseHead(habit: number, fine: boolean) {
  const b = new Crown(),
    f = new Crown(),
    R = rng(873 + habit * 157);
  const count = 4 + (habit % 3),
    width = 0.91 + R() * 0.15;
  const shoots = [12, 16, 14, 17, 16, 11, 16, 15][habit];
  const lean = [0, 0.1, -0.04, 0.02, -0.03, -0.09, 0.04, 0.07][habit];
  const root = new V(0, -0.32, 0);
  // June flush. Flowers grow from separate shoots, grouped in twos
  // and threes by the main forks. Leave the strongest new shoots bare.
  const bloom = rng(1117 + habit * 499);
  const flush = [4, 5, 4, 6, 3, 4, 5, 4][habit];
  for (let i = 0; i < count; i++) {
    const a = (i * Math.PI * 2) / count + R() * 0.65;
    const elbow = root.clone().add(radial(a - 0.46, 0.035 + 0.052 * R(), 0.069 + 0.054 * R()));
    const fork = radial(a, 0.117 + 0.071 * R(), -0.052 + 0.17 * R());
    const bend = elbow
      .clone()
      .lerp(fork, 0.39)
      .add(radial(a + 1.4, 0.027, 0.022));
    const knot = root
      .clone()
      .lerp(elbow, 0.41)
      .add(radial(a + 1.53, 0.016, 0.007));
    const r = 0.009 + 0.006 * (0.5 + 0.5 * Math.sin(4 * a));
    if (fine) {
      b.wood([root, knot, elbow, bend, fork], r, a);
      const stub = knot.clone().add(radial(a + 0.72, 0.026, 0.026));
      b.cane(knot, stub, r, r * 0.61, '#54442e', 5);
      b.cane(stub, stub.clone().add(radial(a + 0.72, 0.001, 0.002)), r * 0.61, 0.0004, '#afa17c', 5);
    } else b.cane(root, fork, r, 0.007, '#655644');
    for (let j = 0; j < shoots; j++) {
      const side = a + (R() - 0.5) * 1.63;
      const flowering = (j >= 1 && j <= flush && j !== 3) || j === 7;
      const up = j === 0,
        runner = j === 8 && i % 2 === 0;
      const young = (up || runner || j === 3) && R() < 0.46;
      const base = bend.clone().lerp(fork, 0.02 + 0.98 * R());
      // Short shoots fill the heart. The longest extend past the rounded crown.
      const h = flowering ? R() * 1.04 - 0.2 : 2 * R() - 1;
      const d = up ? 0.06 + 0.16 * R() : runner ? 0.41 + 0.064 * R() : (0.23 + 0.125 * R()) * Math.sqrt(1 - h * h);
      const y = up ? 0.372 + R() * 0.107 : runner ? -0.176 + R() * 0.314 : 0.112 + 0.31 * h;
      const end = radial(side, width * d * (flowering ? 1.12 : 1), y + (flowering ? 0.036 : 0));
      end.x += lean * (y + 0.21) * 2;
      const joint = base
        .clone()
        .lerp(end, 0.46)
        .add(radial(side + 1.5, 0.052, runner ? 0.094 : 0.052));
      if (fine) {
        b.cane(base, joint, 0.0056, 0.0039, '#475327');
        b.cane(joint, end, 0.0039, 0.0024, young ? '#785035' : '#617330');
      } else if (up || runner || flowering || j === 9 || j === 4) b.cane(base, end, 0.005, 0.003, '#515a32');
      for (let k = 0; k < 12; k++) {
        const at = k < 5 ? base.clone().lerp(joint, (k + 0.48) / 5) : joint.clone().lerp(end, (k - 4.7) / 7);
        const t = side + k * 2.4 + R() * 0.7;
        const lift = R() * 1.31 - 0.72 + (young ? 0.43 : runner ? -0.25 : 0),
          roll = R() * 1.37 - 0.68;
        const size = (0.089 + R() * 0.046) * (fine ? 1 : 2.26);
        const tone =
          young && k > 6 ? (k > 10 ? '#782a1c' : k > 8 ? '#86501b' : '#80761d') : k < 4 ? '#394416' : R() < 0.55 ? '#465416' : '#717d1c';
        // Interior leaflets see little of the sky. Outer and upper shoots
        // pick up much more sun, even on the same branch.
        const exposure = 0.19 + 1.9 * at.y + 1.58 * Math.hypot(at.x, at.z);
        const light = (0.56 + 0.64 * R()) * (0.41 + 0.94 * THREE.MathUtils.clamp(exposure / 1.35, 0, 1));
        if (!fine && k !== 10 && !(k === 6 && j % 3 === 0)) continue;
        const start = b.pos.length / 3;
        const cols = fine && k >= 9 ? 3 : 2;
        for (let v = 0; v <= 1; v++)
          for (let l = 0; l < cols; l++) {
            const u = l / (cols - 1),
              s = u - 0.5;
            const p = at
              .clone()
              .add(radial(t, size * v * Math.cos(lift), size * v * (Math.sin(lift) - 0.12)))
              .add(radial(t + Math.PI / 2, size * s * Math.cos(roll), size * (s * Math.sin(roll) + (cols === 3 ? Math.abs(s) * 0.27 : 0))));
            b.add(p, tone, light * (0.74 + 0.26 * v), u, v);
          }
        b.strip(start, cols);
      }
      if (flowering || (j === 9 && i < 2)) {
        const age = j === 9 ? 0.11 : 0.51 + bloom() * 0.45;
        flower(f, end, side, 0.043 + bloom() * 0.016, age, fine);
      } else if (j === 4 && i === 0) {
        const hip = end.clone().add(radial(side, 0.008, 0.018));
        b.cane(end, hip, 0.006, 0.011, '#bf5224', 5);
        b.cane(hip, hip.clone().add(radial(side, 0.003, 0.01)), 0.011, 0.003, '#784627', 5);
      }
    }
  }
  return { leaves: b.done(true), flowers: f.done(false) };
}
