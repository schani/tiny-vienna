# Demel, Kohlmarkt 14

Run `npm run dev` and open `/demo/demel/`. The second Vite entry works under a relative base. The main city does not import the experiment. Drag to look. Use W A S D, arrows or the touch pad to walk. Interaction stops the opening camera move.

## What is live

One sales room spans the two displays and the glass door. Each aperture uses two triangles plus a glass pass. **Old** puts the city's `roomMaterial` for a sweets shop on those same triangles and hides the new window goods. The comparison uses the same camera, facade and street reflection. The standalone page omits the city’s temporal reconstruction, pedestrians and surrounding district.

The new shader intersects the ray with a furnished room's five enclosing faces. The rear flowers and merchandise occupy a separate strip in the wall atlas. A third layer holds the freestanding furniture, products, flowers and chandelier. Nine cameras spaced 1.5 m apart at eye level point through a common plane. For each pixel we choose the two cameras bracketing the ray at the camera row, project an estimated hit, read its 16-bit axial depth and repeat up to six times. The nearer surface wins when depths disagree. Empty pixels expose the intact backdrop. The windows share five samplers, including the depth atlas. The glass has one sampler of its own. The reflected houses come from the project's Kohlmarkt facade geometry.

Close to the glass the change in view is too large for this spacing. The Easter display and the cakes are meshes. The egg and cup surfaces use cylindrical light bakes plus moving highlights. Separate day and night WebPs share the same depth PNG. Changing the light replaces the active colour maps.

## Rebuilding

Use the project’s Node dependencies, a C++20 compiler with OpenMP, libpng and libwebp. On Linux ARM64 the Embree 3 headers and library came from the Mitsuba wheel. From the repository root, with a private Python 3.12 environment active, run

```sh
python -m pip install mitsuba==3.10.0 Pillow==13.0.0 numpy==2.6.0
demo/demel/bake/run.sh "$HOME/.cache/demel-bake"
```

Use a new scratch directory after changing the scene. Reusing the directory resumes completed passes. Edit `salon.h` for the walls and island, `room.cpp` for materials, lighting and eggs, and `display.ts` for the matching near geometry. Keep the dimensions and camera parameters in `capture.h`, `pack.py` and `window.glsl` in sync. Check the two held-out renders with `demel.freeze(); demel.truth(17); demel.draw()` in the browser console and repeat for 18. Reload to restore the controls.

The renderer traces shadow, bounce and glossy rays through 1,366,676 triangles and accumulates street and lamp contributions separately. It clamps bright samples and applies two joint bilateral passes guided by albedo, normal, depth and coverage. The 18 production passes used 48–80 samples per pixel and took 1,043 seconds in total on six M3 Pro CPU threads, including filtering and first encoding. This excludes compilation, queueing, packing and the two 84-sample validation renders.

## Measurements

All maps total 10.95 MiB on disk, with 7.31 MiB requested for daylight before opening the explanation. The room, depth and egg maps alone are 6.70 MiB for day or 10.25 MiB for both. For one lighting state the room requires about **218.5 MiB** of RGBA8 texture storage. The enclosing faces and rear display occupy 49.5 MiB, the nine colour captures 72 MiB, packed depth 72 MiB and eggs 25 MiB with mipmaps. These figures exclude transient decoding, the outgoing lighting state during a switch, the street, facade materials, geometry, shadows and browser surfaces.

The local page reached its first frame in 2.08 seconds. Chromium reported 7.47 MiB of encoded resources before the explanation, plus the small HTML document. Instrumenting WebGL texture storage calls gave 260.9 MiB of allocated 2D texture data for the page, including the facade, signs and street. Visible geometry buffers added 12.4 MiB for New or 5.3 MiB for Old. These estimates describe WebGL allocations. Physical memory usage was unavailable. The two modes share a page and toggling Old keeps the new maps available.

Measured on the M3 Pro under Linux in headless Chromium using ANGLE and Mesa AGX G15S B1. The page ran with a 16-unit sampler limit. The highest active count was 12 in New and 13 with Old. No WebGL errors occurred. Safari and macOS were not tested.

| Daytime view | Resolution | New ms/frame | Old ms/frame |
| --- | ---: | ---: | ---: |
| Whole front | 1200 × 800 | 2.30 | 8.30 |
| Door | 1200 × 800 | 1.65 | 17.13 |
| Whole front | 2400 × 1600 | 3.40 | 21.15 |
| Door | 2400 × 1600 | 1.98 | 57.25 |

