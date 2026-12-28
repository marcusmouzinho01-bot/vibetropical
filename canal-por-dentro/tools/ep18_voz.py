#!/usr/bin/env python3
"""EP. 18, voz v2 — troca os trechos sussurrados (abertura, "quarenta graus por dentro" e o fim) por voz animada.
Entradas: narracao-bruta-v1.mp3, palavras-brutas-v1.json, narracao-trechos-novos.mp3. Saídas: narracao-bruta.mp3, palavras-brutas.json"""
import json, subprocess, numpy as np
from pathlib import Path
E = Path(__file__).resolve().parent.parent / 'ep18'; SR = 44100
le = lambda f, af='anull': np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(E / f), '-af', af, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True).stdout, np.int16).astype(np.float32) / 32768
V, N = le('narracao-bruta-v1.mp3'), le('narracao-trechos-novos.mp3', 'atempo=1.05'); W = json.load(open(E / 'palavras-brutas-v1.json'))
NW = [(w, a / 1.05, b / 1.05) for w, a, b in [('Seu', .08, .24), ('corpo', .32, .56), ('está', .64, .8), ('pegando', .88, 1.12), ('fogo', 1.36, 1.6), ('agora', 1.68, 2.36), ('Sabe', 2.64, 2.8), ('quem', 2.88, 3.04), ('é', 3.067, 3.093), ('que', 3.12, 3.2), ('apaga', 3.32, 3.76), ('Professor', 4.253, 4.32), ('Pino', 4.48, 4.64), ('aqui', 4.8, 5.08), ('o', 5.2, 5.24), ('bombeiro', 5.28, 5.76), ('de', 5.84, 5.92), ('plantão', 6.04, 6.48), ('E', 6.72, 6.76), ('essa', 6.8, 6.96), ('cidade', 7.04, 7.36), ('aqui', 7.44, 7.96), ('é', 8, 8.08), ('você', 8.16, 8.84),
      ('40', 9.033, 9.44), ('graus', 9.52, 9.76), ('por', 9.84, 10), ('dentro', 10.12, 10.613), ('O', 10.667, 10.72), ('fogo', 10.76, 10.96), ('chegou', 11, 11.2), ('no', 11.28, 11.36), ('cérebro', 11.44, 12.17), ('A', 12.24, 12.28), ('pessoa', 12.32, 12.56), ('fica', 12.6, 12.8), ('confusa', 13, 13.52), ('fala', 13.6, 13.68), ('enrolado', 13.76, 14.651), ('Então', 14.72, 15.04), ('bebe', 15.08, 15.2), ('um', 15.28, 15.36), ('copo', 15.44, 15.6), ("d'água", 15.653, 16.213), ('Porque', 16.267, 16.88)]]
def quieto(a, t, j=.12): return float(min(np.arange(t - j, t + j, .005), key=lambda x: float((a[max(0, int((x - .03) * SR)):int((x + .03) * SR)] ** 2).mean())))
rms = lambda x: float(np.sqrt((x[np.abs(x) > .02] ** 2).mean())); N = N * (rms(V[int(7 * SR):int(44 * SR)]) / rms(N))
n1, n2 = quieto(N, 8.95 / 1.05), quieto(N, 14.69 / 1.05); a1, b1, b2, c = quieto(V, 6.75), quieto(V, 44.15), quieto(V, 49.14, .08), quieto(V, 57.36, .06)
# (origem, início, fim, tamanho final): os tamanhos dão deslocamentos de quadros inteiros (54 e mais 18 a 30 q/s), assim as cenas do meio não mudam
partes = [(N, 0, n1, a1 + 1.8), (V, a1, b1, None), (N, n1, n2, b2 - b1 + .6), (V, b2, c, None), (N, n2, len(N) / SR, None)]; out, words, p = [], [], 0
for o, s, e, tam in partes:
    x = o[int(s * SR):int(e * SR)].copy(); k = int(.012 * SR); x[:k] *= np.linspace(0, 1, k); x[-k:] *= np.linspace(1, 0, k)
    if tam: assert tam >= e - s - .02, (tam, e - s); x = np.concatenate([x, np.zeros(max(0, int(tam * SR) - len(x)), np.float32)])
    src = NW if o is N else [(w['w'], w['s'], w['e']) for w in W]; words += [dict(w=w, s=round(max(a, s) - s + p, 3), e=round(b - s + p, 3)) for w, a, b in src if s <= (a + b) / 2 < e]; out.append(x); p += len(x) / SR
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '192k', str(E / 'narracao-bruta.mp3')], input=(np.clip(np.concatenate(out), -1, 1) * 32767).astype(np.int16).tobytes(), check=True)
json.dump(words, open(E / 'palavras-brutas.json', 'w'), ensure_ascii=False); print('partes', [(round(s, 2), round(e, 2), tam and round(tam, 2)) for _, s, e, tam in partes], 'total', round(p, 2))
