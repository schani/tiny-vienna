import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { barFinish, barRim, reflected, oakGrain, patina, upholstery } from './finish';
import { centre, floor, loft, stair } from './plan';

type Finish = 'oak' | 'leather' | 'metal' | 'lacquer' | 'stone' | 'light' | 'glass' | 'opal' | 'linen' | 'top';
const surface: Record<Finish, [number, number]> = {
  oak: [0.48, 0],
  leather: [0.38, 0],
  metal: [0.24, 0.68],
  lacquer: [0.15, 0.18],
  stone: [0.39, 0],
  light: [0.25, 0],
  glass: [0.12, 0.12],
  opal: [0.54, 0],
  linen: [0.81, 0],
  top: [0.081, 0.08],
};
type Batch = { g: T.BufferGeometry; finish: Finish; m: T.Matrix4[]; c: T.Color[] };
export class Kit {
  lift = 0;
  private pivot?: T.Matrix4;
  around(x: number, z: number, angle: number, place: () => void) {
    this.pivot = new T.Matrix4()
      .makeTranslation(x, 0, z)
      .multiply(new T.Matrix4().makeRotationY(angle))
      .multiply(new T.Matrix4().makeTranslation(-x, 0, -z));
    place();
    this.pivot = undefined;
  }
  group = new T.Group();
  night = { value: 0 };
  private batches = new Map<string, Batch>();
  private outside = new Map<string, Batch>();
  private mats = new Map<Finish, T.MeshStandardMaterial>();
  private seed = 197;
  random() {
    this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0;
    return this.seed / 4294967296;
  }
  constructor(private contact: T.DataTexture) {
    this.group.userData.contact = contact;
    this.group.position.set(centre, floor, 0);
    this.group.name = 'Palmenhaus Brasserie';
    this.group.userData.dusk = this.night;
  }
  private material(f: Finish) {
    let mat = this.mats.get(f);
    if (mat) return mat;
    const [roughness, metalness] = surface[f];
    const translucent = f === 'glass' || f === 'opal' || f === 'linen';
    mat = new T.MeshStandardMaterial({
      roughness,
      metalness,
      transparent: translucent,
      opacity: f === 'glass' ? 0.15 : f === 'opal' ? 0.78 : f === 'linen' ? 0.89 : 1,
      depthWrite: !translucent,
    });
    mat.defines = { ...mat.defines, G_CLEAN: '', G_NO_SNOW: '' };
    // Local strip sources follow the counter kick, rail and backlit bottle niches.
    // Keep the sun, environment and shadow maps of the main renderer.
    mat.onBeforeCompile = (s) => {
      s.uniforms.brDusk = this.night;
      const ground = f === 'oak' || f === 'stone';
      if (ground) s.uniforms.brContact = { value: this.contact };
      s.vertexShader =
        'varying vec3 brAt, brEye; varying vec2 brUV; varying float brFace;\n' +
        s.vertexShader.replace(
          '#include <project_vertex>',
          '#include <project_vertex>\n brFace=dot(normalize(transformedNormal),normalize(mat3(modelViewMatrix)*vec3(0.,.43,1.))); brUV=uv; brAt=(instanceMatrix*vec4(transformed,1.)).xyz; brEye=transpose(mat3(modelMatrix))*(cameraPosition-modelMatrix[3].xyz);',
        );
      s.fragmentShader =
        (ground ? 'uniform sampler2D brContact;\n' : '') +
        'varying vec3 brAt, brEye; varying vec2 brUV; varying float brFace; uniform float brDusk;\n' +
        s.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
        vec3 q = brAt;
        float brEnd = max(abs(q.x)-8.45,0.);
        vec2 strip = vec2(q.z+5.79,brEnd);
        float bar = 1./(1.+6.*dot(strip,strip)+5.*pow(abs(q.y-.61),2.));
        vec2 back = vec2(q.z+8.27,brEnd);
        float shelf = 1./(1.+4.*dot(back,back)+1.7*pow(abs(q.y-1.8),2.));
        // No fitting above the centre door. The upper tables have
        // their own two higher pendants over the mezzanine.
        float brLampX=clamp(floor(abs(q.x)/3.75+.5),1.,4.)*3.75;
        vec2 lamp=vec2(abs(q.x)-brLampX,abs(q.z-1.57)-1.88);
        float brDown=3.0+step(10.54,q.x)*step(1.57,q.z)*2.89-q.y;
        float brOn=smoothstep(.045,.29,brDusk);
        float brBeam=max(.08,.44*brDown);
        float pool=smoothstep(-.1,.12,brDown)/(1.+dot(lamp,lamp)/(brBeam*brBeam));
        // Light reflected from limestone in the sun, then local fittings at dusk.
        float brBounce=.017*(1.-brDusk)*smoothstep(-8.,3.,q.z);
        float brWarm=(.09+brDusk)*(.47*bar+.20*shelf)+(.014+.44*brOn)*pool;
        outgoingLight+=diffuseColor.rgb*(vec3(1.,.81,.58)*brBounce+
          vec3(1.,.72,.52)*brWarm*(1.-.62*metalnessFactor));
        ${
          f === 'oak' || f === 'leather' || f === 'metal'
            ? `
          // The low furniture receives little of the vault on its inward
          // side. Keep direct sun on the seat and shoulder of the back.
          float brHeight=q.y-(q.x>${stair.left} && q.z>${stair.end}?${loft}:0.);
          if(brHeight>.001 && brHeight<1.08 && q.z> -4.8){
            float brOpen=smoothstep(-.66,.94,brFace);
            float brAmbient=mix(.12,.86,brOpen)*mix(.48,1.,smoothstep(.09,.56,brHeight));
            vec3 brLit=reflectedLight.directDiffuse+reflectedLight.directSpecular;
            outgoingLight=mix(outgoingLight,min(outgoingLight,brLit)+max(vec3(0.),outgoingLight-brLit)*brAmbient,1.-brDusk);
          }`
            : ''
        }
        ${
          f === 'glass' || f === 'metal'
            ? `
          if(dot(lamp,lamp)<.068 && abs(brDown)<.25){
            outgoingLight+=vec3(1.,.64,.27)*brOn*${f === 'glass' ? '1.47' : '.32'};
            ${f === 'glass' ? 'diffuseColor.a+=.32*brOn;' : ''}
          }`
            : ''
        }
        ${f === 'linen' ? 'outgoingLight+=diffuseColor.rgb*vec3(.37,.33,.26)*(1.-brDusk);' : ''}
        ${f === 'light' ? 'outgoingLight=diffuseColor.rgb*mix(.47,1.1,brDusk)*mix(1.,.078,step(8.3,-q.z))*(1.+step(-1.,q.z)*2.6*brOn);' : ''}
        ${f === 'oak' ? oakGrain : f === 'stone' ? patina : f === 'top' ? reflected : f === 'leather' ? upholstery : ''}
        ${f === 'oak' || f === 'lacquer' ? barFinish : ''}
        ${
          f === 'glass'
            ? `
          if(q.z < -5.95 && q.z> -6.62 && q.y>1.11 && q.y<1.76){
            float glint=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
            outgoingLight+=vec3(.82,.71,.52)*brDusk*(.18+glint);
            diffuseColor.a=.33;
          }`
            : ''
        }
        ${f === 'metal' || f === 'glass' ? barRim : ''}
        ${f === 'lacquer' ? 'if(q.z < -7.97 && q.y>1.12 && q.y<2.5) outgoingLight+=diffuseColor.rgb*vec3(.77,.68,.49)*(.12+brDusk);' : ''}
        ${f === 'oak' ? 'if(q.z < -8.18 && q.y>2.6 && abs(q.x)<8.52) outgoingLight+=diffuseColor.rgb*vec3(.16,.127,.078)*brDusk;' : ''}
        ${
          ground
            ? `
          // The closed space beneath the mezzanine sees the deck's broad
          // shadow only. Furniture contact belongs on its top surface.
          if(abs(q.y)<.007 || abs(q.y-${loft})<.024){
            float brAO=texture2D(brContact,(q.xz+vec2(16.,10.))/vec2(32.,16.)).r;
            float brDeck=smoothstep(${stair.left - 0.28},${stair.left + 0.09},q.x)*smoothstep(${stair.end - 0.28},${stair.end + 0.09},q.z);
            outgoingLight*=mix(brAO,.36,brDeck*step(q.y,.007));
          }`
            : ''
        }
        #include <opaque_fragment>`,
        );
    };
    mat.customProgramCacheKey = () => 'br' + f;
    this.mats.set(f, mat);
    return mat;
  }
  private add(
    key: string,
    make: () => T.BufferGeometry,
    f: Finish,
    color: number,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    q?: T.Quaternion,
  ) {
    const id = key + f;
    let b = this.batches.get(id);
    if (!b) {
      b = { g: make(), finish: f, m: [], c: [] };
      this.batches.set(id, b);
    }
    const m = new T.Matrix4();
    if (q) m.makeRotationFromQuaternion(q);
    m.scale(new T.Vector3(w, h, d)).setPosition(x, y + this.lift, z);
    if (this.pivot) m.premultiply(this.pivot);
    b.m.push(m);
    b.c.push(
      new T.Color(color).multiplyScalar(f === 'stone' ? 0.977 + 0.037 * this.random() : 0.926 + 0.115 * this.random()),
    );
    // Beyond the terrace the bevels, ledges and small place settings fall
    // below pixel size. Reuse the exact poses, pigments and lamp locations.
    if (key.startsWith('slab') || key.startsWith('hoop') || key === 'bottle') return;
    const round = key === 'rod' || key.startsWith('c');
    let matrix = m;
    if (round) {
      if ((w < 0.019 && h < 1) || (w < 0.045 && h < 0.305 && f !== 'light')) return;
      if (key !== 'rod') {
        const radius = Number(key.slice(1, key.indexOf('/')));
        if (radius > 1) matrix = m.clone().scale(new T.Vector3(radius, 1, radius));
      }
    } else {
      if (key !== 'plain') {
        const [width, height, depth] = key.split('/').map(Number);
        w = width;
        h = height;
        d = depth;
        matrix = m.clone().scale(new T.Vector3(w, h, d));
      }
      if (Math.max(w, h, d) < 0.255) return;
    }
    const idFar = (round ? 'round' : 'box') + f;
    let far = this.outside.get(idFar);
    if (!far) {
      far = { finish: f, g: round ? new T.CylinderGeometry(1, 1, 1, 7) : new T.BoxGeometry(), m: [], c: [] };
      this.outside.set(idFar, far);
    }
    far.m.push(matrix);
    far.c.push(w > 31 && h < 0.1 && y < 0 ? new T.Color(0xdac7ad) : b.c[b.c.length - 1]);
  }
  box(f: Finish, c: number, x: number, y: number, z: number, w: number, h: number, d: number, r = 0) {
    // Bevel in physical units to avoid stretching a chair's radius along its length.
    const k = r ? [w, h, d, r].join('/') : 'plain';
    this.add(
      k,
      () => (r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry()),
      f,
      c,
      x,
      y,
      z,
      r ? 1 : w,
      r ? 1 : h,
      r ? 1 : d,
    );
  }
  hoop(c: number, x: number, y: number, z: number, r: number) {
    const n = r < 0.12 ? 16 : r < 0.26 ? 24 : 32;
    this.add('hoop' + n, () => new T.TorusGeometry(1, 0.024, 4, n).rotateX(Math.PI / 2), 'metal', c, x, y, z, r, r, r);
  }
  // The bottle rests on a shelf and the foil closes the neck. A single
  // turned profile omits the invisible discs between body, shoulder and neck.
  bottle(c: number, x: number, y: number, z: number, h: number) {
    this.add(
      'bottle',
      () =>
        new T.LatheGeometry(
          [new T.Vector2(0.036, 0), new T.Vector2(0.036, 0.69), new T.Vector2(0.015, 0.8), new T.Vector2(0.015, 1)],
          8,
        ),
      'lacquer',
      c,
      x,
      y,
      z,
      1,
      h,
      1,
    );
  }
  tile(i: number, j: number) {
    // Diamond course, cut to half stones at the perimeter. The staggered
    // rows terminate on the midpoints of each corner pair.
    const dx = 31.7 / 54,
      dz = 14.89 / 26;
    const left = i === 0,
      right = i === 54,
      near = j === 26,
      far = j === 0;
    const x = -15.85 + i * dx,
      z = -9.8 + j * dz;
    // Only the top and the four chamfers can be seen above the mortar bed.
    this.add(
      'slab' + [left, right, near, far].map(Number).join(''),
      () => {
        const points: number[] = [],
          indices: number[] = [];
        const corners = [
          [0, 1],
          [1, 0],
          [0, -1],
          [-1, 0],
        ].filter(([a, b]) => !((left && a < 0) || (right && a > 0) || (near && b > 0) || (far && b < 0)));
        const n = corners.length;
        for (const r of [0.001, 0.004]) for (const [a, b] of corners) points.push(a * (dx - r), r - 0.004, b * (dz - r));
        for (let a = 1; a < n - 1; a++) indices.push(n, n + a, n + a + 1);
        for (let a = 0; a < n; a++) {
          const b = (a + 1) % n;
          indices.push(a, b, n + b, a, n + b, n + a);
        }
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(points, 3));
        g.setIndex(indices);
        const slab = g.toNonIndexed();
        slab.computeVertexNormals();
        return slab;
      },
      'stone',
      [0xdcc9ae, 0xe3d1b9, 0xd1bea5, 0xdfceb6, 0xdcc8b2, 0xe2d0b8][Math.floor(this.random() * 6)],
      x,
      0,
      z,
      1,
      1,
      1,
    );
  }
  cyl(f: Finish, c: number, x: number, y: number, z: number, r: number, h: number, taper = 1, n = 12) {
    this.add('c' + taper + '/' + n, () => capped(taper, n), f, c, x, y, z, r, h, r);
  }
  rod(
    f: Finish,
    c: number,
    x: number,
    y: number,
    z: number,
    X: number,
    Y: number,
    Z: number,
    r: number,
    taper = 1,
    n = 6,
  ) {
    const v = new T.Vector3(X - x, Y - y, Z - z),
      h = v.length();
    this.add(
      taper === 1 && n === 6 ? 'rod' : 'c' + taper + '/' + n,
      () => capped(taper, n),
      f,
      c,
      (x + X) / 2,
      (y + Y) / 2,
      (z + Z) / 2,
      r,
      h,
      r,
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()),
    );
  }
  async finish() {
    let t = performance.now();
    const near = new T.Group(),
      far = new T.Group();
    if (this.group.children.length) near.add(...this.group.children.slice());
    this.group.add(near, far);
    far.visible = false;
    for (const batches of [this.batches, this.outside])
      for (const b of batches.values()) {
        const mesh = new T.InstancedMesh(b.g, this.material(b.finish), b.m.length);
        b.m.forEach((m, i) => {
          mesh.setMatrixAt(i, m);
          mesh.setColorAt(i, b.c[i]);
        });
        mesh.castShadow = b.finish !== 'glass' && b.finish !== 'light' && b.finish !== 'linen';
        mesh.receiveShadow = true;
        (batches === this.batches ? near : far).add(mesh);
        if (performance.now() - t > 4) {
          await pause();
          t = performance.now();
        }
      }
    return this.group;
  }
}
export const pause = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

// Close the ends with perimeter fans. The centre vertices otherwise add
// four triangles per fitting at identical positions and with flat normals.
function capped(taper: number, n: number) {
  const g = new T.CylinderGeometry(taper, 1, 1, n);
  const index = Array.from(g.index!.array.slice(0, n * 6));
  for (const top of [true, false]) {
    const start = 2 * (n + 1) + n + (top ? 0 : 2 * n + 1);
    for (let i = 1; i < n - 1; i++) {
      if (top) index.push(start, start + i, start + i + 1);
      else index.push(start, start + i + 1, start + i);
    }
  }
  g.clearGroups();
  g.setIndex(index);
  return g;
}
