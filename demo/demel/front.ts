import * as T from 'three';
import { Part } from '../../src/geometry/heroes/iconicKit';
import { ground14 } from '../../src/geometry/fronts/streets/kohlmarktPieces';
import { roomMaterial } from '../../src/geometry/shopRooms';
import { grainTexture } from '../../src/render/grain';

export function front(scene: T.Scene) {
  const part = new Part();
  ground14(part, { x0: -8.95, x1: 9.32, y: 0, h: 4.42, deep: 0, m: '#d9d8d3' });
  // The shop's pane is the origin here, 30 cm behind the face of the wall.
  const pos = part.pos,
    light = part.light;
  const walls: number[] = [],
    tint: number[] = [];
  const pane = new T.PlaneGeometry(2.6, 2.66).translate(0, 1.97, 0);
  for (const [i, mat] of part.tint.entries()) {
    const ware = part.wares[i];
    if (ware && Math.abs(pos[9 * i]) < 1.4) {
      for (const [name, values] of [
        ['aShop', ware.shop],
        ['aRoom', ware.room],
      ] as const)
        pane.setAttribute(name, new T.Float32BufferAttribute(Array(4).fill(values).flat(), 4));
      continue;
    }
    const col = new T.Color(mat.slice(mat.indexOf('#'))).multiplyScalar(light[i]);
    for (let j = i * 9; j < i * 9 + 9; j += 3) {
      walls.push(pos[j], pos[j + 1], pos[j + 2] + 0.3);
      tint.push(col.r, col.g, col.b);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(walls, 3));
  geometry.setAttribute('color', new T.Float32BufferAttribute(tint, 3));
  geometry.computeVertexNormals();
  const grain = grainTexture();
  const masonry = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide });
  masonry.onBeforeCompile = (s) => {
    s.uniforms.grain = { value: grain };
    s.vertexShader =
      'varying vec3 site;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n site=position;');
    s.fragmentShader =
      'varying vec3 site; uniform sampler2D grain;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
      vec2 st = site.xy+vec2(.6,.7)*site.z;
      vec3 grit=texture(grain,st*.77).rgb;
      diffuseColor.rgb *= .78+.32*grit.r+.12*grit.g;
      diffuseColor.rgb *= .45+.55*smoothstep(-.04,.44,site.z);
      diffuseColor.rgb *= .68+.32*smoothstep(0.,.22,site.y);
      diffuseColor.rgb *= .78+.22*smoothstep(.0,.18,abs(site.y-3.48));`,
      );
  };
  scene.add(new T.Mesh(geometry, masonry));
  const pavement = new T.Mesh(
    new T.PlaneGeometry(40, 24),
    new T.ShaderMaterial({
      uniforms: { grain: { value: grain }, dusk: { value: 0 } },
      vertexShader: `varying vec2 at; void main(){at=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 at; uniform sampler2D grain; uniform float dusk;
      void main(){
        vec2 p=at*vec2(1.44,2.82);
        p.x+=floor(p.y)*.5;
        vec3 g=texture(grain,at*.48).rgb;
        vec2 edge=(.5-abs(fract(p)-.5))*vec2(1.,.51);
        float seam=smoothstep(.001,.012,min(edge.x,edge.y)+.009*(g.b-.5));
        float v=.28+.26*g.r+.17*g.g+.13*texture(grain,floor(p)*.174).g;
        v*=.43+.57*seam;
        v*=.62+.38*smoothstep(.25,1.,6.-at.y);
        gl_FragColor=vec4(v*mix(vec3(1,.975,.94),vec3(.23,.25,.32)+vec3(.58,.34,.12)*exp(-.55*length(at-vec2(0,6))),dusk),1.);
      }`,
    }),
  );
  pavement.rotation.x = -Math.PI / 2;
  pavement.position.z = 6;
  scene.add(pavement);
  const old = roomMaterial();
  // Supply the city shader's global inputs locally, without loading the city grids.
  const decorate = old.onBeforeCompile;
  old.onBeforeCompile = (s, r) => {
    decorate.call(old, s, r);
    s.uniforms.gGrain = { value: grain };
    s.fragmentShader =
      `uniform sampler2D gGrain;
      const float gTime=0.;
      float gCloud(vec2 p){return 1.;}
      vec4 gOpenSky(vec3 p){return vec4(.7);}
      vec3 gIndirect(vec3 p,vec3 n,vec4 sky,vec3 up,vec3 down){return mix(down,up,.5)*.7;}
    ` + s.fragmentShader;
  };
  pane.setAttribute(
    'color',
    new T.Float32BufferAttribute(Array(4).fill(new T.Color('#2b2724').toArray()).flat(), 3),
  );
  const sky = new T.HemisphereLight(0xfff9eb, 0xb9b2ae, 2.05);
  const sun = new T.DirectionalLight(0xfff3dc, 1.4);
  sun.position.set(-5, 8, 5);
  const spill = new T.PointLight(0xffbd76, 0, 4);
  spill.position.set(0, 1.7, 1.25);
  scene.add(sky, sun, spill);
  return {
    old,
    pane,
    light(night: boolean) {
      sky.intensity = night ? 0.23 : 2.05;
      sun.intensity = night ? 0.04 : 1.4;
      spill.intensity = night ? 2.9 : 0;
      old.emissiveIntensity = night ? 1 : 0;
      pavement.material.uniforms.dusk.value = +night;
      scene.background = new T.Color(night ? '#141c2b' : '#dfded9');
    },
  };
}
