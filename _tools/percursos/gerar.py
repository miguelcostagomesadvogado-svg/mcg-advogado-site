#!/usr/bin/env python3
"""Menu comum e bloco «Por onde continuar» das páginas em português.

Correr na raiz do repositório:  python3 _tools/percursos/gerar.py
Pode correr-se as vezes que for preciso: substitui o que gerou antes.
Para ligar uma página nova a um percurso, acrescentá-la em AREAS (ou em PAGINAS).
"""
import glob, html, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from listas import LISTAS

# rótulo, página
def L(href, rotulo): return (href, rotulo)

SEMANAL = {
    0: "semanal/n0.html", 1: "semanal/n1.html", 2: "semanal/n2.html", 3: "semanal/n3.html",
}

AREAS = {
    "at": dict(
        nome="Acidentes de trabalho", area="acidentes-de-trabalho.html", gratis=True,
        situacoes=[L("acidentes-de-trabalho.html", "Tive um acidente de trabalho"),
                   L("seguradora-deu-alta.html", "A seguradora deu-me alta, mas ainda tenho dores"),
                   L("acidentes-de-viacao.html", "Foi um acidente de viação ou um atropelamento"),
                   L("incapacidade-permanente-acidente-de-trabalho.html", "Ficou com incapacidade permanente: quanto vale")],
        contas=[L("ferramentas/acidentes-de-trabalho.html", "Simulador: quanto deve receber pelo acidente de trabalho")],
        guias=[L("guias/acidente-de-trabalho.html", "Guia: o que a lei lhe garante"),
               L("guias/acidente-de-trabalho-falta-de-seguranca.html", "Guia: acidente por falta de segurança"),
               L("blog/seguradora-deu-alta-ainda-tenho-dores.html", "Artigo: a seguradora deu-me alta mas ainda tenho dores")],
        semanal=[L(SEMANAL[3], "N.º 3: fez 50 anos durante o processo? A pensão tem de subir")],
    ),
    "av": dict(
        nome="Acidentes de viação", area="acidentes-de-viacao.html", gratis=True,
        situacoes=[L("acidentes-de-viacao.html", "Tive um acidente de viação ou fui atropelado"),
                   L("acidentes-de-trabalho.html", "O acidente foi no trabalho ou a caminho dele")],
        contas=[L("ferramentas/acidentes-de-viacao.html", "Simulador: quanto vale a indemnização"),
                L("ferramentas/acidentes-de-viacao.html#proposta", "Conferir a proposta da seguradora")],
        guias=[L("guias/acidente-de-viacao.html", "Guia: o que fazer, passo a passo"),
               L("guias/reclamar-de-seguradora.html", "Guia: como reclamar de uma seguradora"),
               L("blog/indemnizacao-acidente-viacao.html", "Artigo: o que entra no cálculo da indemnização")],
        semanal=[L(SEMANAL[2], "N.º 2: acidente na estrada. E agora?")],
    ),
    "fam": dict(
        nome="Família e menores", area="familia-e-menores.html",
        situacoes=[L("divorcio.html", "Quero divorciar-me"),
                   L("pensao-de-alimentos.html", "A pensão de alimentos não é paga ou nunca foi atualizada"),
                   L("viagem-com-filhos-ao-estrangeiro.html", "Quero viajar com os meus filhos para o estrangeiro"),
                   L("responsabilidades-parentais.html", "Preciso de regular a guarda dos filhos")],
        contas=[L("calculadora-pensao-alimentos.html", "Calculadora: atualização da pensão de alimentos")],
        guias=[L("guias/divorcio.html", "Guia: divórcio, os primeiros passos"),
               L("guias/responsabilidades-parentais.html", "Guia: pais separados e responsabilidades parentais"),
               L("guias/pensao-de-alimentos.html", "Guia: pensão de alimentos, passo a passo"),
               L("blog/pensao-de-alimentos-nunca-foi-atualizada.html", "Artigo: a pensão nunca foi atualizada"),
               L("blog/divorcio-mutuo-consentimento-ou-sem-consentimento.html", "Artigo: divórcio com ou sem consentimento"),
               L("blog/viajar-com-os-filhos-sem-autorizacao.html", "Artigo: viajar com os filhos sem autorização")],
        semanal=[L(SEMANAL[3], "N.º 3: pais separados, os filhos no Natal"),
                 L(SEMANAL[0], "N.º 0: está a receber o valor certo da pensão?")],
    ),
    "her": dict(
        nome="Partilhas e heranças", area="partilhas-e-herancas.html",
        situacoes=[L("heranca-por-partilhar.html", "Há uma herança por partilhar"),
                   L("herdeiros-em-desacordo.html", "Os herdeiros não se entendem"),
                   L("inventario.html", "Vou avançar com o processo de inventário"),
                   L("heranca-em-portugal-vivo-fora.html", "Herdei em Portugal, mas vivo fora")],
        contas=[],
        guias=[L("blog/habilitacao-de-herdeiros.html", "Artigo: habilitação de herdeiros, passo a passo"),
               L("guias/heranca-emigrantes.html", "Guia: herdou em Portugal e vive no estrangeiro"),
               L("blog/venda-casa-heranca-sem-acordo-herdeiros.html", "Artigo: vender a casa da herança sem acordo"),
               L("blog/vivo-no-estrangeiro-heranca-em-portugal.html", "Artigo: tratar da herança sem vir a Portugal")],
        semanal=[L(SEMANAL[3], "N.º 3: casa de herança parada? Qualquer herdeiro vai poder pedir a venda"),
                 L(SEMANAL[1], "N.º 1: herança em Portugal, vida no estrangeiro")],
    ),
    "trab": dict(
        nome="Direito do trabalho", area="direito-do-trabalho.html",
        situacoes=[L("fui-despedido.html", "Fui despedido"),
                   L("salarios-em-atraso.html", "Tenho salários em atraso"),
                   L("falsos-recibos-verdes.html", "Passo recibos verdes, mas cumpro horário")],
        contas=[L("ferramentas/despedimento.html", "Simulador: despedimento e contas finais"),
                L("ferramentas/creditos-laborais.html", "Simulador: horas extra e outros créditos laborais")],
        guias=[L("guias/despedimento.html", "Guia: despedimento, passo a passo"),
               L("blog/fui-despedido-prazos.html", "Artigo: que prazos tenho para reagir"),
               L("blog/salarios-em-atraso-o-que-exigir.html", "Artigo: salários em atraso, o que exigir"),
               L("blog/falsos-recibos-verdes-o-que-fazer.html", "Artigo: recibos verdes com horário e chefe")],
        semanal=[L(SEMANAL[2], "N.º 2: contrato a prazo que não diz quem se substitui"),
                 L(SEMANAL[1], "N.º 1: contratos coletivos e «ajudas de custo»"),
                 L(SEMANAL[0], "N.º 0: o subsídio de Natal pode ser pago só em janeiro?")],
    ),
    "crime": dict(
        nome="Defesa criminal", area="defesa-criminal.html",
        situacoes=[L("constituido-arguido.html", "Fui constituído arguido"),
                   L("vitima-de-crime.html", "Fui vítima de um crime"),
                   L("queixa-crime.html", "Quero apresentar queixa-crime"),
                   L("violencia-domestica.html", "É um caso de violência doméstica")],
        contas=[],
        guias=[L("guias/arguido.html", "Guia: foi constituído arguido, o que fazer"),
               L("blog/fui-constituido-arguido-e-agora.html", "Artigo: fui constituído arguido, e agora?")],
        semanal=[L(SEMANAL[0], "N.º 0: violência doméstica, a base de dados nacional")],
    ),
    "arr": dict(
        nome="Arrendamento", area="arrendamento.html",
        situacoes=[L("inquilino-nao-paga.html", "O inquilino não paga a renda"),
                   L("senhorio-quer-acabar-contrato.html", "O senhorio quer acabar com o contrato"),
                   L("despejo.html", "Há um despejo em causa")],
        contas=[],
        guias=[L("guias/senhorios-rendas-em-atraso.html", "Guia: o inquilino deixou de pagar"),
               L("blog/inquilino-nao-paga-a-renda.html", "Artigo: o inquilino não paga, o que posso fazer"),
               L("blog/senhorio-quer-acabar-contrato-tenho-de-sair.html", "Artigo: o senhorio quer acabar com o contrato")],
        semanal=[L(SEMANAL[2], "N.º 2: o senhorio pode subir a renda em janeiro sem avisar?")],
    ),
    "emi": dict(
        nome="Emigrantes", area="portugueses-no-estrangeiro.html",
        situacoes=[L("portugueses-no-estrangeiro.html", "Vivo no estrangeiro e tenho assuntos em Portugal"),
                   L("heranca-em-portugal-vivo-fora.html", "Herdei em Portugal, mas vivo fora"),
                   L("representacao-fiscal.html", "Preciso de representação nas Finanças"),
                   L("revisao-de-sentenca-estrangeira.html", "Divorciei-me no estrangeiro")],
        contas=[],
        guias=[L("guias/emigrantes-assuntos-em-portugal.html", "Guia: os seus assuntos em Portugal"),
               L("guias/heranca-emigrantes.html", "Guia: herdou em Portugal e vive no estrangeiro"),
               L("blog/vivo-no-estrangeiro-heranca-em-portugal.html", "Artigo: tratar da herança sem vir a Portugal"),
               L("blog/representacao-fiscal-emigrantes.html", "Artigo: preciso de representante fiscal?")],
        semanal=[L(SEMANAL[1], "N.º 1: herança em Portugal, vida no estrangeiro")],
        extra=[L("avencas.html", "Avenças para quem vive fora")],
    ),
    "trib": dict(
        nome="Tribunal", area="recebi-uma-carta-do-tribunal.html",
        situacoes=[L("recebi-uma-carta-do-tribunal.html", "Recebi uma carta do tribunal")],
        contas=[], guias=[], semanal=[],
        extra=[L("constituido-arguido.html", "Fui constituído arguido"),
               L("despejo.html", "Há um despejo em causa"),
               L("portugueses-no-estrangeiro.html", "Vivo no estrangeiro e tenho assuntos em Portugal")],
    ),
}

