#!/bin/bash
# usage: run_tests.sh ENGINE_DIR OUT.tsv   one line per test file: file, exit, pass, fail (120 s cap per file)
cd "$1"; : > "$2"
for f in *.test.mjs; do
  r=$(timeout 120 node --test "$f" 2>&1); rc=$?
  echo -e "$f\t$rc\t$(echo "$r" | grep -E '^# pass' | awk '{print $3}')\t$(echo "$r" | grep -E '^# fail' | awk '{print $3}')" >> "$2"
done
