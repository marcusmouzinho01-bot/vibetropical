#!/usr/bin/env python3
"""EP. 05 — monta a narração na linha do tempo, os efeitos, as legendas (SRT) e o áudio-guia.

Uso: python3 tools/ep05_build.py
Entradas (em ep05/): narracao-bruta.mp3, palavras-brutas.json, roteiro.txt, sfx/*.mp3
Saídas (em ep05/): narracao.mp3, narracao-cenas/*.mp3, sfx/cues.json, legendas.srt,
                   linha-do-tempo.json e saida/ep05-audio-guia.mp3
"""
import json, re, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EP = ROOT / 'ep05'
RAW = EP / 'narracao-bruta.mp3'
TOTAL = 124.5

# Cortes nos silêncios entre parágrafos da narração bruta (detectados com silencedetect)
CUTS = [0.0, 11.98, 25.60, 37.42, 49.92, 60.45, 74.67, 94.70, 102.69]
# Onde cada parágrafo começa na linha do tempo final (deixa respiros para a imagem)
STARTS = [1.0, 16.0, 32.5, 45.5, 60.0, 75.0, 92.0, 113.0]
PARAS = ['C1 introdução', 'C2 invasão', 'C3 alerta', 'C3 recrutamento', 'C4 confronto',
         'C5 destruição', 'C6 explicação', 'C6 encerramento']
SCENES = [  # (cena, início, fim)
    ('CENA 1 — INTRODUÇÃO', 0.0, 15.0), ('CENA 2 — A INVASÃO', 15.0, 32.0),
    ('CENA 3 — O ALERTA', 32.0, 59.0), ('CENA 4 — O CONFRONTO', 59.0, 74.5),
    ('CENA 5 — A DESTRUIÇÃO', 74.5, 91.0), ('CENA 6 — EXPLICAÇÃO E ENCERRAMENTO', 91.0, TOTAL)]

def run(args):
    subprocess.run(args, check=True)

# ---------- narração na linha do tempo ----------
fc, labels = [f'[0:a]asplit={len(STARTS)}' + ''.join(f'[s{i}]' for i in range(len(STARTS)))], []
for i in range(len(STARTS)):
    ms = int(STARTS[i] * 1000)
    fc.append(f'[s{i}]atrim={CUTS[i]}:{CUTS[i+1]},asetpts=PTS-STARTPTS,afade=t=in:d=0.03,'
              f'afade=t=out:st={CUTS[i+1]-CUTS[i]-0.06:.2f}:d=0.06,adelay={ms}|{ms}[p{i}]')
    labels.append(f'[p{i}]')
fc.append(''.join(labels) + f'amix=inputs={len(labels)}:normalize=0:duration=longest,apad=whole_dur={TOTAL}[out]')
run(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-i', str(RAW), '-filter_complex', ';'.join(fc),
     '-map', '[out]', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '192k', str(EP / 'narracao.mp3')])

(EP / 'narracao-cenas').mkdir(exist_ok=True)
for i, name in enumerate(PARAS):
    fn = EP / 'narracao-cenas' / f'{i+1:02d}-{name.split(" ", 1)[1].replace(" ", "-")}.mp3'
    run(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-i', str(RAW), '-ss', str(CUTS[i]), '-to', str(CUTS[i+1]),
         '-c:a', 'libmp3lame', '-b:a', '192k', str(fn)])

# ---------- palavras com o tempo novo ----------
raw = json.load(open(EP / 'palavras-brutas.json'))
def shift(t):
    for i in range(len(STARTS)):
        if CUTS[i] <= t < CUTS[i + 1]:
            return t - CUTS[i] + STARTS[i]
    return t - CUTS[-2] + STARTS[-1]
words = [{'w': w['w'], 's': round(shift(w['s']), 3), 'e': round(shift(w['e']), 3)} for w in raw]
# O Whisper "puxa" a 1ª palavra de cada parágrafo para dentro do silêncio anterior: devolve ao parágrafo certo.
firsts = [re.sub(r'\W', '', p.split()[0].lower()) for p in (EP / 'roteiro.txt').read_text().split('\n') if p.strip()]
for i in range(len(raw) - 1):
    for k, c in enumerate(CUTS[1:-1], start=1):
        if raw[i]['s'] < c < raw[i]['e'] and raw[i + 1]['s'] >= c and re.sub(r'\W', '', raw[i]['w'].lower()) == firsts[k]:
            nxt = words[i + 1]['s']
            words[i]['s'], words[i]['e'] = round(max(STARTS[k], nxt - 0.3), 3), nxt
json.dump(words, open(EP / 'palavras.json', 'w'), ensure_ascii=False, indent=0)

def at(word, n=1):
    """Tempo (linha final) da n-ésima palavra transcrita que começa com `word`."""
    hits = [w['s'] for w in words if w['w'].lower().strip('.,!?:').startswith(word)]
    return hits[n - 1]