# Páginas que pertencem a mais de uma área: a área principal.
PAGINAS = {
    "acidentes-de-trabalho.html": "at", "acidentes-de-viacao.html": "av",
    "heranca-em-portugal-vivo-fora.html": "her", "portugueses-no-estrangeiro.html": "emi",
    "guias/heranca-emigrantes.html": "her", "blog/vivo-no-estrangeiro-heranca-em-portugal.html": "her",
    "guias/pensao-de-alimentos.html": "fam",
    "ferramentas/creditos-laborais.html": "trab", "blog/viajar-com-os-filhos-sem-autorizacao.html": "fam",
}
# Áreas tratadas em cada edição do MCG Semanal.
EDICOES = {0: ["fam", "trab", "crime"], 1: ["her", "emi", "trab"], 2: ["av", "trab", "arr"], 3: ["her", "fam", "at"]}

MENU_GRUPOS = [("Acidentes", ["at", "av"]), ("Família", ["fam"]), ("Heranças", ["her"]), ("Trabalho", ["trab"]),
               ("Crime", ["crime"]), ("Casa e arrendamento", ["arr"]), ("Emigrantes", ["emi"]), ("Tribunal", ["trib"])]

CHAVES = {
    "at": "acidente de trabalho acidente no trabalho seguradora deu-me alta dar alta teve alta junta medica incapacidade baixa medica carta da seguradora pensao remicao queda obra",
    "av": "acidente de viacao atropelamento atropelado carro colisao mota estrada condutor seguradora proposta indemnizacao danos",
    "emi": "emigrante estrangeiro franca suica luxemburgo alemanha representante fiscal representacao fiscal nif financas procuracao viver fora revisao de sentenca estrangeira divorcio no estrangeiro",
    "her": "heranca herdeiro herdeiros partilha partilhas testamento faleceu morreu obito inventario habilitacao casa dos pais irmaos",
    "fam": "divorcio divorciar filho filha filhos pensao de alimentos alimentos guarda responsabilidades parentais separacao ex-mulher ex-marido viajar",
    "trab": "despedido despedimento despedir salario salarios ordenado patrao chefe empresa empregador nao me paga nao pagam nao recebo vencimento recibos verdes contrato de trabalho horas extra ferias subsidio carta de despedimento",
    "crime": "arguido crime queixa policia gnr psp acusacao furto agressao violencia vitima tribunal interrogatorio",
    "trib": "carta do tribunal citacao notificacao injuncao execucao penhora agente de execucao testemunha contestacao contestar oposicao prazo aviso do correio carta registada processo",
    "arr": "renda rendas inquilino senhorio despejo arrendamento arrendado contrato casa oposicao a renovacao",
}

