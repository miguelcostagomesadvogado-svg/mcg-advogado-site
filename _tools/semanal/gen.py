#!/usr/bin/env python3
"""Gera a página HTML de uma edição do MCG Semanal a partir do PDF.
Uso: python3 -I gen.py <repositório> <n.º> [ficheiro de correções .json]"""
import sys, os, re, json, html
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from conv import conv
ROOT = sys.argv[1]; N = sys.argv[2]
FIX = json.load(open(sys.argv[3])) if len(sys.argv) > 3 else {}
def e(s):
    s = html.escape(s, quote=False)
    def lk(m):
        p = (m.group(1) or "").strip("/")
        f = (p + ".html") if p else "index.html"
        if p and not os.path.exists(os.path.join(ROOT, f)): return m.group(0)
        return f'<a href="../{p + ".html" if p else ""}">{m.group(0)}</a>'
    return re.sub(r"\bmcgadvogado\.pt(/[a-z0-9-]+)?(?![\w/-])", lk, s)
def rd(p): return open(os.path.join(ROOT, p), encoding="utf-8").read()
def wr(p, t): open(os.path.join(ROOT, p), "w", encoding="utf-8").write(t)
def ref_case(t):
    t = t.lower()
    for a, b in [("decreto-lei", "Decreto-Lei"), ("declaração de retificação", "Declaração de Retificação"), ("resolução da assembleia da república", "Resolução da Assembleia da República"),
                 ("acórdãos do tribunal constitucional", "Acórdãos do Tribunal Constitucional"), ("acórdão do sta", "Acórdão do STA"), ("n.os", "n.os"), ("portarias", "Portarias"), ("portaria", "Portaria")]:
        t = t.replace(a, b)
    t = re.sub(r"\blei n\.º", "Lei n.º", t)
    t = re.sub(r"\bproc\. n\.º (\S+)", lambda m: "proc. n.º " + m.group(1).upper(), t)
    t = re.sub(r"(\d)-([a-z])\b", lambda m: m.group(1) + "-" + m.group(2).upper(), t)
    return t[0].upper() + t[1:]
lines = conv(os.path.join(ROOT, f"semanal/MCG_Semanal_n{N}.pdf"))
for op in FIX.get("ops", []):   # {"at": i, "n": quantas linhas substitui, "start": início esperado, "with": [linhas]}
    assert lines[op["at"]].startswith(op["start"]), (op, lines[op["at"]][:60])
    keep = [lines[op["at"]]] if op.get("keep") else []
    lines[op["at"]:op["at"] + op["n"]] = [None] * op["n"]; lines[op["at"]] = op["with"] + keep
flat = []
for l in lines:
    if l is None: continue
    flat += l if isinstance(l, list) else [l]
# ---- corpo
out = []; i = 0; lead = ""
def para(t):
    if t.startswith("›"):
        its = [x.strip() for x in t.split("›") if x.strip()]
        return "<ul class=\"ticks\">" + "".join(f"<li>{e(x)}</li>" for x in its) + "</ul>"
    m = re.match(r"^(O caso\.)\s", t)
    return "<p>" + (f"<strong>{m.group(1)}</strong> " + e(t[m.end():]) if m else e(t)) + "</p>"
while i < len(flat):
    l = flat[i]; k, _, t = l.partition(" "); t = t.strip()
    if k == "L:": lead = t; i += 1; continue
    if k == "K:" and t == "O meu comentário":
        body = []; i += 1
        while i < len(flat) and flat[i].startswith("P: "): body.append(para(flat[i][3:])); i += 1
        out.append('<blockquote><p class="eyebrow">O meu comentário</p>' + "".join(body) + "</blockquote>"); continue
    if k == "K:": out.append(f'<p class="eyebrow">{e(t)}</p>'); i += 1; continue
    if k == "##": out.append(f"<h2>{e(t)}</h2>"); i += 1; continue
    if k == "###": out.append(f"<h3>{e(t)}</h3>"); i += 1; continue
    if k == "####": out.append(f'<h3 class="h3">{e(t)}</h3>'); i += 1; continue
    if k == "R:": out.append(f'<p class="small"><strong>{e(ref_case(t))}</strong></p>'); i += 1; continue
    if k == "V:": out.append(f"<p><strong>{e(t)}</strong></p>"); i += 1; continue
    if k == "F:": i += 1; continue
    if k in ("T:", "TH:"):
        head = ""; rows = []
        while i < len(flat) and flat[i].split(" ", 1)[0] in ("T:", "TH:"):
            kk, tt = flat[i].split(" ", 1); cells = [c.strip() for c in tt.split(" | ")]
            if kk == "TH:": head = "<thead><tr>" + "".join(f'<th scope="col">{e(c)}</th>' for c in cells) + "</tr></thead>"
            else: rows.append("<tr>" + "".join((f'<th scope="row">{e(c)}</th>' if j == 0 else f"<td>{e(c)}</td>") for j, c in enumerate(cells)) + "</tr>")
            i += 1
        out.append('<div class="tablewrap"><table>' + head + "<tbody>" + "".join(rows) + "</tbody></table></div>"); continue
    if k == "N:":
        its = []
        while i < len(flat) and flat[i].startswith("N: "): its.append(f"<li>{e(flat[i][3:])}</li>"); i += 1
        out.append("<ol>" + "".join(its) + "</ol>"); continue
    out.append(para(t)); i += 1
