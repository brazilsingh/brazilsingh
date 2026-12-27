#!/bin/bash
# run.sh <work dir>: four resumable workers, interleaved
for w in 0 1 2 3; do node "$(dirname "$0")/render.js" "$1/tex" "$1/fr" frames $w 3922 4 & done; wait
