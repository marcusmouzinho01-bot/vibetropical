"""EP. 26 — "Guilherme Tell" (Rossini, 1829), "Can-Can" (Offenbach, 1858), "The Entertainer" (Joplin, 1902) e "Na Gruta do Rei da Montanha" (Grieg, 1875). Domínio público, arranjo próprio.
Uso (na pasta canal-por-dentro): PYTHONPATH=tools python3 ep26/musica.py ep26/sfx/trilha.mp3"""
import sys; from banda import *
toca(0, 2.25, 'pressa', CAN, 0, 4, 0, 1.2); toca(2.28, 3.5, 'espiao', REI, 0, 1); toca(3.55, 4.55, 'pressa', CAN, 0, 3, 4, 1.2); toca(4.64, 7.3, 'groove', ENT, 0, 5); toca(7.34, 8.6, 'espiao', REI, 0, 2); toca(8.66, 10.7, 'festa', CAN, 0, 3); toca(10.76, 12.15, 'pressa', REI, 0, 3); toca(12.2, 15.4, 'espiao', CAN, 0, 4, 3); toca(15.46, 17.0, 'festa', CAN, 4, 6, 3)
toca(17.06, 21.7, 'espiao', REI, 0, 7); batida(20.3, .35); toca(21.8, 23.75, 'groove', ENT, 0, 3); toca(23.8, 26.4, 'festa', TELL, 0, 5, 2); toca(26.46, 29.4, 'pressa', TELL, 4, 9, 2); batida(29.8, .5); toca(29.85, 33.3, 'festa', ENT, 0, 6); toca(33.4, 35.8, 'espiao', REI, 0, 3, -3); errou(37.0); toca(37.4, 38.95, 'espiao', REI, 3, 5, -5)
toca(39.0, 41.8, 'espiao', REI, 0, 4, -4); toca(41.84, 43.9, 'festa', CAN, 0, 4, 2); toca(43.94, 46.3, 'groove', CAN, 4, 8, 2); toca(46.34, 48.45, 'pressa', REI, 0, 4, 0, 1.4); subida(46.3, 48.5, 50, 80, .08); rufo(47.2, 48.5, .16); batida(48.56)
toca(48.6, 52.75, 'pressa', TELL, 0, 7, 3); toca(52.8, 54.55, 'festa', TELL, 7, 10, 3); toca(54.6, 57.75, 'groove', ENT, 0, 5); toca(57.82, 61.2, 'festa', ENT, 5, 10); toca(61.24, 63.8, 'espiao', REI, 0, 4, -3); toca(63.84, 65.75, 'pressa', CAN, 0, 4, 0, 1.2)
grava(sys.argv[1], 65.8)
