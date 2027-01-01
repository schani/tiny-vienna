import * as THREE from 'three';
import { need } from '../../need';
import { approach } from '../stairwell';
import { stationAt } from '../stairFlights';
import { escalators } from './escalators';
import type { StreetscapeData } from '../streetscape';
import { groundHeight } from '../terrain';

// Same pinholes and square-root depth as interiors/engine/trace.cpp, rows
// 1..3 of the shop bake. The lit station has no daylight view to blend in.
function concourseMaterial(map: THREE.Texture) {
  return new THREE.ShaderMaterial({
    uniforms: { captured: { value: map } },
    vertexShader: `
      varying vec3 point;
      varying vec3 eye;
      void main() {
        point = position;
        eye = (inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }`,
    // the scene is drawn into several pictures at once: a shader which leaves one out is not drawn at all
    fragmentShader: `
      #include <dithering_pars_fragment>
      varying vec3 point;
      varying vec3 eye;
      uniform sampler2D captured;
      vec4 ray(vec2 tile, vec2 pin, vec2 slope) {
        float z=0.;
        vec4 s=vec4(0.);
        for(int j=0;j<10;j++){
          // Where would this pinhole see a point z metres behind the pane?
          vec2 p=(point.xy + (slope + pin*.1)*z)/(1.+z*.1);
          vec2 tc=p/vec2(6.4,2.84)+vec2(.5,0.);
          s=texture2D(captured,(tile+clamp(tc,vec2(.002,.003),vec2(.998,.997)))/vec2(5.,3.));
          float gap=10.*s.a*s.a-z;
          if(abs(gap)<.035)break;
          z=clamp(z+gap*.76,0.,10.);
        }
        return s;
      }
      vec3 rowColour(float row, float i, float x, float nx, float f, vec2 slope) {
        float y=1.68+(row-1.)*1.1076;
        return mix(ray(vec2(i,row),vec2(x,y),slope).rgb,
                   ray(vec2(i+1.,row),vec2(nx,y),slope).rgb,f);
      }
      void main(){
        vec2 slope=(point.xy-eye.xy)/max(eye.z,.12);
        vec2 pick=point.xy-slope*10.;
        // Physical pinhole coordinates of the five horizontal samples.
        float u=pick.x/6.4;
        float k=clamp(2.-clamp(u*2.,-1.,1.)-sign(u)*max(0.,abs(u)-.5),0.,4.);
        float i=min(3.,floor(k));
        float x=i==0.?9.6:i==1.?3.2:i==2.?0.:-3.2;
        float nx=i==0.?3.2:i==1.?0.:i==2.?-3.2:-9.6;
        float v=clamp(1.+(pick.y-1.68)/1.1076,0.,2.);
        float row=floor(v);
        vec3 c=rowColour(row,i,x,nx,k-i,slope);
        if (v>row) c=mix(c,rowColour(row+1.,i,x,nx,k-i,slope),v-row);
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <dithering_fragment>
      }`,
  });
}

export function concourses(data: StreetscapeData | null) {
  const group = new THREE.Group();
  const machines = escalators();
  group.add(machines.group);
  const images = new Map<string, Promise<THREE.ShaderMaterial>>();
  const pending = new THREE.MeshBasicMaterial({ color: '#333333' });
  const stations = (data?.stairwells ?? []).filter(s=>s.t==='ubahn').map(s=>{
    const p = approach(s,data?.pavilions);
    const name = stationAt(s);
    const key = name === 'karlsplatz' ? 'oper' : name === 'stephansplatz' ? 'dom' :
      name === 'stubentor' || name === 'herrengasse' ? 'u3' : 'u2';
    const [x,z] = p.last.point(p.end-.025);
    const h = Math.min(2.72,p.bottom-.25);
    const plane = new THREE.Mesh<THREE.PlaneGeometry, THREE.Material>(
      new THREE.PlaneGeometry(p.last.width-.19,h+.12).translate(0,h/2,0), pending);
    plane.rotation.y = p.last.r + Math.PI;
    plane.position.set(x,groundHeight(x,z)+(s.level ?? .2)-p.bottom,z);
    plane.visible = false;
    group.add(plane);

    let art: THREE.Mesh<THREE.PlaneGeometry,THREE.MeshBasicMaterial> | undefined;
    if (s.name==='Parkring') {
      const [ax,az]=p.last.point(p.last.length+4.5,p.last.width/2-.178);
      art=new THREE.Mesh(new THREE.PlaneGeometry(6.4,1), pending);
      art.rotation.y=p.last.r-Math.PI/2;
      art.position.set(ax,groundHeight(ax,az)+(s.level ?? .2)-p.bottom+1.82,az);
      group.add(art);
    }
    machines.add(p,s.level ?? .2);
    return { s, key, plane, art, loading: false };
  });
  function texture(key: string) {
    return need('./data/ubahn/'+key+'.webp', async r => createImageBitmap(await r.blob(), {
      premultiplyAlpha: 'none', imageOrientation: 'flipY', colorSpaceConversion: 'none',
    })).then(image=>{
      const map = new THREE.Texture(image);
      map.colorSpace = THREE.SRGBColorSpace;
      map.generateMipmaps = false;
      map.minFilter = THREE.LinearFilter;
      map.needsUpdate = true;
      return map;
    });
  }
  function load(key: string) {
    const file = texture(key).then(concourseMaterial);
    images.set(key,file);
    return file;
  }
  return { group, update(view: {x:number;z:number;zoom:number}, dt:number) {
    machines.update(view.x,view.z,dt);

    for (const t of stations) {
      const near = view.zoom >= 2 && Math.hypot(t.s.x-view.x,t.s.z-view.z)<42;
      t.plane.visible = near && t.plane.material !== pending;
      const mural=t.art;
      if (mural) mural.visible=near && mural.material!==pending;
      if (near && !t.loading) {
        t.loading = true;
        if (mural && mural.material===pending) void texture('parkring').then(map=>{
          mural.material=new THREE.MeshBasicMaterial({map});
        }).catch(()=>{t.loading=false;});
        void (images.get(t.key) ?? load(t.key)).then(mat=>t.plane.material=mat).catch(()=>{images.delete(t.key);t.loading=false;});
      }
    }
  }};
}
