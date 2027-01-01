#!/usr/bin/env python3
"""Datas de publicação e de revisão de todas as páginas, a partir de um registo único.

Correr na raiz do repositório, antes de cada publicação:

    python3 -I _tools/datas/datas.py            # usa a data de hoje
    python3 -I _tools/datas/datas.py 2026-12-25 # ou a data indicada

O que faz:
1. Calcula a impressão digital do texto principal de cada página (o que está em <main>,
   sem menu, índice «Nesta página», bloco «Por onde continuar», linha de datas e factos datados).
2. Se a impressão digital mudou em relação a _tools/datas/datas.json, a data de revisão passa
   para o dia indicado. Se só mudou o menu ou o rodapé, a data fica. Página nova: publicação = esse dia.
3. Escreve a mesma data em quatro sítios: linha visível (com <time datetime>), JSON-LD
   (datePublished / dateModified), sitemap.xml (<lastmod>) e llms.txt.

`--iniciar` reconstrói o registo a partir do histórico do Git (primeira entrada = publicação;
última alteração real do texto principal = revisão). Só é preciso uma vez.
"""
import glob, hashlib, json, os, re, subprocess, sys

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
REG = os.path.join(RAIZ, "_tools", "datas", "datas.json")
SITE = "https://mcgadvogado.pt/"
MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto",
         "setembro", "outubro", "novembro", "dezembro"]
MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August",
          "September", "October", "November", "December"]
TIPOS = {"WebPage", "ProfilePage", "CollectionPage", "AboutPage", "Article", "BlogPosting",
         "WebApplication", "PublicationIssue"}
INI, FIM = "<!-- datas:inicio -->", "<!-- datas:fim -->"


def paginas():
    fs = []
    for f in sorted(glob.glob(os.path.join(RAIZ, "**", "*.html"), recursive=True)):
        r = os.path.relpath(f, RAIZ).replace(os.sep, "/")
        if r.startswith("_") or r.startswith("google") or "/_" in r:
            continue
        fs.append(r)
    return fs


def impressao(h):
    m = re.search(r"<main\b.*?</main>", h, re.S)
    t = m.group(0) if m else h
    t = re.sub(r"<!-- (\w+):inicio -->.*?<!-- \1:fim -->", " ", t, flags=re.S)
    t = re.sub(r"<!-- facto:[\w-]+ -->.*?<!-- /facto -->", " ", t, flags=re.S)
    t = re.sub(r'<nav class="nesta".*?</nav>', " ", t, flags=re.S)
    t = re.sub(r'<section class="band[^"]*percurso[^"]*".*?</section>', " ", t, flags=re.S)
    t = re.sub(r"<(script|style)\b.*?</\1>", " ", t, flags=re.S)
    t = re.sub(r"<[^>]+>", " ", t)
    t = t.replace("&#8288;", "").replace("&nbsp;", " ")
    t = re.sub(r"\d+ (avaliações no Google|Google reviews|reviews on Google)", r"N \1", t)  # o número de avaliações muda sem ser revisão da página
    t = re.sub(r"\s+", " ", t).strip()
    return hashlib.sha1(t.encode("utf8")).hexdigest()[:12]


def por_extenso(d, en=False):
    a, m, dia = d.split("-")
    if en:
        return f"{int(dia)} {MONTHS[int(m) - 1]} {a}"
    return f"{int(dia)} de {MESES[int(m) - 1]} de {a}"


def blocos_ld(h):
    return list(re.finditer(r'(<script type="application/ld\+json">)(.*?)(</script>)', h, re.S))


def nos(o):
    if isinstance(o, dict):
        yield o
        for v in o.values():
            yield from nos(v)
    elif isinstance(o, list):
        for v in o:
            yield from nos(v)


def tipos(n):
    t = n.get("@type")
    return set(t if isinstance(t, list) else [t]) if t else set()


def no_principal(dados, canon):
    """O nó que descreve a própria página: tipo de página e url/@id igual ao canónico."""
    cands = []
    for n in nos(dados):
        if not (tipos(n) & TIPOS):
            continue
        for k in ("url", "@id", "mainEntityOfPage"):
            v = n.get(k)
            if isinstance(v, dict):
                v = v.get("@id")
            if isinstance(v, str) and v.split("#")[0] == canon:
                cands.append(n)
                break
    for pref in ("BlogPosting", "Article", "PublicationIssue", "WebApplication"):
        for n in cands:
            if pref in tipos(n):
                return n
    return cands[0] if cands else None


