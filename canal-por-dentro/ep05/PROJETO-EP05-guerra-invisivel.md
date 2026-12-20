# O MUNDO POR DENTRO — EP. 05
# A guerra invisível dentro do corpo humano

**Formato:** vertical 9:16 · 1080×1920 · 30 fps · **duração 2:04 (124,5 s)**
**Estilo:** animação 3D cinematográfica de microscopia, estilizada (tipo longa de animação), mas com a biologia correta
**Tema científico:** inflamação aguda → recrutamento de neutrófilos → quimiotaxia → fagocitose → fagolisossomo → digestão intracelular
**Destino:** canal de WhatsApp (e também serve para Reels, TikTok e Shorts)

---

## 0. O que já está pronto nesta pasta e o que falta

| Material | Arquivo | Situação |
|---|---|---|
| Narração completa, já cronometrada na linha do tempo (124,5 s) | `ep05/narracao.mp3` | ✅ pronto |
| Narração separada por trecho (8 arquivos, sem os silêncios) | `ep05/narracao-cenas/01…08-*.mp3` | ✅ pronto |
| Narração bruta, contínua, do jeito que saiu da ElevenLabs | `ep05/narracao-bruta.mp3` | ✅ pronto |
| 11 efeitos sonoros (ElevenLabs) | `ep05/sfx/*.mp3` | ✅ pronto |
| Lista de efeitos com o tempo exato de cada um | `ep05/sfx/cues.json` | ✅ pronto |
| **Áudio-guia**: narração + efeitos já mixados (2:04) | `saida/ep05-audio-guia.mp3` | ✅ pronto |
| Legendas em PT-BR | `ep05/legendas.srt` | ✅ pronto |
| Linha do tempo (cenas, falas, efeitos) em JSON | `ep05/linha-do-tempo.json` | ✅ pronto |
| Roteiro falado | `ep05/roteiro.txt` | ✅ pronto |
| **Imagens 3D das cenas** | — | ⏳ gerar com os prompts da seção 4 (Runway, Kling, Veo, Sora, Hailuo…) |
| **Trilha musical** | — | ⏳ gerar com os prompts da seção 6 (ElevenLabs Music no conector completo, Suno ou Udio) |

> **Por que o vídeo 3D não está pronto:** daqui eu não tenho acesso a nenhum gerador de vídeo 3D. O conector da ElevenLabs disponível nesta sessão é a versão restrita, que **não gera música, imagem nem vídeo**. Por isso entreguei todo o áudio pronto e os prompts de cada tomada, prontos para colar.
>
> **Fluxo recomendado:** coloque `saida/ep05-audio-guia.mp3` na linha do tempo do editor (CapCut, Premiere, DaVinci). Gere as tomadas da seção 4 e encaixe cada uma no seu timecode. Depois troque o áudio-guia pelas pistas separadas, se quiser mixar a música do seu jeito (seção 7).

---

## 1. Conceito

Uma "guerra" contada como filme de ação, só que **tudo o que acontece é biologia real**. O espectador mergulha da pele até um capilar e acompanha um único confronto. Uma bactéria entra por um corte. Um macrófago dá o alarme. Um neutrófilo sai do vaso, persegue a bactéria, a engole e a digere. No fim, o Professor Pino dá nome ao que vimos: **fagocitose**.

**Tom visual:** escuro, quente e orgânico. Tecido em tons de rosa, vinho e âmbar. Iluminação volumétrica que atravessa o líquido. Partículas em suspensão e profundidade de campo curta (cara de macrofotografia).
**Paleta por personagem:** bactéria em **verde-ácido / limão**, que lê como "invasor". Neutrófilo em **branco perolado com reflexos lilás**, que lê como "defensor". Sinais químicos em **ciano / turquesa brilhante**. Enzimas em **laranja-dourado**.
**Regra de ouro:** sem armas, sem laser e sem explosão. A "luta" é membrana, química e tamanho.

---

## 2. Bíblia de personagens (com prompts de referência)

Gere **primeiro uma imagem de referência de cada personagem**. Depois use essa imagem como *image reference / character reference* em todas as tomadas. É isso que mantém a cara do personagem igual do começo ao fim.

### 2.1 Professor Pino (versão 3D)
- **Base:** `saida/apresentacao-professor-pino.png`. Envie essa imagem como referência.
- **Aparência:**
  - Senhor simpático, pele marrom quente.
  - Óculos redondos de aro **verde-azulado (teal)**.
  - Cabelo grisalho fofo nas laterais, topo careca, bigode branco.
  - Jaleco branco, camisa amarela, gravata-borboleta vermelha, lápis atrás da orelha, crachá "PINO".
- **Personalidade:** curioso, didático, um pouco teatral. Gesticula com as mãos e ergue as sobrancelhas no "Você sabia?".
- **Prompt de referência:**
  > 3D animated character, Pixar-style stylized realism, friendly elderly Black Brazilian science professor, warm brown skin, round teal eyeglasses, fluffy grey hair on the sides with a bald top, white mustache, white lab coat over a yellow shirt, red bow tie, a pencil behind his ear, name badge reading "PINO", expressive eyebrows, warm smile, standing in a cozy laboratory with soft rim light, subsurface skin scattering, 9:16 vertical, character turnaround sheet: front, 3/4, side, neutral background

