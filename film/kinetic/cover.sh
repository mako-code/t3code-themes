#!/bin/bash
set -eo pipefail
node film.mjs cover | work/metal | ffmpeg -y -v error -f rawvideo -pix_fmt rgba -s 1920x1080 -i - -frames:v 1 kinetic-cover.png
