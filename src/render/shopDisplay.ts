import * as THREE from 'three';

// Unit goods shared by the packer (for the triangle budget) and the
// foreground pass. Cylinders run along local Y. All dimensions are diameters.
export function displayGeometry(kind: string) {
  switch (kind) {
    case 'box':
      return new THREE.BoxGeometry();
    case 'cup':
      return new THREE.CylinderGeometry(0.5, 0.34, 1, 6, 1, true);
    case 'tin':
      return new THREE.CylinderGeometry(0.5, 0.5, 1, 24);
    case 'petal': {
      const g = new THREE.OctahedronGeometry(0.5);
      const { position, normal } = g.attributes;
      for (let i = 0; i < position.count; i++) normal.setXYZ(i, 2 * position.getX(i), 2 * position.getY(i), 2 * position.getZ(i));
      return g;
    }
    case 'lid':
      return new THREE.SphereGeometry(0.5, 18, 5);
    case 'mirror':
      return new THREE.SphereGeometry(0.5, 24, 6);
    case 'rod':
      return new THREE.CylinderGeometry(0.5, 0.5, 1, 5, 1, true);
    case 'paper':
      return new THREE.PlaneGeometry();
    default:
      throw Error('Unknown display shape ' + kind);
  }
}

export type Stock = { groups: Record<string, number[]>; shelves: number[] };

