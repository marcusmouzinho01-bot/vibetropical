"""EP. 24 — "The Entertainer" (Joplin, 1902), "Can-Can" (Offenbach, 1858), "Guilherme Tell" (Rossini, 1829) e "Na Gruta do Rei da Montanha" (Grieg, 1875). Domínio público, arranjo próprio.
Uso (na pasta canal-por-dentro): PYTHONPATH=tools python3 ep24/musica.py ep24/sfx/trilha.mp3"""
import sys; from banda import *
toca(0, 2.2, 'pressa', TELL, 0, 3); toca(2.26, 3.0, 'festa', ENT, 14, 16, 2); toca(3.08, 4.55, 'espiao', REI, 0, 2, -3); toca(4.64, 10.9, 'groove', ENT, 0, 10); toca(11.0, 13.0, 'festa', CAN, 0, 3); toca(13.1, 16.65, 'groove', ENT, 4, 9, 2); errou(16.85); toca(17.8, 18.5, 'espiao', REI, 0, 1, -4)
toca(18.62, 22.2, 'espiao', REI, 0, 6); errou(22.35); toca(22.7, 24.0, 'espiao', ENT, 8, 10); toca(24.08, 25.8, 'pressa', TELL, 0, 3, 2, 1.2); toca(25.84, 27.1, 'espiao', REI, 5, 7); toca(27.15, 28.8, 'pressa', TELL, 4, 7, 2, 1.2); toca(28.88, 31.8, 'espiao', REI, 0, 5, -3)
toca(32.2, 33.9, 'espiao', REI, 5, 8, -6); toca(33.98, 38.3, 'festa', ENT, 0, 7); toca(38.38, 40.9, 'espiao', REI, 0, 4, -4); toca(40.96, 44.4, 'festa', CAN, 0, 6); toca(44.5, 47.15, 'groove', TELL, 0, 5, 2); toca(47.24, 49.2, 'pressa', REI, 0, 4, 0, 1.4); subida(47.2, 49.3, 50, 80, .08); rufo(48, 49.3, .16); batida(49.36)
toca(49.4, 50.2, 'pressa', TELL, 0, 2, 3, 1.2); toca(50.24, 53.7, 'festa', TELL, 4, 10, 2); toca(53.78, 55.2, 'festa', CAN, 0, 3, 4); toca(55.3, 58.1, 'groove', ENT, 0, 5); toca(58.14, 60.1, 'festa', ENT, 5, 9); toca(60.2, 61.7, 'espiao', CAN, 0, 2, -3); toca(61.8, 62.95, 'espiao', REI, 0, 2, -3); toca(63.0, 64.45, 'pressa', TELL, 0, 3)
grava(sys.argv[1], 64.5)