# ---- metadados a partir de semanal.html
sem = rd("semanal.html")
m = re.search(rf'<li><a href="semanal/[^"]*n{N}\.(?:pdf|html)"><b>N\.º {N}</b> · (.*?)</a> · (.*?)</li>', sem)
periodo, topico = m.group(1), re.sub(r"<.*?>", "", m.group(2)).strip()
topico = re.sub(r"\s*·\s*PDF$", "", topico)
dp = re.search(rf'"issueNumber":\s*"{N}",\s*"datePublished":\s*"([\d-]+)"', sem).group(1)
meses = "janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro".split()
a, mm, d = dp.split("-"); data_txt = f"{int(d)} de {meses[int(mm)-1]} de {a}"
url = f"https://mcgadvogado.pt/semanal/n{N}.html"
title = f"MCG Semanal n.º {N} ({periodo}) | MCG Advogado"
if len(title) > 70: title = f"MCG Semanal n.º {N}: as leis de {periodo}"[:70]
h1 = f"MCG Semanal n.º {N}: {topico[0].lower() + topico[1:]}"
desc = f"As leis da semana de {periodo}, comentadas pelo advogado Miguel Costa Gomes: {topico[0].lower() + topico[1:]}."
if len(desc) > 158: desc = f"MCG Semanal n.º {N}, {periodo}: {topico[0].lower() + topico[1:]}."
if len(desc) > 158: desc = desc[:155].rsplit(" ", 1)[0] + "…"
tpl = rd("blog/habilitacao-de-herdeiros.html")
head, body = tpl.split("</head>", 1)
head = re.sub(r"<title>.*?</title>", f"<title>{e(title)}</title>", head, flags=re.S)
head = re.sub(r'(<meta name="description" content=")[^"]*', lambda m_: m_.group(1) + html.escape(desc), head)
head = re.sub(r'(<meta property="og:title" content=")[^"]*', lambda m_: m_.group(1) + html.escape(title), head)
head = re.sub(r'(<meta property="og:description" content=")[^"]*', lambda m_: m_.group(1) + html.escape(desc), head)
head = re.sub(r'(<link rel="canonical" href=")[^"]*', lambda m_: m_.group(1) + url, head)
head = re.sub(r'(<meta property="og:url" content=")[^"]*', lambda m_: m_.group(1) + url, head)
head = re.sub(r'(<meta property="og:image" content=")[^"]*', lambda m_: m_.group(1) + f"https://mcgadvogado.pt/semanal/capa-n{N}.jpg", head)
head = head.replace('<meta property="og:type" content="website">', '<meta property="og:type" content="article">')
ld = {"@context": "https://schema.org", "@graph": [
  {"@type": ["Article", "PublicationIssue"], "@id": url + "#edicao", "headline": h1, "name": f"MCG Semanal n.º {N} ({periodo})", "issueNumber": N,
   "description": desc, "url": url, "mainEntityOfPage": url, "inLanguage": "pt-PT", "datePublished": dp, "dateModified": dp,
   "image": f"https://mcgadvogado.pt/semanal/capa-n{N}.jpg",
   "author": {"@type": "Person", "@id": "https://mcgadvogado.pt/#miguel-costa-gomes", "name": "Miguel Costa Gomes"},
   "publisher": {"@id": "https://mcgadvogado.pt/#escritorio"}, "isPartOf": {"@id": "https://mcgadvogado.pt/semanal.html#periodico"},
   "encoding": {"@type": "MediaObject", "contentUrl": f"https://mcgadvogado.pt/semanal/MCG_Semanal_n{N}.pdf", "encodingFormat": "application/pdf"}},
  {"@type": "BreadcrumbList", "itemListElement": [
   {"@type": "ListItem", "position": 1, "name": "Início", "item": "https://mcgadvogado.pt/"},
   {"@type": "ListItem", "position": 2, "name": "MCG Semanal", "item": "https://mcgadvogado.pt/semanal.html"},
   {"@type": "ListItem", "position": 3, "name": f"N.º {N}", "item": url}]}]}
head = re.sub(r'<script type="application/ld\+json">.*?</script>', lambda m_: '<script type="application/ld+json">\n' + json.dumps(ld, ensure_ascii=False, indent=1) + "\n</script>", head, flags=re.S)
pre = body[:body.index("<main")]; post = body[body.index('<section class="band band-ink" id="contactos"'):]
pre = pre.replace('href="./"', 'href="../blog/"'); post = post.replace('href="./"', 'href="../blog/"')
main = f'''<main id="conteudo">
<section class="hero hero-area"><div class="wrap narrow">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="../">Início</a> <span aria-hidden="true">/</span> <a href="../semanal.html">MCG Semanal</a> <span aria-hidden="true">/</span> N.º {N}</nav>
  <p class="h1-kicker">MCG Semanal · N.º {N} · {e(periodo)}</p>
  <h1>{e(h1)}</h1>
  <p class="post-meta">Por <a href="../o-advogado.html">Miguel Costa Gomes</a>, advogado, cédula profissional 11209P · <time datetime="{dp}">{data_txt}</time></p>
</div></section>

<section class="band"><div class="wrap narrow article">
  <p class="lead">{e(lead)}</p>
  <p><a href="MCG_Semanal_n{N}.pdf"><img src="capa-n{N}.jpg" alt="Capa do MCG Semanal n.º {N}" width="320" loading="lazy" style="max-width:100%;height:auto"></a></p>
  <p><a class="btn btn-line-ink" href="MCG_Semanal_n{N}.pdf">Abrir esta edição em PDF</a></p>
  {chr(10).join("  " + o for o in out).strip()}
  <p class="small note">O MCG Semanal é informação de caráter geral. Não dispensa a análise do caso concreto por um advogado.</p>
  <p><a href="../semanal.html">Todas as edições e subscrição gratuita do MCG Semanal</a></p>
</div></section>
'''
wr(f"semanal/n{N}.html", head + "</head>" + pre + main + post)
print(f"n{N}: {len(re.sub('<.*?>',' ',main).split())} palavras | {title} [{len(title)}] | desc [{len(desc)}]")
