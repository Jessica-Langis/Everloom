#!/bin/bash
# usage: rg.sh BUILD OUT [names...]
export NODE_PATH=$(npm root -g); B=$1; O=$2; shift 2
declare -A C
C[day]='{"view":"grove"}'
C[sunset]='{"view":"grove","seconds":9560}'
C[night]='{"view":"grove","seconds":14200}'
C[rain]='{"view":"grove","mutate":"scene.rain=1;scene.environment.sites[3].rain=1"}'
C[spring]='{"view":"grove","seconds":154200}'
C[summer]='{"view":"grove","seconds":651000}'
C[autumn]='{"view":"grove","seconds":1277400}'
C[winter]='{"view":"grove","seconds":1860600}'
C[snow]='{"view":"grove","seconds":1860600,"mutate":"scene.environment.sites[3].snow=1;scene.environment.sites[3].rain=0"}'
names=${@:-day sunset night rain spring summer autumn winter snow}
args=(); for n in $names; do args+=("$n=${C[$n]}"); done
node "$(dirname "$0")"/../10G.4B.1/render.js $B/review.html $O "${args[@]}"
