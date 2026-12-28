# Estilo "curta narrado" (cartum noturno)

Aprendido com um vídeo de referência de 2 min 47 s (caçador de vampiros). Copiamos a **técnica**, nunca a história, os personagens ou os desenhos.

## O que o vídeo de referência faz (medido)

| Item | Medida |
|---|---|
| Formato | 1080x1920, 24 quadros/s, −14,6 LUFS |
| Voz | cerca de 250 palavras, em primeira pessoa, frases de 3 a 8 palavras, pausas de ~0,4 s |
| Lugares e planos | perto de 70 trocas; plano comum de 1,5 a 4 s; na luta, de 0,2 a 1 s |
| Legenda | 1 ou 2 palavras por vez, no meio da tela, branca com contorno escuro; a palavra que importa vem laranja com borda branca |
| Sem fala | dois trechos de ~37 s de luta: 45% do vídeo é só imagem e som |
| Som | volume quase igual do começo ao fim (música e efeitos não somem quando a voz para) |

## A história, em 7 passos

1. **Regra do mundo** (0–15 s): "Nesse mundo...". Três fatos, cada um com uma imagem própria, e uma regra que não pode ser quebrada.
2. **Quem fala** (15–28 s): profissão, tempo de serviço e a ferramenta com nome e **um limite** (ela gasta).
3. **O ajudante** com um defeito engraçado.
4. **Três pistas** de que algo está errado (uma por frase, sem explicar).
5. **Virada**: era armadilha. O herói faz uma conta e acha que dá.
6. **Luta sem fala** → "tinha errado a conta" → luta maior. As pistas do passo 4 explicam o erro.
7. **Gancho final**: sobra o chefe e a ferramenta está acabando. Corta aí.

## A imagem

- Contorno escuro grosso, sombra dura em 2 tons, luz de recorte clara num lado só.
- Noite roxa e azul + **uma** luz quente (porta, poste, arma). O dia, bem claro, só aparece nas lembranças.
- Lua gigante atrás do personagem; olhos no escuro; silhueta chapada em fundo amarelo no golpe.
- Troca de tamanho a cada corte: aberto → médio → rosto colado na tela.
- Atuação a 12 quadros por segundo, câmera andando devagar a 30.

## Como usar aqui

`src3d/cartum.js` transforma qualquer personagem 3D do canal nesse traço:

- `cartum(objeto)`: contorno e sombra dura; `luz({ key, rim, lit, shade, rimC, flat })`: luz de cada plano (`flat` = silhueta).
- `painel(g => ...)`: cenário pintado, com `ceu`, `lua`, `pedras`, `caixa`, `forma`, `brilho`; câmera base `CAM0`.
- `legenda(cap, t, y)`: legenda de 1 ou 2 palavras, `*palavra forte*`.

Peças prontas (bichinhos do corpo, seringa, casas, Pino de bigode grosso) em `src3d/pecas.js`. Episódio completo: `src3d/ep17.js`.

Exemplo curto: `src3d/estilo.js` + `estilo/` (teste de 19 s, "O caçador de vírus").

## Adaptação para o canal

- **Não começar sussurrando** (pedido do canal em 28/12): abrir com voz animada e cheia, como nos EP. 12 a 16: gancho, pergunta e "Professor Pino aqui!". Voz baixa também não entra no meio nem no fim.
- O Professor Pino é o herói e narrador. A "regra do mundo" é um fato real do corpo, e cada peça da luta é ciência de verdade.
- Começar com 60 a 90 s: uma luta curta (10 a 15 s), não duas de 37 s.
- Seguem valendo as 5 regras do README, título e descrição na entrega e ganchos virais. O final aberto precisa também emendar no começo.
- Limite: a referência tem luta desenhada quadro a quadro, com muito borrão e deformação. A nossa é feita com bonecos articulados; resolvemos golpe com corte rápido, silhueta, clarão e partículas.
