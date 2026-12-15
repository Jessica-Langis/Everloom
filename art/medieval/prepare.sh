#!/bin/sh
set -eu
cd "$(dirname "$0")"
convert '../../../Everloom Art Library/Forgotten Kingdom/Shared/Animation sheets/Pixel Art Lantern and Torch Animation Sheet-1.png' -resize 50% -strip -define png:exclude-chunks=date,time lights.png
# Keep the pale folds below the curtain rod and the smoke above the masonry.
convert '../../../Everloom Art Library/Forgotten Kingdom/Shared/Animation sheets/Medieval Tent and Curtain Animation Sprites-2.png' -crop 1774x81+0+547 +repage -resize 887x41! -strip -define png:exclude-chunks=date,time folds.png
convert '../../../Everloom Art Library/Forgotten Kingdom/Shared/Animation sheets/Pixel Art Chimney Smoke Sprite Sheet-4.png' -crop 150x143+739+32 +repage -strip -define png:exclude-chunks=date,time plume.png