# ---------- legendas (SRT) a partir do roteiro, alinhadas às palavras ----------
tmp = EP / '.align'; tmp.mkdir(exist_ok=True)
(tmp / 'roteiro.txt').write_text(re.sub(r'\[[^\]]+\]\s*', '', (EP / 'roteiro.txt').read_text()))
json.dump(words, open(tmp / 'palavras.json', 'w'), ensure_ascii=False)
run(['python3', str(ROOT / 'tools' / 'align.py'), str(tmp)])
caps = json.load(open(tmp / 'legendas.json'))
json.dump(caps, open(EP / 'legendas.json', 'w'), ensure_ascii=False)  # legendas palavra por palavra (vídeo 2D)
aligned = [w for c in caps for w in c['words']]
import math
segs, cur = [], []  # frases/orações
for w in aligned:
    cur.append(w)
    text = ' '.join(x['w'] for x in cur)
    if re.search(r'[.!?…]$', w['w']) or (re.search(r'[,:]$', w['w']) and len(text) > 18):
        segs.append(cur); cur = []
if cur: segs.append(cur)
blocks = []
for sg in segs:  # divide cada frase longa em partes de tamanho parecido (sem palavra órfã)
    total = len(' '.join(x['w'] for x in sg)); n = math.ceil(total / 40)
    alvo, part, acc = total / n, [], 0
    for w in sg:
        if part and acc + len(w['w']) / 2 > alvo:
            blocks.append(part); part, acc = [], 0
        part.append(w); acc += len(w['w']) + 1
    blocks.append(part)
def ts(t):
    h, r = divmod(t, 3600); m, s = divmod(r, 60)
    return f'{int(h):02d}:{int(m):02d}:{int(s):02d},{int(round((s % 1) * 1000)) % 1000:03d}'
srt = []
for i, b in enumerate(blocks):
    s, e = b[0]['s'], b[-1]['e'] + 0.25
    if i + 1 < len(blocks): e = min(e, blocks[i + 1][0]['s'] - 0.02)
    srt.append(f'{i+1}\n{ts(s)} --> {ts(e)}\n{" ".join(x["w"] for x in b)}\n')
(EP / 'legendas.srt').write_text('\n'.join(srt), encoding='utf-8')

# ---------- efeitos sonoros ----------
C = lambda f, t, peak, **k: dict(f=f + '.mp3', t=round(t, 2), peak=peak, **k)
cues = [
    # Cena 1 — introdução
    C('heartbeat', 0.0, -10, dur=11.0, fout=2.0),
    C('drone', 2.0, -16, fin=1.5, fout=1.5),
    C('dive', 12.4, -5),
    C('blood', 13.6, -20, dur=18.4, fin=1.5, fout=2.0),
    # Cena 2 — invasão
    C('flagelo', at('entra') - 0.2, -9),
    C('drone', at('não') - 0.3, -13, fin=1.0, fout=1.0),
    C('flagelo', at('multiplicar') - 0.3, -11),
    C('heartbeat', 27.0, -13, dur=5.0, fin=0.5, fout=1.0),
    C('drone', 26.5, -10, fout=1.0),
    # Cena 3 — alerta e recrutamento
    C('alarme', at('alarme') - 0.1, -8),
    C('alarme', at('tecido'), -13, dur=3.0, fout=1.0),
    C('blood', at('corrente') - 1.0, -20, dur=9.0, fin=1.0, fout=1.5),
    C('diapedese', at('entre') - 0.4, -7),
    C('alarme', at('rastro') - 0.2, -15, dur=2.5, fout=1.0),
    # Cena 4 — confronto
    C('impacto', 59.4, -6),
    C('flagelo', at('fugir') - 0.4, -7),
    C('drone', at('maior') - 0.5, -10, fin=0.5),
    C('engolir', at('cerca') - 0.2, -6),
    C('impacto', at('inteiro') + 0.6, -5),
    C('heartbeat', 71.2, -12, dur=3.3, fin=0.3, fout=1.0),
    # Cena 5 — destruição
    C('enzimas', at('enzimas') - 0.3, -10),
    C('enzimas', at('desmontada') - 0.2, -9, dur=4.0, fout=1.5),
    C('blood', 89.0, -24, dur=3.0, fin=0.5, fout=1.5),
    # Cena 6 — explicação e encerramento
    C('dive', 90.7, -12),
    C('vinheta', 121.2, -4),
]
json.dump(cues, open(EP / 'sfx' / 'cues.json', 'w'), ensure_ascii=False, indent=1)

timeline = {'duracao_total': TOTAL,
            'cenas': [dict(cena=n, inicio=a, fim=b) for n, a, b in SCENES],
            'narracao': [dict(trecho=PARAS[i], inicio=STARTS[i], fim=round(STARTS[i] + CUTS[i+1] - CUTS[i], 2))
                         for i in range(len(STARTS))],
            'efeitos': cues}
json.dump(timeline, open(EP / 'linha-do-tempo.json', 'w'), ensure_ascii=False, indent=1)

run(['python3', str(ROOT / 'tools' / 'sfx_mix.py'), str(EP), '-', str(ROOT / 'saida' / 'ep05-audio-guia.mp3')])
print('ok', len(blocks), 'legendas,', len(cues), 'efeitos')
