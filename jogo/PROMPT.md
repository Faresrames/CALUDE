# Areia Viva — prompt gigante completo

**Como usar:** copie o bloco de código inteiro abaixo e cole no Claude Code no navegador, numa conversa nova. Não cole por partes e não resuma. Ele já contém todas as decisões: a IA não deve te perguntar nada, deve construir os modelos primeiro, mostrar a cena de teste com régua, e depois entregar o jogo inteiro jogável para você entrar e julgar. Se ela parar no meio ou pedir aprovação, responda só: “Segue o prompt, sem perguntar, entrega o jogo inteiro.”

```
Você vai criar o jogo completo "Areia Viva", para navegador, em Three.js,
tudo em português do Brasil. É um jogo de sobrevivência em terceira pessoa
num planeta deserto, com universo 100% próprio: nomes, criaturas, visual,
história, sons e música são originais. Não use nomes, personagens, visuais,
sons ou músicas de nenhum filme, livro ou jogo existente. Se alguma
referência parecer com obra existente, troque o nome e o visual e siga.

====================================================================
1. ESCOPO E REGRA PRINCIPAL
====================================================================
- Escopo desta entrega: SOMENTE o deserto, completo e funcionando numa
  entrega só. Nada de outros planetas, nada de guerra no espaço, nada de
  "parte 2". O deserto inteiro tem que funcionar: sobreviver, água, calor,
  coletar Âmbar à mão, máquina coletora, chamar o verme, montar no verme,
  atravessar o deserto montado, base que evolui, acampamento temporário,
  acampamentos aliados e inimigos, recrutar aliados, tributo, inimigos,
  combate, equipamentos, naves, tempestade de areia, telas, configurações,
  som, história e campanha completa com final (seção 13), salvar progresso
e vitória.
- PROIBIDO PERGUNTAR. Não pergunte "você quer assim?", não peça aprovação de
  cor, tamanho, nome ou mecânica, não pare esperando resposta entre etapas.
  Todas as decisões estão neste prompt. Se algo não estiver especificado,
  escolha a opção mais simples que funciona, anote a decisão num comentário
  no código e siga construindo.
- Entregue o jogo INTEIRO e jogável, não pedaços, não protótipo de uma
  mecânica só, não "primeira versão para você aprovar". Eu vou entrar no jogo
  pronto e julgar jogando.
- Se algo ficar grande demais, simplifique o visual (formas simples, menos
  partículas), nunca corte mecânica, nunca corte tela, nunca corte sistema.
- Antes de programar, escreva um plano curto de no máximo 20 linhas
  (arquivos, etapas, como vai testar) e CONTINUE na mesma resposta, sem
  esperar meu OK.

====================================================================
2. ORDEM DE CONSTRUÇÃO OBRIGATÓRIA
====================================================================
ETAPA 1 — MODELOS 3D PRIMEIRO, COM CENA DE TESTE E RÉGUA.
Antes de qualquer sistema de jogo, construa por código todos os modelos
descritos na seção 6 e monte uma cena de teste separada (acessível por um
botão escondido "Modelos" na tela principal e pela tecla F9) com todos lado
a lado sobre areia plana, nesta ordem, da esquerda para a direita:
personagem principal, um aliado de traje completo, um morador sem máscara,
tambor de chão, lança-cabo apoiado, depósito de Âmbar, máquina coletora,
máquina coletora inimiga, tenda de acampamento, fogueira, caixa, rocha
grande, soldado, guarda pesado, atirador, saqueador, comandante, filhote de
verme, verme médio inteiro esticado, verme grande (pode ficar curvado em C
para caber), cabeça e trecho do Colosso em escala real ao fundo, imperador Aldor Vane, comandante Varek, Mira, Tomás, Lia, uma cabra do deserto, um drone de defesa, uma casa da vila com interior visível, Arraia, Cargueiro e Fragata ao fundo.
- Atrás de todos, uma régua vertical de 0 a 10 m com marca a cada 1 m e
  número em cada marca, e uma faixa no chão com marca a cada 5 m.
- Embaixo de cada modelo, uma placa com o nome e a altura em metros.
- Câmera livre nessa cena: arrastar gira, roda do mouse aproxima, WASD move.
- Tire uma captura de tela dessa cena e me mostre como prova da etapa 1,
  mas NÃO pare: siga para a etapa 2 na mesma entrega.

ETAPA 2 — MUNDO. Terreno de dunas, rochas, céu, ciclo de dia, neblina,
areia soprando, áreas desbloqueáveis, tempestade de areia.
ETAPA 3 — PERSONAGEM. Modelo animado, movimento com aceleração suave,
câmera terceira/primeira pessoa, pegadas, escalar rocha.
ETAPA 4 — SOBREVIVÊNCIA. Água, calor, traje, cantil, vida, sombra e resfriar.
ETAPA 5 — ÂMBAR. Depósitos, coleta à mão, mochila, máquina coletora do
jogador, coletoras inimigas destruíveis.
ETAPA 6 — VERME E MONTARIA. Medidor de barulho, ataque em 4 tempos, tambor
de chão, lança-cabo, subir pelo cabo, equilibrar, pilotar, descer.
ETAPA 7 — BASE E ACAMPAMENTOS. Base em 4 níveis, acampamento temporário,
acampamentos aliados e inimigos, moradores, recrutar aliados, tributo.
ETAPA 8 — INIMIGOS E COMBATE. Os 5 tipos, comportamento, armas, escudo,
dano, recuo, morte, saque, água de inimigo.
ETAPA 9 — TELAS E CONFIGURAÇÕES. Principal, carregamento, pausa,
configurações gráficas completas, interface da partida, derrota, vitória.
ETAPA 10 — HISTÓRIA E CAMPANHA da seção 13 (abertura, vila inicial, capítulos, fortaleza e batalha final), SOM, OBJETIVOS, SALVAR, REGRAS DE FECHAMENTO da seção 15 E VERIFICAÇÃO FINAL da seção 16.

====================================================================
3. REGRAS TÉCNICAS
====================================================================
- Three.js no navegador, leve: meta de 60 FPS em computador comum, sem
  travar, sem vazamento de memória ao trocar de tela.
- Sem cadastro, sem serviço pago, sem arquivos externos além da biblioteca
  Three.js. Nenhuma imagem, fonte, modelo ou som baixado da internet: tudo
  gerado por código (formas geométricas, cores, Web Audio).
- Modelos feitos por código com formas simples (caixas, cilindros, cones,
  esferas achatadas, planos ondulados para capa e tenda), cada modelo numa
  função própria nomeada (criarPersonagemPrincipal, criarVerme, criarSoldado,
  criarColetora etc.), para trocar depois por modelos GLB do Blender sem
  refazer o jogo.
- Código organizado por sistemas em arquivos separados: mundo, personagem,
  animação, água, âmbar, verme, montaria, base, acampamentos, inimigos,
  combate, telas, configurações, som, objetivos, salvar. Nada de um arquivo
  gigante ilegível.
- Unidades: 1 unidade do mundo = 1 metro. Velocidades em m/s, tempos em
  segundos, alturas em metros, exatamente como escrito neste prompt.
- O projeto deve poder virar programa de PC depois: nada que só funcione num
  site específico, salvar progresso em armazenamento local do navegador.
- Entregue um link ou arquivo que eu abra e jogue direto, sem instalar nada.
- Todo texto na tela em português do Brasil, fonte legível, sem texto cortado
  em janela pequena: interface se adapta a 1280x720 e a tela cheia.

====================================================================
4. MUNDO, DESERTO, CÉU E CLIMA
====================================================================
- Mapa jogável de 1200 x 1200 m de dunas suaves (ondas largas de areia de
  4 a 18 m de altura), cercado visualmente por dunas gigantes e neblina para
  PARECER infinito: de qualquer ponto, o horizonte é deserto em todas as
  direções, nunca se vê a borda do mapa nem parede invisível de perto.
  Ao chegar a 40 m da borda jogável, vento forte empurra o personagem de
  volta com aviso "A tempestade não deixa passar" — sem parede dura.
- Áreas desbloqueáveis: o mapa começa com a área central aberta (400 x 400 m
  em volta da base). Ao evoluir a base para Casa, abre o anel seguinte com
  depósitos mais ricos e o primeiro acampamento aliado. Na Vila, abre o
  anel com acampamento inimigo, coletoras inimigas e verme grande. Na
  Fortaleza, abre tudo, incluindo a área da Fragata e do verme grande
  veterano. Área fechada é bloqueada por tempestade permanente visível, com
  placa "Área bloqueada — evolua a base". Regra única de desbloqueio, sem contradição com a seção 13.6: cada área abre quando as DUAS condições forem cumpridas — nível de base indicado E capítulo da campanha indicado no mapa; o aviso na tela diz qual das duas ainda falta.
- Rochas: formações de pedra de 3 a 25 m de altura, cor base #8A6A52 com
  faixas #6E5340 e #A3805F, topo achatado onde dá para ficar em pé, lateral
  escalável. Nunca mais de 80 m entre uma rocha segura e a próxima em área
  aberta. Em cima da rocha o verme não alcança e o barulho não sobe.
- Areia soprando rente ao chão o tempo todo: partículas finas cor #E8C890
  correndo na direção do vento, mais fortes no meio-dia e na tempestade.
  Pegadas do personagem e dos aliados ficam marcadas e somem em 20 s.
- Ciclo de dia completo em 10 minutos reais, transição suave e contínua de
  cor de areia, céu, neblina, luz e sombra, sem corte:
  amanhecer areia #C98F6B céu #F2C6A0 sombra #5B4A6B ·
  meio-dia areia #E3B778 céu #EAD9B5 sombra #8A5A3C ·
  pôr do sol areia #C4622D céu #F08A3C sombra #4A2438 ·
  noite areia #3B4A63 céu #111A2E sombra #0A0F1C.
  Sol e lua atravessam o céu, sombras longas no amanhecer e no pôr do sol,
  estrelas aparecem à noite, Âmbar e fogueiras brilham mais à noite.
- Tempestade de areia: a cada 3 a 5 minutos pode vir uma, com 30 s de aviso
  (vento subindo, céu escurecendo para #B97A45, som de vento grave, aviso na
  tela "Tempestade chegando"). Durante 60 a 90 s: visão cai para 25 m,
  partículas densas, andar contra o vento fica 40% mais lento, nave voando
  é derrubada, barulho do jogador cai pela metade (a tempestade cobre o som).
- Água do mundo é escassa de propósito: não existe rio nem lago. Só o
  reservatório da base, o filtro e cantis. O deserto tem que parecer seco.

====================================================================
5. TELAS E CONFIGURAÇÕES (detalhe de cada uma)
====================================================================
5.1 TELA PRINCIPAL
- Fundo: o deserto vivo animado em tempo real, câmera lenta deslizando sobre
  dunas no pôr do sol, areia soprando, o personagem principal de costas no
  canto inferior direito olhando o horizonte com a capa balançando, e um
  verme médio passando longe a cada 20 s levantando rastro de areia.
- Título "AREIA VIVA" grande no topo, letras cor #F2C6A0 com sombra escura,
  subtítulo pequeno "Sobreviva. Colete. Monte no verme."
- Botões grandes e legíveis, nesta ordem: Jogar, Continuar (só aparece se
  houver progresso salvo), Controles, Configurações. Botão escondido pequeno
  "Modelos" no canto inferior esquerdo abre a cena de teste da etapa 1.
- Música de menu: nota longa e baixa, vento, tambor distante de vez em
  quando. Botão passa o mouse: cresce 5% com transição suave e som curto.
  Clique: som de pedra e transição suave para a próxima tela, sem corte seco.

5.2 TELA DE CARREGAMENTO
- Fundo: deserto ao amanhecer desfocado, silhueta do verme ao longe.
- Barra de progresso âmbar #FFB02E sobre fundo escuro, porcentagem em número.
- Dica de sobrevivência sorteada a cada carregamento, de uma lista com pelo
  menos estas: "Na rocha, o verme não te pega." · "Correr faz barulho.
  Barulho chama o verme." · "Parado na sombra, o traje resfria." · "A
  máquina coletora rende muito — e chama tudo que tem no deserto." · "Água
  de inimigo só vira água boa no filtro da base." · "O tambor chama o verme
  para onde você quer. Use isso contra os inimigos."
- Mostra o que está carregando em texto pequeno: "Gerando dunas…",
  "Acordando o verme…", "Montando a vila…".

5.3 TELA DE CONTROLES
- Tabela completa das teclas da seção 7, com desenho simples de teclado ou
  lista clara. Botão Voltar. Acessível do menu e da pausa.

5.4 PAUSA (Esc durante a partida)
- O jogo congela de verdade (verme, inimigos, água, tempo param).
- Fundo: a partida desfocada e escurecida. Botões: Continuar, Controles,
  Configurações, Salvar e voltar ao menu. Mostra objetivo atual e dia/hora
  do jogo no topo da pausa.

5.5 CONFIGURAÇÕES (do menu e da pausa, salvam e valem na hora)
- Qualidade gráfica: Baixo / Médio / Alto (muda sombras, partículas de
  areia, distância de desenho e detalhe das dunas).
- Resolução: janela, tela cheia, e escala de renderização 50% / 75% / 100%.
- FPS alvo: 30 / 60 / 120. Contador de FPS na tela: liga/desliga.
- Brilho: controle deslizante de 50% a 150%. Contraste: 50% a 150%.
- Distância de visão e neblina: Perto / Normal / Longe.
- Sombras: liga/desliga. Partículas de areia soprando: Poucas / Normais /
  Muitas. Pegadas na areia: liga/desliga.
- Campo de visão da câmera (FOV): 60 a 100 graus. Sensibilidade do mouse: 0,5x a
  2x. Inverter eixo Y do mouse: liga/desliga. Balanço da câmera ao correr:
  liga/desliga. Tremor de câmera do verme: Fraco / Normal / Forte.
- Volume geral, volume da música e volume dos efeitos: 0 a 100 cada.
- Botão "Voltar ao padrão". Tudo salvo no navegador e reaplicado ao abrir.

5.6 INTERFACE DURANTE A PARTIDA (mínima, cantos da tela)
- Canto inferior esquerdo: barra de água azul #3E9BD6 com porcentagem,
  barra de vida vermelha #C63A2E embaixo dela, cargas do cantil como ícones
  de gota. Água abaixo de 30%: barra pulsa e ícone de alerta aparece.
- Canto inferior direito: Âmbar na mochila / capacidade, Âmbar guardado na
  base, e o item equipado (lança-cabo, escudo, tambor) com ícone e tecla.
- Centro inferior: medidor de barulho de 0 a 100, arco ou barra fina que
  muda de cor: verde até 40, amarelo até 75, vermelho acima, piscando acima
  de 90 com o texto "ELE ESTÁ VINDO" quando o verme é chamado.
- Topo central: objetivo atual em uma linha curta. Topo direito: dia e hora
  do jogo (ex.: "Dia 3 — 17:40") e contador de FPS se estiver ligado.
- Seta discreta na borda da tela apontando para a base quando ela está fora
  da visão, com distância em metros. Marcadores pequenos para acampamentos
  descobertos. Mira central pequena só quando há arma ou lança-cabo equipado.
- Avisos temporários no centro: tributo chegando, tempestade, área
  desbloqueada, aliado recrutado, verme chamado. Somem sozinhos em 4 s.
- Inventário (Tab): grade com itens, quantidade, descrição curta de cada um
  e botão de equipar/usar. O jogo pausa com o inventário aberto.

5.7 DERROTA
- Tela escurece devagar, som grave, texto do motivo exato: "Você morreu de
  sede", "O verme te engoliu", "Os soldados do Consórcio te derrubaram".
- Estatísticas: dias sobrevividos, Âmbar coletado, vezes que montou no
  verme, aliados recrutados. Botões: Recomeçar na base (mantém base,
  equipamentos e Âmbar guardado; perde o Âmbar da mochila) e Voltar ao menu.

5.8 VITÓRIA DESTA ENTREGA
- Ao terminar a campanha da seção 13 e fazer a escolha final: tela com o deserto ao amanhecer, a vila
  e aliados ao fundo, texto "O deserto é seu — por enquanto", estatísticas
  completas e botões Continuar jogando e Voltar ao menu. Continuar jogando
  mantém tudo funcionando, sem travar o mundo.

====================================================================
6. MODELOS 3D POR CÓDIGO — CONSTRUÇÃO PEÇA POR PEÇA
====================================================================
Regra geral de construção: cada personagem é um grupo de peças nomeadas
(cabeça, tronco, braço esquerdo superior, antebraço, mão, coxa, canela, pé,
capa, lenço, óculos, mochila), cada peça uma forma simples com cor própria,
ligada na peça anterior por um ponto de giro na junta (ombro, cotovelo,
quadril, joelho, pescoço). Material fosco por padrão; metal só em lâmina,
lança, rifle e peças de máquina; brilho só em Âmbar, lente, escudo ligado e
garganta do verme. Nada de personagem "boneco de palito" nem caixa única:
proporção humana reconhecível de longe e de costas.

6.1 PERSONAGEM PRINCIPAL — o coletor das Fendas (1,80 m)
- Proporções: pernas 0,85 m, tronco 0,60 m, cabeça 0,28 m, braços 0,70 m
  (braço superior 0,32 m, antebraço 0,28 m, mão 0,10 m), ombros 0,46 m de
  largura. Silhueta fina e ágil, não musculoso.
- Traje grafite #3A3A3C fosco cobrindo tronco, braços e pernas, com faixas
  mais escuras #2A2A2C nas juntas (cotovelo, joelho, cintura) e tubos finos
  #55565A descendo pelas laterais do tronco (o sistema que recicla água).
- Capa areia #B8956A: plano ondulado preso nos ombros, comprimento até a
  panturrilha (1,05 m), largura 0,70 m, borda inferior irregular e gasta.
  A capa é feita de 5 faixas verticais ligadas, cada uma balança com atraso
  em relação à anterior, para ondular no vento e atrás do movimento.
- Lenço no rosto cor #8A6A45 cobrindo nariz e boca, ponta solta atrás do
  pescoço balançando. Óculos âmbar: armação escura #222222, lentes
  #FFB02E semitransparentes com leve brilho. Pele visível só na testa e nas
  mãos, tom #A9744F.
- Botas marrons #5E4230 até o meio da canela, solado escuro. Cinto #4A3524
  com cantil pendurado do lado direito (cilindro #6E7B7A com tampa), bolsa
  pequena do lado esquerdo. Mochila nas costas #6B4F35 com aba, correias
  cruzadas no peito e um sininho ou fivela metálica que balança ao correr.
- Item na mão direita aparece de verdade: lâmina, lança, tambor, lança-cabo
  ou cantil, segurado com a mão fechada em volta do cabo. Item guardado some
  para as costas ou para o cinto, nunca flutua no ar.

6.2 ALIADOS (todos de traje completo, igual ao principal)
- Mesma construção e altura variando de 1,65 m a 1,90 m, homens e mulheres
  com silhuetas levemente diferentes, todos de traje grafite completo, capa,
  lenço e óculos SEMPRE que estiverem fora da base/acampamento: no deserto
  ninguém anda sem máscara.
- Variação só na cor do lenço e da capa, para reconhecer cada um de longe:
  lenços em #A63D2E (vermelho queimado), #2E6E6A (verde-azulado),
  #C9862B (mostarda), #5B4A7A (roxo poeira), #7A7A72 (cinza claro);
  capas em tons de areia entre #A98A5F e #C4A878.
- DENTRO da base ou do acampamento aliado, e só lá dentro, aliados e
  moradores podem estar sem lenço e sem óculos, com rosto visível: pele em
  tons variados (#8A5A3C, #A9744F, #C08A5E, #6E4530), cabelo curto ou preso
  em cores escuras e grisalhas, olhos simples escuros. Ao sair do portão,
  colocam lenço e óculos de novo (animação rápida de 0,8 s).
- Aliado recrutado ganha uma faixa âmbar #FFB02E no braço esquerdo, para o
  jogador saber quem é do seu grupo no meio da luta.

6.3 MORADORES DA VILA
- Adultos de 1,60 m a 1,85 m e crianças de 1,05 m a 1,30 m, roupas simples
  de tecido em cores de terra (#9A7B55, #7A5C3E, #B09A72, #6E6250), sem
  capa, sem óculos dentro da vila. Cada morador tem uma função visível:
  ferreiro com avental #4A3524 e martelo, filtradora de água com baldes,
  vigia com lança curta na torre, criança correndo atrás de bola de pano.
- Moradores andam pela vila em rotas próprias, param para conversar em
  dupla gesticulando, fogem para dentro de casa no alarme do tributo ou no
  aviso do verme.

6.4 INIMIGOS (cada um reconhecível de longe pela cor e pela silhueta)
- Soldado do Consórcio (1,82 m): armadura de placas branco sujo #D8D2C4 com
  faixas azul-aço #4A6A8A no peito e nos ombros, capacete fechado com visor
  horizontal escuro #1A1A1E, mochila rígida nas costas, rifle nas duas mãos.
  Marcha sempre em trio, em formação triangular, passos sincronizados.
- Guarda pesado (1,95 m, ombros 0,65 m): armadura grossa preta #1E1E24 com
  detalhes azul escuro #24344E, escudo grande retangular 1,30 m x 0,70 m no
  braço esquerdo com o símbolo do Consórcio (círculo cortado, desenhado por
  código), lança longa de 2,40 m na mão direita. Lento e pesado, poeira a
  cada passo.
- Atirador (1,78 m, magro): roupa cinza #6A6A6E, capa curta cinza escuro
  #4A4A4E, lente única vermelha #D63A2E brilhando no olho direito, rifle
  longo de 1,30 m com mira. Fica em rocha alta, ajoelhado ou deitado.
- Saqueador (1,75 m, rápido e curvado): trapos vinho #6E2430 e ferrugem
  #8A4A2A em faixas amarradas, rosto coberto por pano sujo, duas lâminas
  curtas curvas de 0,45 m, uma em cada mão, sem armadura. Corre baixo,
  ziguezagueando.
- Comandante, o chefe (1,92 m): armadura branco limpo #EDE8DC com bordas e
  capa curta douradas #C9A227, elmo com crista dourada, lâmina longa de
  1,05 m com cabo dourado, escudo redondo dourado no antebraço. Postura
  ereta, gestos de ordem com o braço antes de chamar reforço.

6.5 ARMAS, ESCUDO E EQUIPAMENTOS NA MÃO
- Lâmina do coletor: 0,65 m total, lâmina curva de metal fosco #B8BCC2 com
  fio mais claro #E8ECF0, cabo enrolado em couro #5E4230. Segurada com a
  ponta para baixo ao andar, levantada ao atacar.
- Lança: haste de madeira escura #4A3524 de 2,20 m, ponta de metal triangular
  #C9CED6 de 0,30 m, faixa de tecido na cor de quem usa logo abaixo da ponta.
- Rifle do soldado: corpo escuro #2E2E33 de 0,95 m, cano fino, carregador
  curvo, detalhes azul-aço #4A6A8A, luzinha vermelha pequena ao mirar.
  Rifle do atirador: 1,30 m, cano mais longo, mira cilíndrica em cima.
- Escudo do jogador: dispositivo no antebraço esquerdo que, ao ligar (Q),
  projeta uma parede de energia âmbar translúcida #FFB02E de 1,90 m x 1,10 m
  na frente do personagem, com ondulação leve e zumbido. Dura 8 s.
- Tambor de chão (o negócio que chama o verme): cilindro baixo de 0,55 m de
  diâmetro e 0,40 m de altura, corpo de madeira escura #5E4230 com aros de
  metal #3A3A3C, pele do tambor bege #D8C4A0 com círculo pintado âmbar no
  centro, três pernas curtas que fincam na areia e um martelo mecânico
  pequeno preso ao lado que bate sozinho a cada 2 s quando ativado, com
  poeira subindo a cada batida e anel de vibração se espalhando pelo chão.
- Lança-cabo simples: tubo metálico #55565A de 0,80 m segurado como um
  lançador, garra de três pontas na boca, cabo enrolado em carretel lateral,
  mira simples. Lança-cabo duplo: dois tubos lado a lado, carretel maior,
  correia no ombro. O cabo lançado é uma linha visível tensa até o verme.
- Cantil: cilindro #6E7B7A de 0,22 m com tampa e correia. Botas de garra:
  botas com três garras metálicas curvas na sola e na lateral.

6.6 O VERME — DEVORADOR (construção detalhada, 4 tamanhos)
- Corpo: cadeia de anéis cilíndricos ligados um no outro, cada anel um
  pouco menor que o anterior em direção à cauda. Sobre cada anel, placas
  duras cor de ferrugem #7A3E22 com borda mais escura #5E2E18, sobrepostas
  como telha, apontando para trás. Entre as placas aparece a pele escura
  #2E1A14, quase preta, que estica e encolhe quando o corpo ondula.
- Cabeça: o primeiro anel é a boca. Ela abre em TRÊS mandíbulas que se
  afastam em triângulo (uma em cima, duas embaixo dos lados), cada mandíbula
  uma placa curva grossa #6E3A20 por fora e carne escura #3A1E14 por dentro.
- Dentes: em cada mandíbula, fileiras de dentes pretos curvos #14100E,
  apontando para dentro da garganta. Verme médio: cerca de 60 dentes visíveis,
  de 0,25 m a 0,60 m, os maiores perto da borda da boca. Verme grande: cerca
  de 90 dentes, de 0,50 m a 1,20 m. Filhote: 30 dentes pequenos de 0,10 m a
  0,20 m. Colosso: dentes de até 3 m.
- Garganta: fundo da boca com brilho laranja vivo #FF7A1E pulsando devagar,
  como brasa, iluminando os dentes por dentro à noite. SEM OLHOS: nenhuma
  esfera, nenhum ponto de olho em lugar nenhum. Ele caça pelo barulho.
- Tamanhos e velocidade: filhote 4 m de comprimento, 0,70 m de diâmetro,
  6 m/s, morde tirando 15 de vida e pode ser morto; médio 25 m, 3,20 m de
  diâmetro, 9 m/s, salta e engole, montável com lança-cabo simples; grande
  70 m, 7,50 m de diâmetro, 12 m/s, abre funil na areia que puxa o jogador,
  montável com lança-cabo duplo; Colosso 200 m, 18 m de diâmetro, 15 m/s,
  treme o mapa inteiro e engole até nave baixa, só aparece em evento final
  de objetivo e exige dois aliados para montar.
- A parte do corpo fora da areia ao nadar na superfície: cerca de 1/3 do
  diâmetro, com areia escorrendo das placas em partículas.

6.7 OBJETOS DO MUNDO
- Depósito de Âmbar: monte de cristais angulares âmbar #FFB02E brilhando e
  pulsando devagar, de 0,60 m a 1,20 m de altura, sobre areia escurecida,
  com partículas douradas subindo e som de sino bem baixo ao chegar perto.
  Conforme coleta, os cristais diminuem de tamanho até sumir.
- Máquina coletora do jogador: base de esteiras escuras #2E2E33 de 2,20 m x
  1,40 m, corpo de metal gasto #7A6A55 com faixas âmbar, braço mecânico com
  pá giratória na frente que cava a areia sem parar, tanque transparente
  atrás onde o Âmbar coletado aparece subindo, chaminé soltando fumaça fina,
  luz âmbar piscando no topo. Trepida inteira trabalhando e levanta poeira.
- Máquina coletora inimiga: maior, 3,40 m x 2,00 m, corpo branco sujo
  #D8D2C4 com faixas azul-aço #4A6A8A e símbolo do Consórcio, duas pás
  giratórias, tanque maior, luz vermelha piscando, mais barulho e mais poeira.
- Rocha: bloco irregular facetado (nunca esfera lisa), cores em faixas
  #8A6A52, #6E5340, #A3805F, topo achatado com areia acumulada, sombra forte.
- Tenda de acampamento: tecido bege #C4A878 sobre armação de varas, 2,20 m
  de altura, abertura frontal com aba que balança, cordas e estacas.
  Fogueira: pedras em círculo, lenha, chama em camadas laranja #FF8A2E e
  amarelo #FFD23E tremulando, fumaça subindo, luz quente ao redor à noite.
  Caixa de guardar: madeira #7A5C3E com tampa e fecho de metal. Cama de
  campanha: tecido verde-escuro #4A5A44 sobre armação baixa.
- Base por nível: 1 Toca — abertura escura numa rocha com porta de madeira,
  cama e balde dentro; 2 Casa — paredes de pedra e barro, telhado de tecido
  grosso, filtro de água (tanque com tubos e água azul visível), 3 moradores;
  3 Vila — várias casas, oficina com forja acesa e bigorna, reservatório
  grande, cercas, lanternas, 10 moradores; 4 Fortaleza — muros altos de
  pedra, duas torres de vigia, portão grande de madeira e metal, hangar
  aberto para naves, bandeiras âmbar balançando.
- Acampamento aliado: 4 a 6 tendas em círculo, fogueira central, varal com
  tecidos coloridos, caixa de comércio, vigia na entrada. Acampamento
  inimigo: tendas branco sujo e azul-aço em fileira, coletora inimiga no
  centro ou ao lado, caixas de Âmbar empilhadas, jaula de prisioneiros com
  grades, holofote varrendo o chão à noite, soldados patrulhando.

6.8 NAVES
- Arraia (200 Âmbar): planador de asa larga de 6 m de envergadura, corpo
  fino cor areia #B8956A com detalhes âmbar, cabine aberta para 1 pessoa,
  hélice traseira, pousa na areia levantando poeira.
- Cargueiro (400 Âmbar): corpo largo de 11 m, duas hélices grandes nas
  laterais girando com desfoque, compartimento aberto embaixo que carrega a
  máquina coletora pendurada por cabos.
- Drone de defesa do Consórcio: esfera achatada de metal azul-aço #4A6B8A de 0,60 m, anel giratório em volta, olho-lente vermelho #D63A2E embaixo que pisca antes de atirar, flutua a 2,5 m balançando de leve, 30 de vida, tiro de 8 de dano a cada 2,5 s. Aparece na sala do trono e guardando coletora inimiga grande.
- Fragata do Consórcio (inimiga): nave grande de 28 m, casco branco sujo
  #D8D2C4 com faixas azul-aço e dourado, desce devagar com luzes varrendo o
  chão e poeira explodindo para os lados ao pousar para cobrar o tributo.

====================================================================
7. CONTROLES
====================================================================
W A S D andar · mouse olhar · Shift correr · C passo silencioso agachado (Ctrl também funciona como alternativa, mas C é a tecla principal ensinada, porque Ctrl+W fecha a aba do navegador) ·
Espaço pular (montado no verme: descer) · E coletar/interagir/lançar cabo/
pegar item/falar · clique esquerdo atacar · clique direito defender ·
Q escudo · F fincar e ativar tambor de chão · R beber do cantil ·
V trocar terceira/primeira pessoa · Tab inventário · B montar/desmontar
acampamento temporário · T dar ordem aos aliados (seguir / esperar aqui / operar coletora / defender este ponto, alternando a cada aperto com aviso na tela) · L lanterna do traje · G jogar item fora · 1 a 8 selecionar item da hotbar · rodinha do mouse
troca item da hotbar · M mapa · Esc pausa · F9 menu de teste escondido (inclui a cena de teste dos modelos).
Teclas mostradas na tela de controles e nas dicas contextuais, sempre com o
nome em português. Nenhuma ação importante escondida sem tecla mostrada.

====================================================================
8. ANIMAÇÃO — PRINCÍPIOS OBRIGATÓRIOS (estilo animação clássica)
====================================================================
REGRA DE OURO: NADA acelera, freia, vira ou para de uma vez. Tudo tem
começo suave, meio rápido e fim suave (ease-in e ease-out), como nos
desenhos animados clássicos: o corpo antecipa antes do movimento, passa um
pouquinho do ponto e volta, e as partes soltas (capa, lenço, mochila,
correias) atrasam atrás do corpo e assentam depois que o corpo para.

8.1 MOVIMENTO DO PERSONAGEM
- Aceleração: ao apertar W, o personagem sai de 0 a 4 m/s em 0,35 s com
  curva suave, inclinando o tronco 5 graus para a frente no arranque.
  Ao soltar, freia de 4 a 0 m/s em 0,30 s dando um passinho curto a mais,
  tronco voltando ao normal com leve balanço. Correndo: 0 a 7 m/s em 0,60 s,
  freio em 0,45 s deslizando um pouco na areia com poeira nos pés.
- Virar: o corpo gira com atraso em relação à câmera, no máximo 540 graus
  por segundo, inclinando levemente para o lado da curva ao correr.
- Andar: passada de 0,75 m, braços balançam opostos às pernas, corpo sobe e
  desce 0,04 m a cada passo, cabeça estável, capa ondula atrás com atraso,
  pés afundam 0,03 m na areia e levantam grãozinho ao sair.
- Correr: passada de 1,40 m, tronco inclinado 12 graus, braços dobrados a
  90 graus bombeando, joelhos sobem mais, poeira atrás dos pés, respiração
  audível, câmera balança de leve no ritmo dos passos (desligável nas
  configurações).
- Passo silencioso agachado: altura cai para 1,25 m em 0,30 s suave, passos
  curtos de 0,40 m e lentos, corpo inclinado, uma mão quase tocando o chão
  para equilíbrio, capa arrastando na areia, quase nenhum som de passo.
- Parado: respiração visível no peito a cada 3 s, capa e lenço balançando no
  vento, de vez em quando olha para um lado e volta, ajeita o óculos ou o
  cantil se ficar parado mais de 10 s.
- Pular: agacha 0,15 s antes (antecipação), estica o corpo inteiro no ar,
  braços abertos para equilíbrio, no topo fica um instante suspenso, cai
  dobrando os joelhos com areia levantando em círculo e um passo de ajuste.
  Altura do pulo: 1,10 m. Não pula agachado nem montado.
- Escalar rocha: encosta, mãos agarram alternadas (esquerda, direita),
  corpo colado na pedra, pés procurando apoio, sobe 0,8 m/s, poeira caindo
  das mãos. No topo, se apoia com as duas mãos e sobe o joelho primeiro.
- Coletar Âmbar: ajoelha ao lado do depósito, cava com as duas mãos em
  ritmo, cada unidade coletada salta do depósito em arco até a mochila com
  brilho âmbar e som de cristal. Levanta com apoio na mão.
- Beber: pega o cantil do cinto, leva à boca levantando o lenço, cabeça para
  trás, dois goles audíveis, abaixa o cantil e volta o lenço. Dura 1,6 s e
  não dá para correr bebendo.
- Atacar com lâmina: puxa o braço para trás 0,18 s (antecipação), golpe
  rápido de 0,15 s com rastro leve da lâmina, recuperação lenta de 0,35 s.
  Combos de 3 golpes alternando os lados, terceiro golpe mais forte com
  passo à frente. Defender: antebraço e lâmina na frente do rosto, pés
  firmes, recuo de 0,20 m ao bloquear golpe.
- Tomar dano: corpo sacode para o lado do golpe, capa voa, som de impacto,
  bordas da tela avermelham. Vida baixa: andar curvado, respiração pesada.
- Morrer: cai de joelhos devagar, depois de lado na areia, capa assentando
  por cima, tela escurece em 2 s. Sem violência gráfica, sem sangue.

8.2 ANIMAÇÃO DO VERME
- Nadar na areia: o corpo ondula em onda contínua, cada anel segue o
  anterior com atraso de 0,08 s, placas abrindo e fechando de leve, areia
  escorrendo das laterais, rastro levantado atrás como onda de terra.
- Aviso: antes de aparecer, grãos de areia pulam no chão em volta do
  jogador, pedrinhas tremem, o chão vibra em pulsos que aceleram, ronco
  grave subindo. O jogador TEM que sentir que ele está vindo antes de ver.
- Aproximação: nasce a 120 m rompendo a superfície com explosão de areia,
  vem ondulando com 1/3 do corpo fora, rastro levantado crescendo, tambores
  acelerando conforme a distância cai.
- Salto: afunda um pouco antes (antecipação de 0,4 s), sai em arco com o
  corpo inteiro fora da areia por um instante, mandíbulas abrindo em tempos
  diferentes (a de cima primeiro, as de baixo 0,15 s depois), nuvem de areia
  atrás, sombra gigante passando sobre o jogador.
- Mergulho: entra de cabeça e o corpo inteiro passa anel por anel pelo mesmo
  buraco, cauda chicoteando no fim, areia fechando e assentando devagar com
  poeira flutuando por 3 s.
- Rondando a rocha: gira em círculo em volta com parte do corpo fora,
  mandíbulas abrindo e fechando devagar, depois mergulha e some.
- Filhote: movimentos mais rápidos e desajeitados, morde em botes curtos.
  Grande: funil na areia girando e puxando tudo num raio de 20 m, objetos
  leves voando para o centro. Colosso: cada ondulação treme o mapa, dunas
  deslizam, poeira cobre o céu.

8.3 INIMIGOS, ALIADOS E MORADORES
- Soldados marcham em trio com passos sincronizados e armas no ombro; ao
  avistar o jogador, um aponta, os três se espalham e atiram em rodízio.
  Recuo ao tomar tiro, queda ao morrer largando a arma.
- Guarda pesado anda lento com o escudo na frente, avança em linha reta,
  golpe de lança com antecipação grande e recuperação lenta (janela para
  atacar). Atirador fica imóvel mirando, lente vermelha piscando, laser de
  mira visível 2 s antes do tiro. Saqueador corre curvado ziguezagueando,
  cerca pelos lados, ataca em sequência rápida de duas lâminas e recua.
  Comandante avança e recua com escudo, combos de 3 golpes, levanta o braço
  e grita para chamar reforço de soldados.
- Aliados fora de combate trabalham: carregam caixa entre a coletora e o
  depósito, mexem na máquina, sentam na fogueira comendo, vigiam de lança.
  Em combate, lutam ao lado do jogador com as mesmas animações dele.
  Prisioneiro libertado: levanta devagar, agradece com gesto, segue o jogador.
- Moradores: rotas pela vila, conversa em dupla com gestos, criança correndo,
  todos fogem para casa no alarme e voltam quando passa.

8.4 CÂMERA
- Terceira pessoa: atrás e acima do personagem, segue com atraso suave de
  0,15 s, nunca atravessa rocha, parede ou chão (aproxima sozinha em lugar
  apertado e volta devagar). Primeira pessoa: altura dos olhos, mãos e item
  visíveis embaixo, balanço leve ao andar.
- Montado no verme: câmera afasta até ver o verme inteiro e o deserto em
  volta, sobe nas curvas, treme com a ondulação do corpo dele.
- Tremor de câmera: leve no aviso do verme, forte no salto e no mergulho
  perto, médio ao tomar dano e em explosão. Intensidade configurável.
- Transições de câmera (trocar pessoa, montar, descer, morrer) sempre
  suaves em 0,5 s, nunca corte seco dentro da partida.

====================================================================
9. INTERFACE COMPLETA — TUDO QUE O JOGADOR VÊ E TOCA
====================================================================
9.1 HOTBAR (barra de itens rápidos)
- Posição: embaixo da tela, centralizada, acima da borda inferior com folga.
- 8 espaços quadrados de 56 x 56 px, lado a lado com 6 px de distância,
  fundo escuro semitransparente #14100C a 70%, borda fina #8A6A45, cantos
  levemente arredondados.
- Cada espaço mostra: ícone do item desenhado por código (lâmina, lança,
  tambor de chão, lança-cabo, cantil, escudo, comida, recipiente de água),
  número da tecla 1 a 8 pequeno no canto superior esquerdo do espaço, e
  quantidade empilhada no canto inferior direito quando maior que 1.
- Seleção: teclas 1 a 8 e rodinha do mouse. Espaço selecionado ganha borda
  âmbar #FFB02E grossa, brilho leve e sobe 4 px; o nome do item aparece por
  1,5 s acima da hotbar. Trocar de item mostra a animação de guardar um e
  puxar o outro (0,35 s), nunca troca instantânea sem movimento.
- Item que acaba: ícone fica cinza e riscado, som curto de "acabou", e se
  estava equipado, a mão fica vazia. Item novo pego voa do chão até o espaço
  da hotbar com animação, se houver espaço livre; senão vai ao inventário.

9.2 VIDA, ÁGUA, BARULHO E ESTADOS NA TELA
- Vida: barra horizontal vermelha #C63A2E de 220 x 14 px no canto inferior
  esquerdo, número atual/máximo ao lado. Ao tomar dano, um pedaço branco da
  barra mostra quanto perdeu e encolhe devagar em 0,8 s.
- Água: barra azul #3E9BD6 de 220 x 14 px logo acima da vida, com ícone de
  gota e porcentagem. Abaixo de 30% pulsa e a borda da tela ganha vinheta
  azulada seca; abaixo de 15%, visão embaça nas bordas.
- Dano tomado: bordas da tela avermelham na direção de onde veio o golpe
  (arco vermelho no lado certo), tremor curto de câmera, som de impacto.
  Cura e beber: brilho verde-azulado suave subindo pela barra.
- Medidor de barulho: barra fina central inferior de 260 px, enche de verde
  #5FA84A até 40, amarelo #E8B93E até 75, vermelho #D63A2E acima. Acima de
  90 pisca; em 100, texto "ELE ESTÁ VINDO" pisca em vermelho e os tambores
  começam. Ícone de orelha ao lado. Na rocha, o medidor ganha ícone de
  pedra e para de subir, deixando claro que ali é seguro.
- Fôlego: correr por mais de 12 s seguidos cansa: barra fina branca aparece
  sobre a hotbar, velocidade cai para andar até recuperar em 4 s parado ou
  andando. Agachado e parado recuperam mais rápido.
- Temperatura do traje: ícone de termômetro ao lado da barra de água que
  muda de azul (resfriado na sombra) para laranja (esquentando no sol),
  mostrando por que a água está caindo rápido ou devagar.

9.3 INVENTÁRIO (Tab)
- Abre e fecha com Tab ou Esc, o jogo pausa com ele aberto, fundo escurece e
  desfoca a partida atrás.
- Grade de 6 x 5 espaços no centro, mesmo visual da hotbar, com categorias
  em abas no topo: Tudo, Armas, Equipamentos, Recursos, Água e comida.
- Clicar num item seleciona; clicar em outro espaço move; arrastar com o
  mouse também move. Arrastar para a hotbar (visível embaixo do inventário)
  coloca o item no acesso rápido. Botão direito usa o item (beber, comer,
  equipar). Tecla G com item selecionado joga fora no chão à frente (Q é só o escudo, nunca joga item fora).
- Ao passar o mouse: caixa de descrição com nome, o que faz, quantidade,
  peso e preço em Âmbar. Capacidade da mochila mostrada como "Âmbar 14/20"
  e peso total; mochila cheia impede pegar mais e mostra aviso.
- Equipamentos vestidos aparecem num desenho do personagem à esquerda do
  inventário: traje, botas, escudo, mochila, com o nível de cada um.

9.4 MAPA E BÚSSOLA
- Bússola fina no topo central da tela com N, L, S, O e marcadores que
  deslizam conforme o jogador gira: base (casa âmbar), acampamento aliado
  (tenda verde), acampamento inimigo descoberto (tenda vermelha), depósito
  de Âmbar próximo (ponto âmbar), objetivo (losango branco pulsante).
- Mapa (M): tela cheia com o deserto visto de cima em cores de areia, áreas
  desbloqueadas claras e bloqueadas cobertas por tempestade desenhada com
  cadeado, ícones iguais aos da bússola, posição e direção do jogador,
  distância ao passar o mouse num ícone, legenda no canto. Pausa o jogo.

9.5 MENSAGENS, DIÁLOGOS E TUTORIAIS
- Avisos no topo central, um de cada vez, 4 s cada, com ícone: objetivo
  novo, objetivo concluído, tributo chegando em X dias, tempestade vindo,
  área desbloqueada, aliado recrutado, mochila cheia, verme chamado.
- Diálogo com morador/aliado: chegar perto e apertar E abre caixa embaixo
  da tela com nome, retrato simples do personagem, fala em texto grande e
  botões de resposta quando houver escolha (comércio, recrutar, missão).
  O mundo continua atrás, câmera enquadra os dois de lado.
- Dicas contextuais na primeira vez de cada mecânica, caixa pequena no canto
  com a tecla desenhada: primeira coleta, primeiro barulho alto, primeira
  vez na rocha, primeiro tambor, primeiro lança-cabo, primeira sede,
  primeiro tributo. Cada dica aparece uma vez por save e pode ser desligada
  nas configurações.
- Legendas de sons importantes para quem joga sem som: "[ronco grave ao
  longe]", "[tambor batendo]", "[tiros à esquerda]" em texto pequeno embaixo,
  liga/desliga nas configurações.

====================================================================
10. COLETA DETALHADA — ÂMBAR, ITENS, SAQUE, LOJA E FABRICAÇÃO
====================================================================
10.1 COLETAR ÂMBAR À MÃO
- O depósito se anuncia de longe: brilho âmbar pulsando, partículas douradas
  subindo em espiral, som de cristal bem baixo ao chegar a 15 m.
- Chegar a 2,5 m: aparece no centro inferior "Segure E para coletar" com o
  desenho da tecla. Segurando E, barra de progresso circular em volta do
  ponto central enche em 1,5 s por unidade, personagem ajoelha e cava,
  cada unidade salta em arco do depósito até a mochila com brilho e som de
  cristal, contador da hotbar/interface sobe com animação e texto "+1 Âmbar"
  flutua e some. Soltar E ou andar interrompe e o personagem levanta.
- O depósito esvazia visualmente: cristais encolhem a cada unidade, com 10
  unidades por depósito; vazio, vira monte de areia escura e reaparece cheio
  no amanhecer seguinte. 12 depósitos na área inicial, mais nas áreas novas,
  depósitos ricos de 25 unidades nas áreas desbloqueadas.
- Mochila cheia (20, ou 40 com mochila grande): coleta para, aviso "Mochila
  cheia — entregue na base ou guarde no acampamento", som grave curto.

10.2 MÁQUINA COLETORA DO JOGADOR
- Comprada na oficina/loja por 120 Âmbar, vira item colocável: selecionar na
  hotbar mostra fantasma translúcido verde onde ela vai ficar sobre um
  depósito; clique confirma, animação de montar em 2 s com poeira.
- Ligar/desligar com E olhando para ela. Ligada: pá giratória cavando sem
  parar, esteiras tremendo, fumaça fina, luz âmbar piscando, poeira atrás,
  barulho +25 contínuo no medidor, rende 2 unidades por segundo para o
  tanque transparente (capacidade 100), Âmbar visível subindo no tanque.
- Recolher: E perto dela abre menu pequeno "Recolher Âmbar (X no tanque) /
  Desligar / Desmontar e levar". A coletora consome o depósito: cada 5 unidades no tanque gastam 1 unidade do depósito; depósito vazio, ela para e a luz fica vermelha, e o jogador desmonta e leva para outro depósito. Recolher transfere para a mochila até
  encher, com animação de unidades voando. Tanque cheio: máquina para e luz
  fica verde fixa. Inimigos atacam a coletora se virem; o verme chamado pelo barulho dela mira a COLETORA primeiro (é o ponto do barulho), pode danificá-la no mergulho e só depois ronda atrás do jogador. Ela tem 200 de vida,
  barra de vida aparece ao olhar para ela, fumaça aumenta conforme o dano.
- Coletora inimiga: já vem trabalhando nos acampamentos inimigos e em
  depósitos ricos, com 1 a 3 soldados guardando. Destruir (300 de vida)
  rende todo o Âmbar do tanque dela espalhado no chão para pegar, atrai
  reforço de soldados em 20 s e o barulho da destruição pode chamar o verme.

10.3 ITENS NO CHÃO, SAQUE E BAÚS
- Item no chão: flutua girando devagar a 0,4 m do chão, brilho suave na cor
  da raridade (comum branco, bom verde, raro âmbar), nome flutuando acima
  ao chegar a 4 m, "E — Pegar" ao chegar a 2 m. Pegar faz o item voar para
  a hotbar/inventário com som curto.
- Saque de inimigo derrotado: cai ao lado do corpo — Âmbar em montinhos,
  munição ou peças, e o recipiente de água lacrado (cilindro cinza com tampa
  vermelha e símbolo de gota riscada, nome "Água não tratada"). Pegar o
  recipiente não bebe: ele vai ao inventário e só vira água boa no filtro
  da base, rendendo 1 carga de cantil por recipiente.
- Baús e caixas em acampamentos: caixa de madeira com fecho brilhante,
  E abre com animação da tampa e menu de conteúdo em grade igual ao
  inventário, clicar transfere. Baú de acampamento inimigo tem mais Âmbar e
  equipamento; baú aliado tem água e comida.
- Comida: tâmaras do deserto e ração seca restauram vida devagar e um pouco
  de água; aparecem na hotbar, comer leva 2 s com animação e som.

10.4 LOJA, FABRICAÇÃO, ENTREGAR E TRIBUTO (telas de menu)
- Loja do acampamento aliado e da vila: menu com lista de itens à esquerda
  (ícone, nome, preço em Âmbar), descrição e desenho grande do item à
  direita, seu Âmbar no topo, botões Comprar e Vender (vender paga metade).
  Item sem dinheiro fica cinza com preço em vermelho.
- Fabricação na oficina da vila: menu igual, cada receita mostra custo em
  Âmbar e peças, tempo de fabricação com barra de progresso e o ferreiro
  trabalhando ao fundo. Equipamentos da seção 12 são comprados ou fabricados.
- Entregar Âmbar na base: E na caixa de entrega transfere tudo da mochila
  com animação de unidades voando e contador subindo; Âmbar guardado é o
  que conta para evoluir a base e pagar tributo.
- Tela de escolha do tributo: quando o Consórcio cobra, a Fragata desce,
  sino toca, e abre tela com três cartas grandes lado a lado — Pagar
  (valor atual), Ajudar a vila, Gastar com você — cada uma com o que ganha
  e o que perde escrito em português claro, exatamente como na seção 12.
  Escolher fecha a tela e o mundo reage na hora (fragata parte, moradores
  comemoram, ou soldados descem).

====================================================================
11. SISTEMAS DE SOBREVIVÊNCIA E DO VERME (números fechados)
====================================================================
11.1 ÁGUA, CALOR, VIDA
- Água 100%. No sol: andando perde 1% a cada 6 s, correndo 1% a cada 3 s,
  parado 1% a cada 10 s. À noite ou na sombra: metade da perda. Parado na
  sombra por 5 s, o traje resfria (ícone fica azul) e a perda cai para
  1% a cada 30 s até sair da sombra. Traje reforçado corta toda perda em
  30%, avançado em 50%. Esses números já incluem o traje básico.
- Abaixo de 30% de água: visão embaçada nas bordas, sem correr, respiração
  pesada. Em 0%: perde 2 de vida por segundo. Vida máxima 100, regenera
  1 por segundo se água acima de 50% e sem tomar dano há 10 s.
- Cantil: 1 carga devolve 25% de água. Começa com 2 cargas, cantil grande
  leva 4. Recarrega na base, no filtro e no acampamento aliado.
- Dormir na cama da base ou do acampamento passa o tempo até o amanhecer,
  restaura vida toda, água cai 15% durante a noite, Âmbar guardado seguro.

11.2 BARULHO E VERME
- Medidor de 0 a 100, por segundo: parado -10, passo silencioso -4, andando
  +4, coletando à mão +6, correndo +12, máquina coletora ligada +25,
  escudo ligado +20, tiro de inimigo +15 por tiro, explosão ou coletora
  destruída +40 de uma vez. Em cima de rocha, o medidor não sobe e cai
  -10 por segundo. O barulho é do lugar onde o som acontece: inimigo atirando
  longe chama o verme para lá, não para o jogador.
- Dentro da vila/base e de acampamento aliado, o medidor tem teto de 60 (o povo vive fazendo barulho ali há gerações e o verme aprendeu a ignorar); fora, vale a regra cheia. Depois que um verme ataca e vai embora, há 60 s de respiro em que o medidor tem teto de 80, para o jogador conseguir sair do lugar. Em 100, o verme mais próximo da área vem para o ponto do barulho:
  aviso de 3 s (chão treme, areia vibra, ronco, tambores), nasce a 120 m,
  aproxima na velocidade do tamanho dele, salta em arco e mergulha. Na areia
  dentro do raio da boca ao cair: engolido, morte. Na rocha: ele ronda 10 s,
  mergulha e vai embora, medidor volta a 0. Filhote morde em vez de engolir:
  15 de dano por mordida, 40 de vida, pode ser morto e rende Âmbar e água
  não tratada. Verme médio e grande não morrem com arma comum: fogem depois
  de 3 mergulhos sem pegar ninguém.
- Verme grande abre funil de areia de 20 m de raio que puxa o jogador para o
  centro a 3 m/s; correr para fora ou subir em rocha escapa.

11.3 CHAMAR E MONTAR (passo a passo com tempos)
1. Selecionar o tambor na hotbar e apertar F: personagem finca o tambor na
   areia em 1,2 s, martelo mecânico começa a bater a cada 2 s, anel de
   vibração se espalha pelo chão a cada batida, som grave que o jogador
   sente na câmera com tremor leve. O verme chega em 15 s vindo em linha
   reta para o tambor, rastro levantado visível de longe.
2. Com lança-cabo equipado, ficar ao lado do caminho do verme. Quando ele
   passar a menos de 12 m, aparece anel de mira sobre o corpo dele que
   encolhe; apertar E com o anel verde (janela de 0,7 s) prende o cabo com
   som de garra cravando. Apertar fora da janela: erra, é derrubado pela
   onda de areia, perde 30 de vida e o cabo precisa recarregar por 5 s.
3. Cabo preso: segurar W sobe pelo cabo em 3 s, corpo balançando, A/D
   equilibra contra o balanço do verme; errar o equilíbrio duas vezes
   seguidas derruba na areia com 15 de dano.
4. Montado nas costas, entre as placas: A/D viram o verme com curva larga e
   suave, Shift acelera até 1,5x a velocidade dele com mais tremor e vento,
   Espaço desce deslizando pela lateral e cai rolando na areia sem dano se
   a velocidade do verme estiver abaixo de 8 m/s. O verme cansa em 90 s:
   aviso sonoro e visual aos 75 s, aos 90 mergulha e derruba o jogador.
5. Lança-cabo simples monta só no médio, duplo no grande, botas de garra
   dobram a janela de equilíbrio. Montado, barulho não chama outro verme.
   Atravessar o deserto montado é a forma rápida de viajar: mostre o mapa
   desbloqueando por onde o verme passa.

====================================================================
12. BASE, ACAMPAMENTOS, TRIBUTO, INIMIGOS, COMBATE E EQUIPAMENTOS
====================================================================
12.1 BASE EM 4 NÍVEIS (custo em Âmbar guardado, evolução com animação)
- Nível 1 Toca: buraco na rocha, cama, balde, caixa de entrega. Dormir e
  guardar. Começa assim. Relação base x vila, para não confundir: a Toca emprestada fica na borda da Vila das Fendas e é a SUA base; evoluir a base é expandir esse canto da vila (casa, oficina, muros), e os 13 moradores originais continuam morando nas 9 casas deles. Moradores novos dos níveis seguintes chegam de fora e ocupam casas novas construídas na evolução. "Sua fortaleza" (nível 4) é a vila murada; "fortaleza do imperador" é o lugar do Aldor no norte — são lugares diferentes.
- Nível 2 Casa (150 Âmbar): sala de pedra e barro, filtro de água (recipiente
  de água não tratada vira 1 carga de cantil em 10 s), 3 moradores chegam.
- Nível 3 Vila (400 Âmbar): oficina com forja e fabricação, reservatório que
  guarda 10 cargas de água, loja, 10 moradores, cercas e lanternas.
- Nível 4 Fortaleza (900 Âmbar): muros, duas torres com vigias, portão,
  hangar para naves, bandeiras âmbar, moradores e aliados defendem em ataque.
- Evoluir mostra andaimes e moradores trabalhando por 20 s de jogo, depois a
  construção nova aparece com som de sino e aviso "Base evoluiu".

12.2 ACAMPAMENTOS E ALIADOS
- Acampamento temporário (B): tenda, fogueira e caixa onde o jogador estiver
  em areia plana; montar leva 3 s, desmontar 2 s e volta ao inventário.
  Dormir, resfriar, guardar Âmbar na caixa. À noite, 30% de chance de
  saqueadores atacarem; fogueira acesa reduz a chance pela metade.
- Acampamento aliado: comércio, missões simples (entregar Âmbar, escoltar,
  defender coletora), recrutar aliado por 60 Âmbar ou completando a missão
  dele. Aliado segue, luta, opera coletora e pode ser mandado guardar um
  ponto. Máximo de aliados seguindo: 4; o resto fica na base.
- Acampamento inimigo: soldados patrulhando em rotas, coletora inimiga
  trabalhando, caixas de Âmbar, jaula com 1 a 3 prisioneiros. Libertar
  prisioneiro (E na jaula por 3 s) faz dele aliado grato sem custo.
  Limpar o acampamento marca no mapa e rende saque grande uma única vez.

12.3 TRIBUTO DO CONSÓRCIO
- A cada 7 dias de jogo, a Fragata desce perto da base, sino toca, tela de
  escolha abre (seção 10.4). Primeiro tributo: 50 Âmbar, cada seguinte +25.
  Pagar: uma semana de paz, fragata parte. Ajudar a vila: moradores novos,
  oficinas e segredos do povo (depósitos escondidos marcados no mapa), mas
  vila com menos água por 2 dias e moradores tristes se não houver Âmbar
  para os dois. Gastar com você: escudo, traje, armas e nave com desconto
  na loja por 1 dia, mas o Consórcio manda um esquadrão de soldados no dia
  seguinte e a vila para de produzir até o próximo tributo.

12.4 INIMIGOS (vida, dano, comportamento)
- Soldado: 60 de vida, tiro a cada 2 s tirando 10, marcha em trio, procura
  cobertura em rocha, avança quando o jogador recarrega ou bebe.
- Guarda pesado: 180 de vida, golpe de lança tirando 25 com antecipação
  longa, escudo bloqueia golpe frontal, vulnerável pelas costas e ao verme.
- Atirador: 40 de vida, mira visível por 2 s, tiro tirando 35, muda de
  posição depois de 2 tiros, foge se o jogador chegar perto.
- Saqueador: 50 de vida, duas lâminas tirando 12 por golpe em sequência
  rápida, cerca pelos lados em dupla, rouba Âmbar da mochila se acertar 3
  golpes seguidos e tenta fugir com ele.
- Comandante: 350 de vida, combos de 3 golpes de lâmina (15 cada), escudo
  redondo, chama reforço de 3 soldados ao cair para metade da vida, recua
  para a Fragata se ficar sozinho. Aparece no acampamento inimigo maior e
  no ataque do tributo não pago.
- Todos fazem barulho que chama o verme para a posição deles. Inimigo morto
  cai, larga saque (seção 10.3) e some depois de 60 s. Inimigo não entra em
  cima de rocha alta nem dentro da base com portão fechado.

12.5 COMBATE DO JOGADOR
- Lâmina: golpe tirando 18, combo de 3 com terceiro tirando 28, alcance
  1,8 m. Lança: 24 de dano, alcance 2,6 m, mais lenta. Defender com clique
  direito reduz dano pela metade e empurra o inimigo 1 m se bloquear no
  instante certo. Escudo de energia (Q): bloqueia tiros por 8 s, não
  bloqueia golpe lento do guarda nem mordida de verme, faz barulho +20.
- Recuo e reação: inimigo sacode ao tomar golpe, pisca em vermelho por
  0,1 s, barra de vida pequena aparece sobre a cabeça dele durante a luta.
  Jogador tomando dano: seção 9.2. Sem sangue, sem desmembramento: derrota
  é queda e poeira.
- Fugir é sempre opção: inimigo desiste depois de perseguir 80 m ou se o
  jogador subir em rocha alta e ficar 10 s fora da vista.

12.6 EQUIPAMENTOS E PREÇOS (Âmbar)
Traje reforçado 40 (perda de água -30%) · traje avançado 100 (-50%) ·
cantil grande 25 (4 cargas) · mochila grande 30 (40 de Âmbar) · tambor de
chão 15 · lança-cabo simples 60 (verme médio) · lança-cabo duplo 140
(verme grande) · botas de garra 35 · escudo de energia 80 · máquina
coletora 120 · lâmina melhorada 70 (dano 26) · lança 50. Cada equipamento
comprado aparece no corpo do personagem e no desenho do inventário.

12.7 NAVES E TEMPESTADE
- Arraia (200): voa baixo a até 25 m, velocidade 18 m/s, pousa em areia
  plana, consome Âmbar como combustível (1 a cada 10 s de voo). Cargueiro
  (400): carrega a coletora pendurada, 14 m/s, pousa só em área aberta.
  Fragata do Consórcio: só evento de tributo e ataque, não pilotável.
- Tempestade com 30 s de aviso derruba nave voando se não pousar; pousada,
  fica coberta de areia e precisa de 5 s para decolar de novo.

====================================================================
13. HISTÓRIA E CAMPANHA — COMEÇO, MEIO E FIM (obrigatório)
====================================================================
O jogo tem história com começo, meio e fim, contada jogando: cena curta,
diálogo curto com legenda, objetivo novo. Nada de texto longo parado na
tela, nada de vídeo que não dá para pular (segurar Espaço pula qualquer
cena). Cada capítulo abaixo é um objetivo principal; entre eles o jogador
explora livre. A campanha inteira leva de 3 a 5 horas.

13.1 ABERTURA — como o jogo começa (primeiros 5 minutos)
- Cena inicial (40 s, pulável): amanhecer. Uma Arraia avariada, soltando
  fumaça, cai deslizando numa duna a 300 m da vila das Fendas. O personagem
  sai da cabine, olha o deserto infinito, o cantil quase vazio (1 carga) e
  a nave quebrada atrás dele. Sem narração: só vento, metal esfriando e,
  longe, um ronco grave de verme que faz a areia vibrar. Título do jogo
  aparece sobre a duna e some. Controle liberado.
- Quem te recebe: seguindo a fumaça, chega MIRA, a vigia da vila — mulher
  de 30 anos, traje areia #B8956A com lenço verde-água #2E7D74, óculos âmbar
  levantados na testa, lança nas costas. Fala dela, com legenda: "Caiu do
  céu e não morreu. O deserto gosta de você. Vem, antes que ele mude de
  ideia." Ela anda na frente e o jogador segue: é assim que aprende a andar,
  correr e olhar, sem tela de tutorial.
- No caminho, ela aponta um depósito de Âmbar brilhando: primeira coleta
  guiada (segurar E). Depois o chão treme de leve e ela manda subir na
  rocha: primeiro aviso de verme, sem ataque, só o rastro dele passando a
  60 m. O jogador aprende barulho e rocha segura vendo, não lendo.
- Chegando na vila, o ancião TOMÁS — 70 anos, barba branca, capa marrom
  #6B4A2F, bengala de osso — recebe o jogador na praça: "Quem cai aqui,
  trabalha aqui. Colete Âmbar, pague sua água, e a vila é sua casa." Primeira
  missão oficial: coletar e entregar 50 Âmbar na toca que a vila empresta.
- A nave quebrada fica no mapa como marco: dá para voltar, pegar peças dela
  (vira material de fabricação) e, no capítulo 6, consertar ela de graça.

13.2 A VILA INICIAL — Vila das Fendas
- Tamanho: 9 casas em volta de uma praça de terra batida de 30 m de
  diâmetro, encostada numa parede de rocha que faz sombra à tarde.
- Casas: paredes de pedra clara #C9B18C e barro #A67C52, telhado plano de
  madeira escura #5E3D22 com vigas aparecendo, porta de madeira, uma janela
  com cortina colorida (cada casa uma cor: vermelho #B03A2E, azul #2E5A88,
  verde #3E7A3A, amarelo #D9A441), tamanho de 5x4 m a 8x6 m, altura de 3 m.
  Por dentro (dá para entrar em todas): cama, mesa, baú, tapete colorido,
  lamparina acesa à noite. Casa do Tomás é a maior, com varanda e sino.
- Prédios da praça: poço/reservatório de pedra com roda de madeira e balde
  (onde recarrega o cantil pagando 5 Âmbar ou trabalhando), oficina da
  ferreira LIA (forja acesa, bigorna, prateleira de ferramentas — compra,
  venda e fabricação), armazém do Âmbar (porta de ferro, é onde entrega),
  torre de vigia de madeira de 12 m com sino no topo, cercado com 6 cabras
  do deserto (pelo marrom, chifres curvos, balem e fogem se correr perto).
- Moradores com nome, função e rotina (acordam, trabalham, comem na praça
  ao meio-dia, dormem à noite; todos de traje completo fora de casa, sem
  lenço dentro da vila): TOMÁS ancião (dá missões principais), MIRA vigia
  (ensina verme e montaria), LIA ferreira (loja e fabricação, avental de
  couro #7A4A28, braços fortes), RUI aguadeiro (cuida do poço, vende água),
  SARA tecelã (vende trajes, tece na varanda), BETO e NINA crianças (correm
  na praça, escondem-se do jogador, contam segredos do mapa), mais 6
  moradores de fundo com rotina simples. Total inicial: 13 pessoas.
- O que dá para fazer na vila: dormir na toca emprestada, comprar e vender,
  fabricar, recarregar água, pegar missões secundárias (entregar Âmbar,
  escoltar coletora, espantar saqueadores), ouvir fofoca que marca lugares
  no mapa, treinar combate com a Mira num cercado de areia.

13.3 CAMPANHA EM CAPÍTULOS (na ordem, um objetivo principal por vez)
Capítulo 1 — SOBREVIVER (a abertura acima): entregar 50 Âmbar, aprender
  água, barulho e rocha. Desbloqueia: toca própria e a vila inteira.
Capítulo 2 — A VILA CRESCE: evoluir a base para Casa, conhecer o filtro de
  água, primeira máquina coletora defendida de saqueadores. Cena: Lia
  entrega a coletora falando "Ela grita Âmbar pro deserto inteiro. Defende
  ela ou foge dela." Desbloqueia: fabricação e recrutar o primeiro aliado.
Capítulo 3 — O TRIBUTO: a Fragata desce, o comandante VAREK (ver 13.4)
  cobra 50 Âmbar e humilha a vila, levando o sino da torre "como garantia".
  O jogador escolhe pagar, ajudar a vila ou gastar consigo (seção 12.3) e
  sente a consequência. É a primeira injustiça: mesmo pagando, Varek quebra
  o reservatório "por atraso". Desbloqueia: missões de resistência e o mapa
  além das dunas próximas.
Capítulo 4 — O VERME É SEU: Mira ensina o tambor e o lança-cabo numa missão
  guiada; primeira montaria num verme médio atravessando 800 m de deserto
  até um depósito rico. Cena: montado pela primeira vez, a música entra
  com percussão e coro, e a Mira grita da rocha "Agora o deserto anda com
  você!" Desbloqueia: montaria livre e áreas do mapa atrás do mar de dunas.
Capítulo 5 — LIBERTAR E JUNTAR: libertar os 3 acampamentos inimigos do
  anel próximo, soltar prisioneiros, recrutar até 5 aliados, destruir 2
  coletoras inimigas. Cada acampamento libertado vira aliado (13.6). Cena:
  prisioneiros libertos ajoelham na areia e o mais velho fala "A gente
  ouviu falar de você antes de ver você." Desbloqueia: base nível Vila e
  aliados operando coletoras sozinhos.
Capítulo 6 — O ESCOLHIDO (sem profecia): depois de libertar o terceiro
  acampamento e defender a vila de um ataque de retaliação do Consórcio
  (12 soldados em 3 ondas, com a Fragata sobrevoando), o povo passa a te
  chamar de "o Coletor" com respeito, crianças imitam sua capa, e Tomás
  entrega o lenço verde-água da vigia-chefe: "Não é profecia, menino. É
  conta: você fez, a gente viu." O visual do personagem ganha o lenço
  verde-água #2E7D74 daí em diante. Desbloqueia: consertar a Arraia da
  abertura e voar. Essa Arraia consertada é sua de graça; o preço de 200 Âmbar da seção 6.8/12.7 é para comprar outra se a sua for destruída sem conserto.
Capítulo 7 — O EXÉRCITO DA AREIA: evoluir para Fortaleza, juntar 10
  aliados, libertar os acampamentos restantes, montar num verme grande,
  reunir os aliados na praça numa cena com tambores. O Consórcio responde
  fechando o poço da vila com guardas: missão de retomar a água. Cena:
  Varek aparece na Fragata e fala pelo alto-falante "Entreguem o Coletor e
  a água volta." Ninguém se mexe. Desbloqueia: o caminho para a fortaleza
  do imperador aparece no mapa.
Capítulo 8 — O COLOSSO: com dois aliados, chamar e montar o Colosso de
  200 m numa missão em três partes (atrair com 3 tambores ao mesmo tempo,
  prender dois cabos, equilibrar com os aliados segurando as cordas).
  Travessia final montado no Colosso, com os aliados em vermes médios ao
  lado e a Arraia voando acima: é a imagem do jogo. Desbloqueia: batalha
  final.
Capítulo 9 — A QUEDA DO CONSÓRCIO: batalha final na fortaleza (13.4),
  derrota do império e escolha final. Depois: mundo livre, vila reconstruída
  com o sino de volta, missões secundárias e coletar o que quiser.

13.4 O IMPÉRIO, O IMPERADOR E A BATALHA FINAL
- O Consórcio: império que controla a água e cobra tributo em Âmbar de
  todas as vilas do deserto. Soldados de branco sujo e azul-aço, fragatas,
  coletoras industriais. Não é maldade de desenho: é burocracia com arma —
  eles cobram, carimbam e punem.
- O imperador: ALDOR VANE, 60 anos, alto e magro, rosto comprido, cabelo
  branco penteado para trás, barba curta branca, pele pálida de quem nunca
  pega sol. Traje: túnica longa branco-gelo #E8E4DA com bordas douradas
  #C9A227, peitoral de metal azul-aço #4A6B8A com o símbolo do Consórcio
  (um círculo com uma gota), capa azul-escura #1E2E4A arrastando no chão,
  luvas pretas, anel com pedra de Âmbar no dedo. Nunca usa máscara: ele
  quer que vejam o rosto dele. Personalidade: calmo, educado e cruel —
  nunca grita, trata gente como número. Falas dele: "Água é ordem. Ordem
  é minha." / "Você coletou muito. Agora devolva." / na derrota: "Sem mim,
  vocês morrem de sede em um ano." 
- O comandante VAREK, braço direito dele: 45 anos, armadura branca e
  dourada (seção 6), cicatriz no rosto, é o chefe que aparece no tributo,
  na retaliação e no duelo final. Fala pouco, obedece tudo.
- A fortaleza do imperador: no extremo norte do mapa, a 850 m da vila,
  encostada numa montanha de pedra negra. Muralha circular de pedra escura
  #3A3A42 de 18 m de altura e 220 m de diâmetro, 6 torres de 26 m com
  atiradores, portão duplo de metal azul-aço de 10 m com o símbolo da gota,
  hangar com 2 fragatas pousadas, pátio interno com coletoras industriais,
  quartel, prisão com 8 celas, reservatório gigante de água roubada
  (tanque de vidro e metal de 20 m, água azul brilhando dentro — é o
  coração da fortaleza) e, no centro, a torre do trono de 40 m: sala
  circular de pedra clara, janelas altas, tapete azul-escuro, trono de
  metal e Âmbar sobre uma plataforma de 5 degraus, mapa do deserto na
  parede com as vilas marcadas como números.
- Guarda da fortaleza (quantidades fechadas): 24 soldados em patrulha nos
  muros e no pátio, 8 guardas pesados (4 no portão, 4 na torre do trono),
  6 atiradores nas torres, 12 soldados de reserva no quartel que entram em
  2 ondas, o comandante Varek e o imperador Aldor. Total: 52 inimigos.
- Batalha final em 5 fases, sem tela de carregamento entre elas:
  Fase 1, a chegada: você chega montado no Colosso com os aliados; o
  Colosso derruba o portão com uma cabeçada (cena de 10 s, poeira e sino
  de alarme), depois mergulha e some — o resto é a pé, com seus aliados.
  Fase 2, o pátio: lutar contra as ondas de soldados e guardas pesados
  enquanto aliados seguram o portão; objetivo secundário: abrir a prisão e
  libertar 8 prisioneiros que lutam com você.
  Fase 3, o reservatório: subir nas torres, calar os atiradores e abrir as
  válvulas do tanque gigante — a água começa a escoar para o deserto por
  canais, e os soldados hesitam ao ver a água indo embora.
  Fase 4, o duelo: Varek sozinho no pátio vazio, combos mais rápidos,
  chama 3 soldados na metade da vida; ao cair, ele larga a lâmina e fala
  "Eu só cumpria ordens." O jogador escolhe poupar ou prender (botão na
  tela); poupado, ele vira aliado no mundo livre.
  Fase 5, o trono: subir a torre, Aldor espera sentado. Ele não luta de
  espada: luta com o escudo de energia da sala e drones de defesa (4
  drones que atiram, destruir os geradores nos cantos desliga o escudo).
  Sem escudo, ele se levanta, tira o anel de Âmbar e oferece: "Fique com
  tudo. Só não abra o reservatório." Aí vem a escolha final.
- Escolha final (duas, com cena diferente para cada):
  A) DEVOLVER A ÁGUA: abrir o reservatório inteiro, os canais levam água
     para as vilas, Aldor é preso e levado para trabalhar no poço da vila
     das Fendas (aparece no mundo livre, de traje simples, puxando balde).
     Final: festa na praça, sino de volta na torre, crianças com copo de
     água, Tomás fala "Agora a areia é nossa." Você vira guardião, não rei.
  B) GOVERNAR: sentar no trono, manter o Consórcio com você no comando,
     tributo acaba mas a fortaleza é sua, Aldor vira conselheiro preso na
     torre. Final: você de capa azul-escura olhando o deserto da torre,
     Mira fala de baixo "Cuidado pra não virar ele." Mundo livre com a
     fortaleza como base extra e soldados te saudando.
- Depois do final: continuar jogando livre no mesmo mundo, com a escolha
  refletida (vila com água e festa, ou fortaleza sua), missões secundárias
  restantes, depósitos e vermes para sempre. Novo jogo mantém as
  configurações.

13.5 QUANTIDADES NO MUNDO (números fechados, não inventar outros)
- Mapa jogável: 1.200 x 1.200 m, parecendo infinito pela névoa; vila das
  Fendas no sul, fortaleza do imperador no norte a 850 m de distância de
  viagem (caminho com dunas e marcos), acampamentos espalhados entre os dois.
- Acampamentos aliados: 4 (tamanhos de 4 a 8 tendas/casas, 6 a 14 pessoas
  cada). Acampamentos inimigos: 6 (3 pequenos no anel próximo, 2 médios,
  1 grande com o comandante antes do final), cada um com 6 a 21 inimigos:
  pequeno = 4 soldados + 1 guarda + 1 atirador; médio = 7 soldados + 2
  guardas + 2 atiradores + 2 saqueadores; grande = 10 soldados + 3 guardas
  + 3 atiradores + 4 saqueadores + comandante. Cada acampamento inimigo tem
  1 coletora inimiga e jaula com 1 a 3 prisioneiros.
- Patrulhas no deserto: grupos de 3 soldados marchando entre acampamentos,
  4 patrulhas ativas por vez; saqueadores em duplas perto de depósitos
  ricos, 3 duplas por vez. Inimigo de patrulha respawna depois de 1 dia de
  jogo; inimigo de acampamento conquistado NÃO volta nunca.
- Moradores da sua base: Toca 0, Casa 3, Vila 10, Fortaleza 18 (além dos
  13 da vila inicial, que viram sua gente conforme a base evolui). Aliados
  seguindo você: máximo 4; aliados recrutados no total: até 14, o resto
  guarda a base e opera coletoras.
- Depósitos de Âmbar: 12 no anel inicial, +8 por área desbloqueada, total
  36 no mapa inteiro; reaparecem a cada amanhecer. Coletoras inimigas: 6
  (uma por acampamento inimigo) + 2 soltas em depósitos ricos guardadas por
  patrulha. Rochas seguras: nunca a mais de 80 m uma da outra em área
  jogável. Casas por povoado: vila inicial 9, acampamento aliado 4 a 8,
  acampamento inimigo 3 a 6 construções, fortaleza do imperador como em 13.4.

13.6 CONQUISTA E REPUTAÇÃO
- Conquistar acampamento inimigo: derrotar todos os inimigos dele e libertar
  os prisioneiros; então a bandeira azul-aço do Consórcio cai e sobe a sua
  bandeira âmbar #FFB02E com o símbolo do sininho, moradores voltam em 1
  dia de jogo, o lugar vira acampamento aliado com comércio e recrutamento,
  e o mapa marca com ícone âmbar. Nunca volta a ser inimigo.
- Desbloquear área do mapa: áreas atrás do mar de dunas, do cânion e da
  montanha negra abrem por capítulo da campanha (montaria, Arraia, Colosso),
  com aviso "Nova área: ..." e o mapa revelando aquela parte. Antes disso,
  tempestade de areia permanente bloqueia a passagem com aviso claro.
- Reputação com o povo (0 a 100): sobe ao libertar acampamentos, ajudar no
  tributo e completar missões; com reputação alta, preços caem 20%,
  moradores dão presentes (água, Âmbar, mapa de depósito) e mais gente quer
  ser aliada. Medo do Consórcio (0 a 100): sobe ao destruir coletoras,
  recusar tributo e libertar acampamentos; com medo alto, patrulhas maiores
  e ataque de retaliação à base a cada 7 dias. As duas barras aparecem na
  tela do mapa e mudam com aviso na tela quando sobem.

====================================================================
14. SOM, OBJETIVOS, SALVAR E VITÓRIA
====================================================================
- Som todo original por Web Audio: vento grave contínuo que muda com a hora
  e a tempestade, grãos de areia, passos diferentes em areia, rocha e
  correndo, coleta de cristal, gole do cantil, sino da vila, alarme do
  tributo, tambor de chão batendo, ronco do verme crescendo com a
  proximidade, explosão de areia, percussão forte e coro sintético na
  montaria, tiros, lâmina cortando o ar, escudo zumbindo, máquina coletora
  trabalhando, fogueira estalando. Música: nota longa e baixa na exploração,
  tambores lentos no perigo acelerando com o verme, silêncio quase total
  antes do salto do verme.
- Objetivos sempre visíveis: os capítulos da campanha da seção 13.3, um de
  cada vez, com marcador no mapa e na bússola, mais objetivos secundários
  opcionais listados no inventário. Objetivo concluído: sino, aviso e
  próximo capítulo aparece. Fora dos objetivos, o jogador faz o que quiser.
- Vitória: terminar o capítulo 9, derrotar o Consórcio na fortaleza e fazer
  a escolha final (seção 13.4). Tela de vitória da seção 5.8 mostrando a
  escolha feita, tempo de jogo, acampamentos libertados e aliados, e
  continuar jogando livre no mundo depois do final.
- Salvar: progresso automático ao dormir, evoluir base, concluir objetivo e
  a cada 2 minutos; botão Salvar na pausa. Salva base, equipamentos, Âmbar,
  aliados, áreas desbloqueadas, dia/hora, configurações e posição. Continuar
  no menu carrega exatamente de onde parou.

====================================================================

====================================================================
15. REGRAS QUE FECHAM TODAS AS DÚVIDAS (não inventar diferente)
====================================================================
15.1 MORTE E RENASCIMENTO
- Ao morrer: tela de derrota da seção 5.7 com o motivo exato. "Recomeçar na
  base" acorda o jogador na cama da base (ou do acampamento temporário, se
  ele estava montado e mais perto) com vida 100, água 50%, cantil como
  estava, todos os equipamentos, base, aliados e Âmbar guardado intactos.
  O Âmbar que estava na mochila cai num saco âmbar no lugar da morte,
  marcado no mapa por 1 dia de jogo para recuperar; depois disso some.
  O relógio avança 2 horas de jogo, o verme some, inimigos voltam às
  patrulhas, aliados vivos voltam para a base. Morrer nunca apaga capítulo,
  conquista nem reputação. Não existe "game over" definitivo nem perder save.
15.2 SALVAR, CONTINUAR E NOVO JOGO
- 3 espaços de save no navegador, cada um mostrando capítulo, dia, tempo de
  jogo e Âmbar guardado. Salvar automático (seção 14) grava no espaço atual;
  salvar manual na pausa também. "Jogar" com save existente pergunta só
  "Continuar ou Novo jogo?"; Novo jogo sobre save ocupado pede confirmação
  escrita na tela antes de apagar. Configurações são separadas dos saves e
  sobrevivem a novo jogo. Se um save estiver corrompido, mostrar aviso em
  português e oferecer o salvamento automático anterior, nunca travar numa
  tela preta. Salvar montado no verme ou em combate é permitido, mas ao
  carregar o jogador nasce em pé no chão seguro mais próximo, nunca dentro
  do verme nem dentro de parede.
15.3 DIFICULDADE E ACESSIBILIDADE
- Dificuldade escolhida ao criar o jogo e trocável nas configurações:
  Fácil (dano recebido -40%, água cai 30% mais devagar, verme 10% mais
  lento), Normal (todos os números deste prompt, é o padrão), Difícil
  (dano recebido +40%, água cai 20% mais rápido, patrulhas com +1 soldado).
  Trocar de dificuldade nunca muda preços nem apaga progresso.
- Acessibilidade mínima obrigatória: remapear qualquer tecla nas
  configurações (com aviso se houver conflito), correr e agachar em modo
  segurar ou alternar, tamanho das legendas (pequeno/normal/grande),
  legendas de sons importantes (seção 9.5), reduzir tremor de câmera e
  clarões, ícones de estado com forma diferente além da cor (gota = água,
  coração = vida, orelha = barulho) para quem não distingue cores, e mira
  assistida opcional que puxa levemente o lança-cabo para o anel verde.
15.4 MOUSE, JANELA E PLATAFORMA
- Jogo de computador, teclado e mouse. Clicar em Jogar captura o mouse
  (pointer lock) para olhar em volta; Esc solta o mouse e abre a pausa;
  menus, inventário, mapa e diálogos usam cursor normal. Em celular ou
  janela muito pequena, mostrar aviso em português pedindo computador e
  teclado, sem quebrar o layout. Se o navegador não tiver WebGL, mostrar
  tela de erro em português explicando e sugerindo Chrome/Edge/Firefox
  atualizados. Entrega: um arquivo HTML jogável (código organizado em
  módulos por sistema dentro dele, ou pasta com index.html se o ambiente
  permitir vários arquivos); Three.js pode vir de CDN em versão fixa, e se
  a biblioteca não carregar, mostrar aviso claro em vez de tela branca.
15.5 DESEMPENHO (para não travar no computador do jogador)
- Meta: 60 FPS em computador comum na qualidade Média; mínimo aceitável:
  30 FPS estáveis na Baixa. Se ficar abaixo de 45 FPS por 10 s seguidos,
  baixar a qualidade um nível sozinho e avisar na tela (dá para desligar
  esse ajuste automático nas configurações). Usar instâncias para dunas,
  rochas, partículas e pegadas; detalhe cai com a distância (LOD): modelo
  completo até 60 m, simplificado até 200 m, só silhueta e neblina depois.
  Sombras: 1024 na Baixa, 2048 na Média/Alta. No máximo 40 inimigos e
  aliados ativos ao mesmo tempo; quem está longe só atualiza a cada 0,5 s.
  O contador de FPS das configurações mostra o número real, sem maquiagem.
15.6 FÍSICA, COLISÃO E QUEDA
- Personagem com cápsula de colisão de 0,35 m de raio; sobe degrau de até
  0,45 m sem pular; ladeira de areia até 35 graus anda, acima escorrega
  devagar; rocha escalável é a de lateral marcada com faixas claras.
  Dano de queda: até 4 m nada, de 4 a 8 m perde 10 de vida, acima de 8 m
  perde 25 e cai rolando. Não existe natação (não há água aberta no mapa).
  Nenhum personagem atravessa parede, rocha, casa ou outro personagem;
  aliado preso atrás de pedra por mais de 5 s e fora da vista reaparece
  discretamente perto do jogador, sem teleporte visível.
15.7 INIMIGOS: DETECÇÃO, FURTIVIDADE E FOGO AMIGO
- Inimigo enxerga o jogador a 45 m de dia, 25 m à noite, 15 m na tempestade,
  se houver linha de vista; agachado e parado, metade dessas distâncias.
  Ícone sobre a cabeça mostra o estado: "?" desconfiado por 2 s, "!" em
  combate. Barulho alto (medidor acima de 75) atrai patrulha próxima para
  investigar o ponto. Inimigo perde o jogador após 10 s sem ver nem ouvir.
  Fogo amigo desligado: aliado não fere jogador nem outro aliado, golpe do
  jogador em aliado não tira vida (só empurra de leve), e o verme é o único
  que machuca todo mundo sem distinção — é assim que se usa o deserto
  contra os inimigos.
15.8 KIT INICIAL, DURABILIDADE, RECARGAS E PREÇOS MENORES
- Kit ao começar: lâmina do coletor, cantil com 1 carga (enche na vila),
  hotbar com lâmina no espaço 1 e cantil no 2, resto vazio. Equipamento
  NUNCA quebra nem gasta durabilidade. Escudo de energia: 8 s ligado, 12 s
  de recarga com barra fina sobre a hotbar. Tambor de chão é reutilizável:
  um por vez, recolhe com E depois que o verme passa, nunca some do
  inventário. Lança-cabo tem cabo infinito, recarga de 5 s só ao errar.
  Preços menores fechados: tâmaras 5 Âmbar, ração seca 8, recarregar cantil
  na vila 5 por carga (grátis na sua base e em acampamento aliado), vender
  qualquer item paga metade do preço de compra. "Peças" são material de
  fabricação obtido da nave quebrada, de coletora destruída e de saque de
  comandante; receitas da oficina custam Âmbar e, nas melhores, também
  peças (lâmina melhorada: 70 Âmbar + 3 peças; escudo: 80 + 2 peças;
  lança-cabo duplo: 140 + 4 peças), sempre mostrado no menu antes de fabricar.
15.9 NAVES: COMO PILOTA
- E entra e sai (só pousada). W acelera para a frente, S freia e ré devagar,
  A/D viram, Espaço sobe, C desce, Shift impulso gastando combustível
  dobrado. Câmera atrás da nave, sempre terceira pessoa voando. Combustível
  é Âmbar da mochila (1 a cada 10 s); sem combustível, a nave plana e pousa
  sozinha sem explodir. Pouso em areia plana ou hangar; bater em rocha a
  baixa velocidade só para, em alta velocidade danifica a nave (conserto na
  oficina: 30 Âmbar) e nunca mata o jogador de uma vez.
15.10 NOITE, ANIMAIS E DIÁLOGOS
- Noite: água cai metade (já está na seção 11), lanternas da vila acendem,
  moradores dormem (loja fechada, mas o aguadeiro Rui vende água a qualquer
  hora), patrulhas inimigas usam lanterna visível de longe, saqueadores
  atacam mais, lanterna do traje (L) ilumina 12 m à frente sem gastar nada
  e sem fazer barulho, mas inimigo enxerga a luz a 30 m. Dormir pula para
  o amanhecer (seção 11.1).
- Animais: as 6 cabras da vila e cabras soltas perto de acampamentos
  aliados (pelo marrom, chifres curvos, balem, fogem de quem corre), lagartos
  pequenos que fogem das pegadas e pássaros do deserto voando em círculo
  longe. Animal nenhum ataca, nenhum é caçado, nenhum rende item: são vida
  no cenário. Quem ataca é só verme, inimigo e a sede.
- Diálogos: só texto com legenda, sem dublagem; cada morador tem 2 a 4 falas
  que mudam por capítulo e reputação; E avança a fala, Esc fecha; escolha
  em diálogo nunca trava o jogo nem esconde consequência importante.
15.11 TRIBUTO SEM ÂMBAR E RELÓGIO DO MUNDO
- Se o jogador não tiver Âmbar para pagar, o cartão "Pagar" aparece cinza
  com o valor que falta; as outras duas escolhas continuam abertas e o
  Consórcio registra a dívida: próximo tributo soma o que faltou. O jogo
  nunca trava por falta de Âmbar: sempre existe depósito, missão ou saque
  para se recuperar. Relógio: 1 dia de jogo = 10 minutos reais de ciclo
  completo; tributo a cada 7 dias; dormir conta como virada de dia;
  depósitos reaparecem a cada amanhecer, inclusive depois de dormir.
15.12 COLOSSO: FALHA E REPETIÇÃO
- Montar o Colosso (capítulo 8) pode falhar: cabo errado derruba sem matar
  (30 de dano como no verme comum), os dois aliados seguram as cordas e
  gritam o tempo certo com legenda, e dá para tentar de novo na hora com
  os 3 tambores, sem perder capítulo nem aliado. Aliado nunca morre de
  verdade: cai ferido, levanta depois da luta com metade da vida e volta
  para a base se cair 3 vezes no mesmo dia.
15.13 CRÉDITOS E TEXTO
- Botão Créditos na tela principal: "Areia Viva — um jogo original" e os
  nomes dos sistemas, sem citar filme, livro ou jogo nenhum. Todo texto do
  jogo, de menu a legenda, em português do Brasil, revisado, sem texto em
  inglês esquecido e sem placeholder tipo "lorem ipsum" ou "TODO" visível.

16. VERIFICAÇÃO FINAL OBRIGATÓRIA (prova, não promessa)
====================================================================
Antes de dizer que está pronto, rode o jogo de verdade e me mostre:
- Capturas de tela: cena de teste dos modelos com régua e placas, tela
  principal, carregamento, configurações, partida em terceira pessoa,
  partida em primeira pessoa, hotbar e inventário abertos, mapa aberto,
  verme atacando, montaria no verme, base em cada nível alcançável,
  acampamento temporário, acampamento aliado, acampamento inimigo, combate,
  tela de tributo, derrota e vitória.
- Teste provado de cada mecânica: andar, correr com aceleração suave,
  passo silencioso, pular, escalar rocha, coletar à mão com barra circular,
  mochila cheia, colocar e ligar coletora, recolher Âmbar dela, destruir
  coletora inimiga, beber, resfriar na sombra, filtrar água de inimigo,
  barulho subindo e caindo, verme vindo pelo barulho, escapar na rocha, ser
  engolido, chamar com tambor, errar o cabo, acertar o cabo, subir, montar,
  pilotar, descer, montar acampamento, recrutar aliado, libertar
  prisioneiro, pagar tributo nas 3 escolhas, evoluir base, comprar e
  fabricar, voar de Arraia, tempestade derrubando nave, salvar e continuar.
- Prova da história: capturas da cena de abertura (nave caída e chegada da
  Mira), da vila inicial inteira (praça, casas, poço, oficina, torre do
  sino), de um capítulo do meio (primeira montaria ou libertação de
  acampamento com a bandeira subindo), da fortaleza do imperador por fora e
  da sala do trono por dentro, e da batalha final em pelo menos 2 fases.
  Para provar sem jogar 5 horas, inclua um código de teste escondido
  (tecla F9 abre menu de teste: pular para qualquer capítulo, dar Âmbar,
  aliados e equipamentos, ir direto para a fortaleza e para a batalha
  final) e mostre as capturas usando ele. O menu de teste fica no jogo
  final, escondido, sem aparecer na interface normal.
- Prove também as regras da seção 15: morrer e renascer com o saco de Âmbar
  marcado no mapa, salvar e continuar nos 3 espaços, trocar dificuldade e
  remapear uma tecla, cair de altura tomando dano, inimigo desconfiado com
  "?" e perdendo o jogador, pilotar e pousar a Arraia, noite com lanternas
  e loja fechada, tributo sem Âmbar suficiente, e o ajuste automático de
  qualidade segurando o FPS.
- Medição de FPS real na tela principal e na partida, mostrada em número.
- Se qualquer item falhar, corrija e prove de novo antes de entregar.
  Se eu disser que algo está errado na tela, a tela é a verdade.
- Entrega final: link ou arquivo jogável, mais um resumo curto do que foi
  construído e de qualquer decisão que você tomou onde o prompt não
  especificava. Sem perguntas, sem "quer que eu continue?": o jogo inteiro,
  pronto para eu entrar e julgar.
```
