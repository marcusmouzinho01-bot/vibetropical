#!/bin/bash
# Encurta silêncios e transcreve a voz. Uso: tools/serie_voz.sh 23
cd "$(dirname "$0")/../ep$1"; python3 ../tools/enxuga.py narracao-orig.mp3 narracao-bruta.mp3; python3 ../tools/transcribe.py narracao-bruta.mp3 palavras-brutas.json >/dev/null
python3 -c "import json;print(' '.join(f\"{x['s']:.2f}:{x['w']}\" for x in json.load(open('palavras-brutas.json'))))"; ffprobe -v error -show_entries format=duration -of csv=p=0 narracao-bruta.mp3
