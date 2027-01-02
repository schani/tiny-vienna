import * as THREE from 'three';
import { G } from '../../render/shading';
import { need } from '../../need';
import { approach } from '../stairwell';
import { stationAt } from '../stairFlights';
import { concourseLayout, section, hallAt, type Concourse } from './concourseLayout';
import { hallTextures } from './concourseTexture';
import { escalators } from './escalators';
import type { StreetscapeData } from '../streetscape';
import { groundHeight } from '../terrain';

// Same pinholes and inverse distance as interiors/engine/trace.cpp, rows
// 1..3 of the shop bake. The lit station has no daylight view to blend in.
function concourseMaterial({map,index,tiles}: Awaited<ReturnType<typeof hallTextures>>, key: Concourse) {
  // Matching board centres in interiors/ubahn/room.ts, relative to the
  // centre of the 6.4 m aperture. Depth is measured behind the glass.
  const {sign,column,first,pitch,round,passengers}=concourseLayout[key];
  const [span,height,angle,radius]=section[key];
  const nearFirst=[...passengers].sort((a,b)=>a[1]-b[1]);
  const actors=new Float32Array(12);
  nearFirst.forEach(([x,z],i)=>actors.set([x-6,z],2*i));
  // Keep one WebGL program across the district. Only the three textures
  // and the measured positions of silhouettes and fittings change.
  const oper=key==='oper';
  return new THREE.ShaderMaterial({
    uniforms: {
      captured:{value:map}, depthIndex:{value:index}, depthTiles:{value:tiles},
      actors:{value:actors},
      stairScreen:{value:key==='u3'?12.44:0},
      bluePanels:{value:key==='museumsquartier'},
      paving:{value:new THREE.Vector3(key==='museumsquartier'?.31:.60,key==='museumsquartier'?.39:1.20,
                                      oper?.92:key==='stubentor'?-2.22:.38)},
      supports:{value:new THREE.Vector4(column-6,first,pitch,round?radius:0)},
      section:{value:new THREE.Vector4(span,height,Math.cos(angle),Math.sin(angle))},
      boardCentre:{value:sign-6}, boardWidth:{value:['stubentor','volkstheater','u3','rathaus'].includes(key)?0:oper?1432:600},
      opernpassage:{value:oper},
    },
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
      uniform vec4 supports, section;
      uniform vec2 actors[6];
      uniform vec3 paving; // tile dimensions and guidance strip offset in metres
      uniform float boardWidth, boardCentre;
      uniform bool opernpassage, bluePanels;
      uniform float stairScreen;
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
      float metres(float a) {return 10.*a/((opernpassage?1.08:1.25)-a);}
      float backgroundDepth(vec2 slope) {
        float cap=slope.y>0. ? (section.y-point.y)/max(.0001,slope.y) : point.y/max(.0001,-slope.y);
        float dxdt=section.z*slope.x+section.w;
        float wall=(section.x-sign(dxdt)*section.z*point.x)/max(.0001,abs(dxdt));
        float back=clamp(min(cap,wall),0.,opernpassage?114.:38.);
        // Follow the near outline of the column behind a disoccluded
        // passenger, rather than fetching the wall several metres beyond.
        float x=point.x-supports.x*section.z;
        for(int n=0;n<5;n++) {
          float axis=supports.y+float(n)*supports.z;
          float z=axis*section.z+supports.x*section.w;
          if(z>back+.4) break;
          float dx=x+slope.x*z+axis*section.w;
          if(supports.w>0.) {
            float a=1.+slope.x*slope.x, disc=supports.w*supports.w*a-dx*dx;
            if(disc>0.) return min(back,z-(dx*slope.x+sqrt(disc))/a);
          } else if(abs(dx-.335*slope.x)<.285) return min(back,z-.335);
        }
        // At Herrengasse the thin bars around the stair are nearer than
        // the wall. Start the depth search on the screen between its ends.
        if(stairScreen>0.) {
          float z=(stairScreen+point.x*section.w)/max(.01,section.z-slope.x*section.w);
          float x=section.z*point.x+dxdt*z;
          if(x>.89 && x<3.51) back=min(back,z);
        }
        return back;
      }
      float startDepth(vec2 slope, float back) {
        for(int i=0;i<6;i++) {
          vec2 actor=actors[i];
          if(actor.y<=0.) break;
          vec2 hit=point.xy+slope*actor.y;
          if(abs(hit.x-actor.x)<.68 && hit.y>-.08 && hit.y<1.96) return actor.y;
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
          float gap=metres(a)-z;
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
          z=clamp(z+gap*.83,0.,opernpassage?114.:38.);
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
            float a=depthAt(ivec2(uv)), d=metres(a);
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
        // Recover the cobalt of the dark enamel through the smoked
        // door glass. Leave the neutral joints and light strips alone.
        if(bluePanels) {
          float blue=smoothstep(.001,.008,c.b-max(c.r,c.g))*(1.-smoothstep(.024,.078,c.b));
          c+=blue*vec3(0.,.003,.031);
        }
        // Restore the bright cores of the diffusers after the LDR bake.
        c+=smoothstep(vec3(.81),vec3(.995),c)*2.1;
        // Integrate the 7 mm grout over the footprint of a screen pixel.
        // In a pinhole the seam is subpixel and would alias at grazing angles.
        float floorZ=(point.y+.0015)/max(.0001,-slope.y);
        float worldX=point.x+slope.x*floorZ;
        float floorX=worldX*section.z+floorZ*section.w;
        float along=floorZ*section.z-worldX*section.w;
        float width=max(.0001,fwidth(floorX)), run=max(.0001,fwidth(along));
        vec2 slab=floor(vec2(floorX,along)/paving.xy);
        float tone=fract(dot(slab,vec2(.319,.593))+.271*slab.x*slab.y);
        float grout=max(joint(floorX,paving.x,width),joint(along,paving.y,run));
        float track=floorX-paving.z;
        float rib=joint(track,.038,width);
        if(slope.y<0. && floorZ<(opernpassage?114.:38.) && abs(hit.a-floorZ)<.10+.001*floorZ*floorZ) {
          c*=(1.-.49*grout)*(1.+(tone-.5)*.117*(1.-smoothstep(.12,.6,run)));
          float band=1.-smoothstep(.132-width,.132+width,abs(track));
          float abrasion=sin(3.2*along+floorX)*sin(9.7*floorX-.53*along);
          float wear=exp(-.87*track*track)*(.044+.013*abrasion);
          c*=1.+wear;
          c=mix(c,c*(.42+.57*min(1.,2.*rib)),band);
          float line=1.-smoothstep(.014-width,.014+width,abs(track-.165));
          c=mix(c,c*vec3(1.36,.32,.28),line*(opernpassage?.86:0.));
        }
        // The exit board is a single plane, not fifteen blended photos
        // of its lettering. The last 128 rows hold its enamel and SDF.
        vec2 face=(point.xy+7.71*slope-vec2(boardCentre,2.54))/vec2(2.53,.516)+.5;
        vec2 ink=face*vec2(600.,110.);
        float pixel=max(.001,max(length(dFdx(ink)),length(dFdy(ink))));
        if(boardWidth>0. && all(greaterThanEqual(ink,vec2(0.))) && all(lessThanEqual(ink,vec2(boardWidth,110.)))) {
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
    const key=hallAt(stationAt(s),s.z);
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
    const layout=key==='oper'?1:key==='dom'?2:(key==='u2'||key==='volkstheater'||key==='rathaus')?3:4;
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
      map.onUpdate = () => image.close();
      map.addEventListener('dispose', () => image.close());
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
        // Free the three local textures. The renderer adds shared uniforms.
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
