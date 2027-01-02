// Shared by the furniture and both crowd materials. Keep the room geometry
// and its assets behind the near-house import.
export const cafeCentre = -16.95, cafeFloor = 0.95;
export const cafeDatum = { value: 0 };

export const cafeLight = /* glsl */ `
        float brEnd = max(abs(q.x)-8.45,0.);
        vec2 strip = vec2(q.z+5.79,brEnd);
        float bar = 1./(1.+6.*dot(strip,strip)+5.*pow(abs(q.y-.61),2.));
        vec2 back = vec2(q.z+8.27,brEnd);
        float shelf = 1./(1.+4.*dot(back,back)+1.7*pow(abs(q.y-1.8),2.));
        // No fitting above the centre door. The upper tables have
        // their own two higher pendants over the mezzanine.
        float brLampX=clamp(floor(abs(q.x)/3.75+.5),1.,4.)*3.75;
        vec2 lamp=vec2(abs(q.x)-brLampX,abs(q.z-1.57)-1.88);
        float brDown=3.0+step(10.54,q.x)*step(1.57,q.z)*2.89-q.y;
        float brOn=smoothstep(.045,.29,brDusk);
        float brBeam=max(.08,.44*brDown);
        float pool=smoothstep(-.1,.12,brDown)/(1.+dot(lamp,lamp)/(brBeam*brBeam));
        // Eleven smaller pendants, 1.5 m apart over the bar. Use the
        // nearest filament, with the same falloff at each cell boundary.
        vec3 brFilament = q - vec3(clamp(floor(q.x/1.5+.5),-5.,5.)*1.5,2.33,-6.1);
        float brSpot = smoothstep(-.08,.18,-brFilament.y)/(1.+2.8*dot(brFilament,brFilament));
        // Light reflected from limestone in the sun, then local fittings at dusk.
        float brBounce=.017*(1.-brDusk)*smoothstep(-8.,3.,q.z);
        float brWarm=(.09+brDusk)*(.47*bar+.20*shelf+.27*brSpot)+(.014+.44*brOn)*pool;
        outgoingLight+=diffuseColor.rgb*(vec3(1.,.81,.58)*brBounce+
          vec3(1.,.72,.52)*brWarm*(1.-.62*metalnessFactor));
`;
