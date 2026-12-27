import * as THREE from 'three';
import { boardTexture, motifTexture, STRANDS, stringTexture } from './art';

export interface Materials {
  strings: THREE.MeshBasicMaterial;
  motifs: THREE.MeshBasicMaterial;
  solid: THREE.MeshStandardMaterial;
  night: { value: number };
  time: { value: number };
}

export function christmasMaterials(): Materials {
  const night = { value: 0 };
  const time = { value: 0 };
  const strings = new THREE.MeshBasicMaterial({ map: stringTexture(), vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  strings.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uNight: night, uTime: time });
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uNight, uTime;').replace(
      '#include <color_fragment>',
      /* glsl */ `
      vec2 bulb = floor( vMapUv * ${STRANDS.toFixed(1)} );
      float phase = fract( sin( dot( bulb, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 );
      float near = 1.0 - smoothstep( 0.4, 1.2, fwidth( vMapUv.x ) * ${STRANDS.toFixed(1)} );
      float twinkle = 1.0 + near * 0.4 * sin( uTime * ( 1.0 + 1.6 * phase ) + phase * 40.0 );
      diffuseColor.rgb = mix( mix( vec3( 0.55 ), vColor, 0.6 ), vColor * vColor * 4.2 * twinkle, uNight );
      diffuseColor.a = min( 1.0, diffuseColor.a * mix( 0.5, 1.0, uNight ) );`
    );
  };
  const motifs = new THREE.MeshBasicMaterial({ map: motifTexture(), vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  motifs.onBeforeCompile = (shader) => {
    shader.uniforms.uNight = night;
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uNight;')
      .replace('#include <color_fragment>', 'diffuseColor.rgb *= mix( vec3( 0.5 ), vColor * 3.2, uNight );');
  };
  const solid = new THREE.MeshStandardMaterial({ map: boardTexture(), vertexColors: true, roughness: 0.75 });
  solid.onBeforeCompile = (shader) => {
    shader.uniforms.uNight = night;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float aGlow;\nvarying float vGlow;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = aGlow;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uNight;\nvarying float vGlow;')
      .replace('#include <map_fragment>', 'vec3 boards = texture2D( map, vMapUv ).rgb;\ndiffuseColor.rgb *= vMapUv.x < -50.0 ? vec3( 1.0 ) : boards;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor * vGlow * mix( 0.12, 3.2, uNight );');
  };
  return { strings, motifs, solid, night, time };
}
