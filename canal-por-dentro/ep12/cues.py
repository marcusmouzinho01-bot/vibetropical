def C(f, t, peak, **k):
    d = {'f': f + '.mp3', 't': t, 'peak': peak}; d.update(k); return d
cues = [
  # CAMAS: tensão grave na parte do medo, caixinha alegre nas dicas, canção de ninar no fim
  C('alegre', 3.95, -21, dur=9.9, fin=0.2, fout=0.8), C('tensao', 17.5, -19, dur=12.5, fin=0.4, fout=0.6), C('alegre', 30.15, -20, dur=12.3, fin=0.2, fout=0.9), C('carinho', 42.6, -15, dur=9.0, fin=0.4, fout=1.0),
  # GANCHO: festa × medo
  C('fogos', 0.0, -8, dur=1.75, fout=0.1), C('estouro', 0.25, -11), C('estouro', 0.7, -12, pitch=1.2), C('estouro', 1.15, -11, pitch=0.9),
  C('whoosh', 1.7, -15, pitch=0.7), C('estouro', 1.78, -17, pitch=0.6), C('choro', 2.2, -13, fin=0.1, dur=1.75, fout=0.1), C('estouro', 2.6, -21, pitch=0.6), C('estouro', 3.3, -21, pitch=0.6), C('heartbeat', 1.9, -22, dur=1.9, fout=0.2),
  # PINO E PAÇOCA
  C('pino-pop', 3.84, -9), C('whoosh', 5.65, -17), C('latido', 6.1, -9), C('pop', 6.12, -15), C('pop', 7.4, -14, pitch=1.3), C('riser', 7.5, -17, dur=1.15), C('zoom', 8.0, -12),
  # OUVIDO
  C('whoosh', 8.62, -11), C('vibrar', 8.8, -23, dur=3.2, fin=0.2, fout=0.4), C('pop', 9.9, -13), C('pop', 10.35, -12, pitch=1.4), C('ding', 10.8, -13),
  C('whoosh', 12.18, -14), C('sparkle', 12.5, -15), C('ding', 12.9, -13, pitch=1.2),
  # ROJÃO
  C('assobio', 14.0, -12, fin=0.05), C('riser', 14.1, -17, dur=1.2), C('estouro', 15.32, -4), C('rojao', 15.32, -7), C('boom', 15.33, -7), C('vibrar', 15.5, -13, dur=1.9, fin=0.1, fout=0.4),
  C('whoosh', 17.52, -14), C('trovao', 18.14, -4, dur=2.2, fout=0.9), C('susto', 18.2, -12),
  # CORPO EM ALARME
  C('whoosh', 19.26, -14), C('neuronios', 19.4, -18, dur=1.2, fout=0.2), C('alarme', 20.55, -13, dur=0.95, fout=0.1), C('impacto', 20.66, -10),
  C('heartbeat', 21.42, -7, dur=2.3, fout=0.2, pitch=1.35), C('vibrar', 22.66, -13, dur=1.1, fin=0.05, fout=0.1, pitch=0.8), C('patas', 23.76, -7, dur=1.5, fout=0.2), C('estouro', 23.9, -12, pitch=0.7), C('estouro', 24.5, -12, pitch=0.7), C('whoosh', 24.0, -14),
  # ANO NOVO × NÃO SABE
  C('fogos', 25.22, -21, dur=2.4, fout=0.2), C('pop', 26.9, -17), C('sting', 27.3, -20),
  C('estouro', 27.8, -11, pitch=0.6), C('estouro', 28.7, -11, pitch=0.6), C('estouro', 29.4, -11, pitch=0.6), C('choro', 26.9, -11), *[C('pop', 27.95 + i * 0.2, -17, pitch=0.8 + i * 0.07) for i in range(6)],
  # DICAS
  C('ideia', 30.12, -13), C('pop', 30.3, -13), C('click', 30.7, -14),
  C('ding', 31.56, -12), C('pop', 31.62, -13, pitch=0.8), C('patas', 32.3, -13, dur=0.9, fout=0.2), C('pop', 33.4, -15, pitch=1.2),
  C('ding', 34.28, -12, pitch=1.06), C('estouro', 34.4, -15, pitch=0.6), C('estouro', 35.0, -16, pitch=0.6), C('whoosh', 35.25, -12, pitch=0.8), C('click', 36.05, -12), C('carinho', 36.1, -11, dur=0.95, fout=0.15, pitch=1.5),
  C('ding', 37.08, -12, pitch=1.12), C('whoosh', 37.95, -15), C('sparkle', 38.05, -11), C('estouro', 39.35, -9, pitch=0.8), C('patas', 39.3, -8, dur=1.5, fout=0.2), C('estouro', 40.1, -12, pitch=0.8),
  C('ding', 40.92, -11, pitch=1.19), C('sparkle', 41.9, -15),
  # EMOÇÃO + CTA
  C('estouro', 43.2, -21, pitch=0.5), C('magia', 45.0, -16, dur=1.6, fout=0.5), C('whoosh', 46.46, -16), C('pop', 46.9, -12), C('pop', 48.6, -12, pitch=1.2), C('latido', 50.65, -7), C('sparkle', 50.9, -14),
]
