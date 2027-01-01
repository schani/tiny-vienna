# House fronts from photographs

Each house here is described storey by storey after photographs, and `build.ts` makes real depth of it: openings 0.3 m deep, cornices up to a metre out, columns in the round. A front replaces the wall of the city's roof model from the top of the shop zone up to its main cornice. Shops below, roof above and the backs of the house stay as they are.

One rule above all: write what the photograph shows, house by house. Two neighbours that end up alike are a sign that somebody guessed.

## Who may touch what

| File | Who |
| --- | --- |
| `streets/<street>.ts`, `streets/<street>Pieces.ts`, `streets/<street>.photos.md` | the one who does this street, and nobody else |
| `plan.ts`, `build.ts`, `pieces.ts`, `signs.ts`, `index.ts`, `streets/index.ts`, this file, `scripts/fronts/` | one person for all streets. Not at the same time as somebody else |
| `src/geometry/buildings.ts`, `src/geometry/works.ts`, `src/geometry/shopfronts.ts`, `src/render/*`, `public/data/facades.json` | not for a street |

- The files of the next streets are there already, empty and registered: `kaerntner`, `kohlmarkt`, `stephansplatz`, `rotenturm`, `neuerMarkt`, `josefsplatz`. For any other one, whoever keeps `streets/index.ts` adds it first.
- A house on a corner belongs to the street that comes first in `streets/index.ts`. `check` reports a house that is in two files. Its owner does all its fronts, round the corner too.
- If the words of `plan.ts` do not suffice, first draw the thing as a piece in your own `<street>Pieces.ts` (see `grabenPieces.ts`) and export it through `pieces`. Names of pieces are shared by all streets: put the street in front (`kohlmarktLion`). Only what a second street needs as well becomes a member in `plan.ts`; ask for it instead of changing it.

## Step by step

1. `node scripts/fronts/run.mjs houses "Kohlmarkt"` lists the houses on a street: number, height, edges from left to right as seen from the street, wall tops of the roof model, and a place to look from. A house marked LANDMARK has a model of its own and cannot have a front. For the side round the corner run it with the name of the side street.
2. Collect photographs: one straight view of each house, one along the street in each direction, one of the roof line. Wikimedia Commons and Panoramax, no NC or ND. Note file, author and licence in `streets/<street>.photos.md` at once, not at the end.
3. Read the photograph (below) and write the plan.
4. `node scripts/fronts/run.mjs check kohlmarkt`: under a second. Lines with `!` are mistakes. Lines with `?` may be meant so, for instance where an attic stands back. It also says where consoles, piers or lamps of a front stand in the sign of a shop that the shop builder sets below `shop`: take that stretch out with `bare` and draw the shop yourself (`kohlmarktShop7`).
   `node scripts/fronts/run.mjs ground kohlmarkt` prints how high the pavement lies along every line, over the foot of the house. A house rises as one by its highest side, so in a sloping street the front can hang a metre above the pavement. With `drop: [0.9, 7]` in the plan the heights count from the pavement 0.9 m lower, and everything below 7 m is drawn out for it. Only for fronts with a ground floor of their own (`open`): the shop builder does not know of it.
5. `node scripts/fronts/run.mjs roofs kohlmarkt`: what the roof model has behind your cornice. A tower or a gable that you draw yourself has to be cut off there with `clear`.
6. `npm run build` runs the type check.
7. Look at it beside the photograph: `scripts/fronts/look.mjs`, its head says how. Same place, same light. Judge three distances: across the street, 40 m along it, and the whole street.

## The words

All of them stand in `plan.ts` with their meaning. What one has to know:

- **Heights** are metres above the pavement, `y: [from, to]`.
- **Edges** are numbers of edges in the record's outline (`outer` in `innere-stadt.json`). `lines` go from left to right as seen from the street, and so do the edges within one line. Several edges in one line are taken for one straight wall; a round corner is a line of its own.
- **Axes**: along a front everything stands by window axis. 0 is the first window from the left, 0.5 the pier after it, -1 the left end of the front, n the right end. With `n: 7` they lie evenly; with `at: [0.118, 0.285, …]` you give the places yourself, 0 to 1 along the line. `spot(at, t)` turns such a place into an axis number.
- **rows** are the storeys from below. `bays: { 3: { head: 'gable' } }` changes one axis, `null` leaves the window out. `lines: [0]` limits a storey to one line, `rows` in a line changes storeys there.
- **out** in a line: stretches that stand out (`[from axis, to axis, metres]`). Belts and cornices follow round them by themselves.
- **members** are all the rest. Belts, cornices and canopies run along all lines unless `line` says otherwise; everything else stands on line 0 unless told otherwise.
- **Colours**: `'#d5c19a'` is plaster or stone and gets weather; `'sash#…'` paint, `'metal#…'`, `'iron#…'`, `'sky#…'` glass that mirrors.

