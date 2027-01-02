import * as THREE from 'three';
import { note } from '../render/recipes';
import { G, mark } from '../render/shading';
import { ceiling } from './portalSection';
import { ways } from './throughWays';

// Positions in the unraised hall frame. Keep the height above the floor
// in UV so a sloped street or a different house datum cannot move the light.
export function passageSurface(osm: string) {
  const way = ways.find(w => w.osm === osm)!;
  const path = way.path, last = path.length - 1;
  const spots = way.finish === 'singer' ? [0.15, 0.5, 0.85] : [1 / 6, 0.5, 5 / 6];
  const y = way.finish === 'domherren' ? 2.813 : ceiling(way) - (last === 1 ? 0.49 : 0.08);
  const lamps = spots.map((s, i) => {
    const k = last === 1 ? 0 : i, t = last === 1 ? s : 0.5;
    return path[k].map((v, j) => v + (path[k + 1][j] - v) * t);
  });
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.86 });
  mat.defines = { ...mat.defines, USE_UV: '', PASSAGE_LIGHT: '' };
  mark(mat, 'G_NO_SNOW');
  return passageLight(mat, [path[0], path[last], ...lamps], y, way.width);
}

export function passageLight(mat: THREE.MeshStandardMaterial, points: number[][], height: number, width: number) {
  note(mat, 'passageLight', points, height, width);
  mat.onBeforeCompile = shader => {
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
      vec3 hallFill = vec3(0.);
      for (int i=0; i<5; ++i) {
        vec3 toLight = passageSources[i] - hallPoint;
        float d2 = dot(toLight,toLight);
        float incidence = max(0.,dot(hallN,toLight)*inversesqrt(max(.01,d2)));
        // Broad window of daylight at either end. The diffuse return off
        // the opposing plaster also reaches faces turned away from it.
        if (i<2) hallFill += (.09 + .18*incidence) * (hallHorizon + hallZenith) * hallSkyPower
                          / (1. + d2/(2.2*passageWidth));
        else hallFill += vec3(.29,.18,.085) * (.28+.72*incidence) / (.85+d2);
      }
      outgoingLight += diffuseColor.rgb * hallFill;
      #include <opaque_fragment>
    `);
  };
  return mat;
}
