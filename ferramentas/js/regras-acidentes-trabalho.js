/*
 * MCG Legal Tools — Acidentes de trabalho (regime da Lei n.º 98/2009, de 4 de setembro)
 * Aplica-se a acidentes ocorridos a partir de 1 de janeiro de 2010.
 */
(function (root) {
  'use strict';
  var MCG = root.MCG;
  var D = MCG.data;
  var LAT = 'Lei n.º 98/2009';
  var INICIO = '2010-01-01';

  // Regras validadas pelo Dr. Miguel Costa Gomes a 21/12/2026 (incluindo o critério da IPATH e os 24 dias só desde 1/5/2023).
  var VALIDADA = { por: 'Miguel Costa Gomes, advogado', data: '2026-12-21' };
  MCG.registarRegras([
    { id: 'AT-RET', titulo: 'Retribuição anual de referência', norma: 'art. 71.º, n.os 1 a 3, ' + LAT, formula: '12 × retribuição mensal regular + subsídio de férias + subsídio de Natal + outras prestações anuais regulares', vigenciaInicio: INICIO, validacao: VALIDADA },
    { id: 'AT-ITA', titulo: 'Incapacidade temporária absoluta', norma: 'art. 48.º, n.º 3, al. d), e art. 50.º, n.º 1, ' + LAT, formula: 'RA ÷ 365 × 70% por dia nos primeiros 12 meses; 75% a partir daí', vigenciaInicio: INICIO, validacao: VALIDADA },
    { id: 'AT-ITP', titulo: 'Incapacidade temporária parcial', norma: 'art. 48.º, n.º 3, al. e), ' + LAT, formula: 'RA ÷ 365 × 70% × coeficiente de incapacidade, por dia', vigenciaInicio: INICIO, validacao: VALIDADA },
    { id: 'AT-IPP', titulo: 'Pensão por incapacidade permanente parcial', norma: 'art. 48.º, n.º 3, al. c), ' + LAT, formula: 'RA × 70% × coeficiente de incapacidade (pensão anual, paga em 14 prestações)', vigenciaInicio: INICIO, validacao: VALIDADA },
    { id: 'AT-IPATH', titulo: 'Pensão por incapacidade permanente absoluta para o trabalho habitual', norma: 'art. 48.º, n.º 3, al. b), ' + LAT, formula: 'Entre 50% e 70% de RA; critério usado (na dúvida, a favor do trabalhador): 70% de RA (100% no caso do art. 18.º)', vigenciaInicio: INICIO, validacao: VALIDADA },
    { id: 'AT-IPA', titulo: 'Pensão por incapacidade permanente absoluta para todo e qualquer trabalho', norma: 'art. 48.º, n.º 3, al. a), ' + LAT, formula: 'RA × 80% + 10% de RA por pessoa a cargo, até 100% de RA', vigenciaInicio: INICIO, validacao: VALIDADA },
    { id: 'AT-SEIP', titulo: 'Subsídio por situação de elevada incapacidade permanente', norma: 'art. 67.º, ' + LAT, formula: 'IPA: 12 × 1,1 IAS; IPATH: 70% a 100% de 12 × 1,1 IAS (critério usado: 100%); IPP ≥ 70%: 12 × 1,1 IAS × grau (IAS da data do acidente)', vigenciaInicio: INICIO, validacao: VALIDADA },
    { id: 'AT-REM', titulo: 'Remição da pensão', norma: 'arts. 75.º e 76.º, ' + LAT + '; Portaria n.º 11/2000', formula: 'Obrigatória se IPP < 30% e pensão ≤ 6 × RMMG (do dia seguinte à alta). Capital = pensão anual × coeficiente da idade', vigenciaInicio: INICIO, validacao: VALIDADA },
    { id: 'AT-RESP', titulo: 'Repartição entre seguradora e empregador', norma: 'art. 79.º, n.os 4 e 5, ' + LAT, formula: 'Seguradora responde na proporção da retribuição declarada ÷ retribuição real; o empregador pela diferença', vigenciaInicio: INICIO, validacao: VALIDADA },
    { id: 'AT-MORTE', titulo: 'Pensões por morte', norma: 'arts. 59.º a 61.º, ' + LAT, formula: 'Cônjuge/unido de facto 30% (40% após idade da reforma ou deficiência); filhos 20%/40%/50% (dobro se órfãos de pai e mãe, até 80%); ascendentes 10% cada, até 30%', vigenciaInicio: INICIO, validacao: VALIDADA },
    { id: 'AT-SMORTE', titulo: 'Subsídio por morte e despesas de funeral', norma: 'arts. 65.º e 66.º, ' + LAT, formula: 'Subsídio por morte: 12 × 1,1 IAS. Funeral: despesas até 4 × 1,1 IAS (dobro se houver trasladação)', vigenciaInicio: INICIO, validacao: VALIDADA },
    { id: 'AT-ART18', titulo: 'Agravamento por atuação culposa ou falta de segurança', norma: 'art. 18.º, n.º 4, ' + LAT, formula: 'IPA, ITA e morte: 100% de RA; IPATH: 70% a 100%; incapacidades parciais: RA × coeficiente', vigenciaInicio: INICIO, validacao: VALIDADA }
  ]);

  function n(v) { v = (typeof v === 'string') ? v.replace(',', '.') : v; v = parseFloat(v); return isNaN(v) ? 0 : v; }
  function coef(v) { v = n(v); return v > 1 ? v / 100 : v; } // aceita 15 ou 0,15

  /*
   * e (entradas):
   *  dataAcidente, dataNascimento, dataAlta (AAAA-MM-DD)
   *  salarioBase, outrasMensais, refeicaoMensal, incluirRefeicao, subsidioFerias, subsidioNatal, outrasAnuais
   *  retribuicaoDeclaradaAnual (opcional)
   *  diasITA, itp: [{dias, coef}]
   *  tipo: 'nenhuma' | 'IPP' | 'IPATH' | 'IPA' | 'morte'
   *  coefIPP, pessoasACargo, bonificacao ('auto' | 'sim' | 'nao'), culpa (bool)
   *  morte: { conjuge: 'nao'|'30'|'40', filhos, orfaos (bool), ascendentes, funeral, trasladacao (bool) }
   *  recebidoIT (opcional)
   */
  function calcular(e) {
    var res = MCG.novoResultado('Calculadora de acidentes de trabalho');
    res.versaoRegras = '2026.12';
    res.titulo = 'Estimativa das prestações do acidente de trabalho';
    res.nomeCurto = 'acidentes de trabalho';
    var dAc = D.parse(e.dataAcidente);
    if (!dAc) return { erro: 'Indique a data do acidente.' };
    if (dAc < D.parse(INICIO)) return { erro: 'Para acidentes anteriores a 1 de janeiro de 2010 aplica-se a Lei n.º 100/97, que esta calculadora não trata. Peça uma análise do seu caso.' };
    if (dAc > D.hoje()) return { erro: 'A data do acidente não pode ser futura.' };
    var dNasc = D.parse(e.dataNascimento), dAlta = D.parse(e.dataAlta);
    if (dAlta && dAlta < dAc) return { erro: 'A data da alta não pode ser anterior à do acidente.' };
    var tipo = e.tipo || 'nenhuma';
    var culpa = !!e.culpa;
    if (culpa) MCG.usarRegra(res, 'AT-ART18');

    /* 1. Retribuição anual */
    var mensal = n(e.salarioBase) + n(e.outrasMensais) + (e.incluirRefeicao ? n(e.refeicaoMensal) : 0);
    if (!(n(e.salarioBase) > 0)) return { erro: 'Indique o salário base mensal.' };
    var sf = (e.subsidioFerias === '' || e.subsidioFerias === undefined) ? n(e.salarioBase) : n(e.subsidioFerias);
    var sn = (e.subsidioNatal === '' || e.subsidioNatal === undefined) ? n(e.salarioBase) : n(e.subsidioNatal);
    var RA = MCG.r2(12 * mensal + sf + sn + n(e.outrasAnuais));
    var RD = RA / 365;
    MCG.parcela(res, { grupo: 'Retribuição', regra: 'AT-RET', titulo: 'Retribuição anual (RA)', valor: RA, formula: '12 × ' + MCG.eur(mensal) + ' + subsídio de férias ' + MCG.eur(sf) + ' + subsídio de Natal ' + MCG.eur(sn) + (n(e.outrasAnuais) ? ' + ' + MCG.eur(n(e.outrasAnuais)) : ''), base: 'Art. 71.º da ' + LAT, informativa: true });
    res.pressupostos.push('Retribuição diária de referência: RA ÷ 365 = ' + MCG.eur(RD) + '.');
    if (e.incluirRefeicao && n(e.refeicaoMensal)) res.pressupostos.push('O subsídio de refeição foi incluído na retribuição por ser pago com regularidade (entendimento maioritário dos tribunais, a confirmar no caso concreto).');
    var rmmgAc = MCG.parametros.rmmg(dAc), iasAc = MCG.parametros.ias(dAc);
    if (mensal < rmmgAc.valor) res.alertas.push({ tipo: 'aviso', texto: 'A retribuição mensal indicada é inferior ao salário mínimo em vigor à data do acidente (' + MCG.eur(rmmgAc.valor) + '). A retribuição não pode ser inferior à que resulta da lei ou da convenção coletiva (art. 71.º, n.º 11). Se trabalha a tempo parcial, o cálculo faz-se com a retribuição de tempo inteiro (n.º 9).' });

    /* 2. Incapacidades temporárias */
    var totIT = 0, fT = culpa ? 1 : null;
    var dITA = Math.max(0, Math.round(n(e.diasITA)));
    if (dITA > 0) {
      var d1 = Math.min(dITA, 365), d2 = dITA - d1;
      var v = culpa ? RD * dITA : RD * 0.70 * d1 + RD * 0.75 * d2;
      totIT += MCG.r2(v);
      MCG.parcela(res, { grupo: 'Incapacidade temporária', regra: 'AT-ITA', titulo: 'Incapacidade temporária absoluta (' + dITA + ' dias)', valor: v,
        formula: culpa ? MCG.eur(RD) + ' × 100% × ' + dITA + ' dias (agravamento do art. 18.º)' : MCG.eur(RD) + ' × 70% × ' + d1 + ' dias' + (d2 ? ' + ' + MCG.eur(RD) + ' × 75% × ' + d2 + ' dias' : ''),
        base: culpa ? 'Art. 18.º, n.º 4, al. a)' : 'Art. 48.º, n.º 3, al. d)' });
    }
    (e.itp || []).forEach(function (p, i) {
      var dias = Math.max(0, Math.round(n(p.dias))), c = coef(p.coef);
      if (!dias || !c) return;
      var v = culpa ? RD * c * dias : RD * 0.70 * c * dias;
      totIT += MCG.r2(v);
      MCG.parcela(res, { grupo: 'Incapacidade temporária', regra: 'AT-ITP', titulo: 'Incapacidade temporária parcial de ' + MCG.pct(c, 1) + ' (' + dias + ' dias)', valor: v,
        formula: MCG.eur(RD) + (culpa ? '' : ' × 70%') + ' × ' + MCG.pct(c, 1) + ' × ' + dias + ' dias', base: culpa ? 'Art. 18.º, n.º 4, al. c)' : 'Art. 48.º, n.º 3, al. e)' });
    });
    if (dITA + (e.itp || []).length && dITA > 30) res.pressupostos.push('Nas incapacidades temporárias superiores a 30 dias são devidos os proporcionais dos subsídios de férias e de Natal (art. 50.º, n.º 3); ficam abrangidos porque a retribuição anual já os inclui.');

    /* 3. Incapacidade permanente */
    var pensao = 0, cIPP = 0, seip = 0;
    if (tipo === 'IPP') {
      cIPP = coef(e.coefIPP);
      if (!cIPP) return { erro: 'Indique o coeficiente de incapacidade permanente parcial (ex.: 10 para 10%).' };
      // Na dúvida, a favor do trabalhador: bonificação aplicada por defeito a partir dos 50 anos (decisão do Dr. Miguel, 21/12/2026).
      var idadeBon = dNasc ? D.idade(dNasc, dAlta || dAc) : null;
      var bon = e.bonificacao === true || e.bonificacao === 'sim' || ((e.bonificacao === undefined || e.bonificacao === '' || e.bonificacao === 'auto') && idadeBon !== null && idadeBon >= 50);
      if (bon) { cIPP = Math.min(1, cIPP * 1.5); res.pressupostos.push('Aplicado o fator de bonificação 1,5 da Tabela Nacional de Incapacidades (instrução geral 5.ª, al. a))' + (e.bonificacao === true || e.bonificacao === 'sim' ? '' : ', por o sinistrado ter 50 ou mais anos') + '. Depende de decisão médica ou judicial.'); }
      pensao = culpa ? RA * cIPP : RA * 0.70 * cIPP;
      MCG.parcela(res, { grupo: 'Incapacidade permanente', regra: 'AT-IPP', titulo: 'Pensão anual por incapacidade permanente parcial de ' + MCG.pct(cIPP, 2), valor: pensao,
        formula: MCG.eur(RA) + (culpa ? '' : ' × 70%') + ' × ' + MCG.pct(cIPP, 2) + ' = ' + MCG.eur(pensao / 14) + ' × 14 prestações', base: culpa ? 'Art. 18.º, n.º 4, al. c)' : 'Art. 48.º, n.º 3, al. c), e art. 72.º' });
      if (cIPP >= 0.70) seip = 12 * 1.1 * iasAc.valor * cIPP;
    } else if (tipo === 'IPATH') {
      // Na dúvida, a favor do trabalhador: máximo da escala legal (decisão do Dr. Miguel, 21/12/2026).
      var fator = culpa ? 1 : 0.70;
      pensao = RA * fator;
      MCG.parcela(res, { grupo: 'Incapacidade permanente', regra: 'AT-IPATH', titulo: 'Pensão anual por incapacidade absoluta para o trabalho habitual', valor: pensao,
        formula: MCG.eur(RA) + ' × ' + MCG.pct(fator, 0) + (culpa ? ' (máximo da escala de 70% a 100%)' : ' (máximo da escala de 50% a 70%)'), base: culpa ? 'Art. 18.º, n.º 4, al. b)' : 'Art. 48.º, n.º 3, al. b)' });
      res.pressupostos.push('IPATH: a lei fixa a pensão entre ' + (culpa ? '70% e 100%' : '50% e 70%') + ' da retribuição, conforme a capacidade que resta para outra profissão. Usou-se o máximo da escala, o mais favorável ao trabalhador; o tribunal pode fixar uma percentagem menor.');
      seip = 12 * 1.1 * iasAc.valor;
    } else if (tipo === 'IPA') {
      var pac = Math.max(0, Math.round(n(e.pessoasACargo)));
      var f2 = culpa ? 1 : Math.min(1, 0.80 + 0.10 * pac);
      pensao = RA * f2;
      MCG.parcela(res, { grupo: 'Incapacidade permanente', regra: 'AT-IPA', titulo: 'Pensão anual por incapacidade absoluta para todo e qualquer trabalho', valor: pensao,
        formula: culpa ? MCG.eur(RA) + ' × 100%' : MCG.eur(RA) + ' × (80% + 10% × ' + pac + ' pessoa(s) a cargo) = ' + MCG.pct(f2, 0), base: culpa ? 'Art. 18.º, n.º 4, al. a)' : 'Art. 48.º, n.º 3, al. a)' });
      seip = 12 * 1.1 * iasAc.valor;
      res.alertas.push({ tipo: 'info', texto: 'Se precisar de assistência permanente de terceira pessoa, acresce uma prestação suplementar mensal até 1,1 IAS (' + MCG.eur(1.1 * MCG.parametros.ias(D.hoje()).valor) + ' em ' + D.hoje().getUTCFullYear() + '), nos termos dos arts. 53.º e 54.º.' });
    }
    if (seip > 0) {
      MCG.parcela(res, { grupo: 'Incapacidade permanente', regra: 'AT-SEIP', titulo: 'Subsídio por elevada incapacidade permanente (pago uma vez)', valor: seip,
        formula: tipo === 'IPATH' ? '12 × 1,1 × IAS ' + MCG.eur(iasAc.valor) + ' × ' + '100%' + ' (lei: entre 70% e 100%)' : '12 × 1,1 × IAS ' + MCG.eur(iasAc.valor) + (tipo === 'IPP' ? ' × ' + MCG.pct(cIPP, 2) : ''),
        base: 'Art. 67.º (IAS de ' + iasAc.desde.slice(0, 4) + ', em vigor à data do acidente)' });
    }

    /* 4. Remição */
    var capital = 0, remicao = null;
    if (tipo === 'IPP' && pensao > 0) {
      var dRef = dAlta ? D.addDias(dAlta, 1) : null;
      var rm = MCG.parametros.rmmg(dRef || D.hoje());
      if (rm.aviso) res.alertas.push({ tipo: 'aviso', texto: rm.aviso + '.' });
      var limite = 6 * rm.valor;
      var idade = (dNasc && dRef) ? D.idadeAniversarioMaisProximo(dNasc, dRef) : null;
      var fatorRem = idade !== null ? MCG.tabelaRemicao.coeficiente(idade) : null;
      MCG.usarRegra(res, 'AT-REM');
      if (cIPP < 0.30 && pensao <= limite) {
        remicao = 'obrigatoria';
        if (fatorRem) {
          capital = pensao * fatorRem;
          MCG.parcela(res, { grupo: 'Remição', regra: 'AT-REM', titulo: 'Capital de remição (obrigatória)', valor: capital,
            formula: MCG.eur(pensao) + ' × ' + MCG.num(fatorRem, 3) + ' (coeficiente para ' + idade + ' anos)', base: 'Art. 75.º, n.º 1; Portaria n.º 11/2000. Limite: pensão ≤ 6 × RMMG = ' + MCG.eur(limite) });
        } else res.alertas.push({ tipo: 'aviso', texto: 'A pensão é obrigatoriamente remida (IPP inferior a 30% e pensão até ' + MCG.eur(limite) + '). Indique a data de nascimento e a data da alta para calcular o capital.' });
      } else if (cIPP < 0.30) {
        remicao = 'nao';
        res.pressupostos.push('A pensão excede 6 × RMMG (' + MCG.eur(limite) + '), pelo que não é obrigatoriamente remida: é paga como pensão vitalícia.');
      } else {
        remicao = 'parcial';
        var p30 = RA * 0.70 * 0.30;
        var remivel = Math.min(Math.max(0, pensao - limite), p30);
        if (remivel > 0 && fatorRem) {
          res.alertas.push({ tipo: 'info', texto: 'Com incapacidade igual ou superior a 30%, pode pedir a remição parcial: até ' + MCG.eur(remivel) + ' de pensão anual, o que daria um capital de cerca de ' + MCG.eur(remivel * fatorRem) + ' (coeficiente ' + MCG.num(fatorRem, 3) + ', ' + idade + ' anos), ficando uma pensão de ' + MCG.eur(pensao - remivel) + ' por ano (art. 75.º, n.º 2).' });
        } else res.pressupostos.push('Com incapacidade igual ou superior a 30%, a remição só é possível a pedido e se a pensão que sobra não for inferior a 6 × RMMG (art. 75.º, n.º 2).');
      }
      if (idade !== null) res.pressupostos.push('Idade para a remição: ' + idade + ' anos (aniversário mais próximo do dia seguinte ao da alta, ' + D.pt(dRef) + ').');
    }

    /* 5. Morte */
    var pensoesMorte = 0;
    if (tipo === 'morte') {
      var m = e.morte || {};
      var base = culpa ? RA : RA; // no art. 18.º a pensão total é 100% de RA, repartida nas mesmas proporções
      var partes = [];
      if (m.conjuge === '30' || m.conjuge === '40') partes.push({ t: 'Cônjuge ou unido(a) de facto', p: m.conjuge === '40' ? 0.40 : 0.30 });
      var nf = Math.max(0, Math.round(n(m.filhos)));
      if (nf > 0) { var pf = nf === 1 ? 0.20 : nf === 2 ? 0.40 : 0.50; if (m.orfaos) pf = Math.min(0.80, pf * 2); partes.push({ t: 'Filhos (' + nf + ')' + (m.orfaos ? ', órfãos de pai e mãe' : ''), p: pf }); }
      var na = Math.max(0, Math.round(n(m.ascendentes)));
      if (na > 0) {
        var pa = partes.length ? Math.min(0.30, 0.10 * na) : Math.min(0.80, 0.15 * na);
        partes.push({ t: 'Ascendentes / outros parentes sucessíveis (' + na + ')', p: pa });
        if (!partes.slice(0, -1).length) res.pressupostos.push('Sem cônjuge nem filhos com direito, cada ascendente recebe 15% (20% após a idade da reforma ou com deficiência), até 80% no total (art. 61.º, n.os 2 e 3). Usou-se 15%.');
      }
      var somaP = partes.reduce(function (s, x) { return s + x.p; }, 0);
      partes.forEach(function (x) {
        var perc = culpa ? x.p / somaP : x.p;
        var v = base * perc;
        pensoesMorte += v;
        MCG.parcela(res, { grupo: 'Prestações por morte', regra: culpa ? 'AT-ART18' : 'AT-MORTE', titulo: 'Pensão anual — ' + x.t, valor: v,
          formula: MCG.eur(RA) + ' × ' + MCG.pct(perc, 2) + (culpa ? ' (100% de RA repartido nas proporções legais)' : ''), base: culpa ? 'Art. 18.º, n.os 4 e 5' : 'Arts. 59.º a 61.º' });
      });
      if (!partes.length) res.alertas.push({ tipo: 'aviso', texto: 'Indique os beneficiários (cônjuge, filhos ou ascendentes) para calcular as pensões por morte.' });
      var iasM = iasAc.valor;
      if (partes.length && (m.conjuge === '30' || m.conjuge === '40' || nf > 0)) {
        MCG.parcela(res, { grupo: 'Prestações por morte', regra: 'AT-SMORTE', titulo: 'Subsídio por morte (pago uma vez)', valor: 12 * 1.1 * iasM, formula: '12 × 1,1 × IAS ' + MCG.eur(iasM), base: 'Art. 65.º (metade ao cônjuge e metade aos filhos, ou por inteiro a quem concorrer sozinho)' });
      }
      var fun = n(m.funeral);
      if (fun > 0) {
        var limF = 4 * 1.1 * iasM * (m.trasladacao ? 2 : 1);
        MCG.parcela(res, { grupo: 'Prestações por morte', regra: 'AT-SMORTE', titulo: 'Subsídio por despesas de funeral', valor: Math.min(fun, limF), formula: 'Despesas ' + MCG.eur(fun) + ', com o limite de ' + MCG.eur(limF) + (m.trasladacao ? ' (dobro por trasladação)' : ''), base: 'Art. 66.º (requerer no prazo de um ano)' });
      }
    }

    /* 6. Responsabilidade seguradora / empregador */
    var declarada = n(e.retribuicaoDeclaradaAnual);
    if (declarada > 0 && declarada < RA) {
      var q = declarada / RA;
      MCG.usarRegra(res, 'AT-RESP');
      var anual = pensao + pensoesMorte;
      res.alertas.push({ tipo: 'aviso', texto: 'A retribuição declarada à seguradora (' + MCG.eur(declarada) + ') é inferior à real. A seguradora responde por ' + MCG.pct(q, 1) + ' das indemnizações e pensões e o empregador pelos restantes ' + MCG.pct(1 - q, 1) + (totIT + anual > 0 ? ': por ano de pensão, ' + MCG.eur(anual * q) + ' a cargo da seguradora e ' + MCG.eur(anual * (1 - q)) + ' a cargo do empregador' : '') + ' (art. 79.º, n.os 4 e 5).' });
    }

    /* 7. Comparação com o que já recebeu */
    var recebido = n(e.recebidoIT);
    if (recebido > 0 && totIT > 0) {
      var dif = totIT - recebido;
      res.alertas.push({ tipo: dif > 1 ? 'aviso' : 'info', texto: dif > 1 ? 'Recebeu ' + MCG.eur(recebido) + ' de indemnização por incapacidade temporária; o cálculo aponta para ' + MCG.eur(totIT) + '. Há uma diferença de ' + MCG.eur(dif) + ' que merece ser verificada (pode resultar da retribuição considerada pela seguradora).' : 'O valor recebido de incapacidade temporária (' + MCG.eur(recebido) + ') está em linha com o cálculo (' + MCG.eur(totIT) + ').' });
    }

    /* KPIs */
    if (totIT > 0) res.kpis.push({ titulo: 'Incapacidade temporária', valor: totIT });
    if (tipo === 'IPP' || tipo === 'IPATH' || tipo === 'IPA') {
      res.kpis.push({ titulo: 'Pensão anual', valor: pensao, nota: MCG.eur(pensao / 14) + ' × 14' });
      if (remicao === 'obrigatoria' && capital) res.kpis.push({ titulo: 'Capital de remição', valor: capital, total: true });
      if (seip) res.kpis.push({ titulo: 'Subsídio elevada incapacidade', valor: seip });
    }
    if (tipo === 'morte') res.kpis.push({ titulo: 'Pensões anuais por morte', valor: pensoesMorte, total: true });
    if (!res.kpis.length) res.kpis.push({ titulo: 'Retribuição anual', valor: RA });
    var pagoUmaVez = totIT + (remicao === 'obrigatoria' ? capital : 0) + seip;
    if (pagoUmaVez > 0 && tipo !== 'morte') res.kpis.push({ titulo: 'Valores de pagamento único', valor: pagoUmaVez, total: !(remicao === 'obrigatoria' && capital), nota: [totIT > 0 ? 'temporárias' : '', remicao === 'obrigatoria' && capital ? 'capital' : '', seip ? 'subsídio' : ''].filter(Boolean).join(' + ') });

    /* Entradas para o relatório */
    res.entradas.push(['Data do acidente', D.pt(dAc)]);
    if (dAlta) res.entradas.push(['Data da alta', D.pt(dAlta)]);
    if (dNasc) res.entradas.push(['Data de nascimento', D.pt(dNasc)]);
    res.entradas.push(['Salário base mensal', MCG.eur(n(e.salarioBase))]);
    if (n(e.outrasMensais)) res.entradas.push(['Outras prestações mensais regulares', MCG.eur(n(e.outrasMensais))]);
    if (n(e.refeicaoMensal)) res.entradas.push(['Subsídio de refeição mensal', MCG.eur(n(e.refeicaoMensal)) + (e.incluirRefeicao ? ' (incluído)' : ' (excluído)')]);
    res.entradas.push(['Subsídios de férias e de Natal', MCG.eur(sf) + ' + ' + MCG.eur(sn)]);
    if (n(e.outrasAnuais)) res.entradas.push(['Outras prestações anuais', MCG.eur(n(e.outrasAnuais))]);
    if (declarada) res.entradas.push(['Retribuição anual declarada à seguradora', MCG.eur(declarada)]);
    res.entradas.push(['Dias de incapacidade temporária absoluta', String(dITA)]);
    res.entradas.push(['Tipo de consequência', { nenhuma: 'Sem incapacidade permanente', IPP: 'Incapacidade permanente parcial', IPATH: 'Incapacidade absoluta para o trabalho habitual', IPA: 'Incapacidade absoluta para todo o trabalho', morte: 'Morte do sinistrado' }[tipo]]);
    if (culpa) res.entradas.push(['Falta de segurança / culpa do empregador', 'Sim (cenário do art. 18.º)']);

    res.pressupostos.push('Parâmetros: IAS ' + MCG.eur(iasAc.valor) + ' (' + iasAc.fonte + ') e RMMG ' + MCG.eur(rmmgAc.valor) + ' à data do acidente.');
    res.limitacoes.push('O grau de incapacidade é fixado por perícia médica (Tabela Nacional de Incapacidades) e, havendo divergência, pelo Tribunal do Trabalho: a calculadora usa o valor que indicar.');
    res.limitacoes.push('Não inclui as atualizações anuais das pensões, juros de mora, despesas de transporte e tratamento, nem a prestação suplementar por assistência de terceira pessoa.');
    if (culpa) res.limitacoes.push('No caso do art. 18.º há também direito à reparação de todos os danos patrimoniais e não patrimoniais nos termos gerais, que não são quantificados aqui.');
    else res.limitacoes.push('Se o acidente resultou de falta de condições de segurança ou de culpa do empregador, as prestações são agravadas (art. 18.º) e acrescem danos não patrimoniais: experimente o cenário na calculadora.');
    res.limitacoes.push('Prazo: o direito de ação caduca no prazo de um ano a contar da alta clínica formalmente comunicada ou da morte (art. 179.º).');
    return res;
  }

  MCG.regras.acidentesTrabalho = { calcular: calcular };
})(typeof globalThis !== 'undefined' ? globalThis : this);
