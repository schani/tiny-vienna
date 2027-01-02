import * as THREE from 'three';
import { note } from '../render/recipes';
import { mark } from '../render/shading';
import { ceiling } from './portalSection';
import { ways } from './throughWays';

// Only the occupied passage uses this material. In the covered volume
// the first reflection is a case or one of the four pendants, never
// the buildings across the street. Intersect their planes in metres.
// No environment capture or additional texture is needed.
export function teaSurface(kind: string) {
  const vault = kind === 'teavault';
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: vault ? 0.88 : 0.29 });
  mark(material, 'G_CLEAN', 'G_NO_SNOW');
  if (vault) material.defines = { ...material.defines, TEA_VAULT: '' };
  if (kind === 'teaglass' || kind === 'teastock') {
    const glass = kind === 'teaglass';
    material.defines = { ...material.defines, USE_UV: '', [glass ? 'TEA_GLASS' : 'TEA_STOCK']: '' };
    material.transparent = glass;
    material.depthWrite = !glass;
    material.roughness = glass ? 0.08 : 0.52;
  }
  const way = ways.find((w) => w.finish === 'tea');
  if (!way) return material;
  const [[x, z], [u, v]] = way.path;
  return teaLight(material, x, z, u, v, way.width / 2 - 0.144, ceiling(way) - 0.852 - 0.23);
}

