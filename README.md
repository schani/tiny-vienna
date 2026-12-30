# Tiny Wien

A real-time 3D map of Vienna's 1st district, in the manner of [Tiny Oslo](https://tinyoslo.com/): **[schani.github.io/tiny-vienna](https://schani.github.io/tiny-vienna/)**. Three.js; every mesh is generated from open data or from code written against photographs, except the statues inside the Stephansdom, which are public-domain scans of plaster casts, and the cars, whose bodies come from an open simulator.

```bash
npm install
npm run dev
```

Every push to `main` puts the built map online (`.github/workflows/deploy.yml`).

## What it covers

The whole 1st district, 292 ha inside the Ring, the Danube Canal, the Wien and the Zweierlinie. The edge (`src/outline.json`, used by the app and by `scripts/outline.py`) is the border of the district, drawn out by 8 m. The middle 895 × 992 m has building records from OpenStreetMap; the ring round it takes its blocks and courtyards from the city's base map.

- **Buildings:** 763 inner records and 3158 outer blocks. Landmarks are modelled one by one from photographs (`src/geometry/heroes/`). Ordinary façades follow per-building notes taken from photographs (`public/data/facades.json`); walls without a photo get a neutral guess.
- **Roofs:** shapes from the city's LOD2.1 roof model, checked against the 2015 laser surface model, which also fills the gaps. Chimneys, dormers and housings are measured from the surface model and the 2025 orthophoto; roof windows, solar panels and colours come from the orthophoto. Shape and covering of dormers, brick or render, pots, moss and wear are invented.
- **Streets:** surfaces, kerbs, paint, crossings, tram tracks, garage ramps, lamps, signals, benches, bollards, café gardens and shops at mapped positions.
- **Roof coverings:** what lies where on the roofs (tiles, copper, gravel, terraces, planting) in patches traced from the 2025 orthophoto; so are red ridge tiles, parked cars, umbrellas and tents.
- **On foot:** 🚶 or `G` puts you on the pavement: mouse to look, `W` `A` `S` `D` to run as fast as in Doom, Shift to stroll, Space to jump, Esc to go back up. Fast movement blurs, and a minimap turns with you.
- **Statues:** 189 monuments on the tour and 887 works on façades and roofs, modelled from photographs with a signed-distance kit, see [sculpture/README.md](sculpture/README.md).
- **Life:** pedestrians, cars, buses, trams, taxis and Fiakers on the mapped network.
- **Light and weather:** the sun follows Vienna's sky for any hour and season; *Now* takes both from the clock. Rain, snow, fog, bare and autumn trees.
- **Advent:** street lights and the markets on Stephansplatz, Am Hof and Freyung, modelled on the 2025/26 season. Winter shows them until spring.

## Data

Run in this order; each script names its sources, inputs and Python packages at the top.

