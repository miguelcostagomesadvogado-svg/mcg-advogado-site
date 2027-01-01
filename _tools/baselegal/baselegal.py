#!/usr/bin/env python3
"""Base legal de cada página: ligações oficiais e bloco «Base legal».

Correr na raiz do repositório:  python3 -I _tools/baselegal/baselegal.py
Pode correr-se as vezes que for preciso: substitui o bloco que gerou antes.

1. Liga a primeira menção de cada diploma, no texto principal, à versão oficial no Diário da República.
2. Acrescenta, antes do bloco «Por onde continuar», a secção «Base legal» com os diplomas citados na página
   e os diplomas da área a que a página pertence (AREAS).
Só entram diplomas com ligação oficial conferida (DIPLOMAS). Os artigos continuam citados no texto.
"""
import glob, os, re, sys

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DR = "https://diariodarepublica.pt/dr/"
# chave: (nome a mostrar, ligação oficial, expressão que o identifica no texto)
DIPLOMAS = {
    "cc": ("Código Civil", DR + "legislacao-consolidada/decreto-lei/1966-34509075", r"Código Civil"),
    "ct": ("Código do Trabalho (Lei n.º 7/2009)", DR + "legislacao-consolidada/lei/2009-34546475", r"Código do Trabalho"),
    "cp": ("Código Penal", DR + "legislacao-consolidada/decreto-lei/1995-34437675", r"Código Penal"),
    "cpp": ("Código de Processo Penal", DR + "legislacao-consolidada/decreto-lei/1987-34570075", r"Código de Processo Penal"),
    "cpc": ("Código de Processo Civil (Lei n.º 41/2013)", DR + "legislacao-consolidada/lei/2013-34580575", r"Código de Processo Civil"),
    "inj": ("Decreto-Lei n.º 269/98, de 1 de setembro (injunção e ações para cobrança de dívidas)", DR + "detalhe/decreto-lei/269-1998-566629", r"Decreto-Lei n\.º 269/98"),
    "aj": ("Lei n.º 34/2004, de 29 de julho (apoio judiciário)", DR + "detalhe/lei/34-2004-502394", r"Lei n\.º 34/2004"),
    "lat": ("Lei n.º 98/2009, de 4 de setembro (reparação de acidentes de trabalho e de doenças profissionais)", DR + "legislacao-consolidada/lei/2009-58661980", r"Lei n\.º 98/2009"),
    "soa": ("Decreto-Lei n.º 291/2007, de 21 de agosto (seguro obrigatório de responsabilidade civil automóvel)", DR + "detalhe/decreto-lei/291-2007-640637", r"Decreto-Lei n\.º 291/2007"),
    "rjcs": ("Regime Jurídico do Contrato de Seguro (Decreto-Lei n.º 72/2008, de 16 de abril)", DR + "detalhe/decreto-lei/72-2008-249804", r"Regime do contrato de seguro"),
    "rgptc": ("Regime Geral do Processo Tutelar Cível (Lei n.º 141/2015)", DR + "legislacao-consolidada/lei/2015-70215261", r"Regime Geral do Processo Tutelar Cível"),
    "nrau": ("Novo Regime do Arrendamento Urbano (Lei n.º 6/2006)", DR + "legislacao-consolidada/lei/2006-34578375", r"Novo Regime do Arrendamento Urbano"),
    "eoa": ("Estatuto da Ordem dos Advogados (Lei n.º 145/2015)", DR + "legislacao-consolidada/lei/2015-105332944", r"Estatuto da Ordem dos Advogados"),
    "lgt": ("Lei Geral Tributária (Decreto-Lei n.º 398/98)", DR + "legislacao-consolidada/decreto-lei/1998-34438775", r"Lei Geral Tributária"),
    "rjsp": ("Regime Jurídico dos Serviços de Pagamento e da Moeda Eletrónica (Decreto-Lei n.º 91/2018)", DR + "legislacao-consolidada/decreto-lei/2018-116936953", r"Decreto-Lei n\.º 91/2018"),
    "rgpd": ("Regulamento Geral sobre a Proteção de Dados (Regulamento (UE) 2016/679)", "https://eur-lex.europa.eu/eli/reg/2016/679/oj", r"Regulamento \(UE\) 2016/679"),
    "p529": ("Portaria n.º 529/2026/1, de 23 de novembro (tarifas das inspeções técnicas de veículos)", DR + "detalhe/portaria/529-2026-1196996211", r"Portaria n\.º 529/2026/1"),
    "l57": ("Lei n.º 57/2021, de 16 de agosto", DR + "detalhe/lei/57-2021-169602019", r"Lei n\.º 57/2021"),
    "dl222": ("Decreto-Lei n.º 222/2026, de 9 de dezembro (leilão eletrónico na venda judicial)", DR + "detalhe/decreto-lei/222-2026-1202922852", r"Decreto-Lei n\.º 222/2026"),
    "dr43a": ("Declaração de Retificação n.º 43-A/2026/1, de 9 de dezembro", DR + "detalhe/declaracao-retificacao/43-a-2026-1203684892", r"Declaração de Retificação n\.º 43-A/2026/1"),
    "l70": ("Lei n.º 70/2026, de 23 de novembro", DR + "detalhe/lei/70-2026-1196996209", r"Lei n\.º 70/2026"),
    "dl218": ("Decreto-Lei n.º 218/2026, de 26 de novembro", DR + "detalhe/decreto-lei/218-2026-1200665673", r"Decreto-Lei n\.º 218/2026"),
    "dl219": ("Decreto-Lei n.º 219/2026, de 26 de novembro", DR + "detalhe/decreto-lei/219-2026-1200665674", r"Decreto-Lei n\.º 219/2026"),
    "dl233": ("Decreto-Lei n.º 233/2026, de 18 de dezembro", DR + "detalhe/decreto-lei/233-2026-1206154011", r"Decreto-Lei n\.º 233/2026"),
    "p583": ("Portaria n.º 583/2026/1, de 23 de dezembro (idade normal de acesso à pensão de velhice em 2028 e fator de sustentabilidade de 2027)", DR + "detalhe/portaria/583-2026-1207368194", r"Portaria n\.º 583/2026/1"),
    "p581": ("Portaria n.º 581/2026/1, de 22 de dezembro (valor médio de construção para 2027)", DR + "detalhe/portaria/581-2026-1207010019", r"Portaria n\.º 581/2026/1"),
    "dl234": ("Decreto-Lei n.º 234/2026, de 18 de dezembro", DR + "detalhe/decreto-lei/234-2026-1206154012", r"Decreto-Lei n\.º 234/2026"),
    "l71c": ("Lei n.º 71-C/2026, de 30 de dezembro (licença parental)", "https://files.diariodarepublica.pt/gratuitos/1s/2026/12/25101.pdf", r"Lei n\.º 71-C/2026"),
    "l71d": ("Lei n.º 71-D/2026, de 31 de dezembro (Orçamento do Estado para 2027)", "https://files.diariodarepublica.pt/gratuitos/1s/2026/12/25202.pdf", r"Lei n\.º 71-D/2026"),
    "dl236b": ("Decreto-Lei n.º 236-B/2026, de 31 de dezembro (salário mínimo de 2027)", "https://files.diariodarepublica.pt/gratuitos/1s/2026/12/25203.pdf", r"Decreto-Lei n\.º 236-B/2026"),
    "p620e": ("Portaria n.º 620-E/2026/1, de 31 de dezembro (indexante dos apoios sociais de 2027)", "https://files.diariodarepublica.pt/gratuitos/1s/2026/12/25203.pdf", r"Portaria n\.º 620-E/2026/1"),
    "p620g": ("Portaria n.º 620-G/2026/1, de 31 de dezembro (atualização das pensões por acidente de trabalho)", "https://files.diariodarepublica.pt/gratuitos/1s/2026/12/25204.pdf", r"Portaria n\.º 620-G/2026/1"),
}
# artigos conferidos no texto da lei, por página (aparecem no bloco)
ARTIGOS = {
    "recebi-uma-carta-do-tribunal.html": {"cpc": "arts. 138.º, 227.º, 228.º, 230.º, 230.º-B, 245.º, 508.º, 567.º, 569.º, 728.º e 856.º", "inj": "arts. 1.º, 12.º, 14.º e 14.º-A do regime anexo", "aj": "art. 24.º", "cpp": "arts. 116.º e 287.º"},
    "ferramentas/acidentes-de-trabalho.html": {"lat": "arts. 9.º, 18.º, 48.º, 71.º, 75.º, 76.º, 79.º, 179.º, 187.º e 188.º"},
    "ferramentas/acidentes-de-viacao.html": {"cc": "arts. 496.º, 498.º, 562.º e 564.º", "soa": "arts. 37.º, 38.º e 39.º"},
    "ferramentas/despedimento.html": {"ct": "arts. 134.º, 245.º, 263.º, 344.º, 345.º, 366.º, 389.º a 391.º e 396.º"},
    "ferramentas/creditos-laborais.html": {"ct": "arts. 134.º, 218.º, 229.º, 231.º, 246.º, 262.º, 265.º, 266.º, 268.º, 269.º, 271.º e 337.º"},
}
# diplomas da área de cada página (por nome do ficheiro, sem pasta de língua)
AREAS = [
    (r"(^|/)(acidentes-de-trabalho|seguradora-deu-alta|incapacidade-permanente-acidente-de-trabalho|acidente-de-trabalho|acidente-de-trabalho-falta-de-seguranca|seguradora-deu-alta-ainda-tenho-dores)\.html$", ["lat"]),
    (r"(^|/)(acidentes-de-viacao|acidente-de-viacao|indemnizacao-acidente-viacao)\.html$", ["cc", "soa"]),
    (r"(^|/)(direito-do-trabalho|fui-despedido|salarios-em-atraso|falsos-recibos-verdes|despedimento|creditos-laborais|fui-despedido-prazos|salarios-em-atraso-o-que-exigir|falsos-recibos-verdes-o-que-fazer)\.html$", ["ct"]),
    (r"(^|/)(familia-e-menores|divorcio|pensao-de-alimentos|responsabilidades-parentais|viagem-com-filhos-ao-estrangeiro|divorcio-mutuo-consentimento-ou-sem-consentimento|pensao-de-alimentos-nunca-foi-atualizada|viajar-com-os-filhos-sem-autorizacao|calculadora-pensao-alimentos)\.html$", ["cc", "rgptc"]),
    (r"(^|/)(partilhas-e-herancas|heranca-por-partilhar|herdeiros-em-desacordo|heranca-em-portugal-vivo-fora|heranca-emigrantes|habilitacao-de-herdeiros|venda-casa-heranca-sem-acordo-herdeiros|vivo-no-estrangeiro-heranca-em-portugal)\.html$", ["cc"]),
    (r"(^|/)inventario\.html$", ["cc", "cpc"]),
    (r"(^|/)recebi-uma-carta-do-tribunal\.html$", ["cpc", "inj", "aj", "cpp"]),
    (r"(^|/)(defesa-criminal|constituido-arguido|vitima-de-crime|queixa-crime|violencia-domestica|arguido|fui-constituido-arguido-e-agora)\.html$", ["cp", "cpp"]),
    (r"(^|/)(arrendamento|inquilino-nao-paga|senhorio-quer-acabar-contrato|despejo|senhorios-rendas-em-atraso|inquilino-nao-paga-a-renda|senhorio-quer-acabar-contrato-tenho-de-sair)\.html$", ["cc", "nrau"]),
    (r"(^|/)revisao-de-sentenca-estrangeira\.html$", ["cpc"]),
    (r"(^|/)(advogado-emigrantes-[a-z-]+|portugueses-no-estrangeiro|emigrantes-assuntos-em-portugal)\.html$", ["cc", "cpc", "lgt"]),
    (r"(^|/)representacao-fiscal\.html$", ["lgt"]),
    (r"(^|/)(advogado-online|avencas|colaboracoes|consulta-juridica|o-advogado|quanto-custa-um-advogado)\.html$", ["eoa"]),
    (r"(^|/)perguntas-frequentes\.html$", ["eoa", "cc", "ct", "lat", "cp", "cpp", "nrau"]),
    (r"(^|/)reclamar-de-seguradora\.html$", ["rjcs", "soa", "cc"]),
    (r"(^|/)fraude-bancaria\.html$", ["rjsp"]),
    (r"(^|/)condicoes-de-utilizacao\.html$", ["eoa", "rgpd"]),
]
INI, FIM = "<!-- base-legal -->", "<!-- /base-legal -->"