# Ferramenta «Preparar a minha consulta»: assunto (ou situação) que cada página abre. Ver _tools/preparar/gerar.py.
PREPARAR = "ferramentas/preparar-consulta-juridica.html"
ASSUNTO = {
    "acidentes-de-trabalho.html": "acidente-de-trabalho", "seguradora-deu-alta.html": "acidente-de-trabalho",
    "incapacidade-permanente-acidente-de-trabalho.html": "acidente-de-trabalho", "acidentes-de-viacao.html": "acidente-de-viacao",
    "fui-despedido.html": "trabalho", "salarios-em-atraso.html": "trabalho", "falsos-recibos-verdes.html": "trabalho",
    "divorcio.html": "divorcio", "pensao-de-alimentos.html": "pensao", "viagem-com-filhos-ao-estrangeiro.html": "viagem",
    "heranca-por-partilhar.html": "partilhar", "inventario.html": "partilhar", "herdeiros-em-desacordo.html": "desacordo",
    "heranca-em-portugal-vivo-fora.html": "heranca-fora", "constituido-arguido.html": "arguido", "vitima-de-crime.html": "vitima",
    "inquilino-nao-paga.html": "senhorio", "senhorio-quer-acabar-contrato.html": "inquilino",
    "portugueses-no-estrangeiro.html": "assuntos", "representacao-fiscal.html": "fiscal",
}

INI, FIM = "<!-- percurso:inicio -->", "<!-- percurso:fim -->"
IND_I, IND_F = "<!-- indice:inicio -->", "<!-- indice:fim -->"
e = html.escape


def area_de(f):
    if f in PAGINAS: return PAGINAS[f]
    if f.startswith("advogado-emigrantes-"): return "emi"
    for k, a in AREAS.items():
        for grupo in ("situacoes", "contas", "guias"):
            if any(h.split("#")[0] == f for h, _ in a[grupo]): return k
    return None


def prefixo(f, s):
    """Prefixo das ligações: os guias têm <base> na raiz; as subpastas usam ../"""
    if "<base " in s or "/" not in f: return ""
    return "../" * f.count("/")


def menu(P, on, lang):
    casa = P or "./"
    def a(h, t, cls=""):
        c = ' class="on"' if on and on in h else ""
        return f'<a href="{P}{h}"{c}>{e(t)}</a>'
    cols = []
    for titulo, ks in MENU_GRUPOS:
        itens, visto = [], set()
        for k in ks:
            for h, t in AREAS[k]["situacoes"]:
                if h not in visto and not (len(ks) > 1 and h != AREAS[k]["area"] and h in [AREAS[x]["area"] for x in ks]):
                    visto.add(h); itens.append(f'<li><a href="{P}{h}">{e(t)}</a></li>')
        cols.append(f'<div><h3>{e(titulo)}</h3><ul>{"".join(itens)}</ul></div>')
    precisa = (f'<details class="mm" name="mm"><summary>O que precisa?</summary><div class="mm-panel"><div class="wrap">'
               f'<div class="mm-search" role="search"><label for="mm-q">Procurar no site</label>'
               f'<input type="search" id="mm-q" autocomplete="off" placeholder="Por exemplo: carta da seguradora" data-indice="{P}pesquisa.json" data-raiz="{P}">'
               f'<ul class="mm-results" id="mm-res" aria-live="polite" hidden></ul></div>'
               f'<div class="mm-grid">{"".join(cols)}</div>'
               f'<p class="mm-more"><a href="{casa}#areas">Não encontra a sua situação? Descreva-a em poucas palavras</a></p></div></div></details>')
    fon = ' class="mm on"' if on and "ferramentas" in on else ' class="mm"'
    ferr = (f'<details{fon} name="mm"><summary>Ferramentas e guias</summary><div class="mm-panel"><div class="wrap"><div class="mm-grid mm-grid-3">'
            f'<div><h3>Simuladores e calculadoras</h3><ul>'
            f'<li><a href="{P}ferramentas/acidentes-de-trabalho.html">Acidentes de trabalho</a></li>'
            f'<li><a href="{P}ferramentas/acidentes-de-viacao.html">Acidentes de viação</a></li>'
            f'<li><a href="{P}ferramentas/acidentes-de-viacao.html#proposta">Proposta da seguradora</a></li>'
            f'<li><a href="{P}ferramentas/despedimento.html">Despedimento e contas finais</a></li>'
            f'<li><a href="{P}ferramentas/creditos-laborais.html">Créditos laborais e horas extra</a></li>'
            f'<li><a href="{P}calculadora-pensao-alimentos.html">Atualização da pensão de alimentos</a></li>'
            f'<li><a href="{P}ferramentas/">Todas as ferramentas</a></li></ul></div>'
            f'<div><h3>Guias práticos</h3><ul>'
            f'<li><a href="{P}guias/acidente-de-trabalho.html">Acidente de trabalho</a></li>'
            f'<li><a href="{P}guias/acidente-de-viacao.html">Acidente de viação</a></li>'
            f'<li><a href="{P}guias/despedimento.html">Despedimento</a></li>'
            f'<li><a href="{P}guias/divorcio.html">Divórcio</a></li>'
            f'<li><a href="{P}guias/heranca-emigrantes.html">Herança para quem vive fora</a></li>'
            f'<li><a href="{P}guias/">Todos os guias</a></li></ul></div>'
            f'<div><h3>Ler e esclarecer</h3><ul>'
            f'<li><a href="{P}estudos-estatisticas/">Estudos e Estatísticas</a></li>'
            f'<li><a href="{P}blog/">Artigos</a></li>'
            f'<li><a href="{P}perguntas-frequentes.html">Perguntas frequentes</a></li>'
            f'<li><a href="{P}semanal.html">MCG Semanal</a></li>'
            f'<li><a href="{P}consulta-juridica.html">Como funciona a consulta</a></li>'
            f'<li><a href="{P}{PREPARAR}">Que documentos levar à consulta</a></li></ul></div>'
            f'</div></div></div></details>')
    return (f'<nav aria-label="Menu">{precisa}{ferr}<a href="{P}estudos-estatisticas/" aria-label="Estudos e Estatísticas">Estudos<span class="m-ext"> e Estatísticas</span></a>{a("o-advogado.html", "O advogado")}'
            f'<a href="{casa}#honorarios">Honorários</a>{a("avencas.html", "Avenças")}'
            f'{a("semanal.html", "MCG Semanal")}<a href="{casa}#contactos">Contactos</a>{lang}</nav>')


