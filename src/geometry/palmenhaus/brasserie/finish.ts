import { trees, centre, troughs } from './plan';

// All brasserie batches use the same frame before the city transform. Project
// the reflected ray onto the garden windows or roof. Intersect it with the
// planting plan for the large masses that interrupt those bright reflections.
// Only the polished horizontal tops pay for this approximation.
export const reflected = `
  vec3 brRay=normalize(q-brEye);
  float brFresnel=.052+.79*pow(1.-abs(brRay.y),5.);
  brRay.y=abs(brRay.y);
  float brT=min((12.4-q.y)/max(.01,brRay.y),(5.05-q.z)/max(.01,brRay.z));
  vec3 brHit=q+brT*brRay;
  vec2 brBars=vec2(brHit.x,brHit.y+brHit.z);
  vec2 brEdge=abs(fract(brBars/vec2(.747,1.18)+.5)-.5);
  vec2 brAA=min(vec2(.3),fwidth(brBars));
  vec2 brPane=smoothstep(vec2(.014)-brAA,vec2(.043)+brAA,brEdge);
  float brSky=brPane.x*brPane.y*step(abs(brHit.x),15.8)*step(-9.4,brHit.z);
  float brCover=0.;
  ${trees
    .map(
      ([x, z]) => `{
    vec3 d=vec3(${x.toFixed(2)},6.2,${z.toFixed(2)})-q;
    float t=clamp(dot(d,brRay),0.,brT);
    vec3 h=d-brRay*t;
    brCover=max(brCover,1.-smoothstep(1.45,2.27,length(h*vec3(1.,.58,1.))));
  }`,
    )
    .join('\n')}
  // Silhouettes of the bamboo in front of the glazing and the west
  // ficus. The glass below the sill is screened by the banquette.
  ${[...troughs, [-30.7, -0.89]]
    .map(
      ([x, z], i) => `{
    vec3 d=vec3(${(x - centre).toFixed(2)},${i === troughs.length ? '4.02' : '2.13'},${z.toFixed(2)})-q;
    float t=clamp(dot(d,brRay),0.,brT);
    vec3 h=d-brRay*t;
    brCover=max(brCover,1.-smoothstep(.21,.55,length(h*vec3(1.,.23,1.))*${i === troughs.length ? '.32' : '1.'}));
  }`,
    )
    .join('\n')}
  brSky*=smoothstep(1.06,1.34,brHit.y);
  vec3 brScene=mix(vec3(.028,.021,.019),vec3(.41,.36,.29),brSky);
  brScene=mix(brScene,vec3(.011,.027,.008),brCover);
  float vein=sin(q.x*26.+q.z*34.+sin(q.z*12.)+2.*sin(q.x*6.));
  outgoingLight*=.93+.052*vein+.082*smoothstep(.98,1.,vein);
  outgoingLight=mix(outgoingLight,brScene*(1.-.92*brDusk),brFresnel);
`;

export const oakGrain = `
  vec2 brWood=abs(q.y-2.89)<.004 ? q.xz : vec2(q.x+q.z,q.y);
  float brVein=brWood.x*193.+3.*sin(2.5*brWood.y+sin(4.*brWood.x));
  outgoingLight*=1.+.064*sin(brVein)*(1.-smoothstep(.35,2.,fwidth(brVein)));
`;

export const patina = `
  // Low-angle stone wear is strongest where people cross the floor.
  if(q.y<.004){
    vec2 p=q.xz;
    float brPath=exp(-.73*p.x*p.x)+exp(-.91*(p.y+3.6)*(p.y+3.6));
    float brFlaw=sin(9.*p.x+3.*sin(p.y*6.))*sin(7.*p.y+sin(12.*p.x));
    float brScratch=dot(p,vec2(115.,87.))+sin(10.*p.y);
    float brWear=smoothstep(.94,1.,sin(brScratch))*(1.-smoothstep(.3,2.,fwidth(brScratch)));
    float brDirt=1.-smoothstep(.001,.0045,abs(q.y+.005));
    outgoingLight*=1.+.048*brFlaw-.122*brPath*(1.+brWear)-.22*brDirt;
    outgoingLight+=brDusk*bar*vec3(.39,.074,.019);
  }
`;

