def C(f, t, peak, **k):
    d = {'f': f + '.mp3', 't': t, 'peak': peak}; d.update(k); return d
cues = [
  # CAMA: caixinha de música "Deck the Halls" + vento nas cenas externas
  C('musica-natal', 0.0, -17, dur=57.5, fin=0.2, fout=1.0),
  *[C('vento', x, -27, fin=0.6, fout=0.8, dur=d) for x, d in ((2.3, 3.2), (16.3, 5.0), (52.2, 5.3))],
  # GANCHO
  C('boom', 0.0, -10), C('rasante', 0.35, -9), C('sinos', 0.1, -14, dur=2.4, fout=0.5), C('contador', 0.95, -15), C('ding', 1.72, -13),
  C('whoosh', 2.34, -14), C('sinos', 2.4, -15, dur=1.3, fout=0.3, pitch=1.1), C('pop', 2.7, -18), C('pop', 3.0, -18, pitch=1.2), C('pop', 3.3, -18, pitch=1.1),
  C('whoosh', 3.58, -16), C('passos', 3.65, -18, dur=0.8), C('pop', 4.5, -12),
  # PINO
  C('pino-pop', 5.48, -9), C('sinos', 5.5, -17, dur=1.2, fout=0.4), C('click', 6.82, -13), C('pop', 6.86, -14),
  # A NOITE É MAIOR
  C('whoosh', 8.0, -16), C('pop', 8.15, -13), C('sparkle', 9.5, -16), C('whoosh', 10.44, -14, pitch=0.8), C('luz', 10.6, -16), C('ding', 11.5, -14),
  C('whoosh', 13.18, -14), C('rasante', 13.3, -11), C('click', 13.6, -14), C('sinos', 14.2, -15, dur=2.0, fout=0.4), C('riser', 15.0, -16),
  C('boom', 16.34, -11), C('sparkle', 16.4, -12), C('sinos', 16.4, -13, dur=1.3, fout=0.3),
  # 1.800 POR SEGUNDO
  C('rasante', 17.75, -8), C('contador', 18.7, -12), C('sinos', 18.2, -16, dur=2.8, fout=0.4, pitch=1.2), C('ding', 19.62, -12), C('rasante', 19.9, -13, pitch=1.2),
  C('zoom', 21.16, -14), C('foto', 21.58, -12), C('foto', 21.92, -14, pitch=1.15),
  C('rasante', 22.24, -8, pitch=1.1), C('contador', 22.8, -13), C('ding', 23.32, -11),
  # VELOCIDADE
  C('whoosh', 24.18, -15), C('whoosh', 24.8, -15, pitch=0.85), C('rasante', 25.15, -10), C('tick', 25.6, -15), C('tick', 26.1, -15), C('tick', 26.6, -15), C('tick', 27.1, -15), C('ding', 27.6, -11),
  C('whoosh', 27.96, -13), C('vibrar', 28.7, -17, dur=1.4, fout=0.3), C('riser', 29.2, -13), C('alarme', 29.5, -20, dur=1.0, fout=0.2), C('meteoro', 30.35, -7, dur=1.4, fout=0.2), C('impacto', 30.7, -8),
  # SACO
  C('whoosh', 31.62, -14), C('sacao', 31.75, -6), C('buzzer', 33.32, -17), C('whoosh', 33.98, -16),
  *[C('pop', 34.4 + i * 0.13, -18, pitch=0.9 + i * 0.05) for i in range(8)], C('contador', 34.85, -15), C('impacto', 35.45, -11),
  # SEGREDO + EINSTEIN
  C('whoosh', 36.08, -16), C('ideia', 37.0, -13), C('whoosh', 38.38, -16), C('luz', 38.5, -15), C('pop', 38.95, -13), C('pop', 39.15, -13, pitch=1.2), C('tick', 39.4, -14, pitch=0.7), C('tick', 40.5, -14, pitch=0.7),
  *[C('tick', 39.65 + i * 0.2, -18, pitch=1.3) for i in range(8)],
  # MAGIA: O TEMPO PARA
  C('whoosh', 41.4, -16), C('magia', 41.6, -10), C('sinos', 42.2, -15, dur=1.0, fout=0.3), C('boom', 43.12, -13), C('tempo', 43.3, -8, dur=2.0, fout=0.4),
  C('magia', 45.26, -14, dur=1.6, fout=0.4, pitch=1.15), C('passos', 45.4, -16, dur=1.7, fout=0.2), C('ding', 46.44, -13),
  C('whoosh', 47.14, -16), C('pop', 47.3, -14), C('mastigar', 48.05, -8, dur=1.3, fout=0.2),
  # FELIZ NATAL + CTA
  C('sting', 49.25, -13), C('sinos', 49.25, -10, dur=1.6, fout=0.5), C('sparkle', 49.3, -13), C('whoosh', 50.64, -16),
  *[C('pop', 50.82 + i * 0.13, -15, pitch=0.9 + i * 0.06) for i in range(8)], C('ding', 51.9, -14),
  C('whoosh', 52.26, -15), C('rasante', 53.5, -14), C('sinos', 53.6, -13, dur=3.0, fout=0.8, fin=0.3), C('hohoho', 54.95, -4, dur=2.4, fout=0.4), C('sparkle', 55.1, -14), C('magia', 55.2, -16, dur=2.0, fout=0.6),
]
