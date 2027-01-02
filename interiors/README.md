# Shop interiors

The runtime uses two texture arrays shared by all the shop windows. The geometry and lamps in this directory are inputs to an offline renderer. They never enter the city bundle.

## Add a shop

1. Create `interiors/<slug>/room.ts` exporting `room(): Interior` as described in [types.ts](types.ts). Include a sources.md with the photographs, credits and assumptions. Match the building id and shop name in public/data/shops.json exactly. Use metres, rightwards x, upwards y, floor at y=0 and the window plane at z=0. The aperture covers all visible panes and doors. Model the walls, including the far ends of the shelves. The capture currently uses the front aperture only.
2. From the repository root run `interiors/render.sh <slug> quick`. Check the four pictures under `~/.cache/tw-scratch/interiors/engine/<slug>/`. They look through the whole opening from 0.55, 2 and 5 metres and from the left. Check direct light, glass, signage and the correspondence between shelves and mullions.
3. Run `SPP=40 interiors/render.sh <slug> bake`, then `interiors/pack.sh <slug>`. The default is 32 samples. A bake interrupted between views resumes when the input, tracer and sample count match. To use a different working directory set CAPTURE_DIR on both commands. The normal bake directory under the scratch root is `bake-<slug>`.
4. Run `interiors/render.sh <slug> close` for the wider field, then `SPP=28 interiors/render.sh <slug> detail` and `interiors/pack.sh <slug> detail`. The detail packer reads raw images from both `detail-<slug>` and `close-<slug>`. Set CLOSE_DIR to an absolute path for a separate wide capture folder. The default without SPP is 48 samples. Use the same day gain for both sets. The renderer chooses it by shop in render.sh, with an optional DAY_GAIN override. The packer tries quality levels 68, 49 and 32 in order until the detail files fit in 4.12 MB. Check the total folder size after packing. The 28 openings together have a budget of 165 MB.
5. Commit the shop, its capture metadata under interiors/registry, its packed folder under public/data/interiors and the generated src/geometry/interiors.json. After merging several packs run `node interiors/engine/register.mjs` again. Rebuild the city and any cached parts together. Ordinary storefronts match automatically. Custom architecture passes the matching model number to Part.shop. Check the real placement on foot, especially doors. A missing or unsupported texture falls back to the existing procedural shader.

The scripts use the shared Linux machine's room.sh and rendering lock. The toolchain includes esbuild, ImageMagick, g++ with OpenMP, libpng, Embree 3 from the Mitsuba 3.10 Python wheel, NumPy, Pillow and basisu with XUASTC support. Override EMBREE_DIR, PYTHON and BASISU to point to other installations. Our Python environment lives under the engine scratch root in env. The Mitsuba wheel supplies the ray intersection library. The path tracer is in engine/trace.cpp.

## Small edits to printed matter

See [the photo ledger](boards.md) for the board inventory. For a label or small support that contributes negligible indirect light, retain the original `scene` file and raw PNGs from each of the three passes. Export into a different directory. For example, with absolute paths to the old and new captures, run the following from the repository root.

```sh
mkdir -p "$new"
cp "$old/scene" "$new/previous.scene"
RETOUCH_BASE="$old" CAPTURE_DIR="$new" SPP=40 interiors/render.sh "$slug" bake
```

Repeat with the matching old and new directories for `close` and `detail`, and the original sample counts and daylight gain. Pack as usual with `CAPTURE_DIR` and `CLOSE_DIR` pointing at the new captures. The incremental bake skips the four unused previews and updates only the strip of the close pass read by the detail packer.

The tracer compares geometry and material IDs at each camera ray, through clear panes and one mirror reflection. `maskN.png` records pixel distance from a changed hit. The first three pixels retain the full render, then the transition spans six pixels. An extra 14 pixels cover the guided filters. Inspect the border, shadows and reflections against a full reference. Use a full bake for changes to emitters, exposure, large signs and surfaces that shade other objects or visibly change bounced light.

## Wide fronts

For Café Diglas, run the bake and detail steps separately for `diglas`, `diglas-centre` and `diglas-right`. All three use the same model in `interiors/diglas`. Each covers one pair of windows. The full opening still admits daylight in all three captures. The pairs occupy three of the eight ordinary slots and take turns using the same four detail layers as every other shop.

