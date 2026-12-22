#!/usr/bin/env python3
"""EP. 06 — monta a narração na linha do tempo, os efeitos, as legendas (SRT) e o áudio-guia.

Uso: python3 tools/ep06_build.py
Entradas (em ep06/): narracao-bruta.mp3, palavras-brutas.json, roteiro.txt, sfx/*.mp3
Saídas (em ep06/): narracao.mp3, narracao-cenas/*.mp3, sfx/cues.json, legendas.srt,
                   linha-do-tempo.json e saida/ep06-audio-guia.mp3
"""
import json, re, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EP = ROOT / 'ep06'
RAW = EP / 'narracao-bruta.mp3'
TOTAL = 110.5

# Cortes nos silêncios entre parágrafos da narração bruta (detectados com silencedetect)
CUTS = [0.0, 10.84, 14.64, 24.79, 36.1, 45.31, 55.61, 63.81, 78.35, 92.07, 99.92]
# Onde cada parágrafo começa na linha do tempo final (deixa respiros para a imagem)
STARTS = [0.4, 11.8, 17.8, 28.2, 40.4, 50.0, 60.8, 69.6, 84.8, 99.4]
PARAS = ['C1 gancho', 'C2 calmaria', 'C3 amigdala', 'C4 suprarrenais', 'C5 coracao-pulmoes', 'C6 pupilas-figado-musculos',
         'C7 sinais', 'C8 luta-ou-fuga', 'C9 calma', 'C10 encerramento']
SCENES = [  # (cena, início, fim)
    ('CENA 1 — GANCHO E CÂMERA LENTA', 0.0, 11.7), ('CENA 2 — A CALMARIA E O SUSTO', 11.7, 17.75),
    ('CENA 3 — O ALARME (AMÍGDALA)', 17.75, 28.1), ('CENA 4 — SUPRARRENAIS E ADRENALINA', 28.1, 40.0),
    ('CENA 5 — O CORPO ACELERA', 40.0, 60.6), ('CENA 6 — OS SINAIS', 60.6, 69.4),
    ('CENA 7 — LUTA OU FUGA', 69.4, 84.6), ('CENA 8 — A CALMARIA', 84.6, 99.3), ('CENA 9 — ENCERRAMENTO', 99.3, TOTAL)]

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
firsts = [re.sub(r'\W', '', re.sub(r'\[[^\]]+\]\s*', '', p).split()[0].lower()) for p in (EP / 'roteiro.txt').read_text().split('\n') if p.strip()]
for i in range(len(raw) - 1):
    for k, c in enumerate(CUTS[1:-1], start=1):
        if raw[i]['s'] < c < raw[i]['e'] and raw[i + 1]['s'] >= c and re.sub(r'\W', '', raw[i]['w'].lower()) == firsts[k]:
            nxt = words[i + 1]['s']
            e = raw[i]['e'] - CUTS[k] + STARTS[k]
            words[i]['s'] = round(STARTS[k] + 0.02, 3)
            words[i]['e'] = round(e if words[i]['s'] < e <= nxt else nxt, 3)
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
    # Cena 1 — gancho e câmera lenta
    C('susto', 0.1, -7),
    C('coracao', 1.9, -12, dur=3.6, fin=0.2, fout=1.0),
    C('sinal', 5.6, -13),
    C('camlenta', 6.8, -10),
    # Cena 2 — calmaria e susto
    C('silencio', 11.8, -17, dur=4.25, fin=0.8, fout=0.3),
    C('heartbeat', 12.4, -17, dur=3.6, fin=0.6, fout=0.3),
    C('susto', 15.97, -2),
    C('suspiro', 16.05, -9, dur=1.6, fout=0.6),
    C('coracao', 16.35, -11, dur=1.5, fout=0.7),
    C('camlenta', 16.75, -9),
    # Cena 3 — o alarme
    C('sinal', at('olhos') + 0.2, -11),
    C('sinal', at('ouvidos') + 0.1, -14, pitch=1.2),
    C('sinal', at('antes') - 0.1, -10, pitch=0.8),
    C('alarme', at('apertou') - 0.1, -7),
    C('impacto', at('apertou') - 0.05, -9),
    # Cena 4 — suprarrenais e adrenalina
    C('sinal', at('desce') - 0.25, -9),
    C('arrepio', at('suprar') - 0.05, -15),
    C('adrenalina', at('despejam') - 0.1, -8),
    C('powerup', 35.6, -12),
    C('impacto', 38.2, -5),
    # Cena 5 — o corpo acelera
    C('adrenalina', at('segundos') - 0.1, -13, pitch=1.15),
    C('coracao', 43.45, -7, dur=2.6, fin=0.2, fout=0.5),
    C('suspiro', 47.0, -14, dur=2.4, fout=0.8),
    C('pupila', at('dilatam') - 0.05, -8),
    C('acucar', at('açúcar') - 0.1, -9),
    C('powerup', 58.6, -7),
    C('impacto', at('agir') - 0.05, -10),
    # Cena 6 — os sinais
    C('arrepio', at('pálido') - 0.1, -16, pitch=0.8),
    C('barriga', 64.6, -8),
    C('arrepio', 67.55, -8),
    # Cena 7 — luta ou fuga
    C('sinal', 71.3, -10),
    C('impacto', 71.45, -9),
    C('sinal', at('correr') - 0.05, -12, pitch=1.3),
    C('arrepio', 80.2, -10),
    C('gato', at('gato') - 0.1, -6),
    # Cena 8 — a calmaria
    C('calma', 87.6, -9, fin=0.3, fout=1.5),
    C('heartbeat', 89.2, -17, dur=6.0, fin=1.0, fout=2.0),
    C('heartbeat', 95.6, -18, dur=3.5, fin=0.5, fout=1.5),
    # Encerramento
    C('vinheta', 107.3, -4),
]
json.dump(cues, open(EP / 'sfx' / 'cues.json', 'w'), ensure_ascii=False, indent=1)

timeline = {'duracao_total': TOTAL,
            'cenas': [dict(cena=n, inicio=a, fim=b) for n, a, b in SCENES],
            'narracao': [dict(trecho=PARAS[i], inicio=STARTS[i], fim=round(STARTS[i] + CUTS[i+1] - CUTS[i], 2))
                         for i in range(len(STARTS))],
            'efeitos': cues}
json.dump(timeline, open(EP / 'linha-do-tempo.json', 'w'), ensure_ascii=False, indent=1)

run(['python3', str(ROOT / 'tools' / 'sfx_mix.py'), str(EP), '-', str(ROOT / 'saida' / 'ep06-audio-guia.mp3')])
print('ok', len(blocks), 'legendas,', len(cues), 'efeitos')
