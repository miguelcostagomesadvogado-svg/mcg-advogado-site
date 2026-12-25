#!/usr/bin/env python3
"""Factos comerciais do site a partir de uma fonte única (_tools/factos/factos.json).

Correr na raiz do repositório:  python3 -I _tools/factos/factos.py

1. Reescreve os trechos datados, marcados no HTML com <!-- facto:nome -->…<!-- /facto -->:
   valores («Valores em vigor em …»), avaliacoes-data («(dezembro de 2026)») e semanal-botao.
2. Confere que a consulta, a exceção dos acidentes, os valores das avenças e as avaliações
   aparecem iguais em todas as páginas indicadas em "onde" e no llms.txt. Sai com erro se divergirem.
"""
import glob, json, os, re, sys

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
F = json.load(open(os.path.join(RAIZ, "_tools", "factos", "factos.json"), encoding="utf8"))
MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"]
MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]


def mes(am, en=False):
    a, m = am.split("-")
    return f"{MONTHS[int(m) - 1]} {a}" if en else f"{MESES[int(m) - 1]} de {a}"


def trechos(en):
    s = F["semanal"]
    return {
        "valores": ("Prices in force in %s." if en else "Valores em vigor em %s.") % mes(F["mes_valores"], en),
        "avaliacoes-data": " (%s)" % mes(F["mes_avaliacoes"], en),
        "semanal-botao": '<a class="btn" href="semanal/n%d.html">Ler o n.º %d · %s</a>' % (s["numero"], s["numero"], s["periodo"]),
    }


def ler(rel):
    return open(os.path.join(RAIZ, rel), encoding="utf8").read()


erros, escritos = [], 0
for f in sorted(glob.glob(os.path.join(RAIZ, "**", "*.html"), recursive=True)):
    rel = os.path.relpath(f, RAIZ).replace(os.sep, "/")
    if rel.startswith("_"):
        continue
    h = open(f, encoding="utf8").read()
    if "<!-- facto:" not in h:
        continue
    t = trechos(rel.startswith("en/"))

    def troca(m):
        nome = m.group(1)
        if nome not in t:
            erros.append(f"{rel}: facto desconhecido «{nome}»")
            return m.group(0)
        return f"<!-- facto:{nome} -->{t[nome]}<!-- /facto -->"

    h2 = re.sub(r"<!-- facto:([\w-]+) -->.*?<!-- /facto -->", troca, h, flags=re.S)
    if h2 != h:
        open(f, "w", encoding="utf8").write(h2)
        escritos += 1

onde = F["onde"]
for rel in onde["consulta"]:
    if F["consulta"] not in ler(rel):
        erros.append(f"{rel}: falta o valor da consulta ({F['consulta']})")
for chave in ("excecao_acidentes", "excecao_acidentes_en"):
    for rel in onde[chave]:
        if F[chave].lower() not in ler(rel).lower():
            erros.append(f"{rel}: falta a exceção dos acidentes")
for rel in onde["avencas"]:
    txt = ler(rel)
    for nome, v in F["avencas"].items():
        if v not in txt:
            erros.append(f"{rel}: falta o valor de «{nome}» ({v})")
av = F["avaliacoes_google"]
for rel in onde["avaliacoes"]:
    txt = ler(rel)
    if f"{av['numero']} avaliações" not in txt or av["nota"] not in txt:
        erros.append(f"{rel}: avaliações do Google diferentes de {av['nota']} / {av['numero']}")
if F["facebook_recomendam"] not in ler("index.html"):
    erros.append("index.html: percentagem do Facebook diferente")

print(f"factos: {escritos} páginas reescritas")
for e in erros:
    print("ERRO:", e)
sys.exit(1 if erros else 0)
