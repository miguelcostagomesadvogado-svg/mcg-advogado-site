/*
 * MCG Legal Tools — Despedimento e contas finais (Código do Trabalho, Lei n.º 7/2009)
 * Regimes transitórios: Lei n.º 69/2013 (arts. 5.º e 6.º) e Lei n.º 13/2023 (art. 35.º).
 */
(function (root) {
  'use strict';
  var MCG = root.MCG;
  var D = MCG.data;
  var CT = 'Código do Trabalho';

  var MARCOS = {
    nov2011: D.parse('2011-11-01'), out2012: D.parse('2012-10-31'), nov2012: D.parse('2012-11-01'),
    set2013: D.parse('2013-09-30'), out2013: D.parse('2013-10-01'), abr2023: D.parse('2023-04-30'), mai2023: D.parse('2023-05-01')
  };

  // Regras validadas pelo Dr. Miguel Costa Gomes a 21/12/2026 (incluindo o critério da IPATH e os 24 dias só desde 1/5/2023).
  var VALIDADA = { por: 'Miguel Costa Gomes, advogado', data: '2026-12-21' };
  MCG.registarRegras([
    { id: 'TR-COMP-30', titulo: 'Compensação: período até 31/10/2012 (contratos anteriores a 1/11/2011)', norma: 'art. 5.º, n.º 1, al. a), Lei n.º 69/2013', formula: '30 dias de retribuição base e diuturnidades por ano, proporcional na fração', vigenciaInicio: '2013-10-01', validacao: VALIDADA },
    { id: 'TR-COMP-20', titulo: 'Compensação: período de 1/11/2012 (ou da admissão, se posterior a 1/11/2011) a 30/9/2013', norma: 'arts. 5.º, n.os 1, al. b), e 3, al. a), e 6.º, Lei n.º 69/2013', formula: '20 dias de retribuição base e diuturnidades por ano, proporcional', vigenciaInicio: '2013-10-01', validacao: VALIDADA },
    { id: 'TR-COMP-18', titulo: 'Compensação: 18 dias nos três primeiros anos de contrato (regime transitório)', norma: 'arts. 5.º, n.º 1, al. c), e 6.º, Lei n.º 69/2013', formula: '18 dias por ano na parte dos três primeiros anos do contrato posterior a 1/10/2013, se o contrato ainda não tinha 3 anos nessa data', vigenciaInicio: '2013-10-01', validacao: VALIDADA },
    { id: 'TR-COMP-12', titulo: 'Compensação: período de 1/10/2013 a 30/4/2023', norma: 'art. 366.º ' + CT + ' (red. Lei n.º 69/2013)', formula: '12 dias de retribuição base e diuturnidades por ano, proporcional', vigenciaInicio: '2013-10-01', vigenciaFim: '2023-04-30', validacao: VALIDADA },
    { id: 'TR-COMP-14', titulo: 'Compensação por despedimento coletivo, extinção ou inadaptação: período desde 1/5/2023', norma: 'art. 366.º, n.º 1, ' + CT + '; art. 35.º, n.º 2, Lei n.º 13/2023', formula: '14 dias de retribuição base e diuturnidades por ano, proporcional', vigenciaInicio: '2023-05-01', validacao: VALIDADA },
    { id: 'TR-TERMO-18', titulo: 'Caducidade do contrato a termo: período de 1/10/2013 a 30/4/2023', norma: 'arts. 344.º, n.º 2, e 345.º, n.º 4, ' + CT + ' (red. Lei n.º 69/2013)', formula: 'Termo certo: 18 dias por ano. Termo incerto: 18 dias nos três primeiros anos e 12 dias nos seguintes', vigenciaInicio: '2013-10-01', vigenciaFim: '2023-04-30', validacao: VALIDADA },
    { id: 'TR-TERMO-24', titulo: 'Caducidade do contrato a termo: período desde 1/5/2023', norma: 'arts. 344.º, n.º 2, e 345.º, n.º 4, ' + CT + ' (red. Lei n.º 13/2023)', formula: '24 dias de retribuição base e diuturnidades por ano, proporcional', vigenciaInicio: '2023-05-01', validacao: VALIDADA },
    { id: 'TR-LIMITES', titulo: 'Limites da compensação', norma: 'art. 366.º, n.º 2, ' + CT + '; arts. 5.º, n.os 2, 4 a 6, e 6.º, Lei n.º 69/2013', formula: 'Retribuição considerada até 20 × RMMG; total até 12 × retribuição base e diuturnidades (ou 240 × RMMG); contratos anteriores a 1/11/2011: mínimo de 3 meses', vigenciaInicio: '2013-10-01', validacao: VALIDADA },
    { id: 'TR-ILICITO', titulo: 'Indemnização em substituição da reintegração', norma: 'arts. 389.º, 390.º e 391.º, ' + CT, formula: '15 a 45 dias de retribuição base e diuturnidades por ano completo ou fração; mínimo 3 meses; acrescem as retribuições intercalares', vigenciaInicio: '2009-02-17', validacao: VALIDADA },
    { id: 'TR-RESOL', titulo: 'Indemnização por resolução com justa causa pelo trabalhador', norma: 'art. 396.º, ' + CT, formula: '15 a 45 dias de retribuição base e diuturnidades por ano, proporcional na fração; mínimo 3 meses', vigenciaInicio: '2009-02-17', validacao: VALIDADA },
    { id: 'TR-AVISO', titulo: 'Aviso prévio em falta', norma: 'arts. 363.º, n.os 1 e 4, 345.º, n.º 3, 400.º e 401.º, ' + CT, formula: 'Retribuição correspondente aos dias de aviso prévio em falta', vigenciaInicio: '2009-02-17', validacao: VALIDADA },
    { id: 'TR-FERIAS', titulo: 'Férias e subsídio de férias na cessação', norma: 'arts. 245.º e 264.º, ' + CT, formula: 'Férias vencidas e não gozadas + proporcionais do ano da cessação (retribuição e subsídio)', vigenciaInicio: '2009-02-17', validacao: VALIDADA },
    { id: 'TR-NATAL', titulo: 'Subsídio de Natal proporcional', norma: 'arts. 262.º e 263.º, n.º 2, al. b), ' + CT, formula: '(retribuição base + diuturnidades) × tempo de serviço no ano ÷ ano civil', vigenciaInicio: '2009-02-17', validacao: VALIDADA },
    { id: 'TR-FORM', titulo: 'Formação profissional não proporcionada', norma: 'arts. 131.º, 134.º e 271.º, ' + CT, formula: 'Horas em falta × retribuição horária [(Rm × 12) ÷ (52 × horas semanais)]', vigenciaInicio: '2009-02-17', validacao: VALIDADA }
  ]);

  function n(v) { v = (typeof v === 'string') ? v.replace(',', '.') : v; v = parseFloat(v); return isNaN(v) ? 0 : v; }

  /* Segmentos da compensação legal, por períodos de antiguidade */
  function segmentos(adm, ces, regime, termoIncerto) {
    var segs = [];
    function seg(de, ate, dias, regra, limitado, rotulo) {
      if (!de || !ate || ate < de) return;
      segs.push({ de: de, ate: ate, dias: dias, regra: regra, limitado: limitado, rotulo: rotulo, anos: D.anosEntre(de, ate) });
    }
    var tres = D.addDias(D.addAnos(adm, 3), -1); // último dia dos três primeiros anos
    var posPrim = regime === 'termo' ? 24 : 14, regraPos = regime === 'termo' ? 'TR-TERMO-24' : 'TR-COMP-14';
    if (adm < MARCOS.nov2011) {
      seg(adm, D.min(ces, MARCOS.out2012), 30, 'TR-COMP-30', false, 'Até 31/10/2012');
      seg(D.max(adm, MARCOS.nov2012), D.min(ces, MARCOS.set2013), 20, 'TR-COMP-20', true, '1/11/2012 a 30/9/2013');
    } else if (adm < MARCOS.out2013) {
      seg(adm, D.min(ces, MARCOS.set2013), 20, 'TR-COMP-20', true, 'Admissão a 30/9/2013');
    }
    // período de 1/10/2013 (ou admissão) a 30/4/2023
    var ini = D.max(adm, MARCOS.out2013), fim = D.min(ces, MARCOS.abr2023);
    if (ini <= fim) {
      var transitorio = adm < MARCOS.out2013 && tres >= MARCOS.out2013;
      var dezoito = transitorio || (regime === 'termo' && termoIncerto);
      if (regime === 'termo' && !termoIncerto && adm >= MARCOS.out2013) {
        seg(ini, fim, 18, 'TR-TERMO-18', true, '1/10/2013 a 30/4/2023');
      } else if (dezoito) {
        seg(ini, D.min(fim, tres), 18, regime === 'termo' && adm >= MARCOS.out2013 ? 'TR-TERMO-18' : 'TR-COMP-18', true, 'Três primeiros anos do contrato');
        seg(D.max(ini, D.addDias(tres, 1)), fim, 12, regime === 'termo' ? 'TR-TERMO-18' : 'TR-COMP-12', true, 'Anos seguintes, até 30/4/2023');
      } else {
        seg(ini, fim, 12, 'TR-COMP-12', true, (adm > MARCOS.out2013 ? 'Admissão' : '1/10/2013') + ' a 30/4/2023');
      }
    }
    seg(D.max(adm, MARCOS.mai2023), ces, posPrim, regraPos, true, 'Desde 1/5/2023');
    return segs;
  }

  /* Compensação legal com limites */
  function compensacao(adm, ces, rbd, rmmg, regime, termoIncerto) {
    var segs = segmentos(adm, ces, regime, termoIncerto);
    var tecto = 20 * rmmg;
    var baseLim = Math.min(rbd, tecto);
    var limiteTotal = rbd > tecto ? 240 * rmmg : 12 * rbd;
    segs.forEach(function (s) { s.base = s.limitado ? baseLim : rbd; s.valor = MCG.r2(s.base / 30 * s.dias * s.anos); });
    var soma = segs.reduce(function (t, s) { return t + s.valor; }, 0);
    var total = soma, notas = [];
    var antigo = adm < MARCOS.out2013 && segs.length && (segs[0].regra === 'TR-COMP-30' || segs[0].regra === 'TR-COMP-20');
    if (antigo && segs[0].valor >= limiteTotal) {
      total = segs[0].valor;
      notas.push('O valor do primeiro período já atinge o limite global; mantém-se esse valor e não se somam os períodos seguintes (Lei n.º 69/2013, art. 5.º, n.º 5, al. a)).');
    } else if (total > limiteTotal) {
      total = limiteTotal;
      notas.push('Aplicado o limite global de ' + MCG.eur(limiteTotal) + (rbd > tecto ? ' (240 × RMMG)' : ' (12 × retribuição base e diuturnidades)') + '.');
    }
    if (rbd > tecto) notas.push('A retribuição considerada nos períodos posteriores a 31/10/2012 foi limitada a 20 × RMMG (' + MCG.eur(tecto) + ').');
    if (regime !== 'termo' && adm < MARCOS.nov2011 && total < 3 * rbd) {
      total = 3 * rbd; notas.push('Aplicado o mínimo de três meses de retribuição base e diuturnidades (Lei n.º 69/2013, art. 5.º, n.º 2).');
    }
    return { segmentos: segs, soma: MCG.r2(soma), total: MCG.r2(total), notas: notas, limite: limiteTotal };
  }

  var MOD = {
    coletivo: 'Despedimento coletivo', extincao: 'Despedimento por extinção do posto de trabalho', inadaptacao: 'Despedimento por inadaptação',
    termo_certo: 'Caducidade de contrato a termo certo', termo_incerto: 'Caducidade de contrato a termo incerto',
    ilicito: 'Despedimento ilícito (indemnização em vez de reintegração)', resolucao: 'Resolução com justa causa pelo trabalhador',
    acordo: 'Revogação por acordo', denuncia: 'Denúncia pelo trabalhador (despedir-se)'
  };

  /*
   * e: { modalidade, admissao, cessacao, rb, diuturnidades, outras, horasSemanais, diasFeriasNaoGozados, subFeriasPago,
   *      natalRecebido, horasFormacao, avisoDias, outrosCreditos, termoPrevisto, contratoTermo (bool, p/ ilícito/resolução/denúncia),
   *      recibo: { compensacao, ferias, subFerias, propFerias, propSubFerias, natal, formacao, aviso, outros } }
   */
  function calcular(e) {
    var res = MCG.novoResultado('Calculadora de despedimento e contas finais');
    res.versaoRegras = '2026.12';
    var mod = e.modalidade;
    if (!MOD[mod]) return { erro: 'Escolha a forma de cessação do contrato.' };
    res.titulo = 'Contas finais estimadas — ' + MOD[mod].toLowerCase();
    res.nomeCurto = 'despedimento e contas finais';
    var adm = D.parse(e.admissao), ces = D.parse(e.cessacao);
    if (!adm) return { erro: 'Indique a data de admissão.' };
    if (!ces) return { erro: 'Indique a data de cessação do contrato (último dia de trabalho).' };
    if (ces < adm) return { erro: 'A data de cessação não pode ser anterior à de admissão.' };
    var rb = n(e.rb), di = n(e.diuturnidades), outras = n(e.outras);
    if (!(rb > 0)) return { erro: 'Indique a retribuição base mensal.' };
    var rbd = rb + di, rm = rbd + outras;
    var rmmgP = MCG.parametros.rmmg(ces), rmmg = rmmgP.valor;
    if (rmmgP.aviso) res.alertas.push({ tipo: 'aviso', texto: rmmgP.aviso + '.' });
    var antig = D.anosEntre(adm, ces);
    var termo = mod === 'termo_certo' || mod === 'termo_incerto' || !!e.contratoTermo;

    if (mod === 'termo_certo' || mod === 'termo_incerto') {
      if (adm < MARCOS.nov2011) res.alertas.push({ tipo: 'aviso', texto: 'Contrato a termo anterior a 1/11/2011: o período até 31/10/2012 segue o regime de 3 ou 2 dias por mês (Lei n.º 69/2013, art. 6.º, n.º 1, al. a)), que esta versão não calcula. Peça a análise do caso.' });
    }

    /* 1. Compensação ou indemnização */
    var comp = 0, intervalo = null;
    if (mod === 'coletivo' || mod === 'extincao' || mod === 'inadaptacao' || mod === 'termo_certo' || mod === 'termo_incerto' || mod === 'acordo') {
      var regime = (mod === 'termo_certo' || mod === 'termo_incerto') ? 'termo' : 'sem_termo';
      var c = compensacao(adm, ces, rbd, rmmg, regime, mod === 'termo_incerto');
      c.segmentos.forEach(function (s) {
        MCG.parcela(res, { grupo: mod === 'acordo' ? 'Referência para negociar (não é devida por lei)' : 'Compensação legal', regra: s.regra, titulo: s.rotulo + ' — ' + s.dias + ' dias por ano', valor: s.valor,
          formula: MCG.eur(s.base) + ' ÷ 30 × ' + s.dias + ' dias × ' + MCG.num(s.anos, 4) + ' anos (' + D.pt(s.de) + ' a ' + D.pt(s.ate) + ')', informativa: mod === 'acordo' });
      });
      MCG.usarRegra(res, 'TR-LIMITES');
      c.notas.forEach(function (x) { res.pressupostos.push(x); });
      if (Math.abs(c.total - c.soma) > 0.004) MCG.parcela(res, { grupo: mod === 'acordo' ? 'Referência para negociar (não é devida por lei)' : 'Compensação legal', regra: 'TR-LIMITES', titulo: 'Ajuste pelos limites legais', valor: c.total - c.soma, formula: c.notas.join(' '), informativa: mod === 'acordo' });
      if (mod === 'acordo') {
        res.alertas.push({ tipo: 'info', texto: 'Na revogação por acordo, a lei não fixa compensação: o valor é negociado. Como referência, a compensação de um despedimento por extinção do posto seria de ' + MCG.eur(c.total) + '. Para ter acesso ao subsídio de desemprego, o acordo tem de enquadrar-se nos motivos e quotas previstos na lei (Decreto-Lei n.º 220/2006, art. 10.º): confirme antes de assinar.' });
        intervalo = { ref: c.total };
      } else comp = c.total;
      if (mod === 'termo_certo' || mod === 'termo_incerto') {
        if (adm < MARCOS.mai2023) {
          var tot24 = MCG.r2(Math.min(Math.min(rbd, 20 * rmmg) / 30 * 24 * antig, c.limite));
          if (tot24 > c.total) {
            // Na dúvida, a favor do trabalhador (decisão do Dr. Miguel, 21/12/2026): 24 dias por todo o contrato.
            MCG.parcela(res, { grupo: 'Compensação legal', regra: 'TR-TERMO-24', titulo: 'Acréscimo: 24 dias por ano aplicados a todo o contrato', valor: tot24 - c.total, formula: MCG.eur(Math.min(rbd, 20 * rmmg)) + ' ÷ 30 × 24 dias × ' + MCG.num(antig, 4) + ' anos = ' + MCG.eur(tot24) + ', menos ' + MCG.eur(c.total) + ' dos períodos acima', base: 'Arts. 344.º, n.º 2, e 345.º, n.º 4, CT (red. Lei n.º 13/2023): tese mais favorável ao trabalhador' });
            comp = tot24;
            res.alertas.push({ tipo: 'info', texto: 'Contrato iniciado antes de 1/5/2023: a calculadora aplica os 24 dias por ano a todo o contrato, a tese mais favorável ao trabalhador. Há quem entenda que os 24 dias só valem para o período posterior a 1/5/2023, o que daria ' + MCG.eur(c.total) + '. A questão merece análise.' });
          }
        }
        res.pressupostos.push('Não há compensação se a caducidade resultar de declaração do próprio trabalhador (art. 344.º, n.º 2).');
      }
    } else if (mod === 'ilicito' || mod === 'resolucao') {
      var anosI = mod === 'ilicito' ? Math.max(1, Math.ceil(antig - 1e-9)) : antig;
      var vals = [15, 30, 45].map(function (d) { return Math.max(rbd / 30 * d * anosI, 3 * rbd); });
      comp = vals[2]; // na dúvida, a favor do trabalhador: 45 dias (decisão do Dr. Miguel, 21/12/2026)
      intervalo = { min: vals[0], max: vals[2] };
      MCG.parcela(res, { grupo: 'Indemnização', regra: mod === 'ilicito' ? 'TR-ILICITO' : 'TR-RESOL', titulo: 'Indemnização (45 dias por ano, o máximo da escala legal)', valor: comp,
        formula: MCG.eur(rbd) + ' ÷ 30 × 45 dias × ' + MCG.num(anosI, mod === 'ilicito' ? 0 : 4) + ' anos' + (mod === 'ilicito' ? ' (ano completo ou fração)' : '') + '; o tribunal fixa entre 15 e 45 dias: ' + MCG.eur(vals[0]) + ' a ' + MCG.eur(vals[2]) + '; mínimo 3 meses = ' + MCG.eur(3 * rbd),
        base: mod === 'ilicito' ? 'Art. 391.º ' + CT : 'Art. 396.º ' + CT });
      var dTermo = D.parse(e.termoPrevisto);
      if (termo && dTermo && dTermo > ces) {
        var meses = D.anosEntre(D.addDias(ces, 1), dTermo) * 12;
        var vinc = rm * meses;
        res.alertas.push({ tipo: 'info', texto: 'Contrato a termo: a indemnização não pode ser inferior às retribuições até ao termo (cerca de ' + MCG.eur(vinc) + ', ' + MCG.num(meses, 1) + ' meses) — arts. ' + (mod === 'ilicito' ? '393.º' : '396.º, n.º 4') + '.' });
        if (vinc > comp) { comp = vinc; res.parcelas[res.parcelas.length - 1].valor = MCG.r2(vinc); res.parcelas[res.parcelas.length - 1].titulo = 'Indemnização (retribuições até ao termo, por serem superiores)'; }
      }
      if (mod === 'ilicito') res.alertas.push({ tipo: 'info', texto: 'Se o despedimento for declarado ilícito, acrescem as retribuições que deixou de receber desde o despedimento até à decisão final (art. 390.º), descontados os rendimentos que não receberia se não fosse despedido. Prazo: 60 dias para impugnar o despedimento individual (art. 387.º) e 6 meses no coletivo (art. 388.º).' });
      else res.alertas.push({ tipo: 'info', texto: 'A resolução tem de ser comunicada por escrito nos 30 dias seguintes ao conhecimento dos factos, com indicação sucinta dos factos que a justificam (art. 395.º). Pode haver direito a mais, se os danos forem superiores (art. 396.º, n.º 3).' });
    }

    /* 2. Aviso prévio */
    var avisoV = 0, avisoReq = 0, avisoDados = Math.max(0, Math.round(n(e.avisoDias)));
    if (mod === 'coletivo' || mod === 'extincao' || mod === 'inadaptacao') avisoReq = antig < 1 ? 15 : antig < 5 ? 30 : antig < 10 ? 60 : 75;
    if (mod === 'termo_incerto') { var mDur = antig * 12; avisoReq = mDur <= 6 ? 7 : mDur <= 24 ? 30 : 60; }
    if (avisoReq && e.avisoDias !== '' && e.avisoDias !== undefined && avisoDados < avisoReq) {
      avisoV = rm / 30 * (avisoReq - avisoDados);
      MCG.parcela(res, { grupo: 'Aviso prévio', regra: 'TR-AVISO', titulo: 'Aviso prévio em falta (' + (avisoReq - avisoDados) + ' de ' + avisoReq + ' dias)', valor: avisoV, formula: MCG.eur(rm) + ' ÷ 30 × ' + (avisoReq - avisoDados) + ' dias', base: mod === 'termo_incerto' ? 'Art. 345.º, n.º 3' : 'Art. 363.º, n.os 1 e 4' });
    } else if (avisoReq) res.pressupostos.push('Aviso prévio exigido: ' + avisoReq + ' dias. Se não foi respeitado, indique quantos dias de antecedência teve.');
    if (mod === 'denuncia') {
      avisoReq = termo ? (antig * 12 >= 6 ? 30 : 15) : (antig <= 2 ? 30 : 60);
      if (e.avisoDias !== '' && e.avisoDias !== undefined && avisoDados < avisoReq) {
        avisoV = -(rbd / 30 * (avisoReq - avisoDados));
        MCG.parcela(res, { grupo: 'Aviso prévio', regra: 'TR-AVISO', titulo: 'Indemnização ao empregador por aviso prévio em falta (' + (avisoReq - avisoDados) + ' dias)', valor: avisoV, formula: '− ' + MCG.eur(rbd) + ' ÷ 30 × ' + (avisoReq - avisoDados) + ' dias', base: 'Arts. 400.º e 401.º' });
      } else res.pressupostos.push('Na denúncia, o trabalhador deve avisar com ' + avisoReq + ' dias de antecedência (art. 400.º).');
    }

    /* 3. Férias, subsídios e Natal */
    var anoC = ces.getUTCFullYear(), jan1 = D.parse(anoC + '-01-01');
    var iniAno = D.max(adm, jan1);
    var diasAno = (anoC % 4 === 0 && (anoC % 100 !== 0 || anoC % 400 === 0)) ? 366 : 365;
    var p = D.diasInclusivos(iniAno, ces) / diasAno;
    var admAnterior = adm < jan1;
    var dv = Math.max(0, n(e.diasFeriasNaoGozados));
    if (!admAnterior) dv = 0;
    var fVenc = rm / 22 * dv;
    // Na dúvida, a favor do trabalhador: presume-se em falta, salvo indicação de que foi pago.
    var subPago = e.subFeriasPago === true || e.subFeriasPago === 'true';
    var sfVenc = (admAnterior && !subPago) ? rm : 0;
    var fProp = rm * p, sfProp = rm * p;
    // art. 245.º, n.º 3: cessação no ano seguinte ao da admissão ou contrato até 12 meses
    var lim245 = (anoC === adm.getUTCFullYear() + 1) || antig <= 1;
    if (lim245) {
      var maxDias = 22 * Math.min(1, antig);
      var diasTot = dv + 22 * p; // dias de férias pagos: vencidos + proporcionais
      var fator = diasTot > maxDias && diasTot > 0 ? maxDias / diasTot : 1;
      var maxSub = rm * maxDias / 22, subTot = sfVenc + sfProp;
      var fatorS = subTot > maxSub && subTot > 0 ? maxSub / subTot : 1;
      if (fator < 1 || fatorS < 1) {
        fVenc *= fator; fProp *= fator; sfVenc *= fatorS; sfProp *= fatorS;
        res.pressupostos.push('Contrato que cessa no ano seguinte ao da admissão ou com duração até 12 meses: as férias foram limitadas ao proporcional da duração do contrato (' + MCG.num(maxDias, 1) + ' dias úteis), nos termos do art. 245.º, n.º 3.');
      }
    }
    var G = 'Créditos de férias e subsídios';
    if (fVenc > 0) MCG.parcela(res, { grupo: G, regra: 'TR-FERIAS', titulo: 'Férias vencidas a 1/1/' + anoC + ' e não gozadas (' + MCG.num(dv, 0) + ' dias úteis)', valor: fVenc, formula: MCG.eur(rm) + ' ÷ 22 × ' + MCG.num(dv, 0) + ' dias', base: 'Art. 245.º, n.º 1, al. a)' });
    if (sfVenc > 0) MCG.parcela(res, { grupo: G, regra: 'TR-FERIAS', titulo: 'Subsídio de férias vencido a 1/1/' + anoC, valor: sfVenc, formula: 'Um mês: ' + MCG.eur(rm), base: 'Arts. 245.º, n.º 1, al. a), e 264.º, n.º 2' });
    MCG.parcela(res, { grupo: G, regra: 'TR-FERIAS', titulo: 'Férias proporcionais ao trabalho em ' + anoC, valor: fProp, formula: MCG.eur(rm) + ' × ' + D.diasInclusivos(iniAno, ces) + '/' + diasAno + ' dias', base: 'Art. 245.º, n.º 1, al. b)' });
    MCG.parcela(res, { grupo: G, regra: 'TR-FERIAS', titulo: 'Subsídio de férias proporcional', valor: sfProp, formula: MCG.eur(rm) + ' × ' + D.diasInclusivos(iniAno, ces) + '/' + diasAno + ' dias', base: 'Art. 245.º, n.º 1, al. b)' });
    var natal = rbd * p - n(e.natalRecebido);
    MCG.parcela(res, { grupo: G, regra: 'TR-NATAL', titulo: 'Subsídio de Natal proporcional', valor: Math.max(0, natal), formula: MCG.eur(rbd) + ' × ' + D.diasInclusivos(iniAno, ces) + '/' + diasAno + ' dias' + (n(e.natalRecebido) ? ' − ' + MCG.eur(n(e.natalRecebido)) + ' já recebidos em duodécimos' : ''), base: 'Art. 263.º, n.º 2, al. b)' });
    res.pressupostos.push('Retribuição de férias e subsídio de férias calculados com a retribuição base, diuturnidades e outras prestações regulares (' + MCG.eur(rm) + '); subsídio de Natal e compensação com a retribuição base e diuturnidades (' + MCG.eur(rbd) + ').');
    if (admAnterior && !subPago) res.pressupostos.push('Considerou-se que o subsídio de férias vencido em 1/1/' + anoC + ' ainda não foi pago. Se já o recebeu, assinale-o no passo 3.');

    /* 4. Formação */
    var hf = n(e.horasFormacao), hs = n(e.horasSemanais) || 40, form = 0;
    if (hf > 0) {
      var rh = rm * 12 / (52 * hs);
      form = rh * hf;
      MCG.parcela(res, { grupo: 'Outros créditos', regra: 'TR-FORM', titulo: 'Horas de formação não proporcionadas (' + MCG.num(hf, 0) + ' h)', valor: form, formula: '(' + MCG.eur(rm) + ' × 12) ÷ (52 × ' + MCG.num(hs, 0) + ' h) = ' + MCG.eur(rh) + '/h × ' + MCG.num(hf, 0) + ' h', base: 'Art. 134.º (mínimo de 40 horas por ano, art. 131.º, n.º 2)' });
    }
    var oc = n(e.outrosCreditos);
    if (oc > 0) MCG.parcela(res, { grupo: 'Outros créditos', titulo: 'Outros créditos indicados (salários, horas extra, etc.)', valor: oc, formula: 'Valor indicado por si' });

    /* Totais */
    var total = 0;
    res.parcelas.forEach(function (x) { if (!x.informativa) total += x.valor; });
    total = MCG.r2(total);
    if (mod === 'ilicito' || mod === 'resolucao') res.kpis.push({ titulo: 'Indemnização (15 a 45 dias)', valor: comp, nota: MCG.eur(intervalo.min) + ' a ' + MCG.eur(Math.max(intervalo.max, comp)) });
    else if (mod === 'acordo') res.kpis.push({ titulo: 'Referência para negociar', valor: intervalo.ref, nota: 'não é devida por lei' });
    else if (mod !== 'denuncia') res.kpis.push({ titulo: 'Compensação legal', valor: comp });
    res.kpis.push({ titulo: 'Férias, subsídios e Natal', valor: MCG.r2(fVenc + sfVenc + fProp + sfProp + Math.max(0, natal)) });
    if (avisoV) res.kpis.push({ titulo: avisoV < 0 ? 'Desconto por aviso em falta' : 'Aviso prévio em falta', valor: avisoV });
    res.kpis.push({ titulo: 'Total estimado a receber', valor: total, total: true });
    res.total = total;

    /* 5. Conferência do recibo final */
    var rec = e.recibo || {}, temRecibo = Object.keys(rec).some(function (k) { return n(rec[k]) > 0; });
    if (temRecibo) {
      var mapa = [
        ['Compensação / indemnização', comp, rec.compensacao],
        ['Férias vencidas e não gozadas', fVenc, rec.ferias],
        ['Subsídio de férias vencido', sfVenc, rec.subFerias],
        ['Férias proporcionais', fProp, rec.propFerias],
        ['Subsídio de férias proporcional', sfProp, rec.propSubFerias],
        ['Subsídio de Natal', Math.max(0, natal), rec.natal],
        ['Formação', form, rec.formacao],
        ['Aviso prévio', Math.max(0, avisoV), rec.aviso]
      ];
      var linhas = [], difTot = 0;
      mapa.forEach(function (m) {
        if (m[2] === '' || m[2] === undefined || m[2] === null) return; // parcela não indicada no recibo
        var pago = n(m[2]), dif = MCG.r2(m[1] - pago);
        if (!m[1] && !pago) return;
        difTot += dif;
        linhas.push('<tr' + (dif > 1 ? ' class="falta"' : '') + '><td>' + MCG.esc(m[0]) + '</td><td>' + MCG.eur(m[1]) + '</td><td>' + MCG.eur(pago) + '</td><td>' + (dif > 1 ? MCG.eur(dif) : dif < -1 ? '+' + MCG.eur(-dif) : 'ok') + '</td></tr>');
      });
      res.conferencia = { html: '<h3 class="rel-h">Conferência do recibo final</h3><div class="tablewrap"><table class="rel-tab conf"><thead><tr><th>Parcela</th><th>Calculado</th><th>No recibo</th><th>Em falta</th></tr></thead><tbody>' + linhas.join('') + '<tr class="tot"><td>Total</td><td></td><td></td><td>' + MCG.eur(Math.max(0, difTot)) + '</td></tr></tbody></table></div>', diferenca: MCG.r2(difTot) };
      if (difTot > 1) {
        res.alertas.unshift({ tipo: 'aviso', texto: 'O recibo final parece ficar ' + MCG.eur(difTot) + ' abaixo do cálculo. Antes de assinar qualquer declaração de quitação, peça a discriminação das parcelas. Veja a conferência abaixo.' });
        res.kpis.push({ titulo: 'Diferença face ao recibo', valor: difTot });
      }
    }

    /* Entradas */
    res.entradas.push(['Forma de cessação', MOD[mod]]);
    res.entradas.push(['Admissão', D.pt(adm)]);
    res.entradas.push(['Cessação', D.pt(ces)]);
    res.entradas.push(['Antiguidade', MCG.num(antig, 2) + ' anos']);
    res.entradas.push(['Retribuição base + diuturnidades', MCG.eur(rb) + ' + ' + MCG.eur(di)]);
    if (outras) res.entradas.push(['Outras prestações regulares', MCG.eur(outras)]);
    res.entradas.push(['RMMG na data da cessação', MCG.eur(rmmg) + ' (' + rmmgP.fonte + ')']);

    res.limitacoes.push('Não considera regras de convenções coletivas ou do contrato que sejam mais favoráveis, nem descontos de IRS e Segurança Social.');
    res.limitacoes.push('Não calcula retribuições em atraso, trabalho suplementar ou noturno, nem juros de mora: pode indicá-los em "outros créditos".');
    res.limitacoes.push('As férias vencidas presumem 22 dias úteis anuais; no ano da admissão a lei prevê 2 dias por mês até 20 (art. 239.º).');
    if (mod !== 'denuncia' && mod !== 'acordo') res.limitacoes.push('O recebimento da totalidade da compensação faz presumir a aceitação do despedimento; para o contestar, a compensação tem de ser devolvida (art. 366.º, n.os 4 e 5).');
    return res;
  }

  MCG.regras.despedimento = { calcular: calcular, segmentos: segmentos, compensacao: compensacao, MODALIDADES: MOD };
})(typeof globalThis !== 'undefined' ? globalThis : this);
