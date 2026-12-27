#!/usr/bin/env python3
"""Confere as regras do canal num episódio 3D. Uso: python3 tools/checar_regras.py 15 saida/ep15-....mp4 [pasta para as imagens]
Mede: duração dos planos (máx. 7 s) e emenda do final com o começo. Gera rodape.jpg (faixa do título do YouTube pintada) para olhar."""
import re, sys, subprocess
ep, mp4, out = sys.argv[1], sys.argv[2], (sys.argv[3] if len(sys.argv) > 3 else '/tmp')
src = open(f'src3d/ep{ep}.js').read(); run = lambda *a: subprocess.run(a, capture_output=True, text=True)
dur = float(run('ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp4).stdout)
st = [float(x) for x in re.findall(r'^(?:shot|ficha)\(([\d.]+)', src, re.M)]
m = re.search(r'const CUT = ([\d.]+), D = ([\d.]+)', src); c, D = (float(m[1]), float(m[2])) if m else (1e9, 0)  # episódio com cena inserida depois
st = sorted(x if x < c or 400 < x < 1000 else x - 1000 if x > 1000 else x + D for x in st); st = [x for x in st if x < dur]; d = [b - a for a, b in zip(st, st[1:] + [dur])]; m = max(d)
print('OK ' if m <= 7 else 'RUIM', f'cena muda: {len(st)} planos, o mais longo tem {m:.1f} s')
n = int(run('ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=nb_frames', '-of', 'csv=p=0', mp4).stdout)
r = run('ffmpeg', '-hide_banner', '-i', mp4, '-sseof', '-0.2', '-i', mp4, '-filter_complex', f"[0]select='eq(n,0)',crop=iw:ih*0.65:0:ih*0.25,scale=270:-1,setpts=0[a];[1]reverse,select='eq(n,0)',crop=iw:ih*0.65:0:ih*0.25,scale=270:-1,setpts=0[b];[a][b]ssim", '-frames:v', '1', '-f', 'null', '-').stderr
s = float(re.search(r'All:([\d.]+)', r)[1]); print('OK ' if s > 0.75 else 'RUIM', f'final emenda no começo: semelhança {s:.2f}')
mid = [round(a + x * 0.7, 2) for a, x in zip(st, d)]; sel = '+'.join(f'eq(n,{int(t * 30)})' for t in mid); cols = 10
run('ffmpeg', '-y', '-v', 'error', '-i', mp4, '-vf', f"select='{sel}',drawbox=0:1450:iw:470:red@0.45:fill,scale=216:-1,tile={cols}x{-(-len(mid) // cols)}", '-fps_mode', 'vfr', '-frames:v', '1', f'{out}/rodape.jpg'); print('VER ', f'{out}/rodape.jpg: nada importante na faixa vermelha')
