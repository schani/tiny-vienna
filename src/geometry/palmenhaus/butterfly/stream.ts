import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { Shapes } from './shapes';

/** Tour Wasserfall, left bank. Dense groups of folded rosettes in the slack
 * water. The bright rims sit high, the narrow petioles at water level. */
export function lettuce(s: Shapes) {
  const points: number[] = [],
    indices: number[] = [],
    colors: number[] = [];
  const r = s.random;
  const color = new THREE.Color();
  for (const [cx, cz, count] of [
    [-52.65, -4.8, 16],
    [-53.18, -3.1, 24],
    [-51.43, -5, 6],
    [-56.82, -4.5, 19],
    [-47.62, -4.24, 27],
  ]) {
    for (let j = 0; j < count; j++) {
      const az = j * 2.39996,
        x = cx + 0.12 * Math.sqrt(j) * Math.cos(az),
        z = cz + 0.103 * Math.sqrt(j) * Math.sin(az);
      const width = 0.041 + r() * 0.044;
      for (let k = 0; k < 9; k++) {
        const a = az + 2.39996 * k,
          ca = Math.cos(a),
          sa = Math.sin(a);
        const l = width * (1 - 0.063 * k),
          h = (0.09 + k * 0.104) * width;
        color.setHex(k < 3 ? 0x829446 : 0xafc95d).multiplyScalar(0.66 + 0.4 * r());
        const n = points.length / 3;
        for (let u = 0; u <= 5; u++)
          for (let v = -1; v <= 1; v++) {
            const t = u / 5,
              d = t * l,
              e = v * Math.sqrt(0.008 + Math.sin(t * 2.74)) * l * 0.35;
            points.push(x + d * ca - e * sa, 0.851 + t * h + v * v * l * 0.117, z + d * sa + e * ca);
            const shade = 0.36 + 0.59 * t + 0.17 * v * v;
            colors.push(color.r * shade, color.g * shade, color.b * shade);
            if (u < 5 && v < 1) {
              const p = n + 3 * u + 1 + v;
              indices.push(p, p + 1, p + 3, p + 3, p + 1, p + 4);
            }
          }
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const leaf = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.78 }));
  leaf.receiveShadow = leaf.castShadow = true;
  s.root.add(leaf);
}

/** Small bracket fungi on the hollow log, colonising the sheltered lower side. */
export function shelves(s: Shapes) {
  const r = s.random;
  for (let i = 0; i < 16; i++) {
    const t = i / 16,
      y = 1.26 + 1.99 * t,
      a = -0.73 + 0.34 * Math.sin(i * 2.42);
    const radius = 1.27 + 0.22 * Math.max(0, (2.99 - y) / 2);
    const x = -50 + radius * Math.cos(a),
      z = -3.85 + radius * Math.sin(a);
    const w = 0.08 + r() * 0.12;
    s.boulder([x, y, z], [w, 0.021, w * 0.78], 0xc59069);
    s.boulder([x, y + 0.017, z], [0.94 * w, 0.031, w * 0.71], 0x743824, 0.84 + r() * 0.25);
  }
  for (let j = 0; j < 6; j++) {
    const z = -7.05 + 0.26 * j;
    s.boulder([-52.31 + 0.074 * j, 3.34 + 0.011 * j, z], [0.154, 0.04, 0.148], 0xa55739);
  }
}

/** Rough aggregate alongside the inset concrete slabs. Water accumulates
 * in shallow hollows and along the joints closest to the waterfall. */
export function slabs(group: THREE.Group) {
  const map = new THREE.MeshStandardMaterial({ color: 0xc1b3a1, roughness: 0.78 });
  map.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 tread; varying vec2 stoneLocal;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      tread=(instanceMatrix*vec4(position,1.)).xyz;
      stoneLocal=position.xz;
    `,
      );
    shader.fragmentShader =
      `
    varying vec3 tread; varying vec2 stoneLocal;
    float wornHash(vec2 p) {
      vec3 v=fract(p.xyx*vec3(.1031,.11369,.13787));
      v+=dot(v,v.yzx+19.19);
      return fract((v.x+v.y)*v.z);
    }
    float wornNoise(vec2 p) {
      vec2 a=floor(p), f=fract(p);
      f=f*f*(3.-2.*f);
      return mix(mix(wornHash(a),wornHash(a+vec2(1,0)),f.x),mix(wornHash(a+vec2(0,1)),wornHash(a+1.),f.x),f.y);
    }
    ` +
      shader.fragmentShader.replace(
        '#include <roughnessmap_fragment>',
        `
      #include <roughnessmap_fragment>
      vec2 slab=tread.xz;
      float low=wornNoise(slab*5.)+.33*wornNoise(slab*23.)+.11*wornNoise(slab*71.);
      float damp=smoothstep(.56,.91,low)*(1.-smoothstep(.16,5.8,abs(slab.x+54.)));
      float pool=smoothstep(.81,.93,low)*damp;
      float grain=.61+.39*wornNoise(slab*175.);
      roughnessFactor=mix(.84,.12,pool);
      diffuseColor.rgb*=grain*(1.-damp*.61);
      // Fine soil accumulates at the rounded shoulder. Moss spreads
      // furthest beside the planting and where the spray keeps it damp.
      // Evaluate the absolute distance per fragment. On a rounded box
      // all four top corners have the same absolute edge distance.
      vec2 bedEdge=(slab.y < -3. ? vec2(.345,.365) : vec2(.299,.2695))-abs(stoneLocal);
      float margin = min(bedEdge.x,bedEdge.y);
      float form = wornNoise(slab*43.);
      float softEdge = max(.0015,.5*fwidth(margin));
      float grit = 1.-smoothstep(.002-softEdge,.009+softEdge,margin-.009*form);
      float moss = (1.-smoothstep(.0,.016+softEdge,margin))*smoothstep(.46,.81,form+.32*low+.14*damp);
      diffuseColor.rgb *= mix(vec3(1.),vec3(.39,.31,.21),grit);
      diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.067,.091,.025)*(.55+form),moss*.53);
      roughnessFactor=mix(roughnessFactor,.93,grit*.75);

    `,
      );
  };
  const mesh = new THREE.InstancedMesh(new RoundedBoxGeometry(0.69, 0.033, 0.73, 1, 0.005), map, 16);
  const pose = new THREE.Matrix4();
  for (let i = 0; i < mesh.count; i++) {
    const x = -58.06 + i * 0.697;
    pose.makeRotationY(0.008 * Math.sin(3.57 * i)).setPosition(x, 0.892, -6.64 + 0.036 * Math.cos(i * 0.54));
    mesh.setMatrixAt(i, pose);
  }
  mesh.receiveShadow = true;
  group.add(mesh);
  // Continuous double course along the glass. The slight turn at the
  // door follows the bench row, then returns to the red gravel.
  const row = new THREE.InstancedMesh(new RoundedBoxGeometry(0.598, 0.041, 0.539, 1, 0.005), map, 40);
  for (let i = 0; i < row.count; i++) {
    const j = i >> 1,
      x = -56.5 + j * 0.604;
    const z = 0.29 - 0.056 * (x + 55);
    pose.makeRotationY(0.056 + 0.002 * Math.sin(7 * j)).setPosition(x + (i % 2) * 0.03, 0.889, z + ((i % 2) - 0.5) * 0.544);
    row.setMatrixAt(i, pose);
    row.setColorAt(i, new THREE.Color(0xfffbf6).multiplyScalar(1.31 + 0.18 * Math.sin(i * 4.2)));
  }
  row.receiveShadow = true;
  group.add(row);
}
