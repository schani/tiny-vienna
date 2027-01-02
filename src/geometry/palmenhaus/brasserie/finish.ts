import { trees } from './plan';

// All brasserie batches use the same frame before the city transform. Project
// the reflected ray onto the garden windows or roof. Intersect it with the
// planting plan for the large masses that interrupt those bright reflections.
// Only the polished horizontal tops pay for this approximation.
export const reflected = `
  vec3 brRay=normalize(q-brEye);
  float brFresnel=.045+.86*pow(1.-abs(brRay.y),5.);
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
  vec3 brScene=mix(vec3(.12,.087,.042),vec3(1.55,1.44,1.29),brSky);
  brScene=mix(brScene,vec3(.043,.089,.018),brCover);
  outgoingLight=mix(outgoingLight,brScene*(1.-.92*brDusk),brFresnel);
`;

export const oakGrain = `
  vec2 brWood=vec2(q.x+q.z,q.y);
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
    outgoingLight*=1.+.022*brFlaw-.044*brPath*(1.+brWear);
  }
`;
