def C(f, t, peak, **k):
    d = {'f': f + '.mp3', 't': t, 'peak': peak}; d.update(k); return d
cues = [
  C('trilha', 0, -11.5),  # música do começo ao fim (tools/ep19_musica.py); o POP! da melodia cai em 41,9 s
  # GANCHO
  C('sizzle', 0, -24, dur=2.2, fout=0.3), C('susto', 0.02, -20, dur=0.6, fout=0.3), C('plunk', 0.35, -20), C('plunk', 0.75, -21, pitch=1.2), C('pop', 0.98, -12), C('pop', 1.12, -16, pitch=1.3), C('whoosh', 2.06, -16), C('coracao', 2.2, -20, dur=2.4, fout=0.3), C('riser', 3.5, -21, dur=1.2),
  # APRESENTAÇÃO E TORCIDA
  C('pino-pop', 4.84, -11), C('sparkle', 5.0, -19, dur=0.8, fout=0.3), C('whoosh', 7.38, -16), C('pop', 7.52, -14), C('click', 8.08, -9), C('seguir', 8.1, -9), C('whoosh', 8.56, -16), C('festa', 9.1, -15, dur=1.0, fin=0.05, fout=0.3),
  # TESTE 1
  C('ding', 10.05, -15), C('passos', 10.25, -14, dur=0.8, fout=0.1, pitch=1.4), C('impacto', 11.02, -16, dur=0.4, fout=0.2), C('entalou', 11.1, -17, dur=0.9, fout=0.15), C('boom', 12.06, -11), C('buzzer', 12.5, -17, dur=0.5, fout=0.1)] + [C('tick', 12.6 + i * 0.16, -20, dur=0.12, pitch=1.5) for i in range(4)] + [
  C('plunk', 13.3, -13, pitch=0.8), C('plunk', 13.5, -14, pitch=0.8), C('whoosh', 14.46, -16), C('ferver', 14.5, -21, dur=1.4, fout=0.2), C('vapor', 14.95, -13, dur=1.0, fout=0.2), C('whoosh', 15.92, -16), C('pop', 16.02, -14), C('click', 16.63, -9), C('seguir', 16.65, -9), C('powerup', 16.75, -14, dur=0.9, fout=0.2),
  # TESTE 2
  C('ding', 17.65, -15, pitch=1.1), C('passos', 17.7, -20, dur=1.9, fout=0.3), C('susto', 19.95, -17, dur=0.6, fout=0.3), C('gota', 20.0, -9), C('sparkle', 20.72, -17, dur=0.9, fout=0.4), C('whoosh', 21.62, -17), C('gota', 21.8, -11, pitch=1.3), C('fogo', 22.92, -15, dur=1.6, fout=0.3), C('ferver', 23.0, -18, dur=1.2, fout=0.2), C('vapor', 24.06, -8, dur=0.9, fout=0.3), C('whoosh', 24.46, -14)] + [C('bexiga', 24.6 + i * 0.36, -18, dur=0.25, fout=0.08, pitch=1.1 + i * 0.12) for i in range(4)] + [
  # PIORA
  C('fogo', 26.08, -16, dur=1.9, fout=0.3), C('alarme', 26.2, -23, dur=1.0, fout=0.2), C('boom', 27.32, -11), C('sizzle', 27.4, -18, dur=1.3, fout=0.3), C('whoosh', 28.66, -16), C('geleia', 28.75, -12, dur=1.7, fout=0.3), C('gurgle', 29.5, -18, dur=1.0, fout=0.3), C('whoosh', 30.44, -16), C('riser', 30.7, -15, dur=1.4), C('alarme', 31.45, -18, dur=1.4, fout=0.2), C('vapor', 31.6, -19, dur=1.3, fout=0.3),
  # SEGREDO E CONTAGEM
  C('whoosh', 32.96, -15), C('ding', 33.12, -15, pitch=0.8), C('magia', 34.1, -21, dur=1.2, fout=0.4), C('rasgo', 35.8, -12, dur=1.0, fout=0.2), C('zap', 36.4, -20, dur=0.4, fout=0.2), C('pop', 36.92, -14), C('click', 37.63, -9), C('seguir', 37.65, -9), C('coracao', 37.8, -18, dur=1.2, fout=0.2),
  C('boom', 38.98, -14), C('boom', 40.02, -13, pitch=1.12), C('boom', 41.06, -12, pitch=1.25), C('riser', 40.5, -16, dur=1.35),
  # POU!
  C('pop', 41.72, -13, pitch=0.7), C('explodir', 42.12, -5, dur=1.8, fout=0.5), C('estouro', 42.12, -9), C('estourando', 42.25, -10, dur=2.0, fout=0.3), C('gritos', 42.4, -17, dur=1.5, fin=0.05, fout=0.4), C('whoosh', 43.0, -14), C('estourando', 43.2, -17, dur=1.4, fout=0.4),
  # PIPOCA
  C('vapor', 44.2, -15, dur=1.0, fout=0.3), C('encher', 45.45, -13, dur=1.4, fout=0.2), C('ding', 46.45, -14, pitch=1.2), C('festa', 47.12, -15, dur=1.2, fout=0.3), C('estourando', 47.15, -19, dur=1.0, fout=0.3)] + [C('plunk', 48.3 + i * 0.27, -16, pitch=1 + (i % 3) * 0.2) for i in range(6)] + [
  C('suck', 50.15, -14, dur=0.5, fout=0.1, pitch=1.2), C('pop', 50.45, -12), C('halter', 51.18, -8, dur=0.8, fout=0.3), C('dive', 51.25, -17, dur=0.6, fout=0.2, pitch=1.3),
  # O MILHO QUE NÃO ESTOURA
  C('suspiro', 52.3, -17, dur=1.2, fout=0.3), C('whoosh', 53.62, -16), C('buzzer', 54.5, -18, dur=0.35, fout=0.1), C('pop', 53.76, -15), C('whoosh', 54.86, -17), C('sparkle', 55.0, -18, dur=0.8, fout=0.3), C('whoosh', 56.02, -16), C('pop', 56.9, -13, pitch=1.4), C('vapor', 57.1, -15, dur=1.4, fout=0.3), C('murchar', 57.6, -19, dur=0.9, fout=0.3),
  # DOCE OU SALGADA, SEGUIR E RECOMEÇO
  C('whoosh', 58.56, -15), C('pop', 59.55, -11), C('pop', 60.0, -11, pitch=1.25), C('festa', 60.8, -16, dur=1.4, fout=0.3), C('pop', 60.92, -14), C('click', 61.58, -9), C('seguir', 61.6, -8), C('whoosh', 62.28, -14), C('dive', 62.45, -12, dur=0.75, fout=0.1, pitch=1.2), C('plunk', 63.85, -9), C('sizzle', 63.8, -20, dur=1.28, fout=0.02)]
