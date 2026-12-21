#!/bin/bash
# Root invocation. White selects new paint. Black protects native registration.
set -eu
only=${*:-all}
d=art/acrylic
tmp=$(mktemp -d)
plate(){
 local key=$1 original=$2 cuts=$3
 test "$only" = all || [[ " $only " == *" $key "* ]] || return 0
 local size=$(identify -format '%wx%h' "$original")
 test "$(identify -format '%wx%h' "$d/$key.png")" = "$size"
 convert -size "$size" xc:white -fill black -draw "$cuts" -blur 0x8 "$tmp/m.png"
 convert "$original" "$d/$key.png" "$tmp/m.png" -composite -quality 94 "$d/$key.webp"
}
direct(){
 local key=$1
 test "$only" = all || [[ " $only " == *" $key "* ]] || return 0
 test "$(identify -format '%wx%h' "$d/$key.png")" = "1671x941"
 python3 -c "from PIL import Image; Image.open('$d/$key.png').convert('RGB').save('$d/$key.webp','WEBP',quality=98,method=6)"
}
plate panorama 'art/Painterly Coastal Castle Valley.png' '
polygon 0,180 310,145 380,207 241,318 448,315 480,443 270,485 380,525 0,662
polygon 400,363 713,270 880,208 944,240 735,352 462,424
rectangle 614,436 771,539
rectangle 1050,192 1145,258
polygon 1250,264 1530,230 1550,88 1788,88 1800,240 1920,243 1950,170 2172,140 2172,262 2050,274 1990,380 1840,415 1860,498 1750,583 1520,536 1390,458 1360,410 1240,367
polygon 1190,104 1270,0 2172,0 2172,103 1670,90 1450,123'
plate kingdom 'art/medieval/Golden Valley Kingdom Panorama.png' '
rectangle 0,0 1672,38 rectangle 0,0 46,941 rectangle 1625,0 1672,941 rectangle 0,888 1672,941
rectangle 690,786 975,941
polygon 50,350 265,344 295,266 390,270 401,336 518,352 540,494 355,575 220,535 60,559
polygon 973,325 1075,121 1200,32 1540,0 1625,68 1595,292 1438,407 1360,354 1325,288 1090,294
rectangle 572,350 1242,512
rectangle 576,219 735,378
polygon 837,519 1330,486 1405,311 1660,298 1660,616 1400,638 1252,688 873,655
rectangle 1348,670 1505,835
rectangle 280,495 490,578'
plate tournament 'art/medieval/Sunlit Medieval Tournament Valley.png' '
polygon 940,340 1024,126 1148,119 1257,0 1600,0 1570,248 1400,370 1405,470 1190,445 1008,405
polygon 0,416 64,286 221,266 248,324 518,310 536,395 732,395 757,509 524,571 519,643 0,643
polygon 463,498 721,420 1151,430 1345,286 1515,303 1510,545 1360,638 960,677 603,711 481,629'
# hollow (Ancient Grove): since 10G.8 the plate is the owner-approved full-scene repaint (art/acrylic/hollow.png), not a
# composite of the original with feathered paint. Compositing it with art/grove/hollow.png would paste the superseded
# composition back into the new painting, so `hollow` is exported directly. The previous composite recipe, its raw
# plate and its encoded plate are archived in reference/10G.8/archive/ (hollow_acrylic_v1.*); art/grove/hollow.png
# stays the protected original and is not read here.
direct hollow
plate ancientSpring art/depths/ancientSpring.webp '
rectangle 0,0 1674,61 rectangle 0,0 56,939 rectangle 1614,0 1674,939 rectangle 0,870 1674,939
rectangle 0,377 1674,445
polygon 580,63 1102,60 1112,315 675,327 694,217 534,190
rectangle 994,477 1470,665'
