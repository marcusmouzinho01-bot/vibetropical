#!/usr/bin/env python3
"""EP. 20 — trilha: "Na Gruta do Rei da Montanha" (Grieg, 1875) no perigo e "Can-Can" (Offenbach, 1858) na festa. Melodias em domínio público, arranjo próprio
sintetizado com numpy (instrumentos de tools/ep19_musica.py). O Can-Can entra na decolagem. Uso: python3 tools/ep20_musica.py ep20/sfx/trilha.mp3"""
import re, sys, subprocess
from pathlib import Path
src = (Path(__file__).parent / 'ep19_musica.py').read_text()
exec(src[:src.index('# melodia em 6/8')].replace('DUR = 65.1', 'DUR = 65.5'))
c = 0
# melodias em colcheias (2/4): (nota, colcheias); um acorde a cada 4 colcheias
CC = [(72,4),(74,1),(77,1),(76,1),(74,1),(79,2),(79,2),(79,1),(81,1),(76,1),(77,1),(74,2),(74,2),(74,1),(77,1),(76,1),(74,1),(72,1),(84,1),(83,1),(81,1),(79,1),(77,1),(76,1),(74,1)]
CC2 = [(72,4),(74,1),(77,1),(76,1),(74,1),(79,2),(79,2),(79,1),(81,1),(76,1),(77,1),(74,2),(74,2),(74,1),(77,1),(76,1),(74,1),(72,1),(79,1),(74,1),(76,1),(72,4)]
KC = ['C','G','C','C','G','G','C','G','C','G','C','C','G','G','C','C']; CAN = (CC + CC2, KC)
RM = [(69,1),(71,1),(72,1),(74,1),(76,1),(72,1),(76,2),(75,1),(71,1),(75,2),(74,1),(70,1),(74,2),(69,1),(71,1),(72,1),(74,1),(76,1),(72,1),(76,1),(81,1),(79,1),(76,1),(72,1),(76,1),(79,4)]
REI = (RM + RM, ['Am','Am','B','Bb','Am','Am','C','C'] * 2)
CH = dict(C=(36,60,64,67), G=(43,59,62,67), Am=(45,60,64,69), B=(47,59,63,66), Bb=(46,58,62,65))
def toca(t0, t1, est, mus, c0=0, c1=None, tom=0, ace=1.0):
    """Toca os compassos c0..c1 (4 colcheias cada) entre t0 e t1. ace > 1 acelera ao longo do trecho."""
    mel, ch = mus; c1 = c1 or len(ch); N = (c1 - c0) * 4; T = lambda c: t0 + (t1 - t0) * (1 - (1 - (c - c0 * 4) / N) ** ace) if ace < 1 else t0 + (t1 - t0) * ((c - c0 * 4) / N) ** (1 / ace); c = 0
    for m, n in mel:
        if c0 * 4 <= c < c1 * 4:
            t = T(c); d = max(.06, min(T(min(c + n, c1 * 4)), t1) - t); g = m + tom
            if est == 'groove': add(t, marimba(g + 12), .5, -.15); add(t, sanfona(g, d * .85), .15, .3)
            elif est == 'festa': add(t, metal(g, d * .85), .3, -.2); add(t, metal(g - 5 if m % 12 in (0, 7) else g - 3, d * .85), .12, .35); add(t, marimba(g + 12), .32, .2)
            elif est == 'espiao': add(t, pizz(g), .5, -.1); add(t, pizz(g - 12), .3, .2)
            elif est == 'rei': add(t, pizz(g - 12), .5, -.2); add(t, marimba(g), .4, .15); add(t, sanfona(g - 12, d * .7), .12, .25)
            elif est == 'pressa': add(t, metal(g, d * .7), .2, -.2); add(t, marimba(g + 12), .4, .2); add(t, pizz(g), .35)
        c += n
    for i in range(c0, c1):
        r, *ac = CH[ch[i]]; r += tom; h = [T(i * 4 + k) for k in range(4)]; q = h[1] - h[0]
        if est in ('groove', 'festa'):
            for k in (0, 2): add(h[k], tuba(r if k == 0 else r + (7 if r < 40 else -5), q * 1.8), .5); add(h[k], bumbo(), .55); [add(h[k + 1], sanfona(x + tom, q * .6), .075, (j - 1) * .5) for j, x in enumerate(ac)]; add(h[k + 1], caixa(), .22 if est == 'festa' else .12)
            for k in range(4): add(h[k], chimbal(), .22 + .1 * (k % 2), .4)
            add(h[2], palma(), .45, -.1)
            if est == 'festa': add(h[1], bloco(88), .1, -.5); add(h[3], bloco(83), .12, -.5)
        elif est == 'espiao':
            add(h[0], pizz(r + 12), .55); add(h[2], pizz(r + 19 if r < 40 else r + 7), .4); add(h[1], bloco(79), .14, .5); add(h[3], bloco(86), .14, -.5)
        else:
            for k in (0, 2): add(h[k], tuba(r, q * 1.6), .5); add(h[k], bumbo(), .6)
            for k in range(4): add(h[k], chimbal(), .25, .4)
            for k in (1, 3): [add(h[k], pizz(x + tom), .16, (j - 1) * .5) for j, x in enumerate(ac)]
            if est == 'pressa': add(h[2], caixa(), .3); add(h[2], palma(), .3)
