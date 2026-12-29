def C(f, t, peak, **k):
    d = {'f': f + '.mp3', 't': t, 'peak': peak}; d.update(k); return d
cues = [
  C('trilha', 0, -11.5),  # música do começo ao fim (tools/ep20_musica.py)
  # GANCHO
  C('vento', 0, -15, dur=5.2, fout=0.2), C('susto', 0.02, -19, dur=0.6, fout=0.3)] + [C('whoosh', 0.35 + i * 0.6, -18, pitch=0.8) for i in range(3)] + [C('rasante', 2.1, -13, dur=1.6, fout=0.4), C('whoosh', 3.82, -14), C('riser', 4.0, -22, dur=1.2),
  # APRESENTAÇÃO
  C('pino-pop', 5.3, -11), C('sparkle', 5.45, -19, dur=0.8, fout=0.3), C('whoosh', 7.26, -16), C('pop', 7.45, -14), C('vento', 7.5, -22, dur=1.5, fout=0.3),
  # TESTE 1
  C('ding', 9.15, -14), C('encher', 9.9, -14, dur=1.0, fout=0.1), C('vento', 11.0, -10, dur=1.95, fin=0.05, fout=0.25, pitch=1.4), C('murchar', 12.2, -18, dur=0.7, fout=0.2), C('impacto', 13.3, -13, dur=0.4, fout=0.2), C('ofegante', 13.4, -19, dur=0.8, fout=0.2), C('whoosh', 14.16, -16), C('boom', 15.0, -12), C('ofegante', 15.95, -20, dur=1.1, fout=0.2),
  # TESTE 2
  C('ding', 17.2, -14, pitch=1.1), C('click', 18.93, -9), C('powerup', 19.0, -16, dur=0.8, fout=0.2), C('jato', 19.1, -19, dur=1.75, fin=0.15, fout=0.2), C('whoosh', 19.6, -16), C('contador', 20.9, -13, dur=1.4, fout=0.1), C('alarme', 21.45, -21, dur=1.0, fout=0.2), C('jato', 22.5, -22, dur=1.0, fout=0.3), C('click', 23.45, -10), C('suspiro', 23.5, -20, dur=0.5, fout=0.2),
  # TESTE 3
  C('ding', 23.92, -14, pitch=1.2), C('vento', 23.9, -13, dur=2.5, fout=0.3), C('latido', 25.3, -13, dur=0.8, fout=0.2), C('whoosh', 25.0, -15), C('whoosh', 26.38, -16), C('rasante', 27.35, -17, dur=1.3, fout=0.3), C('pop', 28.32, -13), C('vento', 28.74, -15, dur=1.95, fout=0.3)] + [C('whoosh', 29.2 + i * 0.42, -17, pitch=0.8 + i * 0.12) for i in range(4)] + [
  # PIORA E SEGREDO
  C('buzzer', 31.4, -17, dur=0.45, fout=0.1), C('plunk', 32.6, -15, pitch=0.8), C('buzzer', 33.1, -18, dur=0.35, fout=0.1), C('whoosh', 33.58, -17), C('ding', 33.78, -15, pitch=0.8), C('magia', 34.8, -20, dur=1.0, fout=0.4), C('whoosh', 35.4, -15), C('whoosh', 37.2, -14),
  # DENTRO DA CAIXA
  C('ima', 38.5, -14, dur=0.8, fout=0.3), C('vibrar', 37.4, -25, dur=3.8, fout=0.3), C('pop', 40.0, -14), C('zap', 41.4, -11), C('powerup', 41.42, -14, dur=1.2, fout=0.3), C('zap', 42.1, -15, pitch=1.2), C('luz', 42.4, -18, dur=0.9, fout=0.3),
  # TORRE, CABOS E CASA
  C('dive', 43.55, -13, dur=1.2, fout=0.3), C('whoosh', 44.92, -15), C('zap', 45.1, -18, pitch=1.3), C('rasante', 45.1, -19, dur=1.2, fout=0.3), C('click', 46.95, -9), C('ding', 46.98, -12, pitch=1.2), C('festa', 47.05, -15, dur=1.0, fin=0.05, fout=0.3)] + [C('pop', 47.08 + i * 0.08, -19, pitch=1 + i * 0.08) for i in range(6)] + [
  # DUAS VOLTAS
  C('vento', 48.0, -14, dur=1.0, fout=0.2), C('whoosh', 49.0, -13, pitch=0.8), C('pop', 49.02, -12), C('whoosh', 49.95, -13, pitch=0.9), C('pop', 49.92, -12, pitch=1.25), C('whoosh', 50.86, -16), C('ding', 51.52, -11), C('sparkle', 51.6, -17, dur=0.8, fout=0.3),
  # VENDAVAL E FREIO
  C('trovao', 52.72, -9, dur=1.8, fout=0.5), C('vento', 52.35, -11, dur=3.2, fout=0.3), C('trovao', 54.88, -15, dur=1.0, fout=0.4), C('catraca', 54.0, -16, dur=1.3, fout=0.3), C('suspiro', 56.35, -14, dur=0.8, fout=0.3), C('plunk', 57.02, -12),
  # COMENTAR, SEGUIR E RECOMEÇO
  C('pop', 57.72, -13), C('whoosh', 59.66, -16), C('pop', 59.82, -13), C('click', 60.43, -9), C('seguir', 60.45, -8), C('susto', 61.06, -15, dur=0.5, fout=0.2), C('vento', 61.3, -11, dur=2.3, fin=0.1, fout=0.02), C('whoosh', 61.6, -13), C('dive', 61.6, -15, dur=0.5, fout=0.1, pitch=1.3)]