| Script | Output |
| --- | --- |
| `fetch_area.py` `osm`, `wfs`, `tiles`, `photo`; `build_photo.py` | raw data for the whole outline, added to what is there: OpenStreetMap, the city's layers (`scripts/ogd`, `scripts/raw_ogd`), roof and block models, orthophoto; `reference/streets/ortho/district-z19.jpg`. Rerun when the outline grows |
| `build_city_data.py`, `add_uncovered_outlines.py`, `grow_city.py`, `build_trees.py` | `innere-stadt.json`: buildings, roads, parks, 6259 trees. `grow_city.py` adds roads, tram lines, parks, squares, water and courtyards beyond the middle |
| `build_fmzk_bays.py` | `scripts/ogd/fmzk-bays.json`: city base map for the bays; rerun when the outline grows |
| `build_ground_fill.py`, `build_roads.py` (with `ramps.py`), `build_paint.py`, `build_roads.py` again | `roads-detail.json`: ground surfaces, paint, ramps, outer blocks. `ramps.py` also opens the ground for the river beds that landmarks bring with them (`cuts` in their .json); run it alone when those change. `features.plate` is the base of the map without its pits: sheet, side and rim |
| `build_context_meta.py` | `context-meta.json`: names of the outer blocks |
| `build_roofs.py` (with `roof_survey.py`, `roof_check.py`, `roof_pieces.py`, `roof_look.py`, `roof_learn.py`) | `roofs.bin`; rerun after any change to buildings or outer blocks. `learn` as argument also relearns `roof_trees.json` from the labelled roofs in `roof_labels.json` |
| `build_cover.py`, `build_ridges.py`, then `fix_roofs.py` | `cover.bin`: coverings of the roofs; `ridges.json`: roofs with red ridges; `roofs.bin` again, with what `scripts/ogd/roof-fixes.json` puts right: false solar panels, missing ones and roof windows |
| `build_terrain.py` | `terrain.bin`: street heights from the city's 1 m ground model; rerun after any change to streets or buildings |
| `landmark_facts.py` `<x> <z> <radius> <folder>` | what the data know about one place: records, roof faces, heights, orthophoto; to model a landmark |
| `facade_quarters.py` `<folder>`, `street_photos.py` `index`, `show`, `commons` | which houses have no façade notes yet, by quarter; free street photographs (Panoramax, KartaView, Wikimedia Commons) that show a given house, for reference only |
| `pano_views.py` | street-level views cut from the city's Kappazunder panoramas, for reference only |
| `build_streetscape.py`, `build_shops.py`, `build_traffic.py` | `streetscape.json`, `shops.json`, `traffic.json`. After the outline has grown, `keep_inner.py <commit before>` puts back the street furniture that was settled before |
| `build_umbrellas.py` | umbrellas, tents and laid tables in `streetscape.json`, from `scripts/ogd/umbrellas.json` |
| `build_parking.py` | parked cars in `traffic.json`, as on the orthophoto. Then `CLEAR=1 node scripts/check_traffic.mjs 120 4800 150` until nothing is hit: it takes away the cars that stand in the way |
| `split_crossings.py` | zebra crossings round a whole junction, one per arm, in `roads-detail.json`. Run after `build_roads.py` |
| `add_tree_species.py`, `build_street_signs.py`, `settle_furniture.py` `<checkout>` | genus of the trees in `innere-stadt.json`; street name plates, and furniture moved off the carriageway, in `streetscape.json`. Run in this order after the ones above |
| `merge_facades.py` `<notes …>` | `facades.json`: notes of single houses, with houses alike where no photo was found (`photo: "like:<id>"`); can be repeated |
| `settle_water.py`, `node scripts/settle_off.mjs` | trees and furniture at the rivers on the right side of the walls, then how far below or over the street each thing stands (`off`): quays, bastion, tram loop, ramps. Rerun when one of these changes |
| `node scripts/settle_roofs.mjs` | heights in `roofs.bin` from the ground the app puts each house on, instead of from its lowest corner. After `build_roofs.py`, `fix_roofs.py` and `build_terrain.py` |
| `node scripts/build_walks.mjs [key …]`, then `node scripts/build_arcade_ways.mjs` | floors and piers of arcades and passages from the models (`walks` in the landmark files and `src/geometry/heroes/walks.json`), and the footpaths through them. Before `merge_ways.mjs` |
| `node scripts/check_bases.mjs [0.5 \| all] [name …]` | do the landmarks stand on their streets? How high the street lies against each model, side by side, in a second. Look at it after a new landmark, a new `base` or a change in `terrain.ts`; a side may be off by as much as the real street falls (the number before the sides), not more. Surveyed bases: `base` in the landmark files, `SURVEYED` in `src/geometry/onGround.ts` for those in heroes/ |
| `node scripts/check_rims.mjs [0.08] [place … \| steps \| ways]` | do the models with ground of their own (`below.ts`: Schottentor, Mölkerbastei, Maria am Gestade, Dominikanerkirche, Hohe Brücke, Ruprechtskirche) meet the street all round? Lists each stretch of rim with a step that is no kerb, tread or wall, and with `ways` the footways that jump. After a change in `terrain.ts`, `below.ts` or one of these models; then `merge_ways.mjs` (ways of the stairs and terraces: `reference/landmarks/below/walk.json`), `settle_off.mjs` and `check_walkers.mjs 20 2400 1 below`, which must tell of nobody in walls, in the air or in the earth |
| `node scripts/build_steps.mjs` | `steps.bin`: stairs, ramps and terraces in front of the landmarks, from the models on the ground the app puts them on, so that feet stand on them; their outlines into `walks.json`. Rerun when such stairs, a `base` or a `yard` change, then `merge_ways.mjs` and `settle_off.mjs` |
| `node scripts/build_supports.mjs` | walls, piers and buttresses that stand in the open on the map (Minoritenkirche, Landtmann, Börse, Imperial, Künstlerhaus), from the models into `walks.json`. Rerun when one of these models changes, then `merge_ways.mjs` |
| `node scripts/merge_ways.mjs` | footpaths off the streets into `traffic.json`, from `reference/landmarks/*/walk.json`. After `build_traffic.py` |
| `npm run statues` | `statues.bin`, `statues.json`; rerun `build_streetscape.py` when a statue is added or moved |
| `node scripts/trees/bake.ts [trees] [leaves] [boughs] [barks] [tufts] [litter] [name …]` | `public/data/trees/` and `src/geometry/flora/models.json`: grows the trees by the habit of their species and draws their leaves and bark from the scans in `reference/trees`; `boughs` are pictures of whole boughs for trees further off, made of the same leaves; `species.ts` says what each is like. Half a minute for the trees (those whose recipe is unchanged are kept), one to two for all leaves. Needs ImageMagick. Look at them with `lab/trees.mjs` |
| `python3 scripts/trees/register.py folder` | `src/geometry/flora/register.json`: girth of the trunk and cultivars that look different (red chestnuts, purple beeches, slim oaks) from answers of the WFS layer `ogdwien:BAUMKATOGD` as GeoJSON |
| `node scripts/bake_statue_views.mjs` | `statue-views.json`: camera angle of each tour stop; needs the dev server |