def principal(h):
    m = re.search(r"<main\b.*?</main>", h, re.S)
    return (m.start(), m.end()) if m else None


def limpar(h):
    h = re.sub(r"\s*" + re.escape(INI) + r".*?" + re.escape(FIM), "", h, flags=re.S)
    return re.sub(r'<a class="lei" href="[^"]*" rel="noopener">(.*?)</a>', r"\1", h, flags=re.S)


def texto_visivel(seg):
    seg = re.sub(r"<!-- (\w+):inicio -->.*?<!-- \1:fim -->", " ", seg, flags=re.S)
    seg = re.sub(r"<(script|style)\b.*?</\1>", " ", seg, flags=re.S)
    return re.sub(r"<[^>]+>", " ", seg)


def ligar(seg, chaves):
    """Liga a primeira menção de cada diploma, fora de ligações, títulos, botões e blocos gerados."""
    partes = re.split(r"(<!-- (?:\w+):inicio -->.*?<!-- (?:\w+):fim -->|<script\b.*?</script>|<style\b.*?</style>|<[^>]+>)", seg, flags=re.S)
    fechado = 0  # dentro de <a>, <h1-3>, <summary>, <button>, <nav>, <label>, <option>
    por_ligar = [k for k in chaves]
    for i, p in enumerate(partes):
        if p is None or p == "":
            continue
        if p.startswith("<"):
            m = re.match(r"<(/?)(a|h1|h2|h3|summary|button|nav|label|option|select|textarea|figcaption)\b", p)
            if m and not p.endswith("/>"):
                fechado += -1 if m.group(1) else 1
                fechado = max(fechado, 0)
            continue
        if fechado or not por_ligar:
            continue
        for k in list(por_ligar):
            nome, url, rx = DIPLOMAS[k]
            m = re.search(rx, p)
            if m:
                p = p[:m.start()] + f'<a class="lei" href="{url}" rel="noopener">' + m.group(0) + "</a>" + p[m.end():]
                partes[i] = p
                por_ligar.remove(k)
                break  # um por troço de texto, para não baralhar posições
    return "".join(x for x in partes if x)


