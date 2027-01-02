import * as T from 'three';
import { Batch, offset, random, V, type Point, shape, pi } from './kit';
import type { Site } from './foliage';

// The cover visible between the iron ribs. A permanent, closed inner mass
// for each crown; the outer arcs of leaves emerge from it at street distance.
// Keep the actual tall palm trunks and the direction of their lean.
export async function frame(sites: Site[], checkpoint: () => Promise<void>) {
  const inner = new Batch(),
    leaves = new Batch(),
    rnd = random(542);
  const bud = (at: Point, r: number, h: number, c: number) => {
    inner.put(
      'crown',
      () => new T.SphereGeometry(1, 5, 3),
      inner.solid,
      at,
      new V(r, h, r * 0.93),
      new T.Quaternion().setFromEuler(new T.Euler(rnd() * 0.31, rnd() * 6, 0.2 - rnd() * 0.4)),
      c,
      0.68 + rnd() * 0.47,
    );
  };
  const leaflet = (at: Point, yaw: number, lift: number, len: number, width: number, color: number) => {
    leaves.put(
      'leaf mass',
      () =>
        shape(
          [0, 0, 0, -0.73, 0.11, 0.22, 0.73, 0.11, 0.22, -1, 0.16, 0.59, 1, 0.16, 0.59, 0, -0.12, 1],
          [0, 1, 2, 1, 3, 2, 2, 3, 4, 3, 5, 4],
        ),
      leaves.solid,
      at,
      new V(width, len, len),
      new T.Quaternion().setFromEuler(new T.Euler(-lift, yaw, 0.38 * rnd() - 0.19, 'YXZ')),
      color,
      0.63 + 0.66 * rnd(),
    );
  };
  let built = 0;
  for (const { kind, x, y, z, h, r } of sites) {
    if (++built % 12 === 0) await checkpoint();
    const o = new V(x, y, z);
    if (kind === 'palm' || kind === 'ficus' || kind === 'papaya' || kind === 'banana') {
      const palm = kind === 'palm',
        tree = kind === 'ficus',
        musa = kind === 'banana',
        radius = r ?? (musa ? h * 0.57 : 0.77);
      const crown = offset(
        o,
        pi,
        z > 3 ? radius * 0.65 : 0,
        palm ? h - 0.79 * radius : tree ? h * 0.36 : musa ? h * 0.46 : h * 0.8,
      );
      inner.rod(o, crown, musa ? h * 0.045 : palm ? 0.125 : h * 0.021, 0x857452);
      if (tree) bud(offset(crown, 0, 0, h * 0.33), radius * 0.38, h * 0.182, 0x315f2c);
      for (let j = 0; j < (tree ? 8 : palm ? 14 : 8); j++) {
        const a = j * 2.4 + pad(),
          t = j / (tree ? 8 : palm ? 14 : 8),
          d = tree ? 0.71 - 0.43 * t : 0.24 + 0.17 * rnd();
        const p = offset(crown, a, radius * d, tree ? h * (t * 0.376 + 0.145) : t * radius * 0.29);
        if (tree) {
          leaves.rod(crown, p, h * 0.008, 0x715f45);
          bud(p, radius * 0.25, h * 0.093, 0x3d6634);
          for (let i = 0; i < 32; i++)
            leaflet(p, i * 2.4, rnd() * 1.68 - 0.56, radius * (0.34 + 0.29 * rnd()), radius * 0.074, 0x4c7838);
        } else {
          const lift = 0.04 + 1.16 * t,
            l = radius * (0.87 + 0.22 * rnd());
          const q = new T.Quaternion().setFromEuler(new T.Euler(-lift, a, 0, 'YXZ'));
          inner.put(
            'frond',
            () => new T.SphereGeometry(1, 4, 2),
            inner.solid,
            offset(crown, a, 0.41 * l * Math.cos(lift), 0.41 * l * Math.sin(lift)),
            new V(l * 0.13, l * 0.075, l * 0.49),
            q,
            0x496a35,
          );
          leaflet(crown, a, lift, l, musa ? 0.16 * l : 0.061 * l, 0x619343);
          if (palm)
            for (let i = 1; i <= 9; i++) {
              const f = i / 10,
                at = offset(crown, a, l * f * Math.cos(lift), l * (f * Math.sin(lift) + 0.41 * f - 0.54 * f * f));
              for (const s of [-1, 1])
                leaflet(at, a + s * (1.24 - f * 0.81), lift * 0.58 - 0.41, l * (0.28 - 0.17 * f), l * 0.033, 0x588446);
            }
        }
      }
    } else if (kind === 'vine' || kind === 'pothos') {
      const sign = kind === 'vine' ? -1 : 1;
      bud(offset(o, 0, 0, h * 0.48 * sign), 0.086, h * 0.41, 0x456c32);
      for (let i = 0; i < 12; i++) leaflet(offset(o, 0, 0, (h * sign * i) / 12), i * 2.4, -0.47, 0.23, 0.083, 0x74a149);
    } else if (kind !== 'moss' && kind !== 'lettuce' && kind !== 'basket') {
      const spread = kind === 'fern' ? 0.62 : 0.32;
      bud(offset(o, 0, 0, h * 0.39), h * spread * 0.82, h * 0.45, 0x527935);
      for (let i = 0; i < 9; i++)
        leaflet(
          offset(o, 0, 0, h * 0.23),
          i * 2.4,
          0.17 + i * 0.14,
          Math.min(h * (spread + 0.29), (z + 9.43) * 0.98),
          h * 0.095,
          0x709443,
        );
    }
  }
  function pad() {
    return 0.21 * rnd();
  }
  const group = new T.Group(),
    outline = new T.Group();
  group.add(...inner.meshes());
  outline.add(...leaves.meshes());
  return { group, outline };
}

