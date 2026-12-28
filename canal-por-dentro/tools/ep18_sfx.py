#!/usr/bin/env python3
"""EP. 18 — efeitos feitos por código: sirene, jato de mangueira, vapor e chuva. Saída: ep18/sfx/*.mp3"""
import subprocess, numpy as np
from pathlib import Path
O = Path(__file__).resolve().parent.parent / 'ep18/sfx'; SR = 44100; R = np.random.default_rng(18)
def banda(n, lo, hi, cor=0):  # ruído filtrado entre lo e hi (Hz); cor > 0 puxa para o grave
    F = np.fft.rfft(R.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR); k = 1 / (1 + (lo / np.maximum(f, 1)) ** 4) / (1 + (f / hi) ** 4) / np.maximum(f, 20) ** cor; x = np.fft.irfft(F * k, n); return x / np.abs(x).max()
def salva(nome, x):
    x = np.tanh(1.3 * x / np.abs(x).max()); subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '160k', str(O / f'{nome}.mp3')], input=(x / np.abs(x).max() * .9 * 32767).astype(np.int16).tobytes(), check=True)
t = np.arange(int(3 * SR)) / SR; n = len(t)
f = 620 + 330 * np.sin(2 * np.pi * .55 * t - np.pi / 2); ph = 2 * np.pi * np.cumsum(f) / SR  # sirene que sobe e desce
x = sum(np.sin(k * ph) / k ** 1.1 for k in (1, 2, 3, 4, 5)); d = int(.11 * SR); y = x.copy(); y[d:] += .35 * x[:-d]; y[2 * d:] += .18 * x[:-2 * d]; salva('sirene', y)
e = np.minimum(1, t / .05); g = 1 + .25 * banda(n, 3, 14); salva('jato', e * g * (banda(n, 500, 6500) + .7 * banda(n, 90, 500, .3)))
salva('vapor', np.minimum(1, t / .03) * np.exp(-t * 1.1) * (banda(n, 2800, 12000) + .25 * banda(n, 300, 1200)))
c = .5 * banda(n, 900, 9000)
for _ in range(420):
    i = R.integers(0, n - 3000); m = np.arange(2600) / SR; c[i:i + 2600] += R.uniform(.1, .5) * np.exp(-m * 160) * np.sin(2 * np.pi * R.uniform(900, 3800) * m)
salva('chuva', np.minimum(1, t / .1) * c)
