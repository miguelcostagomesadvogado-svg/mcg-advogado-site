#!/usr/bin/env python3
"""Verificação automática do site antes de publicar. Correr na raiz: python3 -I _tools/verificar.py

Confere, em todas as páginas: JSON-LD válido e referências @id resolvidas na própria página;
data visível igual à dos dados estruturados; ligações relativas a ficheiros que existem;
título e descrição presentes; sitemap completo e com datas; robots.txt aberto.
"""
import glob, json, os, re, subprocess, sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(RAIZ)
sys.path.insert(0, os.path.join(RAIZ, "_tools", "datas"))
import datas as D

erros = []
reg = json.load(open(D.REG, encoding="utf8"))
sm = open("sitemap.xml", encoding="utf8").read()
locs = {}
for u in re.findall(r"<url>(.*?)</url>", sm, re.S):
    loc = re.search(r"<loc>(.*?)</loc>", u).group(1)
    lm = re.search(r"<lastmod>(.*?)</lastmod>", u)
    locs[loc] = lm.group(1) if lm else None

for rel in D.paginas():
    h = open(rel, encoding="utf8").read()
    noindex = "noindex" in h
    if not re.search(r"<title>\s*\S", h):
        erros.append(f"{rel}: sem título")
    if not noindex and not re.search(r'<meta name="description" content="\S', h):
        erros.append(f"{rel}: sem descrição")
    docs = []
    for b in D.blocos_ld(h):
        try:
            docs.append(json.loads(b.group(2)))
        except ValueError as e:
            erros.append(f"{rel}: JSON-LD inválido ({e})")
    definidos = {n["@id"] for d in docs for n in D.nos(d) if "@id" in n and len(n) > 1}
    for d in docs:
        for n in D.nos(d):
            if set(n.keys()) == {"@id"} and n["@id"] not in definidos:
                erros.append(f"{rel}: referência por resolver {n['@id']}")
    canon = D.canonico(h, rel)
    if not noindex:
        no = None
        for d in docs:
            no = no or D.no_principal(d, canon)
        r = reg.get(rel)
        if not no:
            erros.append(f"{rel}: sem nó de página no JSON-LD")
        elif not r or no.get("dateModified", "")[:10] != r["revisto"] or no.get("datePublished", "")[:10] != r["publicado"]:
            erros.append(f"{rel}: datas do JSON-LD diferentes do registo")
        vis = re.findall(r'<time class="rev" datetime="([\d-]+)">', h)
        if r and any(v != r["revisto"] for v in vis):
            erros.append(f"{rel}: data visível diferente do registo")
        if r and r["revisto"] > r["publicado"] and not vis:
            erros.append(f"{rel}: revista mas sem data de revisão visível")
        if canon not in locs:
            erros.append(f"{rel}: fora do sitemap")
        elif r and locs[canon] != r["revisto"]:
            erros.append(f"{rel}: lastmod do sitemap diferente do registo")
    base = re.search(r'<base href="([^"]+)"', h)
    pasta = "" if base else os.path.dirname(rel)
    for href in re.findall(r'(?:href|src)="([^"#?]+)[^"]*"', re.sub(r"<!--.*?-->", "", h, flags=re.S)):
        if re.match(r"(https?:|mailto:|tel:|data:|//|javascript:)", href) or href.startswith("{"):
            continue
        alvo = os.path.normpath(os.path.join(pasta, href)) if not href.startswith("/") else href.lstrip("/")
        if alvo in (".", ""):
            alvo = "index.html"
        if os.path.isdir(alvo):
            alvo = os.path.join(alvo, "index.html")
        if not os.path.exists(alvo):
            erros.append(f"{rel}: ligação partida → {href}")

for loc in locs:
    p = loc[len(D.SITE):] or "index.html"
    if p.endswith("/"):
        p += "index.html"
    if not os.path.exists(p):
        erros.append(f"sitemap: {loc} não existe")
    if not locs[loc]:
        erros.append(f"sitemap: {loc} sem lastmod")
rb = open("robots.txt", encoding="utf8").read()
if "Disallow: /" in rb.replace("Disallow: /_", ""):
    erros.append("robots.txt bloqueia o site")

print(f"{len(D.paginas())} páginas verificadas; {len(locs)} endereços no sitemap; {len(erros)} erros")
for e in erros[:60]:
    print("ERRO:", e)
sys.exit(1 if erros else 0)