// Contract individual stems and leaves at their own origins, keeping all
// geometry opaque. A single shared value per layer also works through glass.
export function presence(root: T.Group) {
  const scale = { value: 1 },
    seen = new Set<T.Material>();
  root.traverse((obj) => {
    if (!(obj instanceof T.InstancedMesh)) return;
    const m = obj.material as T.MeshStandardMaterial;
    if (seen.has(m)) return;
    seen.add(m);
    const hook = m.onBeforeCompile,
      key = m.customProgramCacheKey();
    m.customProgramCacheKey = () => key + '-plant-scale';
    m.onBeforeCompile = (shader, renderer) => {
      hook.call(m, shader, renderer);
      shader.uniforms.growth = scale;
      // The city supplies transmitted irradiance through G_LEAF. The
      // paler underside absorbs less of the warm incident light.
      if (m.defines?.G_LEAF !== undefined) {
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          // Daylight scattered from the underside of the canopy reduces
          // blue skylight in the shaded leaves below it.
          diffuseColor.rgb *= vec3(1.15,1.,.69);
          if (!gl_FrontFacing) diffuseColor.rgb *= vec3(1.15,1.08,.72);
          // Diffuse bounce from neighbouring leaves under the glass.
          // Reflect it only on the lamina, never on fruit or the paths.
          #if NUM_DIR_LIGHTS > 0
          float throughLeaf=max(0.,-dot(normalize(vViewPosition),directionalLights[0].direction));
          totalEmissiveRadiance += diffuseColor.rgb * directionalLights[0].color *
            (vec3(.023,.022,.005)+vec3(.17,.145,.034)*throughLeaf*throughLeaf);
          #endif
          // G_LEAF supplies transmission. Keep shaded surfaces cool
          // green with some diffuse bounce from the surrounding soil.
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb,vec3(.27,.61,.12))),.105);

        `,
        );
      }
      shader.vertexShader =
        'uniform float growth;\n' +
        shader.vertexShader.replace('#include <project_vertex>', 'transformed *= growth;\n#include <project_vertex>');
    };
  });
  return (v: number) => {
    scale.value = v;
    root.visible = v > 0;
  };
}
export async function layers(root: T.Group, full: T.Group, sites: Site[], cafe: boolean, checkpoint: () => Promise<void>) {
  const { group, outline } = await frame(sites, checkpoint);
  root.add(group, outline);
  const core = presence(group),
    rim = presence(outline),
    real = presence(full);
  const smooth = T.MathUtils.smoothstep;
  return (x: number, y: number, z: number, inside: boolean) => {
    const d = Math.hypot(
      Math.max(0, (cafe ? -32.8 : -77.45) - x, x - (cafe ? -1.1 : -32.8)),
      Math.max(0, z - (cafe ? 5.09 : 2.6), -9.8 - z),
      Math.max(0, y - (cafe ? 17 : 10.93)),
    );
    // Both public thresholds are on the garden side. The wing partition
    // and the rear glazing have no public through route.
    const entrance = cafe ? Math.max(5.09 - z, Math.abs(x + 16.95) - 1.39) : Math.max(1.43 - z, Math.abs(x + 73.3) - 0.87);
    const near = inside && cafe === x >= -32.8 ? smooth(entrance, 0, 1.8) : 0;
    real(smooth(near, 0, 0.75));
    const distant = 1 - smooth(near, 0.17, 1);
    core(distant * (1 - smooth(d, 100, 120)));
    rim(distant * (1 - smooth(d, 28, 40)));
  };
}
