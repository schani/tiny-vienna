// Building-wide state, updated once per clock tick. The three thresholds
// are for flats, offices and stair lights. The last component follows dusk.
export function windowUse(hour: number, windows: number, out: { set(a: number, b: number, c: number, d: number): unknown }) {
  const night = Math.min(1, windows / 1.45);
  const awake = Math.min(1, Math.max(0, (hour - 5) / 2), Math.max(0, (24 - hour) / 2.75));
  const work = Math.min(1, Math.max(0, (hour - 6) / 2), Math.max(0, (21 - hour) / 3));
  // Office fronts around the Graben are nearly dark after close. Keep
  // occupied flats brighter and let the stair timer outlast the offices.
  out.set(0.012 + night * (0.016 + 0.128 * awake), 0.009 + 0.35 * work * (0.16 + 0.84 * night), 0.036 + 0.38 * night, 0.032 + windows);
}

export const WINDOW_ROOMS = /* glsl */ `
uniform vec4 gWindowUse;

// Integrated coverage of a strip narrower than a pixel.
float wBand(float x, float h, float px) {
  return clamp((h-abs(x))/px+.5,0.,min(1.,2.*h/px));
}
float wRect(vec2 p, vec2 h, float px) {
  return wBand(p.x,h.x,px)*wBand(p.y,h.y,px);
}

vec3 wRoom(vec2 uv, vec2 size, vec2 ray, vec2 id, float opening, float pixel, out vec3 emission) {
  // A run of five bays has a pair and a triple. One upright line in
  // fifteen is the landings, with a single switch for the whole column.
  float bay = mod(id.x,5.);
  bool stairs = mod(id.x,15.)==0.;
  float first = step(mod(id.x-bay,15.),.1);
  vec2 flatKey = vec2(id.x-bay+first+step(2.+first,bay)*2.,id.y);
  if(stairs) flatKey=vec2(id.x,-37.);
  vec3 home = fract(vec3(.1031,.1030,.0973)*flatKey.xyx);
  home += dot(home,home.yzx+33.33);
  home = fract((home.xxy+home.yzz)*home.zyx);
  vec3 item = fract(vec3(.1031,.1030,.0973)*(id.xyx+5.37+opening));
  item += dot(item,item.yzx+33.33);
  item = fract((item.xxy+item.yzz)*item.zyx);
  bool attic = size.y<1.55;
  bool office = !stairs && !attic && home.z<.29;
  float limit = stairs ? gWindowUse.z : office ? gWindowUse.y : gWindowUse.x;
  float lit = smoothstep(home.x-.014,home.x+.014,limit);
  // Most incandescent rooms are 2700–3000 K in linear RGB.
  vec3 lamp = mix(vec3(1.,.411,.122),vec3(1.,.496,.19),home.y);
  if(office || home.y>.898) lamp=mix(vec3(1.,.635,.357),vec3(.854,.90,1.),home.y);
  lamp *= lit*gWindowUse.w*(.45+.85*fract(home.y*9.3));

  // The outer sash lies in the actual front. Project through to the
  // second sash, then the drapes, furniture and the first room wall.
  float px=clamp(pixel,.002,.155);
  vec2 p=(uv-vec2(.5,0.))*size;
  vec2 inner=p+ray*.157;
  float depth=3.4+home.y*1.85;
  float ceiling=size.y+(attic?.17:.32+.32*home.z);
  vec2 run=(vec2((ray.x<0.?-1.:1.)*(1.95+home.z)-p.x,(ray.y<0.?-.81:ceiling)-p.y)) /
    mix(min(ray,vec2(-.001)),max(ray,vec2(.001)),step(vec2(0.),ray));
  float hit=min(depth,min(run.x,run.y));
  vec2 wall=p+ray*hit;
  float top=smoothstep(ceiling-.08,ceiling,wall.y);
  float floorLight=1.-smoothstep(-.81,-.74,wall.y);
  float wallLight=.145+.155*top+.078*clamp(wall.y/ceiling,0.,1.);
  float fine=1.-smoothstep(.035,.125,px);
  vec3 behind=mix(vec3(.018,.022,.026)*(.79+top*.72),vec3(.042,.027,.016),floorLight);
  float glow=wallLight;
  {
    // A recessed bookcase, or the edge of a landing. Lines are filtered
    // in metres, with their mean coverage kept when they get too small.
    float blur=px*(1.+.45*hit);
    vec2 shelf=p+ray*(depth-.48);
    float dark=wRect(shelf-vec2((home.z-.5)*2.8,.39),vec2(.82,1.17),blur)*smoothstep(depth-.48-blur,depth-.48+blur,hit);
    float books=mix(.5,fract(shelf.x*12.+item.x),fine);
    float stack=wBand(fract(shelf.y*2.7)-.5,.31,blur*2.7);
    float shelfTone=mix(.48,.17+.17*books,stack);
    if(stairs) {
      vec2 rail=p+ray*.96;
      float rake=rail.y-.57*rail.x;
      float spindles=wBand(fract(rail.x*6.2)-.5,.05,px*6.2)*wBand(rake-.47,.43,px);
      dark=max(spindles,max(wBand(rake-.914,.032,px),wBand(rake,.093,px)));
      shelfTone=.16;
    }
    glow*=1.-dark*(1.-shelfTone);
    behind*=1.-dark*.48;
    // The shade, flex and light on the ceiling share the same fixture.
    float hanging=office?.065:.37+.21*home.y;
    vec2 light=p+ray*1.42-vec2((home.z-.5)*1.22,ceiling-hanging);
    float lum=wRect(light,office?vec2(.54,.037):vec2(.174+.047*home.y-.32*clamp(light.y,-.096,.096),.096),px*1.76);
    float wire=wBand(light.x,.006,px)*wBand(light.y-hanging*.5,hanging*.5,px);
    float visible=smoothstep(1.42-px,1.42+px,hit);
    glow+=visible*(lum*2.14-.086*wire);
    behind+=visible*vec3(.044,.037,.029)*lum;
    if(lit>0.) glow+=.34*top/(1.+2.8*dot(vec2(wall.x-(home.z-.5)*1.22,hit-1.42),vec2(wall.x-(home.z-.5)*1.22,hit-1.42)));
    if(fine>0. && item.y>.945 && !stairs) {
      vec2 person=p+ray*1.05-vec2((item.z-.5)*1.05,.69);
      float head=wBand(length(person*vec2(1.,.795)),.098,px*1.5);
      float body=wBand(length((person+vec2(.017,.454))*vec2(1.,.53)),.208,px*1.5);
      float shade=fine*max(head,body)*step(1.05,hit);
      glow*=1.-.93*shade;
      behind*=1.-.66*shade;
    }
  }
  vec2 curtain=p+ray*.285;
  float x=curtain.x/size.x;
  float cloth=0.,fold=1.;
  if(!stairs && item.x<(office?.42:.06)) {
    float lengthDown=size.y*(.17+.75*item.z);
    cloth=smoothstep(-px,px,curtain.y-size.y+lengthDown);
    fold=.77+.17*cos(139.*curtain.y)*(1.-smoothstep(.007,.025,px));
  } else if(!stairs && !office && item.x<.55) {
    float gap=.04+.33*item.y;
    float curve=.023*curtain.y*(size.y-curtain.y);
    cloth=smoothstep(-px,px,(abs(x+.094*(item.z-.5))-gap)*size.x-curve);
    if(item.z>.75) cloth=.69+.31*cloth;
    float t=curtain.x*(53.+14.*item.y)+.13*curtain.y+1.12*sin(16.*curtain.x+item.z*12.);
    fold=.83+(.17*cos(t)+.064*cos(2.*t+.57))*(1.-smoothstep(.01,.053,px));
  }
  behind=mix(behind,vec3(.165,.155,.134)*fold,cloth);
  float pool=clamp(1.-abs(uv.x-.44)*.67-.41*(1.-uv.y),.18,1.);
  glow=mix(glow,(.162+.307*pool)*fold,cloth);
  behind*=.86+.19*uv.y;
  if(fine>0. && item.y<.135 && !stairs) {
    vec2 pot=p+ray*.225-vec2((item.z-.5)*size.x*.68,0.);
    float clay=wRect(pot-vec2(0.,.093),vec2(.085+.16*clamp(pot.y,0.,.18),.093),px);
    vec2 leaf=pot-vec2(0.,.334);
    float crown=wBand(length(leaf),.142+.035*cos(leaf.x*35.+leaf.y*22.)+.033*cos(leaf.y*51.),px);
    crown *= .78+.22*cos(leaf.x*51.+leaf.y*23.);
    float plant=fine*max(clay,crown);
    behind=mix(behind,mix(vec3(.125,.045,.023),vec3(.027,.074,.023),crown),plant);
    glow*=1.-.86*plant;
  }
  // The frame masks everything farther inside, including the lamp.
  float edge=min(.5*size.x-abs(inner.x),min(inner.y,size.y-inner.y));
  float frame=1.-smoothstep(.024-.55*px,.024+.55*px,edge);
  if(!office && !attic) frame=max(frame,max(wBand(inner.x,.026,px),wBand(inner.y-.707*size.y,.027,px)));
  // Coverage of the thin crossbars falls a little faster than that of
  // the opening. Match the mean of 450 panes sampled at 40 x 60 points
  // per pane (scripts/check_window_rooms.mjs), fading only the residual.
  float coverage=(1.-fine)*(.024-.006*min(2.,abs(ray.x)));
  emission=lamp*mix(max(.0,glow),.036,frame)*(1.-coverage);
  return mix(behind,vec3(.19,.174,.15)*(.63+.27*item.x),frame)*(1.+coverage);
}
`;
