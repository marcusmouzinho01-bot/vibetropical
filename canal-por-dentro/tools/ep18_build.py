#!/usr/bin/env python3
"""EP. 18 (curta narrado) — narração com pausas dramáticas e luta sem fala, legendas de 1 ou 2 palavras e efeitos.
Entradas (ep18/): narracao-bruta.mp3 (já a 1,05x e sem silêncios longos), palavras-brutas.json; sfx/*.mp3 e cues.py
Saídas  (ep18/): narracao.mp3, legendas.json, legendas.srt, sfx/cues.json"""
import json, re, difflib, subprocess, unicodedata
from pathlib import Path
import numpy as np
EP = Path(__file__).resolve().parent.parent / 'ep18'; TOTAL = 71.3
# pausas: (instante na narração bruta, segundos a mais). A de 37 s é a luta; a de 55,7 s é a água chegando.
PAUSAS = [(32.76, .3), (38.98, 5.2), (46.05, .4), (54.22, .4), (58.15, 3.0)]  # somam os deslocamentos de ep18_voz.py (1,8 s e mais 0,6 s)
SR = 44100
a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(EP / 'narracao-bruta.mp3'), '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True).stdout, np.int16).astype(np.float32) / 32768
def silencio(t):  # ponto mais quieto perto de t
    best = min(np.arange(t - .28, t + .28, .01), key=lambda x: float((a[int((x - .04) * SR):int((x + .04) * SR)] ** 2).mean())); return float(best)
cortes = [(silencio(t), d) for t, d in PAUSAS]
novo = lambda t: t + sum(d for c, d in cortes if t >= c - .02)
def mapa(s, e):  # a palavra inteira anda junto; o começo nunca fica antes do corte
    m = s + (e - s) * .7; q = [c for c, _ in cortes if s < c <= m]; s = q[-1] + .02 if q else s; d = novo(m) - m; return s + d, e + d
out, p = [], 0
for c, d in cortes:
    i = int(c * SR); s = a[p:i].copy(); n = int(.03 * SR); s[-n:] *= np.linspace(1, 0, n); out += [s, np.zeros(int(d * SR), np.float32)]; p = i
out = np.concatenate(out + [a[p:]]); out = np.concatenate([out, np.zeros(max(0, int(TOTAL * SR) - len(out)), np.float32)])[:int(TOTAL * SR)]
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '192k', str(EP / 'narracao.mp3')], input=(np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes(), check=True)
CHUNKS = """Seu *corpo*|está pegando|*fogo* agora!|Sabe quem|é que *apaga?*
Professor *Pino*|aqui,|o *bombeiro*|de plantão!|E essa|*cidade* aqui...|é *você.*
Ela só|funciona a|*37 graus.*|Essa é|a *regra.*|Passou disso,|começa a|*queimar.*
Meio-dia.|*40 graus*|lá fora.|O *calor*|chegou no|*portão.*
Primeiro,|eu abro as|*estradas.*|O *sangue*|quente corre|pra *pele.*|É por isso|que você|fica *vermelho.*
Depois, ligo|as *mangueiras.*|*Milhões* delas.|Você chama|de *suor.*
Só que tem|um *truque:*|suor *não esfria*|quando *escorre.*|Esfria quando|*seca.*|E com o ar|*abafado...*|ele *não seca.*
Três da|tarde.|O *coração*|está correndo|uma *maratona.*|E você só|está no *sofá.*
Eu fiz|a *conta:*|a *água*|dava.
*Errei*|a conta.|Você *esqueceu*|de beber *água...*|e o *tanque*|*secou.*
Dor de *cabeça.*|*Tontura.*|*Enjoo.*|É o *último*|*aviso.*
*40 graus*|por *dentro.*|O *fogo*|chegou no|*cérebro.*|A pessoa fica|*confusa,*|fala *enrolado.*|Isso é|*insolação.*|Liga|*192.*
Mas dá pra|*virar* o jogo|antes.|*Sombra.*|*Água.*|Pano *molhado*|na pele.
E a cidade|*respira*|de novo!|Então bebe|um copo|*d'água.*|Porque..."""
ch = [c.strip() for c in CHUNKS.replace('\n', '|').split('|')]
nm = lambda s: re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode())
W = json.load(open(EP / 'palavras-brutas.json')); toks, own = [], []
for i, c in enumerate(ch):
    for w in c.replace('*', '').replace('-', ' ').split(): toks.append(nm(w)); own.append(i)
