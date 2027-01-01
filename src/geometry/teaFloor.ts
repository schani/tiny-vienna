import * as THREE from 'three';
import { mark } from '../render/shading';
import { ceiling } from './portalSection';
import { ways } from './throughWays';

// Only the occupied passage uses this material. In the covered volume
// the first reflection is a case or one of the four pendants, never
// the buildings across the street. Intersect their planes in metres.
// No environment capture or additional texture is needed.
export function teaFloor() {
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.29 });
  mark(material, 'G_CLEAN', 'G_NO_SNOW');
  const way = ways.find((w) => w.finish === 'tea');
  if (!way) return material;
  const [[x, z], [u, v]] = way.path;
  const length = Math.hypot(u - x, v - z);
  material.onBeforeCompile = (shader) => {
    shader.uniforms.teaAxis = { value: new THREE.Vector4(x, z, (u - x) / length, (v - z) / length) };
    shader.uniforms.teaRoom = { value: new THREE.Vector3(way.width / 2 - 0.144, length, ceiling(way) - 0.852 - 0.23) };
    shader.fragmentShader = 'uniform vec4 teaAxis;\nuniform vec3 teaRoom;\n' + shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      /* glsl */ `
      vec3 eyeTea = vViewPosition * mat3(viewMatrix);
      vec2 pTea = cameraPosition.xz - eyeTea.xz - teaAxis.xy;
      vec2 forwardTea = teaAxis.zw, acrossTea = vec2(-forwardTea.y, forwardTea.x);
      vec2 floorTea = vec2(dot(pTea, acrossTea), dot(pTea, forwardTea));
      vec2 rayTea = -vec2(dot(eyeTea.xz, acrossTea), dot(eyeTea.xz, forwardTea)) / max(0.04, eyeTea.y);
      float toCase = (teaRoom.x - sign(rayTea.x) * floorTea.x) / max(0.001, abs(rayTea.x));
      float alongCase = floorTea.y + rayTea.y * toCase;
      float edgeTea = min(alongCase, teaRoom.y - alongCase);
      float spanTea = (teaRoom.y - 2.5) * 0.25;
      float jambTea = abs(fract((alongCase - 1.25) / spanTea + 0.5) - 0.5) * spanTea;
      float paneTea = smoothstep(0.59,0.80,toCase) * (1. - smoothstep(2.05,2.30,toCase))
                    * smoothstep(1.17,1.38,edgeTea) * smoothstep(0.03,0.20,jambTea);
      vec2 lampTea = floorTea + rayTea * teaRoom.z;
      float pitchTea = (teaRoom.y - 1.36) * 0.25;
      float slotTea = clamp(floor((lampTea.y - 0.68) / pitchTea), 0., 3.);
      lampTea.y -= 0.68 + (slotTea + 0.5) * pitchTea;
      float haloTea = exp(-dot(lampTea, lampTea) * 6.5) * smoothstep(2.9,3.15,toCase);
      float shineTea = 0.05 + 0.16 * pow(1. - max(0., normalize(eyeTea).y), 3.);
      vec2 grainsTea = floorTea * 210.;
      float chipTea = fract(52.982 * fract(dot(floor(grainsTea), vec2(0.06711,0.00584))));
      float fineTea = 1. - smoothstep(0.28,1.1,length(fwidth(grainsTea)));
      outgoingLight *= 1. + fineTea * (step(0.87,chipTea) * 0.48 - step(chipTea,0.12) * 0.43);
      outgoingLight += vec3(1.,0.72,0.39) * shineTea * (paneTea * 0.67 + haloTea * 1.75);
      #include <opaque_fragment>
      `,
    );
  };
  return material;
}
