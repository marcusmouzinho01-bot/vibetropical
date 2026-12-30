"""EP. 22 — "Na Gruta do Rei da Montanha" (Grieg, 1875) para o espião, "The Entertainer" (Joplin, 1902) na horta e "Guilherme Tell" (Rossini, 1829) na corrida. Domínio público, arranjo próprio.
Uso (na pasta canal-por-dentro): PYTHONPATH=tools python3 ep22/musica.py ep22/sfx/trilha.mp3"""
import sys; from banda import *
toca(0, 2.8, 'pressa', REI, 0, 4, 0, 1.2); toca(2.82, 4.5, 'espiao', REI, 0, 3); batida(4.56, .5)
toca(5.38, 11.0, 'groove', REI, 0, 8, 3); toca(11.12, 14.3, 'espiao', REI, 0, 5); toca(14.35, 15.6, 'espiao', REI, 5, 7); errou(15.68); toca(16.4, 17.4, 'espiao', REI, 7, 8)
toca(17.42, 20.8, 'espiao', REI, 8, 13); toca(20.9, 22.0, 'festa', ENT, 14, 16); toca(22.14, 25.3, 'groove', ENT, 0, 4); toca(25.36, 29.0, 'groove', ENT, 4, 9); toca(29.05, 31.4, 'festa', ENT, 12, 15); toca(31.5, 35.3, 'espiao', ENT, 8, 13, -3)
toca(35.42, 38.4, 'rei', TELL, 0, 4, 0); toca(38.5, 41.6, 'festa', TELL, 0, 7, 0); batida(41.8, .6); toca(42.2, 43.5, 'rei', REI, 0, 2); toca(43.55, 45.2, 'espiao', REI, 0, 2, -4)
toca(45.28, 49.0, 'groove', ENT, 0, 5); toca(49.1, 50.3, 'espiao', REI, 0, 2); errou(50.34); toca(51.06, 53.2, 'espiao', REI, 0, 3, -4); toca(53.25, 56.1, 'groove', ENT, 8, 12, 2); toca(56.24, 58.4, 'groove', ENT, 0, 3, 2)
toca(58.52, 60.6, 'pressa', REI, 0, 5, 0, 1.4); subida(58.5, 60.6, 52, 80, .08); rufo(59.2, 60.6, .16); batida(60.68); toca(60.9, 61.6, 'pressa', TELL, 0, 2); subida(61.7, 63.0, 50, 66, .07); rufo(61.8, 63.0, .12)
toca(63.1, 65.7, 'festa', TELL, 0, 6, 2); toca(65.7, 70.0, 'festa', ENT, 0, 8); toca(70.1, 72.2, 'espiao', REI, 0, 3, -3); toca(72.28, 73.45, 'pressa', REI, 0, 2, 0, 1.2)
grava(sys.argv[1], 73.5)
