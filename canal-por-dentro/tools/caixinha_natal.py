#!/usr/bin/env python3
"""Caixinha de música de Natal: "Jingle Bells" (J. Pierpont, 1857, domínio público), sintetizada com numpy.
Com o 3º argumento "deck", toca "Deck the Halls" (melodia galesa do séc. XVI, domínio público).
Uso: python3 tools/caixinha_natal.py <saida.mp3> <duração_s> [deck]"""
import sys, subprocess, numpy as np
out, dur = sys.argv[1], float(sys.argv[2]); SR = 44100; Q = 60 / 138  # semínima
N = dict(C=72, D=74, E=76, F=77, G=79, A=81, g=67, B=83)
mel = [('E',1),('E',1),('E',2),('E',1),('E',1),('E',2),('E',1),('G',1),('C',1.5),('D',.5),('E',4),
       ('F',1),('F',1),('F',1.5),('F',.5),('F',1),('E',1),('E',1),('E',.5),('E',.5),('E',1),('D',1),('D',1),('E',1),('D',2),('G',2),
       ('E',1),('E',1),('E',2),('E',1),('E',1),('E',2),('E',1),('G',1),('C',1.5),('D',.5),('E',4),
       ('F',1),('F',1),('F',1.5),('F',.5),('F',1),('E',1),('E',1),('E',.5),('E',.5),('G',1),('G',1),('F',1),('D',1),('C',4)]
ch = ['C','C','C','C','F','C','D7','G','C','C','C','C','F','C','G','C']; CH = dict(C=(48,64,67), F=(53,65,69), G=(55,62,67), D7=(50,66,69))
if sys.argv[3:] == ['deck']:
    N.update({'b':71, '#':78, 'c':84})
    A = [('G',1.5),('F',.5),('E',1),('D',1),('C',1),('D',1),('E',1),('C',1),('D',.5),('E',.5),('F',.5),('D',.5),('E',1.5),('D',.5),('C',1),('b',1),('C',2)]
    B = [('D',1.5),('E',.5),('F',1),('D',1),('E',1.5),('F',.5),('G',1),('D',1),('E',.5),('#',.5),('G',1),('A',.5),('B',.5),('c',1),('B',1),('A',1),('G',2)]
    F = [('G',1.5),('F',.5),('E',1),('D',1),('C',1),('D',1),('E',1),('C',1),('A',.5),('A',.5),('A',.5),('A',.5),('G',1.5),('F',.5),('E',1),('D',1),('C',2)]
    mel = A + A + B + F; ch = ['C','C','G','C','C','C','G','C','G','C','C','G','C','C','F','C']
x = np.zeros(int(SR * (dur + 4)))
def note(t, m, a, d=1.6):
    i = int(t * SR); n = np.arange(int(d * SR)) / SR; f = 440 * 2 ** ((m - 69) / 12)
    if i >= len(x): return
    s = sum(k * np.sin(2 * np.pi * f * r * n) * np.exp(-n * dec) for r, k, dec in ((1, 1, 3.2), (2.76, .35, 7), (5.4, .15, 14))) * a * np.minimum(1, n / .002)
    e = min(len(x), i + len(s)); x[i:e] += s[:e - i]
t0 = 0
while t0 < dur:
    t = t0
    for n, b in mel: note(t, N[n], .5); t += b * Q
    for b, c in enumerate(ch):
        for k, m in enumerate((CH[c][0] + 12, CH[c][1], CH[c][2], CH[c][1])): note(t0 + (b * 4 + k) * Q, m, .16 if k else .24, 1.2)
    t0 = t
for d, g in ((.11, .25), (.23, .15), (.37, .1)):  # eco leve
    k = int(d * SR); x[k:] += x[:-k] * g
x = x[:int(dur * SR)]; x *= np.minimum(1, (dur - np.arange(len(x)) / SR) / 1.5); x = x / abs(x).max() * .8
subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','160k',out], input=x.astype('<f4').tobytes(), check=True)
