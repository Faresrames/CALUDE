---
name: roteiro-minecraft-10min
description: Cria e reescreve histórias contadas dentro do Minecraft para vídeos longos de cerca de 10 minutos, em português do Brasil. Use quando pedirem ideia de história, roteiro, "conta uma história", "meu roteiro está vago", "faz outra versão", estrutura do vídeo, personagem, virada ou final. Também serve para esticar uma história curta até 10 minutos sem encher linguiça.
---

# História de 10 minutos no Minecraft

O objetivo é um roteiro **pronto para gravar**, em que cada cena mostra alguém querendo uma coisa e perdendo outra. Não é resumo, não é sinopse, não é aula de estrutura.

## Antes de escrever

1. Se existir a pasta `privado/`, leia nela o que tocar no pedido: regras do canal, fichas dos personagens e roteiros anteriores. As regras do dono do canal valem mais que esta skill.
2. Junte o que a pessoa já contou. Só pergunte o que muda a história e não dá para decidir por ela. No resto, escolha e diga em uma linha o que escolheu.
3. Leia [references/estrutura.md](references/estrutura.md) para montar o mapa e [references/cenas-e-falas.md](references/cenas-e-falas.md) para escrever. Os princípios com fonte estão em [references/principios-mrbeast.md](references/principios-mrbeast.md).

## Ordem do trabalho

Ideia → capa → título → mapa → roteiro → medir → revisar. Se a ideia não rende capa e título, troque a ideia antes de escrever.

### 1. Ideia
Gere muitas e descarte as primeiras, que quase todo mundo teria. Uma ideia só passa se der para preencher tudo isto, em frases concretas:

| Campo | Pergunta |
|---|---|
| Quem | Quem é e o que essa pessoa ama? |
| Quer | O que dá para **ver** quando ela conseguir? |
| Regra | Qual é a regra maluca do mundo, em uma frase que uma criança repete? |
| Perde | O que some para sempre se der errado? |
| Aperta | Por que cada minuto é pior que o anterior? |
| Escolha | Quais são as duas coisas que ela ama e não pode salvar juntas? |
| Vira | O que muda o sentido de tudo e já estava na tela? |

Teste dos 10 minutos: escreva cinco jeitos **diferentes** de a regra dar errado. Se só sair o mesmo problema maior, a ideia é de vídeo curto.

### 2. Capa e título
Entregue três capas, que sejam três cenas diferentes, e três títulos. Recomende um par. A capa precisa ser entendida em um segundo, no tamanho do celular. Detalhes na skill `prender-atencao`.

### 3. Mapa
Preencha a tabela de `references/estrutura.md` antes de escrever uma fala. Comece pelo **final** e volte plantando o que ele precisa. Entre uma parte e outra só cabe "mas" ou "por isso". Se couber "e depois", as partes estão soltas.

### 4. Roteiro
Escreva inteiro, com tempo, imagem, fala e som, neste formato, que o medidor lê:

```
## 2:10 — Noite 2: a porta
**Muda:** achava que a porta segurava → descobre que ela abre por dentro
**Som:** só vento; corta tudo na maçaneta
**31** (2:10) *Close na maçaneta girando. Ninguém do lado de fora.*
NINA: Pai... você trancou?
**32** (2:14) *O pai está atrás dela, com a chave na mão.*
(silêncio, 2 segundos)
```

Escreva a abertura **por último**: só então você sabe o que ela pode prometer.

### 5. Medir
```bash
python3 .claude/skills/roteiro-minecraft-10min/scripts/medir_roteiro.py roteiro.md
```
Ele mostra duração, quanto cada um fala, o trecho mais longo de narrador, frases compridas, bordões repetidos e partes longas. É medida, não nota.

### 6. Revisar
Passe pela skill `revisor-duro` e conserte antes de entregar. Quem escreveu não dá a nota final.

## Como sair do "vago"

Vago é quando a frase não dá para filmar. Troque sempre:

| Vago | Filmável |
|---|---|
| "Ele estava em perigo" | "O gelo rachou entre os pés dele" |
| "Ela ficou triste" | "Ela pôs dois pratos na mesa. Guardou um" |
| "A vila precisava dele" | "Trinta pessoas, uma porta, e a chave quebrou na mão dele" |
| "Algo terrível aconteceu" | diga o quê, com quem, e quanto tempo falta |
| "Depois de muitos desafios" | escreva um desafio, inteiro |

Se pedirem outra versão, primeiro diga em uma frase **qual era o defeito** da anterior (ideia, aposta, meio, fala ou final). Mexa nesse andar. Trocar palavras quando o problema é a aposta gera dez versões iguais.

## Entrega

Título e capa recomendados, o mapa em poucas linhas, o roteiro completo e uma lista curta do que ainda é fraco. Marque como dedução sua o que não veio do material. Não prometa que vai viralizar.

## Limites

- História fechada: quem nunca viu o canal entende, e o problema aberto se resolve no mesmo vídeo.
- A ficção pode quebrar as regras do Minecraft, mas **a regra da história não pode ser quebrada**. Se usar um efeito real do jogo como solução, confira se ele existe.
- Perigo e suspense para família: sem sangue detalhado, sem crueldade gratuita.
- Aprenda o mecanismo dos vídeos de sucesso. Não copie premissa, virada, nomes nem falas.
