#!/usr/bin/env python3
"""Mixa efeitos sonoros sob a narração e gera o MP4 final.

Uso: python3 tools/sfx_mix.py <pasta_ep> <video_in.mp4> <video_out.mp4>

A pasta do episódio precisa ter narracao.mp3, sfx/*.mp3 e sfx/cues.json.
Cada cue: {"f": arquivo, "t": início (s), "peak": pico alvo em dB,
           "dur": corte opcional, "fin"/"fout": fades (s), "pitch": fator}
Cada efeito é primeiro normalizado pelo pico, depois levado ao pico alvo.
Os efeitos passam por um ducking leve (sidechain) quando o professor fala.
Com video_in = '-', gera só o áudio (mp3) sem vídeo.
"""
import json, re, subprocess, sys
from pathlib import Path

ep, vin, vout = Path(sys.argv[1]), sys.argv[2], sys.argv[3]
cues = json.loads((ep / 'sfx' / 'cues.json').read_text())

peaks = {}
def peak(f):
    if f not in peaks:
        r = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(ep / 'sfx' / f), '-af', 'volumedetect', '-f', 'null', '-'],
                           capture_output=True, text=True).stderr
        peaks[f] = float(re.search(r'max_volume: (-?[\d.]+) dB', r).group(1))
    return peaks[f]

files = sorted({c['f'] for c in cues})
audio_only = vin == '-'
base = 1 if audio_only else 2  # entradas: [vídeo], narração, efeitos
nar = base - 1
idx = {f: i + base for i, f in enumerate(files)}
args = ['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error'] + ([] if audio_only else ['-i', vin]) + ['-i', str(ep / 'narracao.mp3')]
for f in files:
    args += ['-i', str(ep / 'sfx' / f)]

fc, labels, uses = [], [], {}
for f in files:
    n = sum(1 for c in cues if c['f'] == f)
    uses[f] = iter([f'{Path(f).stem}{k}' for k in range(n)])
    outs = ''.join(f'[{Path(f).stem}{k}]' for k in range(n))
    fc.append(f'[{idx[f]}:a]aformat=sample_rates=44100:channel_layouts=stereo,asplit={n}{outs}' if n > 1
              else f'[{idx[f]}:a]aformat=sample_rates=44100:channel_layouts=stereo[{Path(f).stem}0]')

for i, c in enumerate(cues):
    src = next(uses[c['f']])
    ch = []
    if c.get('pitch'):
        ch.append(f"asetrate={int(44100 * c['pitch'])},aresample=44100")
    if c.get('dur'):
        ch.append(f"atrim=0:{c['dur']},asetpts=PTS-STARTPTS")
    gain = c['peak'] - peak(c['f'])
    ch.append(f'volume={gain:.2f}dB')
    if c.get('fin'):
        ch.append(f"afade=t=in:d={c['fin']}")
    if c.get('fout'):
        d = c.get('dur') or 999
        ch.append(f"afade=t=out:st={max(0, d - c['fout'])}:d={c['fout']}")
    ms = int(round(c['t'] * 1000))
    ch.append(f'adelay={ms}|{ms}')
    fc.append(f'[{src}]' + ','.join(ch) + f'[c{i}]')
    labels.append(f'[c{i}]')

fc.append(''.join(labels) + f'amix=inputs={len(labels)}:normalize=0:dropout_transition=0[sfx]')
fc.append(f'[{nar}:a]aresample=44100,pan=stereo|c0=c0|c1=c0,asplit=2[voz][key]')
fc.append('[sfx][key]sidechaincompress=threshold=0.05:ratio=3:attack=15:release=250[sfxd]')
fc.append('[voz][sfxd]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[mix]')

if audio_only:
    args += ['-filter_complex', ';'.join(fc), '-map', '[mix]', '-c:a', 'libmp3lame', '-b:a', '192k', vout]
else:
    args += ['-filter_complex', ';'.join(fc), '-map', '0:v', '-map', '[mix]',
             '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', vout]
subprocess.run(args, check=True)
print('ok', vout)
