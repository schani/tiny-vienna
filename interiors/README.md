# Shop interiors

The runtime uses two texture arrays shared by all the shop windows. The geometry and lamps in this directory are inputs to an offline renderer. They never enter the city bundle.

## Add a shop

1. Create `interiors/<slug>/room.ts` exporting `room(): Interior` as described in [types.ts](types.ts). Include a sources.md with the photographs, credits and assumptions. Match the building id and shop name in public/data/shops.json exactly. Use metres, rightwards x, upwards y, floor at y=0 and the window plane at z=0. The aperture covers all visible panes and doors. Model the walls, including the far ends of the shelves. The capture currently uses the front aperture only.
2. From the repository root run `interiors/render.sh <slug> quick`. Check the four pictures under `~/.cache/tw-scratch/interiors/engine/<slug>/`. They look through the whole opening from 0.55, 2 and 5 metres and from the left. Check direct light, glass, signage and the correspondence between shelves and mullions.
3. Run `SPP=40 interiors/render.sh <slug> bake`, then `interiors/pack.sh <slug>`. The default is 32 samples. A bake interrupted between views resumes when the input, tracer and sample count match. To use a different working directory set CAPTURE_DIR on both commands. The normal bake directory under the scratch root is `bake-<slug>`.
4. Run `interiors/render.sh <slug> close` and `interiors/pack.sh <slug> close`. These use 48 samples by default and live under `close-<slug>`. Packing checks the combined 5 MB download limit. Use the same day gain for both sets. The renderer chooses it by shop in render.sh, with an optional DAY_GAIN override.
5. Commit the shop, its packed folder under public/data/interiors and the generated src/geometry/interiors.json. After merging several packs run `node interiors/engine/register.mjs` again. Rebuild the city and any cached parts together. Ordinary storefronts match automatically. Custom architecture passes the matching model number to Part.shop. Check the real placement on foot, especially doors. A missing or unsupported texture falls back to the existing procedural shader.

The scripts use the shared Linux machine's room.sh and rendering lock. The toolchain includes esbuild, ImageMagick, g++ with OpenMP, libpng, Embree 3 from the Mitsuba 3.10 Python wheel, NumPy, Pillow and basisu with XUASTC support. Override EMBREE_DIR, PYTHON and BASISU to point to other installations. Our Python environment lives under the engine scratch root in env. The Mitsuba wheel supplies the ray intersection library. The path tracer is in engine/trace.cpp.

## Capture and display

Twenty-five pinholes at the room depth D all see the same window rectangle. The offsets from the centre horizontally are 0, ±0.5 and ±1.5 aperture widths. Vertical offsets are 0, ±0.39 and ±1.65 aperture heights relative to 1.68 m, concentrating views near pedestrian eye level. Each off-axis capture is 480 × 384. Lighting uses soft shadows, two indirect bounces, thin transmitting glass, Fresnel reflection and filtering guided by depth, normals and pigment. Day includes the shop lights. Night retains 2.4% of the sky contribution and uses a separate exposure. The city blends the pictures with its window lighting.

The central view uses a larger 1350 × 840 capture. Packing places it at the centre of a 7 × 7 atlas with the other 24 views at 270 × 168 along its rim. Square-root encoded R8 axial depths and a 48³ empty-space guide share a single uncompressed array layer on the GPU. Two Basis KTX2 files provide day and night. The shader marches in the shared opening coordinates, skips clear space, bisects six times and combines colours whose depths agree. It tests all 25 if the nearest four miss. The four images at indices 0 to 3 are independent rays and do not enter the pack. The reference mode renders additional 1350 × 840 day and evening comparisons at 1.70 m eye height under reference-<slug>.

A second set uses twelve cameras spread across the frontage, 0.62 m outside it at eye height 1.70 m. Each sees a 1.8 × 1.5 m crop at 480 × 400. The cameras share one additional slot for the nearest shop within 6 m. The point directly outside the shop defines floor height from the pedestrian grid. To inspect the distant set alone use `?noClose`.

A slot includes both lights and depth. It takes 5,216,640 bytes with ASTC 6×6 and five mip levels or 8,248,320 bytes with BC7 and two levels, excluding driver overhead. The full eight shops plus the shared close slot take 44.8 or 70.8 MiB respectively. Both KTX2 images and the complete compressed depth file go through need() as ordinary GET requests. The depth file name range.gz refers to distances.

Only after the city is ready and the user walks do we fetch the nearest eight shops within 44 metres, one at a time. Slots are overwritten in place. Windows fade over 0.4 seconds on arrival and back to the procedural shader between 14 and 22 metres. Use `?noInteriors` to inspect the procedural version.

Very close to the glass the number of visible source texels falls. Thin shelves and reflections can change shape where the four views disagree. Transmission goes straight through display glass. The method cannot reveal details hidden from all the cameras. These are baked lighting states, without live shadows from passers-by.