### Shop windows of your own

The glass and the furnished rooms of `shopfronts.ts`, for frames that you draw. In a plan (`over` by axis, `y` in metres), or in a piece (all in metres):

```ts
{ is: 'shop', kind: 'books', over: [0.1, 1.4], y: [0.6, 3.1], z: 0.05, frame: '#3a2016', unit: [0.1, 2.6] },
q.shop('books', x0, x1, y0, y1, z, { frame: 'sash#3a2016', unit: [from, to], door: false, arch: 0.8 });
```

- `kind` is a `DisplayTile` of `shopRooms.ts`: `fashion men shoes bags luxury jewelry watches books art antiques cafe restaurant bar sweets chocolate food pharmacy optician florist tobacco hotel …`. It decides on goods, furniture and lamps; `seed` (0 to 1) picks among them if the first throw does not suit.
- The room is worked out in the shader: 2 triangles a sheet, no goods to draw, and it needs no space behind. Never put anything of yours behind the pane: it hides it. Width comes from `unit` (give all panes of a shop the same one, then they look into one room), height from the pane, depth cannot be chosen: 4 to 9 m by the seed.
- In a plan made with `house` of `streets/viertelKit.ts` this happens by itself: shop windows side by side with the same `kind`, with a pier of up to 2.7 m and no door between them, get one room; `unit` and `seed` of a hole overrule it.
- Sheets wider than 2.4 m are divided, each has a narrow frame in the colour `frame`. `door: true`: wider frame, kick plate and handle, two leaves from 1.5 m on. `arch`: rise of a round top, one sheet.
- Heights count from the pavement: goods stand on a bench at the foot of the pane. A pane that begins at the pavement and is no door shows the floor.
- z at least 0.03 before the wall of the house. A deeper recess needs `open` (no wall there at all). The glow of the evening comes by itself. There is no clear glass for goods of your own: it would be one more material.

### Signs over the street

A board that stands out from the wall is a member too, read from both sides, with its two iron arms:

```ts
{ is: 'sign', line: 1, at: 4.5, y: 6.6, z: 0.24, sign: { w: 2.5, h: 0.8, s: ['WIENER STADTBRÄU'], m: '#a8343c', ink: '#f0e8d4', rim: true, fill: 0.5 } },
```

- `at` is an axis, `y` the middle of the board, `z` how far the wall stands out there (a pilaster, a belt). `w` is how far the board reaches out, `h` how high it is, `gap` the air between wall and board. `s` are its lines, `fill` the share of a line's height that letters take; a line too long for the board gets smaller letters by itself.
- `m: 'glow#efeee8'` makes a lit box. `rim` draws a line along the edge, `arrow: 1` one that points into the street, `-1` one to the wall.
- `shape`: `board`, `oval`, `clock` (a cube with a dial on each side, no text), and three made after signs on the Graben: `arch` (two lines), `neon` (one) and `bolt` (three).
- Letters are drawn, not a texture. There are A to Z with Ä Ö Ü É È À Ś, a to z with ä ö ü ß é è à ś, 0 to 9 and `& - . , : ' / + ( ) ! ·`. A letter that is missing leaves a gap: ask for it, it goes into `GLYPHS` in `heroes/iconicKit.ts`.
- Shops get a small sign of their own from `shopfronts.ts`. Put yours only where a photograph shows one, above the shop zone, and look whether the two hang in each other.
- Names as they stand on the photograph, no pictures of logos. About 300 to 1,500 triangles each.

### Awnings, flags and banners

Cloth is a member as well (`cloth.ts`), drawn from both sides, with creases and with lettering that follows them:

```ts
{ is: 'awning', at: [0, 1], w: 3, y: 3.9, awning: { m: '#7a1f2b', d: 1.6, cut: 'scallops', s: 'DEMEL', ink: '#f0e6d8' } },
{ is: 'flag', at: [2], y: 7.6, flag: { m: ['#241c22'], pole: 3.2, rise: 48, w: 2.4, h: 3.2, s: 'DOLCE & GABBANA', ink: '#e8e4e0' } },
{ is: 'banner', at: [3], y: 10.2, banner: { m: '#2a4a8c', w: 1, h: 3.4, s: 'HOFBURG', ink: '#f4f0e4', held: true } },
```

