# Marble figures out of one photograph

For the emperor and the archdukes of the State Hall there is no free scan, and of most of them only one good free photograph. These scripts carve a figure out of that one picture. They are kept as they ran: the paths point to the scratch directory (`~/.cache/tw-scratch/prunksaal/stat`), which holds the photographs (`p/`), the cut-outs (`cut/`) and everything in between (`out/`).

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
