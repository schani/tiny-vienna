import * as THREE from 'three';
import type { Pt2 } from '../../../types';
import { mark } from '../../../render/shading';
import type { V3 } from '../../heroes/iconicKit';
import { noise } from '../water/plan';
import { boulders, rubble } from './channel';

// The survey marks the concrete trough. At low water the bed in it
// varies by centimetres. Let its triangles actually pierce the water.
const extent = (z: number) => Math.max(0, Math.min(1, (z + 139) / 16, (367 - z) / 16));
function drift(z: number, length: number, seed: number) {
  const i = Math.floor(z / length), t = z / length - i;
  return noise(i, seed) + (noise(i + 1, seed) - noise(i, seed)) * t * t * (3 - 2 * t);
}

export function shore(ring: Pt2[], sides: (x: number, z: number) => Pt2, level: (x: number, z: number) => number) {
  const pos: number[] = [], rgb: number[] = [], uv: number[] = [], index: number[] = [];
  const edge = (x: number, z: number) => {
    const [w, e] = sides(x, z);
    return Math.abs(w) < 0.06 ? -1 : Math.abs(e) < 0.06 ? 1 : 0;
  };
  // A little spare water under both banks. The raised outer course
  // covers it even in the hollows behind the gravel bars.
  const flood = ring.map(([x, z]): Pt2 => [x + 1.31 * edge(x, z) * extent(z), z]);

  // A broader apron of deposits below the footbridge. At the portal
  // the clean slab edges are much closer to the low-flow channel.
  const spread = (z: number, side: number) =>
    1.54 + (0.18 + 0.94 * Math.exp(-(((z - 129) / 108) ** 2))) * drift(z, 8, side + 62);

  function apron(r: V3[]) {
    if (r.length < 100) return;
    const source = r.slice();
    const dirs = source.map(([x, , z]) => z > -145 && z < 373 ? edge(x, z) : 0);
    source.forEach(([x, , z], i) => {
      if (!dirs[i] || !extent(z)) return;
      const u = x + dirs[i] * extent(z) * spread(z, dirs[i]);
      r[i] = [u, level(u, z) + 0.147, z];
    });
    source.forEach(([x, , z], i) => {
      const j = (i + 1) % r.length, [u, , v] = source[j], side = dirs[i];
      if (!side || dirs[j] !== side || (!extent(z) && !extent(v))) return;
      const n = Math.ceil(Math.hypot(x - u, z - v) / 0.42);
      const across = [-1.58, -1.23, -0.76, -0.39, 0, 0.35, 0.75, 1.27, 2.13];
      for (let k = 0; k <= n; k++) {
        const t = k / n, a = x + (u - x) * t, b = z + (v - z) * t;
        const f = extent(z) * (1 - t) + extent(v) * t;
        const tongue = 1.65 * drift(b, 11, side + 32) + 0.83 * drift(b, 3.4, side + 44)
          + 0.48 * drift(b, 0.94, side + 58) - 1.08;
        const pool = drift(b, 3.1, side + 85);
        const water = level(a, b);
        across.forEach((d, l) => {
          const m = pos.length / 3;
          const jitter = noise(Math.round(b * 100), l + 8 * side);
          const dist = d + (l ? (jitter - 0.5) * 0.18 : 0);
          const px = l ? a - side * dist * f : r[i][0] * (1 - t) + r[j][0] * t;
          let h = Math.min(0.088, 0.105 * (tongue - dist)) + (jitter - 0.5) * 0.031;
          if (l === 2 || l === 3) h -= 0.18 * Math.max(0, (pool - 0.69) / 0.31);
          if (l === 1) h = Math.max(0.105, h);
          if (!l) h = r[i][1] * (1 - t) + r[j][1] * t - water;
          const shade = 0.71 + 0.38 * jitter + 0.29 * drift(b, 2.1, 30);
          pos.push(px, water + h, b);
          rgb.push(0.155 * shade, 0.132 * shade, 0.089 * shade);
          uv.push(h, Math.min(0.94, Math.max(0, (dist + 1.58) * 0.86)));
          if (!k || !l) return;
          const q = m - across.length;
          if ((v - z) * side > 0) index.push(q - 1, q, m, q - 1, m, m - 1);
          else index.push(q - 1, m, q, q - 1, m - 1, m);
        });
      }
    });
  }

  // Only triangles cut by the water need finer relief. Both faces of
  // a shared edge use the same extra vertex, including its elevation.
  function erode() {
    const splits = new Map<number, number>();
    const middle = (a: number, b: number) => {
      const key = Math.min(a, b) * 65536 + Math.max(a, b);
      const found = splits.get(key);
      if (found !== undefined) return found;
      const m = pos.length / 3;
      const x = (pos[a * 3] + pos[b * 3]) / 2, z = (pos[a * 3 + 2] + pos[b * 3 + 2]) / 2;
      const dh = (noise(Math.round(x * 200), Math.round(z * 200)) - 0.5) * 0.021;
      pos.push(x, (pos[a * 3 + 1] + pos[b * 3 + 1]) / 2 + dh, z);
      for (let i = 0; i < 3; i++) rgb.push((rgb[a * 3 + i] + rgb[b * 3 + i]) / 2);
      uv.push((uv[a * 2] + uv[b * 2]) / 2 + dh, (uv[a * 2 + 1] + uv[b * 2 + 1]) / 2);
      splits.set(key, m);
      return m;
    };
    const dry = (i: number) => uv[i * 2] >= 0;
    for (let i = 0, count = index.length; i < count; i += 3) {
      let a = index[i], b = index[i + 1], c = index[i + 2];
      if (dry(a) === dry(b) && dry(b) === dry(c)) continue;
      if (dry(a) === dry(b)) [a, b, c] = [c, a, b];
      else if (dry(a) === dry(c)) [a, b, c] = [b, c, a];
      const u = middle(a, b), v = middle(a, c);
      index[i] = a;
      index[i + 1] = u;
      index[i + 2] = v;
      index.push(u, b, c, u, c, v);
    }
  }

  function mesh() {
    erode();
    const tones = ['#726554', '#595958', '#928477', '#68554a', '#7d7d70', '#4b5253'];
    const tint = new THREE.Color();
    for (const { x, z, r, seed } of [...boulders, ...rubble]) {
      const y = level(x, z), n = r > 0.2 ? 22 : 8, rows = n > 8 ? 8 : 4;
      const base = pos.length / 3, lean = noise(seed, 7) - 0.5;
      const height = 0.36 + 0.38 * noise(seed, 51), width = 0.58 + 0.48 * noise(seed, 9);
      tint.set(tones[seed % tones.length]);
      for (let j = 0; j <= rows; j++) {
        const phi = (j / rows - 0.26) * 1.93;
        for (let i = 0; i < n; i++) {
          const a = (i + 0.22 * (j % 2)) * 2 * Math.PI / n + seed;
          const grit = noise(71 * seed + j, i);
          const s = r * Math.cos(phi) * (0.94 + 0.094 * Math.sin(3 * a + seed) + 0.052 * Math.cos(5 * a) + 0.086 * grit);
          const h = r * (height * Math.sin(phi) + 0.052 * (grit - 0.5)) + s * 0.13 * Math.sin(a);
          pos.push(x + s * Math.cos(a) + lean * h, y + h, z + s * Math.sin(a) * width);
          const value = 0.77 + 0.39 * grit;
          rgb.push(tint.r * value, tint.g * value, tint.b * value);
          uv.push(h, 2);
          const m = base + n * j + i, next = base + n * j + (i + 1) % n;
          if (j) index.push(m - n, m, next, m - n, next, next - n);
          if (j === rows && i > 0 && i < n - 1) index.push(base + n * j, next, m);
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(rgb, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(index);
    g.computeVertexNormals();
    const out = new THREE.Mesh(g, gravel);
    out.receiveShadow = true;
    return out;
  }
  return { flood, apron, mesh };
}

export const SURFACE = /* glsl */ `
  vec3 site = cameraPosition - vViewPosition * mat3( viewMatrix );
  vec2 q = site.xz;
  vec3 coarse = texture( gGrain, q * 0.22 ).rgb;
  vec3 grit = texture( gGrain, q * 1.35 ).rgb;
  float stone = step( 1.5, vUv.y );
  if ( stone > 0.5 ) {
    vec3 w = normal * mat3( viewMatrix );
    w *= w;
    coarse = coarse * w.y + texture( gGrain, site.xy * 0.22 ).rgb * w.z + texture( gGrain, site.zy * 0.22 ).rgb * w.x;
    grit = grit * w.y + texture( gGrain, site.xy * 1.35 ).rgb * w.z + texture( gGrain, site.zy * 1.35 ).rgb * w.x;
  }
  float thin = vUv.x + 0.026 * ( grit.r - 0.5 ) + 0.036 * ( coarse.r - 0.5 );
  float wet = 1. - smoothstep( 0.021, 0.097, thin );
  float algae = smoothstep( 0.37, 0.73, 0.71 * coarse.r + 0.29 * grit.r );
  diffuseColor.rgb *= 0.38 + 0.58 * coarse.g + 0.58 * grit.g;
  vec2 pebble = texture( gStreamBed, site.xz / vec2( 4., 8. ) ).rg;
  vec3 mineral = mix( vec3( 0.83, 0.88, 0.88 ), vec3( 1.16, 1.08, 0.94 ), pebble.y );
  diffuseColor.rgb *= mix( vec3( 1. ), ( 0.37 + 1.69 * pebble.x ) * mineral, min( 1., vUv.y ) * ( 1. - stone ) );
  diffuseColor.rgb *= 1. - wet * 0.67;
  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.031, 0.041, 0.011 ) * ( 0.42 + grit.b ), wet * algae * ( 1. - 0.62 * stone ) );
  roughnessFactor = mix( 0.87, 0.39, wet );
  normal = normalize( normal + mat3( viewMatrix ) * vec3( grit.r - 0.5, 0., grit.g - 0.5 ) * 0.31 );
`;

const gravel = new THREE.MeshStandardMaterial({ vertexColors: true });
mark(gravel, 'G_CLEAN');
gravel.defines.USE_UV = gravel.defines.G_STREAM = '';
gravel.onBeforeCompile = (s) => {
  s.fragmentShader = 'uniform sampler2D gStreamBed;\n' + s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + SURFACE);
};
