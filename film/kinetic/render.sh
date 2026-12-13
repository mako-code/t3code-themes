#!/bin/bash
set -euo pipefail
export PYTHON="${KINETIC_PYTHON:-$HOME/.cache/t3-themes-prism/venv-3.15/bin/python}"
bash build.sh
"$PYTHON" type.py
function renderSection {
 node film.mjs "$1" "$2" 4 2>"work/scene-$1.log" | work/metal 2>"work/metal-$1.log" | ffmpeg -y -v error -f rawvideo -pix_fmt rgba -s 1920x1080 -framerate 60 -i - -vf 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p' -colorspace bt709 -color_trc bt709 -color_primaries bt709 -c:v libx264 -threads 5 -preset veryfast -crf 11 -g 120 -bf 3 "work/part$1.mp4"
 test "$(ffprobe -v error -select_streams v -show_entries stream=nb_frames -of csv=p=0 work/part$1.mp4)" -eq "$(($2-$1))"
}
if [ "$#" -gt 0 ];then renderSection "$1" "$2";exit;fi
segments=(0 450 788 1125 1520 1913 2138 2363 2700)
: >work/files.txt
for ((i=0;i<8;i++)); do
 from=${segments[$i]}
 echo "file 'part$from.mp4'" >>work/files.txt
 awk -v n="$((segments[i+1]-from))" 'BEGIN{printf "duration %.9f\n",n/60}' >>work/files.txt
 renderSection "$from" "${segments[$i+1]}" &
 ids[$i]=$!
 if [[ $((i%3)) == 2 ]]; then
 for j in $((i-2)) $((i-1)) $i;do wait "${ids[$j]}";done
 fi
done
wait "${ids[6]}";wait "${ids[7]}"
