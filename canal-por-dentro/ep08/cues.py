def C(f, t, peak, **k):
    d = {'f': f + '.mp3', 't': t, 'peak': peak}; d.update(k); return d
cues = [
  # A — o plano do Téo
  C('academia', 0.0, -27, dur=2.2, fin=0.2, fout=0.6), C('geleia', 1.35, -15, pitch=0.8),
  C('whoosh', 2.15, -15), C('praia', 2.19, -20, dur=1.2, fin=0.1, fout=0.4),
  C('whoosh', 3.28, -16), C('contador', 3.75, -15), C('esforco', 4.1, -18),
  C('gota', 5.6, -16), C('gota', 6.0, -18, pitch=1.2), C('impacto', 6.48, -12), C('flex', 6.55, -16),
  C('whoosh', 7.45, -17, pitch=0.8),
  # B — Professor Pino
  C('pino-pop', 8.32, -10), C('academia', 8.32, -29, dur=3.0, fin=0.3, fout=0.8),
  C('whoosh', 11.0, -12, pitch=0.85),
  # C — células de gordura
  C('luz', 12.15, -16), C('geleia', 13.5, -14), C('geleia', 15.5, -13, pitch=1.1), C('whoosh', 16.9, -17),
  C('bateria', 18.2, -17), C('whoosh', 19.5, -17), C('sinal', 20.1, -14), C('luz', 21.75, -15),
  # D — a viagem
  C('whoosh', 22.3, -16), C('tesoura', 23.25, -12), C('tesoura', 23.8, -15, pitch=1.15),
  C('whoosh', 24.75, -13, pitch=0.8), C('sangue', 24.78, -14, dur=2.5, fin=0.15, fout=0.5),
  C('whoosh', 27.2, -15), C('ideia', 28.3, -17), C('whoosh', 29.8, -17),
  C('fogo', 30.5, -13, dur=3.6, fin=0.05, fout=0.5), C('ideia', 32.5, -16), C('gota', 33.35, -15),
  # E — o susto
  C('impacto', 34.9, -11), C('whoosh', 35.55, -16), C('impacto', 36.42, -10, pitch=0.8),
  C('balanca', 36.6, -16), C('expirar', 38.2, -14), C('ideia', 39.45, -14),
  C('whoosh', 40.6, -17), C('expirar', 41.85, -12), C('whoosh', 43.5, -17),
  C('gota', 45.03, -14), C('gota', 45.81, -14, pitch=1.2), C('expirar', 46.3, -18, pitch=1.2),
  # F — respirar rápido
  C('whoosh', 47.5, -16), C('ofegante', 47.7, -14, dur=1.7, fout=0.3), C('buzzer', 49.4, -12),
  C('tontura', 49.9, -14), C('whoosh', 51.5, -17), C('bateria', 52.2, -16),
  # G — piora
  C('impacto', 53.85, -10, pitch=0.75), C('whoosh', 54.75, -17), C('gota', 55.0, -17), C('gota', 55.6, -16, pitch=1.15),
  C('gota', 57.3, -17, pitch=0.8), C('whoosh', 58.05, -16), C('esforco', 58.3, -17),
  C('buzzer', 59.5, -12), C('whoosh', 61.05, -15), C('luz', 61.6, -16), C('sinal', 62.4, -17),
  # H — células murcham
  C('whoosh', 64.1, -14, pitch=0.85), C('geleia', 64.6, -16), C('murchar', 68.0, -12),
  C('whoosh', 70.15, -17), C('encher', 70.7, -12), C('impacto', 72.25, -15),
  # I — plano novo
  C('whoosh', 72.9, -16), C('flex', 73.3, -16), C('whoosh', 74.7, -17),
  C('ideia', 74.76, -15), C('ideia', 75.47, -15, pitch=1.12), C('ideia', 76.95, -15, pitch=1.25),
  C('whoosh', 78.15, -17), C('contador', 78.2, -18), C('whoosh', 79.85, -16),
  C('praia', 79.87, -21, dur=2.0, fin=0.2, fout=0.6), C('expirar', 80.4, -16),
  # J — CTA
  C('pino-pop', 81.75, -13), C('whoosh', 84.05, -15), C('sinal', 85.2, -14), C('impacto', 86.3, -16),
]
