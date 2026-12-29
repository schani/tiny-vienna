# TODO

Open issues as of 29 December 2026. Coordinates are map metres (x east, z south).

## Looks

- [ ] Statues follow photographs, but many are not close to them. Under way: shapes from the photos themselves (outline, depth and normals, with a generated back).
- [ ] Trees, vehicles and drawn surfaces (asphalt, stone, plaster, lawn) look like a game. Under way: grown trees with real leaves, new car bodies, photographed materials.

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

- [ ] Vehicles still jam each other: in 400 s with 4,800 people about 40 stand for more than a minute somewhere in the city. They are taken away once nobody looks at them (30 s), or after 75 s when seen from high up; in a close view they stay.
- [ ] Now and then a vehicle grazes a parked car or brakes too late.
- [ ] No prams or dog leads. Brides, evening gowns, musicians' instruments and the horses of the Fiaker are still simple shapes beside the real people.
- [ ] Post vans are plain yellow.

Measure with `scripts/check_traffic.mjs`, `scripts/check_walkers.mjs` and `scripts/check_through.mjs`.

## Speed and phones

- [ ] Never tested on a real phone. Needs the dev server open to the local network, or a deployed build.
- [ ] 120 FPS is not reached on every frame: a full redraw of the Graben takes about 11 ms of graphics time on an M2 Max. iPhone Safari normally caps at 60.
- [ ] The first view stands after about 10 s in the test browser, the whole district after about 40.
- [ ] No pinch-to-zoom; the panel does not collapse on phones.
- [ ] The page settles at about 1.5 GB, plus 1.2 to 2.7 GB of shapes and pictures on the graphics card, and needs up to 5.6 GB for a moment while loading; still too much for most phones. The peak comes while the landmark workers and the ordinary houses overlap.
- [ ] Safari and Firefox are untested.

## Surfaces

- [ ] Gravel and green bike lanes have only about 50 pixels per metre.
- [ ] Phones get façade drawings at half resolution, to save memory.
- [ ] Kerbs and street furniture stand quite true; none has dents or a lean of its own.
- [ ] The large pale-green roof near the Mölkerbastei is bare.
- [ ] Dirt, damage, litter, wall fittings, sagging, odd tiles and the look of chimneys and dormers are invented, not surveyed.

## Façades and shops

- [ ] About 1,350 of 1,700 shopfronts are generic. The city's street panoramas would fix most.
- [ ] About 6 % of the street walls are guessed, and most courtyard and rear walls.
- [ ] No photo found: north-east side of Palais Erzherzog Ludwig Viktor, Elisabethstraße 17, Akademiehof, Schauflergasse end of the Michaelertrakt, south fronts of Steffl and Kärntnerhof.
- [ ] Generic fronts on eight notable buildings at the map edge, among them Palais Porcia and the Griechenbeisl.
- [ ] Simplified ornament: Palais Ferstel, Dorotheum, Ronacher, Künstlerhaus, Kärntnerhof, Michaelertor scrollwork, Winterpalais reliefs, Neue Burg loggia.
- [ ] Künstlerhaus: odd skylight patch on the roof. Ronacher: plain porch panels.
- [ ] Shop details: Knize's amber light, Meinl's side logos, violins in the Steinway-Haus, blank glass at Bristol, Sacher and Anker-Haus.
- [ ] Street stands all follow the one at Seilergasse; no photos found of the two in Kupferschmiedgasse.
- [ ] Hochhaus Herrengasse lacks the black "Post 1014 Wien" band.

## Stephansdom outside

- [ ] The saints in the tabernacles are scans of other works; which saint stands where is not known here.
- [ ] Vestibule of the south tower: vault, panels and the figure on the middle pillar are assumed, no photo of it was at hand.
- [ ] The walls stand 1.2 m higher than the floor within; the foot of the west portal is stretched to make up for it.
- [ ] Not yet tried on a Mac or a phone.

## Stephansdom inside

- [ ] Still shut: the catacombs, the Barbara-, Eligius- and Tirnakapelle, both towers, the gallery of the great organ.
- [ ] Measure the pulpit, the side altars and the pews against a plan; their places are estimated from photographs.
- [ ] Replace the invented inscriptions on the tablets by the real ones; the scans of casts on the piers and altars stand in for the real figures. Six tombs are real, their places in the aisles are estimated.
- [ ] Visitors and Mass: nobody is in the church.
- [ ] High altar: Sebastian and Rochus are missing (no free scans found); a risen Christ and Mark stand in their places.
- [ ] The figures in the windows are panes from other Austrian churches; draw the real ones. Coloured tops and town arms of the aisle windows are proven for some and assumed for the rest; the arms of Hall and Wien are simplified.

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
- [ ] No CI tests; every push to `main` is deployed.

## Ideas

Techniques marked *Later* in [docs/rendering-techniques.md](docs/rendering-techniques.md), among them soft long shadows, contact shadows, a reflecting pond, depth in window reveals, streaming, and leaf and cloud shadows.
