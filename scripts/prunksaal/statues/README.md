# Marble figures out of photographs

There is no free scan of the emperor and the archdukes of the State Hall, and of most of them only one good free photograph. These scripts carve them out of such pictures. They are kept as they ran: the paths point to the scratch directory (`~/.cache/tw-scratch/prunksaal/stat`), which holds the photographs (`p/`), the cut-outs and everything in between (`out/`). Heavy steps go through `room.sh` with what they were measured to take.

## The emperor, out of five photographs

Five free photographs show him from −88° to +91° (0 is the inscription). No matching program puts them together: they differ in light, lens and year. So:

| step | script | does | peak memory |
| --- | --- | --- | --- |
| 1 | `matte.py` | outline of the figure in every photograph (BiRefNet) | 5.7 GB |
| 2 | `da3.py` | depth of every photograph, whole and in pieces (Depth Anything 3, Apache-2.0) | 3.5 GB |
| 3 | `ba.py`, `hull.py` | the five cameras in metres of the hall, from points set by hand, the pedestal, and from outlines that must touch | small |
| 4 | `match.py`, `ba2.py` | the cameras again with matched features (left over: 4 mm) | small |
| 5 | `align.py` | bends the five depths, as little as needed, until each lies inside every outline and they agree (4 to 9 mm); `flow.py` shows what still lies beside each other | 0.8 GB |
| 6 | `solid.py 2.5 -f` | joins them into one closed figure; every place is taken from the photograph that looks straightest at it. `-f` adds the finest carving out of the photographs' small light and dark, 3 mm at most | 2.5 GB |
| 7 | `look.py`, `put.py` | clay pictures; writes where he stands into `figures.ts` | 1 GB |

Measured: front and both sides. **Assumed: his back** (as deep as both side views say, rounded, with folds), the soles of his feet, which the steps hide, and the ankle's thickness.

What went wrong on the way: if the depth's scale is left free, the fit flattens the figure, because flat reliefs always agree; the scale comes from the triangulated points. Tying the cameras also to the hall behind him makes the figure worse, as the hall is good to 20 cm only; the figure is turned by 3 degrees instead.

## The rulers, out of one photograph each

`solos.sh 3 name...` runs `solo.py`: relief of the depth network, the finest carving as above, arms and swords closed behind and only as thick as they are broad, a rounded back with folds, a slab under the feet. One minute and 1.6 GB each. **Measured is the side the photographer saw**; so they stand with it to the room and their backs to the pillars.

## The first way: a body from a network

No longer used for what stands in the hall; kept because it works for figures that are seen from behind.

What is measured and what is not: **the side the photographer saw is the photograph's own relief; sides and back beyond its outline are what a network thinks likely.** So the figures are set up with their good side to the room.

| step | script | does | peak memory |
| --- | --- | --- | --- |
| 1 | `cut.py`, `clean.py`, `compose.py` | cuts the figure out, puts it on white; keeps where every pixel came from (`cut/<name>-M.npy`) | small |
| 2 | `bust.py` | the same for head and shoulders alone | small |
| 3 | `sg.py`, `dec.py` (`chain.sh name:steps`) | a first body by [TripoSG](https://github.com/VAST-AI-Research/TripoSG) (MIT), on the processor, in portions that can be stopped; `dec.py` keeps the field and makes no mesh (the mesh took 6.9 GB) | 2.1 GB |
| 4 | `da3.py name name-h` | depth of the whole figure and, much finer, of the head by Depth Anything 3 mono large (Apache-2.0) | 4.1 GB |
| 5 | `clean2.py` | field to one smooth closed body, crumbs removed | 2.6 GB |
| 6 | `fuse.py` | finds the camera of the photograph from the body's outline and lays the depth on it | 1.2 GB |
| 7 | `carve.py` | front out of the depth, rounded toward the outline; back, thickness and gaps out of the body | 2.5 GB |
| 8 | `graft.py` | the head at twice the fineness set into the figure | 2.6 GB |
| 9 | `view.py` | clay pictures from all sides beside the photograph, to judge it | 2.0 GB |

`whole.sh name` runs 4 to 9, `head.sh name` only the head again. Then `stl.py`, and `scripts/bake_scans.mjs <name>`.

What went wrong on the way: a run of TripoSG for the head alone gives a shattered shell; use its depth only and keep the head of the body. Lengths in `fuse.py` and `carve.py` were first in pixels of a whole figure; for a head they must grow with it (`fine`). Without rounding at the outline a figure looks cut out of cardboard from the side.
