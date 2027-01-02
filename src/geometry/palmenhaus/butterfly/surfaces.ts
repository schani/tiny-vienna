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
    const r = side / Math.hypot(c - a, d - b);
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
    map.repeat.set(1.6, 1.6);
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, map, roughness: 0.95 }));
    m.name = name;
    m.rotation.x = -Math.PI / 2;
    m.position.y = y;
    m.receiveShadow = true;
    group.add(m);
  };
  surface(trail, 0.9, 0x916c55, 'Kies', 218);
  surface([approach, strip(-61.12), strip(-43.9)], 0.902, 0x8e6b52, 'Zugänge', 210);
  const bed = new THREE.Shape(
    [
      [-69.15, 9.8],
      [-32.8, 9.8],
      [-32.8, -2.6],
      [-69.15, -2.6],
    ].map(([x, z]) => new THREE.Vector2(x, z)),
  );
  bed.holes.push(new THREE.Path(pool.map(([x, z]) => new THREE.Vector2(x, -z))));
  surface(bed, 0.895, 0x604733, 'Humus', 196);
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
  for (let i = 0; i < 25; i++) {
    const z = -5.29 + i * 0.024,
      k = position.length / 3,
      speed = 0.67 + 0.046 * Math.cos(i * 1.36);
    for (let j = 0; j <= 12; j++) {
      const t = j / 12;
      for (const side of [-1, 1]) {
        position.push(-54.36 + speed * t, 3.39 - 2.57 * t * t, z + side * 0.013 * (1 - 0.24 * t * t) + 0.007 * Math.sin(7 * t + i));
        uv.push((i + side * 0.5) / 25, t);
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
    color: 0xb8ccbf,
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
      float glint = smoothstep(.61,.85,strand)*(.32+.68*vFall);
      diffuseColor.a = .095 + .13*strand + .51*glint + .48*mist;
      normal = normalize(normal + vec3(.47*(strand-.5),.19*(gNoise(flowFall.yx*1.7)-.5),0.));
      totalEmissiveRadiance += vec3(.36,.4,.39)*(glint + .66*mist);
      `,
      );
  };
  const falls = new THREE.Mesh(geo, sheet);
  falls.name = 'Wasserfall';
  group.add(falls);
}
