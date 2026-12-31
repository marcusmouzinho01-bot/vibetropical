"""EP. 27 — "Can-Can" (Offenbach, 1858), "Guilherme Tell" (Rossini, 1829), "The Entertainer" (Joplin, 1902) e "Na Gruta do Rei da Montanha" (Grieg, 1875). Domínio público, arranjo próprio.
Uso (na pasta canal-por-dentro): PYTHONPATH=tools python3 ep27/musica.py ep27/sfx/trilha.mp3"""
import sys; from banda import *
toca(0, 3.4, 'pressa', REI, 0, 5, 3, 1.2); toca(3.45, 4.9, 'festa', CAN, 0, 2, 2); toca(4.97, 9.0, 'groove', ENT, 0, 7); toca(9.08, 12.6, 'festa', CAN, 0, 5); toca(12.66, 14.95, 'festa', TELL, 0, 4, 2); toca(15.0, 17.8, 'espiao', REI, 0, 4)
toca(17.86, 19.7, 'groove', CAN, 0, 3); toca(19.76, 21.0, 'groove', CAN, 3, 5, 2); toca(21.06, 24.45, 'groove', CAN, 5, 10, 4); toca(24.52, 26.9, 'groove', ENT, 0, 4); toca(27.0, 29.0, 'festa', ENT, 4, 7, 3)
toca(29.06, 30.5, 'pressa', REI, 0, 3, 3); batida(30.95, .5); toca(31.0, 32.9, 'pressa', TELL, 0, 4, 4, 1.2); toca(33.0, 35.6, 'espiao', REI, 0, 4, -4); toca(35.7, 37.65, 'espiao', CAN, 0, 2, 3); toca(37.7, 39.1, 'pressa', TELL, 4, 7, 2)
toca(39.16, 41.5, 'groove', CAN, 4, 8, 2); toca(41.6, 43.9, 'pressa', REI, 0, 5, 0, 1.4); subida(41.6, 43.95, 50, 80, .08); rufo(42.4, 43.95, .16); batida(44.02)
toca(44.05, 47.05, 'festa', TELL, 0, 6, 3); toca(47.15, 49.95, 'espiao', CAN, 0, 4, 3); toca(50.05, 52.6, 'pressa', TELL, 0, 5, 2); toca(52.7, 56.35, 'groove', ENT, 0, 6); toca(56.45, 58.7, 'festa', ENT, 5, 9); toca(58.8, 61.05, 'espiao', REI, 0, 4, -3); toca(61.12, 62.35, 'pressa', REI, 0, 2, 3, 1.2)
grava(sys.argv[1], 62.4)
