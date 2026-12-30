How `public/data/prunksaal/fresco.webp`, the painted vaults of the State Hall, was made from photographs on Wikimedia Commons (listed in the README's credits).
Order: `reg.py`, `reg2.py`, `hand.py` find where the cameras stood against the plan in `src/geometry/prunksaal/plan.ts`; `warp.py` throws each photograph onto the modelled vaults;
`blend.py` puts them together by field; `compose.py` lays the fields out as `atlas.py` says, which `src/geometry/prunksaal/look.ts` repeats for the shader; `patch.py` adds mouldings, the round relief and the drawn scrolls of the window niches and writes the file.
The scripts read and write a working directory of the machine they ran on (`R0`), and depth pictures of the model as seen by each camera.