// The seam sits just in from the rolled edge. Folds fan out from the piping,
// disappearing at distance as the pixel footprint overtakes the seam width.
export const upholstery = `
  if(q.z< -5.0 && q.z> -5.5){
    float strip=abs(dot(normal,normalize(vViewPosition)));
    outgoingLight+=vec3(.49,.25,.18)*brDusk*pow(1.-abs(strip-.37),17.);
  }
  vec2 brHem=min(brUV,1.-brUV);
  float brEdge=min(brHem.x,brHem.y);
  float brFoot=fwidth(brEdge);
  float brPiping=1.-smoothstep(.003,.009+brFoot,abs(brEdge-.044));
  float brRoll=1.-smoothstep(.02,.19,brEdge);
  float brFold=sin(187.*(q.x+q.y+q.z)+sin(q.z*83.)+brEdge*14.);
  float brFade=1.-smoothstep(.009,.06,brFoot);
  outgoingLight*=1.+brRoll*(.04+brFade*(.012*brFold-.12*brPiping));
  outgoingLight+=vec3(.004,.003,.002)*brRoll*(1.-.85*brDusk);
`;

// Reflect the row of pendants against the polished bar and the matching
// panels behind the bottles. The mirror image follows the viewer.
export const barFinish = `
  if(q.z < -5.77 && abs(q.x)<8.55){
    // Soft bottle-neck silhouettes at the bottom of the panel above
    // each cabinet. The upper part is beyond the reach of its shelf light.
    if(q.y>2.59 && q.y<3.16 && q.z< -8.1){
      float bottle=floor(q.x*8.+.5);
      float height=2.81+.086*sin(bottle*4.73);
      float span=.045-.024*smoothstep(height-.05,height+.02,q.y);
      float across=abs(q.x-bottle*.125);
      float neck=(1.-smoothstep(span-.019,span+.019,across))*(1.-smoothstep(height+.05,height+.13,q.y));
      outgoingLight*=1.-.38*neck*brDusk;
    }
    if(q.z> -5.84 && q.y>1.006 && q.y<1.12){
      float highlight=exp(-14000.*pow(abs(q.y-1.086),2.));
      outgoingLight+=vec3(.35,.21,.088)*brDusk*highlight;
    }
    vec3 brV=q-brEye;
    vec3 brMirror=q.y>2.6 ? vec3(brV.xy,-brV.z):vec3(brV.x,-brV.y,brV.z);
    float brT=q.y>2.6 ? (-6.1-q.z)/max(.001,brMirror.z):(2.19-q.y)/max(.001,brMirror.y);
    vec3 brImage=q+brMirror*brT;
    vec2 brOff=vec2(mod(brImage.x+.75,1.5)-.75,q.y>2.6?(brImage.y-2.19)*.42:brImage.z+6.1);
    float brSpot=1.-smoothstep(.01,.18,length(brOff));
    outgoingLight+=vec3(1.,.62,.31)*brDusk*brSpot*(q.y>2.6?.042:.29)*step(abs(brImage.x),7.62);
  }
`;

// Strip lights form narrow highlights on the stool legs, taps and glass.
export const barRim = `
  if(q.z < -4.74 && abs(q.x)<8.58 && q.y<2.52){
    vec3 brView=normalize(vViewPosition);
    float brN=clamp(dot(normal,brView),0.,1.);
    float brRim=pow(1.-brN,3.);
    float brStrip=pow(max(0.,1.-abs(brN-.79)),22.);
    float brTube=smoothstep(1.90,2.34,q.y)*step(-6.2,q.z)*(.16+.67*brRim+.24*brStrip);
    outgoingLight+=vec3(1.,.78,.48)*brDusk*smoothstep(-8.10,-7.46,q.z)*(.031+.29*brRim+.33*brStrip+brTube*.7);
  }
`;
