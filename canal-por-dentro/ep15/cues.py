def C(f, t, peak, **k):
    d = {'f': f + '.mp3', 't': t, 'peak': peak}; d.update(k); return d
cues = [
  # CAMAS
  C('alegre', 0.0, -24, dur=2.55, fout=0.2), C('tensao', 2.6, -21, dur=1.7, fin=0.05, fout=0.2), C('detetive', 6.7, -20, dur=6.1, fin=0.1, fout=0.4), C('detetive', 12.9, -20, dur=8.0, fin=0.2, fout=0.4), C('detetive', 20.9, -20, dur=5.9, fin=0.2, fout=0.4),
  C('detetive', 26.85, -20, dur=4.7, fin=0.2, fout=0.3), C('tensao', 31.6, -20, dur=3.3, fin=0.1, fout=0.3), C('detetive', 39.0, -20, dur=5.1, fin=0.2, fout=0.1), C('alegre', 44.9, -22, dur=7.4, fin=0.2, fout=0.4), C('tensao', 52.4, -21, dur=5.1, fin=0.2, fout=0.4), C('alegre', 57.7, -22, dur=5.0, fin=0.2, fout=0.05),
  # GANCHO: martelinhos na cabeça
  C('martelinhos', 0.0, -15, dur=2.55, fout=0.1), C('impacto', 0.02, -15, dur=0.5, fout=0.2), C('pop', 1.76, -13), C('plunk', 2.05, -15, pitch=0.8), C('boom', 2.62, -13), C('susto', 2.65, -19, dur=1.0, fout=0.4)] + [C('pop', 2.72 + i * 0.12, -16, pitch=0.8 + i * 0.15) for i in range(4)] + [
  # DETETIVE
  C('pino-pop', 4.3, -10), C('ding', 4.85, -16), C('whoosh', 6.7, -15), C('ding', 7.45, -16, pitch=0.8), C('whoosh', 8.18, -15), C('pop', 8.28, -11), C('water', 8.95, -17, dur=0.7, fout=0.2), C('pop', 8.94, -12, pitch=1.2), C('pop', 10.1, -11, pitch=1.4), C('riser', 11.7, -18, dur=1.2),
  # RIM
  C('whoosh', 12.88, -14), C('carimbo', 13.05, -10), C('whoosh', 14.85, -16), C('click', 15.68, -6), C('zap', 15.72, -16, dur=0.6, fout=0.2), C('buzzer', 15.85, -18, dur=0.4, fout=0.1), C('whoosh', 17.64, -15), C('torneira', 17.9, -10, dur=1.75, fout=0.1),
  C('ding', 18.1, -16), C('ding', 18.55, -16, pitch=1.15), C('ding', 19.07, -16, pitch=1.3), C('travou', 19.66, -13, dur=0.5, fout=0.2), C('sizzle', 19.9, -20, dur=0.9, fin=0.1, fout=0.3), C('pop', 20.3, -13, pitch=0.8),
  # ESTÔMAGO
  C('whoosh', 20.86, -14), C('carimbo', 21.05, -10), C('barriga', 22.2, -18, dur=1.2, fout=0.3), C('whoosh', 23.26, -14), C('ferver', 23.4, -17, dur=2.3, fout=0.3), C('riser', 24.75, -19, dur=0.9), C('whoosh', 25.64, -15), C('tontura', 25.72, -16, dur=1.1, fout=0.3), C('barriga', 25.9, -14, dur=0.9, fout=0.3),
  # FÍGADO E MONSTRINHO
  C('whoosh', 26.8, -14), C('carimbo', 27.0, -10), C('whoosh', 29.14, -15)] + [C('carimbo', h - 0.05, -9, pitch=1 + i * 0.05) for i, h in enumerate((29.62, 30.12, 30.62, 31.12))] + [C('pop', h + 0.04, -14, pitch=0.8 + i * 0.12) for i, h in enumerate((29.62, 30.12, 30.62, 31.12))] + [
  C('boom', 31.62, -12), C('monstrinho', 31.95, -13, dur=1.0, fout=0.2), C('impacto', 33.5, -13, dur=0.6, fout=0.3), C('alarme', 33.6, -21, dur=1.35, fout=0.2), C('martelinhos', 33.55, -19, dur=1.4, fout=0.2), C('monstrinho', 34.55, -16, pitch=1.3, dur=0.5, fout=0.2),
  # SONO
  C('whoosh', 34.96, -15), C('ronco', 35.0, -16, dur=1.15, fout=0.05), C('susto', 36.18, -15, dur=0.7, fout=0.3), C('whoosh', 36.8, -16)] + [C('tesoura', 37.3 + i * 0.44, -13, dur=0.4, fout=0.1) for i in range(4)] + [C('suspiro', 38.6, -20, dur=0.6, fout=0.2),
  # TODOS JUNTOS E TESTE
  C('whoosh', 38.98, -14), C('boom', 39.94, -12), C('sting', 39.98, -18, dur=0.6, fout=0.3), C('whoosh', 40.5, -15)] + [C('contador', 41.9 + i * 0.77, -14, pitch=1 + i * 0.12) for i in range(3)] + [
  C('buzzer', 44.18, -12, dur=0.5, fout=0.15), C('impacto', 44.2, -13, dur=0.5, fout=0.2), C('whoosh', 44.8, -15), C('martelinhos', 44.9, -20, dur=1.2, fout=0.1), C('ding', 45.25, -16, pitch=1.4), C('water', 46.12, -13, dur=1.4, fin=0.05, fout=0.15), C('whoosh', 47.52, -15), C('tick', 47.7, -16, dur=1.5, fout=0.2), C('martelinhos', 48.65, -17, dur=0.7, fout=0.1),
  # CURA
  C('magia', 49.4, -15, dur=1.2, fout=0.4), C('tick', 49.6, -19, dur=1.0, fout=0.2), C('ideia', 50.2, -14), C('whoosh', 50.66, -16), C('gota', 51.1, -11), C('sparkle', 51.4, -17, dur=0.9, fout=0.4),
  # ALERTA
  C('whoosh', 52.36, -14), C('pop', 53.0, -14), C('plunk', 53.85, -14, pitch=0.8), C('heartbeat', 53.9, -14, dur=1.6, fout=0.2), C('buzzer', 54.75, -20, dur=0.35, fout=0.1), C('whoosh', 55.5, -15), C('pop', 55.7, -14), C('buzzer', 56.7, -12, dur=0.6, fout=0.2), C('impacto', 56.72, -13, dur=0.5, fout=0.2),
  # FECHO E LOOP
  C('whoosh', 57.62, -15), C('ferver', 58.0, -23, dur=1.4, fout=0.4), C('ideia', 60.36, -13), C('pop', 60.36, -12), C('whoosh', 60.76, -16), C('martelinhos', 60.85, -18, dur=1.85, fout=0.02), C('riser', 61.4, -20, dur=1.3, fout=0.04)]
# cena nova (o Pino entra junto com a cerveja): tudo depois dela anda 4,75 s
for c in cues:
    if c['t'] >= 6.6: c['t'] = round(c['t'] + 4.75, 3)
cues += [C('detetive', 4.3, -21, dur=5.3, fin=0.1, fout=0.2), C('whoosh', 5.76, -15), C('ferver', 5.9, -19, dur=2.4, fout=0.3), C('riser', 6.2, -18, dur=0.9), C('plunk', 7.12, -8), C('water', 7.15, -14, dur=0.8, fout=0.3), C('whoosh', 8.4, -15),
  C('refill', 8.6, -13, dur=1.0, fout=0.2), C('suck', 9.3, -15, dur=0.45, fout=0.1), C('engolir', 9.68, -7), C('dive', 10.05, -13, dur=1.4, fout=0.15), C('gurgle', 10.2, -17, dur=1.2, fout=0.2), C('plunk', 11.47, -10, pitch=0.85), C('water', 11.5, -15, dur=0.8, fout=0.3)]
