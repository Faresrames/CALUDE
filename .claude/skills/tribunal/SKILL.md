---
name: tribunal
description: Passa ideias, capas, títulos e roteiros por sete juízes independentes (clique, mercado, MrBeast, canal, Minecraft, criança e história), que aprovam, mandam consertar ou reprovam. Use quando pedirem "passa no tribunal", "os juízes aprovam?", várias opiniões, ou ao criar vídeo novo do zero.
---

# Tribunal

Quem escreve não vota. Cada juiz é um agente separado, definido em `.claude/agents/juiz-*.md`, e não vê o voto dos outros.

## Fases, nesta ordem
1. **Ideias:** oito ou mais, no mesmo formato, **uma frase e uma imagem cada**, sem explicar a virada nem dizer qual é a preferida. Quem julga vê o que o público veria. A frase diz o que se ganha ou se perde: resumo vago derruba ideia boa.
   - `juiz-clique` recebe só títulos e capas, misturados com vídeos reais.
     Com capa pronta, são duas provas: **pisca** (capa pequena, sem título, misturada com capas reais) e **feed** (tela com canal, visualizações e data reais). Uma capa nossa por tela, duas leituras de cada, em posições diferentes. Para comparar capas, use o mesmo título em todas. Dê nome neutro ao arquivo, para não denunciar qual é a nossa.
   - `juiz-mercado` traz números.
   - Os outros põem as ideias **em ordem, da melhor para a pior, sem empate**. A ordem vale mais que a nota: notas entre 7,5 e 8,5 para tudo não ajudam ninguém.
   - **Parada obrigatória: o dono escolhe.** Mostre as que passaram, em uma frase e uma capa. Não escreva roteiro de ideia que o dono não escolheu.
2. **Capa e título:** três capas e títulos A, B e C para cada ideia aprovada. O tribunal escolhe o par.
3. **Roteiro inteiro:** conserta e volta aos juízes que não aprovaram.

Não pule fase: roteiro bom não salva ideia fraca. Em vídeo longo a pessoa precisa **escolher clicar**, então capa e título são eliminatórios: se a ideia não vira uma imagem que se entende em um segundo e um título que dá vontade, ela cai aqui, por melhor que seja a história.

## Como chamar
- Ponha o material em um arquivo e mande os sete juízes ao mesmo tempo, só com o caminho do arquivo e a fase. Se o tipo `juiz-...` não estiver disponível, use um agente geral e mande ler o arquivo dele em `.claude/agents/`.
- Nas fases seguintes, continue com os mesmos juízes. A exceção é a criança: no roteiro ela é sempre nova, para ler sem saber o final.
- O juiz da criança nunca recebe a explicação da virada.

## Voto
Nota de 0 a 10, voto (**aprova**, **conserta** ou **reprova**), o motivo com o trecho e um conserto já escrito.

**Ideia** passa se ficar na metade de cima da ordem da maioria dos juízes, se `juiz-clique` não a puser entre as três invisíveis e se ninguém mostrar um "é só..." sem resposta.

**Capa, título e roteiro** passam com quatro votos "aprova" e nota 8 ou mais em cada um desses quatro, sem nenhum "reprova". Furo de lógica comprovado trava, mesmo com quatro votos.

Se depois de duas rodadas de conserto ainda não passou, pare e mostre assim, com a nota real. Não troque de juiz nem peça nota.

## Aferir os juízes
Ponha na lista, sem avisar, duas ideias que o dono já recusou e uma que ele já aprovou. Uma nota alta isolada não basta: olhe o lugar médio. Se os juízes gostarem das recusadas, o problema é o tribunal: conserte a pergunta deles antes de confiar na nota. Anote cada recusa nova do dono, com o motivo nas palavras dele, em `privado/canal/GOSTO-DO-DONO.md`.

## Entrega
Placar com a nota de cada juiz, o que mudou por causa deles, a discordância que sobrou e o ponto mais fraco. Diga que os juízes são simulação e não garantem visualização.
