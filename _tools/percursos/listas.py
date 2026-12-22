"""Listas de documentos aprovadas pelo Dr. Miguel a 22/12/2026 (uma por página).
Alterar aqui e correr gerar.py: o texto das páginas é substituído por estas linhas."""

AT = ["Participação do acidente e cartas da seguradora",
      "Prova de que comunicou o acidente ao empregador, como uma mensagem ou um e-mail",
      "Boletins de alta e relatórios clínicos", "Exames e relatórios do seu médico",
      "Recibos de vencimento do último ano", "Contrato de trabalho, se existir",
      "Fotografias do local e das lesões", "Nomes e contactos dos colegas que viram o acidente",
      "Comprovativos das despesas com deslocações, consultas e medicamentos",
      "Nome da seguradora do empregador, que consta do recibo de vencimento"]
HER = ["Certidão de óbito, ou a data e o local do óbito",
       "Certidões que provem o parentesco ou o casamento com o falecido",
       "Testamento ou escritura de doação por morte, se existirem",
       "Identificação e número de contribuinte dos herdeiros",
       "Cadernetas prediais e certidões do registo predial",
       "Informação sobre as contas, os imóveis, os terrenos e os veículos do falecido",
       "Comprovativo da participação às Finanças, se já foi feita"]

LISTAS = {
    "acidentes-de-trabalho.html": AT,
    "seguradora-deu-alta.html": AT,
    "incapacidade-permanente-acidente-de-trabalho.html": AT,
    "inventario.html": HER,
    "acidentes-de-viacao.html": [
        "Declaração amigável ou auto da polícia", "Fotografias do local, dos veículos e das lesões",
        "Nomes e contactos das testemunhas", "Comprovativo da participação à seguradora",
        "Relatórios médicos, desde a urgência até à alta", "Faturas e recibos das despesas",
        "Comprovativos dos rendimentos que perdeu", "Cartas e propostas da seguradora",
        "Matrícula e seguradora do outro veículo", "Orçamento da reparação ou relatório da peritagem do veículo"],
    "divorcio.html": [
        "Certidão de casamento", "Certidões de nascimento dos filhos", "Declarações de IRS e recibos de vencimento",
        "Extratos das contas bancárias", "Documentos da casa e dos carros", "Documentos dos créditos",
        "Mensagens ou cartas relevantes", "Convenção antenupcial, se existir", "Lista de bens comuns e dívidas"],
    "pensao-de-alimentos.html": [
        "Acordo ou sentença que fixou a pensão", "Extratos com os pagamentos recebidos",
        "Recibos de propinas, livros e atividades", "Faturas das despesas de saúde e de educação",
        "Mensagens em que comunicou as despesas ao outro progenitor", "Comprovativos dos rendimentos de cada um",
        "Cartas e notificações do tribunal", "Dados conhecidos sobre o emprego de quem deve"],
    "viagem-com-filhos-ao-estrangeiro.html": [
        "Certidões de nascimento dos filhos", "Mensagens em que pediu a autorização e a resposta que recebeu",
        "Acordo ou sentença sobre as responsabilidades parentais, se existir", "Datas e destino da viagem",
        "Bilhetes ou reservas, se já existirem", "Morada e contactos no destino"],
    "heranca-por-partilhar.html": HER + ["Contactos dos restantes herdeiros"],
    "herdeiros-em-desacordo.html": HER + ["Cartas e mensagens trocadas com os outros herdeiros",
                                          "Habilitação de herdeiros, se já foi feita",
                                          "Avaliações ou propostas de compra de imóveis, se existirem"],
    "heranca-em-portugal-vivo-fora.html": [
        "Documento de identificação português", "Certidão de óbito, ou a data e o local do óbito",
        "Informação sobre os bens em Portugal, mesmo incompleta", "Número de contribuinte português",
        "Morada atual no estrangeiro"],
    "fui-despedido.html": [
        "Contrato de trabalho e adendas", "Carta de despedimento e nota de culpa, se existir",
        "Envelope ou e-mail em que recebeu a decisão", "Recibos de vencimento", "Registos de horários",
        "Mensagens e outras comunicações da empresa",
        "Acordo ou declaração de quitação que lhe tenham apresentado, antes de assinar"],
    "salarios-em-atraso.html": [
        "Contrato de trabalho e adendas", "Recibos de vencimento e extratos bancários",
        "Comunicações trocadas com o empregador sobre os atrasos", "Registos de horário"],
    "falsos-recibos-verdes.html": [
        "Recibos verdes emitidos", "Extratos com os pagamentos recebidos", "Horários, ordens, mensagens e escalas",
        "Nomes de colegas que possam testemunhar", "Contrato de prestação de serviços, se existir"],
    "constituido-arguido.html": [
        "Notificações recebidas, com as datas anotadas", "Termo de identidade e residência", "Cópia do que assinou",
        "Documentos que provem a sua versão dos factos", "Mensagens e documentos sobre os factos",
        "Nomes e contactos de testemunhas", "Comprovativo da morada atual"],
    "vitima-de-crime.html": [
        "Comprovativo da queixa, se já a apresentou", "Relatórios médicos e despesas",
        "Mensagens, fotografias e outros documentos", "Nomes e contactos de testemunhas"],
    "inquilino-nao-paga.html": [
        "Contrato de arrendamento e eventuais aditamentos", "Recibos de renda eletrónicos",
        "Extratos com as rendas recebidas", "Cartas e mensagens trocadas com o inquilino",
        "Cópia das cartas enviadas e comprovativos de entrega"],
    "senhorio-quer-acabar-contrato.html": [
        "Contrato de arrendamento e eventuais aditamentos", "Carta do senhorio e envelope, com a data de receção",
        "Comprovativos de pagamento das rendas", "Cartas e mensagens trocadas com o senhorio"],
    "portugueses-no-estrangeiro.html": [
        "Documento de identificação português e número de contribuinte",
        "Documentos do assunto, como sentenças, certidões e escrituras", "Cadernetas prediais",
        "Recibos de IMI e de condomínio", "Cartas recebidas em Portugal", "Morada atual no estrangeiro"],
    "representacao-fiscal.html": [
        "Documento de identificação", "Número de contribuinte", "Cadernetas prediais e escrituras",
        "Cartas e notificações das Finanças", "Morada atual no estrangeiro"],
}
