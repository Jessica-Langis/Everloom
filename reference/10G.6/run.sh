#!/bin/bash
# usage: run.sh BUILD_DIR SCRATCH name   (renders the shared case set in fresh pages; needs review.html in BUILD_DIR)
export NODE_PATH=$(npm root -g); cd "$(dirname "$0")/../10G.4B.1"; . ./cases.sh
node render.js $1/review.html $2/frames_$3 "${CASES[@]}" > $2/render_$3.log 2>&1
