import * as T from 'three';
import '../../src/render/shading';
import { roomMaterial, roomOf } from '../../src/geometry/shopRooms';
import { batches, brass, planters, print, type Point } from './objects';
import stone from './maps/granite.webp';
import plaster from './maps/plaster.webp';
import timber from './maps/wood.webp';

export const openings = [
  { x: -2.85, w: 1.48, lo: 0.66, hi: 3.08, seed: 3 },
  { x: -0.82, w: 1.5, lo: 0.06, hi: 3.08, seed: 4 },
  { x: 2.05, w: 2.6, lo: 0.66, hi: 3.08, seed: 5 },
];

function surface(url: string, tone: string, kind: 'wall' | 'wood' | 'floor') {
  const tex = new T.TextureLoader().load(url);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.anisotropy = 4;
  const mat = new T.MeshStandardMaterial({ color: tone, roughness: kind === 'wood' ? 0.34 : 0.78 });
  mat.customProgramCacheKey = () => kind;
  mat.onBeforeCompile = (s) => {
    s.uniforms.surface = { value: tex };
    s.vertexShader =
      'varying vec3 site;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nsite=position;');
    const floor = `
    vec2 q=site.xz*vec2(2.04,3.92);
    q.x+=floor(q.y)*.5;
    vec3 scan=texture(surface,site.xz*.72).rgb;
    vec2 e=(.5-abs(fract(q)-.5))*vec2(1.,.53);
    float width=max(.005,fwidth(q.x)*.52);
    float seam=smoothstep(.004-width,.006+width,min(e.x,e.y)+.009*(scan.r-.5));
    float change=texture(surface,floor(q)*.136).g-.5;
    diffuseColor.rgb*=pow(scan*2.,vec3(1.27))*(1.+change*1.43)*(.34+seam*.66);
    diffuseColor.rgb*=.49+.51*smoothstep(.24,.92,site.z);
    diffuseColor.rgb*=.75+.25*smoothstep(.75,2.1,site.z);
    float dist=min(min(abs(site.x+3.989),abs(site.x-.345)),abs(site.x-3.84));
    diffuseColor.rgb*=.34+.66*smoothstep(.17,.58,max(dist,abs(site.z-.665)));`;
    const wall = `
    vec2 q=site.xy+site.z*vec2(.7,.6);
    diffuseColor.rgb*=.82+.36*texture(surface,q*.67).rgb;
    diffuseColor.rgb*=.51+.49*smoothstep(.01,.318,site.z);
    diffuseColor.rgb*=.72+.28*smoothstep(.0,.29,site.y);
    diffuseColor.rgb*=.64+.36*smoothstep(2.38,3.68,abs(site.y-3.47)+2.38);`;
    const wood = `
    diffuseColor.rgb*=.37+1.23*texture(surface,(site.xy+site.z)*vec2(1.82,.48)).rgb;`;
    s.fragmentShader =
      'varying vec3 site;uniform sampler2D surface;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        '#include <color_fragment>\n' + (kind === 'floor' ? floor : kind === 'wall' ? wall : wood),
      );
  };
  return mat;
}
export function front(scene: T.Scene, material: T.ShaderMaterial, glass: T.ShaderMaterial) {
  const old = roomMaterial();
  const portals: T.Mesh<T.BufferGeometry, T.Material>[] = [];
  const skin = new T.Group();
  const facade = new T.Group();
  scene.add(skin, facade);
  const { box, rod, ball, finish } = batches(facade);
  const wall = surface(plaster, '#f6efe2', 'wall'),
    granite = surface(stone, '#afa89e', 'floor'),
    wood = surface(timber, '#41231a', 'wood');
  const iron = '#211e1c',
    base = '#a39a8e',
    black = '#171614',
    copper = '#75522f';
  const lettering: T.MeshBasicMaterial[] = [];
  for (const { x, w, lo, hi, seed } of openings) {
    const height = hi - lo,
      door = lo < 0.1;
    const plane = new T.PlaneGeometry(w, height).translate(x, (hi + lo) / 2, 0);
    const dice = Math.sin(seed * 12.9898) * 43758.5453;
    const type = roomOf(
      'sweets',
      w,
      height,
      0,
      lo,
      { from: x - w / 2, width: w, seed: dice - Math.floor(dice) },
      [0, w],
      door,
    );
    for (const [attr, values] of [
      ['aShop', type.shop],
      ['aRoom', type.room],
      ['color', new T.Color('#2b2724').toArray()],
    ] as const)
      plane.setAttribute(attr, new T.Float32BufferAttribute(Array(4).fill(values).flat(), values.length));
    const mesh = new T.Mesh<T.BufferGeometry, T.Material>(plane, material);
    mesh.renderOrder = -10;
    portals.push(mesh);
    scene.add(mesh);
    const light = new T.Mesh(plane, glass);
    light.position.z = 0.007;
    light.renderOrder = 1;
    skin.add(light);
    // Recess, polished timber, brass fillet and glazing beads.
    for (const sign of [-1, 1]) {
      const a = x + (sign * w) / 2;
      box(wood, a, (hi + lo) / 2, 0.054, 0.115, height + 0.05, 0.19, 0.009);
      box(wood, a - sign * 0.045, (hi + lo) / 2, 0.028, 0.068, height, 0.089, 0.004);
      box(brass, a - sign * 0.071, (hi + lo) / 2, 0.078, 0.009, height, 0.009);
      box(wood, a + sign * 0.062, (hi + lo) / 2, 0.134, 0.05, height + 0.06, 0.097, 0.007);
    }
    for (const y of [lo, hi]) box(wood, x, y, 0.071, w + 0.11, 0.109, 0.175, 0.009);
    if (!door) {
      box(base, x, lo - 0.103, 0.178, w + 0.36, 0.192, 0.439, 0.014);
      box('#c7c0b6', x, lo - 0.062, 0.211, w + 0.37, 0.052, 0.452, 0.009);
      box(base, x, 0.24, 0.135, w + 0.13, 0.54, 0.37, 0.003);
    } else {
      box(wood, x + 0.366, 1.27, 0.073, 0.075, 2.43, 0.139, 0.005);
      box(wood, x, 2.52, 0.076, w, 0.119, 0.146, 0.005);
      box(wood, x, 0.185, 0.087, w, 0.311, 0.132, 0.01);
      for (const s of [-1, 1]) {
        box(copper, x + 0.366 + s * 0.081, 1.12, 0.125, 0.057, 0.57, 0.022);
        for (const h of [0.943, 1.297])
          rod(brass, [x + 0.366 + s * 0.081, h, 0.12], [x + 0.366 + s * 0.081, h, 0.24], 0.017);
        rod(brass, [x + 0.366 + s * 0.081, 0.915, 0.24], [x + 0.366 + s * 0.081, 1.324, 0.24], 0.021, 16);
      }
      box(base, x, 0.026, 0.186, w + 0.12, 0.075, 0.463, 0.008);
    }
    // Curved ironwork above the plate glass.
    for (let i = 0; i < Math.round(w / 0.29); i++) {
      const span = (w - 0.1) / Math.round(w / 0.29),
        a = x - w / 2 + 0.05 + span * i;
      for (let j = 0; j < 12; j++) {
        const q = (k: number): Point => [
          a + span * (0.5 - 0.5 * Math.cos((k * Math.PI) / 12)),
          3.02 - 0.122 * Math.sin((k * Math.PI) / 12),
          0.107,
        ];
        rod(copper, q(j), q(j + 1), 0.007);
      }
    }
    box(black, x, 3.196, 0.11, w + 0.2, 0.23, 0.29);
    box(brass, x, 3.106, 0.261, w + 0.19, 0.009, 0.012);
  }
  let edge = -16;
  for (const { x, w } of [...openings, { x: 16, w: 0 }]) {
    const end = x - w / 2 - 0.061;
    const mid = (edge + end) / 2,
      width = end - edge;
    box(wall, mid, 1.91, 0.135, width, 2.929, 0.284, 0);
    box(base, mid, 0.241, 0.166, width, 0.48, 0.323);
    for (let i = 0; i < 7; i++) {
      box(wall, mid, 0.674 + 0.415 * i, 0.285, width, 0.399, 0.094, 0.009);
      box('#bbaf9d', mid, 0.473 + 0.415 * i, 0.281, width, 0.014, 0.023, 0);
    }
    edge = x + w / 2 + 0.061;
  }
  box(wall, 0, 3.859, 0.158, 32, 1.101, 0.32);
  box('#f4ecdb', 0, 4.396, 0.295, 32, 0.147, 0.265, 0.016);
  box('#d2c9bb', 0, 4.505, 0.32, 32, 0.082, 0.32, 0.012);
  box(black, 0, 3.785, 0.351, 9.04, 0.586, 0.108, 0.014);
  for (const y of [3.517, 4.052]) box(brass, 0, y, 0.408, 8.963, 0.009, 0.01);
  lettering.push(
    print(facade, [0, 3.803, 0.413], 8.52, 0.391, (c, w, h) => {
      const grad = c.createLinearGradient(0, 0, 0, h);
      for (const [y, t] of [
        [0, '#ae7a38'],
        [0.27, '#fff1ab'],
        [0.5, '#d19040'],
        [0.8, '#fbe29c'],
        [1, '#cc9747'],
      ] as const)
        grad.addColorStop(y, t);
      c.fillStyle = grad;
      c.font = 'bold ' + h * 0.737 + 'px Georgia,serif';
      c.letterSpacing = '5px';
      c.fillText('CH. DEMEL’S SÖHNE   K.u.K. HOFZUCKERBÄCKER', w / 2, h * 0.527, w * 0.974);
    }),
  );
  // Upper storey and windows continue above the canopy.
  box(wall, 0, 7.91, 0.115, 32, 6.845, 0.338);
  for (let j = -5; j <= 5; j++) {
    const x = 2.62 * j - 0.15;
    box(wood, x, 5.972, 0.301, 1.468, 2.749, 0.13, 0.012);
    box('#465059', x, 5.976, 0.374, 1.333, 2.587, 0.032);
    box(wood, x, 5.98, 0.417, 0.066, 2.569, 0.067);
    for (const y of [5.58, 6.58]) box(wood, x, y, 0.416, 1.336, 0.067, 0.074);
    for (const a of [-1, 1]) box(wall, x + a * 0.779, 5.98, 0.354, 0.102, 2.874, 0.218, 0.009);
    box(wall, x, 4.62, 0.433, 1.75, 0.107, 0.331, 0.012);
    box(wall, x, 7.362, 0.433, 1.786, 0.146, 0.364, 0.011);
  }
  // Canvas roller and scissor brackets.
  rod(iron, [-4.97, 3.409, 0.509], [4.97, 3.409, 0.509], 0.055);
  for (const x of [-4.05, -1.83, 0.302, 3.81]) {
    box(iron, x, 3.187, 0.405, 0.057, 0.539, 0.152);
    for (let i = 0; i < 3; i++) {
      const a = 0.46 + i * 0.215,
        y = 3.174 - i * 0.089;
      for (const s of [-1, 1])
        rod(iron, [x + s * 0.013, y + s * 0.148, a], [x + s * 0.013, y - s * 0.148 - 0.088, a + 0.217], 0.019);
      ball(copper, [x + 0.016, y - 0.042, a + 0.108], 0.029);
    }
  }
  box('#e5d7c0', 0, 3.263, 0.743, 8.414, 0.035, 0.823, 0.011, 0.436);
  box('#ecdfc9', 0, 2.975, 1.113, 8.419, 0.247, 0.039, 0.012);
  rod(copper, [-4.21, 2.872, 1.138], [4.21, 2.872, 1.138], 0.009);
  for (const x of [-2.86, 0, 2.86])
    lettering.push(
      print(facade, [x, 2.976, 1.137], 1.11, 0.209, (c, w, h) => {
        c.font = h * 0.78 + 'px Georgia';
        c.letterSpacing = '11px';
        c.fillStyle = '#79604a';
        c.fillText('DEMEL', w * 0.5, h * 0.56);
      }),
    );
  // Double-sided projecting oval, with a rolled gilt border.
  const sx = -3.219;
  rod(iron, [sx, 4.837, 0.26], [sx, 4.837, 1.889], 0.029);
  rod(iron, [sx, 4.492, 0.29], [sx, 4.83, 1.201], 0.019);
  for (const z of [0.978, 1.516]) rod(iron, [sx, 4.83, z], [sx, 4.484, z], 0.015);
  ball(black, [sx, 4.19, 1.238], 0.057, 0.412, 0.654, 40);
  for (const sign of [-1, 1])
    lettering.push(
      print(
        facade,
        [sx + 0.059 * sign, 4.19, 1.238],
        1.292,
        0.811,
        (c, w, h) => {
          c.fillStyle = '#e0b667';
          c.strokeStyle = '#c99e51';
          c.lineWidth = 7;
          c.beginPath();
          c.ellipse(w * 0.5, h * 0.5, w * 0.481, h * 0.473, 0, 0, Math.PI * 2);
          c.stroke();
          c.font = 'bold ' + h * 0.205 + 'px Georgia';
          c.fillText('DEMEL', w * 0.5, h * 0.414);
          c.font = h * 0.067 + 'px Georgia';
          c.fillText('K.u.K. HOFZUCKERBÄCKER', w * 0.5, h * 0.598);
          c.fillText('WIEN', w * 0.5, h * 0.742);
          c.font = h * 0.161 + 'px serif';
          c.fillText('♛', w * 0.5, h * 0.211);
        },
        (sign * Math.PI) / 2,
      ),
    );
  box(granite, 0, -0.042, 7, 55, 0.084, 14, 0);
  finish();
  for (const piece of facade.children)
    if (piece instanceof T.Mesh && [wall, granite, wood].includes(piece.material)) piece.castShadow = false;
  planters(facade);
  const sky = new T.HemisphereLight(0xfff6e9, 0xcbc6c0, 1.84);
  const sun = new T.DirectionalLight(0xffefd4, 1.78);
  sun.position.set(-6.8, 9, 5.5);
  sun.target.position.set(0, 1.6, 0);
  const cam = sun.shadow.camera;
  Object.assign(cam, { left: -7, right: 7, top: 6, bottom: -6, near: 0.15, far: 32 });
  cam.updateProjectionMatrix();
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.002;
  sun.shadow.bias = -0.00009;
  const lights = openings.map(({ x }) => {
    const light = new T.PointLight(0xffcc85, 0, 4);
    light.position.set(x, 1.72, 0.806);
    return light;
  });
  scene.add(sun, sun.target, sky, ...lights);
  return {
    skin,
    facade,
    compare(previous: boolean) {
      for (const pane of portals) pane.material = previous ? old : material;
    },
    light(night: boolean) {
      sky.intensity = night ? 0.231 : 1.65;
      sun.intensity = night ? 0.053 : 1.65;
      for (const light of lights) light.intensity = night ? 2.63 : 0;
      old.emissiveIntensity = night ? 1 : 0;
      for (const ink of lettering) ink.color.setScalar(night ? 0.753 : 1);
      scene.background = new T.Color(night ? '#141c2b' : '#dfded9');
    },
  };
}
