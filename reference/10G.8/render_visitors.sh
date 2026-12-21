#!/bin/bash
# usage: BUILD_DIR OUT_DIR   (BUILD_DIR holds review.html from engine/homestead_review.py; see README.md)
export NODE_PATH=$(npm root -g); B=$1; O=$2; a=()
add(){ a+=("$1={\"view\":\"grove\",\"seconds\":$(python3 -c "print($2-45)")}"); }
add chick 202.25; add gray 211; add king 329.75; add bfly 1107.25
node "$(dirname "$0")"/../10G.4B.1/render.js $B/review.html $O "${a[@]}"