To split another custom front, specify its model alias in render.sh and the window spans in engine/export.ts. Measure spans along the street in metres from the same origin as the custom masonry, with boundaries behind piers. Map each span to the corresponding part of the model aperture. Check the building outline direction in engine/register.mjs and pass each matching span as the window unit and its registry index plus one as the model number. See the café in src/geometry/fronts/streets/clusius.ts. For a lintel that differs from the model height, set the street height in the tops table in export.ts. Registration checks that the resulting walking eye matches the close cameras within 10 cm.

## Capture and display

Twenty-five pinholes at the room depth D all see the same window rectangle. The offsets from the centre horizontally are 0, ±0.5 and ±1.5 aperture widths. Vertical offsets are 0, ±0.39 and ±1.65 aperture heights relative to 1.68 m, concentrating views near pedestrian eye level. Each off-axis capture is 480 × 384. Lighting uses soft shadows, two indirect bounces, thin transmitting glass, Fresnel reflection and filtering guided by depth, normals and pigment. Day includes the shop lights. Night retains 2.4% of the sky contribution and uses a separate exposure. The city blends the pictures with its window lighting.

The central view uses a larger 1350 × 840 capture. Packing places it at the centre of a 7 × 7 atlas with the other 24 views at 270 × 168 along its rim. Square-root encoded R8 axial depths and a 48³ empty-space guide share a single uncompressed array layer on the GPU. Two Basis KTX2 files provide day and night. The shader marches in the shared opening coordinates, skips clear space, bisects six times and combines colours whose depths agree. It tests all 25 if the nearest four miss. The four images at indices 0 to 3 are independent rays and do not enter the pack. The reference mode renders additional 1350 × 840 day and evening comparisons at 1.70 m eye height under reference-<slug>.

The detail set uses twelve cameras spread across the frontage, 0.62 m outside it at eye height 1.70 m. Each sees a 1.152 × 0.96 m crop at 960 × 800. Keep 736 rows of this view and use 64 for the next 24 cm below it, cropped from a 480 × 400 wide view at the same pinhole. Pack the images two across and six high, then cut the result into four 1920 × 1200 array layers. Each light uses four KTX2 files without mipmaps. A depth filter closes isolated pinholes in foreground silhouettes. For Aida, the last 96 rows of the first depth layer also carry a lookup grid and ink masks for the cake names. The shader projects these onto the modelled cards.

Only the nearest opening uses this bank. Loading starts within 3 m of the frontage, or 3.4 m on approach. The loader waits for the main room before requesting the current light, depth and optional card data. Within 1.5 m and facing the glass, it queues these files together at high priority. On approach it fetches two tiles at a time. After the complete set arrives it fades in over 0.29 seconds and the other light loads separately. The shader blends back to the main views over the last 12 cm of the image and from 1 to 1.6 m away. The point directly outside the shop defines floor height from the pedestrian grid. To inspect the distant set alone use `?noClose`.

A slot includes both lights and depth. It takes 5,216,640 bytes with ASTC 6×6 and five mip levels or 8,248,320 bytes with BC7 and two levels, excluding driver overhead. The eight main slots and four shared detail slots take 59.7 or 94.4 MiB respectively. All assets go through need() as ordinary GET requests. The file name range.gz refers to distances.

Once the city is ready, entering walk mode starts requests at the chosen location, including during the transition. The nearest two sets within 44 metres take priority. Each requests its range and the current lighting in parallel. The other lighting follows the close view unless both lights contribute at dusk. Each slot holds its available light through a clock change until its second image arrives. At most two loads run together, including decoding and uploads. We fill up to eight main slots, overwriting them in place and uploading one array layer per frame. Windows fade over 0.4 seconds on arrival and back to the procedural shader between 14 and 22 metres. Use `?noInteriors` to inspect the procedural version.

Very close to the glass the number of visible source texels falls. Thin shelves and reflections can change shape where the four views disagree. Transmission goes straight through display glass. The method cannot reveal details hidden from all the cameras. These are baked lighting states, without live shadows from passers-by.