- `awning`: `y` is its upper edge; one of width `w` at each axis of `at`, or one from axis to axis with `over`. `d` how far it reaches out, `drop` how far it falls, `stripe` a second colour, `valance` and `cut` (`straight`, `scallops`, `points`) the piece in front, `cheeks` cloth at the ends. `shape`: `slope`, `basket` (a round hood, `drop` high) or `shut` (rolled up). Lettering stands on the valance, or with `on: 'slope'` on the cloth above, `oval` draws a line round it.
- `flag`: `y` is the foot of its pole, `rise` the degrees above level. Several colours in `m` are bands from the wall outwards, with `across` from the top down. `w` along the pole, `h` how deep it hangs at the tip, `inner` next to the wall. `way: 'level'` puts the lettering near the foot instead of up the edge.
- `banner`: `y` is its upper edge; it stands out from the wall, with `flat` it hangs before it. `held`: a second rod at the foot. `way: 'down'` for lettering that reads from the top to the foot, it climbs otherwise.
- Shops get awnings from `shopfronts.ts` too: not both at one window. About 200 to 1,500 triangles each, long lettering is the dear part.

The beginning of a house, shortened:

```ts
const N7: FrontPlan = {
  house: 'r2480129', photos: ['graben/furn-3.jpg'], shop: 6.2, top: 26.1,
  wall: '#d5c19a', trim: '#dbcaa6', rough: '#c9b389', sashes: 'sash#8b8070',
  lines: [{ edges: [6], n: 8 }, { edges: [5, 4, 3, 2, 1], at: [0.5] }, { edges: [0], n: 5 }],
  rows: [
    { y: [6.2, 9.9], w: 1.9, lo: 6.5, hi: 9.3, arch: true, head: 'key', face: 'rough', course: 0.46 },
    { y: [9.9, 14.0], w: 1.25, lo: 10.4, hi: 12.6, head: 'segment', frieze: 0.24, rise: 0.42, posts: 'columns' },
    // …
  ],
  members: [
    { is: 'belt', y: [9.7, 10.0], d: 0.2 },
    { is: 'balcony', line: 2, over: [-0.8, 4.8], y: 10.05, d: 1.15, rail: 'scroll' },
    { is: 'cornice', y: [24.55, 26.1], d: 0.95, under: 'corbels', step: 0.8 },
  ],
};
```

## Reading a photograph

1. **Axes.** Count the windows of the storey over the shops, then of the one above: they need not agree. Look for wider piers in the middle and at the ends, and for pairs. The distance between axes is length by number: 2.4 to 3.6 m is usual. If you get less than 2 m, you have counted a side wing as well.
2. **Heights.** The roof model gives the eaves (`houses`, wall tops). Measure on a straight photograph what share of the height each belt and sill has, from the pavement to the eaves, and take that share. In a photograph from below the upper storeys look too low: measure near the middle of the picture, or against the neighbour whose storeys are done already.
3. **What stands out.** Shade tells depth. A belt casts a line of shade, a cornice a broad band. Bays: 0.8 to 1.2 m. Shallow projections: 0.1 to 0.35 m.
4. **Per storey**: what is over the window (`head`), what frames it, what is under the sill (`apron`), the face of the wall between.
5. **Orders and sculpture**: over how many storeys do the pilasters go? Most often two.
6. **The end at the top**: main cornice, then attic, balustrade, urns, statues. Take a picture from the other side of the street for that.
7. **Colours.** Never pick them from a sunlit wall: the light of the city adds the sun once more, and the house turns yellow. Take a photograph under a closed sky, or a wall in shade and against something white in the same shade. Plaster in Vienna is paler and greyer than one remembers it.

## Mistakes made on the Graben