def lista(P, f, links):
    out = [f'<li><a href="{P}{h}">{e(t)}</a></li>' for h, t in links if h.split("#")[0] != f]
    return f'<ul>{"".join(out)}</ul>' if out else ""


def bloco(P, f, k, antigos):
    a = AREAS[k]; casa = P or "./"; passos = []
    sit = [x for x in a["situacoes"]]
    if a["area"] not in [h for h, _ in sit]: sit.append((a["area"], "Tudo sobre " + a["nome"].lower()))
    li = lista(P, f, sit)
    if li: passos.append(f'<li><h3>Perceba a sua situação</h3><p>Veja se o seu caso é este ou um destes.</p>{li}</li>')
    li = lista(P, f, a["contas"])
    if li: passos.append(f'<li><h3>Faça as contas</h3><p>Uma primeira estimativa, gratuita, em poucos minutos.</p>{li}</li>')
    li = lista(P, f, a["guias"])
    if li: passos.append(f'<li><h3>Prepare-se</h3><p>O que fazer, o que guardar e os prazos a cumprir.</p>{li}</li>')
    li = lista(P, f, a["semanal"])
    if li: passos.append(f'<li><h3>Veja o que mudou</h3><p>No MCG Semanal, em linguagem simples.</p>{li}</li>')
    if a.get("gratis"):
        passos.append('<li><h3>Fale com o advogado</h3><p>Contacto sem compromisso. Resposta em 24 horas úteis.</p>'
                      '<p><a class="btn" href="https://wa.me/351960225890">Contacto sem compromisso</a></p></li>')
    else:
        passos.append(f'<li><h3>Fale com o advogado</h3><p>Sabe quanto vai pagar antes de decidir.</p>'
                      f'<ul><li><a href="{P}consulta-juridica.html">Como funciona a consulta</a></li>'
                      f'<li><a href="{P}quanto-custa-um-advogado.html">Quanto custa um advogado</a></li></ul>'
                      f'<p><a class="btn" href="{casa}#marcar">Marcar consulta</a></p></li>')
    # ligações que a página já tinha em «Leia também» e que o percurso não cobre
    usados = {h.split("#")[0] for g in ("situacoes", "contas", "guias", "semanal") for h, _ in a[g]} | {a["area"], "consulta-juridica.html", "quanto-custa-um-advogado.html"}
    resto, visto = [], set()
    for h, t in antigos + [(P + h, e(t)) for h, t in a.get("extra", [])]:
        alvo = os.path.normpath(os.path.join(os.path.dirname(f) if P == "../" else "", h))
        if alvo in usados or alvo in visto or alvo == f: continue
        visto.add(alvo); resto.append(f'<li><a href="{h}">{t}</a></li>')
    veja = f'<h3 class="h3 trilho-mais">Veja também</h3><ul class="chips">{"".join(resto)}</ul>' if resto else ""
    return (f'{INI}\n<section class="band band-soft" id="percurso" aria-labelledby="h-percurso"><div class="wrap">\n'
            f'  <p class="eyebrow">{e(a["nome"])} · o seu percurso</p>\n  <h2 id="h-percurso">Por onde continuar</h2>\n'
            f'  <ol class="trilho">{"".join(passos)}</ol>\n  {veja}\n</div></section>\n{FIM}\n')


def bloco_edicao(P, n):
    itens = "".join(f'<li><a href="{P}{AREAS[k]["area"]}">{e(AREAS[k]["nome"])}</a></li>' for k in EDICOES[n])
    return (f'{INI}\n<section class="band band-soft" id="percurso" aria-labelledby="h-percurso"><div class="wrap">\n'
            f'  <p class="eyebrow">Nesta edição</p>\n  <h2 id="h-percurso" class="h3">Se algum destes temas é o seu</h2>\n'
            f'  <ul class="chips">{itens}<li><a href="{P}guias/">Guias práticos</a></li><li><a href="{P}ferramentas/">Simuladores e calculadoras</a></li></ul>\n</div></section>\n{FIM}\n')