def canonico(h, rel):
    m = re.search(r'<link rel="canonical" href="([^"]+)"', h)
    if m:
        return m.group(1)
    return SITE + (rel[:-10] if rel.endswith("index.html") else rel)


def publicado_ld(h, rel):
    canon = canonico(h, rel)
    for b in blocos_ld(h):
        try:
            n = no_principal(json.loads(b.group(2)), canon)
        except ValueError:
            continue
        if n and n.get("datePublished"):
            return n["datePublished"][:10]
    return None


def git(*a):
    return subprocess.run(["git", "-C", RAIZ, *a], capture_output=True, text=True).stdout


def iniciar():
    reg = {}
    for rel in paginas():
        linhas = git("log", "--reverse", "--format=%H %cs", "--", rel).split("\n")
        linhas = [l.split() for l in linhas if l.strip()]
        if not linhas:
            continue
        primeira = linhas[0][1]
        ult, fp_ant, fp = None, None, None
        for hsh, data in linhas:
            txt = git("show", f"{hsh}:{rel}")
            if not txt:
                continue
            fp = impressao(txt)
            if fp_ant is not None and fp != fp_ant:
                ult = data
            fp_ant = fp
        atual = git("show", f"HEAD:{rel}")
        pub = publicado_ld(atual, rel) or primeira
        # sem alteração de texto depois da primeira entrada, a revisão coincide com a publicação
        reg[rel] = {"publicado": pub, "revisto": max(pub, ult) if ult else pub, "fp": impressao(atual)}
    return reg


def linha(rel, h, pub, rev):
    en = rel.startswith("en/")
    tem_base = "<base " in h
    prof = "" if (tem_base or "/" not in rel or en) else "../" * rel.count("/")
    adv = f'{prof}o-advogado.html'
    p, r = por_extenso(pub, en), por_extenso(rev, en)
    t_pub = f'<time datetime="{pub}">{p}</time>'
    t_rev = f'<time class="rev" datetime="{rev}">{r}</time>'
    if en:
        Lp, Lr, quem = "Published", "Reviewed", f'<a href="{adv}">Miguel Costa Gomes</a>, lawyer, registration 11209P'
    else:
        Lp, Lr, quem = "Publicado", "Revisto", f'<a href="{adv}">Miguel Costa Gomes</a>, advogado, cédula profissional 11209P'
    return Lp, Lr, t_pub, t_rev, quem


def escrever_visivel(rel, h, pub, rev):
    en = rel.startswith("en/")
    Lp, Lr, t_pub, t_rev, quem = linha(rel, h, pub, rev)
    h = re.sub(r"\s*" + re.escape(INI) + r".*?" + re.escape(FIM), "", h, flags=re.S)
    inicial = rel in ("index.html", "en/index.html")
    if inicial:
        txt = ("Page reviewed: " if en else "Página revista: ") + t_rev
        bloco = f'{INI}<p class="small rev-meta">{txt}</p>{FIM}'
        alvo = '<div class="foot-base">'
        if alvo not in h:
            return h, False
        return h.replace(alvo, alvo + "\n    " + bloco, 1), True
    m_meta = re.search(r'<p class="post-meta">.*?</p>', h, re.S)
    if m_meta:  # artigos e edições do Semanal já mostram a data de publicação
        if rev > pub:
            bloco = f'{INI}<p class="rev-meta">{Lr}: {t_rev}</p>{FIM}'
            return h[:m_meta.end()] + "\n  " + bloco + h[m_meta.end():], True
        return h, True
    m = re.search(r"</h1>", h)
    if not m:
        return h, False
    partes = [f"{Lp}: {t_pub}"]
    if rev > pub:
        partes.append(f"{Lr}: {t_rev}")
    partes.append(quem)
    bloco = f'{INI}<p class="rev-meta">{" · ".join(partes)}</p>{FIM}'
    return h[:m.end()] + "\n  " + bloco + h[m.end():], True