src = []
for x in W:
    q = [nm(z) for z in x['w'].replace('-', ' ').split()]
    for k, z in enumerate(q): src.append((z, x['s'] + (x['e'] - x['s']) * k / len(q), x['s'] + (x['e'] - x['s']) * (k + 1) / len(q)))
tm = [None] * len(toks)
for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, [z[0] for z in src], toks, autojunk=False).get_opcodes():
    if tag in ('equal', 'replace'):
        s0, e0, n = src[i1][1], src[i2 - 1][2], j2 - j1
        for k in range(n): tm[j1 + k] = src[i1 + k][1:] if tag == 'equal' else (s0 + (e0 - s0) * k / n, s0 + (e0 - s0) * (k + 1) / n)
for i, x in enumerate(tm):
    if x is None: print('sem tempo:', toks[i]); tm[i] = (tm[i - 1][1], tm[i - 1][1] + .15)
caps = []
for i, c in enumerate(ch):
    q = [tm[k] for k in range(len(toks)) if own[k] == i]; e = c.count('*') > 0
    caps.append(dict(s=round(mapa(*q[0])[0], 3), e=round(mapa(*q[-1])[1], 3), text='*' + c.replace('*', '') + '*' if e else c))
for i, c in enumerate(caps): c['e'] = round(min(caps[i + 1]['s'] if i + 1 < len(caps) else TOTAL - .25, c['e'] + .45), 3)
json.dump(caps, open(EP / 'legendas.json', 'w'), ensure_ascii=False, indent=0)
ts = lambda t: f'{int(t) // 3600:02d}:{int(t) // 60 % 60:02d}:{int(t) % 60:02d},{int(t * 1000) % 1000:03d}'
(EP / 'legendas.srt').write_text('\n'.join(f"{i + 1}\n{ts(c['s'])} --> {ts(c['e'])}\n{c['text'].replace('*', '')}\n" for i, c in enumerate(caps)), encoding='utf-8')
C = lambda f, t, peak=-12, **k: dict(f=f + '.mp3', t=round(t, 3), peak=peak, **k); cues = []
# as cenas foram escritas para a voz v1; tempo.json liga o tempo do vídeo ao tempo da cena. Os efeitos usam o tempo da cena.
W0 = lambda q: next(c['s'] for c in caps if c['text'].replace('*', '').startswith(q))
fim_ab, m = W0('Ela só') - .1, W0('40 graus por') if any(c['text'].startswith('40 graus por') for c in caps) else [c['s'] for c in caps if '40 graus' in c['text']][1]
TEMPO = [(0, 0), (1.0, .88), (W0('Sabe') - .05, 2.05), (W0('Professor') - .06, 4.16), (W0('E essa') - .04, 4.86), (8.66, 6.86), (51.9, 50.1), ([c['s'] for c in caps if c['text'] == 'O *fogo*' or c['text'] == '*O fogo*'][0] - .05, 51.56), (W0('A pessoa') - .05, 52.94), (W0('fala') - .02, 54.3), (57.48, 55.08), (69.02, 66.62), (W0('Porque') - .04, 68.2), (TOTAL, 69.0)]
json.dump(TEMPO, open(EP / 'tempo.json', 'w')); cena = lambda t: float(np.interp(t, [b for _, b in TEMPO], [a for a, _ in TEMPO])); C = lambda f, t, peak=-12, **k: dict(f=f + '.mp3', t=round(cena(t), 3), peak=peak, **k)
if (EP / 'cues.py').exists(): exec((EP / 'cues.py').read_text())
json.dump(cues, open(EP / 'sfx' / 'cues.json', 'w'), indent=0)
print('cortes', [(round(c, 2), d) for c, d in cortes]); print(' '.join(f"{c['s']:.2f}:{c['text'].strip('*')}" for c in caps))
