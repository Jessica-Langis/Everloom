#!/bin/bash
# usage: BUILD_DIR OUT_DIR   (BUILD_DIR holds review.html from engine/homestead_review.py; see README.md)
export NODE_PATH=$(npm root -g); B=$1; O=$2
a=()
add(){ a+=("$1={\"view\":\"grove\",\"seconds\":$(python3 -c "print($2-45)")}"); }
add frogBank 146.75; add frogJump 158; add dragon 224678.75; add dragonReed 224818.25; add butterfly 41445.75
add deer 1071.25; add owl 14424.75; add tit 254; add sqRoot 319; add sqLimb 546.5
node "$(dirname "$0")"/../10G.4B.1/render.js $B/review.html $O "${a[@]}"
