#!/usr/bin/env python3
"""Mapa-múndi equirretangular para o globo 3D (Natural Earth via world-atlas, domínio público).
Uso: python3 tools/mapa_terra.py <countries-50m.json> <saida.png>. R = terra, G = Brasil, B = luzes de cidade."""
import json, sys, random
from PIL import Image, ImageDraw, ImageFilter
W, H = 4096, 2048; d = json.load(open(sys.argv[1])); sx, sy = d['transform']['scale']; tx, ty = d['transform']['translate']
arcs = []
for a in d['arcs']:
    x = y = 0; o = []
    for p in a: x += p[0]; y += p[1]; o.append((x * sx + tx, y * sy + ty))
    arcs.append(o)
def ring(ids):
    o = []
    for i in ids: a = arcs[i] if i >= 0 else arcs[~i][::-1]; o += a if not o else a[1:]
    q, off = [o[0]], 0  # desenrola quem cruza a linha de data
    for (x0, _), (x, y) in zip(o, o[1:]): off += 360 if x - x0 < -180 else -360 if x - x0 > 180 else 0; q.append((x + off, y))
    if abs(q[-1][0] - q[0][0]) > 180: q += [(q[-1][0], -90), (q[0][0], -90)]  # Antártida: fecha pelo polo
    return [((x + 180) / 360 * W, (90 - y) / 180 * H) for x, y in q]
def poly(D, pts):
    for k in (-W, 0, W): D.polygon([(x + k, y) for x, y in pts], fill=255)
land, br = Image.new('L', (W, H)), Image.new('L', (W, H)); L, B = ImageDraw.Draw(land), ImageDraw.Draw(br)
for g in d['objects']['countries']['geometries']:
    ps = g.get('arcs', []); ps = [ps] if g['type'] == 'Polygon' else ps
    for p in ps:
        poly(L, ring(p[0]))
        if g['properties']['name'] == 'Brazil': poly(B, ring(p[0]))
li = Image.new('L', (W, H)); D = ImageDraw.Draw(li); random.seed(7); px = land.load()
C = [(-46.6,-23.5,9),(-43.2,-22.9,7),(-38.5,-12.9,8),(-34.9,-8,7),(-48.5,-1.4,5),(-47.9,-15.8,6),(-51.2,-30,6),(-58.4,-34.6,7),(-74,40.7,12),(-87.6,41.9,12),(-95,30,10),(-118,34,8),(-99,19.4,8),(-74,4.6,5),(-0.1,51.5,10),(2.3,48.8,10),(8,48,12),(12.5,42,9),(-3.7,40.4,8),(21,52,10),(37.6,55.7,8),(31,30,5),(3.4,6.5,7),(28,-26,6),(36.8,-1.3,5),(77,28.6,12),(73,19,10),(80.3,13,9),(90,23.7,9),(116.4,39.9,11),(121.5,31.2,11),(114,22.5,9),(139.7,35.7,7),(127,37.5,5),(100.5,13.7,7),(106.8,-6.2,6),(121,14.6,5),(151.2,-33.9,5),(145,-37.8,5),(51,26,6)]
for lo, la, r in C:
    for _ in range(r * 26):
        x = (lo + random.gauss(0, r * .42) + 180) / 360 * W; y = (90 - la - random.gauss(0, r * .32)) / 180 * H
        if 0 <= x < W and 0 <= y < H and px[int(x), int(y)]: s = random.choice((2, 3, 3, 4)); D.ellipse((x - s, y - s, x + s, y + s), fill=random.randint(150, 255))
Image.merge('RGB', (land.filter(ImageFilter.GaussianBlur(1)), br.filter(ImageFilter.GaussianBlur(1)), li.filter(ImageFilter.GaussianBlur(.8)))).save(sys.argv[2])
