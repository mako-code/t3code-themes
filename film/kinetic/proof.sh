#!/bin/bash
set -eo pipefail
node film.mjs proof "$@" | work/metal | ffmpeg -y -v error -f rawvideo -pix_fmt rgba -s 1920x1080 -i - -q:v 1 work/check/test-%d.jpg
i=0
for t in "$@"; do i=$((i+1));mv work/check/test-$i.jpg work/check/$t.jpg;done
FR=1 node sheet.mjs "$@"