def escrever_ld(rel, h, pub, rev):
    canon = canonico(h, rel)
    feito = False
    for b in reversed(blocos_ld(h)):
        bruto = b.group(2)
        try:
            dados = json.loads(bruto)
        except ValueError:
            continue
        n = no_principal(dados, canon)
        if not n:
            continue
        if n.get("datePublished", "")[:10] != pub or n.get("dateModified", "")[:10] != rev:
            n["datePublished"] = pub
            n["dateModified"] = rev
            mi = re.search(r"\n( +)\S", bruto)
            if mi:
                novo = "\n" + json.dumps(dados, ensure_ascii=False, indent=len(mi.group(1))) + "\n"
            else:
                novo = json.dumps(dados, ensure_ascii=False, separators=(",", ":"))
            novo = novo.replace("</", "<\\/")
            h = h[:b.start(2)] + novo + h[b.end(2):]
        feito = True
        break
    if not feito and "</head>" in h:
        # página sem nó próprio: acrescenta um WebPage mínimo (fica a ser encontrado nas corridas seguintes)
        mt = re.search(r"<title>(.*?)</title>", h, re.S)
        no = {"@context": "https://schema.org", "@type": "WebPage", "@id": canon, "url": canon,
              "name": re.sub(r"\s+", " ", mt.group(1)).strip() if mt else canon,
              "inLanguage": "en" if rel.startswith("en/") else "pt-PT",
              "datePublished": pub, "dateModified": rev}
        bloco = '<script type="application/ld+json">' + json.dumps(no, ensure_ascii=False, separators=(",", ":")) + "</script>\n"
        h = h.replace("</head>", bloco + "</head>", 1)
        feito = True
    return h, feito


def sitemap(reg):
    f = os.path.join(RAIZ, "sitemap.xml")
    s = open(f, encoding="utf8").read()

    def troca(m):
        bloco = m.group(0)
        loc = re.search(r"<loc>(.*?)</loc>", bloco).group(1)
        rel = loc[len(SITE):] or "index.html"
        if rel.endswith("/"):
            rel += "index.html"
        d = reg.get(rel)
        if not d:
            return bloco
        bloco = re.sub(r"\s*<lastmod>.*?</lastmod>", "", bloco)
        return re.sub(r"(</loc>)", r"\1\n    <lastmod>" + d["revisto"] + "</lastmod>", bloco, count=1)

    s2 = re.sub(r"<url>.*?</url>", troca, s, flags=re.S)
    if s2 != s:
        open(f, "w", encoding="utf8").write(s2)


def llms(reg):
    f = os.path.join(RAIZ, "llms.txt")
    s = open(f, encoding="utf8").read()
    ult = max(d["revisto"] for d in reg.values())
    lin = f"- Última revisão do site: {por_extenso(ult)} ({ult})."
    if re.search(r"^- Última revisão do site:.*$", s, re.M):
        s2 = re.sub(r"^- Última revisão do site:.*$", lin, s, flags=re.M)
    else:
        s2 = s.replace("## Contactos\n", "## Contactos\n" + lin + "\n", 1)
    if s2 != s:
        open(f, "w", encoding="utf8").write(s2)


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if "--iniciar" in sys.argv:
        reg = iniciar()
        json.dump(reg, open(REG, "w", encoding="utf8"), ensure_ascii=False, indent=1, sort_keys=True)
        print(f"registo reconstruído: {len(reg)} páginas")
        return
    hoje = args[0] if args else subprocess.run(["date", "+%F"], capture_output=True, text=True).stdout.strip()
    reg = json.load(open(REG, encoding="utf8"))
    mudou, sem_linha, sem_ld = [], [], []
    for rel in paginas():
        f = os.path.join(RAIZ, rel)
        h = open(f, encoding="utf8").read()
        fp = impressao(h)
        d = reg.get(rel)
        if d is None:
            pub = publicado_ld(h, rel) or hoje
            d = reg[rel] = {"publicado": pub, "revisto": max(pub, hoje), "fp": fp}
            mudou.append(rel + " (nova)")
        elif d["fp"] != fp:
            d["fp"] = fp
            d["revisto"] = max(d["publicado"], hoje)
            mudou.append(rel)
        if "noindex" in h:
            continue
        h2, ok_v = escrever_visivel(rel, h, d["publicado"], d["revisto"])
        h2, ok_l = escrever_ld(rel, h2, d["publicado"], d["revisto"])
        if not ok_v:
            sem_linha.append(rel)
        if not ok_l:
            sem_ld.append(rel)
        if h2 != h:
            open(f, "w", encoding="utf8").write(h2)
    for rel in [r for r in reg if not os.path.exists(os.path.join(RAIZ, r))]:
        del reg[rel]
    json.dump(reg, open(REG, "w", encoding="utf8"), ensure_ascii=False, indent=1, sort_keys=True)
    sitemap(reg)
    llms(reg)
    print(f"{len(reg)} páginas; revistas hoje ({hoje}): {len(mudou)}")
    for r in mudou:
        print("  revista:", r)
    if sem_linha:
        print("sem linha visível:", sem_linha)
    if sem_ld:
        print("sem nó de página no JSON-LD:", sem_ld)


if __name__ == "__main__":
    main()