// Only the measurements cross from the geometry worker to the renderer.
export function teaLight(material: THREE.MeshStandardMaterial, x: number, z: number, u: number, v: number, half: number, height: number) {
  note(material, 'teaLight', x, z, u, v, half, height);
  const length = Math.hypot(u - x, v - z);
  material.onBeforeCompile = (shader) => {
    shader.uniforms.teaAxis = { value: new THREE.Vector4(x, z, (u - x) / length, (v - z) / length) };
    shader.uniforms.teaRoom = { value: new THREE.Vector3(half, length, height) };
    shader.fragmentShader = 'uniform vec4 teaAxis;\nuniform vec3 teaRoom;\n' + shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      /* glsl */ `
      vec3 eyeTea = vViewPosition * mat3(viewMatrix);
      vec2 pTea = cameraPosition.xz - eyeTea.xz - teaAxis.xy;
      vec2 forwardTea = teaAxis.zw, acrossTea = vec2(-forwardTea.y, forwardTea.x);
      vec2 floorTea = vec2(dot(pTea, acrossTea), dot(pTea, forwardTea));
      float pitchTea = (teaRoom.y - 1.36) * 0.25;
      float offsetTea = floorTea.y - 0.68;
      float nearTea = clamp(floor(offsetTea / pitchTea), 0., 3.);
      vec2 deltaTea = vec2(floorTea.x, offsetTea - (nearTea + 0.5) * pitchTea);
      // The street grid sees the roof above this enclosed gallery.
      // Replace that daylight with the solid angle of its two portals.
      float teaDay = smoothstep(0.,.20,gSolar.y);
      float casePower = mix(1.,.024,teaDay), pendantPower = mix(1.,.0992,teaDay);
      vec2 toDoor = vec2(floorTea.y, teaRoom.y - floorTea.y);
      float nearDoor = min(toDoor.x, toDoor.y);
      float cover = smoothstep(0., 2.6 * teaRoom.x, nearDoor);
      float area = 2. * teaRoom.x * teaRoom.z;
      vec2 aperture = area / (area + 3.141593 * toDoor * toDoor);
      float up = max(0., (normal * mat3(viewMatrix)).y);
      vec3 daylight = (gHorizon + gZenith) * gSkyPower * (.017 + .044*up) * (aperture.x + aperture.y);
      outgoingLight = mix(outgoingLight, diffuseColor.rgb * daylight, teaDay * cover);
      #if defined(TEA_GLASS)
      // Reflect into the covered hall. First intersect the opposite case
      // plane, then test the upper barrel and the pendant row on the way.
      vec3 beamTea = -normalize(eyeTea);
      float crossTea = max(.001, abs(dot(beamTea.xz, acrossTea)));
      float farTea = 2. * teaRoom.x / crossTea;
      float alongTea = dot(beamTea.xz, forwardTea);
      float zTea = floorTea.y + farTea * alongTea;
      float yTea = vUv.y + farTea * beamTea.y;
      float spanTea = (teaRoom.y - 2.5) * .25;
      float cellTea = fract((zTea - 1.25) / spanTea);
      float insetTea = min(cellTea, 1. - cellTea) * spanTea;
      float shelvesTea = smoothstep(.89,.96,yTea) * (1.-smoothstep(2.36,2.43,yTea))
        * smoothstep(.06,.11,insetTea) * smoothstep(1.22,1.31,min(zTea,teaRoom.y-zTea));
      float deckTea = smoothstep(.02,.08,abs(fract((yTea-1.226)/.396+.5)-.5));
      vec3 seenTea = vec3(.048,.021,.011) + vec3(.55,.28,.1)*shelvesTea*deckTea;
      if (beamTea.y > .001) {
        float toTop = (2.78-vUv.y)/beamTea.y;
        float atTop = floorTea.y + toTop*alongTea;
        if (toTop < farTea && min(atTop,teaRoom.y-atTop) > 0.) {
          seenTea = vec3(.52,.31,.12);
          float atLamp = floorTea.y + .5*farTea*alongTea;
          float slot = clamp(floor((atLamp-.68)/pitchTea),0.,3.);
          vec2 off = vec2(atLamp-.68-(slot+.5)*pitchTea,vUv.y+.5*farTea*beamTea.y-teaRoom.z-.23);
          seenTea += vec3(2.,1.65,1.2)*exp(-dot(off,off)*38.);
        }
      }
      outgoingLight = seenTea * casePower;
      diffuseColor.a = .04+.22*pow(1.-min(1.,crossTea),5.);
      #elif defined(TEA_STOCK)
      // Shielded strip just below the case cornice.
      outgoingLight += casePower * diffuseColor.rgb * vec3(.96,.69,.39) / (1.+.75*pow(2.42-vUv.y,2.));
      #elif defined(TEA_VAULT)
      // Distance to the globe below the crown. Derive the vertical
      // offset from the barrel itself, independent of the terrain datum.
      float rTea = teaRoom.x + 0.144;
      float hTea = sqrt(max(0., rTea * rTea - floorTea.x * floorTea.x));
      float dropTea = hTea - rTea + 0.852;
      float dTea = dot(deltaTea, deltaTea) + dropTea * dropTea;
      float cosineTea = (floorTea.x * floorTea.x + hTea * dropTea) / (rTea * sqrt(max(0.01, dTea)));
      outgoingLight += pendantPower * vec3(0.18,0.093,0.026) * max(0.,cosineTea) / (0.45 + dTea);
      #else
      vec2 rayTea = -vec2(dot(eyeTea.xz, acrossTea), dot(eyeTea.xz, forwardTea)) / max(0.04, eyeTea.y);
      float toCase = (teaRoom.x - sign(rayTea.x) * floorTea.x) / max(0.001, abs(rayTea.x));
      float alongCase = floorTea.y + rayTea.y * toCase;
      float edgeTea = min(alongCase, teaRoom.y - alongCase);
      float spanTea = (teaRoom.y - 2.5) * 0.25;
      float jambTea = abs(fract((alongCase - 1.25) / spanTea + 0.5) - 0.5) * spanTea;
      float paneTea = smoothstep(0.59,0.80,toCase) * (1. - smoothstep(2.05,2.30,toCase))
                    * smoothstep(1.17,1.38,edgeTea) * smoothstep(0.03,0.20,jambTea);
      vec2 lampTea = floorTea + rayTea * teaRoom.z;
      float slotTea = clamp(floor((lampTea.y - 0.68) / pitchTea), 0., 3.);
      lampTea.y -= 0.68 + (slotTea + 0.5) * pitchTea;
      float haloTea = exp(-dot(lampTea, lampTea) * 6.5) * smoothstep(2.9,3.15,toCase);
      // The same four pendants illuminate the stone directly. Their
      // pool of light stays fixed while the reflection moves with the eye.
      float poolTea = pow(1. + dot(deltaTea, deltaTea) / (teaRoom.z * teaRoom.z), -1.5);
      outgoingLight += pendantPower * vec3(0.044,0.025,0.011) * poolTea;
      // Integrate light along both shelf rows. On the horizontal
      // stone a long line source falls off as h²/(h² + offset²).
      vec2 side = vec2(teaRoom.x - floorTea.x, teaRoom.x + floorTea.x);
      vec2 rows = 1. / (1. + side*side / (2.42*2.42));
      float shelf = teaDay * smoothstep(.15,1.4,nearDoor) * (rows.x + rows.y);
      outgoingLight += shelf * vec3(.0035,.0025,.0016);
      float shineTea = 0.05 + 0.16 * pow(1. - max(0., normalize(eyeTea).y), 3.);
      vec2 grainsTea = floorTea * 210.;
      float chipTea = fract(52.982 * fract(dot(floor(grainsTea), vec2(0.06711,0.00584))));
      float fineTea = 1. - smoothstep(0.28,1.1,length(fwidth(grainsTea)));
      outgoingLight *= 1. + fineTea * (step(0.87,chipTea) * 0.48 - step(chipTea,0.12) * 0.43);
      outgoingLight += vec3(1.,0.72,0.39) * shineTea * (paneTea * 0.67 * casePower + haloTea * 1.75 * pendantPower);
      // Centre expansion joint and transverse joints across the bay ends.
      vec2 seamTea = abs(vec2(floorTea.x, fract(offsetTea / pitchTea + 0.5) - 0.5));
      seamTea.y *= pitchTea;
      vec2 widthTea = max(vec2(0.0002), fwidth(floorTea));
      vec2 jointTea = clamp((0.004 - seamTea) / widthTea + 0.5, 0., 1.) * min(vec2(1.), 0.008 / widthTea);
      outgoingLight *= 1. - 0.52 * max(jointTea.x, jointTea.y);
      #endif
      #include <opaque_fragment>
      `,
    );
  };
  return material;
}