SEM_INDICE = {"index.html", "ferramentas/relatorio.html", "blog/index.html", "guias/index.html", "semanal.html"}
FORA_INDICE = ("Veja também", "Outras áreas", "Outros guias", "Leia também")


def slug(t):
    import unicodedata
    t = unicodedata.normalize("NFD", t.lower())
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    return "s-" + re.sub(r"[^a-z0-9]+", "-", t).strip("-")[:48]


def texto(h):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]*>", "", h)).replace("\u2060", "")).strip()


def indice(f, s):
    """Índice «Nesta página» depois do topo, nas páginas com várias secções."""
    s = re.sub(re.escape(IND_I) + r".*?" + re.escape(IND_F) + r"\n?", "", s, flags=re.S)
    if f in SEM_INDICE or f.startswith(("semanal/", "ferramentas/")) or f == "calculadora-pensao-alimentos.html": return s
    a, b = s.find("<main"), s.find("</main>")
    if a < 0: return s
    corpo, itens, usados = s[a:b], [], set()
    def um(m):
        attrs, dentro = m[1], m[2]; t = texto(dentro)
        if t in FORA_INDICE or not t: return m[0]
        i = re.search(r'\bid="([^"]*)"', attrs)
        if i: ident = i[1]
        else:
            ident = slug(t)
            while ident in usados: ident += "-2"
            attrs += f' id="{ident}"'
        usados.add(ident)
        if t.startswith("Fale diretamente"): t = "Contactos"
        itens.append((ident, t)); return f"<h2{attrs}>{dentro}</h2>"
    corpo = re.sub(r"<h2([^>]*)>(.*?)</h2>", um, corpo, flags=re.S)
    s = s[:a] + corpo + s[b:]
    if len(itens) < 4: return s
    base = f if "<base " in s else ""
    lis = "".join(f'<li><a href="{base}#{i}">{e(t)}</a></li>' for i, t in itens)
    bloco_i = (f'{IND_I}\n<nav class="nesta" aria-label="Nesta página"><div class="wrap"><details><summary>Nesta página</summary>'
               f'<ul>{lis}</ul></details></div></nav>\n{IND_F}\n')
    fim_topo = s.find("</section>", s.find("<main")) + len("</section>")
    return s[:fim_topo] + "\n" + bloco_i + s[fim_topo:].lstrip("\n")


def listas(f, s):
    """As listas de documentos passam a poder ser assinaladas (menu.js acrescenta as caixas).
    O texto aprovado de cada página está em listas.py."""
    if f in LISTAS:
        lis = "".join(f"<li>{e(x)}</li>" for x in LISTAS[f])
        s, n = re.subn(r'(<ul class="[^"]*\bdocs\b[^"]*">).*?(</ul>)', lambda m: m[1] + lis + m[2], s, count=1, flags=re.S)
        assert n == 1, f
        s = re.sub(r'\n?<p class="small preparar-lig">.*?</p>', "", s)
        lig = (f'\n<p class="small preparar-lig">Quer uma lista para copiar ou imprimir? '
               f'<a href="{prefixo(f, s)}{PREPARAR}#{ASSUNTO[f]}">Abrir na ferramenta gratuita</a></p>')
        s = re.sub(r'(<ul class="[^"]*\bdocs\b[^"]*">.*?</ul>)', lambda m: m[1] + lig, s, count=1, flags=re.S)
    s = s.replace('class="checklist ', 'class="').replace('<ul class="checklist">', "<ul>")
    def um(m):
        ul = m[2]
        ul = ul.replace('class="', 'class="checklist ', 1) if 'class="' in ul else ul.replace("<ul", '<ul class="checklist"', 1)
        return m[1] + ul
    s = re.sub(r"(<h[23][^>]*>(?:Que documentos|Reúna os documentos|Documentos (?:a|para|necess))[^<]*</h[23]>\s*(?:<p[^>]*>.*?</p>\s*)?)(<ul[^>]*>)", um, s, flags=re.S)
    return re.sub(r'<ul class="docs">', '<ul class="checklist docs">', s)


def tipo_de(f):
    if f.startswith("blog/"): return "Artigo"
    if f.startswith("guias/"): return "Guia"
    if f == PREPARAR: return "Ferramenta"
    if f.startswith("ferramentas/") or f.startswith("calculadora"): return "Simulador"
    if f.startswith("semanal"): return "MCG Semanal"
    if f == "recebi-uma-carta-do-tribunal.html": return "Situação"
    if any(f == a["area"] for a in AREAS.values()): return "Área"
    if area_de(f): return "Situação"
    return "Página"


