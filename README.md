# Histórias no Minecraft

Oficina para criar vídeos de história de cerca de 10 minutos contados dentro do Minecraft: ideia, capa, título, roteiro, tensão, música e revisão.

## Como usar

Abra uma sessão do Claude Code neste repositório e peça em português. As skills entram sozinhas.

| Você pede | Entra a skill |
|---|---|
| "Me dá uma ideia", "escreve o roteiro", "está vago, faz outra versão" | `roteiro-minecraft-10min` |
| "Melhora a abertura", "título e capa", "por que saíram do vídeo?" | `prender-atencao` |
| "Essa cena não dá nervoso", "que música eu uso?" | `tensao-e-musica` |
| "Que nota você dá?", "onde você sairia?" | `revisor-duro` |
| "Passa no tribunal", "os juízes aprovam?" | `tribunal` |

## O que tem aqui

```
CLAUDE.md                  regras de trabalho que o Claude segue neste repositório
.claude/skills/            as skills acima
  roteiro-minecraft-10min/
    references/            estrutura minuto a minuto, cenas e falas, princípios com fonte
    scripts/               medidor de roteiro (duração, quem fala, repetição)
  tribunal/                como os juízes votam
.claude/agents/            os sete juízes: clique, mercado, MrBeast, canal, Minecraft, criança e história
referencias/FONTES.md      repositórios e páginas pesquisados, com licença
privado/                   só no computador; o git ignora
```

## Medir um roteiro

```bash
python3 .claude/skills/roteiro-minecraft-10min/scripts/medir_roteiro.py roteiro.md
```

As falas precisam estar no formato `NOME: texto`.

## Sobre a pasta `privado/`

Ela guarda transcrições de vídeos de terceiros, roteiros inéditos e dados do canal. Este repositório é público, por isso ela não sobe. Se ele virar privado, tire a linha `privado/` do `.gitignore`.
