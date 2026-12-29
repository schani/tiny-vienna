How the plan.json files of the three waters are made from open data of the City of Vienna (multi-purpose map, ground model, laser scan; CC BY 4.0) and OpenStreetMap.

The scripts run in `~/.cache/tw-scratch/water` (copy them there), with the raw data that `scripts/` already uses. In order:

1. `fm.py`, `osm.py`: surfaces of the multi-purpose map and OpenStreetMap features near the water.
2. `b4.py donaukanal`, `b4.py wienfluss` (they load `b1` areas, `b2` low ground, `b3` heights): floors, stairs, walls, railings, bridges, cuts.
3. `wet.py <key> <n>` with the number of filled gaps that `b4.py` prints; `rails.py <key>`: railings back on their walls.
4. Copy `<key>.json` to `../../<key>/plan.json`; `info.py` writes the texts and cuts to `../../<key>.json`.
5. `pond.py`: everything of the Stadtpark pond.
6. `landings.py <checkout>`: the landings halfway down the stairs of the Donaukanal, which the ground model has at street level.
7. `climbs.py donaukanal <checkout>` (from the scratch directory): two ramps completed up to the street.
8. `heads.py <checkout>`: ground at the ends of the footbridges over the Wien; no cut across the ends of the street bridges.
9. `lower.py`, `rings.py`, `upper.py`, `flights.py`, `rim.py`, each `<checkout>`, in this order: ramps and landings beside the boat stairs, the curved stairs over the portal, two missing flights, heads of the stairs level with the street, earth held up to the street.
   Then `feet.py <checkout>`: treads that are missing at the foot of four flights, two flights that rise evenly.
10. `outer.py <checkout>`: the outer edge of the model along the rivers: a calm line round the ragged survey, the ground up to it, the two cuts through the Donaukanal.

Steps 6 to 10 change plan.json and the cuts in the checkout; a second run of each changes nothing. After them: `scripts/settle_water.py`, and `scripts/build_roads.py` where cuts have changed; `scripts/ramps.py` alone after step 10 (it joins the line with the base of the map).