def pesquisa(fs):
    import json
    dados = []
    for f in fs:
        if f in ("ferramentas/relatorio.html", "informacao-legal.html", "ferramentas/condicoes-de-utilizacao.html", "colaboracoes.html"): continue
        s = open(f, encoding="utf-8").read()
        h1 = re.search(r"<h1[^>]*>(.*?)</h1>", s, re.S); d = re.search(r'<meta name="description" content="([^"]*)"', s)
        if not h1: continue
        a, b = s.find("<main"), s.find("<!-- percurso:inicio -->")
        h2 = " ".join(texto(x) for x in re.findall(r"<h2[^>]*>(.*?)</h2>", s[a:b if b > 0 else None], re.S))
        k = area_de(f); n = re.fullmatch(r"semanal/n(\d+)\.html", f)
        areas = [k] if k else (EDICOES.get(int(n[1]), []) if n else [])
        u = f[:-len("index.html")] if f.endswith("/index.html") else ("./" if f == "index.html" else f)
        dados.append(dict(u=u, t=texto(h1[1]), d=html.unescape(d[1]) if d else "", c=tipo_de(f), a=areas, k=h2))
    json.dump(dict(chaves=CHAVES, paginas=dados), open("pesquisa.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    return len(dados)


def menu_en(f):
    """Páginas em inglês: «What do you need?» com as situações da página inicial inglesa."""
    s = o = open(f, encoding="utf-8").read()
    m = re.search(r'<nav aria-label="Menu">(.*?)</nav>', s, re.S)
    if not m: return False
    casa = open("en/index.html", encoding="utf-8").read()
    grupos = re.findall(r"<section><h3>(.*?)</h3><ul>(.*?)</ul></section>", casa[casa.find('class="situ"'):], re.S)
    cols = "".join(f"<div><h3>{h}</h3><ul>{re.sub(chr(10), '', u).strip()}</ul></div>" for h, u in grupos)
    painel = (f'<details class="mm" name="mm"><summary>What do you need?</summary><div class="mm-panel"><div class="wrap">'
              f'<div class="mm-grid">{cols}</div></div></div></details>')
    resto = re.sub(r'<details class="mm".*?</details>', "", m[1], flags=re.S)
    resto = re.sub(r'<a href="\./#areas">Practice areas</a>', "", resto)
    s = s[:m.start()] + f'<nav aria-label="Menu">{painel}{resto}</nav>' + s[m.end():]
    if "menu.js" not in s: s = s.replace("</body>", '<script src="../menu.js" defer></script>\n</body>', 1)
    if s != o: open(f, "w", encoding="utf-8").write(s)
    return s != o


ORI_I, ORI_F = "<!-- orientador:inicio -->", "<!-- orientador:fim -->"


def orientador(s):
    """Página inicial: escolher a área e a situação e ver o percurso recomendado."""
    import json
    s = re.sub(re.escape(ORI_I) + r".*?" + re.escape(ORI_F) + r"\n?\s*", "", s, flags=re.S)
    dados = []
    for titulo, ks in MENU_GRUPOS:
        for k in ks:
            a = AREAS[k]
            passos = []
            if a["contas"]: passos.append([a["contas"][0][0], "Faça as contas: " + a["contas"][0][1].split(": ", 1)[-1]])
            guia = a["guias"][0] if a["guias"] else None
            if guia: passos.append([guia[0], "Prepare-se: " + guia[1].split(": ", 1)[-1]])
            if a.get("gratis"): passos.append(["https://wa.me/351960225890", "Fale com o advogado: contacto sem compromisso"])
            else: passos.append(["consulta-juridica.html", "Fale com o advogado: como funciona a consulta"])
            sit = [[h, t] for h, t in a["situacoes"] if h == a["area"] or all(h != AREAS[x]["area"] for x in AREAS)]
            dados.append(dict(n=a["nome"], s=sit, p=passos))
    opcoes = "".join(f'<option value="{i}">{e(d["n"])}</option>' for i, d in enumerate(dados))
    bloco_o = (f'{ORI_I}\n      <div class="ori" id="orientador">\n'
               f'        <p class="ori-t">Diga-nos em dois passos o que se passa.</p>\n'
               f'        <div class="ori-campos"><label for="ori-area">1. Área do problema<select id="ori-area"><option value="">Escolha a área</option>{opcoes}</select></label>'
               f'<label for="ori-sit">2. O que aconteceu?<select id="ori-sit" disabled><option value="">Escolha primeiro a área</option></select></label></div>\n'
               f'        <ol class="ask-path ori-out" id="ori-out" hidden aria-live="polite"></ol>\n'
               f'        <script type="application/json" id="ori-dados">{json.dumps(dados, ensure_ascii=False, separators=(",", ":"))}</script>\n'
               f'      </div>\n      {ORI_F}\n      ')
    i = s.find('<label for="ask-txt">')
    assert i > 0
    return s[:i] + bloco_o + s[i:]


def confianca(P, s, nota):
    """Assinatura de confiança: a nota do Google no cartão «Quem trata do seu caso»."""
    s = re.sub(r'\s*<p class="small confia">.*?</p>', "", s, flags=re.S)
    if not nota: return s
    casa = P or "./"
    linha = (f'\n    <p class="small confia"><a href="{casa}#avaliacoes"><b>{nota[0]} <span class="stars" aria-hidden="true">★★★★★</span></b> '
             f'{nota[1]}</a></p>')
    return re.sub(r'(<aside class="card card-plain" aria-label="Quem trata do seu caso">.*?)(\s*</aside>)', lambda m: m[1] + linha + m[2], s, count=1, flags=re.S)


def migalhas(f, s):
    """Dados estruturados do caminho (BreadcrumbList) nas páginas que ainda não os têm."""
    import json
    s = re.sub(r'<script type="application/ld\+json" data-gerado="migalhas">.*?</script>\n?', "", s, flags=re.S)
    nav = re.search(r'<nav class="crumbs"[^>]*>(.*?)</nav>', s, re.S)
    if not nav or "BreadcrumbList" in s: return s
    base = "" if ("<base " in s or "/" not in f) else os.path.dirname(f) + "/"
    itens = []
    for h, t in re.findall(r'<a href="([^"]*)">(.*?)</a>', nav[1], re.S):
        alvo = os.path.normpath(os.path.join(base, h)) if h not in ("./", "../") or base else "."
        if h == "../" and base: alvo = "."
        url = "https://mcgadvogado.pt/" + ("" if alvo == "." else alvo + ("/" if h.endswith("/") else ""))
        itens.append((texto(t), url))
    ultimo = texto(nav[1].split("</span>")[-1])
    if ultimo: itens.append((ultimo, "https://mcgadvogado.pt/" + (f[:-len("index.html")] if f.endswith("index.html") else f)))
    if len(itens) < 2: return s
    ld = {"@context": "https://schema.org", "@type": "BreadcrumbList",
          "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": n, "item": u} for i, (n, u) in enumerate(itens)]}
    tag = '<script type="application/ld+json" data-gerado="migalhas">' + json.dumps(ld, ensure_ascii=False) + "</script>\n"
    return s.replace("</head>", tag + "</head>", 1)