- **The old mezzanine windows cut in half** between shop and front. The plinth under a front has none now, but `shop` must be the true top of the shop zone, and a mezzanine is a storey of yours.
- **A ground floor of your own**: `shop: -1`, `open: true`, a first row `{ y: [-1, -0.9], at: [] }`, and pieces that draw everything up to the next storey. With `open`, `check` does not report the hole there: look at the pictures yourself. For a part of a house only: `bare` in the plan keeps the generic shops away, on whole edges (`18`) or on a stretch (`[9, 19.8, 28.9]`: edge, from, to in metres from the left end of that edge as seen from the street; where a line has several edges, count from the end of each). Generic shops fill what is left on both sides, and shops whose place lies in the stretch are left out, so leave no rest under 2.5 m: nothing fits in there. `shop` stays as it is. With `open: true` beside it the city also leaves out its own wall under `shop` on whole bare edges, so that windows and doors can lie deep. Where a line has several edges, the wall below `shop` follows the outline and may stand up to 0.3 m before the straight front, so that it swallows flat pieces: `check` prints its corners, and `q.follow([[21.4, 0.28], …], length)` as the last step of your piece moves all of it out with the wall. Without `bare` their frames and signs stand up to 0.3 m before the wall and come through your panes.
- **A hole at a corner** (Graben 16), because the shop zone was missing on short edges. Every edge of your lines gets one now, so take over all edges between two lines, however short. Where `houses` does not show one, run it with the side street.
- **A tower twice** (Graben 8): once from the roof model, once drawn. `clear` cuts off the first.
- **An attic with nothing behind it** (Graben 18): `check` says so ("nothing behind it"). From the side one looks at the inside of the front. `back` gives those lines a thickness and an inner wall.
- **A box round a glass thing** (Graben 27): it hid the lanterns behind it. Things of glass and bars need their own shape, see `cage`.
- **Colours too yellow in the sun**, and Graben 20 too orange. See "Colours" above.
- **Frame time read while something else was running.** The fronts seemed to cost 20 ms and more; it was another fault, which the old version had as well. Switch the fronts (meshes named `front`) off and on in turn in one page, wait until all shapes have come, and compare the best frames.

## Also easy to get wrong

- **`lines` in the wrong order**: cornices then run across the house. `check` shows a gap between the lines.
- **`top` too low or too high.** Too low: the plain wall of the roof model looks out above the cornice. Too high: one sees the sky behind the attic. Read `roofs` before.
- **Everything drawn with equal weight.** Main cornice, belts and frames count from afar, garlands do not. Put small ornament of your pieces in `q.detail(size, …)`, so that it is left out at a distance.
- **Judged only from straight ahead.** Along the street one sees cornices, bays and balconies in profile, and that is how most people will see the house.
- **Compared under other light.** A photograph on a dull day beside ours in the sun says nothing about colours.
- **The whole city loaded for each picture.** Take only the street (`?x=…&z=…&around=260`) and all views in one go.

## Budget

The 19 houses of the Graben have 784,000 triangles, 237,000 of them from afar, and cost 0.1 to 0.5 ms a frame at 1600 x 1000. Stay under 60,000 for an ordinary house and under 110,000 for the richest one of a street; at most a million for a street. No new textures and no new materials: a shader may have 16 textures on a Mac, and there are none to spare. If `look.mjs` prints `Shader Error`, stop there.

## Done when

- `check` finds no mistakes and `npm run build` passes.
- Beside the photograph a stranger can say which house is which.
- The street seen along its length has the same roof line as the photograph.
- Every photograph is in `streets/<street>.photos.md`.
- You have written down what is still wrong. There is always something.

### Checking the join with the roof

Run `node scripts/fronts/run.mjs audit-roofs output-directory --sheets` to write a ranked JSON inventory and pairs of CPU renders, one pair per house. Insert a street key or a house id before `--sheets` to see it at a larger size. Set `FRONT_LINE=6` to select a particular line. The default is the longest. The first view looks up from pavement height and the second looks down obliquely. These are isolated geometry checks. The pictures omit adjacent buildings, shop jobs, terrain, small measured roof furniture and shader effects. The two numbers in `exposed` count pixels of the generated infill visible in those views.

Without `--sheets` the quick scan uses the storey specifications. Set `PANES=1` for the more expensive pane test without images. The pane test projects the centres of actual glass triangles onto each survey span. Review `covered` against the photo, especially where a return of another wall crosses the view. `open` identifies a missing high end of a span. `blank`, `partial`, `tower`, `attic`, `firewall` and `mismatch` are review candidates based on area, abrupt steps, pane depths, recorded dormers, party flags and the 30 cm tolerance. `material` flags steep grey faces classed as slate, using the orthophoto colour in roofs.bin. The colour alone cannot distinguish zinc from slate. Confirm the covering from street photos. For a baseline against the old wall filter set `LEGACY_JOIN=1` with the original street plans.
