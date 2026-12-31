---
name: tribunal
description: Passa ideias, capas, títulos e roteiros por cinco juízes independentes (MrBeast, canal, Minecraft, criança e história), que aprovam, mandam consertar ou reprovam. Use quando pedirem "passa no tribunal", "os juízes aprovam?", várias opiniões, ou ao criar vídeo novo do zero.
---

# Tribunal

Quem escreve não vota. Cada juiz é um agente separado, definido em `.claude/agents/juiz-*.md`, e não vê o voto dos outros.

## Fases, nesta ordem
1. **Ideias:** oito ou mais, no mesmo formato e sem dizer qual é a preferida. Passam as melhores.
2. **Capa e título:** três capas e títulos A, B e C para cada ideia aprovada. O tribunal escolhe o par.
3. **Roteiro inteiro:** conserta e volta aos juízes que não aprovaram.

Não pule fase: roteiro bom não salva ideia fraca. Em vídeo longo a pessoa precisa **escolher clicar**, então capa e título são eliminatórios: se a ideia não vira uma imagem que se entende em um segundo e um título que dá vontade, ela cai aqui, por melhor que seja a história.

## Como chamar
- Ponha o material em um arquivo e mande os cinco juízes ao mesmo tempo, só com o caminho do arquivo e a fase. Se o tipo `juiz-...` não estiver disponível, use um agente geral e mande ler o arquivo dele em `.claude/agents/`.
- Nas fases seguintes, continue com os mesmos juízes. A exceção é a criança: no roteiro ela é sempre nova, para ler sem saber o final.
- O juiz da criança nunca recebe a explicação da virada.

## Voto
Nota de 0 a 10, voto (**aprova**, **conserta** ou **reprova**), o motivo com o trecho e um conserto já escrito.

**Passa** com quatro votos "aprova" e nota 8 ou mais em cada um desses quatro, sem nenhum "reprova". Furo de lógica comprovado trava, mesmo com quatro votos.

Se depois de duas rodadas de conserto ainda não passou, pare e mostre assim, com a nota real. Não troque de juiz nem peça nota.

## Entrega
Placar com a nota de cada juiz, o que mudou por causa deles, a discordância que sobrou e o ponto mais fraco. Diga que os juízes são simulação e não garantem visualização.
