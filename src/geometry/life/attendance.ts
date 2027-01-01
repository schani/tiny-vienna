// WKW, Passant:innenfrequenz 2024, Kärntner Straße 16/19, pp. 3–4.
// https://www.wko.at/wien/verkehr-betriebsstandort/passantenfrequenz-kaerntnerstrasse-2024.pdf
// Both directions, Thursday 10 October 2024. Half-hour totals beginning
// at 08:30, through the 18:30–19:00 count. The peak is 2,697 at 17:00.
const gates = [
  537, 658, 927, 1233, 1636, 1880, 2173, 2349, 2291, 2365, 2626,
  2685, 2502, 2115, 2016, 2084, 2292, 2697, 2598, 2631, 2428,
];
// Outside counting hours and away from shopping streets these are estimates.
const early = [.08,.04,.02,.01,.01,.02,.06,.13,.18];
const late = [.84,.57,.46,.32,.17,.08];
const sights = [.03,.01,0,0,0,0,.03,.09,.26,.54,.86,.96,.94,.9,.97,1,1,.92,.78,.6,.43,.32,.21,.1];
// Commuters wait at transit stops before most shops open.
const stops = [.16,.05,.03,.02,.03,.23,.53,.88,1,.83,.7,.68,.8,.76,.76,.84,.95,1,.91,.76,.58,.54,.48,.32];
const paths = [0,0,0,0,0,0,.1,.26,.39,.61,.77,.86,.96,.93,.94,1,1,.96,.8,.63,.41,.18,.05,0];

export function attendance(hour: number) {
  const h = ((hour % 24) + 24) % 24, i = Math.floor(h);
  const at = (p: number[]) => p[i] + (p[(i + 1) % 24] - p[i]) * (h - i);
  const sample = h * 2 - 17, k = Math.floor(sample);
  const here = (j: number) => j < 0 ? early[8] : j >= gates.length ? late[0] : gates[j] / 2697;
  const shopping = h >= 8 && h < 19 ? here(k) + (here(k + 1) - here(k)) * (sample - k) : h < 8 ? at(early) : late[i-19] + (late[i-18] - late[i-19]) * (h-i);
  const tours = Math.max(0, Math.min(1, (h - 8.5) / 1.5, (21 - h) / 3));
  return { shopping, tours, transit: at(stops), visiting: at(sights), walking: at(paths) };
}

// Catchments around the actual monument positions in statues.json,
// not walkable polygons. The walk grid and line of sight decide every step.
// Additional people on a dry summer afternoon, drawn from outlying routes.
// References: reference/streets/{schottenkirche,heldenplatz,neue-burg}.
export const outings: [string,number,number,number,number,number][] = [
  ['Freyung',-335,-618,44,20,36],
  ['Heldenplatz',-424,23,50,51,72],
  ['Heldenplatz',-492,-59,47,43,40],
  ['Burgtor',-520,44,37,32,23],
  ['Volksgarten',-637,-245,76,118,55],
  ['Burggarten',-332,204,75,65,45],
  ['Stadtpark',697,196,63,110,53],
  ['Opernring',-65,338,65,26,22],
  ['Schottentor',-589,-824,56,30,19],
];
