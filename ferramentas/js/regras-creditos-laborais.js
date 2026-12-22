/*
 * MCG Legal Tools — Créditos laborais (Código do Trabalho, Lei n.º 7/2009)
 * Horas extra, descanso, feriados, trabalho noturno, isenção de horário, diferenças salariais, salários em atraso,
 * férias não gozadas, formação, juros de mora e prescrição.
 * Regimes do trabalho suplementar: Lei n.º 23/2012 (desde 1/8/2012) e Lei n.º 13/2023 (desde 1/5/2023).
 * O cálculo é feito mês a mês; cada mês tem o seu salário, a sua taxa e a sua data de vencimento.
 */
(function (root) {
  'use strict';
  var MCG = root.MCG, D = MCG.data, CT = 'Código do Trabalho';

  // Validadas pelo Dr. Miguel Costa Gomes a 22/12/2026. Uma regra nova ou alterada fica com validacao: null até ele a rever.
  var VALIDADA = { por: 'Miguel Costa Gomes, advogado', data: '2026-12-22' };
  MCG.registarRegras([
    { id: 'CL-HORA', titulo: 'Valor da hora', norma: 'arts. 271.º e 262.º, n.º 1, ' + CT + '; STJ 24/05/2023, proc. 18987/21.8T8LSB.L1.S1', formula: '(retribuição base + diuturnidades) × 12 ÷ (52 × horas semanais)', vigenciaInicio: '2009-02-17', validacao: VALIDADA },
    { id: 'CL-SUP-2009', titulo: 'Trabalho suplementar até 31/7/2012', norma: 'art. 268.º, n.º 1, ' + CT + ' (redação original)', formula: 'Dia útil: +50% na 1.ª hora e +75% nas seguintes; descanso semanal e feriado: +100%', vigenciaInicio: '2009-02-17', vigenciaFim: '2012-07-31', validacao: VALIDADA },
    { id: 'CL-SUP-2012', titulo: 'Trabalho suplementar: até 100 horas por ano', norma: 'art. 268.º, n.º 1, ' + CT + ' (red. Leis n.º 23/2012 e 13/2023)', formula: 'Dia útil: +25% na 1.ª hora e +37,5% nas seguintes; descanso semanal e feriado: +50%', vigenciaInicio: '2012-08-01', validacao: VALIDADA },
    { id: 'CL-SUP-2023', titulo: 'Trabalho suplementar: acima de 100 horas por ano', norma: 'art. 268.º, n.º 2, ' + CT + ' (red. Lei n.º 13/2023)', formula: 'Dia útil: +50% na 1.ª hora e +75% nas seguintes; descanso semanal e feriado: +100%', vigenciaInicio: '2023-05-01', validacao: VALIDADA },
    { id: 'CL-DESCOMP', titulo: 'Folga compensatória não dada (descanso semanal obrigatório)', norma: 'art. 229.º, n.º 4, ' + CT + '; TRL 06/11/2024, proc. 21294/22.5T8LSB.L1-4 (compensação em dinheiro do descanso não gozado)', formula: 'Um dia normal de trabalho (100%) por cada dia de folga compensatória em falta', vigenciaInicio: '2009-02-17', validacao: VALIDADA },
    { id: 'CL-FERIADO', titulo: 'Trabalho normal em dia feriado', norma: 'art. 269.º, n.º 2, ' + CT + '; TRP 21/11/2016, proc. 1365/13.0TTPRT.P1', formula: '+50% das horas prestadas, se não houve descanso compensatório (+100% até 31/7/2012)', vigenciaInicio: '2009-02-17', validacao: VALIDADA },
    { id: 'CL-NOITE', titulo: 'Trabalho noturno', norma: 'arts. 223.º e 266.º, ' + CT, formula: '+25% do valor da hora; nas horas extra feitas à noite, +25% sobre a hora já com o acréscimo (STJ 13/07/2005, recurso 4751/04)', vigenciaInicio: '2009-02-17', validacao: VALIDADA },
    { id: 'CL-IHT', titulo: 'Isenção de horário não paga', norma: 'art. 265.º, n.º 1, ' + CT, formula: 'Mínimo de 1 hora de trabalho suplementar por dia, ou de 2 horas por semana se se mantém o período normal de trabalho', vigenciaInicio: '2009-02-17', validacao: VALIDADA },
    { id: 'CL-MEDIA', titulo: 'Média das prestações regulares nas férias e no subsídio de férias', norma: 'arts. 258.º, 261.º, n.º 3, e 264.º, ' + CT + '; STJ 14/01/2015, proc. 2330/11.7TTLSB.L1.S1, e STJ 23/06/2023, proc. 17605/21.9T8LSB.L1.S1', formula: 'Nos anos com horas extra ou noturnas em pelo menos 11 meses: soma do ano ÷ 12, uma vez nas férias e outra no subsídio de férias', vigenciaInicio: '2009-02-17', validacao: VALIDADA },
    { id: 'CL-MINIMO', titulo: 'Diferenças salariais', norma: 'arts. 273.º e 278.º, ' + CT + '; diplomas anuais da retribuição mínima; Açores: DLR n.º 8/2002/A; Madeira: diplomas regionais anuais', formula: 'Salário devido − salário pago, mês a mês, com reflexo nos subsídios de férias e de Natal', vigenciaInicio: '2009-02-17', validacao: VALIDADA },
    { id: 'CL-ATRASO', titulo: 'Retribuições em atraso', norma: 'arts. 258.º, 263.º, 264.º e 278.º, ' + CT, formula: 'Valor em dívida indicado por si', vigenciaInicio: '2009-02-17', validacao: VALIDADA },
    { id: 'CL-FERIAS', titulo: 'Férias não gozadas de anos anteriores', norma: 'arts. 245.º, n.º 1, al. a), e 246.º, n.º 1, ' + CT + '; TRE 02/10/2025, proc. 2141/24.0T8FAR.E1', formula: 'Dia de férias = retribuição × 12 ÷ (52 × dias de trabalho por semana). Se o empregador impediu as férias: triplo, a que acresce o próprio valor dos dias quando o contrato já terminou', vigenciaInicio: '2009-02-17', validacao: VALIDADA },
    { id: 'CL-FORM', titulo: 'Formação não dada, na cessação do contrato', norma: 'arts. 131.º, n.º 2, 132.º, n.os 1 e 6, e 134.º, ' + CT + '; TRE 13/03/2025, proc. 414/24.0T8EVR.E1', formula: '40 horas por ano (35 até 2018), proporcionais no ano da admissão e no da cessação, × valor da hora; só os anos cujo crédito ainda não caducou', vigenciaInicio: '2009-02-17', validacao: VALIDADA },
    { id: 'CL-JUROS', titulo: 'Juros de mora', norma: 'arts. 323.º, n.º 2, ' + CT + ', 559.º, 805.º, n.º 2, al. a), e 806.º Código Civil; Portaria n.º 291/2003', formula: 'Valor em dívida × 4% × dias de atraso ÷ 365, desde o dia seguinte ao vencimento de cada prestação', vigenciaInicio: '2003-05-01', validacao: VALIDADA },
    { id: 'CL-PRESC', titulo: 'Prescrição e prova', norma: 'art. 337.º, n.os 1 e 2, ' + CT + '; juros: STJ 23/01/2019, proc. 4568/13.3TTLSB.L2.S1', formula: 'Um ano a partir do dia seguinte ao da cessação do contrato; horas extra e violação do direito a férias com mais de 5 anos só se provam por documento idóneo', vigenciaInicio: '2009-02-17', validacao: VALIDADA }
  ]);

  // Arredonda ao cêntimo; a margem evita que um meio cêntimo exato (ex.: 61,875) caia para baixo por erro de vírgula flutuante
  function r2(v) { return MCG.r2(v + 1e-7); }

  /* ---------- Salário mínimo por região ---------- */
  // Madeira: diplomas regionais. Antes de 2017 o acréscimo foi de 2% sobre o valor nacional.
  var MADEIRA = [
    ['2017-01-01', 570, 'DLR n.º 11/2017/M'], ['2018-01-01', 592, 'DLR n.º 5/2018/M'], ['2019-01-01', 615, 'DLR n.º 1/2019/M'],
    ['2020-01-01', 650.88, 'DLR n.º 2/2020/M'], ['2021-01-01', 682, 'DLR n.º 6/2021/M'], ['2022-01-01', 723, 'DLR n.º 5/2022/M'],
    ['2023-01-01', 785, 'DLR n.º 11/2023/M'], ['2024-01-01', 850, 'DLR n.º 3/2024/M'], ['2025-01-01', 915, 'DLR n.º 20/2024/M'],
    ['2026-01-01', 980, 'DLR n.º 1/2026/M']
  ];
  function minimo(d, regiao) {
    var c = MCG.parametros.rmmg(d);
    if (regiao === 'A') return { valor: r2(c.valor * 1.05), fonte: c.fonte + ' + 5% (Açores)', aviso: c.aviso };
    if (regiao === 'M') {
      var m = null;
      MADEIRA.forEach(function (x) { if (D.parse(x[0]) <= d) m = x; });
      if (!m) return { valor: r2(c.valor * 1.02), fonte: c.fonte + ' + 2% (Madeira)', aviso: c.aviso };
      var ult = MADEIRA[MADEIRA.length - 1];
      return { valor: m[1], fonte: m[2], aviso: m === ult && d.getUTCFullYear() > 2026 ? 'Salário mínimo da Madeira de ' + d.getUTCFullYear() + ' ainda não tabelado: foi usado o último valor conhecido (' + ult[1] + ' €)' : null };
    }
    return c;
  }

  /* ---------- Auxiliares ---------- */
  function n(v) { v = (typeof v === 'string') ? v.replace(',', '.') : v; v = parseFloat(v); return isNaN(v) || v < 0 ? 0 : v; }
  // Mês como número inteiro: ano × 12 + (mês − 1)
  function mes(s) { var m = /^(\d{4})-(\d{2})/.exec(String(s || '')); return m && +m[2] >= 1 && +m[2] <= 12 ? +m[1] * 12 + (+m[2] - 1) : null; }
  function anoDe(m) { return Math.floor(m / 12); }
  function primeiro(m) { return new Date(Date.UTC(anoDe(m), m % 12, 1)); }
  function ultimo(m) { return new Date(Date.UTC(anoDe(m), m % 12 + 1, 0)); }
  function mesPt(m) { return ('0' + (m % 12 + 1)).slice(-2) + '/' + anoDe(m); }
  function h(v) { return MCG.num(v, 2).replace(/,?0+$/, '') + ' h'; }
  function pct(v) { return MCG.num(v * 100, 1).replace(/,0$/, '') + '%'; }
  var M_AGO2012 = 2012 * 12 + 7, M_MAI2023 = 2023 * 12 + 4, M_INICIO = 2009 * 12 + 2; // março de 2009: primeiro mês completo do CT/2009

  /* Acréscimos do trabalho suplementar: [1.ª hora, horas seguintes, descanso e feriado] */
  var ALTO = [0.5, 0.75, 1], BAIXO = [0.25, 0.375, 0.5];
  /*
   * Reparte as horas do mês pelos acréscimos. 'antes' = horas suplementares já feitas no mesmo ano civil.
   * No mês em que se passam as 100 horas, a quota das primeiras 100 é gasta primeiro nas horas de menor acréscimo (a favor do trabalhador).
   */
  function repartir(m, antes, horas) {
    var out = [], resto = m >= M_MAI2023 ? Math.max(0, 100 - antes) : Infinity, base = m < M_AGO2012 ? ALTO : BAIXO;
    var regra = m < M_AGO2012 ? 'CL-SUP-2009' : 'CL-SUP-2012';
    horas.forEach(function (q, i) {
      if (!(q > 0)) return;
      var a = Math.min(q, resto), b = q - a; resto -= a;
      if (a > 1e-9) out.push({ cat: i, horas: a, acr: base[i], regra: regra });
      if (b > 1e-9) out.push({ cat: i, horas: b, acr: ALTO[i], regra: 'CL-SUP-2023' });
    });
    return out;
  }
  function juros(valor, venc, ref) { return ref > venc ? valor * 0.04 * Math.round((ref - venc) / 86400000) / 365 : 0; }

  /* Último dia do prazo de prescrição: um ano a partir do dia seguinte ao da cessação */
  function fimPrescricao(ces) { return D.addAnos(D.addDias(ces, 1), 1); }

  /*
   * e: { cessou, admissao, cessacao, regiao 'C'|'A'|'M', horas, dias, parcial, dataRef,
   *      salarios [{de, base, diut, outras}],
   *      extras [{de, ate, dias, hdia, hdesc, folgas, noite, pago}], mesFerias, media,
   *      feriados [{de, ate, horas, tipo 'normal'|'extra', pago}],
   *      noite [{de, ate, horas, pago}], noiteExc,
   *      iht [{de, ate, tipo 'dia'|'semana', pago}],
   *      diferencas (bool), devidos [{de, ate, base}],
   *      atrasos [{tipo, de, ate, valor}], ferias [{ano, dias, impediu}], formacao (bool), formDada [{ano, horas}] }
   */
  function calcular(e) {
    var res = MCG.novoResultado('Calculadora de créditos laborais');
    res.versaoRegras = '2026.12';
    res.titulo = 'Créditos laborais estimados';
    res.nomeCurto = 'créditos laborais';
    function erro(t, passo) { return { erro: t, passo: passo }; }

    /* 1. Contrato */
    var cessou = e.cessou === true || e.cessou === 'true';
    var adm = D.parse(e.admissao), ces = cessou ? D.parse(e.cessacao) : null, ref = D.parse(e.dataRef) || D.hoje();
    if (!adm) return erro('Indique a data de admissão.', 0);
    if (adm > ref) return erro('A data de admissão não pode ser posterior à data de hoje.', 0);
    if (cessou && !ces) return erro('Indique a data em que o contrato terminou.', 0);
    if (ces && ces < adm) return erro('A data em que o contrato terminou não pode ser anterior à de admissão.', 0);
    if (ces && ces > ref) return erro('A data em que o contrato terminou ainda não chegou. Se ainda trabalha na empresa, escolha «Ainda trabalho lá».', 0);
    var hs = n(e.horas), ds = n(e.dias);
    if (!(hs > 0 && hs <= 60)) return erro('Indique as horas de trabalho por semana previstas no contrato (entre 1 e 60).', 0);
    if (!(ds >= 1 && ds <= 6)) return erro('Indique os dias de trabalho por semana (entre 1 e 6).', 0);
    var fim = ces || ref, mAdm = mes(D.iso(adm)), mFim = mes(D.iso(fim)), regiao = e.regiao || 'C';

    /* 2. Retribuição em cada mês */
    var sal = (e.salarios || []).filter(function (s) { return n(s.base) > 0; }).map(function (s) { return { de: mes(s.de), base: n(s.base), diut: n(s.diut), outras: n(s.outras) }; });
    if (!sal.length) return erro('Indique a retribuição base mensal.', 1);
    if (sal.length > 1 && sal.some(function (s, i) { return i > 0 && s.de === null; })) return erro('Indique o mês a partir do qual cada salário passou a ser pago.', 1);
    for (var k = 1; k < sal.length; k++) if (sal[k].de < mAdm || sal[k].de > mFim) return erro('O salário com início em ' + mesPt(sal[k].de) + ' está fora do contrato (' + mesPt(mAdm) + ' a ' + mesPt(mFim) + '). Corrija o mês.', 1);
    sal[0].de = sal[0].de === null ? mAdm : sal[0].de;
    sal.sort(function (a, b) { return a.de - b.de; });
    for (var i = 1; i < sal.length; i++) if (sal[i].de === sal[i - 1].de) return erro('Há dois salários com início no mesmo mês (' + mesPt(sal[i].de) + '). Corrija uma das linhas.', 1);

    // Linhas com período: valida e devolve [{..., a, b}] em meses
    var problema = null;
    function periodos(lista, nome) {
      return (lista || []).map(function (l) {
        var a = mes(l.de), b = l.ate ? mes(l.ate) : a;
        if (problema) return null;
        if (a === null || b === null) problema = nome + ': indique o mês de início.';
        else if (b < a) problema = nome + ': o mês final (' + mesPt(b) + ') é anterior ao inicial (' + mesPt(a) + ').';
        else if (a < mAdm) problema = nome + ': o período começa em ' + mesPt(a) + ', antes da admissão (' + D.pt(adm) + ').';
        else if (b > mFim) problema = nome + ': o período vai até ' + mesPt(b) + ', depois ' + (cessou ? 'do fim do contrato (' + D.pt(ces) + ').' : 'do mês atual.');
        else if (a < M_INICIO) problema = nome + ': esta calculadora trata de períodos a partir de março de 2009 (Código do Trabalho de 2009). Para períodos anteriores, peça uma análise do seu caso.';
        return Object.assign({}, l, { a: a, b: b });
      }).filter(Boolean);
    }
    function preenchida(campos) { return function (l) { return campos.some(function (c) { return n(l[c]) > 0; }); }; }
    var extras = periodos((e.extras || []).filter(preenchida(['dias', 'hdia', 'hdesc', 'folgas'])), 'Horas extra/trabalho suplementar');
    var feriados = periodos((e.feriados || []).filter(preenchida(['horas'])), 'Feriados');
    var noite = periodos((e.noite || []).filter(preenchida(['horas'])), 'Trabalho noturno');
    var iht = periodos((e.iht || []).filter(function (l) { return l.de; }), 'Isenção de horário');
    var devidos = periodos((e.devidos || []).filter(preenchida(['base'])), 'Salário que devia receber');
    var atrasos = periodos((e.atrasos || []).filter(preenchida(['valor'])), 'Valores em atraso');
    if (problema) return erro(problema, 2);
    for (i = 0; i < extras.length; i++) {
      var x = extras[i];
      if ((n(x.dias) > 0) !== (n(x.hdia) > 0)) return erro('Horas extra/trabalho suplementar: indique os dias por mês e também as horas em cada dia.', 2);
      if (n(x.dias) > 27) return erro('Horas extra/trabalho suplementar: os dias úteis com horas extra não podem passar de 27 por mês.', 2);
      if (n(x.hdia) > 16) return erro('Horas extra/trabalho suplementar: indique as horas extra feitas em cada dia, e não o total do mês.', 2);
      if (n(x.hdesc) > 0 && n(x.hdesc) > 10 * 24) return erro('Horas extra/trabalho suplementar: as horas em dias de folga parecem demasiadas para um mês.', 2);
      if (n(x.folgas) > 5) return erro('Horas extra/trabalho suplementar: as folgas compensatórias em falta não podem passar de 5 por mês.', 2);
      if (n(x.folgas) > 0 && !(n(x.hdesc) > 0)) return erro('Horas extra/trabalho suplementar: para haver folga compensatória em falta, indique as horas feitas em dias de folga.', 2);
      if (n(x.noite) > n(x.dias) * n(x.hdia) + n(x.hdesc) + 1e-9) return erro('Horas extra/trabalho suplementar: as horas feitas à noite não podem ser mais do que o total das horas extra do mês.', 2);
    }
    if (noite.some(function (l) { return n(l.horas) > hs * 53 / 12 + 0.01; })) return erro('Trabalho noturno: indique só as horas do horário normal. As horas por mês não podem passar de ' + h(hs * 53 / 12) + '.', 2);

    function salarioPago(m) { var s = sal[0]; sal.forEach(function (y) { if (y.de <= m) s = y; }); return s; }
    var avisos = {};
    function rmmgMes(m) {
      var r = minimo(primeiro(m), regiao);
      if (r.aviso) avisos[r.aviso] = 1;
      return { valor: e.parcial ? r2(r.valor * Math.min(1, hs / 40)) : r.valor, fonte: r.fonte };
    }
    // Salário base devido: o maior entre o pago, o mínimo legal e o indicado por si (contrato coletivo ou contrato)
    var cacheS = {};
    function salario(m) {
      if (cacheS[m]) return cacheS[m];
      var p = salarioPago(m), min = rmmgMes(m), dev = Math.max(p.base, min.valor), origem = min.valor > p.base ? 'salário mínimo de ' + anoDe(m) : '';
      devidos.forEach(function (l) { if (m >= l.a && m <= l.b && n(l.base) > dev) { dev = n(l.base); origem = 'salário devido indicado por si'; } });
      return (cacheS[m] = { pago: p.base, devido: dev, origem: origem, rbd: dev + p.diut, rm: dev + p.diut + p.outras, hora: (dev + p.diut) * 12 / (52 * hs) });
    }

    /* Registo mês a mês: alimenta o mapa e os juros */
    var mapa = {}, movimentos = [];
    function lancar(grupo, m, venc, devido, pago, prova5) {
      var d = r2(devido), p = Math.min(d, r2(pago || 0)), falta = r2(d - p);
      var L = mapa[m] || (mapa[m] = { devido: 0, pago: 0, falta: 0, juros: 0, horas: 0 });
      var v = ces && venc > ces ? ces : venc, j = juros(falta, v, ref);
      L.devido += d; L.pago += p; L.falta += falta; L.juros += j;
      movimentos.push({ grupo: grupo, venc: v, falta: falta, juros: j, prova5: !!prova5 });
      return falta;
    }
    var totais = {};
    function parcela(grupo, p) { MCG.parcela(res, Object.assign({ grupo: grupo }, p)); if (!p.informativa) totais[grupo] = r2((totais[grupo] || 0) + p.valor); }

    /* 3. Horas extra e feriados trabalhados fora do horário */
    // Nos anos preenchidos por inteiro desconta-se agosto (mês de férias), porque nas férias não se fazem horas extra
    function semFerias(linhas) {
      var cob = {}, sai = {};
      if (e.mesFerias === false || e.mesFerias === 'false') return sai;
      linhas.forEach(function (l) { for (var m = l.a; m <= l.b; m++) (cob[anoDe(m)] = cob[anoDe(m)] || {})[m] = l.a !== l.b || cob[anoDe(m)][m] === true; });
      Object.keys(cob).forEach(function (a) { if (Object.keys(cob[a]).length === 12 && cob[a][+a * 12 + 7]) sai[+a * 12 + 7] = true; });
      return sai;
    }
    var G1 = 'Horas extra/trabalho suplementar', G2 = 'Feriados', G3 = 'Trabalho noturno', G4 = 'Isenção de horário', G5 = 'Diferenças salariais', G6 = 'Valores em atraso', G7 = 'Férias', G8 = 'Formação', G9 = 'Juros de mora';
    var foraE = semFerias(extras), foraN = semFerias(noite), porMes = {}, regular = {};
    function noMes(m) { return porMes[m] || (porMes[m] = { h: [0, 0, 0], fer: 0, ferPago: 0, folgas: 0, noite: 0, pago: 0 }); }
    extras.forEach(function (l) {
      for (var m = l.a; m <= l.b; m++) {
        if (foraE[m]) continue;
        var q = noMes(m), dd = n(l.dias), hd = n(l.hdia);
        q.h[0] += dd * Math.min(1, hd); q.h[1] += dd * Math.max(0, hd - 1); q.h[2] += n(l.hdesc);
        q.folgas += n(l.folgas); q.noite += n(l.noite); q.pago += n(l.pago);
      }
    });
    feriados.filter(function (l) { return l.tipo === 'extra'; }).forEach(function (l) {
      var k = l.b - l.a + 1;
      for (var m = l.a; m <= l.b; m++) { var q = noMes(m); q.fer += n(l.horas) / k; q.ferPago += n(l.pago) / k; }
    });
    var NOMES = ['1.ª hora em dia útil', 'horas seguintes em dia útil', 'dias de folga'], horasAno = {}, anoAgr = {};
    function agr(chave, ano) { var k = chave + ano; return anoAgr[k] || (anoAgr[k] = { chave: chave, ano: ano, linhas: {}, valor: 0, pago: 0, horas: 0, regras: {} }); }
    function linha(A, k, horas, texto, valor) { var L = A.linhas[k] || (A.linhas[k] = { horas: 0, texto: texto, valor: 0 }); L.horas += horas; L.valor += valor; }
    Object.keys(porMes).map(Number).sort(function (a, b) { return a - b; }).forEach(function (m) {
      var q = porMes[m], ano = anoDe(m), S = salario(m), antes = horasAno[ano] || 0, venc = ultimo(m);
      // o feriado fora do horário tem o mesmo acréscimo do descanso semanal e conta para as 100 horas
      var partes = repartir(m, antes, [q.h[0], q.h[1], q.h[2] + q.fer]);
      var tot = q.h[0] + q.h[1] + q.h[2], fr = q.h[2] + q.fer > 0 ? q.fer / (q.h[2] + q.fer) : 0, vE = 0, vF = 0;
      horasAno[ano] = antes + tot + q.fer;
      partes.forEach(function (p) {
        var hF = p.cat === 2 ? p.horas * fr : 0, hE = p.horas - hF, un = S.hora * (1 + p.acr);
        if (hE > 1e-9) { var A = agr(G1, ano); linha(A, p.cat + '|' + p.acr + '|' + S.hora, hE, NOMES[p.cat] + ' × ' + MCG.eur(S.hora) + ' + ' + pct(p.acr), hE * un); A.regras[p.regra] = 1; vE += hE * un; }
        if (hF > 1e-9) { var B = agr(G2 + 'x', ano); linha(B, p.acr + '|' + S.hora, hF, 'feriado fora do horário × ' + MCG.eur(S.hora) + ' + ' + pct(p.acr), hF * un); B.regras[p.regra] = 1; vF += hF * un; }
      });
      if (tot > 0) {
        var A1 = agr(G1, ano);
        if (q.noite > 0) { var bn = vE / tot * q.noite * 0.25; linha(A1, 'n|' + S.hora, q.noite, 'à noite: mais 25% sobre a hora com o acréscimo', bn); A1.regras['CL-NOITE'] = 1; vE += bn; }
        var falta = lancar(G1, m, venc, vE, q.pago, true);
        A1.horas += tot; A1.valor += falta; A1.pago += r2(vE) - falta;
        mapa[m].horas += tot;
        regular[m] = (regular[m] || 0) + r2(vE);
      }
      if (q.fer > 0) { var B1 = agr(G2 + 'x', ano), fF = lancar(G2, m, venc, vF, q.ferPago, true); B1.horas += q.fer; B1.valor += fF; B1.pago += r2(vF) - fF; mapa[m].horas += q.fer; }
      if (q.folgas > 0) {
        var vD = q.folgas * hs / ds * S.hora, C = agr(G1 + 'c', ano);
        linha(C, String(S.hora), q.folgas, 'dias × ' + h(hs / ds) + ' × ' + MCG.eur(S.hora), vD);
        C.horas += q.folgas; C.valor += lancar(G1, m, venc, vD, 0, true); C.regras['CL-DESCOMP'] = 1;
      }
    });

    /* 4. Feriados no horário normal, trabalho noturno e isenção de horário */
    feriados.filter(function (l) { return l.tipo !== 'extra'; }).forEach(function (l) {
      var k = l.b - l.a + 1;
      for (var m = l.a; m <= l.b; m++) {
        var S = salario(m), q = n(l.horas) / k, ac = m < M_AGO2012 ? 1 : 0.5, v = q * S.hora * ac, A = agr(G2, anoDe(m));
        linha(A, ac + '|' + S.hora, q, '× ' + MCG.eur(S.hora) + ' × ' + pct(ac), v);
        var f = lancar(G2, m, ultimo(m), v, n(l.pago) / k); A.horas += q; A.valor += f; A.pago += r2(v) - f; A.regras['CL-FERIADO'] = 1;
      }
    });
    var exc = e.noiteExc === true || e.noiteExc === 'true', noiteInf = 0;
    noite.forEach(function (l) {
      for (var m = l.a; m <= l.b; m++) {
        if (foraN[m]) continue;
        var S = salario(m), v = n(l.horas) * S.hora * 0.25;
        if (exc) { noiteInf += Math.max(0, r2(v) - n(l.pago)); continue; }
        var A = agr(G3, anoDe(m)); linha(A, String(S.hora), n(l.horas), '× ' + MCG.eur(S.hora) + ' × 25%', v);
        var f = lancar(G3, m, ultimo(m), v, n(l.pago)); A.horas += n(l.horas); A.valor += f; A.pago += r2(v) - f; A.regras['CL-NOITE'] = 1;
        regular[m] = (regular[m] || 0) + r2(v);
      }
    });
    function fracao(m) { // parte do mês abrangida pelo contrato
      var a = D.max(primeiro(m), adm), b = D.min(ultimo(m), fim);
      return !cessou && m === mFim ? D.diasInclusivos(a, ultimo(m)) / ultimo(m).getUTCDate() : D.diasInclusivos(a, b) / ultimo(m).getUTCDate();
    }
    var ihtAno = {};
    iht.forEach(function (l) {
      var sem = l.tipo === 'semana';
      for (var m = l.a; m <= l.b; m++) {
        var S = salario(m), ac = m < M_AGO2012 ? ALTO : BAIXO, fr = fracao(m);
        // 1 hora por dia de trabalho, ou 2 horas por semana (a 2.ª paga como hora seguinte)
        var hm = (sem ? 2 : ds) * 52 / 12 * fr, un = S.hora * (1 + (sem ? (ac[0] + ac[1]) / 2 : ac[0])), v = hm * un, A = agr(G4, anoDe(m));
        linha(A, un + '|', hm, '× ' + MCG.eur(S.hora) + ' + ' + (sem ? pct(ac[0]) + ' e ' + pct(ac[1]) : pct(ac[0])), v);
        var f = lancar(G4, m, ultimo(m), v, n(l.pago) * fr); A.horas += hm; A.valor += f; A.pago += r2(v) - f; A.regras['CL-IHT'] = 1;
        ihtAno[anoDe(m)] = (ihtAno[anoDe(m)] || 0) + f;
      }
    });

    var TIT = {}; TIT[G1] = 'Horas extra/trabalho suplementar'; TIT[G1 + 'c'] = 'Folgas compensatórias não dadas'; TIT[G2] = 'Feriados trabalhados no horário normal'; TIT[G2 + 'x'] = 'Feriados trabalhados fora do horário'; TIT[G3] = 'Trabalho noturno'; TIT[G4] = 'Isenção de horário';
    var ORD = [G1, G1 + 'c', G2, G2 + 'x', G3, G4], GRP = {}; GRP[G1] = GRP[G1 + 'c'] = G1; GRP[G2] = GRP[G2 + 'x'] = G2; GRP[G3] = G3; GRP[G4] = G4;
    var BASE = {}; BASE[G1] = 'Art. 268.º'; BASE[G1 + 'c'] = 'Art. 229.º, n.º 4'; BASE[G2] = 'Art. 269.º, n.º 2'; BASE[G2 + 'x'] = 'Art. 268.º'; BASE[G3] = 'Art. 266.º, n.º 1'; BASE[G4] = 'Art. 265.º, n.º 1';
    Object.keys(anoAgr).map(function (k) { return anoAgr[k]; }).sort(function (a, b) { return ORD.indexOf(a.chave) - ORD.indexOf(b.chave) || a.ano - b.ano; }).forEach(function (A) {
      var c = A.chave === G1 + 'c', t = Object.keys(A.linhas).map(function (k) { var L = A.linhas[k]; return (c ? MCG.num(L.horas, 2).replace(/,?0+$/, '') + ' ' : h(L.horas) + ' ') + L.texto + ' = ' + MCG.eur(L.valor); }).join('; ');
      MCG.usarRegra(res, 'CL-HORA'); Object.keys(A.regras).forEach(function (r) { MCG.usarRegra(res, r); });
      parcela(GRP[A.chave], { titulo: TIT[A.chave] + ' em ' + A.ano + ' (' + (c ? MCG.num(A.horas, 2).replace(/,?0+$/, '') + ' dias' : h(A.horas)) + ')', valor: A.valor, formula: t + (A.pago > 0.004 ? '; menos ' + MCG.eur(A.pago) + ' já pagos' : ''), base: BASE[A.chave] });
    });

    /* 5. Reflexo nas férias e no subsídio de férias */
    if (e.media !== false && e.media !== 'false') {
      var somaAno = {}, mesesAno = {};
      Object.keys(regular).forEach(function (m) { if (regular[m] > 0) { var a = anoDe(+m); somaAno[a] = (somaAno[a] || 0) + regular[m]; mesesAno[a] = (mesesAno[a] || 0) + 1; } });
      Object.keys(somaAno).forEach(function (a) {
        if (mesesAno[a] < 11) return;
        // com 12 meses preenchidos, o mês de férias já está nas horas indicadas: soma-se só o subsídio
        var vezes = mesesAno[a] === 12 ? 1 : 2, md = somaAno[a] / 12, v = r2(md * vezes), md12 = +a * 12 + 11;
        lancar(G7, Math.min(md12, mFim), ultimo(md12), v, 0);
        parcela(G7, { regra: 'CL-MEDIA', titulo: 'Média das horas extra/trabalho suplementar e do trabalho noturno ' + (vezes === 2 ? 'nas férias e no subsídio de férias' : 'no subsídio de férias') + ' de ' + a, valor: v, formula: MCG.eur(somaAno[a]) + ' no ano ÷ 12 = ' + MCG.eur(md) + (vezes === 2 ? ' × 2' : ''), base: 'Arts. 261.º, n.º 3, e 264.º' });
      });
    }
    Object.keys(ihtAno).forEach(function (a) {
      var v = r2(ihtAno[a] / 12), mm = Math.min(+a * 12 + 11, mFim); if (!v) return;
      lancar(G4, mm, ultimo(mm), v, 0);
      parcela(G4, { regra: 'CL-IHT', titulo: 'Isenção de horário no subsídio de férias de ' + a, valor: v, formula: MCG.eur(ihtAno[a]) + ' em falta no ano ÷ 12', base: 'Art. 264.º, n.º 2' });
    });

    /* 6. Diferenças salariais */
    var comDif = e.diferencas === true || e.diferencas === 'true', abaixo = null, difAno = {};
    for (var m = Math.max(mAdm, M_INICIO); m <= mFim; m++) {
      var S = salario(m), dif = S.devido - S.pago;
      if (dif < 0.005) continue;
      if (S.origem.indexOf('mínimo') >= 0 && !abaixo) abaixo = m;
      if (!comDif) continue;
      var a = anoDe(m), X = difAno[a] || (difAno[a] = { valor: 0, linhas: {}, max: 0, dez: 0 }), fr = fracao(m);
      if (!cessou && m === mFim) continue; // o mês em curso ainda não se venceu
      X.valor += lancar(G5, m, ultimo(m), dif * fr, 0);
      var kk = S.devido + '|' + S.pago, L = X.linhas[kk] || (X.linhas[kk] = { meses: 0, t: MCG.eur(S.devido) + ' (' + S.origem + ') − ' + MCG.eur(S.pago) });
      L.meses += fr;
      // subsídio de férias: diferença em vigor na época normal de férias (maio a outubro); Natal: a de dezembro
      if (m % 12 >= 4 && m % 12 <= 9) X.max = Math.max(X.max, dif);
      if (m % 12 === 11) X.dez = dif;
    }
    Object.keys(difAno).forEach(function (a) {
      var X = difAno[a], t = Object.keys(X.linhas).map(function (k) { return '(' + X.linhas[k].t + ') × ' + MCG.num(X.linhas[k].meses, 2).replace(/,?0+$/, '') + ' meses'; }).join('; ');
      if (X.valor > 0) parcela(G5, { regra: 'CL-MINIMO', titulo: 'Diferenças no salário de ' + a, valor: X.valor, formula: t, base: 'Arts. 273.º e 278.º' });
      var y = +a, ano0 = D.parse(y + '-01-01'), ano1 = D.parse(y + '-12-31');
      if (fim >= D.parse(y + '-12-15')) {
        var pr = Math.min(1, D.diasInclusivos(D.max(adm, ano0), ano1) / D.diasInclusivos(ano0, ano1));
        if (!X.dez && !cessou && mFim === y * 12 + 11) X.dez = salario(mFim).devido - salario(mFim).pago;
        if (X.dez > 0) parcela(G5, { regra: 'CL-MINIMO', titulo: 'Diferença no subsídio de Natal de ' + a, valor: lancar(G5, y * 12 + 11, D.parse(y + '-12-15'), X.dez * pr, 0), formula: MCG.eur(X.dez) + (pr < 1 ? ' × ' + MCG.num(pr, 4) + ' do ano' : ''), base: 'Art. 263.º' });
      }
      // férias gozadas no ano: só depois do ano da admissão e passada a época normal de férias (antes disso, ver as contas finais)
      if (X.max > 0 && y > adm.getUTCFullYear() && fim >= D.parse(y + '-10-31')) parcela(G5, { regra: 'CL-MINIMO', titulo: 'Diferença no subsídio de férias de ' + a, valor: lancar(G5, Math.min(y * 12 + 11, mFim), ano1, X.max, 0), formula: MCG.eur(X.max), base: 'Art. 264.º' });
    });

    /* 7. Valores em atraso */
    var TA = { salario: ['Salário', false], refeicao: ['Subsídio de refeição', false], comissoes: ['Comissões e prémios', false], ferias: ['Subsídio de férias', true], natal: ['Subsídio de Natal', true], outro: ['Outro valor em dívida', false] };
    atrasos.forEach(function (l) {
      var T = TA[l.tipo] || TA.outro, passo = T[1] ? 12 : 1, soma = 0, vezes = 0;
      for (var m = l.a; m <= l.b; m += passo) { soma += lancar(G6, m, l.tipo === 'natal' && m % 12 === 11 ? D.addDias(primeiro(m), 14) : ultimo(m), n(l.valor), 0); vezes++; }
      parcela(G6, { regra: 'CL-ATRASO', titulo: T[0] + ' em falta (' + mesPt(l.a) + (vezes > 1 ? ' a ' + mesPt(l.b) : '') + ')', valor: soma, formula: vezes > 1 ? MCG.eur(n(l.valor)) + ' × ' + vezes + (T[1] ? ' anos' : ' meses') : 'Valor indicado por si', base: l.tipo === 'natal' ? 'Art. 263.º' : l.tipo === 'ferias' ? 'Art. 264.º' : 'Arts. 258.º e 278.º' });
    });

    /* 8. Férias não gozadas de anos anteriores */
    var ferPend = false;
    for (i = 0; i < (e.ferias || []).length; i++) {
      var F = e.ferias[i], fa = parseInt(F.ano, 10), fd = n(F.dias);
      if (!fd) continue;
      if (!fa || fa < adm.getUTCFullYear() || fa > fim.getUTCFullYear()) return erro('Férias: o ano indicado tem de estar entre a admissão e ' + (cessou ? 'o fim do contrato.' : 'o ano atual.'), 2);
      if (fa < 2009) return erro('Férias: esta calculadora trata de anos a partir de 2009.', 2);
      if (fd > 30) return erro('Férias: os dias por gozar num ano não podem passar de 30. O normal são 22 dias úteis.', 2);
      if (e.ferias.filter(function (z) { return parseInt(z.ano, 10) === fa && n(z.dias) > 0; }).length > 1) return erro('Férias: há duas linhas para o ano de ' + fa + '. Junte os dias numa só linha.', 2);
      var imp = F.impediu === true || F.impediu === 'true', mF = Math.min(fa * 12 + 11, mFim), dia = salario(mF).rm * 12 / (52 * ds), un1 = r2(dia * fd);
      var fo = MCG.eur(salario(mF).rm) + ' × 12 ÷ (52 × ' + MCG.num(ds, 1).replace(/,0$/, '') + ') = ' + MCG.eur(dia) + ' por dia × ' + MCG.num(fd, 1).replace(/,0$/, '') + ' dias';
      var limite = D.parse((fa + 1) + '-04-30'); // até quando as férias ainda podiam ser gozadas
      if (imp && limite < fim) parcela(G7, { regra: 'CL-FERIAS', titulo: 'Férias de ' + fa + ' impedidas pelo empregador: triplo', valor: lancar(G7, mF, limite, r2(un1 * 3), 0, true), formula: fo + ' = ' + MCG.eur(un1) + ' × 3', base: 'Art. 246.º, n.º 1' });
      else if (imp && cessou) parcela(G7, { regra: 'CL-FERIAS', titulo: 'Férias de ' + fa + ' impedidas pelo empregador: triplo', valor: lancar(G7, mF, ces, r2(un1 * 3), 0, true), formula: fo + ' = ' + MCG.eur(un1) + ' × 3', base: 'Art. 246.º, n.º 1' });
      if (cessou) parcela(G7, { regra: 'CL-FERIAS', titulo: 'Férias de ' + fa + ' não gozadas: valor dos dias', valor: lancar(G7, mF, ces, un1, 0), formula: fo, base: 'Art. 245.º, n.º 1, al. a)' });
      else if (!imp || limite >= fim) { ferPend = true; parcela(G7, { regra: 'CL-FERIAS', titulo: 'Férias de ' + fa + ' por gozar (não somado ao total)', valor: un1, formula: fo, base: 'Arts. 237.º, n.º 3, e 240.º', informativa: true }); }
    }
    if (cessou && (e.ferias || []).some(function (z) { return parseInt(z.ano, 10) === ces.getUTCFullYear() && n(z.dias) > 0; })) res.alertas.push({ tipo: 'aviso', texto: 'As férias de ' + ces.getUTCFullYear() + ' também entram na calculadora de despedimento e contas finais. Não as some duas vezes.' });
    if (ferPend) res.alertas.push({ tipo: 'info', texto: 'Enquanto o contrato dura, as férias em atraso são para gozar e não para receber em dinheiro. Por isso o valor desses dias aparece no relatório apenas como referência e não entra no total.' });

    /* 9. Formação */
    if (e.formacao === true || e.formacao === 'true') {
      var Sf = salario(mFim), hf = Sf.rm * 12 / (52 * hs), dada = {}, hPend = 0;
      (e.formDada || []).forEach(function (f) { var y = parseInt(f.ano, 10); if (y) dada[y] = (dada[y] || 0) + n(f.horas); });
      for (var y = Math.max(adm.getUTCFullYear(), 2009); y <= fim.getUTCFullYear(); y++) {
        if (D.parse((y + 5) + '-12-31') < fim) continue; // 2 anos até se tornar crédito de horas + 3 anos até caducar
        if (!cessou && y === fim.getUTCFullYear()) continue; // o ano em curso ainda não terminou
        var i0 = D.max(adm, D.parse(y + '-01-01')), i1 = D.min(fim, D.parse(y + '-12-31')), da = D.diasInclusivos(D.parse(y + '-01-01'), D.parse(y + '-12-31'));
        var min = (y >= 2019 ? 40 : 35) * D.diasInclusivos(i0, i1) / da, hFalta = Math.max(0, min - (dada[y] || 0));
        if (hFalta < 0.005) continue;
        if (cessou) parcela(G8, { regra: 'CL-FORM', titulo: 'Formação não dada em ' + y + ' (' + h(hFalta) + ')', valor: lancar(G8, mFim, ces, hFalta * hf, 0), formula: h(hFalta) + ' × ' + MCG.eur(hf) + ' (' + MCG.eur(Sf.rm) + ' × 12 ÷ (52 × ' + h(hs) + '))', base: 'Art. 134.º' });
        else hPend += hFalta;
      }
      if (hPend > 0) res.alertas.push({ tipo: 'info', texto: 'Tem cerca de ' + h(hPend) + ' de formação em falta. Enquanto o contrato dura, dão direito a formação ou a crédito de horas (art. 132.º); só são pagas em dinheiro quando o contrato terminar (art. 134.º). Por isso não entram no total.' });
      if (cessou) res.alertas.push({ tipo: 'aviso', texto: 'Se também usar a calculadora de despedimento e contas finais, não some a formação duas vezes.' });
    }

    if (!movimentos.length && !res.parcelas.length && !res.alertas.length && !noiteInf) {
      if (comDif) return erro('Pelos salários indicados, não há diferença face ao salário mínimo. Se o contrato coletivo prevê um salário superior, indique-o; ou escolha outro valor em dívida.', 2);
      return erro('Escolha pelo menos uma situação e preencha os respetivos valores.', 2);
    }

    /* 10. Juros, totais, prescrição */
    var jt = r2(movimentos.reduce(function (t, x) { return t + x.juros; }, 0));
    var capital = r2(Object.keys(totais).reduce(function (t, k) { return t + totais[k]; }, 0));
    if (jt > 0) parcela(G9, { regra: 'CL-JUROS', titulo: 'Juros de mora até ' + D.pt(ref), valor: jt, formula: '4% ao ano sobre cada valor em falta, desde o dia seguinte ao vencimento (ver o mapa mensal)', base: 'Art. 323.º, n.º 2; arts. 559.º e 806.º Código Civil' });
    [G1, G2, G3, G4, G5, G6, G7, G8].forEach(function (g) { if (totais[g] > 0) res.kpis.push({ titulo: g, valor: totais[g] }); });
    if (jt > 0) res.kpis.push({ titulo: 'Juros de mora', valor: jt, nota: '4% ao ano, até ' + D.pt(ref) });
    res.total = r2(capital + jt); res.capital = capital; res.juros = jt;
    res.kpis.push({ titulo: 'Total estimado em dívida', valor: res.total, total: true, nota: 'valores brutos' });

    MCG.usarRegra(res, 'CL-PRESC');
    if (cessou) {
      var pz = fimPrescricao(ces), faltam = Math.round((pz - ref) / 86400000);
      res.prescricao = D.iso(pz);
      res.kpis.push({ titulo: 'Prazo para reclamar', texto: D.pt(pz), nota: faltam < 0 ? 'prazo já passado' : 'um ano após o fim do contrato' });
      if (faltam < 0) res.alertas.unshift({ tipo: 'aviso', texto: 'O contrato terminou a ' + D.pt(ces) + ' e o prazo de um ano para reclamar estes créditos terminou a ' + D.pt(pz) + ' (art. 337.º, n.º 1). Em princípio estão prescritos, salvo se o prazo foi interrompido, por exemplo por uma ação ou pelo reconhecimento da dívida. Fale já com um advogado.' });
      else res.alertas.unshift({ tipo: 'aviso', texto: 'Tem até ' + D.pt(pz) + ' para reclamar (' + (faltam === 0 ? 'é hoje' : faltam === 1 ? 'falta 1 dia' : 'faltam ' + faltam + ' dias') + '). Uma carta ou um email à empresa não param este prazo: é preciso que a empresa seja citada para a ação, que deve entrar com pelo menos cinco dias de antecedência (art. 337.º, n.º 1, ' + CT + ' e art. 323.º Código Civil).' });
      res.alertas.push({ tipo: 'info', texto: 'Este valor não inclui a indemnização pelo fim do contrato nem os proporcionais de férias e de Natal do último ano. Para esses, use a calculadora de despedimento e contas finais.' });
    } else res.alertas.unshift({ tipo: 'info', texto: 'Enquanto o contrato durar, estes créditos não prescrevem. O prazo de um ano só começa no dia seguinte ao fim do contrato (art. 337.º, n.º 1).' });

    var lim5 = D.addAnos(ref, -5), v5 = r2(movimentos.reduce(function (t, x) { return t + (x.prova5 && x.venc < lim5 ? x.falta : 0); }, 0));
    res.maisDe5Anos = v5;
    if (v5 > 0) res.alertas.push({ tipo: 'aviso', texto: MCG.eur(v5) + ' venceram-se há mais de cinco anos. Nas horas extra/trabalho suplementar e na violação do direito a férias, esses valores só se provam com um documento escrito que, por si só, mostre o direito (art. 337.º, n.º 2). Testemunhas não chegam.' });
    if (abaixo) res.alertas.push({ tipo: 'aviso', texto: 'O salário base indicado está abaixo do salário mínimo a partir de ' + mesPt(abaixo) + '. O valor da hora foi calculado pelo salário mínimo' + (comDif ? '' : '. Assinale «Salário abaixo do devido» para calcular também as diferenças') + '. Confirme se o salário indicado é o ilíquido (antes dos descontos) e se não trabalha a tempo parcial.' });
    var anosMapa = Object.keys(mapa).map(function (m) { return anoDe(+m); });
    if (sal.length === 1 && anosMapa.length && Math.max.apply(null, anosMapa) > Math.min.apply(null, anosMapa)) res.alertas.push({ tipo: 'aviso', texto: 'Indicou um só salário para vários anos. Se o salário mudou entretanto, indique cada mudança no passo 2: o valor da hora e os valores em dívida mudam com ele.' });
    if (exc && noite.length) { MCG.usarRegra(res, 'CL-NOITE'); res.alertas.push({ tipo: 'info', texto: 'Trabalho noturno: nas atividades feitas sobretudo à noite ou que têm de abrir à noite, e quando o salário já foi fixado a contar com a noite, a lei não obriga ao acréscimo de 25%, salvo se o contrato coletivo o previr (art. 266.º, n.º 3). O valor seria de ' + MCG.eur(noiteInf) + ' e não foi somado. Vale a pena confirmar o contrato coletivo.' }); }
    if (iht.length) res.alertas.push({ tipo: 'info', texto: 'A isenção de horário tem de constar de acordo escrito (art. 218.º). Sem acordo escrito, as horas a mais podem ser reclamadas como horas extra/trabalho suplementar, o que muitas vezes vale mais (STJ 15/12/2022, proc. 252/19.2T8OAZ.P1.S1). Não some as duas coisas para os mesmos dias úteis.' });
    if (iht.some(function (l) { return extras.some(function (z) { return n(z.dias) > 0 && z.a <= l.b && z.b >= l.a; }); })) res.alertas.push({ tipo: 'aviso', texto: 'Indicou isenção de horário e horas extra/trabalho suplementar em dias úteis nos mesmos meses. Em regra só uma delas é devida: o total pode estar a mais.' });
    [[extras, 'horas extra/trabalho suplementar'], [noite, 'trabalho noturno'], [iht, 'isenção de horário']].forEach(function (P) {
      if (P[0].some(function (l, a) { return P[0].some(function (z, b) { return b > a && z.a <= l.b && z.b >= l.a; }); })) res.alertas.push({ tipo: 'aviso', texto: 'Há duas linhas de ' + P[1] + ' com meses em comum. Os valores desses meses foram somados: confirme se é isso que pretende.' });
    });
    var muito = Object.keys(horasAno).filter(function (a) { return horasAno[a] > 175; });
    if (muito.length) res.alertas.push({ tipo: 'info', texto: 'Em ' + muito.join(', ') + ' indicou mais horas extra do que o limite legal (em regra, 150 ou 175 horas por ano, art. 228.º). As horas feitas têm de ser pagas na mesma.' });
    Object.keys(avisos).forEach(function (a) { res.alertas.push({ tipo: 'aviso', texto: a + '.' }); });

    // Junta as parcelas de cada grupo, pela ordem dos totais
    var ORDEM = [G1, G2, G3, G4, G5, G6, G7, G8, G9];
    res.parcelas = ORDEM.reduce(function (t, g) { return t.concat(res.parcelas.filter(function (p) { return p.grupo === g; })); }, []);

    /* Pressupostos e limitações */
    var P = res.pressupostos;
    var hAtual = salario(mFim).hora;
    P.push('Valor da hora em ' + mesPt(mFim) + ': (' + MCG.eur(salario(mFim).rbd) + ' × 12) ÷ (52 × ' + h(hs) + ') = ' + MCG.eur(hAtual) + '. Em cada mês foi usado o salário desse mês. As contas usam o valor exato da hora, sem arredondar; o valor de cada mês é arredondado ao cêntimo, como num recibo, por isso a soma do ano pode diferir em cêntimos da multiplicação direta.');
    if (Object.keys(porMes).length) {
      P.push('As primeiras 100 horas extra/trabalho suplementar contam-se por ano civil e incluem as feitas em dias de folga e em feriados fora do horário. No ano de 2023 contaram-se também as horas de janeiro a abril, mas os acréscimos mais altos só se aplicaram desde 1 de maio.');
      P.push('No mês em que se passam as 100 horas, estas foram preenchidas primeiro com as horas de menor acréscimo, a leitura mais favorável ao trabalhador.');
    }
    if (Object.keys(foraE).length || Object.keys(foraN).length) P.push('Nos anos preenchidos de janeiro a dezembro foi descontado um mês de férias (agosto), em que não há horas extra nem trabalho noturno.');
    if (feriados.length) P.push('As horas em feriados foram repartidas por igual pelos meses do período indicado.');
    if (movimentos.length) P.push('Vencimento usado para os juros: último dia de cada mês nos salários e acréscimos, 15 de dezembro no subsídio de Natal, 31 de dezembro nas diferenças do subsídio de férias, 30 de abril do ano seguinte na violação do direito a férias e, no que só se vence com o fim do contrato, o dia da cessação.');
    P.push('Os valores pagos que indicou foram descontados mês a mês; o que tenha sido pago a mais num mês não foi descontado noutro.');
    res.limitacoes.push('Os contratos coletivos de trabalho preveem muitas vezes acréscimos superiores aos da lei. Esta simulação usa os mínimos legais: o valor real pode ser mais alto.');
    res.limitacoes.push('Os valores são ilíquidos, antes de IRS e Segurança Social.');
    if (extras.length) res.limitacoes.push('O trabalho suplementar só é devido se foi ordenado pela empresa ou feito com o seu conhecimento e sem oposição (art. 268.º, n.º 4). Cabe ao trabalhador provar os dias e as horas.');
    if (extras.some(function (l) { return l.a < M_AGO2012; })) res.limitacoes.push('Até 31/7/2012 as horas extra/trabalho suplementar em dias úteis, descanso complementar e feriados davam ainda direito a descanso compensatório de 25% das horas (art. 229.º, na redação então em vigor), que esta simulação não calcula.');
    if (noite.length) res.limitacoes.push('Considerou-se noturno o trabalho entre as 22h e as 7h (art. 223.º). O contrato coletivo pode fixar outro período.');
    res.limitacoes.push('Não calcula banco de horas, adaptabilidade, descanso diário em falta, trabalho por turnos nem créditos anteriores a março de 2009.');

    /* Entradas */
    var En = res.entradas;
    En.push(['Admissão', D.pt(adm)], ['Contrato', cessou ? 'Terminou a ' + D.pt(ces) : 'Em vigor'], ['Horário', h(hs) + ' por semana, ' + MCG.num(ds, 1).replace(/,0$/, '') + ' dias' + (e.parcial ? ' (tempo parcial)' : '')], ['Região', { C: 'Continente', A: 'Açores', M: 'Madeira' }[regiao]]);
    sal.forEach(function (s) { En.push(['Salário desde ' + mesPt(s.de), MCG.eur(s.base) + (s.diut ? ' + ' + MCG.eur(s.diut) + ' de diuturnidades' : '') + (s.outras ? ' + ' + MCG.eur(s.outras) + ' de outras prestações' : '')]); });
    function per(l) { return mesPt(l.a) + (l.b !== l.a ? ' a ' + mesPt(l.b) : ''); }
    extras.forEach(function (l) {
      var t = [];
      if (n(l.dias)) t.push(MCG.num(n(l.dias), 1).replace(/,0$/, '') + ' dias úteis × ' + h(n(l.hdia)));
      if (n(l.hdesc)) t.push(h(n(l.hdesc)) + ' em dias de folga');
      if (n(l.folgas)) t.push('folgas compensatórias em falta: ' + MCG.num(n(l.folgas), 2).replace(/,?0+$/, ''));
      if (n(l.noite)) t.push(h(n(l.noite)) + ' à noite');
      En.push(['Horas extra/trabalho suplementar, ' + per(l), 'Por mês: ' + t.join('; ') + '; já pago ' + MCG.eur(n(l.pago))]);
    });
    feriados.forEach(function (l) { En.push(['Feriados, ' + per(l), h(n(l.horas)) + ' no total, ' + (l.tipo === 'extra' ? 'fora do horário' : 'no horário normal') + '; já pago ' + MCG.eur(n(l.pago))]); });
    noite.forEach(function (l) { En.push(['Trabalho noturno, ' + per(l), h(n(l.horas)) + ' por mês; já pago ' + MCG.eur(n(l.pago)) + ' por mês']); });
    iht.forEach(function (l) { En.push(['Isenção de horário, ' + per(l), (l.tipo === 'semana' ? 'com observância do período normal' : 'regime geral') + '; já pago ' + MCG.eur(n(l.pago)) + ' por mês']); });
    devidos.forEach(function (l) { En.push(['Salário devido, ' + per(l), MCG.eur(n(l.base))]); });

    /* Mapa mensal */
    var ms = Object.keys(mapa).map(Number).sort(function (a, b) { return a - b; }), T = { d: 0, p: 0, f: 0, j: 0, h: 0 };
    if (ms.length) {
      var ln = ms.map(function (m) { var L = mapa[m]; T.d += L.devido; T.p += L.pago; T.f += L.falta; T.j += L.juros; T.h += L.horas; return '<tr><td>' + mesPt(m) + '</td><td>' + (L.horas ? h(L.horas) : '') + '</td><td>' + MCG.eur(L.devido) + '</td><td>' + (L.pago ? MCG.eur(L.pago) : '') + '</td><td>' + MCG.eur(L.falta) + '</td><td>' + MCG.eur(L.juros) + '</td></tr>'; });
      res.mapa = mapa;
      res.conferencia = { html: '<h3 class="rel-h">Mapa mensal</h3><div class="tablewrap"><table class="rel-tab conf mapa"><thead><tr><th>Mês</th><th>Horas extra/<wbr>trabalho suplementar</th><th>Devido</th><th>Já pago</th><th>Em falta</th><th>Juros</th></tr></thead><tbody>' + ln.join('') + '<tr class="tot"><td>Total</td><td>' + (T.h ? h(T.h) : '') + '</td><td>' + MCG.eur(T.d) + '</td><td>' + (T.p ? MCG.eur(T.p) : '') + '</td><td>' + MCG.eur(T.f) + '</td><td>' + MCG.eur(jt) + '</td></tr></tbody></table></div>' };
    }
    return res;
  }

  MCG.regras.creditosLaborais = { calcular: calcular, repartir: repartir, minimo: minimo, fimPrescricao: fimPrescricao, valorHora: function (rbd, hs) { return rbd * 12 / (52 * hs); } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
