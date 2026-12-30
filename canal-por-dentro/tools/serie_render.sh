#!/bin/bash
# Série "Pino virou...": renderiza em 4 partes, mixa, nivela em -14 LUFS e confere. Uso: tools/serie_render.sh 21 71.6 saida/ep21-nome.mp4 /pasta/temporaria [monta]
N=$1; T=$2; O=$3; P=$4; cd "$(dirname "$0")/.."; mkdir -p $P
if [ "$5" != monta ]; then
  c() { python3 -c "print(round($T*$1/4*30)/30)"; }
  r() { START=$1 END=$2 EP=src3d/ep$N.js DATA=ep$N node tools/render3d.mjs video $T $P/$3.mp4 > $P/$3.log 2>&1; }
  r 0 $(c 1) a & r $(c 1) $(c 2) b & r $(c 2) $(c 3) c & r $(c 3) $T d & wait; grep -h pageerror $P/[abcd].log
fi
python3 tools/sfx_mix.py ep$N - $P/mix.mp3; for i in a b c d; do [ -f $P/$i.mp4 ] && echo "file '$P/$i.mp4'"; done > $P/l.txt
L=$(ffmpeg -hide_banner -i $P/mix.mp3 -af ebur128 -f null - 2>&1 | grep -oE "I: +-[0-9.]+" | tail -1 | grep -oE "\-[0-9.]+"); G=$(python3 -c "print(round(-14-($L),2))"); echo mix $L ganho $G
ffmpeg -y -v error -f concat -safe 0 -i $P/l.txt -i $P/mix.mp3 -filter_complex "[1:a]volume=${G}dB,aresample=176400,alimiter=limit=0.72:level=false,aresample=44100[a]" -map 0:v -map "[a]" -t $T -c:v libx264 -preset fast -b:v 9M -maxrate 13M -bufsize 20M -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -movflags +faststart $O
(ffmpeg -hide_banner -i $O -vn -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2) &
python3 tools/checar_regras.py $N $O $P & ffmpeg -y -v error -i $O -vf "fps=1,scale=200:-1,tile=13x6" -frames:v 1 $P/folha.jpg &
(ffmpeg -y -v error -i $O -vn $P/f.mp3; python3 tools/transcribe.py $P/f.mp3 $P/f.json >/dev/null; python3 -c "import json;print(' '.join(x['w'] for x in json.load(open('$P/f.json'))))") & wait
ffprobe -v error -show_entries stream=codec_name,nb_frames,duration -of csv=p=0 $O; ls -la $O | awk '{print $5}'; echo FIM
