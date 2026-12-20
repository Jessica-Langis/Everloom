#!/bin/bash
# Run from repo root. Native crop and coverage masks only.
set -eu
d=art/homestead/acrylic
t=$(mktemp -d)
a=art/homestead/homestead.webp
convert "$a" -alpha extract "$t/a.png"
convert "$t/a.png" -threshold 95% -morphology Erode Disk:5 -fill black -draw 'rectangle 0,380 150,540' -blur 0x3 "$t/m.png"
convert "$d/paint.png" -crop 994x576+422+51 +repage "$t/m.png" -alpha off -compose CopyOpacity -composite "$t/front.png"
convert "$a" "$t/front.png" -composite "$t/a.png" -alpha off -compose CopyOpacity -composite -quality 94 "$d/cottage.webp"
# Preserve the distant coast, sky, gate contact and concealed original building.
convert -size 1672x941 xc:white -fill black -draw 'polygon 160,260 490,130 965,0 1030,0 1070,108 660,216 570,396 560,600 375,591 367,455 183,461' -blur 0x16 "$t/land.png"
convert "$t/land.png" "$t/a.png" -geometry +422+51 -compose MinusSrc -composite "$t/matte.png"
convert "$d/paint.png" "$t/matte.png" -alpha off -compose CopyOpacity -composite "$t/back.png"
convert study/art/yard.png "$t/back.png" -composite -quality 92 "$d/yard.webp"
convert "$d/yard.webp" "$d/cottage.webp" -geometry +422+51 -composite reference/10G.3B/candidate.png
