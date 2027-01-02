import * as THREE from 'three';
import { way, entry, pool, halfWidth, type Point } from './paths';

/** Generate the crushed stone and the darker, damp soil in linear light.
 * Shared mip levels keep the aggregate quiet at grazing angles. */
export function grain(seed: number, amount: number) {
  const pixels = new Uint8Array(128 * 128 * 4);
  for (let i = 0; i < pixels.length; i += 4) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const v = 255 - amount * (seed / 4294967296) ** 2;
    pixels.set([v, v, v, 255], i);
  }
  const map = new THREE.DataTexture(pixels, 128, 128);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}

function bank(path: Point[], side: number, closed: boolean) {
  const n = path.length - 1;
  return path.slice(0, closed ? n : n + 1).map(([x, z], i) => {
    const [a, b] = path[i === 0 ? (closed ? n - 1 : 0) : i - 1],
      [c, d] = path[Math.min(n, i + 1)];
    // The narrow shoulder beside the bench paving recedes into the beds.
    const edge = closed && z > -1 ? THREE.MathUtils.smoothstep(x, -58, -56) * (1 - THREE.MathUtils.smoothstep(x, -45, -44)) : 0;
    const r = (side - Math.sign(side) * edge * (0.11 + 0.035 * Math.cos(1.75 * x))) / Math.hypot(c - a, d - b);
    return new THREE.Vector2(x + r * (d - b), -z + r * (c - a));
  });
}

export function ground(group: THREE.Group) {
  const outer = bank(way, halfWidth, true),
    inner = bank(way, -halfWidth, true);
  const trail = new THREE.Shape(outer);
  trail.holes.push(new THREE.Path(inner));
  const approach = new THREE.Shape([...bank(entry, halfWidth, false), ...bank(entry, -halfWidth, false).reverse()]);
  const strip = (x: number) =>
    new THREE.Shape([
      new THREE.Vector2(x - 1, 6.58),
      new THREE.Vector2(x + 1, 6.58),
      new THREE.Vector2(x + 1, 9.37),
      new THREE.Vector2(x - 1, 9.37),
    ]);
  const surface = (shape: THREE.Shape | THREE.Shape[], y: number, color: number, name: string, amount: number) => {
    const geo = new THREE.ShapeGeometry(shape);
    const map = grain(41, amount);
    map.repeat.set(0.79, 0.83);
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, map, roughness: 0.76 }));
    m.name = name;
    m.rotation.x = -Math.PI / 2;
    m.position.y = y;
    m.receiveShadow = true;
    group.add(m);
  };
  surface(trail, 0.9, 0x59483e, 'Kies', 218);
  surface([approach, strip(-61.12), strip(-43.9)], 0.902, 0x59493e, 'Zugänge', 210);
  const bed = new THREE.Shape(
    [
      [-69.15, 9.8],
      [-32.8, 9.8],
      [-32.8, -2.6],
      [-69.15, -2.6],
    ].map(([x, z]) => new THREE.Vector2(x, z)),
  );
  bed.holes.push(new THREE.Path(pool.map(([x, z]) => new THREE.Vector2(x, -z))));
  surface(bed, 0.895, 0x493d33, 'Humus', 196);
  litter(group);
}