### 2.2 A bactéria (o invasor)
- **Base científica:**
  - **Bacilo**: célula em forma de bastonete de ~2 µm, inspirada em *E. coli*.
  - Tem **parede celular**, **flagelos** (caudas finas em hélice, para nadar) e **fímbrias/pili** (pelinhos curtos, para grudar).
  - **Não tem núcleo.** O DNA fica solto num nucleoide, visível como um novelo leve por dentro, se a membrana for translúcida.
  - **Não é vírus.** Nada de cápsula geométrica nem "espinhos" de coronavírus.
- **Personificação (sem perder a forma):**
  - Olhinhos estreitos e brilhantes na ponta da frente, sorriso malandro.
  - Os flagelos fazem as vezes de "cauda", e os pili arrepiam quando ela leva susto.
  - Ela se divide em duas por **fissão binária**: estica, faz uma cintura e vira duas.
- **Prompt de referência:**
  > 3D animated microorganism character, a rod-shaped bacillus bacterium (like E. coli), glossy lime-green translucent cell wall, faint tangled DNA nucleoid visible inside, several long thin corkscrew flagella trailing from one end, short hair-like pili all over the surface, small mischievous glowing eyes and a sly grin near the front tip, no arms, no legs, no nucleus, NOT a virus, cinematic microscopic lighting, shallow depth of field, dark organic background, character turnaround, 9:16

### 2.3 O neutrófilo (o defensor)
- **Base científica:**
  - Glóbulo branco de **12–15 µm**, ou seja, **6 a 8 vezes maior que a bactéria**.
  - **Núcleo multilobado**, com 3 a 5 lobos ligados por fios finos. É a "assinatura" do neutrófilo.
  - Citoplasma cheio de **grânulos** (pontinhos), que guardam as enzimas.
  - **Membrana com dobras (ruffles)** e **pseudópodes** (projeções em forma de braço).
  - Rasteja **ameboide** sobre as superfícies.
- **Personificação:**
  - Olhos grandes, determinados e serenos.
  - O núcleo lobado aparece por dentro como silhueta lilás.
  - Os "braços" são pseudópodes que nascem e somem da membrana. Não tem braços fixos.
  - Expressão de guarda-costas calmo: nada de raiva caricata.
- **Prompt de referência:**
  > 3D animated immune cell character, a neutrophil white blood cell, large soft pearly-white translucent body with lilac iridescent highlights, a visible multilobed nucleus with 3 to 5 purple lobes connected by thin strands inside, cytoplasm filled with tiny glowing granules, ruffled wavy membrane edges, two soft pseudopods extending like arms, big calm determined eyes, heroic but gentle, cinematic microscopic lighting, volumetric light through fluid, 9:16, character turnaround

### 2.4 Figurantes (sem rosto ou com rosto discreto)
- **Hemácias (glóbulos vermelhos):** discos bicôncavos vermelhos de ~7–8 µm, **sem núcleo**, em fluxo. São menores que o neutrófilo.
- **Macrófago sentinela:** célula grande, irregular e "esparramada", com muitos prolongamentos, parada no tecido. Pode ter olhos de sentinela sonolenta que se arregalam.
- **Células endoteliais:** a parede do vaso, formada por "ladrilhos" achatados e curvos.
- **Plaquetas:** só como detalhe no corte (fragmentos pequenos), opcional.

---

## 3. Linha do tempo geral

| Cena | Timecode | Duração | Música | Fala |
|---|---|---|---|---|
| 1 · Introdução | 0:00,0 – 0:15,0 | 15,0 s | Suspense científico | "Você sabia que existe uma guerra…" |
| 2 · A invasão | 0:15,0 – 0:32,0 | 17,0 s | Graves, tensão crescente | "Tudo começa com um pequeno corte na pele…" |
| 3 · O alerta | 0:32,0 – 0:59,0 | 27,0 s | Pulsos eletrônicos | "Mas o corpo percebe…" + "Na corrente sanguínea…" |
| 4 · O confronto | 0:59,0 – 1:14,5 | 15,5 s | Épica | "A bactéria tenta fugir…" |
| 5 · A destruição | 1:14,5 – 1:31,0 | 16,5 s | Sons orgânicos → resolução | "Agora a bactéria está presa…" |
| 6 · Explicação e encerramento | 1:31,0 – 2:04,5 | 33,5 s | Resolução → assinatura do canal | "O que você acabou de assistir…" + "Esse foi mais um episódio…" |

Narração na linha do tempo (início → fim, em segundos):

