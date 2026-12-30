"""EP. 23 — "Can-Can" (Offenbach, 1858) no tambor, "Na Gruta do Rei da Montanha" (Grieg, 1875) na investigação e "The Entertainer" (Joplin, 1902). Domínio público, arranjo próprio.
Uso (na pasta canal-por-dentro): PYTHONPATH=tools python3 ep23/musica.py ep23/sfx/trilha.mp3"""
import sys; from banda import *
toca(0, 2.85, 'pressa', CAN, 0, 5); toca(2.94, 4.9, 'espiao', REI, 0, 2, -3); toca(4.96, 11.6, 'groove', CAN, 0, 10); toca(11.66, 13.6, 'espiao', REI, 0, 3); toca(13.7, 16.1, 'pressa', REI, 0, 5); toca(16.14, 18.4, 'espiao', REI, 5, 8, -3); errou(18.5); toca(19.58, 21.8, 'espiao', REI, 8, 11)
toca(21.82, 26.3, 'groove', ENT, 0, 6, -3); toca(26.36, 27.8, 'festa', ENT, 14, 16); toca(27.86, 30.7, 'pressa', REI, 0, 6, 2); subida(28.5, 30.75, 72, 46, .09); toca(30.8, 33.5, 'espiao', ENT, 8, 12, -3); toca(33.58, 38.0, 'groove', ENT, 0, 6)
batida(38.14, .6); toca(38.4, 40.0, 'festa', CAN, 0, 3, 2); toca(40.04, 42.0, 'rei', REI, 0, 3); toca(42.1, 44.9, 'pressa', REI, 0, 6, 0, 1.3); toca(45.0, 48.4, 'espiao', REI, 0, 5, -4); toca(48.42, 51.7, 'festa', CAN, 0, 6); toca(51.76, 53.95, 'groove', CAN, 6, 9, 2)
toca(54.0, 56.3, 'pressa', REI, 0, 5, 0, 1.4); subida(54, 56.4, 50, 80, .08); rufo(54.9, 56.4, .16); batida(56.48); toca(56.6, 57.45, 'pressa', CAN, 0, 3, 3); toca(57.5, 58.8, 'espiao', CAN, 3, 5, -5); toca(58.9, 63.2, 'festa', CAN, 0, 8, 2); toca(63.32, 66.35, 'festa', ENT, 0, 5); toca(66.44, 69.2, 'espiao', REI, 0, 4, -3); toca(69.28, 71.35, 'pressa', CAN, 0, 4)
grava(sys.argv[1], 71.4)
