# TODO

Open issues as of 27 December 2026. Coordinates are map metres (x east, z south).

## Bugs

- [ ] Palais Ferstel: when cut away, the glass roof's bars lie across the courtyard fountain.
- [ ] Two overlapping roofs cut through each other at (300, 400).
- [ ] About 5 m of roof edge stands more than 0.6 m above the roof around it.
- [ ] 1,454 inner walls run down to the ground. Most should be light wells; not checked one by one.
- [ ] 46 windows still fold around wall bends, on turrets and tight curves.
- [ ] Ground-floor back windows may sit partly below ground on steep slopes.
- [ ] The zebra crossing at Opernring has stepped stripe edges.
- [ ] Fountain water can appear a moment before the sculpture while loading.

## Traffic and people

- [ ] Vehicles graze pedestrians: 3 in 95 s with 4,800 people. One bus waited 74 s.
- [ ] Buses cut up to 0.6 m into parked cars near (350, 90).
- [ ] No prams, dog leads or patterned clothes.
- [ ] Post vans are plain yellow.

Measure with `scripts/check_traffic.mjs` and `scripts/check_walkers.mjs`.

## Speed and phones

- [ ] Never tested on a real phone. Needs the dev server open to the local network, or a deployed build.
- [ ] 120 FPS is not reached on every frame: a full redraw of the Graben takes about 11 ms of graphics time on an M2 Max. iPhone Safari normally caps at 60.
- [ ] Loading takes about 9 s in the test browser. Next step: build ordinary houses and ground in workers too.
- [ ] No pinch-to-zoom; the panel does not collapse on phones.
- [ ] The page needs about 1.3 GB in all, perhaps too much for older phones.
- [ ] Safari and Firefox are untested.

## Surfaces

- [ ] Gravel and green bike lanes have only about 50 pixels per metre.
- [ ] Phones get façade drawings at half resolution, to save memory.
- [ ] Kerbs and street furniture only waver with the picture; none has dents or a lean of its own.
- [ ] The large pale-green roof near the Mölkerbastei is bare.
- [ ] Dirt, damage, litter, wall fittings, sagging, odd tiles and the look of chimneys and dormers are invented, not surveyed.

## Façades and shops

- [ ] About 1,350 of 1,700 shopfronts are generic. The city's street panoramas would fix most.
- [ ] About 6 % of the street walls are guessed, and most courtyard and rear walls.
- [ ] No photo found: north-east side of Palais Erzherzog Ludwig Viktor, Elisabethstraße 17, Akademiehof, Schauflergasse end of the Michaelertrakt, south fronts of Steffl and Kärntnerhof.
- [ ] Generic fronts on eight notable buildings at the map edge, among them Palais Porcia and the Griechenbeisl.
- [ ] The map edge cuts through about 20 listed buildings, among them the Schottenstift and Melkerhof.
- [ ] Simplified ornament: Palais Ferstel, Dorotheum, Ronacher, Künstlerhaus, Kärntnerhof, Michaelertor scrollwork, Winterpalais reliefs, Neue Burg loggia.
- [ ] Künstlerhaus: odd skylight patch on the roof. Ronacher: plain porch panels.
- [ ] Shop details: Knize's amber light, Meinl's side logos, violins in the Steinway-Haus, blank glass at Bristol, Sacher and Anker-Haus.
- [ ] Street stands all follow the one at Seilergasse; no photos found of the two in Kupferschmiedgasse.
- [ ] Hochhaus Herrengasse lacks the black "Post 1014 Wien" band.

## Statues

- [ ] Wording not confirmed by a photo: Joseph II, Albrecht, Kaiser Franz, Papstkreuz, National Library, parts of Otto Wagner, Mariensäule and Pestsäule.
- [ ] Left blank because unreadable: 19 of 28 shields and ribbons on Erzherzog Karl, panels on both Heldenplatz riders, some small lines.
- [ ] Crude ornament: Albrecht's garlands, Gutenberg's wreath, roses on Grün and Lenau, tablet frames of the Mariensäule and Pestsäule.
- [ ] Details without a usable photo: Neue Aula, Jesuitenkirche, Peterskirche side porches, angels on Am Hof, several saints, the Dom's Bischofstor.
- [ ] Left out for lack of proof: corner figures on Palais Lobkowitz and Palais Erzherzog Ludwig Viktor.
- [ ] Missing: two wall memorials on the Dom, one unidentified sculpture near the eastern edge.
- [ ] Neue Burg figures have generic faces.

## Data

- [ ] Kappazunder street panoramas: the package for the Graben was requested on 24 December 2026 and has not arrived. Then cut views (`scripts/pano_views.py`), correct shopfronts and façades, and request Kärntner Straße.
- [ ] Before using panoramas, check the city's anonymisation list. Keep the raw downloads until coverage is confirmed.
- [ ] Street lamps near the edge are placed by spacing; the city's lamp data does not reach there.
- [ ] Roof furniture, on 40 test roofs: 20 % of the chimneys and 36 % of the dormers were missed; 25 % and 19 % of the drawn ones were wrong.
- [ ] 88 of 1,194 roofs are more than 1.5 m off the 2015 laser model, mostly attics built since.
- [ ] Source and licence of `reference/streets/neuer-markt/2.jpg` and `3.jpg` are unknown; they are not in the repository.

## Project

- [ ] No licence chosen for the code.
- [ ] The browser tests (clicks, frame cost, loading) are not in the repository.
- [ ] No CI and no deployment.

## Ideas

Techniques marked *Later* in [docs/rendering-techniques.md](docs/rendering-techniques.md), among them soft long shadows, contact shadows, a reflecting pond, depth in window reveals, streaming, and leaf and cloud shadows.
