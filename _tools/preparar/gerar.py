#!/usr/bin/env python3
"""Escreve as listas de documentos em ferramentas/preparar-consulta-juridica.html.

Correr na raiz:  python3 _tools/preparar/gerar.py 
As linhas vêm de _tools/percursos/listas.py (aprovadas pelo Dr. Miguel a 22/12/2026), para não
haver duas versões. Só TRABALHO, AT_NOVAS e CONTRATOS são próprias desta página.
Essas foram aprovadas por ele a 02/01/2027.
"""
import html, os, re, sys
sys.dont_write_bytecode = True
AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(AQUI, "..", "percursos"))
from listas import LISTAS as P

PAGINA = "ferramentas/preparar-consulta-juridica.html"

TRABALHO = [
    "Contrato de trabalho e adendas", "Recibos de vencimento e extratos bancários",
    "Horários, escalas e registos de ponto", "Mensagens, e-mails e outras comunicações da empresa",
    "Carta de despedimento ou nota de culpa, se existir", "Envelope ou e-mail em que recebeu a decisão",
    "Acordo ou declaração de quitação que lhe tenham apresentado, antes de assinar",
    "Recibos verdes emitidos, se for o caso", "Cronologia: a data, o que aconteceu e quem assistiu"]
AT_NOVAS = ["Relatórios de avaliação da incapacidade", "Propostas de indemnização recebidas"]
CONTRATOS = [
    "Contrato ou acordo escrito, se existir", "Mensagens em que combinaram as condições",
    "Comprovativos de pagamento", "Faturas e recibos", "Cartas e notificações recebidas, com o envelope",
    "Propostas feitas para resolver o problema",
    "Fotografias, orçamentos ou relatórios que mostrem o defeito ou o prejuízo",
    "Cronologia: a data e o que aconteceu"]

# id, nome, [(id, situação, linhas, página do tema)]; nos acidentes não se fala da consulta de 100 €
ASSUNTOS = [
    ("trabalho", "Trabalho", [("trabalho-geral", "", TRABALHO, "direito-do-trabalho.html")]),
    ("acidente-de-trabalho", "Acidente de trabalho",
     [("at-geral", "", P["acidentes-de-trabalho.html"] + AT_NOVAS, "acidentes-de-trabalho.html")]),
    ("acidente-de-viacao", "Acidente de viação",
     [("av-geral", "", P["acidentes-de-viacao.html"], "acidentes-de-viacao.html")]),
    ("contratos", "Contratos e dívidas entre particulares", [("contratos-geral", "", CONTRATOS, "")]),
    ("familia", "Família", [
        ("divorcio", "Divórcio", P["divorcio.html"], "divorcio.html"),
        ("pensao", "Pensão de alimentos", P["pensao-de-alimentos.html"], "pensao-de-alimentos.html"),
        ("viagem", "Viagem com os filhos", P["viagem-com-filhos-ao-estrangeiro.html"], "viagem-com-filhos-ao-estrangeiro.html")]),
    ("herancas", "Heranças", [
        ("partilhar", "Há uma herança por partilhar", P["heranca-por-partilhar.html"], "heranca-por-partilhar.html"),
        ("desacordo", "Os herdeiros não se entendem", P["herdeiros-em-desacordo.html"], "herdeiros-em-desacordo.html"),
        ("heranca-fora", "Herdei em Portugal, mas vivo fora", P["heranca-em-portugal-vivo-fora.html"], "heranca-em-portugal-vivo-fora.html")]),
    ("arrendamento", "Arrendamento", [
        ("senhorio", "Sou senhorio", P["inquilino-nao-paga.html"], "inquilino-nao-paga.html"),
        ("inquilino", "Sou inquilino", P["senhorio-quer-acabar-contrato.html"], "senhorio-quer-acabar-contrato.html")]),
    ("crime", "Crime", [
        ("arguido", "Fui constituído arguido", P["constituido-arguido.html"], "constituido-arguido.html"),
        ("vitima", "Fui vítima de um crime", P["vitima-de-crime.html"], "vitima-de-crime.html")]),
    ("estrangeiro", "Vivo no estrangeiro", [
        ("assuntos", "Tenho assuntos em Portugal", P["portugueses-no-estrangeiro.html"], "portugueses-no-estrangeiro.html"),
        ("fiscal", "Preciso de representação nas Finanças", P["representacao-fiscal.html"], "representacao-fiscal.html")]),
]
SEM_COMPROMISSO = {"acidente-de-trabalho", "acidente-de-viacao"}


def gerar():
    e = lambda s: html.escape(s, quote=True)
    escolha, listas = [], []
    for ida, nome, sits in ASSUNTOS:
        escolha.append(f'<li><a class="pc-assunto" href="#{ida}">{e(nome)}</a></li>')
        fim = "contacto" if ida in SEM_COMPROMISSO else "consulta"
        listas.append(f'<section class="card pc-area" id="{ida}" data-fim="{fim}">\n<h2 tabindex="-1">{e(nome)}</h2>')
        for ids, sit, linhas, pagina in sits:
            assert len(set(linhas)) == len(linhas), ids
            listas.append(f'<div class="pc-lista" id="{ids}" data-nome="{e(nome + (": " + sit if sit else ""))}">')
            if sit: listas.append(f'<h3>{e(sit)}</h3>')
            listas.append('<ul>')
            for x in linhas:
                listas.append(f'<li><label><input type="checkbox" autocomplete="off"><span><span class="pc-t">{e(x)}</span></span></label></li>')
            listas.append('</ul>')
            if pagina: listas.append(f'<p class="small"><a href="../{pagina}">Saiba mais sobre este assunto</a></p>')
            listas.append('</div>')
        listas.append('</section>')
    t = open(PAGINA, encoding="utf-8").read()
    for marca, corpo in (("escolha", escolha), ("listas", listas)):
        t, n = re.subn(rf'(<!-- {marca}:inicio -->).*?(<!-- {marca}:fim -->)',
                       lambda m: m[1] + "\n" + "\n".join(corpo) + "\n" + m[2], t, flags=re.S)
        assert n == 1, marca
    open(PAGINA, "w", encoding="utf-8").write(t)
    print(len(ASSUNTOS), "assuntos,", sum(len(s[2]) for s in ASSUNTOS), "listas")


if __name__ == "__main__":
    gerar()
