// WKW, Passant:innenfrequenz 2024, Kärntner Straße 16/19, pp. 3–4.
// https://www.wko.at/wien/verkehr-betriebsstandort/passantenfrequenz-kaerntnerstrasse-2024.pdf
// Weekday profile, normalised at the late afternoon peak. Before 08:30,
// after 19:00 and away from the shopping streets these are estimates.
const shops = [0.08,.04,.02,.01,.01,.02,.06,.13,.2,.29,.46,.64,.78,.8,.87,.96,1,.92,.88,.74,.57,.46,.32,.17];
const sights = [.03,.01,0,0,0,0,.03,.09,.26,.54,.86,.96,.94,.9,.97,1,1,.92,.78,.6,.43,.32,.21,.1];
const paths = [0,0,0,0,0,0,.1,.26,.39,.61,.77,.86,.96,.93,.94,1,1,.96,.8,.63,.41,.18,.05,0];

export function attendance(hour: number) {
  const h = ((hour % 24) + 24) % 24, i = Math.floor(h);
  const at = (p: number[]) => p[i] + (p[(i + 1) % 24] - p[i]) * (h - i);
  return { shopping: at(shops), visiting: at(sights), walking: at(paths) };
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
