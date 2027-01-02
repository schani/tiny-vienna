import * as THREE from 'three';
import { note } from '../render/recipes';
import { G, mark } from '../render/shading';
import { ceiling } from './portalSection';
import { ways } from './throughWays';

// Positions in the unraised hall frame. Keep the height above the floor
// in UV so a sloped street or a different house datum cannot move the light.
export function passageSurface(osm: string, dado = false) {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86 });
  mat.defines = { ...mat.defines, USE_UV: '', ...(dado ? { DADO: '' } : {}), ...(osm ? { PASSAGE_LIGHT: '' } : {}) };
  mark(mat, 'G_NO_SNOW');
  if (!osm) return passageLight(mat, [], 0, 0);
  const way = ways.find(w => w.osm === osm)!;
  const path = way.path, last = path.length - 1;
  const spots = way.finish === 'singer' ? [0.15, 0.5, 0.85] : [1 / 6, 0.5, 5 / 6];
  const y = way.finish === 'domherren' ? 2.813 : ceiling(way) - (last === 1 ? 0.49 : 0.08);
  const lamps = spots.map((s, i) => {
    const k = last === 1 ? 0 : i, t = last === 1 ? s : 0.5;
    return path[k].map((v, j) => v + (path[k + 1][j] - v) * t);
  });
  return passageLight(mat, [path[0], path[last], ...lamps], y, way.width);
}

export function passageLight(mat: THREE.MeshStandardMaterial, points: number[][], height: number, width: number) {
  note(mat, 'passageLight', points, height, width);
  mat.onBeforeCompile = shader => {
    if (mat.defines?.DADO !== undefined) {
      shader.fragmentShader = /* glsl */ `
        float paintHash(vec2 p) {
          vec3 h = fract(p.xyx * .1031);
          h += dot(h,h.yzx + 33.33);
          return fract((h.x+h.y)*h.z);
        }
        float paintNoise(vec2 p) {
          vec2 i = floor(p), f = fract(p);
          f = f*f*(3.-2.*f);
          return mix(mix(paintHash(i),paintHash(i+vec2(1.,0.)),f.x),
                     mix(paintHash(i+vec2(0.,1.)),paintHash(i+1.),f.x),f.y);
        }
      ` + shader.fragmentShader.replace('#include <color_fragment>', /* glsl */ `
        #include <color_fragment>
        vec3 wallPos = cameraPosition - vViewPosition * mat3(viewMatrix);
        vec3 wallDir = vNormal * mat3(viewMatrix);
        vec2 wall = vec2(abs(wallDir.x) > abs(wallDir.z) ? wallPos.z : wallPos.x, vUv.y);
        float feather = .004 + .5*fwidth(wall.y);
        float footprint = length(fwidth(wall));
        float base = step(wall.y,.69);
        if (abs(wall.y-.69) < .1+feather) {
          float edge = .69 + .024*(paintNoise(wall*2.5)-.5);
          base = 1.-smoothstep(edge-feather,edge+feather,wall.y);
          // Chips gather just under the brush line. Fade the small flakes
          // before their spacing drops below the pixel footprint.
          float chips = paintNoise(wall*14.) + .35*(paintNoise(wall*71.)-.5)*(1.-smoothstep(.005,.02,footprint));
          base *= 1.-.83*smoothstep(.72,.9,chips)*(1.-smoothstep(.0,.08,abs(wall.y-edge)));
        }
        diffuseColor.rgb *= mix(vec3(1.), vec3(.54,.50,.44)*(.72+.28*smoothstep(.2,.43,wall.y)), base);
      `);
    }
    if (!points.length) return;
    shader.uniforms.hallHorizon = G.gHorizon;
    shader.uniforms.hallZenith = G.gZenith;
    shader.uniforms.hallSkyPower = G.gSkyPower;
    shader.uniforms.passageSources = { value: points.map(([x, z], i) => new THREE.Vector3(x, i < 2 ? 1.6 : height, z)) };
    shader.uniforms.passageWidth = { value: width };
    shader.fragmentShader = 'uniform vec3 passageSources[5], hallHorizon, hallZenith; uniform float passageWidth, hallSkyPower;\n' + shader.fragmentShader.replace(
      '#include <opaque_fragment>', /* glsl */ `
      vec3 hallPoint = cameraPosition - vViewPosition * mat3(viewMatrix);
      hallPoint.y = vUv.y;
      vec3 hallN = normal * mat3(viewMatrix);
      // The height grid samples above the roof inside a deep building.
      // Daylight can enter this covered section only through its portals.
      float hallDay = smoothstep(0.,.20,gSolar.y);
      outgoingLight *= 1. - hallDay;
      vec3 hallFill = vec3(0.);
      for (int i=0; i<5; ++i) {
        vec3 toLight = passageSources[i] - hallPoint;
        float d2 = dot(toLight,toLight);
        float incidence = max(0.,dot(hallN,toLight)*inversesqrt(max(.01,d2)));
        // Broad window of daylight at either end. The diffuse return off
        // the opposing plaster also reaches faces turned away from it.
        if (i<2) hallFill += mix(1.,.06,hallDay) * (.09 + .18*incidence) * (hallHorizon + hallZenith) * hallSkyPower
                          / (1. + d2/(2.2*passageWidth));
        else hallFill += mix(1.,.036,hallDay) * vec3(.29,.18,.085) * (.28+.72*incidence) / (.85+d2);
      }
      outgoingLight += diffuseColor.rgb * hallFill;
      #include <opaque_fragment>
    `);
  };
  return mat;
}
