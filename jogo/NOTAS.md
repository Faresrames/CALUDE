# Jogo do deserto (nome a definir)

## Situação
- Prompt detalhado: **ainda não chegou**. Quando chegar, salvar na íntegra em `PROMPT.md` antes de começar.
- Feito: teste de visual parado (`teste-visual/`). Sem jogabilidade ainda.

## Pedido
- Jogo inspirado no clima do filme Duna, com nomes, personagens e criaturas **originais**.
- Entregar uma versão 1 jogável, do começo ao fim, para testar e depois melhorar.
- Seguir sem parar para perguntar cores e detalhes: decidir, anotar em "Decisões" e ajustar depois.
- Visual colorido, com luz, textura e o mais realista possível. O usuário aprovou o teste do deserto.
- A modelar: verme, inimigos, naves que voam (o resto vem no prompt).

## Ferramentas
- Three.js + Vite (jogo no navegador), Rapier (física, ainda não testado).
- Blender via `bpy` para modelar e exportar GLB. `bash preparar.sh` remonta tudo.
- `foto.cjs` tira foto da tela para revisão (sem placa de vídeo: não mede desempenho).
- Higgsfield pode gerar modelos realistas, mas gasta créditos: informar o custo e esperar o sim.
- Referências clonadas (sessão temporária): build123d, BOSL2, ahujasid/mcp-for-blender.

## Animação: 12 princípios (Thomas e Johnston, *The Illusion of Life*, 1981)
| Princípio | Aplicação |
|---|---|
| Comprimir e esticar | impacto do pulo na areia |
| Antecipação | areia treme antes de o verme sair |
| Encenação | câmera mostra onde está o perigo |
| Pose a pose / direto | ataques por poses-chave, poeira quadro a quadro |
| Continuidade do movimento | manto e cauda seguem depois da parada |
| Aceleração e desaceleração | naves arrancam e freiam aos poucos |
| Arcos | verme mergulha em curva |
| Ação secundária | areia escorrendo do verme |
| Tempo | lento parece gigante, rápido parece leve |
| Exagero | boca e investida maiores que o real |
| Desenho sólido | volume e peso em cada modelo |
| Apelo | silhueta própria para cada inimigo |

## Estado atual: versão 1 jogável (`AreiaViva.html`)

Montar o arquivo de novo: `node construir.cjs` (`--legivel` para depurar). Especificação completa: `PROMPT.md`.
Isto vale no lugar de anotações antigas acima sobre Vite, Rapier e Blender.

## Decisões

- Modelos feitos por código (Three.js), sem Blender, sem arquivo externo, como o prompt pede.
- Sem Rapier: colisão própria (terreno analítico + caixas e círculos).
- Raios dos anéis e postos ajustados para os postos pequenos ficarem no anel 1 (o capítulo 5 precisa deles antes da Vila).
- Nave quebrada a ~180 m da vila (não 300 m), para caber na área inicial.
- Mochila, mapa, loja, tributo e diálogo com opções pausam o jogo; diálogo sem opções não pausa.
- Um dia = 10 minutos reais.
- A loja libera itens conforme o capítulo.

## Testado (Chromium sem placa de vídeo, automatizado)

Andar, correr, pular, agachar, beber, coletar, rocha, verme matando e derrota, renascer, coletora,
acampamento, tambor + cabo + montar + pilotar o verme, evolução da base, combate, libertar posto,
tributo, mochila, mapa, loja, Arraia, salvar/continuar, menus, pausa, dormir, F9, cena de modelos,
Colosso, fases 2 a 5 da batalha final, escolha A e vitória.

## Não testado / a conferir

- FPS em placa de vídeo real (aqui só dá ~5, sem GPU). Na vila são ~1400–2200 chamadas de desenho:
  se engasgar, o próximo passo é juntar as malhas das casas e dos personagens.
- Som e sensação dos controles com mouse e teclado de verdade.
- Final B, Cargueiro, Fragata, captura/prisão, recrutamento por conversa e remapeamento de teclas.
- Campanha jogada de ponta a ponta sem o menu de teste (os capítulos foram pulados pelo F9).

## Correção de realismo (só visual; história, telas e mecânicas não mudaram)
- Texturas fotográficas CC0 (`docs/assets.csv`), preparadas por `preparar_assets.py`, embutidas no HTML. Aplicadas por projeção triplanar (`src/materiais.js`), sem UV.
- Personagens: corpo do MakeHuman (CC0), 9 mil triângulos perto e 2,2 mil longe, preso às juntas que as animações já usavam; roupa, capa e equipamentos por código.
- Rochas erodidas, verme com placas de pedra e dentes curvos de osso, casas com base, mureta e madeiramento, pedrinhas, arbustos e ossos no chão.
- Luz do ambiente tirada do próprio céu (PMREM), em vez de um HDRI fixo: acompanha a hora e a tempestade sem baixar arquivo.
- Pós-processamento próprio (`src/pos.js`): oclusão por profundidade, ar quente, brilho, cor de cinema. O three.js desta versão não traz SSAO/GTAO prontos para WebGL. Cada efeito liga e desliga em Configurações; qualidade Baixa desliga tudo.
- Ícones da hotbar e inventário: modelos 3D fotografados (`src/icones.js`).
- Imagens de referência do usuário não entram no repositório nem no jogo.

### Peso (mesma cena, computador de teste sem placa de vídeo)
| cena | antes: ms/quadro, triângulos | depois |
|---|---|---|
| vila | 157 ms, 398 mil | 732 ms, 953 mil |
| meio-dia | 134 ms, 312 mil | 583 ms, 736 mil |
| noite | 190 ms, 403 mil | 861 ms, 1,07 milhão |

Esses tempos não dizem o FPS de um computador real: aqui tudo é desenhado pelo processador. Falta medir numa máquina com placa de vídeo. A qualidade automática baixa o nível se ficar abaixo de 45 FPS.
