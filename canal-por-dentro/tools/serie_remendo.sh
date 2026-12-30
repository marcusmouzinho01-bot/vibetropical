#!/bin/bash
# Refaz só alguns trechos e emenda no vídeo já renderizado. Uso: tools/serie_remendo.sh 21 71.6 /pasta/temporaria "q0 q1" "q0 q1" ...   (quadros, em ordem)
N=$1; T=$2; P=$3; shift 3; cd "$(dirname "$0")/.."; i=0; for r in "$@"; do set -- $r; (START=$(python3 -c "print($1/30)") END=$(python3 -c "print($2/30)") EP=src3d/ep$N.js DATA=ep$N node tools/render3d.mjs video $T $P/r$i.mp4 > $P/r$i.log 2>&1; grep -H rror $P/r$i.log | grep -v "GL Driver") & R[$i]="$r"; i=$((i+1)); done; wait
for x in a b c d; do [ -f $P/$x.mp4 ] && echo "file '$P/$x.mp4'"; done > $P/base.txt; IN="-f concat -safe 0 -i $P/base.txt"; F=""; C=""; k=0; at=0; TOT=$(python3 -c "print(round($T*30))")
for j in "${!R[@]}"; do set -- ${R[$j]}; IN="$IN -i $P/r$j.mp4"; if [ $1 -gt $at ]; then F="$F[0:v]trim=start_frame=$at:end_frame=$1,setpts=PTS-STARTPTS[v$k];"; C="$C[v$k]"; k=$((k+1)); fi; F="$F[$((j+1)):v]trim=end_frame=$(($2-$1)),setpts=PTS-STARTPTS[v$k];"; C="$C[v$k]"; k=$((k+1)); at=$2; done
[ $at -lt $TOT ] && { F="$F[0:v]trim=start_frame=$at,setpts=PTS-STARTPTS[v$k];"; C="$C[v$k]"; k=$((k+1)); }
ffmpeg -y -v error $IN -filter_complex "$F${C}concat=n=$k:v=1[o]" -map "[o]" -r 30 -c:v libx264 -preset veryfast -crf 11 -pix_fmt yuv420p $P/novo.mp4 && rm -f $P/[abcd].mp4 && mv $P/novo.mp4 $P/a.mp4; ffprobe -v error -count_packets -show_entries stream=nb_read_packets -of csv=p=0 $P/a.mp4
