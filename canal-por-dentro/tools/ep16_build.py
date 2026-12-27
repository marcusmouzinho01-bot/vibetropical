#!/usr/bin/env python3
"""EP. 16 (3D) — narração, legendas no estilo "2 a 4 palavras + palavra-chave" e efeitos.

Entradas (ep16/): narracao-bruta.mp3, palavras-brutas.json (tools/transcribe.py), sfx/*.mp3
Saídas  (ep16/): narracao.mp3 (com folga no fim), legendas.json, legendas.srt, sfx/cues.json
"""
import json, re, difflib, subprocess, unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EP = ROOT / 'ep16'
TEMPO = 1.0
TOTAL = 63.3

# Legendas: *palavra* = destaque amarelo. Cada linha vira um bloco na tela.
CHUNKS = """SABE AQUELE|*PUM*|QUE VOCÊ|*SEGUROU*?|ELE NÃO|*SUMIU*!|ELE *ACHOU*...|OUTRA|*SAÍDA*!
*PROFESSOR PINO*|AQUI,|E HOJE EU|*VIAJO*|DENTRO DE UMA|*BOLHA DE GÁS*!|POR ONDE|ELE *SAI*?|SÓ CONTO|NO *FINAL*.|E VOCÊ VAI|QUERER|*ESCOVAR OS DENTES*!
TUDO COMEÇA|NA *BOCA*:|QUANDO|VOCÊ *COME*,|*ENGOLE AR*|JUNTO.|*QUASE TUDO*|VOLTA...|EM *ARROTO*!
A *COMIDA*|QUE SOBRA|DESCE ATÉ O|*INTESTINO GROSSO*.|LÁ MORAM|*TRILHÕES*|DE *BACTÉRIAS*,|E PRA ELAS,|*FEIJÃO*|É *FESTA*!|SÓ QUE|ESSA FESTA|SOLTA *GÁS*.|*MUITO GÁS*!
QUANTOS|*POR DIA*?|DE *10* A *20*!|É, *VOCÊ*|*TAMBÉM*!
AGORA|O *CHOQUE*:|*99%*|DO PUM|NÃO TEM *CHEIRO*|*NENHUM*!|O *FEDOR*|VEM DO *1%*|QUE SOBRA:|OS GASES|COM *ENXOFRE*!
E O *BARULHO*?|É A SAÍDA|*VIBRANDO*,|IGUAL *BEXIGA*|SOLTANDO *AR*!|*APERTOU*?|*ASSOBIA*!|RELAXOU?|*SILÊNCIO* TOTAL.
E SE VOCÊ|*SEGURAR*?|*TRÊS*...|*DOIS*...|*UM*!|UMA PARTE|ENTRA NO|SEU *SANGUE*,|VIAJA ATÉ|O *PULMÃO*...|E SAI NA SUA|*RESPIRAÇÃO*!|ISSO MESMO:|PELA *BOCA*!
*CALMA*,|O *FEDOR*|NÃO VAI JUNTO!|MAS A BARRIGA|*INCHA* E *DÓI*.|ENTÃO VAI NO|*BANHEIRO*|E *LIBERA*!
*MARCA*|AQUELE AMIGO|QUE SEMPRE *CULPA*|O *CACHORRO*!|E FALA|A *VERDADE*:"""
chunks = [c.strip() for c in CHUNKS.replace('\n', '|').split('|') if c.strip()]

norm = lambda s: re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode())
W = json.load(open(EP / 'palavras-brutas.json'))
for x in W: x['s'] /= TEMPO; x['e'] /= TEMPO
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
json.dump(caps, open(EP / 'legendas.json', 'w'), ensure_ascii=False, indent=0)

def ts(t):
    ms = int(round(t * 1000)); return f'{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}'
(EP / 'legendas.srt').write_text('\n'.join(f"{i + 1}\n{ts(c['s'])} --> {ts(c['e'])}\n{c['text'].replace('*', '')}\n" for i, c in enumerate(caps)), encoding='utf-8')

subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(EP / 'narracao-bruta.mp3'), '-af', f'atempo={TEMPO},apad=whole_dur={TOTAL}',
                '-c:a', 'libmp3lame', '-b:a', '192k', str(EP / 'narracao.mp3')], check=True)

def at(text, n=1):  # início da n-ésima legenda que contém o texto
    hits = [c['s'] for c in caps if text.replace('*', '') in c['text'].replace('*', '')]
    return hits[n - 1]

C = lambda f, t, peak=-12, **k: dict(f=f + '.mp3', t=round(t, 3), peak=peak, **k)
cues = []  # preenchido depois dos planos
import os
if (EP / 'cues.py').exists(): exec((EP / 'cues.py').read_text())
cues = [c for c in cues if (EP / 'sfx' / c['f']).exists() ]
json.dump(cues, open(EP / 'sfx' / 'cues.json', 'w'), indent=0)
print('ok', len(caps), 'legendas,', len(cues), 'efeitos')
for c in caps: print(f"{c['s']:6.2f}-{c['e']:6.2f} {c['text']}")
