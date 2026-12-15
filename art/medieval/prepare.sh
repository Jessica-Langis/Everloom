#!/bin/sh
set -eu
cd "$(dirname "$0")"
# Narrow water and gold piping from the Untamed Coast panel, clear of lettering.
convert 'Medieval Tapestry Lighting Studies.png' -crop 1170x45+183+655 +repage -strip -define png:exclude-chunks=date,time shore.png
convert 'Pixel Art Lantern and Torch Animation Sheet-1.png' -resize 50% -strip -define png:exclude-chunks=date,time lights.png
