import factors from './vault.json';
import { ORIGIN, TURN } from '../geometry/terrace';

// Only compiled into the near greenhouse materials. No additional sampler.
// scripts/conservatory/probes.mjs integrates the four cosine lobes per cell.
export const greenhouse = /* glsl */ `
#if defined(G_GLASSHOUSE) || defined(G_CONSERVATORY) || defined(G_SHINGLE)
const vec2 garden = vec2(${Math.sin(TURN)},${Math.cos(TURN)});
vec2 housePoint(vec3 w) {
  vec2 p = w.xz - vec2(${ORIGIN[0]},${ORIGIN[1]});
  return vec2(dot(p,vec2(garden.y,-garden.x)),dot(p,garden));
}
#endif
#ifdef G_GLASSHOUSE
const vec4 vaultView[12] = vec4[12](${factors.map((v) => 'vec4(' + v.map((x) => x.toFixed(4)).join(',') + ')').join(',\n')});
bool inVault(vec2 p) { return p.x < -1.1 && p.x > -69.2 && p.y > -9.75 && p.y < (p.x < -32.8 ? 2.65 : 5.09); }
vec3 vaultLight(vec3 w, vec3 n, vec3 sky, vec3 beam, vec2 local) {
  vec2 uv = clamp(vec2((local.y+9.4)/3.9,(w.y-4.17)*.25),vec2(0.),vec2(2.999,1.999));
  int i = int(uv.x)+4*int(uv.y);
  vec2 f = fract(uv);
  vec4 lobes = mix(mix(vaultView[i],vaultView[i+1],f.x),mix(vaultView[i+4],vaultView[i+5],f.x),f.y);
  float front = dot(n.xz,garden);
  float side = 1.-front*front-n.y*n.y;
  float window = dot(lobes, max(vec4(n.y,-n.y,front,-front),vec4(0.))) + side*.36;
  // The rear plaster receives the whole glazed face. Its warm return
  // reaches under the leaves. The wet soil has much lower reflectance.
  float sun = smoothstep(.0,.23,gSolar.y)*gCloud(w.xz);
  vec3 wall = .68*sky + beam*sun*max(0.,dot(gSolar.xz,garden));
  vec3 ground = .52*sky + beam*sun*max(0.,gSolar.y);
  // In the taller, symmetrical hall the glazed barrel spans both
  // shoulders. The café floor sends a warmer return than dark soil.
  if (local.x >= -32.8) {
    float arch = .49 + .37*n.y + .07*front;
    float floorView = .5-.47*n.y;
    return .75*(sky*arch + ground*vec3(.49,.41,.31)*floorView
      + wall*vec3(.41,.35,.28)*(.5-.42*front));
  }
  float faceWall = .5-.43*front;
  float faceFloor = .5-.48*n.y;
  // The rear wall falls out of direct sun in the morning. Light
  // still enters over the ridge and reaches the garden side of the
  // floor. Project the opening onto the horizontal section (probes.mjs)
  // and return that patch via the pale vault, even to upward normals.
  float incidence = dot(gSolar.xz,garden);
  float aperture = max(0.,(7.15*gSolar.y + 9.98*incidence)/12.4);
  float roof = min(aperture,max(0.,gSolar.y));
  vec3 scatter = (sky*.52+beam*roof*.085)*sun;
  // Measure the sky tint on shaded plaster, separately from direct sun
  // reflected by the wall. Leave artificial light at its own white point.
  vec3 daylight = mix(vec3(1.),vec3(1.36,1.25,1.03),smoothstep(.0,.23,gSolar.y));
  return .83*daylight*(sky*min(1.,window) + wall*vec3(.72,.68,.61)*faceWall
    + ground*vec3(.23,.18,.12)*faceFloor + scatter*(.55+.45*n.y));
}
#endif
`;