i = src.index('def subida'); exec(src[i:src.index('# ---------- o vídeo')])
# ---------- o vídeo ----------
toca(0, 5.1, 'pressa', REI, 0, 8, 0); rufo(4.4, 5.1, .22); add(5.25, prato(1.2), .35)
toca(5.3, 11.4, 'groove', CAN, 0, 8); toca(11.48, 13.6, 'groove', CAN, 8, 11); add(13.72, metal(48, .5), .4); add(13.72, metal(54, .5), .3); add(13.72, bumbo(), .8)   # NADA!
toca(14.5, 17.25, 'rei', REI, 0, 4); toca(17.3, 19.2, 'espiao', CAN, 0, 3); toca(20.5, 23.7, 'groove', CAN, 4, 8)   # o arroto fica no silêncio
toca(23.76, 28.6, 'rei', REI, 0, 4, 0); toca(28.6, 32.8, 'rei', REI, 4, 8, 2); toca(32.82, 36.05, 'pressa', REI, 0, 5, 3); subida(28.7, 36.0, 45, 72, .11); rufo(34.6, 36.0, .28)
add(36.1, prato(1), .25); toca(36.16, 40.15, 'espiao', CAN, 0, 5, -3); toca(40.2, 42.75, 'groove', CAN, 5, 8, 0)
toca(42.8, 45.0, 'pressa', REI, 0, 4, 0, 1.5); subida(42.8, 45.0, 52, 80, .08); rufo(43.6, 45.0, .16)
t = 45.1; add(t, bumbo(), 1.1); add(t, prato(2.6), .9)
for m in (48, 60, 64, 67, 72, 79, 84): add(t, metal(m, .4), .2, (m - 66) / 30)
toca(45.5, 53.4, 'festa', CAN, 0, 12, 2); add(53.42, bumbo(), .9); add(53.42, prato(1.2), .4)
toca(53.5, 55.3, 'espiao', CAN, 0, 2, -5); add(55.4, metal(55, .25), .35); add(55.4, bumbo(), .7); toca(55.95, 58.5, 'espiao', CAN, 4, 7); toca(59.55, 60.75, 'espiao', CAN, 6, 7, -3)
toca(60.82, 63.6, 'festa', CAN, 12, 16); toca(63.65, 65.45, 'pressa', REI, 5, 8, 0); rufo(64.7, 65.45, .22)
for d, g in ((.09, .16), (.17, .09)): k = int(d * SR); X[k:] += X[:-k, ::-1] * g
Y = X[:int(DUR * SR)]; Y = Y / np.sqrt((Y ** 2).mean()) * .16; Y = np.tanh(Y * 1.1) / 1.1; n = int(.02 * SR); Y[-n:] *= np.linspace(1, 0, n)[:, None]
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-b:a', '192k', sys.argv[1]], input=(Y / abs(Y).max() * .9).astype('<f4').tobytes(), check=True)
