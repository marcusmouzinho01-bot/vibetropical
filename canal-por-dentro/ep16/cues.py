def C(f, t, peak, **k):
    d = {'f': f + '.mp3', 't': t, 'peak': peak}; d.update(k); return d
cues = [
  # CAMAS
  C('tensao', 0.0, -23, dur=4.6, fout=0.3), C('funky', 4.66, -21, dur=9.3, fin=0.1, fout=0.4), C('funky', 14.0, -22, dur=9.4, fin=0.2, fout=0.2), C('bateria', 23.6, -19, dur=3.2, fin=0.02, fout=0.2), C('funky', 27.0, -21, dur=9.8, fin=0.1, fout=0.4), C('funky', 37.7, -21, dur=5.0, fin=0.2, fout=0.1),
  C('tensao', 44.6, -20, dur=3.6, fin=0.2, fout=0.05), C('funky', 48.3, -21, dur=5.8, fin=0.1, fout=0.3), C('alegre', 54.6, -22, dur=7.3, fin=0.2, fout=0.3), C('tensao', 62.0, -24, dur=1.3, fin=0.2, fout=0.02),
  # GANCHO
  C('barriga', 0.05, -15, dur=1.0, fout=0.3), C('esforco', 1.1, -20, dur=0.6, fout=0.2), C('pop', 1.8, -13), C('barriga', 2.15, -17, dur=0.6, fout=0.2), C('ding', 3.45, -15, pitch=0.8), C('riser', 3.6, -18, dur=1.0),
  # BOLHA
  C('suck', 4.62, -14, dur=0.7, fout=0.2), C('pino-pop', 5.0, -11)] + [C('pop', 5.7 + i * 0.32, -19, pitch=1.2 + (i % 3) * 0.2) for i in range(6)] + [C('ding', 7.55, -16), C('whoosh', 8.38, -15), C('pop', 9.0, -13), C('ding', 9.88, -15, pitch=0.8), C('whoosh', 10.74, -15), C('sparkle', 11.0, -17, dur=0.8, fout=0.3), C('pop', 11.72, -13, pitch=1.3),
  # BOCA E ARROTO
  C('whoosh', 12.52, -15), C('mastigar', 12.7, -15, dur=1.6, fout=0.2), C('suck', 14.9, -14, dur=0.9, fout=0.2), C('whoosh', 15.86, -16), C('riser', 16.1, -18, dur=0.95), C('arroto', 17.03, -6), C('susto', 17.15, -21, dur=0.7, fout=0.3), C('latido', 17.75, -18, pitch=1.1),
  # DESCIDA E FESTA
  C('dive', 17.98, -12, dur=2.0, fout=0.3), C('gurgle', 18.6, -17, dur=1.5, fout=0.3), C('plunk', 20.2, -11), C('festa', 21.2, -19, dur=1.2, fin=0.1, fout=0.3)] + [C('pop', 22.95 + i * 0.09, -15, pitch=0.8 + i * 0.12) for i in range(5)] + [C('festa', 23.55, -14, dur=3.0, fout=0.3), C('efervescente', 25.0, -15, dur=1.9, fout=0.3), C('pum', 25.55, -11, pitch=0.8), C('boom', 26.0, -15),
  # QUANTOS
  C('whoosh', 26.88, -15), C('pop', 27.05, -14)] + [C('pum', 28.25 + i * 0.105, -14 - (i % 2) * 2, dur=0.16, fout=0.05, pitch=0.85 + i * 0.07) for i in range(10)] + [C('ding', 29.32, -14), C('whoosh', 29.38, -16), C('ding', 29.68, -15, pitch=1.2),
  # CHEIRO
  C('whoosh', 30.4, -14), C('contador', 30.5, -16, dur=1.0, fout=0.2), C('boom', 31.62, -14), C('sparkle', 32.95, -16, dur=0.9, fout=0.4), C('whoosh', 33.96, -15), C('monstrinho', 34.3, -17, dur=0.7, fout=0.2), C('nevoa', 34.7, -18, dur=2.0, fout=0.4), C('buzzer', 36.4, -17, dur=0.4, fout=0.1),
  # BARULHO
  C('whoosh', 37.66, -15), C('pum', 38.92, -6), C('whoosh', 39.58, -16), C('bexiga', 40.32, -8, dur=0.85, fout=0.1), C('whoosh', 41.08, -17), C('esforco', 41.3, -20, dur=0.6, fout=0.2), C('bexiga', 42.02, -7, dur=0.78, fout=0.05, pitch=1.25),
  # (silêncio de propósito em 42,8–44,5) E SE SEGURAR
  C('whoosh', 44.52, -16), C('barriga', 44.8, -16, dur=0.9, fout=0.3)] + [C('boom', t, -13, pitch=1 + i * 0.12) for i, t in enumerate((45.82, 46.55, 47.27))] + [C('heartbeat', 45.8, -15, dur=2.4, fout=0.1), C('riser', 47.3, -17, dur=0.95),
  # SEGREDO
  C('impacto', 48.24, -13, dur=0.6, fout=0.3), C('sangue', 48.3, -15, dur=1.7, fout=0.3), C('whoosh', 48.3, -13, pitch=0.8), C('whoosh', 50.0, -15), C('expirar', 50.7, -14, dur=1.2, fout=0.3), C('suck', 51.3, -17, dur=0.5, fout=0.1), C('impacto', 51.86, -13, dur=0.6, fout=0.3), C('magia', 51.9, -16, dur=1.2, fout=0.4), C('susto', 53.58, -12, dur=1.0, fout=0.4), C('boom', 53.6, -13),
  # ALÍVIO
  C('whoosh', 54.46, -16), C('buzzer', 55.45, -14, dur=0.45, fout=0.15), C('whoosh', 56.1, -16), C('encher', 56.85, -13, dur=1.0, fout=0.2), C('whoosh', 58.04, -13), C('passos', 58.1, -17, dur=0.7, fout=0.2), C('pum', 59.05, -7, pitch=0.75), C('suspiro', 59.35, -14, dur=0.5, fout=0.2),
  # CACHORRO E LOOP
  C('whoosh', 59.74, -15), C('pop', 59.92, -13), C('latido', 61.0, -10), C('latido', 61.4, -13, pitch=1.15), C('whoosh', 61.92, -16), C('barriga', 62.4, -17, dur=0.85, fout=0.03)]
