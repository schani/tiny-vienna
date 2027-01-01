import * as THREE from 'three';

// Kaimal et al. (1972), doi:10.1002/qj.49709841707. The neutral longitudinal
// spectrum peaks near f z/U = .045 (10 m, 5 m/s: 44 s). Keep the broad peak
// and just a little energy at the natural frequencies of the limbs. This is
// the coherent part only. Smaller eddies are local to individual shoots.
export function velocity(t: number, out: THREE.Vector2): THREE.Vector2 {
  const speed = 0.82 + 0.29 * Math.sin(0.142 * t + 0.4) + 0.19 * Math.sin(0.237 * t - 1.3)
    + 0.13 * Math.sin(0.103 * t + 2.1) + 0.055 * Math.sin(0.71 * t)
    + 0.009 * Math.sin(1.89 * t + 0.7) + 0.012 * Math.sin(3.37 * t) + 0.007 * Math.sin(5.13 * t);
  const angle = 0.397 + 0.31 * Math.sin(0.087 * t) + 0.17 * Math.sin(0.153 * t + 1.8);
  return out.set(speed * Math.cos(angle), speed * Math.sin(angle));
}

/** Horizontal velocity (east, south) and its magnitude in weather units. */
export const air = { value: new THREE.Vector3() };
/** Displacement, for continuous cloud motion even as the wind turns. */
export const drift = { value: new THREE.Vector2() };

const hz = 8, count = 94; // 11.1 s for falling leaves, 10 s plus shutter for springs
const samples = new Float32Array(count * 4);
export const history = { uAir: { value: samples }, uAge: { value: 0 } };
const v = new THREE.Vector2();
let latest = NaN;

export function setBreeze(time: number, strength: number, dt: number): void {
  velocity(time, v).multiplyScalar(strength);
  air.value.set(v.x, v.y, v.length());
  drift.value.addScaledVector(v, dt);

  // Absolute sample times keep release decisions and the earlier shutter
  // sample stable across frames. Rebuild on seeks; normally slide by one.
  const end = Math.ceil(time * hz);
  history.uAge.value = end - time * hz;
  if (end === latest) return;
  const add = end > latest ? Math.min(count, end - latest) : count;
  latest = end;
  samples.copyWithin(add * 4, 0);
  for (let i = 0; i < add; i++) velocity((end - i) / hz, v).toArray(samples, i * 4);
  // zw: integral from each sample to the newest, for leaves in flight.
  samples[2] = samples[3] = 0;
  for (let i = 4; i < samples.length; i += 4) {
    samples[i + 2] = samples[i - 2] + (samples[i - 4] + samples[i]) / (2 * hz);
    samples[i + 3] = samples[i - 1] + (samples[i - 3] + samples[i + 1]) / (2 * hz);
  }
}

export const HISTORY = /* glsl */ `
uniform vec4 uAir[${count}];
uniform float uAge;
vec4 airAgo( float seconds ) {
  float at = uAge + seconds * ${hz}.0;
  int i = int( at );
  return mix( uAir[i], uAir[i+1], fract( at ) );
}
vec2 carried( float seconds ) { return airAgo( seconds ).zw - airAgo( 0.0 ).zw; }
`;
