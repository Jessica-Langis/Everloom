#!/bin/bash
# Root invocation. White selects new paint. Black protects native registration.
set -eu
d=art/acrylic
tmp=$(mktemp -d)
plate(){
 local key=$1 original=$2 cuts=$3
 local size=$(identify -format '%wx%h' "$original")
 test "$(identify -format '%wx%h' "$d/$key.png")" = "$size"
 convert -size "$size" xc:white -fill black -draw "$cuts" -blur 0x8 "$tmp/m.png"
 convert "$original" "$d/$key.png" "$tmp/m.png" -composite -quality 94 "$d/$key.webp"
}
plate panorama 'art/Painterly Coastal Castle Valley.png' '
polygon 0,180 310,145 380,207 241,318 448,315 480,443 270,485 380,525 0,662
polygon 400,363 713,270 880,208 944,240 735,352 462,424
rectangle 614,436 771,539
rectangle 1050,192 1145,258
polygon 1250,264 1530,230 1550,88 1788,88 1800,240 1920,243 1950,170 2172,140 2172,262 2050,274 1990,380 1840,415 1860,498 1750,583 1520,536 1390,458 1360,410 1240,367
polygon 1190,104 1270,0 2172,0 2172,103 1670,90 1450,123'
