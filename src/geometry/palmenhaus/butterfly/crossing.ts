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
  // Allow for the vertical projection of the raking stringer at the
  // high edge of a tread. Otherwise it breaks through the nosing.
  const radius = 0.091;
  const drop = rise / steps + 0.05 + radius * Math.hypot(1, rise / run) + 0.014;
  for (const [x, sign] of landings) {
    // The exposed side of the flight is a raking stringer over posts.
    // Support each tread from both ends, leaving soil visible below.
    for (const dz of [-0.63, 0.63]) {
      const start = x + sign * 0.76;
      s.log([start, deck - drop, back + dz], [start + sign * run, deck - rise - drop, back + dz], radius, bark);
      for (const j of [0, 5, 10, 15]) {
        const foot = start + sign * ((j * run) / steps);
        s.log([foot, 0.78, back + dz], [foot, deck - (rise * j) / steps - drop, back + dz], 0.095, bark);
      }
    }
    for (let j = 0; j < steps; j++) {
      const y = deck - ((j + 1) * rise) / steps,
        u = x + sign * (0.76 + ((j + 0.5) * run) / steps);
      // A recessed riser under the projecting nose. Two boards per
      // tread drain through a 5 mm gap onto the open stringers.
      const depth = run / steps + 0.026;
      s.box([u - sign * 0.121, y + (rise / steps - 0.05) / 2, back], [0.032, rise / steps - 0.05, 1.46], 0x776653, 0, 0.77 + r() * 0.2);
      for (const half of [-1, 1]) {
        const centre = u + (half * (depth + 0.005)) / 4;
        s.box([centre, y - 0.025, back], [(depth - 0.005) / 2, 0.05, 1.53], wood, 0, 0.81 + r() * 0.32);
        for (const end of [-1, 1]) {
          const z = back + end * 0.622 + (r() - 0.5) * 0.009;
          s.log([centre, y - 0.004, z], [centre, y + 0.001, z], 0.007, 0x817c70);
        }
      }
      // A short bearing carries both halves across their drainage gap.
      for (const dz of [-0.63, 0.63])
        s.log([u, y - drop + rise / (2 * steps), back + dz], [u, y - 0.05, back + dz], 0.089, bark);
      if (j % 3 === 0) s.log([u, y - 0.1, back + 0.72], [u, y + 1.006, back + 0.72], 0.054, bark);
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

  // Stripped branches follow the uneven stone lips in Baumbrücke 6r.
  // Grow the uprights from the deck and bed the cut ends into the rock.
  for (const [x] of landings) {
    for (const side of [-1, 1]) {
      let prev: V = [x + side * 0.68, 4.78, -5.16];
      for (let i = 1; i <= 12; i++) {
        const z = -5.16 - 0.226 * i;
        const q: V = [x + side * (0.68 + 0.034 * Math.sin(i * 0.7)), 4.91 + 0.048 * Math.sin(i + x) + r() * 0.029, z];
        s.log([prev[0], prev[1], prev[2] + 0.019], q, 0.048 + 0.016 * r(), 0xa59b8a, 0.91 + r() * 0.19);
        if (i % 5 === 2) {
          s.log([q[0] + side * 0.05, 3.85, z + 0.13], q, 0.051, 0x877968);
          s.log(q, [q[0] + side * 0.073, q[1] + 0.046, z + 0.082], 0.022, 0x7d715f);
        }
        prev = q;
      }
    }
  }

  // Keep the grain continuous around the nosing. A radial cut
  // through the growth rings runs onto the face of the riser.
  const timber = new THREE.MeshStandardMaterial({ roughness: 0.83 });
  timber.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec4 grainCut; varying vec3 fixings;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      vec3 dimensions = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
      vec3 plank = position*dimensions;
      float seed = dot(instanceMatrix[3].xyz,vec3(3.41,7.27,2.31));
      bool screw = dimensions.y < .009;
      bool post = dimensions.y > max(dimensions.x,dimensions.z);
      vec2 cut = post ? vec2(plank.y,plank.x+plank.z*.63) : dimensions.x>dimensions.z ? plank.xz : plank.zx;
      if (!post) cut.y += plank.y*.67;
      grainCut=vec4(cut,fract(seed)*17.,post ? 0. : max(0.,normal.y));
      fixings=vec3(position.xz, screw ? -1. : (dimensions.y < .055 && dimensions.z > 1.5 ? 1. : 0.));
    `,
      );
    shader.fragmentShader =
      'varying vec4 grainCut; varying vec3 fixings;\n' +
      shader.fragmentShader.replace(
        '#include <metalnessmap_fragment>',
        `
      #include <metalnessmap_fragment>
      vec2 timberUV = grainCut.xy + grainCut.z;
      float sweep = gNoise(timberUV*vec2(2.5,9.));
      vec2 knot = grainCut.xy - vec2(.56*sin(grainCut.z*18.),.047*cos(grainCut.z*91.));
      float radius = length(knot*vec2(.54,1.));
      timberUV.y += .021*sweep + .019*exp(-24.*radius);
      float fibre = gNoise(timberUV*vec2(8.,203.));
      float ring = 419.*timberUV.y+6.*sweep+2.*fibre;
      float growth = sin(ring)*(1.-smoothstep(.55,3.,fwidth(ring)));
      float wear = grainCut.w*(1.-smoothstep(.12,.55,abs(grainCut.x)+.06*fibre));
      float nail = length(vec2(fixings.x*.1555,abs(grainCut.x)-.622));
      float iron = max(0.,fixings.z)*(1.-smoothstep(.005,.025,nail));
      float knotShade = smoothstep(.21,.65,sin(grainCut.z*7.))*(1.-smoothstep(.007,.025,radius));
      diffuseColor.rgb *= (.56+.40*fibre+.31*sweep+.104*growth)*(1.+.34*wear-.64*iron-.58*knotShade);
      roughnessFactor = .88 - .32*wear;
      if (fixings.z < 0.) {
        vec2 slot = abs(fixings.xy);
        float groove = max(min(slot.x,slot.y)-.115,max(slot.x,slot.y)-.61);
        diffuseColor.rgb=vec3(.22,.19,.16)*(.16+.84*smoothstep(-.08,.12,groove));
        metalnessFactor=.67;
        roughnessFactor=.48;
      }
    `,
      );
  };
  await s.finish(checkpoint, timber);
}
