def C(f, t, peak, **k):
    d = {'f': f + '.mp3', 't': t, 'peak': peak}; d.update(k); return d
cues = [
  # cama eletrônica bem baixa por baixo de tudo
  *[C('drone', x, -31, fin=0.6, fout=0.8) for x in (0.0, 5.8, 11.6, 17.4, 23.2, 29.0, 34.8, 40.6, 46.4, 52.2)],
  # GANCHO
  C('boom', 0.0, -8), C('whoosh', 0.05, -14), C('sparkle', 0.55, -13), C('ding', 0.62, -16),
  C('whoosh', 2.2, -15), C('caixa', 2.3, -9), C('contador', 2.35, -17),
  C('whoosh', 3.65, -15), C('sinal', 4.05, -11), C('gota', 4.3, -15),
  # PINO
  C('pino-pop', 5.04, -9), C('sparkle', 5.1, -18),
  C('abrir', 6.35, -9), C('whoosh', 6.45, -13), C('explodir', 6.55, -10), C('impacto', 7.0, -15),
  # TELA
  C('whoosh', 8.55, -15), C('tela', 9.0, -10), C('contador', 9.05, -16), C('powerup', 9.2, -19, dur=1.6, fout=0.3), C('ding', 10.5, -14),
  C('whoosh', 10.75, -15), C('impacto', 11.4, -14),
  # CHIP
  C('whoosh', 12.4, -12, pitch=0.85), C('dados', 13.25, -11), C('luz', 14.1, -14), C('click', 14.4, -13),
  C('whoosh', 15.6, -14), C('dados', 15.7, -12, pitch=1.2), C('sparkle', 15.8, -15), C('riser', 16.0, -16),
  C('whoosh', 17.55, -15), C('tick', 17.7, -16, dur=1.9, fout=0.3), C('ding', 19.6, -12),
  # ÁGUA / CÂMARA DE VAPOR
  C('whoosh', 20.28, -13), C('gota', 20.5, -11), C('gota', 20.8, -14, pitch=1.2),
  C('whoosh', 21.75, -15), C('sinal', 22.3, -14), C('laser', 23.1, -10), C('laser', 24.0, -13, pitch=1.1), C('sizzle', 23.3, -19, dur=1.4, fout=0.4),
  C('whoosh', 24.82, -15), C('ferver', 25.0, -10), C('sizzle', 25.2, -18, dur=1.5, fout=0.5), C('gota', 28.0, -13), C('gota', 28.4, -14, pitch=1.15), C('gota', 28.8, -15, pitch=0.9),
  C('whoosh', 29.05, -15), C('sparkle', 30.2, -14), C('ding', 30.25, -15),
  # BATERIA
  C('whoosh', 31.38, -14), C('click', 31.5, -13), C('bateria', 32.1, -11), C('contador', 32.15, -16),
  C('whoosh', 33.98, -15), C('parafusadeira', 34.2, -9), C('parafusadeira', 34.75, -12, pitch=1.1),
  C('zap', 35.3, -8), C('impacto', 35.32, -15), C('pop', 35.95, -12),
  # CÂMERAS
  C('whoosh', 36.7, -14), C('foto', 37.5, -9), C('foto', 37.8, -9, pitch=1.08), C('foto', 38.1, -9, pitch=1.16), C('impacto', 38.3, -15),
  C('whoosh', 40.05, -14), C('prisma', 40.6, -11), C('ding', 41.25, -15), C('ding', 41.8, -15, pitch=1.12), C('ding', 42.35, -15, pitch=1.25), C('ding', 42.9, -15, pitch=1.4), C('sparkle', 43.4, -15),
  C('whoosh', 43.78, -14), C('foto', 43.9, -14), C('zoom', 44.45, -9), C('zoom', 45.05, -10, pitch=1.2), C('foto', 46.2, -11),
  # VIBRAÇÃO
  C('whoosh', 47.06, -15), C('vibrar', 47.1, -8), C('vibrar', 48.35, -14),
  C('whoosh', 48.28, -15), C('ima', 49.2, -11), C('ima', 49.7, -12, pitch=1.1), C('ima', 50.2, -11),
  # ESPESSURA
  C('whoosh', 50.92, -14), C('click', 51.7, -12), C('impacto', 52.45, -12), C('ding', 52.55, -14),
  # CTA
  C('whoosh', 53.86, -13), C('pop', 54.0, -12), C('pop', 54.3, -12, pitch=1.2), C('pino-pop', 55.3, -14), C('sinal', 55.9, -13), C('sting', 56.6, -14), C('boom', 57.3, -16),
]