def bloco(rel, chaves, en):
    itens = []
    for k in chaves:
        nome, url, _ = DIPLOMAS[k]
        arts = ARTIGOS.get(rel, {}).get(k)
        itens.append(f'<li><a href="{url}" rel="noopener">{nome}</a>' + (f": {arts}" if arts else "") + "</li>")
    if en:
        t, intro, nota = ("Legal basis", "The rules explained on this page are set out in the following Portuguese legislation (official text, in Portuguese):",
                          "General information. It does not replace the analysis of your specific case by a lawyer.")
    else:
        t, intro, nota = ("Base legal", "As regras explicadas nesta página constam dos seguintes diplomas, no texto oficial:",
                          "Informação geral. Não dispensa a análise do caso concreto por um advogado.")
    return (f'{INI}\n<section class="band" id="base-legal" aria-labelledby="h-base-legal"><div class="wrap narrow">\n'
            f'  <h2 id="h-base-legal">{t}</h2>\n  <p>{intro}</p>\n  <ul class="base-legal">{"".join(itens)}</ul>\n'
            f'  <p class="small">{nota}</p>\n</div></section>\n{FIM}\n')


feitas, sem = [], []
for f in sorted(glob.glob(os.path.join(RAIZ, "**", "*.html"), recursive=True)):
    rel = os.path.relpath(f, RAIZ).replace(os.sep, "/")
    if rel.startswith("_") or rel.startswith("google"):
        continue
    h0 = open(f, encoding="utf8").read()
    if "noindex" in h0 or rel.endswith("index.html"):
        continue
    h = limpar(h0)
    pm = principal(h)
    if not pm:
        continue
    en = rel.startswith("en/")
    seg = h[pm[0]:pm[1]]
    vis = texto_visivel(seg)
    chaves = []
    for pad, ks in AREAS:
        if re.search(pad, rel):
            chaves += [k for k in ks if k not in chaves]
    citadas = [k for k, (_, _, rx) in DIPLOMAS.items() if re.search(rx, vis)]
    chaves += [k for k in citadas if k not in chaves]
    if not chaves:
        if h != h0:
            open(f, "w", encoding="utf8").write(h)
        sem.append(rel)
        continue
    seg = ligar(seg, citadas)
    b = bloco(rel, chaves, en)
    alvo = "<!-- percurso:inicio -->" if "<!-- percurso:inicio -->" in seg else None
    if alvo:
        seg = seg.replace(alvo, b + alvo, 1)
    else:
        m = re.search(r'<section class="band band-ink" id="contactos"', seg)
        if m:
            seg = seg[:m.start()] + b + seg[m.start():]
        else:
            seg = seg.replace("</main>", b + "</main>", 1)
    h = h[:pm[0]] + seg + h[pm[1]:]
    if h != h0:
        open(f, "w", encoding="utf8").write(h)
    feitas.append((rel, chaves))

print(f"base legal em {len(feitas)} páginas; sem diploma identificado: {len(sem)}")
if "-v" in sys.argv:
    for r, c in feitas:
        print("  ", r, c)
    print("sem:", sem)