Coordinates are metres from 48.2061° N, 16.37° E: x east, y up, z south.

## Code

- `src/main.ts`, `camera.ts`, `landmarks.ts`: app, camera, info cards
- `src/geometry/buildings.ts`, `roofModel.ts`, `roofPieces.ts`, `roofDeck.ts`, `shopfronts.ts`: ordinary buildings
- `src/geometry/cover.ts`, `terraces.ts`, `roofEdges.ts`: coverings from the orthophoto, looked up by the roof shaders; what stands on terraces; ridges, verges and gutters
- `src/geometry/bays.ts`: window axes along the walls, so that no window folds around a bend
- `src/render/crooked.ts`: how far walls lean and eaves sag; it cuts long edges so that they can bend
- `src/geometry/roofPieces.ts`: chimneys, dormers and roof windows, each built by itself a little out of true; `rounded` in `src/render/layer.ts` rounds every still edge by a few centimetres
- `src/geometry/facadeSheets.ts`, `facadeMaterial.ts`: window axes drawn as height maps; the shader follows the line of sight over them, so that mouldings hide what lies behind and cast shadows
- `src/geometry/fronts/`: houses whose fronts are built from photographs. `plan.ts` says what a front may have: storeys with their heights, axes, windows and frames, orders, balconies, cornices, statues; `streets/` lists it house by house, a file for each street; `build.ts` turns it into real depth over the shop zone, in place of the wall of the roof model. A front's edges are those of its record's ring; `top` is the height of its cornice. How to add a street: `src/geometry/fronts/README.md`
- `src/geometry/corrections.ts`: what the records get wrong: colours, things that are no buildings, and heights measured in the block model and the laser survey where the roof model has the level of the houses around a small yard
- `src/geometry/stands.ts`: snack stands and lifts on the street, which the laser model takes for houses
- `src/geometry/landmarks/`: landmarks added since the map covers the whole district: `<key>.json` says where and what, `<key>.ts` builds it. `lab/landmark.html?key=<key>` shows one alone, `node lab/look.mjs` takes pictures of it
- `src/geometry/heroes/`: landmarks; each module returns its meshes and the building records it replaces
- `src/geometry/sections.ts`, `works.ts`, `builders.ts`: the city is built in parts, each a job for a worker (`Work`): squares of 256 m of houses, landmarks, the lawns and the edge of the map, tiles of 512 m of streets, the furniture in the streets, the pictures all shops share, the map of where one can walk. What is in view goes first; plain blocks stand in for houses that are still to come (`standIns`). Up to five workers build until the first view stands, three the rest, and two stay to fetch and rebuild. A worker sees only its own copy of the city, so changes to the records belong in `corrections.ts`. `src/geometry/replaced.json` lists the records the landmarks in `heroes/` replace; the console says so when it is out of date
- `src/geometry/store.ts`, `src/render/crate.ts`: of far parts the page holds only the coarse shapes. The fine ones lie in the browser's cache storage and come back when the view gets near (`Sections.look`); the next visit takes the whole city from there. Every build of the site has its own drawer (`__BUILD__`, see `vite.config.ts`), at most 1.6 GB; without storage they stay with the page as compressed blobs. The dev server stores nothing
- `src/geometry/parcel.ts`: how a finished part travels from a worker to the page; pictures and materials that another part has brought already are shared
- `src/geometry/ground.ts`, `paving.ts`, `streets.ts`, `ramps.ts`, `streetscape.ts`, `trees.ts`: ground and street
- `src/geometry/terrain.ts`: lifts everything, modelled on a level street, onto the relief; hills are drawn three times as high (`RELIEF`), kerbs, walls and steps true to size
- `src/geometry/shopRooms.ts`: the rooms behind shop windows with their lamps and daylight; `flowerbeds.ts`: beds and shrubs, plant by plant
- `src/geometry/trees.ts`, `src/geometry/flora/`: trees. `kinds.ts` gives each genus of the tree register its ways of growing, leaves, bark and autumn; a tree without a genus takes that of its neighbour. The grown trees come from `trees.bin` as branches and shoots, unpacked by workers (`flora.worker.ts`). A crown is built of limbs, each with clouds of leaves of its own and gaps between them (`Habit.clouds` in `scripts/trees/grow.ts`). Each shoot is a square with a picture of a twig at its true size, close by five of them, from afar a bough, and knows how much of the crown lies between it and the light from every side (`materials.ts`), so that crowns are dark inside also where the shadow map is coarse. The shoots lie in random order: from afar only the first are drawn, larger, and each shrinks away before it is left out; those behind much of the crown are not drawn. A crown next to a house is flat on that side and leans out. `wind.ts` moves them: gusts cross the city as fronts, and trunk, limbs, boughs and branches are damped springs that hang on one another (up to 255 joints a tree, 128 trees near the eye); what a spring does now is summed up from the wind of the last seconds, so any moment can be drawn by itself. Wood and leaves ask the same function, their shadows too. Leaves and wood write how far they went while the shutter was open into the picture of the normals (as a vector shorter than any normal), and the last pass smears them along it. `G.gWind` is the strength: 0.4 on a fine day, 1.1 in rain. `torn.ts` lets hard gusts tear a few leaves off the nearest trees. `litter.ts` lays the fallen leaves of autumn. `lab/trees.mjs` takes pictures of trees without the city, `lab/trees.ts` says how
- `src/geometry/life/`: people, traffic, trams, smoke; `node scripts/check_traffic.mjs` and `check_walkers.mjs` report speeds, overlaps and waits; `node scripts/check_through.mjs 40 x,z,r` must find nobody inside a vehicle. On foot people are drawn as 46 real figures with photographed skin and clothes (`citizens.ts`), whose shapes the vertex shader fetches from textures; street lamps throw their shadows flat onto the ground
- `src/geometry/christmas/`, `scenes/`: Advent; flags, pond, steam and small groups of people
- `src/render/shading.ts`: what all lit materials share, patched into three's shader chunks: stored light, sky reflections, wet, snow, mist
- `src/render/scans.ts`: photo-scanned surfaces (granite, asphalt, plaster, stone, brick, gravel, soil, lawn) as two texture arrays that all lit materials share: colour divided by its mean and height, slope with roughness and hollows. They give structure only; colours, layouts and dirt stay those of the model. Fetched once the first picture stands (`?plain`: never), until then surfaces are the made-up ones. `python -I scripts/bake_surfaces.py <maps> <basisu> [names…]` makes the files; `lab/surfaces.html` shows them on a street corner, roofs and a lawn under the engine's light
- `src/render/sky.ts`: sun and sky by the height of the sun, in measured lux (IES clear and overcast skies) scaled to what a camera set for that hour would record; dusk and night are set by hand. The church gets the sun and the sky its windows were set for (`church…`)
- `src/render/lightGrid.ts`, `lamps.ts`, `floodlights.ts`: 3D grids of skylight, bounced light and lamplight, computed on the graphics card at start and when the sun moves. Bounced light keeps the way it comes from, so that shaded walls have a light and a dark side. What paving throws back is `userData.mean` of its material
- `src/geometry/pavingPlaces.json`: squares and streets where photographs show another paving than the city's survey
- `src/postprocess/nooks.ts`: the shade in corners, under sills, cornices and cars, from the depths of the picture; it dims only what comes from all around (the alpha of the scene's colours is the share of light that comes straight)
- `src/postprocess/pipeline.ts`: the last pass; its film curve (AgX) is fitted to photographs of the same streets at the same hour. Albedos to the eye: old lime plaster 0.5–0.65, dry granite 0.25–0.3, asphalt 0.13, lawn 0.09
- `src/render/sky.ts`, `atmosphere.ts`: sun path, colours by sun height, weather
- `src/geometry/dom/`: the inside of the Stephansdom, drawn once by scripts and stored, not by the page. `shell.ts` and `vaults.ts` build walls, piers and net vaults, `furniture.ts` and `altars.ts` what stands in it, `statues.ts` which scan stands where, `plan.ts` where one can walk. After a change:
  - No shader may use more than 16 pictures: Macs allow no more, Linux often does
  - `node scripts/check_dom.mjs all` (seconds) lists everything that runs into something else; it must find nothing
  - `CLUSTER=<path> node scripts/bake_dom_shape.mjs` (seconds) writes the shapes to `public/data/dom/`; `CLUSTER` is the built `scripts/clusters/cluster.cpp`, which needs the sources of [meshoptimizer](https://github.com/zeux/meshoptimizer)
  - `node scripts/bake_dom_light.mjs` (some minutes) traces skylight, the lamps' bounced light and 17 positions of the sun from wall to wall; only when walls, windows, lamps or large furniture have moved
  - `node scripts/bake_dom_light.mjs holes` (seconds) looks out from many places and lists every slit in walls and vaults; a handful of rays out of millions is fine
  - `scripts/bake_scans.mjs` turns the scans into `public/data/scans/`; only when one is added
  - `scripts/photo_relief.py` makes a relief out of one photograph of a flat carving and the depth Depth Anything 3 sees in it: the fathers on the pulpit, the tombs in the aisles
- `src/render/hall.ts`, `indoors.ts`: several halls share the engine of the cathedral's inside. A `Hall` describes one (axes, surfaces, files, lamps, mirrors, parts of the shaders), a `Place` where it is in the city, its door and its ways. Only a hall one is near is loaded, and it is let go when one is far off
- `src/geometry/prunksaal/`: the State Hall of the National Library with its way in from the Josefsplatz. `plan.ts` holds the measures, taken from photographs whose cameras were recovered; `wing.ts`, `oval.ts`, `stairs.ts` draw it, `pieces.ts` the woodwork and gilding, `books.ts` some 60,000 volumes; `look.ts` tells the light pass about paving, painted vaults and windows, `ways.ts` where one can walk. What repeats is stored once and put up two or four times (`PIECES` in `hall.ts`). After a change:
  - `node scripts/check_dom.mjs prunksaal` (half a minute) walks from the square to the far end and compares every place with what is drawn
  - `CLUSTER=<path> node scripts/bake_dom_shape.mjs bake_prunksaal_shape.ts [part …]` (half a minute, 1.7 GB)
  - `node scripts/bake_dom_light.mjs prunksaal [quick | holes | backs]` (some minutes); `backs` lists faces that look the wrong way and would be lit from the other side
  - `scripts/prunksaal/view/tiles.mjs`, then `compose.py`: `view.webp`, the city as it stands before the hall's windows, taken from the running page; again when houses at the Josefsplatz or the garden side change
- `src/geometry/dom/outKit.ts`, `saints.ts`: the outside of the Stephansdom as one sees it on foot. The plan and all members are those of the map's model (`src/geometry/heroes/dom*.ts`); `OutKit` draws each of them carved: panelled piers, tabernacles, crockets, tracery, mouldings, leaded glass. After a change to any of these files `for p in south north west front nave choir foot ridge; do CLUSTER=<path> node scripts/bake_dom_shape.mjs bake_dom_out.ts $p; done` (about a minute, 3 GB of memory each) writes `public/data/dom-out/`. The map from above keeps the light model
- `src/render/facade.ts`, `facadeShader.ts`: draws that within 210 m of a walker: clusters into buffers, then light from the city's sky and lamps, a shadow map of 4096 dots for church and houses together, and stone that is made up dot by dot: courses, soot where no rain comes, runs, moss. At night the floodlights of `floods.ts` light it, twelve of them with shadow maps of their own. `Facade.coarser()` takes fewer dots on slow devices
- `src/render/clusters.ts`, `pages.worker.ts`: virtual geometry after Unreal's Nanite. Shapes are webs of clusters of about 100 triangles at every fineness; each frame draws those whose error is below a pixel, and what is finer is fetched from the server in pages as one comes closer. Church, sculptures and the outside have some 70 million triangles, of which about a million are drawn at a time
- `src/render/handful.ts`: on foot, of things that stand about in numbers (cars, lamps, chairs) only those ahead are drawn
- `src/render/nave.ts`, `naveShader.ts`, `navePasses.ts`, `candles.ts`: the renderer of the church. Surfaces go into buffers first and are lit afterwards: 102 lamps, most of them flickering, each with its own shadow; the sun through the coloured glass; the baked light; occlusion, reflections, dust in the beams, flames, bloom; then several frames are put together to one without stairs or shimmer
- `src/render/indoors.ts`: joins it to the city: opens the Riesentor, shows each through the doorway of the other, and lets the eyes get used to the dark
- `src/walk.ts`: on foot; `src/render/heaven.ts`: the sky seen from the street. The scene is then drawn in perspective in every frame, near and far parts one after the other
- `src/render/free.ts`: gives large arrays back to the system at once; browsers wait too long, and the page would run out of memory while loading
- `src/satellite.ts`: 🛰 looks straight down and lays the city's orthophoto over the picture, half and half, to check the model against it (also `?satellite`); its tiles come straight from the Stadt Wien server (CC BY 4.0)
- `src/render/stage.ts`, `layer.ts`: everything that stands still is painted once into a picture larger than the screen; each frame lays it under what moves. New pictures are painted in portions over several frames, as many triangles at a time as the device can take; `Stage.time` measures at start how many that is
- `src/minimap.ts`: the map in the corner while on foot
- `src/render/detail.ts`: map tiles close up, simplified meshes from afar
- `src/render/weld.ts`, `shapes.ts`, `detail.worker.ts`: workers join equal corners and cut the tiles; only their small result reaches the graphics card. Everything from the workers has gone through this already
- `src/geometry/growing.ts`: number lists for the builders; plain ones take several times the memory
- `src/render/courier.ts`: takes shapes and pictures to the graphics card as they come in, not when they are first drawn, and only as fast as the driver takes them. `pool` in `shapes.ts` puts small shapes that belong together into one buffer, as drivers give each buffer 16 kB or more
- `src/geometry/statues.ts`: the coarse shapes of the statues are read from `statues.bin` by byte ranges, those in view first, the others round them until 70 MB are held; the fine ones come from a file each when the camera is close. Both are let go again. The server has to answer range requests, or the whole file is loaded; statues that stand near each other should lie near each other in it
- `src/render/canvases.ts`: lets go of drawn textures once they are on the graphics card
- `src/render/compact.ts`: stores the corners of small meshes in less memory. The page keeps none: a click reads the depth of the picture and looks up the footprint there
- `src/render/programs.ts`: gives plain materials the same features, so that few shader programs are needed, and has the driver compile them all at once
- `src/render/mirror.ts`: the cathedral in the Haas-Haus glass
- `src/postprocess/`: last pass over the picture: edges, colour, wet reflections, glow, falling rain and snow
- `src/tour.ts`: tour of the landmarks, by ▶ or after four idle minutes
- `sculpture/`: statue sources, bake and photo lab; not part of the app build

[docs/rendering-techniques.md](docs/rendering-techniques.md) judges some 340 rendering techniques for this map.

URL parameters: `clock` (0–24), `season`, `weather` (`clear`, `rain`, `snow`, `fog`), `now`, `view`, `x`, `z`, `zoom`, `az`, `el`, `statue`, `cut=0`, `walk`. For checks on small machines `around=200` builds only the houses within 200 m of `x`, `z`.

### Adding a landmark

Two files in `src/geometry/landmarks/`, nothing to register:

- `<key>.json`: `{ "title", "kicker", "about", "at": [x, z], "reach": radius in metres, "replaces": [ids of the records it stands for], "view": { "x", "z", "zoom", "azimuth", "tilt" } }`. The page reads all of them at the start: for the card, the list of landmarks and the tour, and to leave the records out of the ordinary houses. Optional `base`: surveyed height of the ground the model stands on; under a landmark the hills keep their true slope (`trueGroundUnder` in terrain.ts)
- `<key>.ts`: `export default (data: CityData): HeroModuleResult => …`, see `heroes/heroTypes.ts`. It is loaded and built in a worker when its turn comes, by `at`. `data.buildings` holds all records, also the `context-…` ones. Model it on level ground; the relief is added afterwards. Helpers go into a folder beside it

`npx tsc --noEmit` checks it, the console names whatever fails. The older modules in `heroes/` are listed with their places in `PLACES` in `src/geometry/heroes.ts`.

## Known gaps

Open issues are in [TODO.md](TODO.md).

- The Haas-Haus mirrors the cathedral as seen from the square. From this camera the glass would show the paving.
- The nations on the Neue Burg's flags, the wedding at Peterskirche and the chess players in the Burggarten are invented.
- Which landmarks are floodlit, and how warm, follows night photographs, except Peterskirche, where none was found; strengths are estimates.
- Christmas lights: places and shapes from photographs, spacing and heights mostly estimated; the shapes on Tuchlauben and Naglergasse are guesses.
- Ground heights are within 0.2 m of the city's model on 99 % of the street area; retaining walls and the Burggarten's edge are smoothed over 8 m.
- Courtyard and rear walls, ramp depths and many shopfronts are assumed.
- Roof furniture: on 40 roofs kept out of the learning 80 % of the chimneys and 64 % of the dormers were found; 25 % of the drawn chimneys and 19 % of the drawn dormers were something else. Heights come from 2015; attics built since follow LOD2 or the photo. 55 roofs no source shows have assumed furniture.
- Stephansdom inside: plan, vaults, pulpit, organ and the larger altars follow photographs; sizes and places of smaller things are estimates. The statues are scans of other works, from baroque statues of saints in Lower Austria and Poland to casts of Michelangelo and Donatello, and stand in for the real ones; on the high altar Leopold and Florian are the right saints by other hands, Sebastian and Rochus are missing. The church fathers on the pulpit, the man at the window under its stair and six tombs are the real ones, as reliefs made from photographs; how deep they are cut is estimated, and so is where in the aisles the tombs hang. The figures in the windows are panes of 1340–50 from other Austrian churches. The aisle windows are plain with a few coloured panes, coloured tops and town arms, as photographs of some of them show; for the others this is assumed. The inscriptions on the other tablets are invented, in the manner of their time. The catacombs, the side chapels behind closed doors and the towers cannot be entered.
- Street lamps near the edge of the map are placed by spacing, not from data, except on the Freyung and at the Burgtor.

- State Hall of the National Library: hall, vaults and bookcases follow photographs to about 0.2 m. Of the staircase no plan was found; its size and turns are partly assumed. The view from its windows is a simple drawn one, not the city. Backs of books are photographs of real ones there, but not each in its own place. Painted bands beside the oval and parts of the end walls that no photograph shows are repeated from others like them.

## Credits

- © OpenStreetMap contributors (ODbL).
- Stadt Wien – data.wien.gv.at (CC BY 4.0): street surfaces, trees, stops, LOD2.1 roof model, surface model, ground model, orthophoto; also `reference/streets/ortho`.
- Statue photos: Wikimedia Commons, credited on each card and in `public/photos/statues/credits.json`.
- Paintings in the Stephansdom (`public/data/dom-pictures.jpg`, CC BY-SA 4.0): works of the 17th and 18th centuries, straightened out of photos by Der Kompakte, Uoaei1 and Ricardalovesmonuments on Wikimedia Commons (CC BY-SA 3.0); links in `reference/photos/dom-inside/credits.json`.
- Stained glass in the Stephansdom (in the same picture; sources in `reference/photos/dom-glass/`): 17 Austrian panes of 1340–50 in The Metropolitan Museum of Art, New York, public domain (the file names are the museum's object numbers, `https://www.metmuseum.org/art/collection/search/471878` and so on), and Friedrich von Schmidt's design for a window of the cathedral, public domain, from Wikimedia Commons.
- Statues in the Stephansdom (`public/data/scans/`): 3D scans of casts in the Royal Cast Collection, Statens Museum for Kunst, Copenhagen, public domain (CC0), from Wikimedia Commons; and 3D scans of baroque and Gothic sculptures from Zenodo, CC0 or CC BY 4.0, by noe-3d.at, Wirtualne Muzea Małopolski, Stedelijk Museum Breda, geoffreymarchal, museodbm, tatomaffini and murtiyoso.arnadi. Each with its maker, licence and link in `public/data/scans/credits.json`. They were made coarser at the smallest scale and coloured anew.
- Surfaces (`public/data/surfaces/`): scans from [Poly Haven](https://polyhaven.com) by Charlotte Baglioni, Dimitrios Savva, Rob Tuytel, Jenelle van Heerden, Sergej Majboroda and Amal Kumar, and Grass004 from [ambientCG](https://ambientcg.com), all CC0; the limestone (`stone-*`) from [a photograph of a slab of St. Margarethen stone](https://commons.wikimedia.org/wiki/File:Limestone_St_Margarethen_-_austria.jpg) by Lysippos (CC0); which is which in `src/render/scans.json`. They are read with the transcoder of [Basis Universal](https://github.com/BinomialLLC/basis_universal) (Apache 2.0).
- Typefaces of the signs (`public/fonts/`): open ones from [Google Fonts](https://github.com/google/fonts), all SIL Open Font License 1.1, cut down to European letters; names in `public/fonts/README.md`.
- Trees (`public/data/trees/`, made by `scripts/trees/bake.ts`): leaves of lime and Norway maple from herbarium scans by Dmitry Makeev (CC BY-SA 4.0), of the plane from pictures by APPER and KMJ (CC BY-SA 3.0), all on Wikimedia Commons, so these three pictures, that of the boughs (`boughs.webp`) and that of the fallen leaves (`litter.webp`) are CC BY-SA 4.0; the other leaves from [ambientCG](https://ambientcg.com) and the bark from [Poly Haven](https://polyhaven.com), both CC0. Each source with its page in `public/data/trees/credits.json`.
- Clouds (`public/data/sky/cumulus.bin`, packed by `scripts/pack_clouds.py`, and `src/render/cumulus.ts`): volumes, light and the network for light scattered many times from [Neural Clouds](https://github.com/kylemcdonald/neural-clouds), copyright 2026 Kyle McDonald, MIT licence, whose text is in `public/data/sky/LICENSE.txt`.
- People (`public/data/people/`, made by `scripts/bake_people.py`) and dogs (`public/data/dogs.*`, made by `scripts/bake_dogs.py`): from the [Microsoft Rocketbox avatar library](https://github.com/microsoft/Microsoft-Rocketbox), copyright Microsoft Corporation, MIT licence, whose text is in `public/data/people/LICENSE.txt`. Cut down to three finenesses and given this project's skeleton; clothes and coats are dyed anew.
- Cars, vans, bicycles and motor scooters (`public/data/vehicles.bin`, `public/data/vehicles/`, made by `scripts/vehicles/bake.py` and `shapes.mjs`): from the assets of the [CARLA simulator](https://github.com/carla-simulator/carla), copyright CARLA Team, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changed: rescaled, some made into other bodies, badges taken off, lamps, wheels and number plates made anew, colours moved from pictures into the corners, cut down to four finenesses. The numbers on the plates are invented.
- Horses of the fiaker (`public/data/vehicles/horse.bin`, made by `scripts/vehicles/horse.py` and `horse.mjs`): from "[HORSE [DRAFT HORSE]](https://sketchfab.com/3d-models/horse-draft-horse-725065392aad4b04b7a172f8cd965497)" by VapTor (BlueMesh), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Changed: slimmer, mane and tail thinned out, coat recoloured, harness and ear bonnet added, legs made to bend, cut down to three finenesses.
- State Hall of the National Library (`public/data/prunksaal/fresco.webp`, `spines.webp`, both CC BY-SA 4.0): paintings by Daniel Gran and backs of books, laid out flat from photographs on Wikimedia Commons by Bahnfrend, Politikaner, Pymouss, ThomasW01, C.Stadler/Bwag, Zairon, E preininger and Jorge Saturno (CC BY-SA 3.0 and 4.0); every file with its link in `reference/photos/prunksaal/SOURCES.md`.
- Reliefs in the Stephansdom, made from photographs on Wikimedia Commons and under the same licences: the church fathers on the pulpit after Derschueler, the man at the window after Werner100359, the tombs after Gryffindor (all CC BY-SA 3.0), Bishop Fabri after Gryffindor and Rabanus Flavus (CC BY-SA 4.0). Titles in `public/data/scans/credits.json`. The depth comes from [Depth Anything 3](https://github.com/ByteDance-Seed/Depth-Anything-3), model DA3MONO-LARGE (Apache 2.0).
- Aisle windows and wall arches of the Stephansdom were modelled after photographs by Ray Swi-hymn (CC BY-SA 2.0, "20190206 St.Stephan"), the outside of the west chapel after [one by Michał Bulsa](https://commons.wikimedia.org/wiki/File:Exterior_of_St._Stephen%27s_Cathedral,_Vienna_(2).jpg) (CC BY-SA 4.0), all on Wikimedia Commons.
- House fronts on the Graben (`src/geometry/fronts/`) were built after photographs from Wikimedia Commons and Panoramax, listed with author and licence in `src/geometry/fronts/streets/*.photos.md`.
- Reference photos: Wikimedia Commons under their own licences, with author, licence and page in the JSON files under `reference/`. A `crop.jpg` is cut from the photos beside it.
