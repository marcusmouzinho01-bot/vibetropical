cues = [
  # CAMAS
  C('fogo', 0, -20, dur=1.95, fin=.05, fout=.2), C('tensao', 0, -23, dur=3.9, fin=.1, fout=.3), C('funky', 4.16, -20, dur=7.4, fin=.1, fout=.3), C('tensao', 10.1, -20, dur=5.4, fin=.1, fout=.3),
  C('detetive', 15.5, -21, dur=5.2, fin=.1, fout=.2), C('alegre', 20.8, -23, dur=3.9, fin=.1, fout=.3), C('detetive', 24.8, -22, dur=6.3, fin=.1, fout=.2), C('bateria', 31.2, -21, dur=2.8, fin=.05, fout=.2), C('calma', 34.05, -24, dur=1.5, fin=.1, fout=.2),
  C('bateria', 37.4, -10, dur=4.0, fin=.02, fout=.1), C('fogo', 37.4, -13, dur=5.1, fin=.05, fout=.2), C('tensao', 37.4, -14, dur=5.1, fin=.05, fout=.2),
  C('tensao', 42.6, -20, dur=9.0, fin=.1, fout=.3), C('drone', 50.1, -20, dur=6.0, fin=.2, fout=.4), C('tensao', 57.9, -22, dur=3.8, fin=.1, fout=.2), C('alegre', 61.9, -14, dur=3.1, fin=.05, fout=.2), C('calma', 65.0, -21, dur=3.1, fin=.1, fout=.3), C('fogo', 68.2, -21, dur=.8, fin=.1, fout=.02),
  # GANCHO
  C('sizzle', .02, -15, dur=.8, fout=.2), C('whoosh', .84, -14), C('estouro', 1.05, -15, dur=.9, fout=.3), C('fogo', 2.0, -25, dur=1.6, fin=.1, fout=.2), C('sirene', 2.05, -20, dur=1.6, fin=.1, fout=.2), C('passos', 2.2, -22, dur=1.4, fout=.1),
  C('impacto', 4.16, -8), C('sting', 4.2, -20, dur=.6, fout=.3), C('whoosh', 4.84, -15), C('sparkle', 5.0, -20, dur=1.0, fout=.4),
  # 37 GRAUS
  C('whoosh', 6.84, -17), C('pop', 7.9, -14), C('ding', 8.15, -13), C('whoosh', 9.18, -18), C('riser', 10.3, -15, dur=1.4), C('estouro', 11.45, -16, dur=.5, fout=.2),
  # MEIO-DIA
  C('sinos', 11.98, -18, dur=1.0, fout=.4), C('sizzle', 12.7, -16, dur=1.4, fout=.3), C('monstrinho', 13.6, -17, dur=.55, fout=.2, pitch=.7), C('fogo', 14.18, -18, dur=1.3, fout=.2), C('passos', 14.2, -18, dur=1.2, fout=.1), C('monstrinho', 15.05, -14, dur=.5, fout=.2, pitch=1.2),
  # SANGUE
  C('porta', 16.02, -11, dur=1.0, fout=.3), C('impacto', 16.45, -11), C('whoosh', 17.32, -12), C('sangue', 17.4, -16, dur=1.7, fout=.2), C('rasante', 17.5, -21, dur=1.5, fin=.2, fout=.3), C('ferver', 19.3, -17, dur=1.4, fin=.1, fout=.3),
  # MANGUEIRA E SUOR
  C('torneira', 20.85, -18, dur=.5, fout=.1), C('jato', 21.33, -13, dur=1.05, fout=.15), C('sizzle', 21.5, -16, dur=.8, fout=.2)] + [C('jato', 22.36 + i * .1, -17, dur=1.0 - i * .1, fout=.15, pitch=.9 + i * .08) for i in range(4)] + [C('gota', 23.6 + i * .27, -12, pitch=1 + (i % 3) * .15) for i in range(4)] + [
  C('pop', 24.82, -12), C('ding', 25.25, -16, pitch=1.3), C('whoosh', 26.4, -15, pitch=1.3), C('plunk', 27.3, -11, pitch=.8), C('vapor', 27.7, -13, dur=1.0, fout=.3), C('sparkle', 27.9, -17, dur=.8, fout=.3), C('trovao', 28.95, -18, dur=1.4, fout=.4), C('murchar', 29.5, -16, dur=1.0, fout=.3), C('gota', 30.6, -13, pitch=.8),
  # CORAÇÃO
  C('heartbeat', 31.25, -9, dur=2.75, fout=.1, pitch=1.5), C('passos', 31.25, -15, dur=2.7, fout=.1, pitch=1.3), C('ofegante', 31.9, -17, dur=2.0, fout=.2), C('suspiro', 34.1, -14, dur=.9, fout=.2), C('contador', 35.65, -18, dur=.8, fout=.1), C('ding', 36.6, -14),
  # LUTA
  C('riser', 37.5, -9, dur=1.05), C('whoosh', 37.6, -9), C('impacto', 38.47, -4), C('monstrinho', 38.5, -5, dur=.75, fout=.2, pitch=.55), C('estouro', 38.47, -8, dur=.8, fout=.3), C('jato', 39.3, -5, dur=1.3, fout=.1), C('vapor', 39.45, -8, dur=1.1, fout=.2), C('impacto', 40.25, -3), C('zap', 40.27, -13, dur=.5, fout=.2), C('vapor', 40.58, -5, dur=1.0, fout=.4), C('boom', 40.58, -6, dur=1.0, fout=.4),
  C('gota', 41.85, -5), C('gota', 42.15, -8, pitch=.8), C('boom', 41.62, -5), C('monstrinho', 41.65, -6, dur=.9, fout=.2, pitch=.45),
  # TANQUE E SINAIS
  C('sting', 42.6, -15, dur=1.0, fout=.4), C('whoosh', 43.6, -17), C('gota', 44.65, -11), C('suck', 45.2, -13, dur=.8, fout=.1), C('sumir', 45.75, -16, dur=.5, fout=.2)] + [C('heartbeat', 46.22, -9, dur=.85, fout=.05, pitch=1.2), C('tontura', 47.05, -13, dur=.85, fout=.15), C('gurgle', 47.88, -11, dur=.6, fout=.1), C('alarme', 48.5, -15, dur=1.55, fout=.1), C('buzzer', 49.1, -19, dur=.4, fout=.05),
  # INSOLAÇÃO
  C('riser', 50.1, -14, dur=.55), C('impacto', 50.6, -9), C('fogo', 50.1, -18, dur=2.8, fout=.2), C('heartbeat', 51.56, -11, dur=1.35, fout=.1), C('tontura', 52.95, -17, dur=2.0, fout=.3), C('pop', 54.3, -13), C('geleia', 54.35, -16, dur=.7, fout=.1), C('impacto', 55.1, -8), C('sirene', 56.0, -17, dur=1.9, fin=.2, fout=.25), C('vibrar', 56.32, -14, dur=.9, fout=.1),
  # VIRADA
  C('impacto', 57.92, -8), C('powerup', 58.0, -20, dur=1.2, fout=.3), C('abrir', 59.72, -11, dur=.6, fout=.1), C('engolir', 60.42, -10, dur=.5, fout=.05), C('plunk', 61.0, -10), C('gota', 61.4, -13),
  # ÁGUA
  C('encher', 61.95, -7, dur=.9, fout=.1), C('whoosh', 62.8, -6), C('jato', 62.88, -4, dur=1.15, fout=.15, pitch=.8), C('vapor', 63.05, -8, dur=1.0, fout=.2), C('gritos', 63.1, -17, dur=.8, fout=.2, pitch=1.2), C('trovao', 63.95, -8, dur=1.3, fout=.5), C('chuva', 64.0, -10, dur=1.25, fout=.4),
  # FINAL
  C('chuva', 65.0, -26, dur=1.6, fout=.5), C('festa', 65.95, -20, dur=.8, fout=.2), C('sparkle', 65.1, -18, dur=1.0, fout=.4), C('heartbeat', 65.1, -19, dur=1.4, fout=.1), C('whoosh', 66.6, -16), C('refill', 66.95, -17, dur=.7, fout=.2), C('ding', 67.85, -14, pitch=1.2), C('sizzle', 68.2, -19, dur=.75, fout=.02)]
