uniform sampler2D salon, leftViews, centreViews, rightViews, distances;
uniform bool diagram, reference;
varying vec2 pane, local;
const vec2 roomSize=vec2(8.6,4.1);

// The back, left, right, floor and ceiling are a single continuous
// perspective capture. In particular the floor is present under the table.
vec3 backdrop(vec2 p,vec2 d,out float wall) {
  vec2 end=mix(vec2(-4.3,0),vec2(4.3,4.1),step(vec2(0.),d));
  vec2 t=(end-p)/(sign(d+1e-8)*max(abs(d),vec2(1e-7)));
  wall=min(5.6,min(t.x,t.y));
  vec2 q=p+d*wall,offset=vec2(0,1152),size=vec2(2304,1152);
  vec2 uv=q/roomSize+vec2(.5,0);
  if(wall<5.6){
    size.x=1536.;
    if(t.x<t.y){
      offset=d.x<0.?vec2(2304,1152):vec2(0);
      uv=vec2(wall/5.6,q.y/4.1);
    } else {
      offset=d.y<0.?vec2(1536,0):vec2(3072,0);
      uv=vec2(q.x/8.6+.5,wall/5.6);
    }
  }
  return textureLod(salon,(offset+clamp(uv*size,vec2(1),size-1.))/vec2(4608,2304),0.).rgb;
}

vec4 layer(float index,vec2 p,vec2 d,float wall,out float z){
  vec2 eye=vec2((index-4.)*1.5,1.68);
  vec2 slot=vec2(mod(index,3.),2.-floor(index/3.));
  // The centre of projection and the live camera are always at eye height.
  // Parameterise the epipolar line by reciprocal distance to the camera row.
  vec2 start=(eye+4.95*d+vec2(4.3,.1))/vec2(8.6,4.3);
  vec2 delta=(p-eye-2.3*d)*4.95/vec2(8.6,4.3);
  vec2 uv=vec2(0);
  float error=1.;
  z=d.y<-.1?2.12:2.6;
  for(int i=0;i<6;i++){
    vec2 st=start+delta/(2.3+z);
    if(any(lessThan(st,vec2(.0005)))||any(greaterThan(st,vec2(.9995))))return vec4(0);
    uv=slot+st;
    vec2 bytes=textureLod(distances,uv/3.,0.).rg;
    float next=dot(bytes,vec2(256.,1.))*(6./257.);
    if(next<.1){
      if(i>=2)return vec4(0);
      z=i==0?2.76:2.29;
      continue;
    }
    error=abs(next-z);
    z=next;
    if(error<.0025)break;
  }
  if(z>wall+.015||error>.18)return vec4(0);
  uv=vec2(uv.x/3.,uv.y-slot.y);
  vec4 c=index<3.?textureLod(leftViews,uv,0.):index<6.?textureLod(centreViews,uv,0.):textureLod(rightViews,uv,0.);
  c.a*=1.-smoothstep(.035,.18,error);
  return c;
}

void main(){
  vec2 p=pane,d=(p-cameraPosition.xy)/cameraPosition.z;
  float wall;
  vec3 c=backdrop(p,d,wall);
  if(wall>1.82){
    float view=clamp(4.+(p.x-2.3*d.x)/1.5,0.,7.99999);
    float a,b;
    vec4 l=layer(floor(view),p,d,wall,a);
    vec4 r=layer(floor(view)+1.,p,d,wall,b);
    float f=smoothstep(0.,1.,fract(view));
    vec2 w=vec2((1.-f)*l.a,f*r.a);
    if(min(w.x,w.y)>.08){
      float agree=smoothstep(.04,.22,abs(a-b));
      if(a>b)w.x*=1.-agree;
      else w.y*=1.-agree;
    }
    float sum=w.x+w.y;
    vec3 mid=(l.rgb*w.x+r.rgb*w.y)/max(sum,.00001);
    float coverage=mix(smoothstep(.015,.43,sum),sum,step(.93,min(l.a,r.a))*step(abs(a-b),.04));
    c=mix(c,mid,coverage);
  }
  if(!reference){
    // A small bloom immediately surrounding the opal globes.
    vec2 lamp=p+d*2.8-vec2(-.64,2.92);
    c+=vec3(.071,.053,.024)*exp(-dot(lamp,lamp)*2.7);
    c=clamp(c*1.098-.047,0.,1.);
  }
  if(diagram)c=mix(c,vec3(1.,.84,.39),1.-smoothstep(.001,.003,abs(local.x-local.y)));
  gl_FragColor=vec4(c,1.);
}
