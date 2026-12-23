#!/usr/bin/env python3
"""EP. 07 (3D) — narração, legendas no estilo "2 a 4 palavras + palavra-chave" e efeitos.

Entradas (ep07/): narracao-bruta.mp3, palavras-brutas.json (tools/transcribe.py), sfx/*.mp3
Saídas  (ep07/): narracao.mp3 (com folga no fim), legendas.json, legendas.srt, sfx/cues.json
"""
import json, re, difflib, subprocess, unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
EP = ROOT / 'ep07'
TOTAL = 71.5

# Legendas: *palavra* = destaque amarelo. Cada linha vira um bloco na tela.
CHUNKS = """O TÉO GANHOU|UM *PODER*:|FICAR *INVISÍVEL*.|PRIMEIRO *PLANO*:|ENTRAR NO *CINEMA*|SEM *PAGAR*.|*MOLEZA*.
FOI O QUE ELE *PENSOU*.|SUMIU NA *FRENTE*|DA *BILHETERIA*.|E TUDO FICOU *PRETO*.|O TÉO FICOU *CEGO*.
PRA *ENXERGAR*,|O OLHO PRECISA|SEGURAR A *LUZ*.|QUEM FAZ ISSO|É A *RETINA*,|LÁ NO FUNDO|DO *OLHO*.
ELA *ABSORVE* A LUZ|E MANDA O *SINAL*|PRO *CÉREBRO*.|SÓ QUE A RETINA|DO TÉO AGORA|É *INVISÍVEL*.
A LUZ *ATRAVESSA*|*DIRETO*.|NÃO SOBRA *NADA*|PRO CÉREBRO.|AGORA *PIORA*.|A *LENTE* DO OLHO|TAMBÉM FICOU|*INVISÍVEL*.
ELA NÃO *DESVIA*|MAIS A LUZ.|SEM *FOCO*,|SEM *IMAGEM*.|ELE BATEU|NA *CATRACA*.|DERRUBOU A *PIPOCA*.
PRA QUEM TAVA|*OLHANDO*,|A PIPOCA SAIU|*VOANDO* SOZINHA.|DAÍ ELE TEVE|UMA *IDEIA*:|DEIXAR VISÍVEL|SÓ OS *OLHOS*.
AGORA *ENXERGA*.|SÓ QUE,|PRA TODO MUNDO,|ERAM DOIS *OLHOS*|*FLUTUANDO*|NO CORREDOR.|A SESSÃO *ESVAZIOU*|EM 10 *SEGUNDOS*.
FICAR INVISÍVEL|DE *VERDADE*,|NINGUÉM *CONSEGUIU*.|MAS A *RÃ-DE-VIDRO*|CHEGOU *PERTO*.|QUANDO *DORME*,|ELA ESCONDE
QUASE *90 %*|DAS CÉLULAS|*VERMELHAS*|DO SANGUE|DENTRO DO *FÍGADO*.|E FICA ATÉ|*3 VEZES* MAIS|*TRANSPARENTE*.
MAS TEM UMA COISA|QUE ELA NÃO|CONSEGUE *ESCONDER*:|OS *OLHOS*.|PORQUE PRA *VER*,|VOCÊ PRECISA|SER *VISTO*.
E *AÍ*?|TU AINDA IA QUERER|FICAR *INVISÍVEL*?|*SEGUE* O CANAL|E ME DIZ NOS|*COMENTÁRIOS*:|QUAL *PODER*|O TÉO TESTA *AGORA*?"""
chunks = [c.strip() for c in CHUNKS.replace('\n', '|').split('|') if c.strip()]

norm = lambda s: re.sub(r'[^a-z0-9]', '', unicodedata.normalize('NFD', s.lower()).encode('ascii', 'ignore').decode())
W = json.load(open(EP / 'palavras-brutas.json'))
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

subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(EP / 'narracao-bruta.mp3'), '-af', f'apad=whole_dur={TOTAL}',
                '-c:a', 'libmp3lame', '-b:a', '192k', str(EP / 'narracao.mp3')], check=True)

def at(text, n=1):  # início da n-ésima legenda que contém o texto
    hits = [c['s'] for c in caps if text.replace('*', '') in c['text'].replace('*', '')]
    return hits[n - 1]

C = lambda f, t, peak=-12, **k: dict(f=f + '.mp3', t=round(t, 3), peak=peak, **k)
cues = [
    C('sumir', 0.9, -10), C('cinema', 2.3, -24, dur=6, fin=0.3, fout=1.5), C('whoosh', 2.35, -16),
    C('whoosh', 3.7, -18, pitch=1.1), C('impacto', 5.1, -14), C('sumir', at('SUMIU') + 0.3, -9),
    C('piscar', at('SUMIU') + 1.0, -16), C('apagao', at('E TUDO') + 0.6, -7), C('whoosh', 11.45, -14, pitch=0.8),
    C('luz', 12.9, -13), C('luz', 14.5, -16, pitch=1.1), C('transparente', 15.1, -16), C('luz', at('ABSORVE') + 0.2, -15),
    C('sinal', at('E MANDA') + 0.3, -12), C('transparente', at('É *INVISÍVEL*') - 0.2, -11), C('luz', at('ATRAVESSA'), -10, pitch=0.9),
    C('impacto', 23.85, -10), C('transparente', 25.6, -14, pitch=1.15), C('luz', 27.2, -14, pitch=0.85),
    C('desfoque', 28.25, -10), C('catraca', at('NA *CATRACA*') - 0.1, -6), C('pipoca', at('DERRUBOU') + 0.4, -8),
    C('pipoca-voa', at('A PIPOCA SAIU'), -11), C('whoosh', 34.3, -16), C('ideia', at('UMA *IDEIA*') + 0.15, -10),
    C('piscar', at('SÓ OS *OLHOS*') + 0.4, -10), C('impacto', at('AGORA *ENXERGA*'), -14), C('whoosh', 39.6, -15),
    C('piscar', 41.4, -13, pitch=0.9), C('gritos', at('A SESSÃO') - 0.1, -10, dur=3.2, fout=0.8),
    C('whoosh', 45.9, -16, pitch=0.85), C('floresta', 48.55, -18, dur=6, fin=0.4), C('floresta', 54.5, -20, dur=6, fout=2),
    C('whoosh', 48.6, -12, pitch=0.8), C('transparente', 50.4, -18), C('sinal', 52.6, -16, pitch=0.8),
    C('transparente', at('*TRANSPARENTE*'), -10), C('piscar', at('OS *OLHOS*', 1) + 0.1, -11, pitch=0.85),
    C('impacto', at('SER *VISTO*'), -12), C('sumir', 64.6, -12), C('whoosh', 65.7, -15), C('ideia', at('QUAL *PODER*'), -13),
]
cues = [c for c in cues if c['f'] != 'gritos.mp3' or (EP / 'sfx' / 'gritos.mp3').exists()]
json.dump(cues, open(EP / 'sfx' / 'cues.json', 'w'), indent=0)
print('ok', len(caps), 'legendas,', len(cues), 'efeitos')
for c in caps: print(f"{c['s']:6.2f}-{c['e']:6.2f} {c['text']}")
