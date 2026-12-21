/*
 * MCG Legal Tools — Acidentes de viação (responsabilidade civil: Código Civil; seguro obrigatório: DL n.º 291/2007)
 * Estima as parcelas patrimoniais da indemnização pelo método do escritório (valores futuros × anos de
 * esperança de vida, com dedução de 20 % pelo recebimento antecipado do capital) e confere a proposta da seguradora.
 * Os danos não patrimoniais são fixados por equidade (art. 496.º do Código Civil): a ferramenta regista os
 * elementos que os determinam, mas não lhes atribui um valor.
 */
(function (root) {
  'use strict';
  var MCG = root.MCG;
  var D = MCG.data;
  var CC = 'Código Civil';

  // Regras validadas pelo Dr. Miguel Costa Gomes a 21/12/2026 (dano biológico até ao fim da esperança de vida; sem dedução de 1/3 na morte; jurisprudência como referência, não teto).
  var VALIDADA = { por: 'Miguel Costa Gomes, advogado', data: '2026-12-21' };
  MCG.registarRegras([
    { id: 'AV-PRESCR', titulo: 'Prescrição do direito à indemnização', norma: 'art. 498.º, n.º 1, ' + CC, formula: '3 anos a contar da data em que o lesado teve conhecimento do direito (contados aqui desde o acidente)', vigenciaInicio: '1967-06-01', validacao: VALIDADA },
    { id: 'AV-ITA', titulo: 'Perda de rendimentos durante a incapacidade temporária', norma: 'arts. 562.º, 564.º, n.º 1, e 566.º, ' + CC, formula: 'Rendimento anual ÷ 365 × dias de incapacidade temporária absoluta (+ dias de incapacidade parcial × percentagem)', vigenciaInicio: '1967-06-01', validacao: VALIDADA },
    { id: 'AV-DFP', titulo: 'Dano biológico: repercussão patrimonial do défice funcional permanente', norma: 'arts. 564.º, n.º 2, e 566.º, n.º 3, ' + CC, formula: 'Rendimento anual (mínimo: 14 × RMMG) × pontos de défice ÷ 100 × anos de esperança de vida × (1 − 20 %)', vigenciaInicio: '1967-06-01', validacao: VALIDADA },
    { id: 'AV-FUT', titulo: 'Despesas futuras (tratamentos, consultas, medicação)', norma: 'art. 564.º, n.º 2, ' + CC + '; STJ 06.07.2004, revista 1674/04', formula: 'Custo anual a preços atuais × anos de esperança de vida × (1 − 20 %)', vigenciaInicio: '1967-06-01', validacao: VALIDADA },
    { id: 'AV-AJUDA', titulo: 'Ajuda de terceira pessoa (incluindo de familiar)', norma: 'arts. 564.º e 566.º, ' + CC + '; TRC 21.10.2014, proc. 235/12.3T2AND.C1', formula: 'Horas por semana × 52 × valor/hora (RMMG × 14 ÷ 2080), no passado e no futuro (futuro com dedução de 20 %)', vigenciaInicio: '1967-06-01', validacao: VALIDADA },
    { id: 'AV-DED', titulo: 'Dedução pelo recebimento antecipado do capital', norma: 'STJ 13.03.2025, proc. 1388/17.0T8OVR.P1.S1', formula: '20 % sobre os valores futuros (o dobro da taxa mínima, na ordem dos 10 %)', vigenciaInicio: '2025-03-13', validacao: VALIDADA },
    { id: 'AV-ESPV', titulo: 'Anos de esperança de vida', norma: 'INE, Tábuas de Mortalidade 2023-2025 (publicadas em outubro de 2026)', formula: 'Esperança de vida à nascença (H 79,22; M 84,26) e aos 65 anos (H 18,49; M 21,55), com interpolação linear entre as duas idades', vigenciaInicio: '2026-10-30', validacao: VALIDADA },
    { id: 'AV-DNP', titulo: 'Danos não patrimoniais', norma: 'arts. 494.º e 496.º, ' + CC, formula: 'Fixados por equidade: dores (quantum doloris), dano estético, internamento, repercussão nas atividades de lazer e na vida sexual, sofrimento psíquico', vigenciaInicio: '1967-06-01', validacao: VALIDADA },
    { id: 'AV-DNP-MAX', titulo: 'Danos não patrimoniais: valor de referência mais alto encontrado na jurisprudência (2021-2026)', norma: 'Acórdãos do STJ e das Relações publicados no DGSI, conferidos no texto integral', formula: 'Valor mais alto fixado em acórdão para o escalão de gravidade; é uma referência e não um limite', vigenciaInicio: '2026-12-21', validacao: VALIDADA },
    { id: 'AV-MORTE', titulo: 'Morte: perda de alimentos e despesas de funeral', norma: 'art. 495.º, n.os 1 e 3, ' + CC, formula: 'Rendimento anual da vítima × anos de dependência × (1 − 20 %) + funeral (sem dedução da parte que a vítima gastaria consigo)', vigenciaInicio: '1967-06-01', validacao: VALIDADA },
    { id: 'AV-PROP', titulo: 'Proposta razoável da seguradora', norma: 'arts. 37.º, 38.º, 39.º e 40.º, DL n.º 291/2007', formula: 'Proposta que não gere um desequilíbrio significativo em desfavor do lesado; sem ela, juros no dobro da taxa legal', vigenciaInicio: '2007-10-20', validacao: VALIDADA }
  ]);

  /* Valores de referência (os mais altos encontrados, não limites) de danos não patrimoniais fixados em acórdãos (2021-2026), conferidos no texto integral (pesquisa de 21/12/2026) */
  var DNP_MAX = {
    ligeiro: { ate: 5, valor: 27500, rotulo: 'défice funcional até 5 pontos', acordao: 'TRG 28.05.2026, proc. 6850/21.7T8GMR.G1 (5 pontos, quantum doloris 5/7)' },
    moderado: { ate: 15, valor: 80000, rotulo: 'défice funcional de 6 a 15 pontos', acordao: 'TRE 21.05.2026, proc. 3210/23.9T8FAR.E1 (29 anos, 8 pontos, quantum doloris 6/7, perdeu a profissão)' },
    grave: { ate: 40, valor: 150000, rotulo: 'défice funcional de 16 a 40 pontos', acordao: 'TRP 12.12.2025, proc. 1662/19.0T8PVZ.P1 (31 pontos, amputação da perna)' },
    muitoGrave: { ate: 100, valor: 500000, rotulo: 'défice funcional acima de 40 pontos', acordao: 'STJ 03.04.2025, proc. 6577/21.0T8BRG.G1.S1 (criança de 11 anos, 92 pontos)' },
    vida: { valor: 110000, acordao: 'TRE 02.06.2026, proc. 2571/24.7T8FAR.E1, e TRP 28.04.2026, proc. 3166/23.8T8AVR.P1' },
    sofrimento: { valor: 20000, acordao: 'STJ 25.02.2021, proc. 4086/18.3T8FAR.E1.S1' },
    conjuge: { valor: 50000, acordao: 'STJ 25.02.2025, proc. 2707/22.2T8VRL.G1.S1' },
    filho: { valor: 50000, acordao: 'TRG 02.07.2026, proc. 3792/20.7T8VCT.G1' },
    progenitor: { valor: 50000, acordao: 'STJ 10.04.2024, proc. 404/14.1T8BJA.E1.S1' }
  };
  function escalaoDFP(pts) { return pts <= 5 ? 'ligeiro' : pts <= 15 ? 'moderado' : pts <= 40 ? 'grave' : 'muitoGrave'; }

  var ESPV = { M: { e0: 79.22, e65: 18.49 }, F: { e0: 84.26, e65: 21.55 }, X: { e0: 81.85, e65: 20.19 } };
  var DEDUCAO = 0.20;

  /* Anos de vida que restam a quem tem a idade indicada (aproximação às tábuas INE 2023-2025) */
  function anosRestantes(idade, sexo) {
    var t = ESPV[sexo] || ESPV.X;
    if (idade <= 65) {
      var morte = t.e0 + (65 + t.e65 - t.e0) * idade / 65; // idade esperada à morte, interpolada
      return Math.max(0, morte - idade);
    }
    return Math.max(2, t.e65 - 0.7 * (idade - 65));
  }

  function n(v) { v = (typeof v === 'string') ? v.replace(',', '.') : v; v = parseFloat(v); return isNaN(v) || v < 0 ? 0 : v; }
  function vazio(v) { return v === '' || v === undefined || v === null; }

  function calcular(e) {
    var res = MCG.novoResultado('Calculadora de indemnização por acidente de viação');
    res.titulo = 'Indemnização estimada: acidente de viação';
    res.nomeCurto = 'acidentes de viação';
    res.versaoRegras = '2026.12';
    var ac = D.parse(e.dataAcidente);
    if (!ac) return { erro: 'Indique a data do acidente.' };
    var hoje = D.hoje();
    if (ac > hoje) return { erro: 'A data do acidente não pode ser futura.' };
    var morte = !!e.morte;
    var nasc = D.parse(e.dataNascimento);
    if (!nasc) return { erro: morte ? 'Indique a data de nascimento da vítima.' : 'Indique a sua data de nascimento.' };
    if (nasc >= ac) return { erro: 'A data de nascimento tem de ser anterior ao acidente.' };
    var cons = D.parse(e.dataConsolidacao) || hoje;
    if (cons < ac) return { erro: 'A data da consolidação (alta definitiva) não pode ser anterior ao acidente.' };
    var sexo = e.sexo === 'M' || e.sexo === 'F' ? e.sexo : 'X';

    var rmmgP = MCG.parametros.rmmg(D.iso(cons)), rmmg = rmmgP.valor;
    var mensal = n(e.rendimento), meses = n(e.meses) || 14;
    var anual = MCG.r2(mensal * meses);
    var anualMin = MCG.r2(rmmg * 14);
    var idadeCons = D.idade(nasc, cons);
    var anos = MCG.r2(anosRestantes(idadeCons, sexo));
    var valorHora = rmmg * 14 / 2080;
    var futuros = 0, passados = 0;
    var parc = {}; // para a conferência da proposta

    /* Prescrição e queixa */
    MCG.usarRegra(res, 'AV-PRESCR');
    var prescr = D.addAnos(ac, 3);
    var diasPrescr = Math.round((prescr - hoje) / 86400000);
    if (diasPrescr < 0) res.alertas.push({ tipo: 'aviso', texto: 'O prazo geral de prescrição de 3 anos terminou a ' + D.pt(prescr) + '. Pode ainda haver prazos mais longos ou causas de interrupção: fale com um advogado com urgência, antes de qualquer contacto com a seguradora.' });
    else if (diasPrescr <= 180) res.alertas.push({ tipo: 'aviso', texto: 'O prazo de prescrição de 3 anos termina a ' + D.pt(prescr) + ' (faltam ' + diasPrescr + ' dias). A ação tem de ser proposta a tempo de a seguradora ser citada antes dessa data.' });
    if (e.trabalho) res.alertas.push({ texto: 'Como o acidente foi também de trabalho (ou de trajeto), há direitos próprios perante a seguradora de acidentes de trabalho, que não se confundem com esta indemnização. Use também a calculadora de acidentes de trabalho.' });

    if (morte) {
      /* ---------- Morte ---------- */
      MCG.usarRegra(res, 'AV-MORTE'); MCG.usarRegra(res, 'AV-DED');
      var idadeMorte = D.idade(nasc, ac);
      var anosDep = n(e.anosDependencia);
      var rendV = anual;
      var G0 = 'Danos patrimoniais dos familiares';
      if (rendV > 0 && anosDep > 0) {
        var alim = rendV * anosDep, alimLiq = alim * (1 - DEDUCAO);
        futuros += alimLiq;
        parc.futuras = alimLiq;
        MCG.parcela(res, { grupo: G0, regra: 'AV-MORTE', titulo: 'Perda dos alimentos que a vítima prestava (' + MCG.num(anosDep, 1) + ' anos)', valor: alimLiq, formula: MCG.eur(rendV) + ' × ' + MCG.num(anosDep, 1) + ' anos = ' + MCG.eur(alim) + ' − 20 % = ' + MCG.eur(alimLiq), base: 'Art. 495.º, n.º 3, CC; dedução de 20 % pelo recebimento antecipado (STJ 13.03.2025)' });
      }
      var fun = n(e.funeral);
      if (fun) { passados += fun; parc.despesas = fun; MCG.parcela(res, { grupo: G0, regra: 'AV-MORTE', titulo: 'Despesas de funeral', valor: fun, formula: 'Valor indicado', base: 'Art. 495.º, n.º 1, CC' }); }
      var outrasM = n(e.despesasOutras);
      if (outrasM) { passados += outrasM; parc.despesas = (parc.despesas || 0) + outrasM; MCG.parcela(res, { grupo: G0, titulo: 'Outras despesas (tratamentos antes da morte, deslocações)', valor: outrasM, formula: 'Valor indicado', base: 'Art. 495.º, n.º 1, CC' }); }
      var matM = n(e.danosMateriais);
      if (matM) { passados += matM; parc.materiais = matM; MCG.parcela(res, { grupo: G0, titulo: 'Danos materiais (veículo, objetos)', valor: matM, formula: 'Valor indicado', base: 'Art. 562.º CC' }); }
      MCG.usarRegra(res, 'AV-DNP');
      res.naoPatrimoniais = ['Perda do direito à vida da vítima', 'Sofrimento da vítima antes da morte', 'Desgosto próprio do cônjuge ou unido de facto, filhos e, na falta destes, pais (art. 496.º CC)'];
      var nFilhos = Math.floor(n(e.filhos)), conj = !!e.conjuge, nPais = (conj || nFilhos) ? 0 : Math.min(2, Math.floor(n(e.progenitores)));
      var mx = [['Perda do direito à vida', DNP_MAX.vida.valor, DNP_MAX.vida.acordao]];
      if (e.sofrimento) mx.push(['Sofrimento da vítima antes de morrer', DNP_MAX.sofrimento.valor, DNP_MAX.sofrimento.acordao]);
      if (conj) mx.push(['Desgosto do cônjuge ou unido de facto', DNP_MAX.conjuge.valor, DNP_MAX.conjuge.acordao]);
      if (nFilhos) mx.push(['Desgosto de cada filho (× ' + nFilhos + ')', DNP_MAX.filho.valor * nFilhos, DNP_MAX.filho.acordao]);
      if (nPais) mx.push(['Desgosto de cada progenitor (× ' + nPais + ')', DNP_MAX.progenitor.valor * nPais, DNP_MAX.progenitor.acordao]);
      if (n(e.progenitores) && !nPais) res.pressupostos.push('Os pais só têm direito à compensação pelo próprio desgosto na falta de cônjuge e de filhos (art. 496.º, n.º 2, CC).');
      res.dnpMax = mx;
      res.pressupostos.push('Considerou-se o rendimento total da vítima durante ' + MCG.num(anosDep, 1) + ' anos de dependência, sem deduzir a parte que a vítima gastaria consigo.');
      res.entradas.push(['Situação', 'Morte da vítima']);
      res.entradas.push(['Idade da vítima no acidente', idadeMorte + ' anos']);
    } else {
      /* ---------- Lesões ---------- */
      var G1 = 'Perdas de rendimento';
      var dITA = n(e.diasITA), dITP = n(e.diasITP), pITP = Math.min(100, n(e.pctITP));
      if (anual > 0 && (dITA || dITP)) {
        var ita = anual / 365 * (dITA + dITP * pITP / 100);
        passados += ita; parc.perdas = ita;
        MCG.parcela(res, { grupo: G1, regra: 'AV-ITA', titulo: 'Rendimentos perdidos durante a incapacidade temporária', valor: ita, formula: MCG.eur(anual) + ' ÷ 365 × (' + MCG.num(dITA, 0) + ' dias' + (dITP ? ' + ' + MCG.num(dITP, 0) + ' dias × ' + MCG.num(pITP, 0) + ' %' : '') + ')', base: 'Arts. 562.º e 564.º, n.º 1, CC' });
      } else if (dITA || dITP) {
        res.pressupostos.push('Sem rendimento indicado, não foram calculados rendimentos perdidos durante a incapacidade temporária.');
      }

      var G2 = 'Dano biológico (défice funcional permanente)';
      var pts = Math.min(100, n(e.pontosDFP));
      if (pts > 0) {
        var baseDFP = Math.max(anual, anualMin), dfp = baseDFP * pts / 100 * anos, dfpLiq = dfp * (1 - DEDUCAO);
        futuros += dfpLiq; parc.dfp = dfpLiq;
        MCG.parcela(res, { grupo: G2, regra: 'AV-DFP', titulo: 'Repercussão patrimonial de ' + MCG.num(pts, 0) + ' pontos de défice funcional permanente', valor: dfpLiq, formula: MCG.eur(baseDFP) + ' × ' + MCG.num(pts, 0) + ' % × ' + MCG.num(anos, 1) + ' anos = ' + MCG.eur(dfp) + ' − 20 % = ' + MCG.eur(dfpLiq), base: 'Arts. 564.º, n.º 2, e 566.º, n.º 3, CC' });
        MCG.usarRegra(res, 'AV-ESPV'); MCG.usarRegra(res, 'AV-DED');
        if (anual < anualMin) res.pressupostos.push('Para o dano biológico, usou-se como rendimento mínimo 14 vezes a retribuição mínima mensal garantida (' + MCG.eur(anualMin) + '), como fazem os tribunais quando não há rendimento ou ele é inferior.');
      }

      var G3 = 'Despesas e danos materiais';
      var desp = n(e.despesasMedicas) + n(e.despesasDeslocacoes) + n(e.despesasOutras);
      if (desp) { passados += desp; parc.despesas = desp; MCG.parcela(res, { grupo: G3, titulo: 'Despesas já suportadas (tratamentos, medicação, deslocações, outras)', valor: desp, formula: MCG.eur(n(e.despesasMedicas)) + ' + ' + MCG.eur(n(e.despesasDeslocacoes)) + ' + ' + MCG.eur(n(e.despesasOutras)), base: 'Art. 562.º CC (com comprovativos)' }); }
      var mat = n(e.danosMateriais);
      if (mat) { passados += mat; parc.materiais = mat; MCG.parcela(res, { grupo: G3, titulo: 'Danos materiais (veículo, objetos, roupa)', valor: mat, formula: 'Valor indicado', base: 'Art. 562.º CC' }); }

      var G4 = 'Danos futuros';
      var fisio = n(e.fisioSessoes) * n(e.fisioPreco), cons2 = n(e.consultasAno) * n(e.consultaPreco), med = n(e.medicacaoAno), outF = n(e.outrasAno);
      var custoAnual = fisio + cons2 + med + outF;
      if (custoAnual > 0) {
        var fut = custoAnual * anos, futLiq = fut * (1 - DEDUCAO);
        futuros += futLiq; parc.futuras = futLiq;
        var partes = [];
        if (fisio) partes.push('fisioterapia ' + MCG.eur(fisio));
        if (cons2) partes.push('consultas ' + MCG.eur(cons2));
        if (med) partes.push('medicação ' + MCG.eur(med));
        if (outF) partes.push('outras ' + MCG.eur(outF));
        MCG.parcela(res, { grupo: G4, regra: 'AV-FUT', titulo: 'Tratamentos e despesas futuras (' + MCG.eur(custoAnual) + ' por ano)', valor: futLiq, formula: '(' + partes.join(' + ') + ') × ' + MCG.num(anos, 1) + ' anos = ' + MCG.eur(fut) + ' − 20 % = ' + MCG.eur(futLiq), base: 'Art. 564.º, n.º 2, CC' });
        MCG.usarRegra(res, 'AV-ESPV'); MCG.usarRegra(res, 'AV-DED');
      }
      var hPas = n(e.ajudaHorasPassado), hFut = n(e.ajudaHorasFuturo);
      if (hPas > 0) {
        var semanas = Math.max(0, (D.min(cons, hoje) - ac) / 86400000 / 7);
        var aj = hPas * semanas * valorHora;
        passados += aj; parc.ajuda = aj;
        MCG.parcela(res, { grupo: G4, regra: 'AV-AJUDA', titulo: 'Ajuda de terceira pessoa até à consolidação (' + MCG.num(hPas, 0) + ' h por semana)', valor: aj, formula: MCG.num(hPas, 0) + ' h × ' + MCG.num(semanas, 1) + ' semanas × ' + MCG.eur(valorHora) + '/h', base: 'Arts. 564.º e 566.º CC; valor/hora pela RMMG (' + MCG.eur(rmmg) + ' × 14 ÷ 2080)' });
      }
      if (hFut > 0) {
        var ajF = hFut * 52 * valorHora * anos, ajFLiq = ajF * (1 - DEDUCAO);
        futuros += ajFLiq; parc.ajuda = (parc.ajuda || 0) + ajFLiq;
        MCG.parcela(res, { grupo: G4, regra: 'AV-AJUDA', titulo: 'Ajuda de terceira pessoa no futuro (' + MCG.num(hFut, 0) + ' h por semana)', valor: ajFLiq, formula: MCG.num(hFut, 0) + ' h × 52 × ' + MCG.eur(valorHora) + '/h × ' + MCG.num(anos, 1) + ' anos = ' + MCG.eur(ajF) + ' − 20 % = ' + MCG.eur(ajFLiq), base: 'Art. 564.º, n.º 2, CC' });
        MCG.usarRegra(res, 'AV-ESPV'); MCG.usarRegra(res, 'AV-DED');
      }

      /* Danos não patrimoniais: só os elementos */
      MCG.usarRegra(res, 'AV-DNP');
      var dnp = [];
      if (n(e.qd)) dnp.push('Dores sofridas (quantum doloris) de grau ' + n(e.qd) + ' em 7');
      if (n(e.danoEstetico)) dnp.push('Dano estético de grau ' + n(e.danoEstetico) + ' em 7');
      if (n(e.diasInternamento)) dnp.push(MCG.num(n(e.diasInternamento), 0) + ' dias de internamento hospitalar');
      if (n(e.cirurgias)) dnp.push(MCG.num(n(e.cirurgias), 0) + ' intervenção(ões) cirúrgica(s)');
      if (n(e.lazer)) dnp.push('Repercussão nas atividades desportivas e de lazer de grau ' + n(e.lazer) + ' em 7');
      if (e.sexual) dnp.push('Repercussão na vida sexual');
      if (pts) dnp.push('Componente não patrimonial do dano biológico (' + MCG.num(pts, 0) + ' pontos)');
      dnp.push('Angústia, perda de autoestima e sofrimento psíquico decorrentes das lesões');
      res.naoPatrimoniais = dnp;
      if (pts || n(e.qd) || n(e.danoEstetico)) {
        var esc = DNP_MAX[escalaoDFP(pts)];
        res.dnpMax = [['Lesado com ' + esc.rotulo, esc.valor, esc.acordao]];
      }
      res.entradas.push(['Situação', 'Lesões corporais']);
      res.entradas.push(['Data da consolidação (alta definitiva)', vazio(e.dataConsolidacao) ? 'ainda não fixada (usou-se a data de hoje)' : D.pt(cons)]);
      res.entradas.push(['Idade na consolidação', idadeCons + ' anos']);
      if (dITA || dITP) res.entradas.push(['Incapacidade temporária', MCG.num(dITA, 0) + ' dias absoluta' + (dITP ? ' · ' + MCG.num(dITP, 0) + ' dias parcial a ' + MCG.num(pITP, 0) + ' %' : '')]);
      if (pts) res.entradas.push(['Défice funcional permanente', MCG.num(pts, 0) + ' pontos']);
      if (anos) res.pressupostos.push('Anos de esperança de vida a partir da consolidação: ' + MCG.num(anos, 1) + ' (' + (sexo === 'M' ? 'homem' : sexo === 'F' ? 'mulher' : 'média nacional') + ' com ' + idadeCons + ' anos), por aproximação às tábuas de mortalidade do INE de 2023-2025.');
    }

    res.entradas.unshift(['Data do acidente', D.pt(ac)]);
    if (mensal) res.entradas.push(['Rendimento mensal líquido', MCG.eur(mensal) + ' × ' + MCG.num(meses, 0) + ' meses = ' + MCG.eur(anual) + ' por ano']);
    res.entradas.push(['RMMG de referência', MCG.eur(rmmg) + ' (' + rmmgP.fonte + ')']);
    res.entradas.push(['Prescrição (3 anos)', D.pt(prescr)]);

    var totalP = MCG.r2(passados + futuros);
    res.total = totalP;
    if (passados) res.kpis.push({ titulo: 'Danos já ocorridos', valor: MCG.r2(passados) });
    if (futuros) res.kpis.push({ titulo: 'Danos futuros (já com −20 %)', valor: MCG.r2(futuros) });
    res.kpis.push({ titulo: 'Danos patrimoniais estimados', valor: totalP, total: true });
    if (res.dnpMax) {
      MCG.usarRegra(res, 'AV-DNP-MAX');
      res.dnpMaxTotal = res.dnpMax.reduce(function (t, x) { return t + x[1]; }, 0);
      res.kpis.push({ titulo: 'Danos não patrimoniais: referência dos tribunais', valor: res.dnpMaxTotal, nota: 'valor mais alto fixado em acórdão, 2021-2026; não é um limite' });
    } else res.kpis.push({ titulo: 'Danos não patrimoniais', texto: 'a fixar por equidade', nota: 'acrescem ao valor acima' });

    if (futuros) res.pressupostos.push('Aos valores futuros foi deduzido 20 % por serem recebidos de uma só vez e antecipadamente (o STJ admite deduções entre 10 % e 33 %).');
    res.pressupostos.push('Valores a preços atuais, sem juros de mora, sem atualização futura e sem descontos de IRS ou Segurança Social.');
    res.pressupostos.push('Pressupõe-se que a responsabilidade pelo acidente é integralmente do outro condutor. Havendo culpa repartida, a indemnização é reduzida na proporção (art. 570.º CC).');

    /* Conferência da proposta da seguradora */
    var prop = e.proposta || {};
    var temProp = Object.keys(prop).some(function (k) { return n(prop[k]) > 0; });
    if (temProp) conferir(res, prop, parc, !!res.naoPatrimoniais, morte);
    var dnpHtml = '<h3 class="rel-h">Danos não patrimoniais a indemnizar</h3><p class="small">Acrescem ao valor estimado. São fixados por equidade, tendo em conta, entre outros, estes elementos:</p><ul class="rel-lista">' +
      res.naoPatrimoniais.map(function (x) { return '<li>' + MCG.esc(x) + '</li>'; }).join('') + '</ul>' +
      (res.dnpMax ? '<p class="small">Valor mais alto que os tribunais fixaram em casos deste tipo, entre 2021 e 2026. É uma referência e não um limite: o valor do seu caso depende das lesões, da idade, das sequelas e da prova, e pode ser superior.</p><div class="tablewrap"><table class="rel-tab"><thead><tr><th>Dano</th><th>Referência</th></tr></thead><tbody>' +
        res.dnpMax.map(function (x) { return '<tr><td><b>' + MCG.esc(x[0]) + '</b><span class="base">' + MCG.esc(x[2]) + '</span></td><td>' + MCG.eur(x[1]) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '');
    res.conferencia = { html: dnpHtml + (res.conferencia ? res.conferencia.html : ''), diferenca: res.conferencia ? res.conferencia.diferenca : 0 };

    res.limitacoes.push('Os danos não patrimoniais (dores, dano estético, perda de qualidade de vida, desgosto dos familiares) são fixados pelo tribunal por equidade, a partir de decisões em casos semelhantes, e acrescem ao valor estimado. O valor de referência é o mais alto encontrado em acórdãos de 2021 a 2026 para o mesmo escalão de gravidade; não é um limite.');
    res.limitacoes.push('O défice funcional permanente, o quantum doloris e o dano estético resultam da avaliação médico-legal; os valores indicados por si podem não coincidir com os do relatório da seguradora ou da perícia judicial.');
    res.limitacoes.push('Não calcula a perda de capacidade de ganho específica da profissão habitual, a perda de chance, a privação do uso do veículo nem os juros de mora.');
    res.limitacoes.push('A esperança de vida é uma aproximação às tábuas do INE; no caso concreto usa-se a tábua completa para a idade e o sexo.');
    return res;
  }

  /* Analisador da proposta da seguradora, parcela a parcela */
  function conferir(res, prop, parc, temDnp, morte) {
    MCG.usarRegra(res, 'AV-PROP');
    var linhas = [], difTot = 0, faltam = [];
    var mapa = morte ? [
      ['Perda de alimentos dos familiares', parc.futuras, prop.futuras],
      ['Funeral e outras despesas', parc.despesas, prop.despesas],
      ['Danos materiais', parc.materiais, prop.materiais]
    ] : [
      ['Rendimentos perdidos', parc.perdas, prop.perdas],
      ['Dano biológico (défice funcional)', parc.dfp, prop.dfp],
      ['Despesas já suportadas', parc.despesas, prop.despesas],
      ['Danos materiais', parc.materiais, prop.materiais],
      ['Tratamentos e despesas futuras', parc.futuras, prop.futuras],
      ['Ajuda de terceira pessoa', parc.ajuda, prop.ajuda]
    ];
    var propTotal = 0, estTotal = 0;
    mapa.forEach(function (m) {
      var est = MCG.r2(m[1] || 0), oferta = n(m[2]);
      if (!est && !oferta) return;
      propTotal += oferta; estTotal += est;
      var dif = MCG.r2(est - oferta);
      if (est > 0 && !oferta) faltam.push(m[0].toLowerCase());
      difTot += dif;
      linhas.push('<tr' + (dif > 1 ? ' class="falta"' : '') + '><td>' + MCG.esc(m[0]) + '</td><td>' + MCG.eur(est) + '</td><td>' + (oferta ? MCG.eur(oferta) : 'não proposto') + '</td><td>' + (dif > 1 ? MCG.eur(dif) : dif < -1 ? '+' + MCG.eur(-dif) : 'ok') + '</td></tr>');
    });
    var dnpOf = n(prop.naoPatrimoniais), global = n(prop.global);
    linhas.push('<tr><td>Danos não patrimoniais' + (morte ? ' (vida, sofrimento e desgosto)' : '') + '</td><td>' + (res.dnpMax ? MCG.eur(res.dnpMax.reduce(function (t, x) { return t + x[1]; }, 0)) + ' (referência dos tribunais)' : 'por equidade') + '</td><td>' + (dnpOf ? MCG.eur(dnpOf) : 'não proposto') + '</td><td>a avaliar</td></tr>');
    propTotal += dnpOf;
    var semDiscriminar = global > 0 && propTotal === 0;
    if (semDiscriminar) propTotal = global;
    var html = '<h3 class="rel-h">Conferência da proposta da seguradora</h3>';
    if (semDiscriminar) {
      html += '<p class="small">A proposta indicada é um valor global de ' + MCG.eur(global) + ', sem discriminação das parcelas. Compare-o com os danos patrimoniais estimados (' + MCG.eur(estTotal) + '), aos quais acrescem os danos não patrimoniais.</p>';
    } else {
      html += '<div class="tablewrap"><table class="rel-tab conf"><thead><tr><th>Parcela</th><th>Estimado</th><th>Proposto</th><th>Diferença</th></tr></thead><tbody>' + linhas.join('') +
        '<tr class="tot"><td>Total</td><td>' + MCG.eur(estTotal) + ' + não patrimoniais</td><td>' + MCG.eur(propTotal) + '</td><td>' + MCG.eur(Math.max(0, difTot)) + '</td></tr></tbody></table></div>';
    }
    var perguntas = [];
    if (semDiscriminar) perguntas.push('Pedir à seguradora a discriminação da proposta por parcelas (rendimentos, dano biológico, danos não patrimoniais, despesas e danos futuros).');
    if (semDiscriminar) faltam = [];
    if (faltam.length) perguntas.push('A proposta não inclui: ' + faltam.join(', ') + '. Perguntar porquê, por escrito.');
    if (temDnp && !dnpOf && !semDiscriminar) perguntas.push('A proposta não atribui valor aos danos não patrimoniais, que a lei manda indemnizar.');
    perguntas.push('Confirmar que a quitação não abrange tratamentos e despesas futuras que a proposta não paga: com o acordo, a seguradora deixa normalmente de suportar os tratamentos.');
    perguntas.push('Confirmar se a proposta usa os pontos de défice funcional e o quantum doloris do relatório médico da seguradora, que podem ser discutidos em tribunal com perícia médico-legal.');
    html += '<div class="rel-lim"><b>Antes de responder à seguradora</b><ul>' + perguntas.map(function (p) { return '<li>' + MCG.esc(p) + '</li>'; }).join('') + '</ul></div>';
    res.conferencia = { html: html, diferenca: MCG.r2(Math.max(0, difTot)), proposta: MCG.r2(propTotal), estimado: MCG.r2(estTotal) };
    var abaixo = estTotal > 0 ? (estTotal - (semDiscriminar ? global : propTotal - dnpOf)) / estTotal : 0;
    if (abaixo > 0.01) {
      res.alertas.unshift({ tipo: 'aviso', texto: (semDiscriminar ? 'A proposta global da seguradora, mesmo incluindo os danos não patrimoniais, fica ' : 'A proposta da seguradora para os danos patrimoniais fica ') + MCG.pct(abaixo, 0) + ' abaixo da estimativa. A lei exige uma proposta razoável, que não gere um desequilíbrio significativo em desfavor do lesado (DL n.º 291/2007). Não a aceite nem assine nenhuma quitação sem a analisar com um advogado.' });
    }
    if (faltam.length || (temDnp && !dnpOf && !semDiscriminar)) res.alertas.push({ tipo: 'aviso', texto: 'A proposta deixa parcelas por indemnizar. Veja a conferência no relatório completo.' });
    res.kpis.push({ titulo: 'Proposta da seguradora', valor: MCG.r2(propTotal), nota: semDiscriminar ? 'valor global' : 'soma das parcelas' });
  }

  MCG.regras.acidentesViacao = { calcular: calcular, anosRestantes: anosRestantes, DEDUCAO: DEDUCAO };
})(typeof globalThis !== 'undefined' ? globalThis : this);