export function makeDisplay(
  stock: Stock,
  atlas: THREE.DataArrayTexture,
  layer: number,
  lighting: Uint8Array,
  width: number,
  sill: number,
  top: number,
) {
  const group = new THREE.Group();
  const lamp = { value: 0 };
  const rows = Math.ceil(lighting.byteLength / 1024);
  const pixels = new Uint8Array(rows * 1024);
  pixels.set(lighting);
  const light = new THREE.DataTexture(pixels, 256, rows);
  light.needsUpdate = true;
  let vertex = 0;
  const material = new THREE.ShaderMaterial({
    uniforms: {
      paper: { value: atlas },
      layer: { value: layer },
      irradiance: { value: light },
      lamp,
      aperture: { value: new THREE.Vector3(width * 0.5, sill, top) },
    },
    vertexShader: `
      attribute vec3 tint;
      attribute vec4 finish;
      uniform highp sampler2D irradiance;
      uniform float lamp;
      varying vec3 local, n, eye, diffuse, incident, corner, halfSize;
      varying mat3 axes;
      varying vec2 shape;
      varying vec3 printUV;
      varying float metal;
      void main(){
        mat3 m=mat3(instanceMatrix);
        vec3 scale=vec3(length(m[0]),length(m[1]),length(m[2]));
        int k=2*(int(finish.z)+gl_VertexID);
        vec3 day=texelFetch(irradiance,ivec2(k%256,k/256),0).rgb;
        vec3 night=texelFetch(irradiance,ivec2(k%256+1,k/256),0).rgb;
        incident=4.*mix(day*day,night*night,lamp);
        axes=mat3(m[0]/scale.x,m[1]/scale.y,m[2]/scale.z);
        corner=position*scale;
        halfSize=.5*scale;
        shape=vec2(finish.w,uv.x);
        n=normalize(m*(normal/(scale*scale)));
        local=(instanceMatrix*vec4(position,1.)).xyz;
        eye=transpose(mat3(modelMatrix))*(cameraPosition-modelMatrix[3].xyz);
        diffuse=tint;
        metal=finish.y;

        printUV=vec3((vec2(mod(finish.x,4.),floor(finish.x/4.))*vec2(480.,400.)+4.+vec2(uv.x,1.-uv.y)*vec2(472.,392.))/vec2(1920.,1200.),finish.x);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(local,1.);
      }
    `,
    fragmentShader: `
      uniform highp sampler2DArray paper;
      uniform float layer;
      uniform float lamp;
      uniform vec3 aperture;
      varying vec3 local, n, eye, diffuse, incident, corner, halfSize;
      varying mat3 axes;
      varying vec2 shape;
      varying vec3 printUV;
      varying float metal;
      void main(){
        if(eye.z<=0.) discard;
        vec3 ray=eye-local;
        vec2 pane=local.xy-local.z*ray.xy/ray.z;
        if(abs(pane.x)>aperture.x || pane.y<aperture.y || pane.y>aperture.z)discard;
        vec3 normal=normalize(n);
        if(shape.x>.5&&shape.x<1.5){
          float r=min(.0018,min(halfSize.x,min(halfSize.y,halfSize.z))*.8);
          vec3 inset=max(halfSize-r,vec3(0.));
          normal=normalize(axes*(corner-clamp(corner,-inset,inset)));
        }
        vec3 base=diffuse;
        if(shape.x>1.5)base*=.89+.11*cos(62.83185*shape.y)*(1.-smoothstep(.015,.05,fwidth(shape.y)));
        if(printUV.z>=0.)base*=pow(texture(paper,vec3(printUV.xy,layer)).rgb,vec3(2.2));
        vec3 view=normalize(ray);
        vec3 sky=normalize(vec3(-.3,.62,1.));
        vec3 bulb=normalize(vec3(clamp(local.x,-1.404,.436)-local.x,
          (local.y<1.406?1.406:local.y<1.937?1.937:2.986)-local.y,-.292-local.z));
        vec3 spec=mix(vec3(.04),base,metal);
        float gloss=pow(max(0.,dot(normal,normalize(view+bulb))),32.)
          +(1.-lamp)*pow(max(0.,dot(normal,normalize(view+sky))),20.);
        vec3 x=base*incident+spec*gloss*.42;
        vec3 color=pow(clamp(x*(1.7*x+.15)/(x*(1.65*x+.59)+.17),0.,1.),vec3(.94));
        // Negative depth in the existing shop figure buffer separates
        // opaque foreground samples from actors and the cleared target.
        gl_FragColor=vec4(color,local.z);
      }
    `,
  });
  for (const [kind, records] of Object.entries(stock.groups)) {
    const count = records.length / 17;
    if (!Number.isInteger(count)) throw Error('Incomplete display');
    const g = displayGeometry(kind);
    const mesh = new THREE.InstancedMesh(g, material, count);
    const tint = new THREE.InstancedBufferAttribute(new Float32Array(3 * count), 3);
    const finish = new THREE.InstancedBufferAttribute(new Float32Array(4 * count), 4);
    g.setAttribute('tint', tint);
    g.setAttribute('finish', finish);
    const m = new THREE.Matrix4();
    for (let i = 0; i < count; i++) {
      const a = i * 17,
        v = records;
      mesh.setMatrixAt(
        i,
        m.set(
          v[a],
          v[a + 3],
          v[a + 6],
          v[a + 9],
          v[a + 1],
          v[a + 4],
          v[a + 7],
          v[a + 10],
          v[a + 2],
          v[a + 5],
          v[a + 8],
          v[a + 11],
          0,
          0,
          0,
          1,
        ),
      );
      tint.setXYZ(i, v[a + 12], v[a + 13], v[a + 14]);
      finish.setXYZW(i, v[a + 15], v[a + 16], vertex, kind === 'box' ? 1 : kind === 'cup' ? 2 : 0);
      vertex += g.attributes.position.count;
    }
    group.add(mesh);
  }
  if (vertex * 8 !== lighting.byteLength) throw Error('Incomplete display lighting');
  function dispose() {
    for (const item of group.children as THREE.InstancedMesh[]) {
      item.geometry.dispose();
      item.dispose();
    }
    material.dispose();
    light.dispose();
  }
  return { group, lamp, dispose, shelves: stock.shelves };
}

export let display: ReturnType<typeof makeDisplay> | undefined;
export function showDisplay(next?: typeof display) {
  display?.dispose();
  display = next;
}
