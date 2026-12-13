#!/bin/bash
set -euo pipefail
export PYTHON="${KINETIC_PYTHON:-$HOME/.cache/t3-themes-prism/venv-3.15/bin/python}"
"$PYTHON" mix.py
ffmpeg -v error -y -f concat -safe 0 -i work/files.txt -i work/mix.wav -map 0:v -map 1:a -c:v copy -af volume=2.3dB -ar 48000 -c:a aac -b:a 320k -movflags +faststart -metadata title="T3 Themes · Kinetic" kinetic-master.mp4
ffmpeg -v error -y -i kinetic-master.mp4 -i work/mix.wav -map 0:v -map 1:a -c:v libx264 -preset fast -crf 15 -maxrate 19M -bufsize 28M -g 120 -bf 3 -profile:v high -level:v 4.2 -pix_fmt yuv420p -colorspace bt709 -color_trc bt709 -color_primaries bt709 -af volume=2.3dB -c:a aac -b:a 192k -ar 48000 -movflags +faststart ../t3-themes.mp4
ffmpeg -v error -y -i ../t3-themes.mp4 -i work/foley.wav -map 0:v -map 1:a -c:v copy -af volume=5.0dB -c:a aac -b:a 192k -movflags +faststart kinetic-foley.mp4
