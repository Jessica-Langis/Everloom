#!/bin/bash
# usage: run_all.sh BUILD_DIR(base|mid|after) SCRATCH   (needs review.html in each build dir)
S=$2; export NODE_PATH=$(npm root -g); cd "$(dirname "$0")"; . ./cases.sh
node render.js $S/$1/review.html $S/frames_$1 "${CASES[@]}" > $S/render_$1.log 2>&1
