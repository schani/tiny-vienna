# Demel, Kohlmarkt 14

Run `npm run dev` and open `/demo/demel/`. The second Vite entry uses relative asset URLs. Drag to look and walk with the arrow keys, W A S D or the touch pad. The city entry does not import this experiment.

## First bake

The central pane comes from the existing `ground14` model, with the same dimensions and room parameters. Old calls the city's procedural shop shader directly. This standalone scene supplies its own light and sky inputs and omits the city’s temporal reconstruction and people. The facade uses the original triangles with simpler shading.

New draws two triangles. For the display I used a grid of **directions** instead of a grid of finite camera positions. Each view is an orthographic render sheared to coincide at 42 cm behind the glass. One texel in a depth map means 84 cm divided by 255 along the room's Z axis. Zero marks empty space. The shader uses the ray direction to choose four views, estimates the first intersection with the eggs and cups, then corrects it against each depth map. Samples much farther back than their neighbours get less weight.

The rest of the room has five perspective captures on the faces of a box, plus a transparent layer for the counter and chandelier. The offline renderer uses Embree for visibility, indirect diffuse light and reflections. It accumulates street and lamp light separately, then saves a day and a night exposure. The street reflection on the pane is procedural.

## Rebuild or change the room

Use a private Python 3.12 environment with Mitsuba 3.10.0 and Pillow. The C++ program links to the Embree 3 library and headers in the Mitsuba wheel on Linux ARM64. It also needs GCC with OpenMP, libpng and libwebp. From the repository root with the environment active, the following commands write the intermediate images outside the checkout.

```sh
root=$PWD
m=$(python -I -c 'import mitsuba, pathlib; print(pathlib.Path(mitsuba.__file__).parent)')
work=$(mktemp -d "${TMPDIR:?set TMPDIR to a disk directory}/demel.XXXXXXXX")
g++ -O3 -ffast-math -std=c++20 -fopenmp -I"$m/include" -L"$m" -Wl,-rpath,"$m" \
  demo/demel/bake/room.cpp -lembree3 -lpng -lwebp -o "$work/bake"
cd "$work"
for start in 0 5 10 15 20; do nice ./bake "$start" "$((start+4))" 960 24; done
nice ./bake 25 30 1024 6
python -I "$root/demo/demel/bake/pack.py" "$root/demo/demel/maps"
```

On the shared machine use the memory wrapper for each compile, bake and packing command. Each bake accepts inclusive first and last indices, width and samples per pixel. Change `display`, `salon` and `island` for another shop. Keep the capture extents and shears in `render` and the shader in sync. Replace the display-specific initial estimate in `firstDepth` with the next arrangement's envelope.

The backdrop and counter still flatten at oblique angles. The depth lookup has only one surface per pixel in each projection. Small decorations, the stems of the cups and the edges of the eggs are the most likely places to lose detail. The current bake has visible sampling noise and the mirrors have a fixed perspective.

## References

The models and textures are generated from scratch. No photograph is shipped in the demo. The window is based on the Easter 2008 installation. The sales room combines details from different dates and rooms.

- Gerd Eichmann, [Easter window](https://commons.wikimedia.org/wiki/File:Wien-Kohlmarkt-32-Nr_14-Cafe_Demel-Osterdekoration-2008-gje.jpg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- Bgabel, [coffered ceiling and cabinets](https://commons.wikimedia.org/wiki/File:A-Wien-Demel-shop-1.jpg) and [mirrors and chandelier](https://commons.wikimedia.org/wiki/File:A-Wien-Demel-shop-2.jpg), [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
- Geolina163, [sales room](https://commons.wikimedia.org/wiki/File:Cafe_Demel_Verkaufsraum_1.jpg), [packaging](https://commons.wikimedia.org/wiki/File:Cafe_Demel_Verkaufsraum_2.jpg) and [counter](https://commons.wikimedia.org/wiki/File:Cafe_Demel_Verkaufsraum_3.jpg), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- Gryffindor, [globe chandelier](https://commons.wikimedia.org/wiki/File:Caf%C3%A9_Demel_interior,_Vienna.jpg), public domain.
- [Andrew Dizenzo's post](https://x.com/andrew_dizenzo/status/2137987626288431266) supplied the visual explanation of the technique. The reconstruction here is an independent implementation.
