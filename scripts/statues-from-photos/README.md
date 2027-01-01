# Carving a statue from photographs

The worked example is Mattielli’s Hercules and Antaeus. Use one Python config per
group. Trace the whole group, including its support and any cloth. A shared
volume gives actual contact between the two bodies. The large shapes and unseen
back are sculpted by hand. Only visible surfaces receive detail from each camera.
An estimated normal map cannot recover a missing hand or tell which leg is nearer.

## Repeat the example on the workshop machine

Run from the checkout root. The input directory contains unmodified Commons
originals named as in `photos` in [the config](herakles_antaeus.py). For this
example the shared copies are already present. To obtain them elsewhere, use
the **Original file** links in [the credits](../../sculpture/scans/README.md).
Keep downloads and generated files outside the checkout.

```bash
S="$HOME/.cache/tw-scratch"
id=herakles-antaeus
export WORK="$S/statues-from-photos/$id"
mkdir -p "$WORK/data"
cp "$S"/fix32/hercules/data/{p3,p0,p7}.jpg "$WORK/data/"
step=scripts/statues-from-photos/step
"$step" "$id" prepare
"$step" "$id" bundle
"$step" "$id" normals
"$step" "$id" volume
"$step" "$id" inspect_volume
"$step" "$id" fit
"$step" "$id" heads
"$step" "$id" export
```

