#!/usr/bin/env python3
"""Encurta os silêncios da narração. Uso: python3 tools/enxuga.py entrada.mp3 saida.mp3 [silêncio máximo em s]"""
import subprocess, sys, numpy as np
SR = 44100; mx = float(sys.argv[3]) if len(sys.argv) > 3 else .28
x = np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout, np.float32)
w = int(.01 * SR); n = len(x) // w; e = np.sqrt((x[:n*w].reshape(n, w) ** 2).mean(1)); q = e < max(.004, np.percentile(e, 90) * .03)
out = []; i = 0
while i < n:
    j = i
    while j < n and q[j] == q[i]: j += 1
    s = x[i*w:j*w].copy()
    if q[i] and (j - i) * .01 > mx: h = int(mx / 2 * SR); a, b = s[:h].copy(), s[-h:].copy(); f = np.linspace(1, 0, 400); a[-400:] *= f; b[:400] *= f[::-1]; s = np.concatenate([a, b])
    out.append(s); i = j
y = np.concatenate(out); subprocess.run(['ffmpeg','-y','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','192k',sys.argv[2]],input=y.tobytes(),check=True)
print(f'{len(x)/SR:.2f} s -> {len(y)/SR:.2f} s')
