#!/bin/bash
# Copia os efeitos já usados em outros episódios, faz a trilha e monta legendas + cues. Uso: tools/serie_som.sh 23
cd "$(dirname "$0")/.."; for f in $(grep -oE "C\('[a-z0-9-]*'" ep$1/cues.py | sed "s/C('//;s/'//" | sort -u); do [ $f = trilha ] || [ -f ep$1/sfx/$f.mp3 ] || { s=$(ls ep*/sfx/$f.mp3 2>/dev/null | tail -1); [ -n "$s" ] && cp $s ep$1/sfx/ || echo FALTA $f; }; done
PYTHONPATH=tools python3 ep$1/musica.py ep$1/sfx/trilha.mp3; python3 tools/serie_build.py $1 > /tmp/serie_$1.txt; grep -E "^ok|FALTA" /tmp/serie_$1.txt
