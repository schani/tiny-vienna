uniform sampler2D views, distances, salon;
uniform float evening;
uniform bool diagram;
varying vec2 pane;
const vec2 stepSize = vec2(.72,.48);

vec4 roomFace(float i, vec2 uv) {
  vec2 cell = vec2(mod(i,3.),1.-floor(i/3.));
  return textureLod(salon,(cell+clamp(uv,.001,.999))/vec2(3,2),0.);
}

// The five far faces share a projection centre. A separate capture keeps
// the chandelier and the pastry counter in front of the mirrored wall.
vec3 interior(vec2 p, vec2 slope) {
  vec2 lim = (mix(vec2(-2.5,0),vec2(2.5,3.8),step(vec2(0),slope))-p)
    / (slope+vec2(.000001));
  float z = min(5.,min(lim.x,lim.y));
  vec2 q=p+slope*z;
  vec3 c;
  if(z>=5.) c=roomFace(0.,q/vec2(5,3.8)+vec2(.5,0)).rgb;
  else if(lim.x<lim.y) c=roomFace(slope.x<0.?1.:2.,vec2(z/5.,q.y/3.8)).rgb;
  else c=roomFace(slope.y<0.?3.:4.,vec2(q.x/5.+.5,z/5.)).rgb;
  vec2 island=(p+slope*2.6)/vec2(5,3.8)+vec2(.5,0);
  if(z>2.6){
    vec4 layer=roomFace(5.,island);
    c=mix(c,layer.rgb,layer.a);
    vec2 lamp=(island-vec2(.45,.694))*vec2(1.32,1);
    c+=vec3(1,.62,.22)*.27*exp(-dot(lamp,lamp)*51.);
  }
  // The display has a shallow mirror-topped plinth.
  float shelf=(.71-p.y)/min(slope.y,-.00001);
  if(shelf>0. && shelf<.89){
    vec2 at=p+slope*shelf;
    float shadow=length(vec2(mod(at.x+.4075,.815)-.4075,shelf-.42));
    c=vec3(.18,.135,.092)*(.35+.65*smoothstep(.18,.36,shadow));
    c+=vec3(.13,.095,.054)*smoothstep(.65,.89,shelf);
  }
  return c;
}

// Take a first estimate from a lathed envelope. It prevents the fixed point
// iteration jumping across the narrow neck of a cup on oblique approaches.
float firstDepth(vec2 p,vec2 d) {
  float a=1.+d.x*d.x;
  float nearest=.9;
  for(int i=-1;i<=1;i++){
    float x=p.x-.815*float(i), scale=i==0?1.13:.94;
    float t=(.42-d.x*x)/a;
    float dx=x+d.x*t;
    float h=(p.y+d.y*t-.71)/scale;
    float radius=h<.16?mix(.22,.107,smoothstep(.07,.16,h)):
      .107+.15*smoothstep(.28,.63,h);
    if(h>.7){
      float f=(h-.77)/.43;
      radius=.25*sqrt(max(0.,1.-f*f))*(1.-.19*f);
    }
    float disc=radius*radius*scale*scale-a*dx*dx;
    if(disc>0. && h>-.1 && h<1.24) nearest=min(nearest,t-sqrt(disc/a));
  }
  if(abs(p.y+d.y*.14-.73)<.075)return .092;
  return nearest>.8?.42:nearest;
}

vec4 reproject(vec2 cell,vec2 p,vec2 d,float z,out float depth){
  vec2 slope=(cell-2.)*stepSize;
  vec2 tile=vec2(cell.x,4.-cell.y);
  vec2 base=(p+slope*.42-vec2(-1.8,.545))/vec2(3.6,2.025);
  vec2 delta=(d-slope)/vec2(3.6,2.025);
  vec2 tc;
  float error=1.;
  for(int i=0;i<5;i++){
    tc=base+delta*z;
    if(any(lessThan(tc,vec2(.001)))||any(greaterThan(tc,vec2(.999))))return vec4(0.);
    float next=textureLod(distances,(tile+tc)*.2,0.).r*.84;
    if(next<.005){
      if(i>0)return vec4(0.);
      z=.42;
    }else{
      error=abs(next-z);
      z=mix(z,next,.83);
    }
  }
  depth=z;
  vec4 c=textureLod(views,(tile+tc)*.2,0.);
  c.a*=1.-smoothstep(.015,.065,error);
  return c;
}

vec3 display(vec2 p,vec2 d,vec3 room) {
  vec2 grid=clamp(d/stepSize+2.,0.,3.999);
  vec2 f=smoothstep(0.,1.,fract(grid));
  float seed=firstDepth(p,d);
  vec4 total=vec4(0.);
  float nearZ=1.;
  vec4 taps[4];float depths[4];
  for(int i=0;i<4;i++){
    vec2 corner=vec2(i%2,i/2);
    vec2 weight=mix(1.-f,f,corner);
    float z=1.;
    vec4 tap=reproject(floor(grid)+corner,p,d,seed,z);
    tap.a*=weight.x*weight.y;
    if(tap.a>.075)nearZ=min(nearZ,z);
    taps[i]=tap;depths[i]=z;
  }
  for(int i=0;i<4;i++){
    float w=taps[i].a*(1.-.94*smoothstep(.035,.14,depths[i]-nearZ));
    total+=vec4(taps[i].rgb,1.)*w;
  }
  return mix(room,total.rgb/max(.0001,total.a),smoothstep(.045,.51,total.a));
}

// Reflection of the opposite pale facade, including the deep window recesses.
vec3 street(vec2 p,vec2 d) {
  vec2 q=p+11.*d;
  vec2 a=fract(q/vec2(2.68,4.1))-.5;
  vec2 t=abs(a);
  float arch=max(t.x-.26,t.y-.31);
  float stone=.75+.1*step(.1,fract(q.y*2.8))-.16*step(.44,t.y);
  vec3 c=vec3(1.,.96,.89)*stone;
  if(arch<.0){
    c=vec3(.13,.16,.21)+.11*a.y;
    if(t.x<.014||abs(a.y-.09)<.012)c+=.25;
  }
  if(q.y<3.)c*=.38;
  return mix(c,vec3(.07,.1,.16)+c*.06,evening);
}
void main(){
  vec2 p=pane;
  vec2 d=(p-cameraPosition.xy)/cameraPosition.z;
  vec3 c=display(p,d,interior(p,d));
  float facing=inversesqrt(1.+dot(d,d));
  float reflection=.084+.52*pow(1.-facing,4.);
  c=sqrt(mix(c*c,pow(street(p,d),vec3(2.)),reflection));
  c*=.85+.15*smoothstep(0.,.12,min(1.24-abs(p.x),min(p.y-.7,2.96-p.y)));
  if(diagram){
    vec2 uv=(p-vec2(-1.23,.7))/vec2(2.46,2.26);
    float line=abs(uv.x-uv.y);
    c=mix(c,vec3(1.,.8,.36),1.-smoothstep(.001,.0025,line));
  }
  gl_FragColor=vec4(c,1.);
}
