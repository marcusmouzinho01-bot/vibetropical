def C(f, t, peak, **k):
    d = {'f': f + '.mp3', 't': t, 'peak': peak}; d.update(k); return d
cues = [
  # CAMAS
  C('alegre', 0.0, -23, dur=5.5, fout=0.4), C('tensao', 5.6, -22, dur=3.1, fin=0.2, fout=0.4), C('alegre', 8.8, -22, dur=12.7, fin=0.2, fout=0.8), C('tensao', 22.6, -21, dur=5.6, fin=0.3, fout=0.4),
  C('alegre', 28.3, -21, dur=8.2, fin=0.1, fout=0.4), C('tensao', 36.6, -21, dur=4.9, fin=0.2, fout=0.05), C('tensao', 44.7, -20, dur=9.1, fin=0.2, fout=0.4), C('alegre', 53.9, -21, dur=6.0, fin=0.2, fout=0.05),
  # GANCHO
  C('pop', 0.05, -13), C('zoom', 0.5, -17), C('ding', 1.2, -18, pitch=0.8), C('whoosh', 1.88, -15), C('zap', 2.0, -20, dur=1.4, fout=0.3), C('sting', 2.95, -19, dur=0.7, fout=0.3),
  # PINO, PROMESSA E JOGO
  C('pino-pop', 3.5, -10), C('whoosh', 5.55, -15), C('boom', 5.64, -14), C('pop', 5.92, -13), C('heartbeat', 6.2, -19, dur=2.4, fout=0.2),
  C('whoosh', 8.7, -16), C('pop', 9.02, -12), C('latido', 9.5, -11), C('pop', 10.92, -13, pitch=1.3), C('riser', 11.3, -18, dur=1.4),
  # GARGANTA E ESTÔMAGO
  C('engolir', 11.45, -9, dur=2.6, fout=0.3), C('whoosh', 12.75, -12, pitch=0.8), C('whoosh', 13.35, -13), C('efervescente', 14.14, -8), C('plunk', 14.28, -9), C('ding', 14.72, -15), C('gurgle', 14.9, -18, dur=2.4, fout=0.4),
  C('sizzle', 16.2, -16, dur=1.7, fin=0.2, fout=0.3), C('ferver', 16.0, -19, dur=2.7, fout=0.4)] + [C('pop', 16.4 + i * 0.22, -17, pitch=1.0 + i * 0.09) for i in range(6)] + [C('pop', 17.72, -9), C('magia', 17.75, -17, dur=1.2, fout=0.4),
  C('latido', 18.36, -21, pitch=1.15),
  # INTESTINO
  C('whoosh', 18.74, -14), C('gurgle', 19.0, -20, pitch=1.2, dur=1.6, fout=0.4), C('ding', 19.92, -15, pitch=1.1), C('latido', 20.38, -21, pitch=1.1), C('whoosh', 20.55, -16)] + [C('plunk', 21.1 + i * 0.13, -18, pitch=1.0 + i * 0.07) for i in range(7)] + [C('sparkle', 21.95, -17, dur=0.8, fout=0.3),
  # ALFÂNDEGA
  C('whoosh', 22.5, -14), C('boom', 22.6, -17), C('latido', 23.05, -20, pitch=1.2), C('ding', 24.72, -15, pitch=0.8),
  *[C('carimbo', h - 0.3, -7) for h in (25.75, 26.4, 27.0)], *[C('buzzer', h + 0.02, -21, dur=0.3, fout=0.1) for h in (25.75, 26.4, 27.0)],
  *[C('carimbo', h - 0.3, -10) for h in (27.46, 27.8, 28.1)], *[C('ding', h + 0.02, -16, pitch=1.2 + i * 0.12) for i, h in enumerate((27.46, 27.8, 28.1))],
  # CORRENTEZA
  C('corredeira', 27.35, -8), C('whoosh', 28.24, -11), C('sangue', 28.3, -16, dur=1.6, fout=0.3), C('latido', 29.55, -20, pitch=1.1), C('whoosh', 29.76, -14), C('heartbeat', 29.9, -14, dur=2.8, fout=0.3), C('tick', 30.2, -19, dur=2.1, fout=0.1), C('sparkle', 31.6, -18, dur=1.0, fout=0.4), C('ding', 32.2, -15),
  C('whoosh', 32.68, -14), C('pop', 33.0, -15), C('pop', 33.3, -15, pitch=1.2), C('pop', 33.62, -12, pitch=1.4),
  # FÁBRICA DA DOR (nada de efeito em cima do "Silêncio..." sussurrado)
  C('zap', 34.55, -21, dur=1.3, fout=0.3), C('riser', 35.6, -17, dur=1.0), C('whoosh', 36.45, -12), C('boom', 36.6, -13), C('alarme', 36.65, -21, dur=2.4, fout=0.3), C('alarme', 39.1, -19, dur=2.4, fout=0.03), C('zap', 37.1, -20, dur=1.0, fout=0.3), C('latido', 38.42, -21, pitch=1.1),
  C('whoosh', 40.2, -14)] + [C('pop', 40.88 + i * 0.09, -17, pitch=0.9 + i * 0.07) for i in range(7)] + [C('travou', 41.48, -7, dur=0.8, fout=0.2), C('impacto', 41.5, -12, dur=0.7, fout=0.2), C('whoosh', 43.5, -20), C('sparkle', 43.75, -15, dur=1.0, fout=0.4),
  # O ERRO
  C('susto', 44.62, -13, dur=1.2, fout=0.4), C('boom', 44.7, -14), C('pop', 45.62, -15), C('whoosh', 47.3, -18), C('buzzer', 47.87, -13, dur=0.7, fout=0.2), C('whoosh', 48.76, -15), C('tick', 48.9, -16, dur=2.1, fout=0.1), C('ding', 50.45, -15),
  C('whoosh', 50.95, -13), C('contador', 51.15, -17), C('contador', 52.1, -17, pitch=1.15), C('alarme', 51.85, -20, dur=1.9, fout=0.2), C('entalou', 52.2, -17, dur=1.6, fout=0.3), C('impacto', 53.15, -13, dur=0.7, fout=0.2),
  # FECHAMENTO E LOOP
  C('whoosh', 53.85, -15), C('magia', 54.0, -17, dur=1.3, fout=0.4), C('ding', 54.92, -15), C('whoosh', 55.65, -16), C('tick', 56.0, -20, dur=1.5, fout=0.1), C('ideia', 57.6, -14), C('pop', 57.64, -12), C('riser', 58.35, -19, dur=1.5, fout=0.05),
] + [C('pop', 58.72 + i * 0.12, -18, pitch=1.0 + i * 0.12) for i in range(5)]
