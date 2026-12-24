def C(f, t, peak, **k):
    d = {'f': f + '.mp3', 't': t, 'peak': peak}; d.update(k); return d
cues = [
  # CAMA: caixinha de música "Jingle Bells" + vento de neve nas cenas externas
  C('musica-natal', 0.0, -17, dur=62.0, fin=0.2, fout=1.2),
  *[C('vento', x, -27, fin=0.8, fout=1.0, dur=6.0) for x in (0.0, 5.0, 10.0, 15.0, 37.2)],
  # GANCHO
  C('boom', 0.0, -10), C('sinos', 0.0, -13, dur=2.6, fout=0.6), C('sparkle', 0.7, -16), C('ding', 1.0, -13),
  C('whoosh', 2.12, -15), C('geleia', 2.4, -13), C('geleia', 3.5, -11, pitch=0.9), C('ding', 3.5, -14, pitch=0.8),
  C('whoosh', 4.12, -16), C('pop', 4.55, -12), C('passos', 4.2, -17),
  # PINO
  C('pino-pop', 5.56, -9), C('sinos', 5.6, -16, dur=1.4, fout=0.4), C('whoosh', 6.8, -16), C('sparkle', 7.18, -17),
  # TESTE 1
  C('pop', 7.95, -12), C('passos', 8.05, -14), C('whoosh', 8.75, -10, pitch=0.85), C('sinos', 8.8, -15, dur=1.2, fout=0.3, pitch=1.15),
  C('impacto', 9.98, -7), C('entalou', 10.05, -7), C('buzzer', 10.75, -16),
  C('whoosh', 11.1, -16), C('geleia', 11.25, -13), C('geleia', 11.8, -13, pitch=1.12), C('entalou', 12.75, -14, pitch=1.15), C('geleia', 13.5, -14, pitch=0.85),
  C('whoosh', 14.25, -16), C('entalou', 14.55, -12, pitch=0.85),
  # TESTE 2: GATO
  C('whoosh', 15.84, -15), C('pop', 15.95, -12), C('gato', 17.2, -10), C('whoosh', 18.15, -15), C('geleia', 18.55, -13, pitch=1.3), C('sparkle', 19.5, -17),
  C('whoosh', 19.82, -16), C('click', 20.24, -12), C('ding', 21.1, -13), C('geleia', 21.7, -15, pitch=1.2),
  C('whoosh', 23.18, -16), C('click', 23.26, -12), C('impacto', 24.08, -12), C('buzzer', 24.62, -10), C('entalou', 24.6, -14, pitch=1.1),
  # LAREIRA
  C('whoosh', 25.4, -13, pitch=0.8), C('lareira', 25.45, -12, dur=4.6, fin=0.1, fout=0.6), C('boom', 26.98, -13), C('alarme', 27.0, -21, dur=1.0, fout=0.3),
  C('riser', 28.1, -14), C('whoosh', 29.92, -14), C('sizzle', 30.0, -15, dur=1.4, fout=0.4),
  C('whoosh', 31.28, -15), C('lareira', 31.3, -14, dur=0.95, fout=0.15), C('whoosh', 31.65, -12, pitch=1.2), C('apagar', 32.05, -8),
  # SEGREDO
  C('whoosh', 32.9, -16), C('ideia', 33.6, -13), C('whoosh', 34.88, -16), C('luz', 35.1, -14), C('sparkle', 36.0, -13),
  C('whoosh', 37.25, -16), C('ding', 38.3, -11), C('sparkle', 38.4, -14), C('sinos', 39.12, -11, dur=1.2, fout=0.3), C('riser', 39.3, -15),
  C('magia', 40.3, -8), C('whoosh', 40.4, -11), C('sinos', 40.5, -13, dur=1.6, fout=0.4, pitch=1.1), C('pop', 41.3, -12), C('whoosh', 41.46, -12, pitch=0.8),
  C('boom', 42.18, -12), C('magia', 42.2, -13, pitch=1.15), C('sinos', 42.3, -14, dur=1.1, fout=0.3),
  # SEM CHAMINÉ
  C('whoosh', 43.38, -16), C('pop', 44.62, -12), C('pino-pop', 45.56, -12), C('whoosh', 46.2, -14, pitch=0.85), C('ding', 47.1, -14),
  C('whoosh', 48.18, -16), C('magia', 48.72, -13, dur=1.6, fout=0.4), C('porta', 49.62, -8), C('passos', 50.0, -13), C('whoosh', 50.9, -16), C('ronco', 51.1, -18, dur=1.4, fout=0.3),
  # FELIZ NATAL + CTA
  C('sting', 52.55, -13), C('sinos', 52.55, -10, dur=2.2, fout=0.6), C('sparkle', 52.6, -13), C('whoosh', 53.8, -16),
  C('pop', 56.02, -10), C('pop', 56.78, -10, pitch=1.2), C('whoosh', 57.46, -15), C('ding', 57.6, -14),
  C('sinos', 58.0, -14, fin=0.3), C('hohoho', 59.3, -4, dur=2.7, fout=0.4), C('magia', 59.4, -14),
]
