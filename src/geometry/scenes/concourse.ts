import * as THREE from 'three';
import { G } from '../../render/shading';
import { need } from '../../need';
import { approach } from '../stairwell';
import { stationAt } from '../stairFlights';
import { concourseLayout, passengers, type Concourse } from './concourseLayout';
import { escalators } from './escalators';
import type { StreetscapeData } from '../streetscape';
import { groundHeight } from '../terrain';

// Same pinholes and inverse distance as interiors/engine/trace.cpp, rows
// 1..3 of the shop bake. The lit station has no daylight view to blend in.
function concourseMaterial(map: THREE.Texture, key: Concourse) {
  // Matching board centres in interiors/ubahn/commuters.ts, relative to the
  // centre of the 6.4 m aperture. Depth is measured behind the glass.
  const {sign,shift}=concourseLayout[key];
  const nearFirst=[...passengers].sort((a,b)=>a[1]-b[1]);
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
      const vec2 atlas = vec2(3840.,3648.);
      // Thin foreground objects can fall entirely between the first two
      // depth steps. Start near the cast positions in ubahn/commuters.ts.
      float startDepth(vec2 slope) {
        const vec4 depths=vec4(${nearFirst.map(([,z])=>z.toFixed(2)).join(',')});
        const vec4 centres=vec4(${nearFirst.map(([x])=>(x+shift-6).toFixed(3)).join(',')});
        for(int i=0;i<4;i++) {
          vec2 hit=point.xy+slope*depths[i];
          if(abs(hit.x-centres[i])<.68 && hit.y>-.08 && hit.y<1.96) return depths[i];
        }
        // The pinholes converge on distant objects much faster from
        // the nearest intersection with the passage envelope.
        float cap=slope.y>0. ? (3.08-point.y)/max(.0001,slope.y) : point.y/max(.0001,-slope.y);
        float wall=(3.9-sign(slope.x)*point.x)/max(.0001,abs(slope.x));
        return clamp(min(cap,wall),0.,38.);
      }
      vec4 ray(vec2 tile, vec2 pin, vec2 slope, float z) {
        vec4 s=vec4(0.), best=vec4(0.,0.,0.,-40.);
        for(int j=0;j<10;j++){
          // Where would this pinhole see a point z metres behind the pane?
          vec2 p=(point.xy + (slope + pin*.1)*z)/(1.+z*.1);
          vec2 tc=p/vec2(6.4,2.84)+vec2(.5,0.);
          if(any(lessThan(tc,vec2(0.))) || any(greaterThan(tc,vec2(1.)))) {
            z*=.62;
            continue;
          }
          vec2 uv = (vec2(2.-tile.y,4.-tile.x)+clamp(tc,vec2(.001,.002),vec2(.999,.998)))*vec2(1280.,704.);
          uv.y+=128.;
          // Interpolating depth across an occlusion creates false hits
          // between the passenger and the column behind them.
          s=texelFetch(captured,ivec2(uv),0);
          float gap=10.*s.a/(1.25-s.a)-z;
          if(abs(gap)<.042+.00045*z*z) {
            vec4 colour=texture2D(captured,uv/atlas);
            return vec4(abs(colour.a-s.a)<.014?colour.rgb:s.rgb,z);
          }
          if(abs(gap)<-best.a) best=vec4(s.rgb,-abs(gap));
          z=clamp(z+gap*.83,0.,38.);
        }
        return best;
      }
      // A pinhole looking past a passenger must not dilute the closer
      // sample with the wall behind. Blend only on the same surface.
      vec4 mergeViews(vec4 a, vec4 b, float t) {
        if(a.a<0. && b.a<0.) return a.a>b.a ? a : b;
        if(a.a<0. && b.a>=0.) return b;
        if(b.a<0. && a.a>=0.) return a;
        float edge=smoothstep(.15,.55,abs(a.a-b.a));
        float closer=a.a<b.a ? smoothstep(.94,1.,t) : smoothstep(0.,.06,t);
        return mix(a,b,mix(t,closer,edge));
      }
      vec4 rowColour(float row, float i, float x, float nx, float f, vec2 slope, float z) {
        float y=1.68+(row-1.)*1.1076;
        return mergeViews(ray(vec2(i,row),vec2(x,y),slope,z),
                          ray(vec2(i+1.,row),vec2(nx,y),slope,z),f);
      }
      float joint(float x,float slab,float width) {
        float dist=abs(fract(x/slab+.5)-.5)*slab;
        return clamp((.003+.5*width-dist)/width,0.,min(1.,.006/width));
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
        float z=startDepth(slope);
        vec4 hit=rowColour(row,i,x,nx,k-i,slope,z);
        if (v>row) hit=mergeViews(hit,rowColour(row+1.,i,x,nx,k-i,slope,z),v-row);
        // At a disocclusion neither pinhole may see behind a shoulder.
        // Check from the opposite side before accepting a missed depth.
        if(hit.a<0.) {
          // On a miss, start at the background envelope. Going back to
          // the same shoulder depth can just reproduce the silhouette.
          float back=min(38.,min((3.9-sign(slope.x)*point.x)/max(.0001,abs(slope.x)),
            (slope.y>0.?3.08-point.y:point.y)/max(.0001,abs(slope.y))));
          for(int n=0;n<5;n++) {
            float col=float(n==0?2:n==1?1:n==2?3:n==3?0:4);
            float px=col==2.?0.:col==1.?3.2:col==3.?-3.2:col==0.?9.6:-9.6;
            vec4 other=ray(vec2(col,1.),vec2(px,1.68),slope,back);
            if(other.a>hit.a) hit=other;
            if(hit.a>=0.) break;
          }
        }
        if(hit.a<0.) {
          // The upper and lower rows can see past an occluding sleeve.
          // Also start from the aperture for rays that never reach the
          // room envelope within a pinhole's field of view.
          for(int n=0;n<9;n++) {
            float row2=float(n/3), col=1.+float(n%3);
            vec4 other=ray(vec2(col,row2),vec2((2.-col)*3.2,1.68+(row2-1.)*1.1076),slope,0.);
            if(other.a>hit.a) hit=other;
            if(hit.a>=0.) break;
          }
        }
        if(hit.a<0.) {
          // If every pinhole is blocked, borrow background only. Look
          // outwards to either side of the hidden patch, never along
          // the depth edge that occluded it.
          for(int n=0;n<10;n++) {
            vec2 away=slope+vec2((n%2==0?1.:-1.)*.005*float(1+n/2),0.);
            vec4 other=ray(vec2(2.,1.),vec2(0.,1.68),away,0.);
            if(other.a>8.1) { hit=other; break; }
          }
        }
        vec3 c=hit.rgb;
        // Integrate the 7 mm grout over the footprint of a screen pixel.
        // In a pinhole the seam is subpixel and would alias at grazing angles.
        float floorZ=(point.y+.0015)/max(.0001,-slope.y);
        float floorX=point.x+slope.x*floorZ;
        float width=max(.0001,fwidth(floorX)), run=max(.0001,fwidth(floorZ));
        vec2 slab=floor(vec2(floorX/.60,floorZ/1.20));
        float tone=fract(dot(slab,vec2(.319,.593))+.271*slab.x*slab.y);
        float grout=max(joint(floorX,.6,width),joint(floorZ,1.2,run));
        float track=floorX-${key==='oper'?'.92':'.38'};
        float rib=joint(track,.038,width);
        if(slope.y<0. && floorZ<38. && abs(hit.a-floorZ)<.10+.001*floorZ*floorZ) {
          c*=(1.-.49*grout)*(1.+(tone-.5)*.117*(1.-smoothstep(.12,.6,run)));
          float band=1.-smoothstep(.132-width,.132+width,abs(track));
          c=mix(c,c*(.58+.39*min(1.,2.*rib)),band);
          float line=1.-smoothstep(.014-width,.014+width,abs(track-.165));
          c=mix(c,c*vec3(1.36,.32,.28),line*${key==='oper'?'.86':'0.'});
        }
        // The exit board is a single plane, not fifteen blended photos
        // of its lettering. The last 128 rows hold its enamel and SDF.
        vec2 face=(point.xy+7.71*slope-vec2(${(sign-6).toFixed(3)},2.54))/vec2(2.53,.516)+.5;
        vec2 ink=face*vec2(600.,110.);
        const float boardWidth=${key==='oper'?'1432.':'600.'};
        float pixel=max(.001,max(length(dFdx(ink)),length(dFdy(ink))));
        if(all(greaterThanEqual(ink,vec2(0.))) && all(lessThanEqual(ink,vec2(boardWidth,110.)))) {
          vec4 plate=texture2D(captured,(vec2(8.,9.)+clamp(ink,vec2(.5),vec2(boardWidth-.5,109.5)))/atlas);
          float coverage=clamp(.5+(255.*plate.a-128.)/(32.*pixel),0.,1.);
          c=mix(plate.rgb,vec3(.93,.94,.95),coverage);
        }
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
    const key: Concourse = name === 'karlsplatz' ? 'oper' : name === 'stephansplatz' ? 'dom' :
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
    const length=p.end-p.last.length;
    const [mx,mz]=p.last.point(p.last.length+length/2);
    const frame=new THREE.Vector4(mx,mz,Math.sin(p.last.r),Math.cos(p.last.r));
    const room=new THREE.Vector4(p.last.width,length,plane.position.y+h-.1,p.last===p.top?.8:0);
    const layout=key==='oper' && s.z<460?1:key==='dom'?2:key==='u2' && name!=='museumsquartier'?3:4;
    return { s, key, plane, art, frame, room, layout, loading: false };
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
  function load(key: Concourse) {
    const file = texture(key).then(map=>concourseMaterial(map,key));
    images.set(key,file);
    return file;
  }
  return { group, update(view: {x:number;z:number;zoom:number}, dt:number) {
    machines.update(view.x,view.z,dt);
    // Surface reflections use the actual nearest bay, including its
    // position and lamp layout. No extra render target or texture.
    let closest=18;
    G.gStairLayout.value=0;
    for(const t of stations) {
      const distance=Math.hypot(t.frame.x-view.x,t.frame.y-view.z);
      if(distance>=closest) continue;
      closest=distance;
      G.gStairFrame.value.copy(t.frame);
      G.gStairRoom.value.copy(t.room);
      G.gStairLayout.value=t.layout;
    }

    // A decoded capture occupies 53.4 MiB. Retain it for nearby exits and
    // for turning around, release both copies after leaving the station.
    for (const [key, file] of images) {
      if (stations.some(t=>t.key===key && Math.hypot(t.s.x-view.x,t.s.z-view.z)<100)) continue;
      images.delete(key);
      for (const t of stations) if (t.key===key) {
        t.loading=false;
        t.plane.material=pending;
      }
      void file.then(mat=>{
        const map=mat.uniforms.captured.value as THREE.Texture;
        map.dispose();
        (map.image as ImageBitmap).close?.();
        mat.dispose();
      },()=>{});
    }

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
        const file=images.get(t.key) ?? load(t.key);
        void file.then(mat=>{
          if (images.get(t.key)===file) t.plane.material=mat;
        }).catch(()=>{
          if (images.get(t.key)===file) images.delete(t.key);
          if (!images.has(t.key)) t.loading=false;
        });
      }
    }
  }};
}
