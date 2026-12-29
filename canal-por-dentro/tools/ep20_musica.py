#!/usr/bin/env python3
"""EP. 20 — trilha completa: arranjo de "The Irish Washerwoman" (jiga tradicional do séc. XVIII, domínio público), sintetizada com numpy.
Uso: python3 tools/ep20_musica.py ep20/sfx/trilha.mp3"""
import sys, subprocess, numpy as np
SR = 44100; DUR = 63.6; X = np.zeros((int(SR * (DUR + 3)), 2)); R = np.random.default_rng(7)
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
# melodia em 6/8, em dó: (nota, colcheias) — três colcheias por tempo
N = dict(D=62, E=64, F=66, G=67, A=69, B=71, c=72, d=74, e=76, f=78, g=79, a=81, b=83)
jig = lambda s: [(N[x] - 7, 1) for x in s.replace(' ', '')]
A = jig('BGG DGG BGB dcB cAA EAA cAc edc BGG DGG BGB dcB cBc Adc BGG GGG'); B = jig('gdg gdg gdg bag fdf fdf fdf agf egg dgg cgg Bgg cBc Adc BGG GGG')
CA = 'C C C C D D D G C C C C G G C C'.split(); CB = 'C C C C G G G G F C F C G G C C'.split()  # um acorde por tempo
CH = dict(C=(36,60,64,67), G=(43,59,62,67), F=(41,60,65,69), D=(38,62,65,69))
menor = lambda m: m - 1 if m % 12 in (4, 9, 11) else m
def toca(t0, t1, est, partes, b0=0, b1=None, tom=0):
    """Encaixa os tempos b0..b1 (3 colcheias cada) das partes no trecho t0–t1."""
    mel = [x for p in partes for x in p[0]]; ch = [c for p in partes for c in p[1]]; b1 = b1 or len(ch); q = (t1 - t0) / ((b1 - b0) * 3); T = lambda c: t0 + (c - b0 * 3) * q
    mn = est in ('tenso', 'pressa'); g = (lambda m: menor(m) + tom) if mn else (lambda m: m + tom); c = 0
    for m, n in mel:
        if b0 * 3 <= c < b1 * 3:
            d = min(n * q, t1 - T(c)); t = T(c)
            if est == 'groove': add(t, marimba(g(m) + 12), .5, -.15); add(t, sanfona(g(m), d * .85), .16, .3)
            elif est == 'festa': add(t, metal(g(m), d * .88), .3, -.2); add(t, metal(g(m) - 5 if m % 12 in (0, 7) else g(m) - 3, d * .88), .13, .35); add(t, marimba(g(m) + 12), .3, .2)
            elif est == 'espiao': add(t, pizz(g(m)), .5, -.1); add(t, pizz(g(m) - 12), .3, .2)
            elif est == 'pressa': add(t, pizz(g(m) + 12), .4, -.1); add(t, marimba(g(m)), .45, .15)
            elif est == 'tenso': add(t, sanfona(g(m) - 12, d * .9), .2, -.2); add(t, marimba(g(m)), .3, .2)
        c += n
    for i in range(b0, b1):
        r, *ac = CH[ch[i]]; t = T(i * 3); r += tom; ac = [g(x) for x in ac]
        if est in ('groove', 'festa'):
            add(t, tuba(r if i % 2 == 0 else r + (7 if r < 40 else -5), q * 2.6), .5); add(t, bumbo(), .55)
            for k in ((2,) if est == 'groove' else (1, 2)): [add(t + k * q, sanfona(x, q * .55), .07, (j - 1) * .5) for j, x in enumerate(ac)]
            for k in range(3): add(t + k * q, chimbal(), .22 if k else .34, .4)
            if i % 2: add(t, palma(), .5, -.1); add(t, caixa(), .3)
            if est == 'festa': add(t + 2 * q, caixa(), .2, .2); add(t + q * 1.5, bloco(88), .1, -.5); add(t + q * 2, bloco(83), .12, -.5)
        elif est == 'espiao':
            add(t, pizz(r + 12), .55); add(t + 2 * q, bloco(79), .16, .5)
            if i % 2: add(t, bloco(86), .16, -.5)
        else:
            add(t, tuba(r, q * 1.4), .5); add(t + 1.5 * q, tuba(r, q * 1.2), .35); add(t, bumbo(), .6); add(t + q * 1.5, bumbo(), .3)
            for k in range(3): add(t + k * q, chimbal(), .25, .4); [add(t + k * q, pizz(x), .1, (j - 1) * .5) for j, x in enumerate(ac)]
