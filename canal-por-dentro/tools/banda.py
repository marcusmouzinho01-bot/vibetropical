"""Banda da série "Pino virou...": instrumentos sintetizados (numpy), arranjos por clima e melodias em domínio público.
Uso num epNN/musica.py: from banda import *; toca(inicio, fim, clima, MELODIA, tempo_inicial, tempo_final, tom); grava(saida, duracao)
Climas: groove (alegre), festa (metais), espiao (pizzicato), rei (perigo), pressa (correria). Nota 0 = pausa."""
import subprocess, numpy as np
SR = 44100; DUR = 80; X = np.zeros((int(SR * (DUR + 3)), 2)); R = np.random.default_rng(7)
f = lambda m: 440 * 2 ** ((m - 69) / 12); ns = lambda d: np.arange(int(d * SR)) / SR
def add(t, s, a=1, pan=0):
    i = int(max(0, t) * SR); e = min(len(X), i + len(s))
    if e > i: X[i:e, 0] += s[:e - i] * a * np.sqrt((1 - pan) / 2); X[i:e, 1] += s[:e - i] * a * np.sqrt((1 + pan) / 2)
def lp(x, fc):  # filtro passa-baixa simples (FFT)
    F = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(F / (1 + (q / fc) ** 4), len(x))
def marimba(m, d=.5): n = ns(.55); return (np.sin(2 * np.pi * f(m) * n) * np.exp(-n * 8) + .35 * np.sin(2 * np.pi * f(m) * 3.93 * n) * np.exp(-n * 26)) * np.minimum(1, n / .002)
def caixinha(m, d=1): n = ns(1.5); return sum(k * np.sin(2 * np.pi * f(m) * r * n) * np.exp(-n * q) for r, k, q in ((1, 1, 3.2), (2.76, .35, 7), (5.4, .15, 14))) * np.minimum(1, n / .002)
def pizz(m, d=.3): n = ns(.4); return sum(np.sin(2 * np.pi * f(m) * h * n) / h ** 1.2 * np.exp(-n * (9 + 5 * h)) for h in range(1, 8)) * np.minimum(1, n / .003)
def metal(m, d): n = ns(d + .06); s = sum(np.sin(2 * np.pi * f(m) * h * n * (1 + .0008 * np.sin(2 * np.pi * 5.5 * n))) / h ** .85 for h in range(1, 13) if f(m) * h < 9000); e = np.minimum(1, n / .018) * np.minimum(1, np.maximum(0, d + .06 - n) / .06) * (.65 + .35 * np.exp(-n * 9)); return lp(s, 3200) * e * .55
def sanfona(m, d): n = ns(d + .04); s = sum(np.sin(2 * np.pi * f(m) * (1 + k) * h * n) / h for k in (-.004, .004) for h in (1, 2, 3, 5)); return s * np.minimum(1, n / .02) * np.minimum(1, np.maximum(0, d + .04 - n) / .04) * .4
def tuba(m, d): n = ns(d); s = sum(np.sin(2 * np.pi * f(m) * h * n) * k for h, k in ((1, 1), (2, .6), (3, .35), (4, .15), (5, .08))); return s * np.minimum(1, n / .012) * np.exp(-n * 3.2) * np.minimum(1, (d - n) / .03)
def bumbo(): n = ns(.28); return np.sin(2 * np.pi * (48 * n + 90 / 28 * (1 - np.exp(-n * 28)))) * np.exp(-n * 13)
rd = lambda d: R.standard_normal(int(d * SR))
def caixa(): n = ns(.16); x = rd(.16); return ((x - lp(x, 1500)) * .5 + .4 * np.sin(2 * np.pi * 190 * n)) * np.exp(-n * 24)
def chimbal(): n = ns(.06); x = rd(.06); return (x - lp(x, 7000)) * np.exp(-n * 75) * .6
def palma(): n = ns(.14); x = rd(.14); b = lp(x, 3000) - lp(x, 900); return b * (np.exp(-n * 30) + .6 * (n < .012)) * .9
def bloco(m=84): n = ns(.09); return np.sin(2 * np.pi * f(m) * n) * np.exp(-n * 50)
def prato(d=1.8): n = ns(d); x = rd(d); return (x - lp(x, 3500)) * np.exp(-n * 2.6) * .5
# Can-Can (Offenbach, 1858) e Na Gruta do Rei da Montanha (Grieg, 1875)
CC = [(72,4),(74,1),(77,1),(76,1),(74,1),(79,2),(79,2),(79,1),(81,1),(76,1),(77,1),(74,2),(74,2),(74,1),(77,1),(76,1),(74,1),(72,1),(84,1),(83,1),(81,1),(79,1),(77,1),(76,1),(74,1)]
CC2 = [(72,4),(74,1),(77,1),(76,1),(74,1),(79,2),(79,2),(79,1),(81,1),(76,1),(77,1),(74,2),(74,2),(74,1),(77,1),(76,1),(74,1),(72,1),(79,1),(74,1),(76,1),(72,4)]
KC = ['C','G','C','C','G','G','C','G','C','G','C','C','G','G','C','C']; CAN = (CC + CC2, KC)
RM = [(69,1),(71,1),(72,1),(74,1),(76,1),(72,1),(76,2),(75,1),(71,1),(75,2),(74,1),(70,1),(74,2),(69,1),(71,1),(72,1),(74,1),(76,1),(72,1),(76,1),(81,1),(79,1),(76,1),(72,1),(76,1),(79,4)]
REI = (RM + RM, ['Am','Am','B','Bb','Am','Am','C','C'] * 2)
CH = dict(C=(36,60,64,67), G=(43,59,62,67), Am=(45,60,64,69), B=(47,59,63,66), Bb=(46,58,62,65), F=(41,60,65,69), C7=(36,58,64,67), D=(38,57,62,66), D7=(38,60,62,66), E=(40,56,59,64), Dm=(38,57,62,65), Em=(40,55,59,64))
# The Entertainer (Scott Joplin, 1902)
ENT = ([(64,1),(72,2),(64,1),(72,2),(64,1),(72,1), (72,5),(72,1),(74,1),(75,1), (76,1),(72,1),(74,1),(76,2),(71,1),(74,2), (72,6),(62,1),(63,1),
        (64,1),(72,2),(64,1),(72,2),(64,1),(72,1), (72,5),(69,1),(67,1),(66,1), (69,1),(72,1),(76,2),(74,1),(72,1),(69,1),(74,1), (74,6),(62,1),(63,1)],
       ['C','C7','F','C','C','G','C','C','C','C7','F','C','D7','D7','G','G'])
