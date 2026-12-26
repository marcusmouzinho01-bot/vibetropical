def C(f, t, peak, **k):
    d = {'f': f + '.mp3', 't': t, 'peak': peak}; d.update(k); return d
cues = [
  # CAMAS
  C('alegre', 0.0, -23, dur=8.7, fout=0.4), C('tensao', 8.8, -22, dur=4.0, fin=0.2, fout=0.3), C('alegre', 12.9, -22, dur=6.6, fin=0.1, fout=0.4), C('tensao', 19.55, -21, dur=7.7, fin=0.2, fout=0.3), C('alegre', 27.35, -23, dur=10.2, fin=0.2, fout=0.3),
  C('tensao', 37.7, -22, dur=3.1, fin=0.1, fout=0.05), C('alegre', 40.86, -21, dur=2.8, fin=0.05, fout=0.3), C('tensao', 43.65, -20, dur=10.1, fin=0.2, fout=0.3), C('alegre', 53.9, -21, dur=6.3, fin=0.2, fout=0.05),
  # GANCHO
  C('descargao', 0.0, -11, dur=2.6, fout=0.3), C('patinho', 0.35, -16), C('suck', 1.62, -10), C('pop', 1.74, -13), C('whoosh', 2.54, -13), C('pop', 2.96, -12), C('sting', 3.3, -20, dur=0.8, fout=0.3), C('flush', 2.6, -21, dur=1.5, fout=0.3),
  # PINO
  C('pino-pop', 4.12, -10), C('patinho', 4.6, -18, pitch=1.1), C('whoosh', 5.25, -15, pitch=0.8), C('zoom', 5.4, -16), C('pop', 5.97, -13), C('whoosh', 6.88, -16), C('plunk', 7.86, -9), C('patinho', 8.1, -17, pitch=0.8),
  C('whoosh', 8.74, -14), C('boom', 8.82, -15), C('pop', 9.52, -13), C('nevoa', 10.4, -15, dur=2.4, fin=0.2, fout=0.4), C('susto', 11.0, -19, dur=1.2, fout=0.4),
  # CAIXA
  C('whoosh', 12.84, -13), C('gota', 13.2, -17), C('patinho', 14.0, -20), C('ding', 15.22, -14), C('whoosh', 16.06, -16), C('click', 16.68, -6), C('boom', 17.4, -13), C('flush', 17.42, -11, dur=2.2, fout=0.3), C('patinho', 18.3, -17, pitch=1.25),
  # SIFÃO
  C('whoosh', 19.5, -14), C('riser', 20.0, -18, dur=0.9), C('magia', 20.9, -16, dur=1.5, fout=0.4), C('ideia', 22.72, -14), C('whoosh', 23.3, -15), C('gota', 24.5, -15), C('gota', 25.0, -16, pitch=1.2)] + [C('pop', x, -17, pitch=0.6 + i * 0.08) for i, x in enumerate((23.9, 24.35, 25.2, 25.8))] + [C('ding', 25.72, -17), C('buzzer', 26.32, -15, dur=0.6, fout=0.2),
  # ENCHE, PUXA, ARRASTA
  C('whoosh', 27.26, -11), C('descargao', 27.35, -10, dur=4.6, fout=0.4), C('patinho', 28.0, -17, pitch=1.2), C('riser', 28.6, -17, dur=1.2), C('pop', 30.42, -15), C('suck', 30.9, -9), C('boom', 31.2, -14), C('whoosh', 31.9, -11), C('corredeira', 31.0, -12, dur=2.2, fout=0.2), C('patinho', 32.5, -14, pitch=1.3), C('whoosh', 32.9, -13, pitch=1.2),
  C('plunk', 33.2, -14), C('suck', 33.35, -16, dur=0.7, fout=0.2), C('gurgle', 34.45, -9, dur=2.2, fout=0.3), C('patinho', 35.5, -19), C('impacto', 36.72, -13, dur=0.6, fout=0.2),
  # BALDE
  C('whoosh', 37.6, -13), C('pop', 38.12, -13), C('tick', 38.2, -14, dur=2.5, fout=0.05), C('buzzer', 38.97, -18, dur=0.5, fout=0.2), C('riser', 39.6, -16, dur=1.2), C('ding', 40.88, -10, pitch=1.2), C('sparkle', 40.95, -14, dur=1.0, fout=0.4), C('balde', 41.15, -7), C('flush', 41.8, -12, dur=1.8, fout=0.3), C('suck', 42.45, -13),
  # O INVISÍVEL
  C('whoosh', 43.58, -14), C('susto', 43.7, -17, dur=1.1, fout=0.4), C('nevoa', 44.7, -10, fout=0.5)] + [C('pop', 44.88 + i * 0.1, -16, pitch=1 + i * 0.12) for i in range(5)] + [C('whoosh', 46.0, -15), C('zap', 46.88, -13, dur=1.0, fout=0.4), C('whoosh', 47.82, -16), C('contador', 48.0, -18), C('contador', 49.0, -18, pitch=1.15), C('riser', 48.7, -16, dur=1.5), C('ding', 50.2, -14, pitch=0.8),
  C('susto', 50.42, -11, dur=1.5, fout=0.4), C('heartbeat', 50.5, -17, dur=1.6, fout=0.2), C('whoosh', 52.04, -14), C('nevoa', 52.1, -15, dur=1.6, fout=0.3), C('entalou', 52.9, -14, dur=0.9, fout=0.3),
  # FECHAMENTO E LOOP
  C('whoosh', 53.7, -14), C('impacto', 54.23, -9, dur=0.6, fout=0.2), C('ding', 54.42, -15), C('pop', 55.52, -13), C('click', 56.08, -10), C('flush', 56.15, -20, dur=1.6, fout=0.6), C('whoosh', 56.56, -15), C('pop', 56.97, -13), C('ideia', 57.83, -14),
  C('whoosh', 58.68, -14), C('descargao', 58.74, -13, dur=1.46, fin=0.1, fout=0.03), C('patinho', 59.3, -18),
]