| Trecho | Arquivo | Começa | Termina |
|---|---|---|---|
| P1 | 01-introdução | 1,0 | 13,0 |
| P2 | 02-invasão | 16,0 | 29,6 |
| P3 | 03-alerta | 32,5 | 44,3 |
| P4 | 04-recrutamento | 45,5 | 58,0 |
| P5 | 05-confronto | 60,0 | 70,5 |
| P6 | 06-destruição | 75,0 | 89,2 |
| P7 | 07-explicação | 92,0 | 112,0 |
| P8 | 08-encerramento | 113,0 | 121,0 |

> Os tempos exatos de cada palavra estão em `ep05/palavras.json`, e os de cada efeito em `ep05/sfx/cues.json` (campo `t`, em segundos). Os timecodes de efeitos abaixo são aproximados (arredondados).

### Como usar os prompts de vídeo
- Cada **tomada (shot)** tem de 3 a 8 s. A maioria dos geradores trabalha melhor assim do que com tomadas longas.
- Configure sempre: **9:16 · 24 ou 30 fps · sem texto na imagem · sem legendas embutidas**.
- Cole no fim de cada prompt o **sufixo de estilo**:
  > *cinematic 3D animation, stylized scientific realism, macro lens look, shallow depth of field, volumetric light through fluid, floating particles, subsurface scattering, organic pinks, wine reds and amber tones, high detail, smooth motion, 9:16 vertical, no text, no watermark*
- **Prompt negativo** (onde o gerador aceitar):
  > *virus, spiky ball, coronavirus shape, weapons, guns, lasers, explosions, fire, blood splatter, gore, text, letters, subtitles, watermark, extra limbs, human hands on cells, cartoon flat 2D*
- Quando a tomada tem personagem, envie a **imagem de referência** da seção 2.

---

## 4. Roteiro técnico cena a cena

### CENA 1 — INTRODUÇÃO · 0:00,0 → 0:15,0 (15 s)

**Descrição visual:** começa com o Professor Pino no laboratório, olhando para a câmera. Ele aponta para o próprio braço, e a câmera "mergulha": pele → poros e camadas → tecido → um capilar com hemácias passando. A primeira olhada no mundo microscópico precisa ser deslumbrante.

**Narração (0:01,0 – 0:13,0):**
> "Você sabia que existe uma guerra acontecendo dentro do seu corpo neste exato momento? Todos os dias, seu organismo enfrenta invasores invisíveis. E hoje você vai assistir a um desses confrontos de perto!"

| Tomada | Tempo | Prompt de vídeo | Personagem | Câmera | VFX |
|---|---|---|---|---|---|
| 1A | 0,0 – 4,5 | *Professor Pino (reference image) in his cozy laboratory at night, lit by a warm desk lamp, leans toward the camera with raised eyebrows and a curious smile, a faint heartbeat glow pulsing in the dark background* | Pino se inclina e ergue as sobrancelhas no "Você sabia" | Plano médio → *push-in* lento até um primeiro plano | Poeira no ar, *rim light* azul |
| 1B | 4,5 – 8,0 | *Professor Pino points to his own forearm; extreme macro push into his skin: skin texture becomes a landscape of ridges and pores, then the layers of the epidermis* | Pino aponta para o antebraço | *Dolly-in* contínuo e acelerado (o "mergulho") | Transição de escala com *motion blur* radial |
| 1C | 8,0 – 12,4 | *Travelling through layers of skin tissue: collagen fibers like ropes, cells like cobblestones, warm pink light, camera flies through a gap toward a glowing capillary* | — | *Fly-through* em FPV | Partículas, profundidade de campo curta |
| 1D | 12,4 – 15,0 | *The camera dives into a capillary: red blood cells (biconcave discs) stream past in a red fluid, plasma glittering, volumetric light* | Hemácias fluem | Câmera entra no vaso e segue o fluxo | Aberração cromática leve na entrada, cáusticas |

**SFX:**

| Tempo | Arquivo | Volume | O que faz |
|---|---|---|---|
| 0,0 | `heartbeat` | −10 dB, ~11 s, sai em fade | Coração de fundo |
| 2,0 | `drone` | −16 dB | Clima de suspense |
| 12,4 | `dive` | −5 dB | Whoosh do mergulho |
| 13,6 | `blood` | −20 dB, ~18 s | Ambiente do vaso |

**Música:** suspense científico. Pad grave, piano esparso e *ticks* de relógio. Entra em 0,0 e cresce até o mergulho.

---

### CENA 2 — A INVASÃO · 0:15,0 → 0:32,0 (17 s)

**Descrição visual:** de fora para dentro de um **pequeno corte na pele** (um vale vermelho com bordas). A bactéria verde entra nadando com os flagelos girando e chega ao tecido úmido. Um rótulo visual mostra a escala (a bactéria ao lado de um grão de areia gigante). Ela se **divide em duas, depois em quatro**.

**Narração (0:16,0 – 0:29,6):**
> "Tudo começa com um pequeno corte na pele. Por ali entra uma bactéria. Não é um vírus: é um ser vivo completo, de uma célula só, centenas de vezes menor que um grão de areia. *(sussurrado)* E ela começa a se multiplicar."

