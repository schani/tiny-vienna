import * as THREE from 'three';
import { edgeDepth, OUTLINE, OUTLINE_BOX } from '../outline';

/** Four metres per texel. The code is metres outside plus forty, so a linear
 * sample can cross zero. Beyond the padding, clamping gives full blur. */
export function borderField(sides?: number[][]) {
  // At the rivers, the model continues over the water to the far bank.
  // Sides are consecutive runs of x,z,height with the river index first.
  const ring = sides?.length ? sides.flatMap(line => {
    const points: [number, number][] = [];
    for (let j = 1; j + 3 < line.length; j += 3) points.push([line[j], line[j + 1]]);
    return points;
  }) : OUTLINE;
  const { x0, x1, z0, z1 } = OUTLINE_BOX;
  const step = 4, pad = 252, left = x0 - pad, start = z0 - pad;
  const w = Math.ceil((x1 + pad - left) / step), h = Math.ceil((z1 + pad - start) / step);
  const data = new Uint8Array(w * h).fill(215);
  // Only visit the strip around each edge. Mark odd crossings on each row
  // separately so even narrow inlets and re-entrant corners work.
  const cross = new Uint8Array(w * h);
  const strip = sides ? 44 : pad;
  ring.forEach(([ax, az], i) => {
    const [bx, bz] = ring[(i + 1) % ring.length];
    const dx = bx - ax, dz = bz - az, inv = 1 / (dx * dx + dz * dz || 1);
    const lo = Math.floor((Math.min(ax, bx) - strip - left) / step), hi = Math.ceil((Math.max(ax, bx) + strip - left) / step);
    for (let j = 0; j < h; j++) {
      const z = start + (j + 0.5) * step;
      if (z < Math.min(az, bz) - strip || z > Math.max(az, bz) + strip) continue;
      if (az > z !== bz > z) cross[j * w + Math.ceil((ax + dx * (z - az) / dz - left) / step - 0.5)] ^= 1;
      for (let k = Math.max(0, lo); k < Math.min(w, hi); k++) {
        const x = left + (k + 0.5) * step - ax, y = z - az;
        const t = Math.max(0, Math.min(1, (x * dx + y * dz) * inv));
        const a = x - t * dx, b = y - t * dz, p = j * w + k;
        data[p] = Math.min(data[p], Math.round(Math.sqrt(a * a + b * b)));
      }
    }
  });
  for (let i = 0, inside = 0; i < data.length; i++) {
    inside ^= cross[i];
    data[i] = inside ? Math.max(0, 40 - data[i]) : 40 + data[i];
  }
  const field = new THREE.DataTexture(data, w, h, THREE.RedFormat);
  field.magFilter = field.minFilter = THREE.LinearFilter;
  field.needsUpdate = true;
  return { tBorder: { value: field }, uBorder: { value: new THREE.Vector4(left, start, 1 / (step * w), 1 / (step * h)) } };
}

/** Alpha of the finished picture holds the circle of confusion. Make the
 * mip levels without any of the sharp foreground. A single sharp iron bar would
 * otherwise darken the distant house for many pixels on either side. */
export const gather = /* glsl */ `
uniform sampler2D tPicture;
vec4 outside(ivec2 p, ivec2 lim) {
  vec4 c = texelFetch(tPicture, min(p, lim), 0);
  // Sky has a reserved code and a known weight, so on the sky side we
  // can tell whether any of the far layer has spread into this pixel.
  float weight = c.a == 1.0 ? 0.75 : min(1.0, c.a * 16.0);
  return vec4(c.rgb * weight, weight);
}
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy) * 2;
  ivec2 lim = textureSize(tPicture, 0) - 1;
  gl_FragColor = 0.25 * (outside(p, lim) + outside(p + ivec2(1, 0), lim) + outside(p + ivec2(0, 1), lim) + outside(p + 1, lim));
}
`;

export const defocus = /* glsl */ `
uniform sampler2D tOutside;
uniform float uRadius;
uniform bool uMapEdge;
// On the model only a thin band is visible before the fade to paper.
// Sample that band directly instead of building mips of the whole view.
vec3 ledge(vec4 here, float radius) {
  vec2 p = vec2(1.0, 0.0);
  vec3 sum = here.rgb;
  float weight = 1.0;
  for (int i = 0; i < 12; ++i) {
    p = mat2(-0.737369, 0.67549, -0.67549, -0.737369) * p;
    vec4 c = textureLod(tPicture, vUv + p * uTexel * radius * sqrt((float(i) + 0.5) / 12.0), 0.0);
    float w = min(1.0, c.a * 32.0);
    sum += c.rgb * w;
    weight += w;
  }
  return mix(here.rgb, sum / weight, smoothstep(0.0, 1.8, radius));
}
vec3 soften(vec4 here) {
  float radius = here.a * uRadius;
  if (uMapEdge) return ledge(here, radius);
  float level = max(0.0, log2(radius * 0.5));
  vec2 d = uTexel * radius * 0.48;
  vec2 uv = gl_FragCoord.xy / (2.0 * vec2(textureSize(tOutside, 0)));
  vec4 c = textureLod(tOutside, uv + d, level) + textureLod(tOutside, uv - d, level)
         + textureLod(tOutside, uv + vec2(d.x, -d.y), level) + textureLod(tOutside, uv - vec2(d.x, -d.y), level);
  c *= 0.25;
  // Pure sky stays untouched, even at the edge of an in-focus roof.
  // In a mixed footprint use the same colour on both sides of the crest.
  float share = here.a == 1.0 ? smoothstep(0.755, 0.79, c.a) : smoothstep(0.0, 1.8, radius) * smoothstep(0.01, 0.06, c.a);
  return mix(here.rgb, c.rgb / max(c.a, 0.01), share);
}
`;

const arc = Array.from({ length: 48 }, (_, i) => {
  const a = i * Math.PI / 24;
  return [Math.cos(a), Math.sin(a)];
});
const view = new THREE.Frustum(), box = new THREE.Box3();

/** Every sightline to the suburbs crosses this ring within the district.
 * In streets where even a steeple that close is hidden, skip the pyramid. */
export function seesOutside(eye: THREE.Vector3, clip: THREE.Matrix4, horizon: import('../render/horizon').Horizon) {
  const r = edgeDepth(eye.x, eye.z) - 10;
  if (r < 150) return true;
  view.setFromProjectionMatrix(clip);
  // The square round each arc covers its ends as well as its middle.
  const pad = r * Math.PI / arc.length;
  for (const [dx, dz] of arc) {
    const x = eye.x + r * dx, z = eye.z + r * dz;
    box.min.set(x - pad, -60, z - pad);
    box.max.set(x + pad, 150, z + pad);
    if (view.intersectsBox(box) && !horizon.hidesBox(box)) return true;
  }
  return false;
}
