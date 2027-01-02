#!/bin/bash
# Texture coordinates from the 960 x 519 reference. The projecting enamel
# frames, black wall, jointed dado, ceiling strips and the lift stay 3D.
# Balaia, U3-Station-Stubentor, Ausgang Parkring, 15.03.2023, CC BY-SA 4.0
# See sources.md. Pass a local copy of the original 5461 x 2954 JPEG.
set -eu
export MAGICK_THREAD_LIMIT=1
magick "$1" -strip -define distort:viewport=2048x320+0+0 -distort Perspective \
  '4,1268 0,0 2372,1571 2047,0 2372,1848 2047,319 4,1890 0,319' \
  +repage -quality 90 public/data/ubahn/parkring.webp