| Tomada | Tempo | Prompt de vídeo | Personagem | Câmera | VFX |
|---|---|---|---|---|---|
| 2A | 15,0 – 18,5 | *Macro shot of a tiny fresh cut in human skin, a red valley with soft glistening edges, a few tiny green rod-shaped specks drifting into it* | — | *Crane-down* lento sobre o corte | Brilho úmido, poeira |
| 2B | 18,5 – 22,5 | *The lime-green bacillus bacterium character (reference) swims into moist pink tissue, corkscrew flagella spinning behind it, sly grin, exploring* | Bactéria nada; os flagelos giram como hélice | *Tracking* lateral acompanhando | Rastro de bolhas, flagelos com *motion blur* |
| 2C | 22,5 – 26,0 | *Scale comparison: the tiny green bacterium hovers next to an enormous grain of sand that fills the frame like a boulder* | Bactéria "posa" | *Pull-back* rápido para revelar a escala | Grão de areia em *macro*, cristais |
| 2D | 26,0 – 32,0 | *The bacterium stretches, pinches at the middle and splits into two identical bacteria (binary fission), then four; they grin at each other in the dark tissue, ominous green glow* | Fissão binária: estica, faz uma cintura e se divide | Primeiro plano fixo → *dolly-out* lento | Luz verde ameaçadora, vinheta escura |

**SFX:**

| Tempo (aprox.) | Arquivo | Volume | Onde |
|---|---|---|---|
| ~20 | `flagelo` | −9 dB | Em "entra" |
| ~22 | `drone` | −13 dB | Em "Não é um vírus" |
| ~26,5 | `drone` | −10 dB | — |
| ~27 | `heartbeat` | −13 dB, 5 s | Batimento tenso no sussurro |
| ~28 | `flagelo` | −11 dB | Em "multiplicar" |

**Música:** graves que sobem e um *ostinato* de cordas *staccato*. A tensão cresce até 0:32.

**Nota de texto na tela (opcional):** "BACTÉRIA ≠ VÍRUS" no momento de "Não é um vírus".

---

### CENA 3 — O ALERTA · 0:32,0 → 0:59,0 (27 s)

**Descrição visual, em duas partes:**
1. **Alarme (32–45 s):** um **macrófago** sentinela, grande e esparramado, está parado no tecido. Ele "toca" a bactéria com um prolongamento e reconhece padrões moleculares na superfície dela (destacados em verde). Então **libera sinais químicos**: ondas de partículas ciano que se espalham pelo tecido como um sonar.
2. **Recrutamento (45–59 s):** dentro do vaso, os **neutrófilos** "sentem" o sinal. Eles **rolam e grudam** na parede do vaso, se **espremem entre as células endoteliais** (diapedese) e saem para o tecido, seguindo o rastro ciano (**quimiotaxia**).

**Narração 1 (0:32,5 – 0:44,3):**
> "Mas o corpo percebe. Uma célula sentinela, o macrófago, reconhece moléculas que só existem na superfície das bactérias... e dispara o alarme: sinais químicos que se espalham pelo tecido."

**Narração 2 (0:45,5 – 0:58,0):**
> "Na corrente sanguínea, os neutrófilos sentem o chamado. Eles grudam na parede do vaso, se espremem entre as células... e saem, seguindo o rastro químico até o invasor. Isso se chama quimiotaxia."

| Tomada | Tempo | Prompt de vídeo | Personagem | Câmera | VFX |
|---|---|---|---|---|---|
| 3A | 32,0 – 36,0 | *A large sprawling macrophage cell with many branching extensions rests in the dark tissue like a sleeping sentinel; its eyes slowly open* | Macrófago "acorda" | *Push-in* lento | *Rim light* âmbar |
| 3B | 36,0 – 40,0 | *Close-up: the macrophage touches the green bacterium with a thin extension; molecular patterns on the bacterial surface light up as green glyph-like dots where they touch* | Toque de reconhecimento | *Macro close-up*, foco que muda do macrófago para a bactéria | Brilho nos pontos de contato (PAMPs) |
| 3C | 40,0 – 45,0 | *The macrophage releases glowing cyan chemical signal particles that ripple outward through the tissue in rings, like a sonar pulse* | Macrófago "dispara" | *Pull-back* aéreo para ver as ondas | Anéis de partículas ciano pulsando ao ritmo da música |
| 3D | 45,0 – 49,0 | *Inside a blood vessel, red blood cells stream by; several pearly-white neutrophils (reference) with lobed nuclei tumble along; cyan signal particles reach them and their eyes snap open* | Neutrófilos "sentem o chamado" | *Tracking* no fluxo, a câmera para num neutrófilo | Hemácias em *motion blur* |
| 3E | 49,0 – 53,0 | *A neutrophil rolls along the vessel wall, slows, sticks to the endothelium, then squeezes its whole body through a narrow gap between two endothelial cells, deforming like soft dough* | Rolamento → adesão → diapedese | Lateral, *slow motion* no aperto | Membrana elástica, parede do vaso translúcida |
| 3F | 53,0 – 59,0 | *Outside the vessel, the neutrophil crawls through the tissue following a glowing cyan gradient trail toward a distant green glow; amoeboid crawling with pseudopods reaching forward* | Rastejo ameboide; os pseudópodes "puxam" | *Tracking* por trás (POV de perseguição), depois *crane* | Trilha ciano que fica mais forte perto do alvo |

