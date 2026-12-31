"""EP. 28 — "Na Gruta do Rei da Montanha" (Grieg, 1875), "Can-Can" (Offenbach, 1858), "Guilherme Tell" (Rossini, 1829) e "The Entertainer" (Joplin, 1902). Domínio público, arranjo próprio.
Uso (na pasta canal-por-dentro): PYTHONPATH=tools python3 ep28/musica.py ep28/sfx/trilha.mp3"""
import sys; from banda import *
toca(0, 3.75, 'pressa', REI, 0, 6, 3, 1.2); toca(3.82, 7.2, 'groove', ENT, 0, 6); toca(7.3, 8.8, 'espiao', CAN, 0, 2, 3); toca(8.9, 10.95, 'groove', CAN, 0, 3); toca(11.0, 14.4, 'espiao', CAN, 3, 8, 5); batida(14.56, .5)
toca(15.45, 17.4, 'espiao', REI, 0, 3); toca(17.5, 20.35, 'pressa', REI, 0, 5, 2, 1.2); toca(20.45, 23.9, 'groove', ENT, 0, 5); toca(23.98, 26.1, 'pressa', CAN, 0, 5, 2); toca(26.2, 29.3, 'espiao', CAN, 0, 4, 2); toca(29.4, 31.3, 'groove', ENT, 4, 7); toca(31.4, 33.65, 'festa', CAN, 4, 8, 2)
toca(33.75, 36.1, 'pressa', REI, 0, 5, 3, 1.3); errou(36.3); toca(36.9, 39.25, 'espiao', REI, 0, 3, -5); toca(39.35, 41.55, 'espiao', REI, 4, 6, -7); toca(41.65, 44.45, 'pressa', REI, 0, 6, 0, 1.3); toca(44.52, 45.65, 'pressa', TELL, 0, 3, 2)
toca(45.75, 48.15, 'espiao', REI, 0, 4, -4); toca(48.25, 51.6, 'groove', ENT, 0, 5); toca(51.7, 54.4, 'groove', CAN, 4, 8, 2); toca(54.55, 56.5, 'pressa', REI, 0, 5, 0, 1.4); subida(54.5, 56.55, 50, 80, .08); rufo(55.1, 56.55, .16); batida(57.15)
toca(57.9, 60.1, 'groove', ENT, 0, 3, -3); toca(60.2, 61.5, 'espiao', ENT, 4, 6, -3); toca(61.6, 64.3, 'festa', ENT, 5, 9); toca(64.4, 66.2, 'espiao', REI, 0, 3, -3); toca(66.27, 67.65, 'pressa', REI, 0, 2, 3, 1.2)
grava(sys.argv[1], 67.7)
