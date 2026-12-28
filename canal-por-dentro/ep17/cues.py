import random
cues = [
  # CAMAS
  C('tensao', 0, -21, dur=5.0, fin=.1, fout=.3), C('vento', 0, -27, dur=5, fin=.2, fout=.5), C('funky', 5.02, -22, dur=6.5, fin=.1, fout=.3), C('tensao', 11.5, -22, dur=5.5, fin=.1, fout=.4),
  C('detetive', 17.0, -20, dur=7.6, fin=.1, fout=.2), C('detetive', 24.5, -20, dur=7.2, fin=.1, fout=.2), C('tensao', 31.7, -24, dur=2.2, fin=.1, fout=.2), C('detetive', 33.9, -21, dur=2.4, fin=.1, fout=.1),
  C('bateria', 36.3, -11, dur=4.1, fin=.02, fout=.15), C('tensao', 36.3, -14, dur=5.3, fin=.05, fout=.2), C('tensao', 41.6, -19, dur=8.7, fin=.1, fout=.3), C('vento', 50.3, -22, dur=3.2, fin=.2, fout=.3),
  C('tensao', 56.7, -20, dur=4.3, fin=.1, fout=.3), C('alegre', 61.0, -14, dur=3.0, fin=.05, fout=.2), C('calma', 64.0, -20, dur=3.2, fin=.1, fout=.4), C('tensao', 67.1, -23, dur=2.7, fin=.2, fout=.02),
  # GANCHO
  C('tela', .05, -20, dur=.8, fout=.3), C('apagao', 2.35, -10, dur=1.3, fout=.2)] + [C('click', 2.62 + i * .17, -13, pitch=1 - i * .08) for i in range(5)] + [C('heartbeat', 3.62, -11, dur=1.4, fout=.1),
  # CIDADE E LIXO
  C('whoosh', 4.95, -13), C('sparkle', 5.1, -18, dur=1.2, fout=.4), C('whoosh', 7.4, -16), C('obra', 7.5, -20, dur=2.0, fout=.2)] + [C('plunk', 8.86 + i * .16, -11, pitch=1.1 - i * .06) for i in range(5)] + [C('pop', 9.6 + i * .17, -16, pitch=.7 + (i % 4) * .1) for i in range(8)] + [C('suspiro', 10.5, -14, dur=.9, fout=.2),
  # CHEFE E REGRA
  C('impacto', 11.55, -8), C('luz', 11.6, -15, dur=1, fout=.4), C('whoosh', 13.15, -16), C('ding', 13.8, -16, pitch=.8), C('whoosh', 14.55, -18), C('sparkle', 16.05, -18, dur=.6, fout=.2),
  # 00:00
  C('sinos', 16.95, -17, dur=1.6, fout=.6), C('martelinhos', 17.98, -13, dur=.6, fout=.1), C('whoosh', 18.85, -16), C('ding', 19.1, -16, pitch=1.3), C('ding', 19.5, -17, pitch=1.4),
  # 02:00
  C('tick', 20.0, -14, dur=.9, fout=.1), C('impacto', 21.12, -4), C('refill', 21.3, -19, dur=.8, fout=.2), C('buzzer', 22.1, -19, dur=.35, fout=.05), C('buzzer', 22.65, -19, dur=.35, fout=.05), C('buzzer', 23.15, -19, dur=.3, fout=.05), C('whoosh', 23.3, -11), C('plunk', 23.7, -10, pitch=.7),
  # 04:00
  C('tick', 24.5, -14, dur=.7, fout=.1), C('barriga', 24.6, -11, dur=1.1, fout=.2), C('monstrinho', 25.75, -9, dur=1.2, fout=.2, pitch=.8), C('whoosh', 27.0, -16), C('pop', 27.2, -13), C('whoosh', 27.8, -11, pitch=1.2),
  # 06:00
  C('tick', 28.35, -14, dur=.7, fout=.1), C('ronco', 28.5, -18, dur=1.1, fout=.2), C('alarme', 29.95, -12, dur=1.75, fout=.1), C('gritos', 30.0, -19, dur=1.6, fout=.1), C('whoosh', 31.7, -15), C('choro', 32.45, -14, dur=1.45, fout=.2),
  C('contador', 33.95, -18, dur=1.2, fout=.1), C('ding', 35.2, -14),
  # LUTA
  C('gurgle', 36.35, -9, dur=1.5, fout=.2), C('riser', 36.4, -11, dur=1.3), C('impacto', 37.7, -5), C('monstrinho', 37.75, -6, dur=.9, fout=.2, pitch=.6), C('whoosh', 38.25, -8), C('riser', 38.2, -9, dur=.85), C('whoosh', 38.85, -4), C('impacto', 39.05, -3), C('estouro', 39.35, -4), C('zap', 39.37, -12, dur=.7, fout=.3), C('suspiro', 39.8, -12, dur=.6, fout=.2), C('boom', 40.55, -4), C('monstrinho', 40.6, -5, dur=1.0, fout=.2, pitch=.5), C('drone', 40.4, -12, dur=1.4, fin=.05, fout=.2),
  # 24 HORAS E APAGÃO
  C('sting', 41.62, -14, dur=1.1, fout=.4), C('tontura', 42.8, -13, dur=1.9, fout=.3), C('passos', 43.0, -17, dur=1.9, fout=.2), C('latido', 44.7, -22), C('boom', 46.0, -11)] + [C('apagar', t, -9 if t < 48.8 else -18, dur=.9, fout=.3, pitch=1 - i * .07) for i, t in enumerate((47.58, 48.08, 48.48, 48.93, 49.33))] + [C('passos', 48.9, -23, dur=1.3, fout=.1), C('apagao', 49.95, -8, dur=1.0, fout=.3),
  C('heartbeat', 50.35, -8, dur=3.0, fout=.1), C('click', 52.42, -9, pitch=.7),
  # VOLANTE
  C('rasante', 54.3, -9, dur=2.4, fin=1.0, fout=.02), C('riser', 55.2, -10, dur=1.5), C('impacto', 56.72, -6),
  # ARMA
  C('whoosh', 58.78, -16), C('estouro', 59.34, -8), C('whoosh', 59.4, -9), C('whoosh', 60.02, -18), C('click', 60.67, -5),
  # FAXINA
  C('abrir', 61.1, -9, dur=1.0, fout=.2), C('passos', 61.4, -11, dur=1.2, fout=.1), C('water', 62.6, -8, dur=1.45, fin=.05, fout=.25), C('whoosh', 62.62, -7), C('sparkle', 63.1, -12, dur=.9, fout=.3),
  # FINAL
  C('ronco', 64.1, -20, dur=1.0, fout=.3), C('powerup', 65.3, -20, dur=1.5, fout=.3), C('festa', 66.65, -20, dur=1.1, fout=.2), C('whoosh', 67.1, -16), C('pop', 67.5, -13), C('tela', 68.7, -17, dur=.9, fout=.1)]