**SFX:**

| Tempo (aprox.) | Arquivo | Volume | Onde |
|---|---|---|---|
| ~40 | `alarme` | −8 dB | Em "alarme" |
| ~43 | `alarme` | −13 dB | Eco, em "tecido" |
| ~45 | `blood` | −20 dB | Volta ao vaso, ~1 s antes de "corrente" |
| ~51 | `diapedese` | −7 dB | Em "entre as células" |
| ~55 | `alarme` | −15 dB | Curto, em "rastro" |

**Música:** pulsos eletrônicos (arpejador de sintetizador, ~110 BPM) sincronizados com as ondas ciano. No recrutamento entra uma percussão leve.

**Texto na tela (opcional):** "QUIMIOTAXIA" na hora da palavra (~57 s).

---

### CENA 4 — O CONFRONTO · 0:59,0 → 1:14,5 (15,5 s)

**Descrição visual:** frente a frente. A bactéria percebe o neutrófilo (que é muitas vezes maior) e tenta fugir com os flagelos a toda. O neutrófilo estende **pseudópodes** pelos dois lados e **cerca a bactéria** até as pontas da membrana se fundirem. É a fagocitose em **câmera lenta**, o clímax visual do episódio.

**Narração (1:00,0 – 1:10,5):**
> "A bactéria tenta fugir. Mas o neutrófilo é muito maior. Ele estende a membrana, como se fossem braços... cerca a bactéria por todos os lados... e engole o invasor inteiro."

| Tomada | Tempo | Prompt de vídeo | Personagem | Câmera | VFX |
|---|---|---|---|---|---|
| 4A | 59,0 – 61,5 | *Dramatic reveal: the huge pearly neutrophil emerges from the shadows behind the tiny green bacterium, towering over it; the bacterium's pili stand on end in fear* | Bactéria se assusta, pili arrepiados | *Low angle* da bactéria para cima | Contraluz forte, silhueta |
| 4B | 61,5 – 64,5 | *The bacterium flees, flagella spinning furiously, darting through the tissue fibers; the neutrophil follows calmly, gliding* | Fuga em zigue-zague | *Tracking* rápido, câmera balançando | Rastro de bolhas, *motion blur* |
| 4C | 64,5 – 66,5 | *Size comparison wide shot: the neutrophil is six to eight times larger than the bacterium, the bacterium stops, cornered against a collagen fiber* | Bactéria encurralada | *Wide*, simétrico | Profundidade de campo |
| 4D | 66,5 – 70,5 | *SLOW MOTION: the neutrophil extends two soft membrane pseudopods like arms that wrap around the bacterium from both sides, the tips of the membrane meet and fuse, enclosing it* | Pseudópodes abraçam e as pontas se fundem | **Câmera lenta**, *orbit* de 180° | Membrana translúcida com reflexos lilás, brilho na fusão |
| 4E | 70,5 – 74,5 | *Inside view: the bacterium is now trapped within a membrane bubble inside the neutrophil, the cell's lobed nucleus visible nearby; the neutrophil closes its eyes calmly* | Neutrófilo "respira" aliviado | *Push-in* pela membrana até dentro | Distorção da membrana na passagem da câmera |

**SFX:**

| Tempo (aprox.) | Arquivo | Volume | Onde |
|---|---|---|---|
| 59,4 | `impacto` | −6 dB | Revelação |
| ~60,5 | `flagelo` | −7 dB | Em "fugir" |
| ~63 | `drone` | −10 dB | Em "maior" |
| ~66 | `engolir` | −6 dB | Em "cerca" |
| ~70 | `impacto` | −5 dB | Depois de "inteiro" |
| 71,2 | `heartbeat` | −12 dB | Silêncio tenso |

**Música:** épica, com cordas, metais graves e tambores. O pico está no "engole o invasor inteiro". Depois da fusão vem um **corte seco de 0,5 s** (silêncio), e só fica o coração.

---

### CENA 5 — A DESTRUIÇÃO · 1:14,5 → 1:31,0 (16,5 s)

**Descrição visual:** dentro do neutrófilo, a bactéria está presa numa bolha, o **fagossomo**. Pequenas vesículas douradas (os **grânulos / lisossomos**) chegam, **se fundem** à bolha e despejam enzimas. A **parede da bactéria vai se desfazendo** em pedaços que se soltam e se dissolvem em fragmentos. **Nada de explosão:** é química, lenta e orgânica, quase hipnótica.

**Narração (1:15,0 – 1:29,2):**
> "Agora a bactéria está presa dentro de uma bolha: o fagossomo. Pequenos sacos cheios de enzimas se juntam a ela e despejam substâncias que atacam a parede da bactéria, até ela ser desmontada, pedaço por pedaço."

