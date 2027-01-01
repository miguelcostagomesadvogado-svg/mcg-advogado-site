/*
 * MCG Legal Tools — «Ainda vou a tempo?»: prazos legais do dia a dia e prazos de prescrição e caducidade.
 * Cada ficha foi lida no texto da lei a 30/12/2026 e confirmada em segunda fonte. Juntar um prazo = juntar uma ficha
 * a LISTA (e um teste em _testes/ferramentas.test.js), depois de conferir o artigo.
 * Regra de prudência: a contagem é feita pelo lado seguro de quem consulta. Quem tem de agir «até» uma data nunca
 * recebe tempo a mais (não se descontam férias judiciais, feriados nem dilações); quem espera que algo aconteça
 * «a partir de» uma data nunca recebe a data cedo de mais.
 */
(function (root) {
  'use strict';
  var MCG = root.MCG, D = MCG.data, DIA = 86400000;
  var DR = 'https://diariodarepublica.pt/dr/legislacao-consolidada/';
  var LEIS = {
    CT: { de: 'do ', nome: 'Código do Trabalho', url: DR + 'lei/2009-34546475' },
    CC: { de: 'do ', nome: 'Código Civil', url: DR + 'decreto-lei/1966-34509075' },
    CPC: { de: 'do ', nome: 'Código de Processo Civil', url: DR + 'lei/2013-34580575' },
    CPP: { de: 'do ', nome: 'Código de Processo Penal', url: DR + 'decreto-lei/1987-34570075' },
    CP: { de: 'do ', nome: 'Código Penal', url: DR + 'decreto-lei/1995-34437675' },
    LAT: { de: 'da ', nome: 'Lei n.º 98/2009', url: DR + 'lei/2009-58661980' },
    RJSP: { de: 'do regime aprovado pelo ', nome: 'Decreto-Lei n.º 91/2018', url: DR + 'decreto-lei/2018-116936953' },
    LGT: { de: 'da ', nome: 'Lei Geral Tributária', url: DR + 'decreto-lei/1998-34438775' },
    CE: { de: 'do ', nome: 'Código da Estrada', url: '' },
    LSPE: { de: 'da ', nome: 'Lei n.º 23/96', url: 'https://www.pgdlisboa.pt/leis/lei_mostra_articulado.php?nid=1436&tabela=leis' },
    DL24: { de: 'do ', nome: 'Decreto-Lei n.º 24/2014', url: 'https://www.pgdlisboa.pt/leis/lei_mostra_articulado.php?nid=2062&tabela=leis' },
    DL84: { de: 'do ', nome: 'Decreto-Lei n.º 84/2021', url: 'https://data.dre.pt/eli/dec-lei/84/2021/10/18/p/dre' },
    CIS: { de: 'do ', nome: 'Código do Imposto do Selo', url: 'https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/selo/Pages/selo26.aspx' },
    CRC: { de: 'do ', nome: 'Código dos Regimes Contributivos da Segurança Social', url: 'https://diariodarepublica.pt/dr/detalhe/lei/110-2009-490249' }
  };
  var AREAS = [
    { id: 'trabalho', nome: 'Trabalho' }, { id: 'acidentes', nome: 'Acidentes' }, { id: 'familia', nome: 'Família e heranças' },
    { id: 'casa', nome: 'Casa e arrendamento' }, { id: 'consumo', nome: 'Compras e faturas' }, { id: 'tribunal', nome: 'Tribunal e multas' },
    { id: 'crime', nome: 'Crime' }, { id: 'dividas', nome: 'Dívidas e dinheiro' }
  ];
  var PROC = 'Contagem seguida, sem descontar férias judiciais nem dilações: o prazo real pode ser mais longo, nunca mais curto. O prazo indicado na citação ou na notificação é o que vale.';

  /* tipo: 'dias' | 'uteis' | 'meses' | 'anos' | 'antes' (antecedência mínima) | 'fimano' (anos contados do fim do ano)
           | 'fimmes' (até ao último dia do n.º mês seguinte)
     sentido: 'ate' (tem de agir até à data) | 'apartir' (acontece a partir da data) */
  var LISTA = [
    { id: 'despedimento', area: 'trabalho', titulo: 'Fui despedido e não concordo', tipo: 'dias', n: 60,
      pergunta: 'Dia em que recebeu a comunicação escrita do despedimento (ou o último dia do contrato, se for posterior)',
      regra: 'A oposição ao despedimento apresenta-se no tribunal, em formulário próprio, no prazo de 60 dias.',
      norma: 'art. 387.º, n.º 2', lei: 'CT',
      atencao: 'No despedimento coletivo o prazo é de seis meses. O despedimento apenas verbal segue regras diferentes.',
      reunir: ['Carta ou comunicação do despedimento', 'Contrato de trabalho', 'Últimos recibos de vencimento', 'Mensagens e e-mails trocados com a empresa'],
      guia: '../guias/despedimento.html' },
    { id: 'despedimento-coletivo', area: 'trabalho', titulo: 'Fui abrangido por um despedimento coletivo', tipo: 'meses', n: 6,
      pergunta: 'Último dia do contrato',
      regra: 'A ação de impugnação do despedimento coletivo tem de ser intentada no prazo de seis meses, contados da data em que o contrato cessou.',
      norma: 'art. 388.º, n.º 2', lei: 'CT',
      atencao: 'Receber a compensação faz presumir que aceitou o despedimento. Antes de a receber ou devolver, confirme o seu caso.',
      reunir: ['Comunicação do despedimento coletivo', 'Decisão final da empresa', 'Recibo da compensação, se a recebeu'],
      guia: '../guias/despedimento.html' },
    { id: 'acordo-saida', area: 'trabalho', titulo: 'Assinei um acordo para sair e arrependi-me', tipo: 'dias', n: 7,
      pergunta: 'Dia em que assinou o acordo',
      regra: 'Pode fazer cessar o acordo por comunicação escrita ao empregador, até ao sétimo dia seguinte à assinatura. Tem de devolver, ao mesmo tempo, tudo o que recebeu.',
      norma: 'art. 350.º', lei: 'CT',
      atencao: 'Não se aplica se o acordo tiver data e as assinaturas tiverem reconhecimento notarial presencial.',
      reunir: ['Cópia do acordo assinado', 'Comprovativo do que recebeu', 'Carta registada com aviso de receção, pronta a enviar'],
      guia: '../guias/despedimento.html' },
    { id: 'creditos-laborais', area: 'trabalho', titulo: 'A empresa ficou a dever-me salários, férias, subsídios ou horas extra', tipo: 'anos', n: 1,
      pergunta: 'Último dia do contrato de trabalho',
      regra: 'Os créditos do trabalhador prescrevem um ano depois de o contrato terminar. Uma carta ou um e-mail à empresa não param o prazo.',
      norma: 'art. 337.º, n.º 1', lei: 'CT',
      atencao: 'Enquanto o contrato durar, o prazo não corre. Horas extra e férias vencidas há mais de cinco anos só se provam por documento.',
      reunir: ['Recibos de vencimento', 'Registos de horário ou mensagens que mostrem as horas feitas', 'Contrato e mapa de férias'],
      guia: 'creditos-laborais.html', guiaNome: 'Calculadora de créditos laborais' },
    { id: 'nota-de-culpa', area: 'trabalho', titulo: 'Recebi uma nota de culpa', tipo: 'uteis', n: 10,
      pergunta: 'Dia em que recebeu a nota de culpa',
      regra: 'Tem 10 dias úteis para consultar o processo e responder por escrito à nota de culpa.',
      norma: 'art. 355.º, n.º 1', lei: 'CT',
      atencao: 'A resposta é a sua defesa no processo disciplinar: pode juntar documentos e pedir que sejam ouvidas testemunhas.',
      reunir: ['Nota de culpa e carta que a acompanhou', 'Documentos e nomes de testemunhas que contrariem os factos'] },
    { id: 'justa-causa', area: 'trabalho', titulo: 'Quero rescindir o contrato com justa causa', tipo: 'dias', n: 30,
      pergunta: 'Dia em que teve conhecimento dos factos',
      regra: 'A resolução do contrato pelo trabalhador faz-se por escrito, com indicação sucinta dos factos, nos 30 dias seguintes ao conhecimento desses factos.',
      norma: 'art. 395.º, n.os 1 e 2', lei: 'CT',
      atencao: 'Nos salários em atraso, os 30 dias contam-se do fim de 60 dias de atraso ou da declaração do empregador de que não vai pagar.',
      reunir: ['Recibos e extratos que mostrem o atraso ou a falta', 'Comunicações com a empresa'] },

    { id: 'at-participar', area: 'acidentes', titulo: 'Tive um acidente de trabalho: avisar o empregador', tipo: 'dias', n: 2, horas: 48,
      pergunta: 'Dia do acidente',
      regra: 'O acidente comunica-se ao empregador, de viva voz ou por escrito, nas 48 horas seguintes, a não ser que ele tenha assistido ou sabido do acidente nesse período.',
      norma: 'art. 86.º', lei: 'LAT',
      atencao: 'Se o seu estado o impedir, o prazo conta-se do fim do impedimento. Se a lesão só se revelar depois, conta-se dessa data.',
      reunir: ['Relatório da urgência ou do médico', 'Nomes de quem assistiu', 'Mensagem ou e-mail enviado à empresa'],
      guia: '../guias/acidente-de-trabalho.html' },
    { id: 'at-tribunal', area: 'acidentes', titulo: 'Tive alta de um acidente de trabalho e não concordo', tipo: 'anos', n: 1,
      pergunta: 'Dia em que lhe comunicaram formalmente a alta clínica',
      regra: 'O direito de exigir as prestações em tribunal caduca um ano depois da alta clínica formalmente comunicada.',
      norma: 'art. 179.º, n.º 1', lei: 'LAT',
      atencao: 'O que conta é a comunicação formal da alta, e não o dia em que deixou de ter consultas.',
      reunir: ['Boletim de alta', 'Cartas da seguradora', 'Relatórios médicos e exames'],
      guia: '../guias/acidente-de-trabalho.html' },
    { id: 'viacao', area: 'acidentes', titulo: 'Fiquei ferido num acidente de viação', tipo: 'anos', n: 3,
      pergunta: 'Dia em que soube do seu direito (em regra, o dia do acidente)',
      regra: 'O direito à indemnização prescreve três anos depois de o lesado ter conhecimento do direito, mesmo sem saber ainda quem é o responsável ou a extensão total dos danos.',
      norma: 'art. 498.º, n.os 1 e 3', lei: 'CC',
      atencao: 'Se o facto também for crime com prazo de prescrição mais longo, aplica-se esse prazo.',
      reunir: ['Participação do acidente ou declaração amigável', 'Relatórios médicos', 'Cartas e propostas da seguradora'],
      guia: '../guias/acidente-de-viacao.html' },

    { id: 'pensao-alimentos', area: 'familia', titulo: 'Há pensões de alimentos por pagar ou por atualizar', tipo: 'anos', n: 5,
      pergunta: 'Data em que devia ter sido paga a prestação mais antiga em dívida',
      regra: 'Cada prestação de alimentos prescreve cinco anos depois de vencer. Por cada mês que passa sem agir, há um mês mais antigo que deixa de poder ser cobrado.',
      norma: 'art. 310.º, al. f)', lei: 'CC',
      atencao: 'O mesmo vale para as diferenças das atualizações que não foram feitas.',
      reunir: ['Sentença ou acordo que fixou a pensão', 'Comprovativos do que foi pago'],
      guia: '../guias/pensao-de-alimentos.html' },
    { id: 'heranca', area: 'familia', titulo: 'Fui chamado a uma herança e ainda não a aceitei', tipo: 'anos', n: 10,
      pergunta: 'Dia em que soube que foi chamado à herança',
      regra: 'O direito de aceitar a herança caduca ao fim de dez anos, contados desde que o sucessível tem conhecimento de ter sido chamado a ela.',
      norma: 'art. 2059.º, n.º 1', lei: 'CC',
      atencao: 'Os outros herdeiros podem pedir ao tribunal que lhe fixe um prazo mais curto para decidir.',
      reunir: ['Certidão de óbito', 'Habilitação de herdeiros, se existir', 'Relação dos bens e das dívidas que conhece'] },
    { id: 'obito-financas', area: 'familia', titulo: 'Faleceu um familiar: participar a herança às Finanças', tipo: 'fimmes', n: 3,
      pergunta: 'Data do óbito',
      regra: 'A participação do óbito e dos bens da herança (Modelo 1 do Imposto do Selo) entrega-se nas Finanças até ao fim do terceiro mês seguinte ao do óbito.',
      norma: 'art. 26.º, n.os 1 e 3', lei: 'CIS',
      atencao: 'Quem participa é o cabeça de casal. O cônjuge, os filhos e os pais estão isentos do imposto, mas isso não dispensa, só por si, a participação. Com motivo justificado, o chefe de Finanças pode adiar o prazo até 60 dias.',
      reunir: ['Certidão de óbito', 'Números de contribuinte do falecido e dos herdeiros', 'Testamento, se existir', 'Lista dos bens: imóveis, contas bancárias, veículos, quotas e ações'] },

    { id: 'renda-atualizacao', area: 'casa', titulo: 'Quando pode a renda ser atualizada', tipo: 'anos', n: 1, sentido: 'apartir',
      pergunta: 'Data de início do contrato ou da última atualização da renda',
      regra: 'A renda pode ser atualizada uma vez por ano. O senhorio tem de comunicar por escrito, com a antecedência mínima de 30 dias, o coeficiente de atualização e a nova renda.',
      norma: 'art. 1077.º, n.º 2', lei: 'CC',
      atencao: 'Vale o que estiver escrito no contrato; na falta de cláusula, aplicam-se os coeficientes anuais publicados.',
      reunir: ['Contrato de arrendamento', 'Carta do senhorio com a atualização', 'Recibos de renda'] },
    { id: 'renovacao-senhorio', area: 'casa', titulo: 'Sou senhorio e não quero renovar o contrato', tipo: 'antes',
      opcoes: [{ t: 'Contrato com 6 anos ou mais', n: 240 }, { t: 'De 1 ano a menos de 6 anos', n: 120 }, { t: 'De 6 meses a menos de 1 ano', n: 60 }],
      pergunta: 'Data em que o contrato termina ou se renova',
      regra: 'O senhorio opõe-se à renovação por comunicação ao inquilino, com uma antecedência mínima que depende da duração do contrato.',
      norma: 'art. 1097.º', lei: 'CC',
      atencao: 'Nos contratos com menos de seis meses a antecedência é de um terço da duração. Há regras especiais para a primeira renovação e para contratos antigos.',
      reunir: ['Contrato de arrendamento', 'Carta registada com aviso de receção'],
      guia: '../guias/senhorios-rendas-em-atraso.html' },
    { id: 'renovacao-inquilino', area: 'casa', titulo: 'Sou inquilino e não quero renovar o contrato', tipo: 'antes',
      opcoes: [{ t: 'Contrato com 6 anos ou mais', n: 120 }, { t: 'De 1 ano a menos de 6 anos', n: 90 }, { t: 'De 6 meses a menos de 1 ano', n: 60 }],
      pergunta: 'Data em que o contrato termina ou se renova',
      regra: 'O inquilino opõe-se à renovação por comunicação ao senhorio, com uma antecedência mínima que depende da duração do contrato.',
      norma: 'art. 1098.º', lei: 'CC',
      atencao: 'Nos contratos com menos de seis meses a antecedência é de um terço da duração.',
      reunir: ['Contrato de arrendamento', 'Carta registada com aviso de receção'] },
    { id: 'rendas-divida', area: 'casa', titulo: 'Tenho rendas por receber', tipo: 'anos', n: 5,
      pergunta: 'Data em que devia ter sido paga a renda mais antiga em dívida',
      regra: 'As rendas prescrevem cinco anos depois de vencerem.',
      norma: 'art. 310.º, al. b)', lei: 'CC',
      atencao: 'O mesmo prazo vale para os juros, as quotas de condomínio e outras prestações que se renovam periodicamente.',
      reunir: ['Contrato de arrendamento', 'Recibos emitidos e extratos bancários', 'Cartas enviadas ao inquilino'],
      guia: '../guias/senhorios-rendas-em-atraso.html' },
    { id: 'defeitos-casa', area: 'casa', titulo: 'Comprei uma casa e apareceram defeitos', tipo: 'anos', n: 1,
      pergunta: 'Dia em que detetou o defeito',
      regra: 'Na compra de um imóvel, o defeito tem de ser denunciado ao vendedor até um ano depois de conhecido e dentro de cinco anos a contar da entrega da casa.',
      norma: 'arts. 916.º e 917.º', lei: 'CC',
      atencao: 'Depois da denúncia, a ação tem de ser proposta em seis meses. Se comprou a um construtor ou a outro vendedor profissional, a garantia é de cinco anos a contar da entrega e, nos defeitos estruturais, de dez anos nas compras feitas desde 1 de janeiro de 2022 (Decreto-Lei n.º 84/2021, art. 23.º, n.º 1).',
      reunir: ['Escritura ou contrato de compra', 'Fotografias e relatório técnico do defeito', 'Carta de denúncia ao vendedor'] },

    { id: 'compra-online', area: 'consumo', titulo: 'Comprei pela Internet e quero devolver', tipo: 'dias', n: 14,
      pergunta: 'Dia em que recebeu a encomenda (num serviço, o dia em que fez o contrato)',
      regra: 'Nas compras feitas pela Internet, por telefone ou fora da loja, o consumidor pode desistir do contrato no prazo de 14 dias, sem ter de indicar o motivo.',
      norma: 'art. 10.º, n.º 1', lei: 'DL24',
      atencao: 'Se o vendedor não o informou deste direito, o prazo passa a 12 meses. Há compras sem direito de devolução, como os artigos feitos por medida. Nas compras feitas na loja, a devolução depende das condições da própria loja.',
      reunir: ['Confirmação da encomenda e fatura', 'Comprovativo da data de entrega', 'Comunicação escrita ao vendedor, com data'] },
    { id: 'garantia', area: 'consumo', titulo: 'Comprei um bem e avariou ou tem defeito', tipo: 'anos', n: 3,
      pergunta: 'Dia em que o bem lhe foi entregue',
      regra: 'O vendedor profissional responde por qualquer falta de conformidade que se manifeste nos três anos seguintes à entrega do bem.',
      norma: 'art. 12.º, n.º 1', lei: 'DL84',
      atencao: 'Nos bens usados, o prazo pode ser reduzido para 18 meses, por acordo. Depois de comunicar o defeito ao vendedor, tem dois anos para exercer os seus direitos.',
      reunir: ['Fatura ou talão de compra', 'Fotografias ou vídeo do defeito', 'Reclamação escrita ao vendedor, com data'] },
    { id: 'fatura-servicos', area: 'consumo', titulo: 'Recebi uma fatura antiga de água, luz, gás ou telecomunicações', tipo: 'meses', n: 6, sentido: 'apartir',
      pergunta: 'Último dia do período de consumo que está a ser cobrado',
      regra: 'Nos serviços públicos essenciais, o direito de cobrar o preço prescreve seis meses depois de o serviço ter sido prestado.',
      norma: 'art. 10.º, n.º 1', lei: 'LSPE',
      atencao: 'A prescrição não funciona sozinha: tem de a invocar por escrito junto da empresa, antes de pagar. Se pagou menos do que consumiu, por exemplo por estimativa, a empresa tem seis meses, a contar desse pagamento, para exigir a diferença.',
      reunir: ['Fatura, com o período de consumo', 'Reclamação escrita à empresa, com data', 'Contrato do serviço'] },

    { id: 'contestar-acao', area: 'tribunal', titulo: 'Fui citado para uma ação em tribunal', tipo: 'dias', n: 30, processual: true,
      pergunta: 'Dia em que recebeu a citação',
      regra: 'Em regra, o réu tem 30 dias para contestar, a contar da citação.',
      norma: 'art. 569.º, n.º 1', lei: 'CPC',
      atencao: 'Há processos com prazos mais curtos, como a injunção. Quem não contesta arrisca-se a ver os factos dados como provados.',
      reunir: ['Citação e todos os documentos que a acompanham', 'Envelope, com a data de receção'] },
    { id: 'embargos', area: 'tribunal', titulo: 'Fui citado para uma execução ou penhora', tipo: 'dias', n: 20, processual: true,
      pergunta: 'Dia em que recebeu a citação',
      regra: 'O executado pode opor-se à execução por embargos no prazo de 20 dias a contar da citação.',
      norma: 'art. 728.º, n.º 1', lei: 'CPC',
      reunir: ['Citação e requerimento executivo', 'Comprovativos de pagamento ou de acordo, se existirem'] },
    { id: 'recurso-civel', area: 'tribunal', titulo: 'Quero recorrer de uma sentença cível', tipo: 'dias', n: 30, processual: true,
      pergunta: 'Dia em que foi notificado da decisão',
      regra: 'O prazo para recorrer é de 30 dias a contar da notificação da decisão.',
      norma: 'art. 638.º, n.os 1 e 7', lei: 'CPC',
      atencao: 'Nos processos urgentes o prazo é de 15 dias. Se o recurso discutir a prova gravada, acrescem 10 dias.',
      reunir: ['Sentença e notificação', 'Peças principais do processo'] },
    { id: 'multa-transito', area: 'tribunal', titulo: 'Recebi uma multa de trânsito', tipo: 'uteis', n: 15,
      pergunta: 'Dia em que foi notificado',
      regra: 'Tem 15 dias úteis, a contar da notificação, para pagar a coima ou apresentar a sua defesa.',
      norma: 'art. 175.º, n.º 2', lei: 'CE',
      reunir: ['Auto de contraordenação e notificação', 'Fotografias, testemunhas ou documentos que apoiem a defesa'] },

    { id: 'queixa-crime', area: 'crime', titulo: 'Quero apresentar queixa por um crime', tipo: 'meses', n: 6,
      pergunta: 'Dia em que soube do facto e de quem o praticou',
      regra: 'Nos crimes que dependem de queixa, o direito de queixa extingue-se seis meses depois de o titular ter conhecimento do facto e dos seus autores.',
      norma: 'art. 115.º, n.º 1', lei: 'CP',
      atencao: 'Só vale para os crimes que dependem de queixa. Os crimes públicos não dependem deste prazo.',
      reunir: ['Descrição escrita do que aconteceu, com datas', 'Mensagens, fotografias e nomes de testemunhas'],
      guia: '../queixa-crime.html', guiaNome: 'Como apresentar uma queixa-crime' },
    { id: 'instrucao', area: 'crime', titulo: 'Fui acusado, ou a minha queixa foi arquivada', tipo: 'dias', n: 20, processual: true,
      pergunta: 'Dia em que foi notificado da acusação ou do arquivamento',
      regra: 'A abertura da instrução pode ser requerida no prazo de 20 dias a contar da notificação da acusação ou do arquivamento.',
      norma: 'art. 287.º, n.º 1', lei: 'CPP',
      reunir: ['Despacho de acusação ou de arquivamento', 'Notificação, com a data de receção'],
      guia: '../guias/arguido.html' },
    { id: 'recurso-penal', area: 'crime', titulo: 'Quero recorrer de uma sentença penal', tipo: 'dias', n: 30, processual: true,
      pergunta: 'Dia em que foi notificado da decisão (ou em que a sentença foi depositada)',
      regra: 'O prazo para interpor recurso é de 30 dias.',
      norma: 'art. 411.º, n.º 1', lei: 'CPP',
      reunir: ['Sentença', 'Ata da leitura ou notificação'] },

    { id: 'fraude-bancaria', area: 'dividas', titulo: 'Tiraram dinheiro da minha conta sem autorização', tipo: 'meses', n: 13,
      pergunta: 'Data do débito na conta',
      regra: 'A operação não autorizada comunica-se ao banco logo que dela tenha conhecimento, sem atraso injustificado, e nunca depois de 13 meses a contar da data do débito.',
      norma: 'art. 112.º, n.º 1', lei: 'RJSP',
      atencao: 'O limite de 13 meses é o máximo. Cada dia de atraso pode ser usado contra si: avise o banco hoje, por escrito.',
      reunir: ['Extrato com o movimento', 'Reclamação escrita ao banco, com data', 'Queixa na polícia, se a apresentou'],
      guia: '../guias/fraude-bancaria.html' },
    { id: 'credito-geral', area: 'dividas', titulo: 'Emprestei dinheiro ou tenho uma dívida por cobrar', tipo: 'anos', n: 20,
      pergunta: 'Data em que a dívida devia ter sido paga',
      regra: 'O prazo ordinário da prescrição é de vinte anos.',
      norma: 'art. 309.º', lei: 'CC',
      atencao: 'É a regra geral. Se o empréstimo se paga em prestações de capital e juros, como muitos créditos bancários, o prazo é de 5 anos a contar do vencimento de cada prestação. Se a falta de pagamento fez vencer tudo de uma vez, os 5 anos contam-se dessa data (art. 310.º, al. e), do Código Civil e acórdão do STJ n.º 6/2022). Também têm prazos mais curtos as rendas e os juros (5 anos) e as contas de lojas e os honorários (2 anos), entre outras dívidas. Se já houver sentença, o prazo pode ser diferente.',
      reunir: ['Documento da dívida (contrato, declaração, mensagens)', 'Comprovativo da entrega do dinheiro'] },
    { id: 'pago-sem-causa', area: 'dividas', titulo: 'Paguei o que não devia e quero o dinheiro de volta', tipo: 'anos', n: 3,
      pergunta: 'Dia em que soube que tinha direito à devolução e de quem a exigir',
      regra: 'O direito à restituição por enriquecimento sem causa prescreve três anos depois de o credor ter conhecimento do direito e da pessoa do responsável.',
      norma: 'art. 482.º', lei: 'CC',
      reunir: ['Comprovativo do pagamento', 'Documentos que mostrem que não era devido'] },
    { id: 'conta-restaurante', area: 'dividas', titulo: 'Conta antiga de um restaurante, hotel ou alojamento', tipo: 'meses', n: 6, sentido: 'apartir',
      pergunta: 'Data do serviço',
      regra: 'Os créditos de estabelecimentos de alojamento, comidas ou bebidas presumem-se pagos passados seis meses.',
      norma: 'art. 316.º', lei: 'CC',
      atencao: 'É uma presunção de pagamento: quem cobra só a afasta se o devedor reconhecer que não pagou.',
      reunir: ['Fatura ou conta', 'Comprovativo de pagamento, se o tiver'] },
    { id: 'conta-loja', area: 'dividas', titulo: 'Conta antiga de uma loja ou honorários de um profissional liberal', tipo: 'anos', n: 2, sentido: 'apartir',
      pergunta: 'Data da venda ou do serviço',
      regra: 'Os créditos dos comerciantes por bens vendidos a quem não é comerciante, e os dos profissionais liberais pelos seus serviços, presumem-se pagos passados dois anos.',
      norma: 'art. 317.º', lei: 'CC',
      atencao: 'É uma presunção de pagamento: quem cobra só a afasta se o devedor reconhecer que não pagou.',
      reunir: ['Fatura ou nota de honorários', 'Comprovativo de pagamento, se o tiver'] },
    { id: 'impostos', area: 'dividas', titulo: 'Tenho uma dívida antiga às Finanças', tipo: 'fimano', n: 8, sentido: 'apartir',
      pergunta: 'Data do facto tributário (por exemplo, 31 de dezembro do ano a que o imposto respeita)',
      regra: 'As dívidas tributárias prescrevem no prazo de oito anos, contados, nos impostos periódicos, do fim do ano em que se verificou o facto tributário.',
      norma: 'art. 48.º, n.º 1', lei: 'LGT',
      atencao: 'A citação e outros atos interrompem ou suspendem a contagem. Não deixe de responder a uma notificação por achar que a dívida prescreveu.',
      reunir: ['Notificações e citações recebidas', 'Certidão de dívida ou consulta no Portal das Finanças'] },
    { id: 'seguranca-social', area: 'dividas', titulo: 'Tenho uma dívida antiga à Segurança Social', tipo: 'anos', n: 5, sentido: 'apartir',
      pergunta: 'Data em que a contribuição devia ter sido paga',
      regra: 'As contribuições e quotizações devidas à Segurança Social, e os respetivos juros, prescrevem cinco anos depois da data em que deviam ter sido pagas.',
      norma: 'art. 187.º, n.º 1', lei: 'CRC',
      atencao: 'Qualquer diligência de cobrança de que tenha tido conhecimento, como uma notificação ou a citação, interrompe o prazo. Não deixe de responder por achar que a dívida prescreveu.',
      reunir: ['Notificações e citações recebidas', 'Extrato da situação contributiva, na Segurança Social Direta'] }
  ];

  function addMeses(d, n) {
    var y = d.getUTCFullYear(), m = d.getUTCMonth() + n, dd = d.getUTCDate();
    var r = new Date(Date.UTC(y, m, dd));
    if (r.getUTCDate() !== dd) r = new Date(Date.UTC(y, m + 1, 0)); // o mês de chegada não tem esse dia: último dia do mês
    return r;
  }
  /* dias úteis: não contam sábados nem domingos; os feriados contam como úteis (lado seguro: a data nunca sai tarde de mais) */
  function addUteis(d, n) {
    var r = d, k = 0;
    while (k < n) { r = D.addDias(r, 1); var w = r.getUTCDay(); if (w !== 0 && w !== 6) k++; }
    return r;
  }
  function ficha(id) { for (var i = 0; i < LISTA.length; i++) if (LISTA[i].id === id) return LISTA[i]; return null; }

  /* calcular(id, 'AAAA-MM-DD', { hoje: Date|'AAAA-MM-DD', opcao: índice }) */
  function calcular(id, dataISO, o) {
    o = o || {};
    var f = ficha(id); if (!f) return { erro: 'Situação desconhecida.' };
    var d = D.parse(dataISO); if (!d) return { erro: 'Indique a data.' };
    var hoje = o.hoje ? D.parse(o.hoje) : D.hoje();
    var sentido = f.sentido || 'ate', limite, n = f.n, como;
    if (f.tipo === 'antes') {
      var op = f.opcoes[o.opcao == null ? -1 : +o.opcao]; if (!op) return { erro: 'Escolha a duração do contrato.' };
      n = op.n; limite = D.addDias(d, -n); como = n + ' dias antes de ' + D.pt(d);
    } else {
      if (d > hoje && !o.futuro) return { erro: 'Essa data ainda não chegou. Confirme a data indicada.' };
      if (f.tipo === 'dias') { limite = D.addDias(d, n); como = (f.horas ? f.horas + ' horas' : n + ' dias seguidos') + ' a contar de ' + D.pt(d); }
      else if (f.tipo === 'uteis') { limite = addUteis(d, n); como = n + ' dias úteis a contar de ' + D.pt(d) + ' (não contámos sábados nem domingos; por cada feriado pelo meio, tem mais um dia)'; }
      else if (f.tipo === 'meses') { limite = addMeses(d, n); como = n + ' meses a contar de ' + D.pt(d); }
      else if (f.tipo === 'anos') { limite = D.addAnos(d, n); como = (n === 1 ? '1 ano' : n + ' anos') + ' a contar de ' + D.pt(d); }
      else if (f.tipo === 'fimano') { limite = new Date(Date.UTC(d.getUTCFullYear() + n, 11, 31)); como = n + ' anos a contar do fim do ano de ' + d.getUTCFullYear(); }
      else if (f.tipo === 'fimmes') { limite = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n + 1, 0)); como = 'último dia do ' + n + '.º mês seguinte ao de ' + D.pt(d); }
    }
    var dias = Math.round((limite - hoje) / DIA), estado;
    if (sentido === 'ate') estado = dias < 0 ? 'passou' : dias <= 15 ? 'urgente' : dias <= 60 ? 'atencao' : 'folga';
    else estado = dias <= 0 ? 'ja' : 'ainda';
    return { ficha: f, lei: LEIS[f.lei], inicio: d, limite: limite, dias: dias, estado: estado, sentido: sentido, como: como,
      processual: f.processual ? PROC : '' };
  }

  MCG.regras = MCG.regras || {};
  MCG.regras.prazos = { AREAS: AREAS, LISTA: LISTA, LEIS: LEIS, calcular: calcular, addMeses: addMeses, addUteis: addUteis, revisto: '2026-12-30' };
})(typeof globalThis !== 'undefined' ? globalThis : this);