# Galope de Guilherme Tell (Rossini, 1829)
TELL = ([(67,2),(67,1),(67,1),(67,2),(67,1),(67,1), (72,2),(74,2),(76,2),(67,1),(67,1), (67,2),(67,1),(67,1),(72,2),(76,1),(76,1), (74,2),(71,2),(67,2),(67,1),(67,1),
         (67,2),(67,1),(67,1),(67,2),(67,1),(67,1), (72,2),(74,2),(76,2),(72,1),(76,1), (79,5),(77,1),(76,1),(74,1), (72,2),(76,2),(72,4)],
        ['C','C','C','C','C','C','G','G','C','C','C','C','C','G','C','C'])
def toca(t0, t1, est, mus, c0=0, c1=None, tom=0, ace=1.0):
    """Toca os compassos c0..c1 (4 colcheias cada) entre t0 e t1. ace > 1 acelera ao longo do trecho."""
    mel, ch = mus; c1 = c1 or len(ch); N = (c1 - c0) * 4; T = lambda c: t0 + (t1 - t0) * (1 - (1 - (c - c0 * 4) / N) ** ace) if ace < 1 else t0 + (t1 - t0) * ((c - c0 * 4) / N) ** (1 / ace); c = 0
    for m, n in mel:
        if m and c0 * 4 <= c < c1 * 4:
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
def subida(t0, t1, m0, m1, a=.12):  # cordas tremidas subindo
    n = ns(t1 - t0); u = n / (t1 - t0); ph = 2 * np.pi * np.cumsum(f(m0 + (m1 - m0) * u)) / SR; s = lp(sum(np.sin(ph * h) / h for h in range(1, 9)), 2800) * (.55 + .45 * np.sin(2 * np.pi * 13 * n)) * (.25 + .75 * u); add(t0, s, a, -.3); add(t0, np.roll(s, 400), a, .3)
def rufo(t0, t1, a=.3):
    t = t0
    while t < t1: u = (t - t0) / (t1 - t0); add(t, caixa(), a * (.25 + .75 * u)); t += .062
def batida(t, a=1): add(t, bumbo(), 1.1 * a); add(t, prato(2.2), .8 * a); [add(t, metal(m, .4), .2 * a, (m - 66) / 30) for m in (48, 60, 64, 67, 72, 79, 84)]
def errou(t): add(t, metal(48, .5), .4); add(t, metal(54, .5), .3); add(t, bumbo(), .8)
def grava(saida, dur):
    for d, g in ((.09, .16), (.17, .09)): k = int(d * SR); X[k:] += X[:-k, ::-1] * g
    Y = X[:int(dur * SR)]; Y = Y / np.sqrt((Y ** 2).mean()) * .16; Y = np.tanh(Y * 1.1) / 1.1; n = int(.02 * SR); Y[-n:] *= np.linspace(1, 0, n)[:, None]
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-b:a', '192k', saida], input=(Y / abs(Y).max() * .9).astype('<f4').tobytes(), check=True)