| Tomada | Tempo | Prompt de vídeo | Personagem | Câmera | VFX |
|---|---|---|---|---|---|
| 5A | 74,5 – 78,5 | *Inside the neutrophil: a translucent membrane bubble (phagosome) holds the trapped green bacterium, which bumps against the walls; lilac cytoplasm with floating granules around* | Bactéria se debate | *Orbit* lento ao redor da bolha | Cáusticas lilás |
| 5B | 78,5 – 83,0 | *Several small golden-orange vesicles (granules) drift toward the bubble and fuse with its membrane one by one, each fusion a soft ripple* | — | *Macro*, foco nas fusões | Ondas suaves na membrana a cada fusão |
| 5C | 83,0 – 87,5 | *Golden enzyme fluid flows into the bubble and surrounds the bacterium; its lime-green cell wall begins to crack, fade and peel apart slowly, flagella detaching and dissolving* | A bactéria perde a cor e o brilho | *Close-up* lento | Fluxo dourado viscoso, a parede se desmancha em escamas |
| 5D | 87,5 – 91,0 | *The bacterium breaks down into small fragments that dissolve into a calm golden glow; the neutrophil's eyes open, serene; peaceful light* | Neutrófilo sereno | *Pull-back* até ver a célula inteira | Partículas que viram poeira dourada, luz suave |

**SFX:**

| Tempo (aprox.) | Arquivo | Volume | Onde |
|---|---|---|---|
| ~79,5 | `enzimas` | −9 dB | Em "enzimas" |
| ~86 | `enzimas` | −9 dB, 4 s | Em "desmontada" |
| 89,0 | `blood` | −24 dB | Respiro |

**Música:** sons orgânicos (texturas líquidas, borbulhas graves, *pads* granulares). Em 1:27 entra a **resolução** (acorde maior que abre).

**Correção científica a manter:** o fagossomo + os grânulos/lisossomos = **fagolisossomo**. Além das enzimas, também atuam **espécies reativas de oxigênio** (a "explosão respiratória"). Na imagem, mostre isso no máximo como um brilho; nunca como fogo ou explosão.

---

### CENA 6 — EXPLICAÇÃO E ENCERRAMENTO · 1:31,0 → 2:04,5 (33,5 s)

**Descrição visual:** a câmera sai do corpo (o mergulho ao contrário) e volta ao laboratório do Professor Pino. Ele explica com um **painel holográfico** que recapitula as 4 etapas em miniaturas: reconhecer → capturar → engolir → destruir. No fim, Pino acena e entra a assinatura do canal.

**Narração 1 (1:32,0 – 1:52,0):**
> "O que você acabou de assistir tem nome: fagocitose! É um dos mecanismos de defesa do nosso organismo. Células como os neutrófilos conseguem identificar, capturar e destruir microrganismos invasores. E essa é apenas uma pequena parte do incrível sistema de defesa que trabalha por você todos os dias!"

**Narração 2 (1:53,0 – 2:01,0):**
> "Esse foi mais um episódio de O Mundo por Dentro. Aqui, você descobre o que acontece onde seus olhos não conseguem enxergar!"

| Tomada | Tempo | Prompt de vídeo | Personagem | Câmera | VFX |
|---|---|---|---|---|---|
| 6A | 91,0 – 94,0 | *Reverse dive: fast pull-out from the tissue through skin layers back to Professor Pino's forearm and his smiling face in the lab* | Pino sorri | *Dolly-out* acelerado | *Motion blur* radial (espelho da 1B) |
| 6B | 94,0 – 101,0 | *Professor Pino (reference) gestures enthusiastically next to a glowing holographic panel that reads as a diagram of a neutrophil engulfing a bacterium* | Pino abre os braços no "fagocitose!" | Plano médio, *slight push-in* | Holograma ciano. **O texto "FAGOCITOSE" entra na edição, não no gerador** |
| 6C | 101,0 – 107,0 | *Holographic panel shows four small looping animations in a row: recognizing, chasing, engulfing, digesting; Pino points at each one* | Pino aponta uma a uma | Plano detalhe do holograma → Pino | Ícones animados (pode ser 2D na edição) |
| 6D | 107,0 – 112,5 | *Pino looks at his own hand in wonder, faint glowing silhouettes of immune cells patrolling inside his arm like a protective shield* | Pino admira a "proteção" | *Close-up*, *rack focus* | Silhuetas luminosas suaves |
| 6E | 112,5 – 121,0 | *Professor Pino faces the camera, warm smile, waves goodbye; the lab lights dim softly* | Pino acena | *Push-in* lento | Luz quente diminuindo |
| 6F | 121,0 – 124,5 | *Channel ident: a stylized globe that opens like a cell revealing a glowing interior, logo space in the center, dark background* | — | Fixa | Logo "O MUNDO POR DENTRO" (montado na edição) |

**SFX:**

| Tempo | Arquivo | Volume | O que faz |
|---|---|---|---|
| 90,7 | `dive` | −12 dB | Volta ao laboratório |
| 121,2 | `vinheta` | −4 dB | Assinatura do canal |

