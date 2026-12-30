"""EP. 21 — "The Entertainer" (Scott Joplin, 1902) no fliperama e "Guilherme Tell" (Rossini, 1829) no resgate. Domínio público, arranjo próprio.
Uso (na pasta canal-por-dentro): PYTHONPATH=tools python3 ep21/musica.py ep21/sfx/trilha.mp3"""
import sys; from banda import *
toca(0, 3.2, 'pressa', TELL, 0, 8); errou(3.27); toca(4.0, 6.5, 'espiao', ENT, 0, 4)
toca(6.56, 12.7, 'groove', ENT, 0, 8, 0); toca(12.78, 15.7, 'groove', ENT, 8, 12); toca(15.74, 16.95, 'espiao', ENT, 4, 6); toca(17.0, 18.7, 'festa', TELL, 0, 4); errou(18.76); toca(19.64, 20.6, 'espiao', ENT, 2, 4, -5)
toca(20.66, 23.0, 'groove', ENT, 8, 11); toca(23.04, 25.35, 'rei', TELL, 0, 4, 2); subida(23.1, 26.9, 45, 72, .1); rufo(25.4, 26.9, .2); errou(27.56)
toca(28.48, 31.0, 'espiao', ENT, 0, 4, -3); toca(31.0, 34.85, 'groove', ENT, 0, 5); toca(34.9, 37.7, 'espiao', ENT, 8, 12); toca(37.76, 39.9, 'espiao', ENT, 4, 7, -5); toca(39.95, 41.8, 'rei', REI, 0, 3); batida(41.86, .5); toca(42.5, 44.3, 'espiao', ENT, 0, 3); toca(44.36, 46.2, 'groove', ENT, 12, 15)
toca(46.28, 48.8, 'espiao', ENT, 8, 12, -5); toca(48.84, 50.7, 'rei', REI, 0, 3); toca(50.72, 53.15, 'groove', ENT, 0, 4, 2)
toca(53.22, 55.1, 'pressa', REI, 0, 4, 0, 1.4); subida(53.2, 55.1, 52, 80, .08); rufo(54, 55.1, .16); batida(55.2)
toca(55.6, 61.5, 'festa', TELL, 0, 16, 2); toca(61.5, 64.9, 'groove', ENT, 0, 5); toca(64.96, 67.65, 'festa', ENT, 12, 16); toca(67.75, 70.1, 'espiao', ENT, 0, 3, -3); toca(70.2, 71.55, 'pressa', TELL, 0, 4); rufo(70.9, 71.5, .2)
grava(sys.argv[1], 71.6)