export function cascade(group: THREE.Group) {
  const water = new THREE.MeshStandardMaterial({
    color: 0x36493c,
    roughness: 0.14,
    metalness: 0.1,
    transparent: true,
    opacity: 0.84,
    depthWrite: false,
  });
  // Orthogonal slope components transform with the plane. At two pixels
  // per crest, average out the capillaries instead of allowing shimmer.
  const clock = { value: 0 };
  group.userData.ripple = clock;
  water.onBeforeCompile = (shader) => {
    shader.uniforms.poolTime = clock;
    shader.vertexShader =
      'varying vec2 basin; varying vec3 along; varying vec3 across;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      basin = position.xy - vec2(-53.69,4.95);
      along = normalize(normalMatrix[0]); across = normalize(normalMatrix[1]);
    `,
      );
    shader.fragmentShader =
      'uniform float poolTime; varying vec2 basin; varying vec3 along; varying vec3 across;\n' +
      shader.fragmentShader.replace(
        '#include <normal_fragment_maps>',
        `
      #include <normal_fragment_maps>
      // A line of falling water, with stronger ripples near each end.
      vec2 wake = basin - vec2(0.,clamp(basin.y,-.25,.25));
      float dist = length(wake);
      float swell = 23. * dist - 13.7 * poolTime;
      float crossWave = dot(basin,vec2(16.7,33.2)) - 18.3 * poolTime;
      float energy = 1.0 / (1. + 1.8 * dist);
      float keep = 1. - smoothstep(.7,3.,fwidth(swell));
      vec2 slope = wake / (.05 + dist) * (.13 * sin(swell) + .04 * cos(swell*1.83));
      slope += vec2(.04,.08) * sin(crossWave);
      normal = normalize(normal + keep*energy*(along*slope.x + across*slope.y));
      float air = 1. - smoothstep(.035,.28,dist + .046*cos(crossWave) + .027*sin(swell));
      diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.66,.74,.67),air * (.63 + .25*sin(crossWave)));
      roughnessFactor += .45*air;
    `,
      );
  };
  const shoreline = new THREE.Shape(pool.map(([x, z]) => new THREE.Vector2(x, -z)));
  const pond = new THREE.Mesh(new THREE.ShapeGeometry(shoreline), water);
  pond.name = 'Bach';
  pond.rotation.x = -Math.PI / 2;
  pond.position.y = 0.852;
  pond.receiveShadow = true;
  group.add(pond);
  // Narrow sheets leave the rock lip ballistically. Interrupt the edge
  // and allow fine streams to separate before they reach the lower basin.
  const position: number[] = [],
    uv: number[] = [],
    indices: number[] = [];
  for (let i = 0; i < 31; i++) {
    const z = -5.29 + i * 0.019,
      k = position.length / 3,
      speed = 0.64 + 0.092 * Math.cos(i * 0.49) + 0.012 * Math.sin(i * 4.3);
    for (let j = 0; j <= 12; j++) {
      const t = j / 12;
      for (const side of [-1, 1]) {
        position.push(
          -54.36 + speed * t,
          3.39 - 2.57 * t * t,
          z + side * 0.01 * (1 - 0.61 * t * t) + 0.036 * t * Math.sin(i * 0.78 + t) + 0.018 * t * t * Math.cos(i * 2.1),
        );
        uv.push((i + side * 0.5) / 31, t);
      }
      const n = k + j * 2;
      if (j < 12) indices.push(n, n + 2, n + 1, n + 2, n + 3, n + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const sheet = new THREE.MeshStandardMaterial({
    color: 0x83918b,
    side: THREE.DoubleSide,
    transparent: true,
    roughness: 0.12,
    depthWrite: false,
  });
  sheet.forceSinglePass = true;
  sheet.onBeforeCompile = (shader) => {
    shader.uniforms.fallTime = clock;
    shader.vertexShader =
      'varying vec2 sheetUv;\n' + shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n sheetUv=uv;');
    shader.fragmentShader =
      'uniform float fallTime; varying vec2 sheetUv;\n' +
      shader.fragmentShader.replace(
        '#include <normal_fragment_maps>',
        `
      #include <normal_fragment_maps>
      // Time along each ballistic arc is proportional to v. A smooth,
      // nearly transparent film at the lip breaks up into aerated threads.
      float vFall = sheetUv.y;
      float phaseFall = vFall - fallTime * 1.38;
      vec2 flowFall = vec2(sheetUv.x*39.,phaseFall*5.);
      float strand = gNoise(flowFall + .52*gNoise(flowFall*.61));
      float mist = smoothstep(.77,1.,vFall)*gNoise(flowFall*vec2(2.,6.));
      float glint = smoothstep(.65,.87,strand)*(.26+.74*vFall);
      float film = smoothstep(.13,.37,gNoise(vec2(sheetUv.x*8.,phaseFall*3.)));
      float tear = smoothstep(.13,.61,strand + (.32-vFall)*.39);
      diffuseColor.a = film * (.047 + .16*tear + .37*glint) + .44*mist;
      normal = normalize(normal + vec3(.47*(strand-.5),.19*(gNoise(flowFall.yx*1.7)-.5),0.));
      totalEmissiveRadiance += vec3(.14,.16,.15)*(glint + .66*mist);
      `,
      );
  };
  const falls = new THREE.Mesh(geo, sheet);
  falls.name = 'Wasserfall';
  group.add(falls);
  // Each bead falls back into the pool on a short ballistic arc. Its
  // centre starts and ends below the water so the phase wrap is hidden.
  const spray = new THREE.MeshStandardMaterial({
    color: 0xb4c9ba,
    transparent: true,
    opacity: 0.48,
    roughness: 0.09,
    depthWrite: false,
  });
  spray.onBeforeCompile = (shader) => {
    shader.uniforms.sprayTime = clock;
    shader.vertexShader =
      'uniform float sprayTime;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
      #include <begin_vertex>
      float id = float(gl_InstanceID);
      float lift = 1.07 + .81 * fract(id * .21737);
      float duration = 2. * lift / 9.81;
      float t = fract(sprayTime / duration + id * .618034) * duration;
      transformed += vec3(.59 * cos(id*2.4)*t, t*(lift-4.905*t), .42*sin(id*2.4)*t);
    `,
      );
  };
  const sprayMesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.008, 0), spray, 124);
  for (let i = 0; i < sprayMesh.count; i++) {
    const z = -0.28 + 0.57 * (((i * 47) % 127) / 127);
    sprayMesh.setMatrixAt(i, new THREE.Matrix4().makeTranslation(-53.72 + 0.082 * Math.cos(25.8 * z), 0.839, -5.005 + z));
  }
  sprayMesh.computeBoundingSphere();
  sprayMesh.boundingSphere!.radius += 0.34;
  group.add(sprayMesh);
}