The wrapper queues each operation through room.sh. It uses cc, ImageMagick 7
and the workshop Python environment at `$S/photo3d/env` with NumPy, SciPy,
OpenCV, scikit-image, fast-simplification, manifold3d, Torch, Accelerate, Safetensors
and Diffusers. The CPU estimator uses [Stable-X YOSO normal v1.8.1](https://huggingface.co/Stable-X/yoso-normal-v1-8-1/tree/4dd7d000d76febb68254ebe27251c2cb79dc1c2a)
(Apache 2.0). YOSO points at `$S/photo3d/yoso` with the config.json and
diffusion_pytorch_model.fp16.safetensors in each of controlnet, unet and vae.
The loader checks their digests. No model code or pickle is downloaded. Set
BF16 to your own absolute cache directory to reuse converted weights across
works. Plan for about 2.5 GB on disk plus crops, arrays and inference caches.

| Step | Reserved MB | What to inspect |
| --- | ---: | --- |
| prepare | 800 | full.jpg, pilot/*.png, compiled draw.so |
| bundle | 800 | Camera poses, pixel residuals and depth per landmark on stdout |
| normals | 4800 | pilot/*-normal.png and corresponding NumPy arrays |
| volume | 800 | Grid dimensions and face count of base.npz |
| inspect_volume | 800 | Component bounds, closed edges and volume0.jpg through volume2.jpg |
| fit | 800 | Component counts, posed.npz and fit0.jpg through fit2.jpg |
| heads | 800 | Check both face sheets under heads, including the 45° views and printed correlation |
| export | 800 | out0.jpg through out2.jpg, bounds and triangle counts, pair.gz |

These are queue requests for the example, not enforced limits. A 593 × 470 ×
258 field takes 288 MB before extraction. Start coarser and set MESH_MB higher
for larger fields or much more subdivision. Inference took tens of seconds per
crop on five CPU threads. The first pair took me roughly half an hour elapsed
from initial experiments to the first reviewed sheet, including several carving
passes and inference. Allow at least 0.5 agent hours for a comparable group,
more for sparse views, tricky contacts or detailed relief. Shared-machine waits,
browser checks and preparing this reusable workflow are extra.

## Make a new config

1. Choose a clear nearly frontal photograph, then oblique views with different
   sight lines. Write down the pose, grips, load-bearing points, attributes and
   what hangs free. Check every licence and credit every source and adaptation.
   Copy the example to the work id with hyphens changed to underscores. Replace
   all work-specific values. Use a fresh WORK. List photos as local filename,
   Commons title without File:, author and licence. Scale all views to height
   1000 for measurements. Use the first view's proportional width. Coordinates
   are in these pixels, x right, y down and positive z towards the viewer.
2. In boxes put `all` first, a square (left, top, side) covering the work.
   Add overlapping squares in increasing order of detail. Secondary crops use
   photo two and unique names. Names containing face use 320², others 512².
   Prepare again after any image or crop change. It invalidates changed crops.
   Run normals once, then iterate the sculpture without repeating inference.
3. Mark the same identifiable points across all photos, one row per landmark
   with a name and successive x y pairs. Spread them over the whole depth and
   width. Estimate focal lengths in resized pixels from EXIF. Give each extra
   camera its centre, focal length and initial XYZ Euler angles in degrees and
   XYZ translation (negative z). Anchor known depths such as two corners of
   the slab. Run bundle, check residuals and correct bad correspondences. Copy
   pose 0 into pose for secondary projection. Use the solved depths to guide
   the trace. Bundle never rewrites the config. With only one photo skip bundle,
   use empty secondary and cameras, and document the uncertain depths.
4. In trace, use layer(name, outline, controls, blend). Outline is a closed
   polygon written as space-separated x y pairs. Each control gives x, y,
   medial z and half thickness. Interpolation fills the interior. Subtract
   thickness from visible landmark depth to estimate the medial plane. Blend
   in pixels softens joins. Leave enough space for real gaps. Use sweep with
   x,y,z,radius rows for small ridges and fingers. Keep clear of the limits
   of volume (right,bottom,minZ,maxZ). Rounding returns a positive smoothing
   radius. Folds returns the modified medial z. Always inspect the obliques.
5. Fit keeps the largest component. Investigate every dropped component and
   fix missing contacts in trace. It integrates normal differences with a
   screened Poisson solve. For a first pass return False arrays from subdivide,
   zero from reserve and accents, and leave finish empty. Then subdivide key
   areas, reserve space for oblique detail and draw measured features in
   accents in twice-size crop pixels. Finish edits vertices in place. Zones
   selectively protect detail during simplification. Start with an empty list.
6. For this group the heads have independent local fields. The heads stage
   uses full-resolution photo crops and a 500-pixel working frame levelled by
   the measured roll. Points in antaeus_clay.py match the same eye, nose, mouth, ear
   and hair features in the two frames. The frozen local pose maps the oblique
   frame to the main view. Sculpt each skull and jaw, add the lips and lids
   and cut the sockets, nostrils and mouth before integrating photo normals.
   Shading refinement compares a depth-shadowed render against the oblique
   image inside a fixed ellipse, x=250, y=265, radii 104 and 110. Limit depth
   corrections to protect the profile. Fade oblique corrections at 25°,
   extract the outer skin again from a winding-number volume, and smooth
   the correction along each viewing ray. The reported correlation describes the
   detailed carving before reduction and does not measure likeness by itself.
   Check the side views too. A different group needs its own measurements and
   sculpture. Omit this step for a body-only trial with no separate_heads.
7. Export joins the registered heads to the necks by solid union, then
   estimates shelter, rain paths and image detail before place maps
   to local metres with y up. Match the actual pedestal dimensions. Keep all
   coordinates within ±8.19 m. Budget near and far **including** the separate
   base and runtime joints. Check for detached parts and quantisation damage.

## Integrate and check

Inspect the views beside the photos, then copy the source and build only that
work. Replace the old procedural figures in the corresponding workshop build
and retain the measured pedestal. Record licences in the scan credits.

```bash
cp "$WORK/pair.gz" "sculpture/scans/$id.gz"
TMPDIR="$WORK" "$S/room.sh" 3250 nice bash "$S/fix32/hercules/pack" "$id"
"$S/room.sh" 800 nice "$S/photo3d/env/bin/python" -I scripts/check_casts.py
"$S/room.sh" 800 nice node scripts/check_scan_shells.mjs
for check in scripts/check_statue_*.mjs; do "$S/room.sh" 800 nice node "$check"; done
"$S/room.sh" 800 nice node scripts/check_statue_shells.mjs --far "$id"
```

The cast check has work-specific contact ranges. Add those for each new base.
The partial packer above is specific to preserveFar works. Use the standard
packer for works that require further thinning. Inspect the packed mesh again
from street level at about 6 m, two other sides and close views of faces and
fingers. The studio previews omit the pedestal, packed quantisation and city
shader. Verify the actual view at DPR 2 in the shared browser queue.

For subsequent Hofburg groups the shop inputs are already in the checkout.
Use the original numbers in the config, which also fixes their order. For
example, to work on Busiris use the following before the step commands.

```bash
id=herakles-busiris
export WORK="$S/statues-from-photos/$id"
mkdir -p "$WORK/data"
cp reference/photos/"$id"/*.jpg "$WORK/data/"
```

The two Michaelerplatz fountains use one carving camera. Skip bundle for
them. Their other photographs guide the shape by eye. The close view of
Power at Sea cuts off part of the trident. The config extends the field
on the left by 100 pixels for the outline traced from the complete view.
On the Michaelertrakt, limited camera separation makes the depth solve
sensitive to a few pixels of error. Use measured features on the trace as
depth constraints, and leave secondary empty if a crop does not line up.
