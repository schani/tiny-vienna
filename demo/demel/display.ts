import * as T from 'three';
import { batches, brass, print, type Point } from './objects';

// Trace the outline of the original turned cups. UVs are height and azimuth,
// matching the cylindrical captures in bake/capture.h.
function shell(index: number) {
  const profile = [
    [0, 0.222],
    [0.01, 0.224],
    [0.04, 0.224],
    [0.045, 0.219],
    [0.05, 0.224],
    [0.087, 0.224],
    [0.098, 0.207],
    [0.11, 0.2],
    [0.135, 0.155],
    [0.16, 0.126],
    [0.2, 0.108],
    [0.245, 0.102],
    [0.31, 0.111],
    [0.35, 0.129],
    [0.41, 0.18],
    [0.49, 0.224],
    [0.55, 0.24],
    [0.62, 0.25],
    [0.68, 0.257],
    [0.694, 0.26],
    [0.699, 0.26],
    [0.7, 0.246],
  ];
  for (let i = 0; i <= 25; i++) {
    const f = Math.sin(-0.16 + (i * (Math.PI / 2 + 0.16)) / 25);
    profile.push([0.77 + 0.43 * f, (0.244 * (1 - 0.19 * f) + (index === 1 ? 0 : 0.011)) * Math.sqrt(1 - f * f)]);
  }
  const pos: number[] = [],
    uv: number[] = [],
    tri: number[] = [];
  const count = 72,
    size = index === 1 ? 1.13 : 0.94;
  profile.forEach(([h, r], j) => {
    for (let k = 0; k <= count; k++) {
      const angle = 2 * Math.PI * (k / count - 0.5) - Math.PI / 2;
      const ripple =
        index !== 1 && h > 0.704
          ? 0.002 * Math.sin(26 * angle + j * 2)
          : h < 0.65
            ? 0.0015 * Math.cos(32 * angle)
            : 0;
      const radius = size * (r + ripple);
      pos.push(
        2.05 + 0.815 * (index - 1) + radius * Math.cos(angle),
        0.71 + h * size,
        -0.42 - radius * Math.sin(angle),
      );
      uv.push((index + 0.001 + (0.998 * k) / count) / 3, 0.001 + (0.998 * h) / 1.2);
      if (j && k) {
        const i = j * (count + 1) + k;
        tri.push(i - count - 2, i - count - 1, i, i - count - 2, i, i - 1);
      }
    }
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(tri);
  g.computeVertexNormals();
  return g;
}
export function displays(scene: T.Scene, evening: { value: number }, reflectedStreet: { value: T.Texture | null }) {
  const root = new T.Group();
  scene.add(root);
  const { add, ball, box, rod, finish } = batches(root);
  let seed = 937;
  const rnd = () => ((seed = Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const eggs = { value: null as T.Texture | null };
  const m = new T.ShaderMaterial({
    uniforms: { eggs, evening, reflectedStreet },
    side: T.DoubleSide,
    vertexShader: `varying vec3 p,n;varying vec2 at;void main(){p=position;n=normal;at=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader: `uniform sampler2D eggs, reflectedStreet; uniform float evening; varying vec3 p,n;varying vec2 at;
   void main(){
    vec3 col=texture(eggs,at).rgb;
    vec3 normal=normalize(n),eye=normalize(cameraPosition-p);
    vec3 reflected=reflect(-eye,normal);
    float front=smoothstep(-.1,.3,reflected.z);
    float h=at.y*1.2;
    float chocolate=step(1./3.,at.x)*step(at.x,2./3.)*step(.7,h);
    float gold=1.-step(.7,h);
    float glaze=pow(max(0.,dot(reflected,normalize(vec3(-.44,.62,1.)))),85.);
    float strip=exp(-pow(abs(reflected.x-.51)*8.,2.))*smoothstep(-.42,.3,reflected.y);
    float edge=abs(dot(eye,normal));
    col=clamp((col-.245)*1.085+.225,0.,1.);
    col*=mix(.77,1.,pow(edge,.62));
    col*=mix(vec3(1.),vec3(.93,.775,.685),gold);
    float sugar=(1.-gold)*(1.-chocolate);
    col=mix(col,clamp((col-.49)*1.34+.495,0.,1.),sugar);
    float cocoa=chocolate*smoothstep(-.03,.09,col.r-col.b);
    col=mix(col,pow(col,vec3(1.96,2.12,2.13))*vec3(.48,.46,.46),cocoa);
    vec2 streetUV=(p.xy+13.*reflected.xy/max(.05,reflected.z)+vec2(42,11))/vec2(84,36);
    vec3 houses=textureLod(reflectedStreet,clamp(streetUV,.002,.998),4.6).rgb;
    vec3 glint=front*(houses-.25)*vec3(1.,.97,.88);
    float rib=sin(2.*3.14159*at.x*3.*36.+.5*sin(h*42.));
    col*=1.+gold*(.028*rib-.13-.17*max(0.,-reflected.y));
    col+=glint*(gold*.34+cocoa*.117);
    col*=.73+.27*smoothstep(.0,.14,h);
    col+=vec3(1.,.9,.67)*front*((.066+.46*chocolate)*glaze+strip*(.164*gold+.19*chocolate));
    col+=vec3(.174,.153,.106)*gold*evening;
    col+=evening*sugar*vec3(.062,.052,.042);
    gl_FragColor=vec4(col,1.);
   }`,
  });
  for (let i = 0; i < 3; i++) root.add(new T.Mesh(shell(i), m));
  const white = '#fff4dc',
    brown = '#50291d',
    cream = '#e6cc93',
    green = '#607033',
    pink = '#cd7296',
    blue = '#396786';
  const sweets = ['#e3b257', '#ab3a52', pink, blue, white, '#c77f4c', '#c7cb96'];
  // Grass and moss at the perimeter of the Easter window.
  box('#393223', 2.05, 0.644, -0.421, 2.58, 0.108, 0.842);
  const cover = new T.MeshStandardMaterial({ color: '#475121', roughness: 0.87 });
  cover.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 point;\n' +
      shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\npoint=position;');
    shader.fragmentShader =
      'varying vec3 point;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
      float d=length(vec2(mod(point.x-2.05+.4075,.815)-.4075,point.z+.42));
      diffuseColor.rgb*=.2+.8*smoothstep(.19,.342,d);
      diffuseColor.rgb*=.87+.13*sin(point.x*431.)*sin(point.z*472.);`,
      );
  };
  box(cover, 2.05, 0.7, -0.42, 2.57, 0.018, 0.824);
  for (let k = 0; k < 1150; k++) {
    const x = 0.78 + rnd() * 2.54,
      z = -0.065 + 0.047 * rnd(),
      h = 0.008 + rnd() * 0.041;
    const material = [green, '#89943b', '#363a19'][k % 3];
    const g = new T.BufferGeometry().setFromPoints([
      new T.Vector3(x, 0.706, z),
      new T.Vector3(x + 0.006, 0.707, z),
      new T.Vector3(x + 0.014 * rnd(), 0.71 + h, z + 0.008),
    ]);
    g.computeVertexNormals();
    g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2));
    add(g, material);
  }
  for (let i = 0; i < 11; i++) {
    const p: Point = [0.898 + 0.229 * i, 0.719, -0.121 - rnd() * 0.065],
      r = 0.061 + rnd() * 0.027;
    ball(sweets[(i + 2) % 7], p, r, r * 0.8, r);
    for (let k = 0; k < 43; k++) {
      const a = k * 2.4,
        f = k / 43,
        l = r * Math.sqrt(1 - f * f);
      const q: Point = [p[0] + l * Math.cos(a), p[1] + r * f * 0.8, p[2] + l * Math.sin(a)];
      ball(k % 5 ? sweets[(i + 2) % 7] : cream, q, 0.013, 0.011, 0.012, 6);
    }
  }
  for (let i = 0; i < 13; i++) {
    const x = 0.892 + i * 0.194 + rnd() * 0.041,
      y = 2.116 + 0.295 * Math.sin(i * 2.5) + (i > 4 && i < 9 ? 0.24 : 0),
      z = -0.36 - rnd() * 0.22;
    const side = i % 3 ? -1 : 1;
    rod(cream, [x, y, z], [x, 3.13, z], 0.00075, 3);
    for (let k = 0; k < 16; k++) {
      const a = k * 2.4,
        b = a + 2.1;
      rod(
        k % 3 ? cream : white,
        [x + 0.055 * Math.cos(a), y + 0.021 * rnd(), z + 0.055 * Math.sin(a)],
        [x + 0.055 * Math.cos(b), y + 0.021 * rnd(), z + 0.055 * Math.sin(b)],
        0.0018,
        4,
      );
    }
    ball(white, [x, y + 0.036, z], 0.041, 0.031, 0.029);
    ball(white, [x + 0.018 * side, y + 0.068, z], 0.021);
    ball('#231417', [x + 0.031 * side, y + 0.071, z + 0.016], 0.0035);
    ball('#e27823', [x + 0.039 * side, y + 0.065, z], 0.011, 0.005, 0.005);
    for (let k = 0; k < 9; k++) {
      const feather = [pink, blue, '#e6c849', '#96242b', '#f68e52'][i % 5];
      rod(
        k % 3 ? feather : white,
        [x - side * 0.019, y + 0.036, z],
        [x - side * (0.04 + rnd() * 0.027), y + 0.08 + rnd() * 0.043, z + rnd() * 0.02],
        0.0035,
        5,
      );
    }
  }
  // Folded, tied silk along the window reveals.
  const cloth = new T.MeshStandardMaterial({ color: '#e8d9b6', roughness: 0.93, side: T.DoubleSide });
  for (const s of [-1, 1]) {
    const g = new T.PlaneGeometry(1, 1, 48, 20),
      p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) + 0.5,
        v = p.getY(i) + 0.5;
      p.setXYZ(
        i,
        2.05 + s * (1.345 - u * (0.1 + 0.67 * Math.abs(v - 0.13) ** 1.22)),
        0.686 + 2.61 * v,
        -0.821 + 0.065 * Math.sin(42 * u + v * 1.7) + 0.018 * Math.cos(96 * u),
      );
    }
    g.computeVertexNormals();
    add(g, cloth);
    ball('#883250', [2.05 + s * 1.244, 1.027, -0.79], 0.146, 0.024, 0.11);
  }
  // A low display of pastries and wrapped chocolate at the second opening.
  box(brown, -2.85, 0.682, -0.33, 1.465, 0.082, 0.67, 0.007);
  box('#dbc7ab', -2.85, 0.738, -0.33, 1.465, 0.033, 0.66, 0.006);
  for (let i = 0; i < 3; i++) {
    const x = -3.309 + 0.457 * i,
      z = i === 1 ? -0.407 : -0.297,
      h = i === 1 ? 1.037 : 0.886;
    rod(brass, [x, 0.753, z], [x, h, z], 0.019, 14);
    ball(brass, [x, 0.769, z], 0.101, 0.018, 0.101, 22);
    ball(white, [x, h, z], 0.188, 0.022, 0.188, 28);
    const r = i === 1 ? 0.134 : 0.119;
    const icing = new T.MeshStandardMaterial({
      color: ['#ef9ba8', '#481809', '#e8b85d'][i],
      roughness: i === 1 ? 0.155 : 0.31,
    });
    add(new T.CylinderGeometry(r, r, 0.103, 56).translate(x, h + 0.073, z), icing);
    const rim = (y: number, radius: number, w: number, mat: T.Material | string) =>
      add(new T.TorusGeometry(radius, w, 6, 64).rotateX(Math.PI / 2).translate(x, h + y, z), mat);
    rim(0.122, r - 0.003, 0.006, icing);
    rim(0.027, r, 0.004, cream);
    rim(0.013, 0.163, 0.0021, brass);
    // Icing swirls, dark chocolate curls and a sliced almond border.
    if (i === 0) {
      for (let j = 0; j < 33; j++) {
        const a = (j * Math.PI * 2) / 33;
        ball(white, [x + r * 0.94 * Math.cos(a), h + 0.13, z + r * 0.94 * Math.sin(a)], 0.007, 0.011, 0.007, 7);
      }
      for (let j = 0; j < 11; j++) {
        const a = j * 2.4,
          l = Math.sqrt(j) * 0.021;
        const cx = x + l * Math.cos(a),
          cz = z + l * Math.sin(a);
        for (let k = 0; k < 7; k++) {
          const t = k * 2.4;
          ball(
            k % 2 ? '#ab3a52' : pink,
            [cx + 0.011 * Math.cos(t), h + 0.137 + k * 0.002, cz + 0.011 * Math.sin(t)],
            0.009,
            0.012,
            0.009,
            6,
          );
        }
      }
    } else if (i === 1) {
      for (let j = 0; j < 14; j++) {
        const a = (j * Math.PI) / 7;
        const cx = x + (r - 0.021) * Math.cos(a),
          cz = z + (r - 0.021) * Math.sin(a);
        add(new T.TorusGeometry(0.013, 0.0043, 6, 14, 4.72).rotateY(-a).translate(cx, h + 0.139, cz), brown);
        ball('#c5914b', [cx, h + 0.152, cz], 0.003);
        rod('#662c16', [x + 0.048 * Math.cos(a), h + 0.126, z + 0.048 * Math.sin(a)], [cx, h + 0.126, cz], 0.0017);
      }
      add(new T.CylinderGeometry(0.044, 0.044, 0.006, 32).translate(x, h + 0.13, z), brown);
      rim(0.134, 0.039, 0.0015, '#bb8952');
    } else {
      for (let j = 0; j < 310; j++) {
        const a = j * 2.4;
        ball(
          j % 2 ? '#c98a42' : '#f6d7a5',
          [x + r * Math.cos(a), h + 0.034 + 0.079 * rnd(), z + r * Math.sin(a)],
          0.006,
          0.009,
          0.005,
          5,
        );
      }
      for (let j = 0; j < 16; j++) {
        const a = (j * Math.PI) / 8;
        const q: Point = [x + Math.cos(a) * (r - 0.021), h + 0.138, z + Math.sin(a) * (r - 0.021)];
        ball(white, q, 0.016, 0.023, 0.016, 10);
        ball('#a72728', [q[0], q[1] + 0.021, q[2]], 0.009, 0.009, 0.009, 8);
      }
    }
    // A soft pool of shadow and the gold rim under the plate.
    ball('#94734f', [x, 0.756, z], 0.126, 0.002, 0.113, 24);
    box(cream, x, 0.799, -0.078, 0.154, 0.09, 0.004);
    print(root, [x, 0.801, -0.075], 0.148, 0.079, (ctx, w, h) => {
      ctx.fillStyle = '#4a2821';
      ctx.font = 'italic ' + h * 0.297 + 'px Georgia';
      ctx.fillText(['Punschtorte', 'Sachertorte', 'Annatorte'][i], w / 2, h * 0.38);
      ctx.font = h * 0.195 + 'px Georgia';
      ctx.fillText('D E M E L', w / 2, h * 0.762);
    });
  }
  finish(false);
  return { root, eggs };
}