Each value is the median of seven batches of six warmed renders with a small lateral move and one synchronous pixel read per batch. It includes CPU submission and GPU completion, excludes display pacing, and measures this page only. Old shades every pixel here. The city can reuse pixels between frames.

Two 768 × 768 daylight door crops compare the ungraded shader with direct ray traces. With the eye at x = −1.5 m and 3.7 m from the glass, mean absolute RGB error was 21.27 out of 255 (17.10 dB PSNR). At x = 0.9 m and 2.3 m away, it was 13.34 (20.55 dB). The comparison omits the exterior frame, glass and near meshes. It includes errors from the fixed mirrors, disocclusion, texture filtering and the separately printed lettering.

### What 1,900 fronts would cost

Assuming each room includes a display as expensive as this one, with shared assets and six CPU threads baking one room at a time, the estimates are

| Unique rooms | Day download | Both sets on disk | All rooms resident at one time | Bake time |
| ---: | ---: | ---: | ---: | ---: |
| 30 | 201 MiB | 308 MiB | 6.4 GiB | 8.7 h |
| 60 | 402 MiB | 615 MiB | 12.8 GiB | 17.4 h |
| 150 | 1,005 MiB | 1,538 MiB | 32.0 GiB | 43.5 h |

These are extrapolations. The 1,900 fronts could reference the same atlases by index. Budgeting 64 bytes per placement adds about 119 KiB, excluding facade geometry. For deployment, page in only the nearest rooms, share a small texture array across visible panes and keep the procedural shader at a distance. Even four uncompressed rooms would use 874 MiB. With 8-bit-per-pixel GPU block compression for colour and RG8 depth, a room would need roughly 73 MiB. The demo does not implement or measure this compression. Per-frame work depends on visible glass area and nearby display meshes. Multiplying one frame by the number of shops would be misleading.

## Limits

The reconstructed facade compresses the shop to three openings. The arrangement combines several dates. The mirrors and wall cabinets have a fixed perspective. The eye height stays at 1.68 m. At grazing angles the capture row runs out, and fine stems, table edges and globes can lose coverage. The scene outside the shop is limited to paving and a short stretch of facade. The maps need a maximum texture dimension of at least 6144 and WebGL 2.

## References and credits

No reference photo is embedded in the page. Lettering uses original drawings and the project's Pinyon Script and EB Garamond fonts (OFL). The plaster, wood and granite reuse the project's CC0 surface scans. The street image uses the city's survey and building plans.

- Gerd Eichmann, [Easter window](https://commons.wikimedia.org/wiki/File:Wien-Kohlmarkt-32-Nr_14-Cafe_Demel-Osterdekoration-2008-gje.jpg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- Bgabel, [coffered ceiling and cabinets](https://commons.wikimedia.org/wiki/File:A-Wien-Demel-shop-1.jpg) and [mirrors and chandelier](https://commons.wikimedia.org/wiki/File:A-Wien-Demel-shop-2.jpg), [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
- Geolina163, [sales room](https://commons.wikimedia.org/wiki/File:Cafe_Demel_Verkaufsraum_1.jpg), [packaging](https://commons.wikimedia.org/wiki/File:Cafe_Demel_Verkaufsraum_2.jpg) and [counter](https://commons.wikimedia.org/wiki/File:Cafe_Demel_Verkaufsraum_3.jpg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- Gryffindor, [globe chandelier](https://commons.wikimedia.org/wiki/File:Caf%C3%A9_Demel_interior,_Vienna.jpg), public domain.
- [Andrew Dizenzo's post](https://x.com/andrew_dizenzo/status/2137987626288431266) supplied the visual explanation of the technique. The reconstruction here is an independent implementation.
- [Kohlmarkt](https://commons.wikimedia.org/wiki/File:2007_06_21_Wien_P6210189_(32828026657).jpg) by János Korom Dr., [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/).
- [Projecting sign](https://commons.wikimedia.org/wiki/File:Demel_Vienna_2011.jpg) by E-W, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
- [Chocolate display](https://commons.wikimedia.org/wiki/File:Caf%C3%A9_Demel_interior3,_Vienna.jpg) by Gryffindor, public domain.
