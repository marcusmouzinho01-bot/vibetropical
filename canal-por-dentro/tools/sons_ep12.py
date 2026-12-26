#!/usr/bin/env python3
"""Sons sintetizados do EP. 12: assobio do rojão, trovão, tensão grave e caixinha de ninar. Uso: python3 tools/sons_ep12.py"""
import subprocess, numpy as np
SR = 44100; R = np.random.default_rng(12); T = lambda d: np.arange(int(d * SR)) / SR
def save(n, x): x = x / abs(x).max() * .85; subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','160k',f'ep12/sfx/{n}.mp3'], input=x.astype('<f4').tobytes(), check=True)
def lp(x, fc): # passa-baixa por FFT
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / (1 + (f / fc) ** 2), len(x))
t = T(1.1); f = 900 + 2300 * (t / 1.1) ** .7 + 40 * np.sin(2 * np.pi * 28 * t)
save('assobio', (np.sin(2 * np.pi * np.cumsum(f) / SR) + .25 * (R.standard_normal(len(t)))) * np.minimum(1, t / .1) * np.minimum(1, (1.1 - t) / .05))
t = T(2.6); n = R.standard_normal(len(t)); env = np.exp(-t * 1.6) * (1 + .6 * np.sin(2 * np.pi * 3.1 * t) ** 2)
save('trovao', np.tanh(3 * (lp(n, 160) / lp(n, 160).std() * env * .5 + n * np.exp(-t * 14) * .5 + np.sin(2 * np.pi * (48 * t - 5 * t * t)) * np.exp(-t * 2.5))))
t = T(0.9); n = R.standard_normal(len(t)); save('estouro', np.tanh(2.5 * (n * np.exp(-t * 28) + lp(n, 300) / lp(n, 300).std() * np.exp(-t * 6) * .7 + np.sin(2 * np.pi * 60 * t * np.exp(-t)) * np.exp(-t * 7))))
t = T(12.6); x = sum(a * np.sin(2 * np.pi * f * t + 1.5 * np.sin(2 * np.pi * .23 * t + i)) for i, (f, a) in enumerate([(55, 1), (58.3, .7), (110, .4), (164.8, .2)]))
save('tensao', x * np.minimum(1, t / .8) * np.minimum(1, (12.6 - t) / .5) * (.75 + .25 * np.sin(2 * np.pi * 1.9 * t)))
def box(notes, chords, q, dur): # caixinha + acordes suaves
    x = np.zeros(int((dur + 3) * SR))
    def add(t0, m, a, d, k):
        n = T(d); fr = 440 * 2 ** ((m - 69) / 12); s = (np.sin(2 * np.pi * fr * n) + .3 * np.sin(2 * np.pi * fr * 2 * n) + .12 * np.sin(2 * np.pi * fr * 4 * n)) * np.exp(-n * k) * np.minimum(1, n / .004) * a; i = int(t0 * SR); e = min(len(x), i + len(s))
        if i < len(x): x[i:e] += s[:e - i]
    tt = 0; i = 0
    while tt < dur: m, b = notes[i % len(notes)]; add(tt, m, .5, 1.6, 3); tt += b * q; i += 1
    tt = 0; i = 0
    while tt < dur:
        for j in range(8): c = chords[i % len(chords)]; add(tt + j * q / 2, c[j % len(c)], .16, 1.4, 2.4)
        tt += 4 * q; i += 1
    for d, g in ((.13, .3), (.29, .2)): k = int(d * SR); x[k:] += x[:-k] * g
    return x[:int(dur * SR)]
C, F, G, A = (60, 64, 67, 72), (53, 60, 65, 69), (55, 62, 67, 71), (57, 60, 64, 69)
save('alegre', box([(76,1),(79,1),(84,1),(79,1),(77,1),(81,1),(84,2),(74,1),(79,1),(83,1),(79,1),(76,.5),(79,.5),(84,1),(84,2)], [C, F, G, C], .42, 12.8))
save('carinho', box([(76,2),(74,1),(72,1),(79,3),(76,1),(77,2),(76,1),(74,1),(72,4)], [C, A, F, G], .62, 9.4))
