#!/bin/sh
set -eu
cd "$(dirname "$0")"
# Narrow water and gold piping from the Untamed Coast panel, clear of lettering.
convert 'Medieval Tapestry Lighting Studies.png' -crop 1170x45+183+655 +repage -strip -define png:exclude-chunks=date,time shore.png
convert 'Pixel Art Lantern and Torch Animation Sheet-1.png' -resize 50% -strip -define png:exclude-chunks=date,time lights.png
# Keep the pale folds below the curtain rod and the smoke above the masonry.
convert 'Medieval Tent and Curtain Animation Sprites-2.png' -crop 1774x81+0+547 +repage -resize 887x41! -strip -define png:exclude-chunks=date,time folds.png
convert 'Pixel Art Chimney Smoke Sprite Sheet-4.png' -crop 150x143+739+32 +repage -strip -define png:exclude-chunks=date,time plume.png