def subida(t0, t1, m0, m1, a=.12):  # cordas tremidas subindo
    n = ns(t1 - t0); u = n / (t1 - t0); ph = 2 * np.pi * np.cumsum(f(m0 + (m1 - m0) * u)) / SR; s = lp(sum(np.sin(ph * h) / h for h in range(1, 9)), 2800) * (.55 + .45 * np.sin(2 * np.pi * 13 * n)) * (.25 + .75 * u); add(t0, s, a, -.3); add(t0, np.roll(s, 400), a, .3)
def rufo(t0, t1, a=.3):
    t = t0
    while t < t1: u = (t - t0) / (t1 - t0); add(t, caixa(), a * (.25 + .75 * u)); t += .062
# ---------- o vídeo ----------
toca(0, 5.2, 'pressa', [(A, CA)], 0, 14); add(5.28, prato(1.2), .35); add(5.28, bumbo(), .8)
toca(5.28, 9.06, 'groove', [(A, CA)], 0, 10); toca(9.1, 10.9, 'groove', [(A, CA)], 11, 16)
subida(10.94, 12.9, 50, 76, .16); rufo(11.6, 12.9, .22); add(13.14, metal(48, .5), .4); add(13.14, metal(54, .5), .3); add(13.14, bumbo(), .8)  # NADA!
toca(14.24, 17.14, 'espiao', [(A, CA)], 0, 8, -5); toca(17.18, 20.84, 'groove', [(B, CB)], 0, 10); toca(20.84, 22.5, 'pressa', [(A, CA)], 0, 5); toca(22.52, 23.84, 'espiao', [(A, CA)], 8, 11)
add(23.88, prato(1.4), .4); toca(23.88, 30.7, 'festa', [(A, CA), (B, CB)], 0, 19); add(30.74, bumbo(), .8)
toca(30.78, 33.58, 'tenso', [(A, CA)], 0, 7, -3); toca(33.6, 37.3, 'espiao', [(A, CA)], 0, 9, -3)
toca(37.34, 41.3, 'espiao', [(A, CA)], 0, 10); subida(39.2, 41.35, 48, 72, .1); rufo(40.3, 41.3, .2); add(41.4, prato(1.6), .5); add(41.4, bumbo(), 1)
toca(41.42, 46.9, 'groove', [(B, CB)], 0, 14); rufo(46.3, 46.9, .25); add(46.95, prato(2), .6)
toca(46.96, 52.3, 'festa', [(A, CA), (B, CB)], 8, 23); add(52.34, bumbo(), 1)
toca(52.34, 55.6, 'pressa', [(B, CB)], 0, 10, 1); subida(52.4, 55.5, 48, 66, .12)
c = 0; tt = lambda c: 55.6 + 1.5 * (c / 12) ** 1.35  # a caixinha vai parando junto com a hélice
for m, n in A[:12]: add(tt(c), caixinha(m + 12), .4, .1); add(tt(c), caixinha(m), .18, -.2); c += n
toca(57.62, 61.0, 'groove', [(A, CA)], 0, 9); subida(61.02, 62.08, 50, 80, .18); toca(62.1, 63.55, 'pressa', [(A, CA)], 12, 16)
for d, g in ((.09, .16), (.17, .09)): k = int(d * SR); X[k:] += X[:-k, ::-1] * g  # sala pequena
Y = X[:int(DUR * SR)]; Y = Y / np.sqrt((Y ** 2).mean()) * .16; Y = np.tanh(Y * 1.1) / 1.1; n = int(.02 * SR); Y[-n:] *= np.linspace(1, 0, n)[:, None]
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-b:a', '192k', sys.argv[1]], input=(Y / abs(Y).max() * .9).astype('<f4').tobytes(), check=True)