def tratar(f):
    s = o = open(f, encoding="utf-8").read()
    P = prefixo(f, s)
    # 1. menu
    m = re.search(r'<nav aria-label="Menu">(.*?)</nav>', s, re.S)
    if m:
        lang = re.search(r'<a class="lang".*?</a>', m[1], re.S)
        on = re.search(r'href="([^"]*)"[^>]*class="on"|class="[^"]*\bon\b[^"]*"[^>]*href="([^"]*)"', m[1])
        on = (on[1] or on[2]) if on else None
        if on is None and re.search(r'<details class="mm on"', m[1]): on = "ferramentas/"
        if on: on = "ferramentas" if "ferramentas" in on else os.path.basename(on)
        s = s[:m.start()] + menu(P, on, lang[0] if lang else "") + s[m.end():]
    if "menu.js" not in s:
        s = s.replace("</body>", f'<script src="{P}menu.js" defer></script>\n</body>', 1)
    # 2. rodapé
    i = s.rfind("<footer")
    if i > 0 and "Guias práticos</a></li>" not in s[i:]:
        novo = f'<li><a href="{P}guias/">Guias práticos</a></li>'
        if f'href="{P}semanal.html"' not in s[i:]: novo += f'<li><a href="{P}semanal.html">MCG Semanal</a></li>'
        s = s[:i] + re.sub(r'(<li><a href="[^"]*blog/">Blog</a></li>)', r'\1' + novo, s[i:], count=1)
    # 3. percurso
    antigos = []
    velho = re.search(re.escape(INI) + r'.*?' + re.escape(FIM) + r'\n?', s, re.S)
    if velho:  # numa segunda passagem, conserva as ligações de «Veja também»
        mais = re.search(r'<ul class="chips">(.*?)</ul>', velho[0].split('trilho-mais')[-1], re.S) if 'trilho-mais' in velho[0] else None
        if mais: antigos = re.findall(r'<li><a href="([^"]*)">(.*?)</a></li>', mais[1], re.S)
        s = s[:velho.start()] + s[velho.end():]
    k = area_de(f); n = re.fullmatch(r'semanal/n(\d+)\.html', f)
    novo = None
    if k:
        lt = re.search(r'<section class="band" id="leia-tambem">.*?</section>\n?', s, re.S)
        if lt:
            antigos += re.findall(r'<li><a href="([^"]*)">(.*?)</a></li>', lt[0], re.S)
            s = s[:lt.start()] + s[lt.end():]
        novo = bloco(P, f, k, antigos)
    elif n and int(n[1]) in EDICOES:
        novo = bloco_edicao(P, int(n[1]))
    if novo:
        i = s.find('<section class="band band-ink" id="contactos"')
        if i < 0: i = s.find("</main>")
        s = s[:i] + novo + s[i:]
    s = listas(f, indice(f, s))
    s = migalhas(f, confianca(P, s, NOTA))
    s = prazos(faq_ligacoes(f, s))
    if f == "index.html": s = orientador(s)
    if s != o: open(f, "w", encoding="utf-8").write(s)
    return s != o


# Perguntas frequentes: cada resposta sem ligação ganha um destino para aprofundar (auditoria, dez. 2026).
FAQ_LIG = [
    (r"atualizada todos os anos|nunca foi atualizada", "calculadora-pensao-alimentos.html", "Calcular a pensão atualizada"),
    (r"deu-me alta|tive alta|desde a alta", "seguradora-deu-alta.html", "A seguradora deu-me alta: o que fazer"),
    (r"percentagem de incapacidade|junta medica", "seguradora-deu-alta.html", "Como se discute a incapacidade depois da alta"),
    (r"quanto recebo|contas com o salario", "ferramentas/acidentes-de-trabalho.html", "Fazer as contas na calculadora de acidentes de trabalho"),
    (r"empregador nao tinha seguro|caminho para o trabalho|caminho do trabalho|papeis que a seguradora", "acidentes-de-trabalho.html", "Acidentes de trabalho: os seus direitos"),
    (r"proposta\. devo aceitar", "ferramentas/acidentes-de-viacao.html#proposta", "Conferir a proposta da seguradora"),
    (r"vitima de um crime|ser assistente|apresentar queixa|^posso pedir indemnizacao", "vitima-de-crime.html", "Fui vítima de um crime"),
    (r"divorciei-me no estrangeiro", "portugueses-no-estrangeiro.html", "Tratar de assuntos em Portugal a partir do estrangeiro"),
    (r"atropelado|passageiro|culpa foi dividida|medicos da seguradora|tempo tenho para pedir indemnizacao", "acidentes-de-viacao.html", "Acidentes de viação: os seus direitos"),
    (r"recibos verdes|act pode intervir|reconhecimento, sou", "falsos-recibos-verdes.html", "Recibos verdes com horário e chefe"),
    (r"ilicito, a que tenho direito|empresa vai fechar", "ferramentas/despedimento.html", "Simular a compensação e as contas finais"),
    (r"despedido|despediram|propoe um acordo|acordo ou a declaracao", "fui-despedido.html", "Fui despedido: o que fazer"),
    (r"nao me pagam o salario|salarios e subsidios em divida|suspender o contrato|quem me paga|sair hoje", "salarios-em-atraso.html", "Tenho salários em atraso"),
    (r"inquilino deixou de pagar|mudar a fechadura|despejar|cobrar as rendas|meses de atraso|inquilino pagou", "inquilino-nao-paga.html", "O inquilino não paga a renda"),
    (r"carta do senhorio|prazo que me deram para sair|casa para um filho|carta nao for valida", "senhorio-quer-acabar-contrato.html", "O senhorio quer acabar com o contrato"),
    (r"nao paga a pensao|aumento da pensao|ate que idade|vive no estrangeiro\. ainda posso cobrar", "pensao-de-alimentos.html", "Pensão de alimentos: o que pode fazer"),
    (r"viajar com o meu filho|autorizacao do outro progenitor|tempo das ferias|viver no estrangeiro\?$", "viagem-com-filhos-ao-estrangeiro.html", "Viajar com os filhos para o estrangeiro"),
    (r"divorci|quem fica com a casa|comecamos sem acordo", "divorcio.html", "Divórcio: como se processa"),
    (r"nao quer fazer a partilha|nao quer partilhar|demora um inventario|ir sempre ao tribunal", "herdeiros-em-desacordo.html", "Os herdeiros não se entendem"),
    (r"habilitacao de herdeiros", "blog/habilitacao-de-herdeiros.html", "Habilitação de herdeiros, passo a passo"),
    (r"heranca sem ir a portugal|nao me dizem nada|imposto pela heranca", "heranca-em-portugal-vivo-fora.html", "Herdou em Portugal e vive no estrangeiro"),
    (r"cabeca de casal|imposto sobre a heranca|vender um imovel antes|quem herda", "heranca-por-partilhar.html", "Há uma herança por partilhar"),
    (r"arguido|ficar calado|vou ser julgado|ir a policia", "constituido-arguido.html", "Fui constituído arguido"),
    (r"representacao fiscal|representante fiscal|preciso de representante", "representacao-fiscal.html", "Representação nas Finanças"),
    (r"tenho de ir a portugal|consulta a distancia|vender uma casa em portugal", "portugueses-no-estrangeiro.html", "Tratar de assuntos em Portugal a partir do estrangeiro"),
    (r"valores das avencas|avenca em prestacoes|premium e o super premium|qual me serve|desistir da avenca|reducao nos honorarios", "avencas.html", "Ver os pacotes de avença"),
    (r"quanto custa a analise|quando fico a saber quanto custa|pagar em prestacoes|descontado", "quanto-custa-um-advogado.html", "Quanto custa um advogado"),
    (r"que documentos devo enviar", PREPARAR, "Ver a lista de documentos por assunto"),
    (r"como funciona a consulta|como marco|como pago a consulta|deslocar ao escritorio|quanto custa a consulta", "consulta-juridica.html", "Como funciona a consulta"),
    (r"advogado online|tribunal longe|videochamada|fora de barcelos", "advogado-online.html", "Advogado online: como funciona"),
]


