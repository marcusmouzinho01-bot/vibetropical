"""EP. 29 — "Can-Can" (Offenbach, 1858), "Guilherme Tell" (Rossini, 1829), "The Entertainer" (Joplin, 1902) e "Na Gruta do Rei da Montanha" (Grieg, 1875). Domínio público, arranjo próprio.
Uso (na pasta canal-por-dentro): PYTHONPATH=tools python3 ep29/musica.py ep29/sfx/trilha.mp3"""
import sys; from banda import *
toca(0, 4.85, 'pressa', TELL, 0, 9, 0, 1.2); toca(4.96, 9.4, 'groove', ENT, 0, 8); toca(9.5, 12.0, 'festa', CAN, 0, 4); toca(12.1, 16.3, 'groove', CAN, 4, 10, 2); toca(16.4, 20.35, 'festa', TELL, 8, 15, 2); toca(20.45, 22.75, 'groove', ENT, 0, 3, 2)
toca(22.86, 25.7, 'pressa', CAN, 0, 6, 0, 1.4); toca(25.78, 27.05, 'festa', CAN, 6, 8, 4); toca(27.15, 29.9, 'espiao', REI, 0, 4, -2); toca(30.0, 33.9, 'espiao', CAN, 0, 5, 3); toca(34.0, 36.0, 'espiao', REI, 0, 3); errou(36.1); toca(36.9, 40.15, 'espiao', REI, 4, 8, -5)
toca(40.25, 42.1, 'espiao', REI, 0, 3, -4); toca(42.15, 45.0, 'groove', ENT, 0, 4); toca(45.05, 46.85, 'festa', ENT, 4, 7, 2); toca(46.95, 49.55, 'groove', CAN, 4, 8, 2); toca(49.65, 52.15, 'pressa', REI, 0, 5, 0, 1.4); subida(49.6, 52.2, 50, 80, .08); rufo(50.4, 52.2, .16); batida(52.28)
toca(52.35, 57.35, 'festa', TELL, 0, 9, 3); toca(57.45, 61.75, 'groove', ENT, 0, 7); toca(61.85, 64.9, 'festa', CAN, 0, 6, 4); toca(65.0, 67.2, 'espiao', REI, 0, 3, -3); toca(67.27, 68.65, 'pressa', TELL, 0, 3, 0, 1.2)
grava(sys.argv[1], 68.7)
