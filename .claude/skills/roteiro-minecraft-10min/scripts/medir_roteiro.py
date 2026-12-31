#!/usr/bin/env python3
"""Mede um roteiro de história com falas marcadas (NARRADOR:, NINO:, **BIANCA:** ...).

Uso: python3 medir_roteiro.py roteiro.md [--ppm 134] [--meta 10]
Mostra fatos (palavras, duração, quem fala, repetição). Não dá nota: isso é do revisor.
"""
import argparse
import re
import sys
from collections import Counter

FALA = re.compile(r"^\W*([A-ZÀ-Ü][A-ZÀ-Ü0-9 .'-]{0,30}?)\s*(?:\([^)]*\))?\s*:\s*\**\s*(.+)$")
SECAO = re.compile(r"^#{2,4}\s+(\d{1,2}):(\d{2})\b\W*(.*)$")
PLANO = re.compile(r"^\*\*\d+\*\*\s*\((\d{1,2}):(\d{2})\)")
IGNORAR = {"CENAS", "TITULO", "TÍTULO", "CAPA", "ELENCO", "FINAL", "NOTA", "PARTE", "SOM", "TELA", "REGRA", "PLACAR"}


def limpar(texto):
    texto = re.sub(r"\([^)]*\)|\[[^\]]*\]", " ", texto)  # rubricas não são faladas
    return re.sub(r"[*_\"“”]", "", texto).strip()


def palavras(texto):
    return re.findall(r"[0-9A-Za-zÀ-ÿ]+(?:[-'][0-9A-Za-zÀ-ÿ]+)*", texto)


def relogio(seg):
    return f"{int(seg) // 60}:{int(seg) % 60:02d}"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("arquivo")
    ap.add_argument("--ppm", type=float, default=134, help="palavras por minuto, já com as pausas")
    ap.add_argument("--meta", type=float, default=10, help="duração desejada, em minutos")
    a = ap.parse_args()
    linhas = open(a.arquivo, encoding="utf-8").read().splitlines()

    falas, secoes, planos = [], [], []
    for n, linha in enumerate(linhas, 1):
        s = SECAO.match(linha)
        if s:
            secoes.append((int(s[1]) * 60 + int(s[2]), s[3].strip()))
            continue
        p = PLANO.match(linha)
        if p:
            planos.append(int(p[1]) * 60 + int(p[2]))
            continue
        f = FALA.match(linha)
        if f and f[1].strip() not in IGNORAR:
            texto = limpar(f[2])
            if palavras(texto):
                falas.append((n, f[1].strip(), texto))

    if not falas:
        sys.exit("Nenhuma fala encontrada. Use o formato  NOME: texto  (nome em maiúsculas).")

    total = sum(len(palavras(t)) for _, _, t in falas)
    print(f"Palavras faladas: {total}")
    print(f"Tempo só de fala: {relogio(total / a.ppm * 60)} a {a.ppm:.0f} palavras/min")
    if planos:
        print(f"Planos: {len(planos)}, último em {relogio(max(planos))}")
    sem_fala = a.meta * 60 - total / a.ppm * 60
    if sem_fala < 0:
        print(f"  ATENÇÃO: passa {relogio(-sem_fala)} da meta de {a.meta:g} min. Corte.")
    else:
        print(f"Sobra sem fala: {relogio(sem_fala)} de {a.meta:g} min")
        if sem_fala > a.meta * 60 * 0.45:
            print("  ATENÇÃO: quase metade sem fala. Tem ação escrita para encher esse tempo?")

    print("\nQuem fala:")
    por = Counter()
    for _, quem, t in falas:
        por[quem] += len(palavras(t))
    for quem, q in por.most_common():
        print(f"  {quem:<18}{q:>5}  {q / total:>4.0%}")
    narr = sum(q for k, q in por.items() if k.startswith("NARRA")) / total
    if narr > 0.5:
        print("  ATENÇÃO: narrador com mais da metade. Quem sente deve falar; o narrador liga as cenas.")

    seq = pior = 0
    onde = inicio = 0
    for n, quem, t in falas:
        if quem.startswith("NARRA"):
            if seq == 0:
                inicio = n
            seq += len(palavras(t))
            if seq > pior:
                pior, onde = seq, inicio
        else:
            seq = 0
    if pior:
        print(f"\nMaior trecho seguido de narrador: {pior} palavras (~{pior / a.ppm * 60:.0f}s), linha {onde}")

    longas = []
    for n, quem, t in falas:
        for frase in re.split(r"[.!?…]+", t):
            q = len(palavras(frase))
            if q > 18:
                longas.append((q, n, quem))
    print(f"\nFrases com mais de 18 palavras: {len(longas)}")
    for q, n, quem in sorted(longas, reverse=True)[:5]:
        print(f"  linha {n}: {q} palavras ({quem})")

    rep = Counter()
    for _, _, t in falas:
        p = [x.lower() for x in palavras(t)]
        rep.update({" ".join(p[i:i + 3]) for i in range(len(p) - 2)})
    muitas = [(k, v) for k, v in rep.most_common(12) if v >= 4]
    print("\nTrechos repetidos em 4 falas ou mais (bordão demais?):")
    print("\n".join(f"  {v}x  {k}" for k, v in muitas) or "  nenhum")

    if len(secoes) > 1:
        print("\nPartes:")
        for i, (t, nome) in enumerate(secoes):
            fim = secoes[i + 1][0] if i + 1 < len(secoes) else None
            dur = f"{fim - t:>4}s" if fim else "   -"
            aviso = "  ATENÇÃO: mais de 100s; o que muda no meio?" if fim and fim - t > 100 else ""
            print(f"  {relogio(t):>5} {dur}  {nome[:60]}{aviso}")


if __name__ == "__main__":
    main()