def sem_acentos(t):
    import unicodedata
    t = unicodedata.normalize("NFD", html.unescape(re.sub(r"<[^>]+>", "", t)).replace("\u2060", "").lower())
    return re.sub(r"\s+", " ", "".join(c for c in t if unicodedata.category(c) != "Mn")).strip()


def faq_ligacoes(f, s):
    """Acrescenta «Saber mais» às respostas das perguntas frequentes que não tinham ligação."""
    if f.startswith(("blog/", "guias/", "semanal/", "ferramentas/", "advogado-emigrantes-")) or f == "avencas.html": return s
    P = prefixo(f, s)
    s = re.sub(r'<p class="small faq-mais">.*?</p>', "", s)
    def troca(m):
        if "mm-panel" in m[0] or "Nesta página" in m[1]: return m[0]
        if 'href="' in m[2]: return m[0]
        q = sem_acentos(m[1])
        for padrao, dest, rotulo in FAQ_LIG:
            if re.search(padrao, q):
                if dest.split("#")[0] == f: return m[0]
                return f'{m[0][:-len("</details>")]}<p class="small faq-mais"><a href="{P}{dest}">{e(rotulo)}</a></p></details>'
        return m[0]
    return re.sub(r'<details(?![^>]*class="mm)[^>]*>\s*<summary[^>]*>(.*?)</summary>(.*?)</details>', troca, s, flags=re.S)


PRZ_I, PRZ_F = "<!-- prazos:inicio -->", "<!-- prazos:fim -->"


def prazos(s):
    """Páginas com secção de prazos: aviso curto, logo no início, que leva a essa secção."""
    s = re.sub(re.escape(PRZ_I) + r".*?" + re.escape(PRZ_F) + r"\n?", "", s, flags=re.S)
    if not re.search(r'<h2 id="h-prazos">[^<]*[Pp]razo', s): return s
    aviso = (f'{PRZ_I}\n<div class="wrap"><p class="callout prazos-aviso"><b>Atenção aos prazos.</b> '
             f'Nesta matéria há prazos a cumprir, que contam a partir de factos concretos. '
             f'<a href="#h-prazos">Ver os prazos</a></p></div>\n{PRZ_F}\n')
    i = s.find(IND_F)
    if i >= 0:
        i += len(IND_F) + 1
    else:
        m = re.search(r'</section>', s[s.find("<main"):])
        if not m: return s
        i = s.find("<main") + m.end() + 1
    return s[:i] + aviso + s[i:]


def nota_google():
    m = re.search(r'<a href="#avaliacoes"><b>([\d,]+) .*?</b><span>(.*?)</span></a>', open("index.html", encoding="utf-8").read(), re.S)
    return (m[1], m[2]) if m else None


NOTA = None

if __name__ == "__main__":
    NOTA = nota_google()
    fs = [f for f in glob.glob("**/*.html", recursive=True)
          if not f.startswith(("en/", "google", "_")) and f != "informacao-legal-fr.html"]
    print(sum(tratar(f) for f in sorted(fs)), "de", len(fs), "páginas alteradas")
    print(pesquisa(sorted(fs)), "páginas no índice de pesquisa")
    en = sorted(glob.glob("en/*.html"))
    print(sum(menu_en(f) for f in en), "de", len(en), "páginas em inglês alteradas")
