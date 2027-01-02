import * as THREE from 'three';
import { free } from './free';
import { boulders } from '../geometry/landmarks/wienfluss/channel';

// RG: a four by eight metre gravel bed. BA: the disturbed water in the
// two boulder fields, east and south in metres. Only the gravel repeats.
const W = 256, H = 512;
const x0 = 801, z0 = 92, dx = 46, dz = 80;

export function streamBed(): THREE.DataTexture {
  const data = new Uint8ClampedArray(W * H * 4);
  let seed = 347;
  const random = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
  for (let i = 0; i < data.length; i += 4) {
    data[i] = 61 + 19 * random();
    data[i + 1] = 135;
  }
  // First fines, then gravel, then scattered cobbles. A stone darkens
  // the material immediately under its rim. Light catches its crown.
  for (let k = 0; k < 10500; k++) {
    const x = W * random(), y = H * random(), angle = random() * Math.PI;
    const r = 1.35 + random() * (k < 8200 ? 1.45 : k < 10200 ? 3.7 : 7.6);
    const c = Math.cos(angle), s = Math.sin(angle), shape = 1.05 + random() * 0.82;
    const albedo = 78 + random() ** 1.6 * 130, tint = 50 + 160 * random();
    for (let j = Math.floor(y - r); j <= y + r; j++) for (let i = Math.floor(x - r); i <= x + r; i++) {
      const u = (i - x) / r, v = (j - y) / r;
      const d = (c * u - s * v) ** 2 + ((s * u + c * v) * shape) ** 2;
      if (d > 1.1) continue;
      const q = ((i & (W - 1)) + (j & (H - 1)) * W) * 4;
      if (d > 0.87) data[q] *= 0.69;
      else {
        data[q] = albedo * (0.64 + 0.57 * Math.sqrt(1 - d) - 0.21 * (u + v));
        data[q + 1] = tint;
      }
    }
  }
  for (const { x, z, r } of boulders) {
    for (let j = Math.floor((z - z0 - 10 * r) * H / dz); j <= (z - z0 + 2 * r) * H / dz; j++) {
      for (let i = Math.floor((x - x0 - 2 * r) * W / dx); i <= (x - x0 + 8 * r) * W / dx; i++) {
        const u = (x0 + (i + 0.5) * dx / W - x) / r, v = (z0 + (j + 0.5) * dz / H - z) / r;
        const down = u * 0.45 - v * 0.893, side = Math.abs(u * 0.893 + v * 0.45);
        const eddy = down < 0 ? 0 : Math.exp(-down * 0.34 - (side - 0.65 - down * 0.12) ** 2 * 3);
        const bow = Math.exp(-((Math.hypot(u, v) - 0.96) ** 2) * 17);
        const q = (j * W + i) * 4;
        data[q + 2] = Math.max(data[q + 2], 255 * eddy);
        data[q + 3] = Math.max(data[q + 3], 255 * bow);
      }
    }
  }
  const bytes = new Uint8Array(data.buffer);
  const map = new THREE.DataTexture(bytes, W, H);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.generateMipmaps = map.needsUpdate = true;
  map.onUpdate = () => {
    free(bytes);
    (map.image as { data: unknown }).data = null;
  };
  return map;
}

export const STREAM_FLOW = /* glsl */ `
#ifdef G_STREAM
  bank = max( 0., min( vUv.x, vUv.y ) + 0.58 );
  vec2 reach = ( p - vec2( ${x0}., ${z0}. ) ) / vec2( ${dx}., ${dz}. );
  vec2 broken = vec2( 0. );
  if ( all( lessThan( abs( reach - 0.5 ), vec2( 0.5 ) ) ) ) broken = textureLod( gStreamBed, reach, 0. ).ba;
  wake = max( wake, broken.x );
  depth = 0.046 + 0.245 * smoothstep( 0., 2.85, bank );
#endif
`;

export const STREAM_LIGHT = /* glsl */ `
  // Absorption along the refracted view and the path of light down
  // to the bed. Shallow bars of silt change the local optical depth.
  vec3 silt = texture( gGrain, p * vec2( 0.026, 0.014 ) ).rgb;
  float bar = texture( gGrain, p * 0.056 + 0.28 * silt.r ).r;
  float column = path * ( 0.95 + 0.74 * silt.r + 0.56 * bar );
  vec3 through = exp( -vec3( 6.3, 5.5, 6.0 ) * column );
  vec2 st = ( p - slope * min( depth, 0.32 ) * 0.62 ) / vec2( 4., 8. );
  vec2 rock = texture( gStreamBed, st + 0.032 * silt.rb ).rg;
  vec3 bottom = mix( vec3( 0.094, 0.09, 0.079 ), vec3( 0.177, 0.123, 0.066 ), rock.g );
  bottom *= 0.32 + rock.r * 1.56;
  float algae = smoothstep( 0.51, 0.82, 0.56 * bar + 0.31 * silt.r + 0.23 * rock.g );
  bottom = mix( bottom, vec3( 0.043, 0.055, 0.018 ) * ( 0.54 + rock.r ), algae );
  float caustic = smoothstep( 0.68, 0.95, 1. - abs( shortWave.a - crossWave.a ) * 3. );
  // Only light reaching the bed and single scattering receive the
  // bridge shadow. The rest of the column is lit from the sky.
  vec3 suspended = vec3( 0.016, 0.033, 0.024 ) * ( 1. - through );
  diffuseColor.rgb = bottom * through * ( 0.75 + 0.24 * caustic ) + suspended * 0.31;
  vec3 ambientWater = suspended * ( 0.38 * gHorizon + 0.58 * gZenith ) * gSkyPower;
  float fringe = smoothstep( 0., 0.32, bank + 0.1 * ( shortWave.a - bar ) );
  diffuseColor.rgb *= 0.44 + 0.56 * fringe;
  // The same algal film coats the concrete at the low water mark.
  vec3 scum = texture( gGrain, p * 0.57 ).rgb;
  float toe = 1. - smoothstep( 0., 0.18, bank + ( scum.r - 0.52 ) * 0.28 + ( scum.g - 0.5 ) * 0.12 );
  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.019, 0.026, 0.009 ) * ( 0.39 + scum.g ), toe );
  float churn = max( broken.y * 0.84, broken.x * 0.45 ) + 0.24 * toe * smoothstep( 0.46, 0.73, scum.b );
  float foam = churn * smoothstep( 0.54, 0.86, shortWave.a * 0.46 + crossWave.a * 0.54 );
  diffuseColor.rgb += vec3( 0.42, 0.46, 0.40 ) * foam;
`;