**Música:** resolução (piano + cordas, tom maior e caloroso) até 1:52. Depois, a **assinatura do canal**: motivo curto de 3 a 4 notas, fixo para todos os episódios.

---

## 5. Notas de precisão científica (para não errar)

| Ponto | Correto | Evitar |
|---|---|---|
| Invasor | **Bactéria**: célula viva, procarionte, sem núcleo, com parede celular e flagelos | Desenhar como vírus (esfera com espinhos) ou chamar de "germe-vírus" |
| Tamanhos | Neutrófilo 12–15 µm · hemácia 7–8 µm · bactéria 1–2 µm | Bactéria do tamanho do neutrófilo |
| Quem dá o alarme | Macrófago (ou outras células sentinelas) reconhece **PAMPs** e libera **citocinas e quimiocinas** | Neutrófilo "adivinhando" sozinho |
| Saída do vaso | Rolamento → adesão firme → **diapedese** (passa *entre* as células endoteliais) | Neutrófilo furando o vaso ou "nadando" para fora |
| Quimiotaxia | Movimento **guiado por um gradiente químico** | Movimento aleatório |
| Fagocitose | **Pseudópodes** envolvem a bactéria → membranas se fundem → **fagossomo** | "Boca" que mastiga |
| Digestão | Grânulos/lisossomos se fundem → **fagolisossomo**; enzimas + espécies reativas de oxigênio | Explosão, fogo, laser |
| Hemácias | Sem núcleo, bicôncavas | Hemácias com núcleo ou esféricas |
| Neutrófilo | Núcleo **multilobado** (3–5 lobos) | Núcleo redondo único |

Simplificações assumidas no roteiro: **"sinais químicos"** = citocinas e quimiocinas, e **"pequenos sacos cheios de enzimas"** = grânulos/lisossomos. Estão corretas para o público geral.

---

## 6. Trilha musical — prompts por seção

**Geração:** ElevenLabs Music (exige o **conector completo**, adicionável em `https://api.elevenlabs.io/v1/mcp`), Suno ou Udio. Gere **uma faixa instrumental contínua de ~2:05**, ou blocos separados e cruzados na edição.

**Prompt da faixa completa:**
> Instrumental cinematic score for a 2-minute animated science documentary about the immune system, no vocals. 0:00–0:15 scientific suspense: low dark pad, sparse piano notes, subtle clock ticks. 0:15–0:32 low rumbling tension rising, staccato low strings ostinato, crescendo. 0:32–0:59 pulsing electronic synth arpeggio around 110 BPM, techno-biological, light percussion enters at 0:45. 0:59–1:14 epic orchestral climax, big drums, low brass, soaring strings, peak at 1:10, then a sudden half-second of silence. 1:14–1:31 organic textures: liquid, bubbling, granular pads, mysterious, opening into a warm major chord at 1:27. 1:31–1:52 warm resolution with piano and strings, hopeful, educational. 1:52–2:05 short 4-note signature theme ending on a bright chord.

**Prompts por bloco** (se o gerador fizer faixas curtas):

| Bloco | Tempo | Prompt |
|---|---|---|
| Intro | 0:00–0:15 | *dark scientific suspense, low synth pad, sparse piano, ticking, mysterious, 15 seconds, instrumental* |
| Invasão | 0:15–0:32 | *rising tension, deep sub bass, low staccato strings ostinato, ominous crescendo, 17 seconds* |
| Alerta | 0:32–0:59 | *electronic pulses, synth arpeggio 110 BPM, biotech alarm feel, light percussion building, 27 seconds* |
| Confronto | 0:59–1:14 | *epic orchestral battle, taiko drums, low brass, heroic strings, slow-motion climax, abrupt stop, 15 seconds* |
| Fagocitose | 1:14–1:31 | *organic ambient, liquid bubbling textures, granular pads, hypnotic, resolves to warm major chord, 17 seconds* |
| Vitória | 1:31–1:52 | *warm hopeful resolution, piano and strings, educational documentary, gentle, 21 seconds* |
| Encerramento | 1:52–2:05 | *short catchy 4-note channel signature jingle, bright, playful science vibe, 12 seconds* |

---

## 7. Guia de mixagem

O arquivo **`saida/ep05-audio-guia.mp3`** já traz **narração + efeitos** mixados (narração com *ducking* leve nos efeitos e limitador em −0,4 dBTP). Falta só somar a música.

| Pista | Nível de referência | Observações |
|---|---|---|
| Narração | Pico −3 a −1 dBFS; loudness do conjunto **≈ −16 LUFS** | Prioridade máxima. EQ: corte abaixo de 80 Hz, +2 dB em 3–5 kHz se precisar de presença |
| Música | **−18 a −24 dB abaixo da voz** quando há fala; **−8 a −10 dB** nos respiros sem fala | Use *ducking* (sidechain) pela narração: *attack* 10 ms, *release* 300 ms |
| Efeitos | Já balanceados no `cues.json` | Ambiências (`blood`, `heartbeat`) bem baixas; impactos fortes |
| Master | **−14 a −16 LUFS integrados, True Peak ≤ −1 dBTP** | WhatsApp, Reels e TikTok normalizam por volta de −14 LUFS |