// Small chips and dropped, folded leaves gather against the beds. Their
// density varies with the branches above; the walked centre stays clear.
function litter(group: THREE.Group) {
  let seed = 1459;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const vertices: number[] = [],
    colours: number[] = [],
    indices: number[] = [];
  const c = new THREE.Color();
  for (const points of [way, entry])
    for (let i = 1; i < points.length; i++) {
      const [x, z] = points[i - 1],
        dx = points[i][0] - x,
        dz = points[i][1] - z;
      const len = Math.hypot(dx, dz);
      const density = 13 + 9 * Math.sin(0.91 * x - z);
      for (let j = 0; j < len * density; j++) {
        const t = random(),
          side = (random() < 0.5 ? -1 : 1) * (0.69 + 0.06 * random() - 0.24 * random() ** 3);
        const a = x + dx * t + (side * dz) / len,
          b = z + dz * t - (side * dx) / len;
        const leaf = random() < 0.34;
        const r = (leaf ? 0.039 : 0.013) * (0.52 + random()),
          theta = random() * Math.PI * 2;
        const u = r * Math.cos(theta),
          v = r * Math.sin(theta);
        const start = vertices.length / 3;
        const y = (points === entry ? 0.902 : 0.9) + 0.001;
        c.setHex(leaf ? [0x895625, 0xb28837, 0x655427, 0x828638][Math.floor(4 * random())] : 0x514235).multiplyScalar(0.62 + random());
        for (let k = 0; k < 5; k++) {
          const f = k * 0.5 - 1;
          const w = (1 - f * f) * 0.41 + 0.021;
          for (const edge of [-1, 0, 1]) {
            vertices.push(a + u * f - v * w * edge, y + r * (0.09 * f * f + 0.15 * w * Math.abs(edge)), b + v * f + u * w * edge);
            colours.push(
              ...c
                .clone()
                .multiplyScalar(edge === 0 ? 0.73 : 1)
                .toArray(),
            );
          }
          if (k)
            for (let l = 0; l < 2; l++) {
              const n = start + k * 3 + l;
              indices.push(n - 3, n - 2, n, n, n - 2, n + 1);
            }
        }
      }
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.97, side: THREE.DoubleSide }));
  m.castShadow = m.receiveShadow = true;
  group.add(m);
}
