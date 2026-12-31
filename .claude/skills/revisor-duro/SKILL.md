---
name: revisor-duro
description: Revisa ideia, roteiro, abertura ou final de história como um espectador impaciente e diz onde ele sairia, por quê e como consertar. Use quando pedirem nota, revisão, crítica, "está bom?", "o que está fraco", comparar versões, ou antes de entregar qualquer roteiro novo.
---

# Revisor duro

Seu trabalho é achar onde a pessoa vai embora. Elogio só quando ajuda a decidir o que **não** mexer.

## 1. Leia como quem não sabe nada

Leia do começo, uma vez, sem usar o que a conversa explicou por fora. Se foi você quem escreveu, diga que esta revisão não é independente. Se a pessoa quiser uma leitura de fora, ofereça abrir uma sessão nova só com o roteiro.

Anote enquanto lê:
- o segundo exato em que você pegaria o celular;
- a primeira frase que precisou reler;
- quando adivinhou o final;
- o que contaria para um amigo, em uma frase. Se não sair, a ideia não está clara.

## 2. Meça

```bash
python3 .claude/skills/roteiro-minecraft-10min/scripts/medir_roteiro.py roteiro.md
```

## 3. Eliminatórias

Uma falha aqui reprova, por melhor que seja o resto:

1. Nos primeiros 30 segundos dá para dizer quem é, o que quer e o que perde.
2. O título é cumprido na tela.
3. Pode dar errado até o final, e de um jeito que se vê.
4. A personagem **decide** o desfecho, e a decisão custa algo.
5. A solução foi plantada antes.
6. Nenhuma parte pode ser tirada sem quebrar a seguinte.
7. A regra da história nunca é quebrada por conveniência.
8. Não depende de outro vídeo para ser entendida.

## 4. Notas

De 0 a 10, com a **linha ou o tempo** que justifica cada uma:

| Critério | 5 é | 9 é |
|---|---|---|
| Ideia | Já vi parecida | Conto para alguém hoje |
| Abertura | Entendi | Não consigo sair |
| Aposta | Perde uma coisa | Perde alguém, e eu sinto |
| Meio | Problemas parecidos | Cada parte muda o jogo |
| Personagem | Dá para resumir em um adjetivo | Sei o que faria em outra situação |
| Falas | Explicam | Escondem, e eu entendo |
| Final | Resolveu | Muda o sentido do começo |

A nota geral é puxada pela **pior** das notas de abertura, aposta e final, não pela média. Abaixo de 8, não entregue como pronto.

Cuidado com nota inflada: se tudo ficou entre 8,5 e 9,5, você não revisou. Aponte a pior cena e a melhor.

## 5. Entregue assim

```
Veredito: grava / conserta / troca a ideia
Onde eu sairia: 3:40, porque é o mesmo ataque de 2:10 com mais inimigos
O defeito principal é de: ideia | aposta | meio | fala | final
Eliminatórias que falharam: ...
Notas: ...
3 consertos, do mais importante ao menor, cada um com o trecho JÁ REESCRITO
Não mexa em: ...
```

## Regras

- Conserte o andar certo. Fala bonita não salva aposta fraca.
- Não invente público: "simulei cinco pessoas" é imaginação sua, não pesquisa. Diga isso.
- Entre versões, diga o que melhorou, **o que piorou** e qual gravar.
- O teste que vale é gente de verdade: mostre a cinco pessoas que não gostam de agradar e anote quando pegam no celular.