**Momentos de "respiro"** (sem narração, a música pode subir): 0:00–0:01 · 0:13–0:16 · 0:29,6–0:32,5 · 0:44,3–0:45,5 · 0:58–1:00 · 1:10,5–1:15 · 1:29,2–1:32 · 1:52–1:53 · 2:01–2:04,5.

**No CapCut:**
1. Importe o `ep05-audio-guia.mp3` como pista 1.
2. Importe a música como pista 2.
3. Baixe a música para ~20–25% do volume.
4. Use keyframes de volume para subir a música nos respiros listados acima.

**Remixar os efeitos depois de mudar algo** (no terminal, na pasta `canal-por-dentro`):
```bash
python3 tools/ep05_build.py
```
Para só remixar, depois de editar `ep05/sfx/cues.json` à mão (campos `t` = segundos, `peak` = dB, `dur`, `fin`, `fout`):
```bash
python3 tools/sfx_mix.py ep05 - saida/ep05-audio-guia.mp3
```

---

## 8. Montagem — passo a passo no editor

1. **Projeto:** 1080×1920, 30 fps.
2. **Áudio primeiro:** coloque `saida/ep05-audio-guia.mp3` no início (0:00). É ele que dita o ritmo.
3. **Marcadores:** crie um marcador para cada tomada da seção 4 (1A, 1B…).
4. **Gere as tomadas:**
   - Gere primeiro as imagens de referência (seção 2).
   - Depois gere as tomadas com o prompt + sufixo de estilo + negativo + referência do personagem.
   - Gere **2 a 3 variações** de cada e escolha a melhor.
5. **Encaixe e ajuste:**
   - Se uma tomada vier mais longa, corte o início ou o fim.
   - Se vier mais curta, use *speed ramp* (desacelerar para 70–80% fica natural no estilo micro).
   - Na cena 4D (fagocitose), desacelere de propósito.
6. **Transições:**
   - Cortes secos na ação.
   - *Zoom-through* no mergulho (1B→1C, 6A).
   - *Cross-dissolve* de 6 a 10 frames entre o tecido e o vaso.
7. **Textos na tela (opcionais, sempre na edição):**
   - "BACTÉRIA ≠ VÍRUS" (~22 s)
   - "MACRÓFAGO" (~35 s)
   - "NEUTRÓFILO" (~47 s)
   - "QUIMIOTAXIA" (~57 s)
   - "FAGOSSOMO" (~77 s)
   - "FAGOCITOSE" (~93 s)
   - Fonte grossa, branca com contorno escuro. Mantenha tudo dentro da área segura.
8. **Legendas:**
   - Importe `ep05/legendas.srt`.
   - Fonte de 60–70 px com contorno, centralizada no terço inferior, **acima de 1500 px de altura**, para não ficar atrás da interface.
9. **Cor:** dê um *grade* único em todas as tomadas (pretos levemente esverdeados no tecido, rosa e âmbar nos médios) para que pareçam do mesmo filme, mesmo vindo de geradores diferentes.
10. **Música:** adicione a trilha (seção 6) e ajuste conforme a seção 7.
11. **Revisão final:**
    - Assista no celular, com fone e sem fone.
    - Confira se nenhuma tomada mostra bactéria com cara de vírus nem hemácia com núcleo.

---

## 9. Exportação

| Destino | Configuração |
|---|---|
| **Master (arquivo)** | 1080×1920 · 30 fps · H.264 High · 12–16 Mbps · AAC 192 kbps 48 kHz · MP4 |
| **WhatsApp (canal)** | 1080×1920 · 30 fps · H.264 · **~6–8 Mbps** · AAC 128–192 kbps · arquivo de preferência **< 100 MB**. O WhatsApp recomprime tudo; mandar um arquivo já leve evita perda dupla de qualidade |
| Reels / TikTok / Shorts | Mesmo master. Deixe 10% de margem nas bordas para a interface |

**Capa / thumbnail:**
> *3D cinematic close-up of a pearly-white neutrophil with big determined eyes about to engulf a small lime-green rod-shaped bacterium that looks scared, dramatic rim light, dark pink organic background, 9:16, leave empty space at the top for a title*

Título sugerido na capa: **"A GUERRA INVISÍVEL"** + "dentro do seu corpo" menor.

---

## 10. Créditos e custos desta etapa

- **Narração:** ElevenLabs, voz "Carlitos — Upbeat & Friendly Explainer", modelo eleven_v4. Cerca de 804 créditos.
- **Efeitos sonoros:** ElevenLabs Sound Effects v3, 11 efeitos. Cerca de 90 créditos.
- **Ferramentas:** `tools/ep05_build.py` (monta tudo), `tools/sfx_mix.py` (mixagem), `tools/transcribe.py` (tempos das palavras com Whisper) e `tools/align.py` (legendas).
