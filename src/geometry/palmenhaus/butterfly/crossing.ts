import { back, bridge, deck, landings, rise, run, steps } from './paths';
import { Shapes, type V } from './shapes';
import * as THREE from 'three';

/** Tour scenes 2 and 6. A flight against the rear wall at either end,
 * the walk across the water inside two broken, hollow tree trunks. */
export async function crossing(group: THREE.Group, checkpoint: () => Promise<void>) {
  const s = new Shapes(group);
  const r = s.random,
    bark = 0x665444,
    wood = 0x94816c;
  for (const [x, sign] of landings) {
    // The exposed side of the flight is a raking stringer over posts.
    // Support each tread from both ends, leaving soil visible below.
    for (const dz of [-0.63, 0.63]) {
      const start = x + sign * 0.76;
      s.log([start, deck - 0.21, back + dz], [start + sign * run, deck - rise - 0.21, back + dz], 0.15, bark);
      for (const j of [0, 5, 10, 15]) {
        const foot = start + sign * ((j * run) / steps);
        s.log([foot, 0.78, back + dz], [foot, deck - (rise * j) / steps - 0.21, back + dz], 0.095, bark);
      }
    }
    for (let j = 0; j < steps; j++) {
      const y = deck - ((j + 1) * rise) / steps,
        u = x + sign * (0.76 + ((j + 0.5) * run) / steps);
      s.box([u - sign * 0.13, y + 0.06, back], [0.032, rise / steps, 1.46], 0x776653, 0, 0.77 + r() * 0.2);
      s.box([u, y - 0.025, back], [run / steps + 0.026, 0.05, 1.53], wood, 0, 0.93 + r() * 0.19);
      if (j % 3 === 0) s.log([u, y - 0.1, back + 0.72], [u, y + 0.95, back + 0.72], 0.054, bark);
    }
    s.log([x + sign * 0.76, deck + 0.94, back + 0.72], [x + sign * (run + 0.76), 1.84, back + 0.72], 0.065, wood);
  }
  for (let i = 1; i < bridge.length; i++) {
    const [x, z] = bridge[i - 1],
      [a, b] = bridge[i],
      len = Math.hypot(a - x, b - z),
      dx = (a - x) / len,
      dz = (b - z) / len;
    const start = i === 2 ? 0.76 : -0.76,
      end = i === 2 ? len - 0.76 : len + 0.76;
    const point = (t: number, side: number, h: number): V => [x + dx * t + dz * side, deck + h, z + dz * t - dx * side];
    const n = Math.ceil((end - start) / 0.19);
    for (let j = 0; j < n; j++)
      s.box(
        point(start + ((end - start) * (j + 0.5)) / n, 0, -0.062),
        [1.52, 0.124, (end - start) / n - 0.004],
        wood,
        Math.atan2(dx, dz),
        0.75 + r() * 0.36,
      );
    // Both the hollow-log balustrade and the two stone parapets
    // belong to the continuous grotto surface.
  }

  // Use the long axis of each board or post as its fibre direction.
  // Each cut has its own growth rings and raised, worn centre.
  const timber = new THREE.MeshStandardMaterial({ roughness: 0.83 });
  timber.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec4 grainCut;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      vec3 dimensions = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
      vec3 plank = position*dimensions;
      float seed = dot(instanceMatrix[3].xyz,vec3(3.41,7.27,2.31));
      bool post = dimensions.y > max(dimensions.x,dimensions.z);
      vec2 cut = post ? vec2(plank.y,plank.x+plank.z*.63) : dimensions.x>dimensions.z ? plank.xz : plank.zx;
      grainCut=vec4(cut,seed,post ? 0. : max(0.,normal.y));
    `,
      );
    shader.fragmentShader =
      'varying vec4 grainCut;\n' +
      shader.fragmentShader.replace(
        '#include <roughnessmap_fragment>',
        `
      #include <roughnessmap_fragment>
      vec2 timberUV = grainCut.xy + grainCut.z;
      float sweep = gNoise(timberUV*vec2(2.5,9.));
      timberUV.y += .014*sweep;
      float fibre = gNoise(timberUV*vec2(8.,186.));
      float ring = 341.*timberUV.y+6.*sweep;
      float growth = sin(ring)*(1.-smoothstep(.55,3.,fwidth(ring)));
      float wear = grainCut.w*(1.-smoothstep(.12,.49,abs(grainCut.x)+.06*fibre));
      diffuseColor.rgb *= (.57+.47*fibre+.25*sweep+.095*growth)*(1.+.23*wear);
      roughnessFactor = .85 - .26*wear;
    `,
      );
  };
  await s.finish(checkpoint, timber);
}
