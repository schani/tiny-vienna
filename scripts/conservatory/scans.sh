#!/bin/bash
# Two CC0 Poly Haven scans. Argument is a scratch directory for source and bake inputs.
# https://polyhaven.com/a/rock_face_03 (Dario Barresi, Rico Cilliers), 2.70 m
# https://polyhaven.com/a/bark_willow (Dimitrios Savva, Dario Barresi), 1.00 m
set -eu
d=${1:?scan directory}
mkdir -p "$d"
export MAGICK_THREAD_LIMIT=1
for id in rock_face_03 bark_willow; do
  for channel in diff disp nor_gl; do
    file=${id}_${channel}_1k.jpg
    if [ ! -s "$d/$file" ]; then
      curl -fsSL "https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/$id/$file" -o "$d/$file"
    fi
  done
  # Positive v points up in both the C++ field and the material. Filter the
  # height map to about a centimetre per sample before meshing.
  magick "$d/${id}_disp_1k.jpg" -flip -resize 256x256 -depth 8 gray:"$d/$id.raw"
  # Surface nets carry the measured diffuse chromaticity and broad value.
  magick "$d/${id}_diff_1k.jpg" -flip -resize 256x256 -depth 8 rgb:"$d/$id.rgb"
  # OpenGL tangent normal XY, diffuse luminance relative to its mean.
  magick "$d/${id}_nor_gl_1k.jpg" -channel RG -separate +channel \
    \( "$d/${id}_diff_1k.jpg" -colorspace Gray -auto-gamma \) \
    -combine -set colorspace sRGB -flip "$d/$id.png"
done
magick "$d/rock_face_03.png" "$d/bark_willow.png" -append -sampling-factor 4:4:4 -quality 93 public/data/surfaces/grotto.jpg
cat "$d/rock_face_03.raw" "$d/bark_willow.raw" "$d/rock_face_03.rgb" "$d/bark_willow.rgb" > "$d/scans.raw"
