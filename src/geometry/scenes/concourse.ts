import * as THREE from 'three';
import { G } from '../../render/shading';
import { need } from '../../need';
import { approach } from '../stairwell';
import { stationAt } from '../stairFlights';
import { concourseLayout, passengers, type Concourse } from './concourseLayout';
import { hallTextures } from './concourseTexture';
import { escalators } from './escalators';
import type { StreetscapeData } from '../streetscape';
import { groundHeight } from '../terrain';

// Same pinholes and inverse distance as interiors/engine/trace.cpp, rows
// 1..3 of the shop bake. The lit station has no daylight view to blend in.
function concourseMaterial({map,index,tiles}: Awaited<ReturnType<typeof hallTextures>>, key: Concourse) {
  // Matching board centres in interiors/ubahn/commuters.ts, relative to the
  // centre of the 6.4 m aperture. Depth is measured behind the glass.
  const {sign,shift}=concourseLayout[key];
  const nearFirst=[...passengers].sort((a,b)=>a[1]-b[1]);
  return new THREE.ShaderMaterial({
    uniforms: { captured:{value:map}, depthIndex:{value:index}, depthTiles:{value:tiles} },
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
      uniform highp sampler2D depthIndex, depthTiles;
      // Each RG8 entry selects one 4x4 patch, stored as sixteen
      // consecutive R8 texels. The first 128 rows hold the sign SDF.
      float depthAt(ivec2 p) {
        p.y-=128;
        ivec2 id=ivec2(texelFetch(depthIndex,p/4,0).rg*255.+.5);
        int tile=id.x+256*id.y;
        int offset=16*tile+4*(p.y%4)+p.x%4;
        return texelFetch(depthTiles,ivec2(offset%1536,128+offset/1536),0).r;
      }
      const vec2 atlas = vec2(3840.,3648.);
      // Thin foreground objects can fall entirely between the first two
      // depth steps. Start near the cast positions in ubahn/commuters.ts.
      float backgroundDepth(vec2 slope) {
        float cap=slope.y>0. ? (3.08-point.y)/max(.0001,slope.y) : point.y/max(.0001,-slope.y);
        float wall=(${key==='oper'?'3.88':key==='dom'?'3.55':'3.78'}-sign(slope.x)*point.x)/max(.0001,abs(slope.x));
        float back=clamp(min(cap,wall),0.,38.);
        // Follow the near outline of the column behind a disoccluded
        // passenger, rather than fetching the wall several metres beyond.
        float x=point.x-${key==='oper'?'3.13':key==='dom'?'(-2.88)':'(-2.91)'};
        for(int n=0;n<5;n++) {
          float z=4.85+float(n)*7.;
          if(z>back+.4) break;
          float dx=x+slope.x*z;
          ${key==='oper'||key==='dom'?`float a=1.+slope.x*slope.x, disc=.307*.307*a-dx*dx;
          if(disc>0.) return min(back,z-(dx*slope.x+sqrt(disc))/a);`:
          `if(abs(dx-.335*slope.x)<.285) return min(back,z-.335);`}
        }
        return back;
      }
      float startDepth(vec2 slope, float back) {
        const vec4 depths=vec4(${nearFirst.map(([,z])=>z.toFixed(2)).join(',')});
        const vec4 centres=vec4(${nearFirst.map(([x])=>(x+shift-6).toFixed(3)).join(',')});
        for(int i=0;i<4;i++) {
          vec2 hit=point.xy+slope*depths[i];
          if(abs(hit.x-centres[i])<.68 && hit.y>-.08 && hit.y<1.96) return depths[i];
        }
        return back;
      }
      vec4 ray(vec2 tile, vec2 pin, vec2 slope, float z) {
        vec4 best=vec4(0.,0.,0.,-40.);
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
          float a=depthAt(ivec2(uv));
          float gap=10.*a/(1.25-a)-z;
          if(abs(gap)<.042+.00045*z*z) {
            // Linear filtering across an occluder leaks its coat colour
            // onto a distant panel. Keep the depth-matched texel there.
            vec3 smoothColour=texture2D(captured,uv/atlas).rgb;
            ivec2 cell=ivec2(uv);
            ivec2 stepTo=ivec2(sign(fract(uv)-.5));
            if(min(depthAt(cell+ivec2(stepTo.x,0)),depthAt(cell+ivec2(0,stepTo.y)))<a-.018)
              smoothColour=texture2D(captured,(floor(uv)+.5)/atlas).rgb;
            return vec4(smoothColour,z);
          }
          if(abs(gap)<-best.a) best=vec4(uv,0.,-abs(gap));
          z=clamp(z+gap*.83,0.,38.);
        }
        return vec4(texture2D(captured,best.xy/atlas).rgb,best.a);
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
        float back=backgroundDepth(slope);
        float z=startDepth(slope,back);
        vec4 hit=rowColour(row,i,x,nx,k-i,slope,z);
        if (v>row) hit=mergeViews(hit,rowColour(row+1.,i,x,nx,k-i,slope,z),v-row);
        if(hit.a<0.) {
          // At a disocclusion, project the room envelope into all the
          // pinholes. Reject foreground samples before choosing the
          // closest camera. A small residual alone favours silhouettes.
          float limit=.88*min(33.9,back);
          float best=1.e10;
          for(int n=0;n<15;n++) {
            float col=float(n%5), r=float(n/5);
            vec2 pin=vec2(col==2.?0.:col==1.?3.2:col==3.?-3.2:col==0.?9.6:-9.6,1.68+(r-1.)*1.1076);
            float cost=dot(pin-pick,pin-pick);
            if(cost>=best) continue;
            vec2 p=(point.xy+(slope+pin*.1)*back)/(1.+back*.1);
            vec2 tc=p/vec2(6.4,2.84)+vec2(.5,0.);
            if(any(lessThan(tc,vec2(0.)))||any(greaterThanEqual(tc,vec2(1.)))) continue;
            vec2 uv=(vec2(2.-r,4.-col)+tc)*vec2(1280.,704.)+vec2(0.,128.);
            float a=depthAt(ivec2(uv)), d=10.*a/(1.25-a);
            if(d<limit || d>back+max(.65,.18*back)) continue;
            // An edge texel can contain the foreground's filtered
            // colour even where its centre belongs to the background.
            // Require a continuous patch on both sides of this sample.
            ivec2 xy=ivec2(uv);
            if(any(lessThan(tc,vec2(.003))) || any(greaterThan(tc,vec2(.997)))) continue;
            float nearDepth=min(min(depthAt(xy+ivec2(2,0)),depthAt(xy-ivec2(2,0))),
                                min(depthAt(xy+ivec2(0,2)),depthAt(xy-ivec2(0,2))));
            if(nearDepth<a-.018) continue;
            best=cost;
            hit=vec4(texture2D(captured,(floor(uv)+.5)/atlas).rgb,d);
          }
          // When all views are occluded, search to either side of
          // the hidden patch for the nearest visible background.
          if(hit.a<0.) for(int n=0;n<16;n++) {
            vec2 away=slope+vec2((n%2==0?1.:-1.)*.009*float(1+n/2),0.);
            vec4 other=ray(vec2(2.,1.),vec2(0.,1.68),away,0.);
            if(other.a>=min(8.15,limit)) { hit=other; break; }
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
          vec2 at=vec2(8.,9.)+clamp(ink,vec2(.5),vec2(boardWidth-.5,109.5));
          vec4 plate=texture2D(captured,at/atlas);
          plate.a=texture2D(depthTiles,at/vec2(textureSize(depthTiles,0))).r;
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

export function concourses(data: StreetscapeData | null, renderer: THREE.WebGLRenderer) {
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
    const file = hallTextures(key,renderer.getContext() as WebGL2RenderingContext).then(textures=>concourseMaterial(textures,key));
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

    // A decoded capture occupies at most 16 MiB. Retain it for nearby exits and
    // for turning around, release all three textures after leaving the station.
    for (const [key, file] of images) {
      if (stations.some(t=>t.key===key && Math.hypot(t.s.x-view.x,t.s.z-view.z)<100)) continue;
      images.delete(key);
      for (const t of stations) if (t.key===key) {
        t.loading=false;
        t.plane.material=pending;
      }
      void file.then(mat=>{
        // Only its own three: the renderer adds shared uniforms to every material.
        for(const name of ['captured','depthIndex','depthTiles']) mat.uniforms[name].value.dispose();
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
