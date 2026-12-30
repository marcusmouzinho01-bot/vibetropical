#!/usr/bin/env python3
"""Série "Pino virou..." — narração, legendas e efeitos. Uso: python3 tools/serie_build.py 21
Lê epNN/config.py (CHUNKS, TROCAS, PAUSAS, TOTAL), narracao-bruta.mp3, palavras-brutas.json, cues.py. Escreve narracao.mp3, legendas.json/srt, palavras.json, sfx/cues.json."""
import sys, json, re, difflib, subprocess, unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EP = ROOT / f'ep{sys.argv[1]}'
PAUSAS, TROCAS = [], {}
exec((EP / 'config.py').read_text())
chunks = [c.strip() for c in CHUNKS.replace('\n', '|').split('|') if c.strip()]

norm = lambda s: re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode())
W = json.load(open(EP / 'palavras-brutas.json'))
for x in W: x['w'] = TROCAS.get(re.sub(r'[^\wô]', '', x['w'].lower()), x['w'])
for x in W:
    d = sum(q for p, q in PAUSAS if x['s'] >= p - .02); x['s'] += d; x['e'] += d
toks, owner = [], []
for i, c in enumerate(chunks):
    for w in c.replace('*', '').split():
        for part in w.split('-'):
            toks.append(part); owner.append(i)
a = [norm(x['w']) for x in W]; b = [norm(x) for x in toks]
times = [None] * len(toks)
for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, a, b, autojunk=False).get_opcodes():
    if tag == 'equal':
        for k in range(i2 - i1): times[j1 + k] = (W[i1 + k]['s'], W[i1 + k]['e'])
    elif tag == 'replace':
        s0, e0, n = W[i1]['s'], W[i2 - 1]['e'], j2 - j1
        for k in range(n): times[j1 + k] = (s0 + (e0 - s0) * k / n, s0 + (e0 - s0) * (k + 1) / n)
for i in range(len(times)):
    if times[i] is None: times[i] = (times[i - 1][1], times[i - 1][1] + 0.12)

caps = []
for i, c in enumerate(chunks):
    ts = [times[k] for k in range(len(toks)) if owner[k] == i]
    caps.append({'s': round(ts[0][0], 3), 'e': round(ts[-1][1], 3), 'text': c})
for i, c in enumerate(caps):  # cada legenda fica até a próxima começar (máx. +0.7 s)
    nxt = caps[i + 1]['s'] if i + 1 < len(caps) else TOTAL
    c['e'] = round(min(nxt, c['e'] + 0.7), 3)
json.dump([dict(w=x['w'], s=round(x['s'], 3), e=round(x['e'], 3)) for x in W], open(EP / 'palavras.json', 'w'), ensure_ascii=False)  # tempos já com a pausa (boca do Pino)
json.dump(caps, open(EP / 'legendas.json', 'w'), ensure_ascii=False, indent=0)

def ts(t):
    ms = int(round(t * 1000)); return f'{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}'
(EP / 'legendas.srt').write_text('\n'.join(f"{i + 1}\n{ts(c['s'])} --> {ts(c['e'])}\n{c['text'].replace('*', '')}\n" for i, c in enumerate(caps)), encoding='utf-8')

cortes = [0] + [p for p, _ in PAUSAS] + [None]; fc = f"[0]asplit={len(cortes) - 1}" + ''.join(f'[i{k}]' for k in range(len(cortes) - 1))
for k in range(len(cortes) - 1): fc += f";[i{k}]atrim={cortes[k]}" + (f":{cortes[k + 1]}" if cortes[k + 1] else '') + ',asetpts=PTS-STARTPTS' + (f',apad=pad_dur={PAUSAS[k][1]}' if k < len(PAUSAS) else '') + f'[o{k}]'
fc += ';' + ''.join(f'[o{k}]' for k in range(len(cortes) - 1)) + f'concat=n={len(cortes) - 1}:v=0:a=1,apad=whole_dur={TOTAL}'
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(EP / 'narracao-bruta.mp3'), '-filter_complex', fc, '-t', str(TOTAL), '-c:a', 'libmp3lame', '-b:a', '192k', str(EP / 'narracao.mp3')], check=True)

def at(text, n=1):  # início da n-ésima legenda que contém o texto
    hits = [c['s'] for c in caps if text.replace('*', '') in c['text'].replace('*', '')]
    return hits[n - 1]

C = lambda f, t, peak=-12, **k: dict(f=f + '.mp3', t=round(t, 3), peak=peak, **k)
cues = []  # preenchido depois dos planos
import os
if (EP / 'cues.py').exists(): exec((EP / 'cues.py').read_text())
falta = {c['f'] for c in cues if not (EP / 'sfx' / c['f']).exists()}; cues = [c for c in cues if c['f'] not in falta]
if falta: print('FALTA', falta)
json.dump(cues, open(EP / 'sfx' / 'cues.json', 'w'), indent=0)
print('ok', len(caps), 'legendas,', len(cues), 'efeitos')
for c in caps: print(f"{c['s']:6.2f}-{c['e']:6.2f} {c['text']}")
