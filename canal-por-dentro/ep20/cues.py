def C(f, t, peak, **k):
    d = {'f': f + '.mp3', 't': t, 'peak': peak}; d.update(k); return d
cues = [
  C('trilha', 0, -11.5),  # música do começo ao fim (tools/ep20_musica.py); o Can-Can entra na decolagem
  # GANCHO
  C('plunk', 0.02, -12), C('susto', 0.1, -20, dur=0.6, fout=0.3), C('plunk', 0.75, -16, pitch=1.2), C('monstrinho', 1.0, -20, dur=1.2, fout=0.3), C('whoosh', 2.56, -16), C('efervescente', 2.7, -20, dur=1.3, fout=0.3), C('whoosh', 3.98, -16), C('monstrinho', 4.1, -15, dur=1.1, fout=0.3),
  # APRESENTAÇÃO E PRIMEIRO PEDIDO
  C('pino-pop', 5.32, -11), C('sparkle', 5.5, -19, dur=0.8, fout=0.3), C('efervescente', 5.4, -24, dur=2.4, fout=0.4), C('whoosh', 8.36, -16), C('pop', 8.45, -14), C('click', 8.93, -9), C('seguir', 8.95, -9), C('click', 9.38, -9), C('seguir', 9.4, -9, pitch=1.2), C('whoosh', 10.16, -16), C('festa', 10.5, -15, dur=1.0, fin=0.05, fout=0.3),
  # TESTE 1
  C('ding', 11.55, -15), C('water', 11.7, -20, dur=0.9, fout=0.2), C('impacto', 12.6, -15, dur=0.4, fout=0.2), C('entalou', 12.7, -16, dur=0.9, fout=0.15), C('boom', 13.72, -11), C('buzzer', 13.95, -17, dur=0.5, fout=0.1), C('dive', 13.8, -17, dur=0.6, fout=0.2), C('whoosh', 14.46, -16)] + [C('bexiga', 14.7 + i * 0.42, -17, dur=0.28, fout=0.08, pitch=1.0 + i * 0.09) for i in range(6)] + [
  # TESTE 2
  C('ding', 17.35, -15, pitch=1.1), C('engolir', 18.2, -9, dur=1.1, fout=0.1), C('encher', 18.3, -16, dur=0.9, fout=0.1), C('arroto', 19.5, -6), C('pop', 19.56, -14), C('pop', 19.72, -15, pitch=1.15), C('pop', 19.88, -15, pitch=1.3), C('pop', 20.04, -16, pitch=1.45), C('whoosh', 21.16, -16), C('pop', 21.25, -13)] + [C('gota', 22.2 + i * 0.16, -15, pitch=1 + i * 0.12) for i in range(5)] + [C('sparkle', 22.5, -19, dur=0.8, fout=0.3),
  # PIORA
  C('alarme', 23.8, -21, dur=1.0, fout=0.2), C('parafusadeira', 24.3, -20, dur=0.6, fout=0.1), C('garrafa', 24.75, -8, dur=1.3, fout=0.4), C('dive', 26.05, -14, dur=0.7, fout=0.1), C('water', 26.72, -10, dur=0.8, fin=0.01, fout=0.4), C('boom', 26.74, -12), C('whoosh', 27.32, -16), C('sparkle', 27.75, -15, dur=0.9, fout=0.4), C('whoosh', 28.64, -16)] + [C('pop', 28.9 + i * 0.13, -18, pitch=1.2 + (i % 4) * 0.14) for i in range(7)] + [C('efervescente', 30.6, -14, dur=2.2, fin=0.3, fout=0.2), C('gurgle', 31.0, -16, dur=1.6, fout=0.3), C('riser', 31.5, -17, dur=1.4), C('boom', 33.5, -11), C('efervescente', 32.9, -12, dur=2.2, fout=0.2), C('gritos', 34.6, -20, dur=1.4, fin=0.05, fout=0.3),
  # SEGREDO E SEGUNDO PEDIDO
  C('whoosh', 36.08, -15), C('ding', 36.27, -15, pitch=0.8), C('magia', 37.0, -20, dur=1.2, fout=0.4), C('whoosh', 38.46, -15), C('water', 38.6, -16, dur=1.5, fout=0.3), C('powerup', 39.2, -16, dur=0.9, fout=0.2), C('pop', 40.25, -14), C('click', 40.7, -9), C('seguir', 40.72, -9), C('click', 41.13, -9), C('seguir', 41.15, -9, pitch=1.2), C('coracao', 41.6, -22, dur=1.0, fout=0.2),
  C('boom', 42.72, -19), C('boom', 43.4, -18, pitch=1.12), C('boom', 44.2, -17, pitch=1.25), C('efervescente', 42.8, -21, dur=2.2, fin=0.2, fout=0.05), C('riser', 43.7, -22, dur=1.35),
  # FOGO!
  C('explodir', 45.3, -7, dur=1.8, fout=0.5), C('geiser', 45.2, -5), C('rojao', 45.3, -11), C('gritos', 45.9, -16, dur=1.3, fin=0.05, fout=0.3), C('geiser', 48.4, -19, dur=3.6, fin=0.3, fout=0.4), C('whoosh', 49.08, -16), C('entalou', 49.2, -19, dur=0.8, fout=0.2), C('jato', 50.9, -15, dur=1.4, fout=0.3), C('rasante', 52.2, -13, dur=1.2, fout=0.3), C('festa', 52.6, -17, dur=0.9, fout=0.2),
  # BARRIGA
  C('whoosh', 53.42, -15), C('barriga', 53.6, -15, dur=1.6, fout=0.3), C('buzzer', 55.42, -14, dur=0.45, fout=0.1), C('boom', 55.4, -13), C('gurgle', 56.1, -17, dur=1.6, fout=0.3), C('whoosh', 57.8, -16), C('arroto', 59.0, -9, dur=0.75, fout=0.1), C('pop', 58.55, -15), C('pop', 58.7, -15, pitch=1.2), C('pop', 58.85, -16, pitch=1.4), C('ding', 59.6, -17, pitch=0.8),
  # COMENTÁRIO E RECOMEÇO
  C('whoosh', 60.78, -15)] + [C('pop', 61.0 + i * 0.22, -12, pitch=1 + i * 0.15) for i in range(4)] + [C('festa', 61.1, -18, dur=1.3, fout=0.3), C('whoosh', 63.61, -15), C('dive', 63.75, -12, dur=0.95, fout=0.1, pitch=1.1), C('plunk', 64.75, -9), C('plunk', 65.1, -15, pitch=1.2)]
