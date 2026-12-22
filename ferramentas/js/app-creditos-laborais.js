/* Interface da calculadora de créditos laborais (usa MCG.regras.creditosLaborais) */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var form = $('form-cl'), ultimo = null, nId = 0;
  var MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  var hoje = MCG.data.iso(MCG.data.hoje()), ANO = +hoje.slice(0, 4);

  /* ---------- Linhas que se acrescentam (salários e períodos) ---------- */
  // tipos de campo: mes, num, sel, check
  var DE = { k: 'de', t: 'mes', r: 'De *' }, ATE = { k: 'ate', t: 'mes', r: 'Até', d: 'Em branco: só esse mês' };
  var PAGO = { k: 'pago', t: 'num', r: 'Já pago por mês (€)', d: 'O que o recibo mostra por estas horas, ilíquido' };
  var LISTAS = {
    salarios: { nome: 'Salário', mais: 'O meu salário mudou', campos: [
      { k: 'de', t: 'mes', r: 'Desde *' }, { k: 'base', t: 'num', r: 'Salário base (€) *', d: 'Ilíquido, antes dos descontos', ex: '1200' },
      { k: 'diut', t: 'num', r: 'Diuturnidades (€)', d: 'Se as recebe' },
      { k: 'outras', t: 'num', r: 'Outras prestações certas (€)', d: 'Subsídio de turno, por exemplo; sem o de refeição' }] },
    extras: { nome: 'Período', mais: 'Acrescentar outro período', campos: [DE, ATE,
      { k: 'dias', t: 'num', r: 'Dias úteis por mês com horas extra/trabalho suplementar', d: 'Quantos dias, em média', ex: '10' },
      { k: 'hdia', t: 'num', r: 'Horas extra em cada um desses dias', d: '1 hora e meia = 1,5', ex: '2' },
      { k: 'hdesc', t: 'num', r: 'Horas por mês em dias de folga', d: 'Sábados, domingos ou outro dia de descanso' },
      { k: 'folgas', t: 'num', r: 'Folgas compensatórias não dadas, por mês', d: 'Uma por cada dia de descanso obrigatório (em regra, o domingo) trabalhado' },
      { k: 'noite', t: 'num', r: 'Dessas horas, quantas entre as 22h e as 7h', d: 'Total por mês' }, PAGO] },
    feriados: { nome: 'Período', mais: 'Acrescentar outro período', campos: [DE, ATE,
      { k: 'horas', t: 'num', r: 'Horas trabalhadas em feriados *', d: 'Total do período. Ex.: 3 feriados de 8 horas = 24', ex: '24' },
      { k: 'tipo', t: 'sel', r: 'Como foi esse trabalho', op: [['normal', 'No meu horário: a empresa abre aos feriados'], ['extra', 'Fora do horário: chamaram-me a trabalhar']] },
      { k: 'pago', t: 'num', r: 'Já pago no período (€)', d: 'Só o acréscimo pelos feriados, total do período' }] },
    noite: { nome: 'Período', mais: 'Acrescentar outro período', campos: [DE, ATE,
      { k: 'horas', t: 'num', r: 'Horas por mês entre as 22h e as 7h *', d: 'Só as do horário normal, sem horas extra', ex: '60' },
      { k: 'pago', t: 'num', r: 'Já pago por mês (€)', d: 'Subsídio ou acréscimo noturno do recibo' }] },
    iht: { nome: 'Período', mais: 'Acrescentar outro período', campos: [DE, ATE,
      { k: 'tipo', t: 'sel', r: 'Tipo de isenção', op: [['dia', 'Sem limite de horário (a mais comum)'], ['semana', 'Mantém o número de horas do contrato']] },
      { k: 'pago', t: 'num', r: 'Já pago por mês (€)', d: 'Subsídio de isenção de horário do recibo' }] },
    devidos: { nome: 'Salário que devia receber', mais: 'Indicar o salário do contrato coletivo', campos: [DE, ATE,
      { k: 'base', t: 'num', r: 'Salário base devido (€) *', d: 'O da tabela do contrato coletivo ou o do seu contrato' }], vazia: true },
    atrasos: { nome: 'Valor em atraso', mais: 'Acrescentar outro valor', campos: [
      { k: 'tipo', t: 'sel', r: 'O que ficou por pagar', op: [['salario', 'Salário'], ['refeicao', 'Subsídio de refeição'], ['comissoes', 'Comissões ou prémios'], ['ferias', 'Subsídio de férias'], ['natal', 'Subsídio de Natal'], ['outro', 'Outro']] }, DE, ATE,
      { k: 'valor', t: 'num', r: 'Valor em falta em cada mês (€) *', d: 'Ilíquido. Nos subsídios de férias e de Natal, por ano' }] },
    ferias: { nome: 'Ano', mais: 'Acrescentar outro ano', campos: [
      { k: 'ano', t: 'ano', r: 'Ano em que devia gozar as férias *' }, { k: 'dias', t: 'num', r: 'Dias úteis por gozar *', d: 'O normal são 22 por ano', ex: '10' },
      { k: 'impediu', t: 'check', r: 'A empresa não me deixou gozar esses dias (recusou, não os marcou ou mandou-me trabalhar)' }] },
    formDada: { nome: 'Formação recebida', mais: 'Indicar formação que recebi', campos: [
      { k: 'ano', t: 'ano', r: 'Ano *' }, { k: 'horas', t: 'num', r: 'Horas de formação que recebi *' }], vazia: true }
  };

  function anoInicial() { var a = parseInt($('admissao').value, 10); return a > 1950 && a <= ANO ? a : ANO - 20; }
  function opcoesAno(min) { var o = '<option value="">Ano</option>'; for (var a = ANO; a >= min; a--) o += '<option>' + a + '</option>'; return o; }
  function campo(lista, c) {
    var id = 'cl' + (++nId), dica = c.d ? '<span class="hint">' + c.d + '</span>' : '';
    if (c.t === 'check') return '<label class="check largo"><input type="checkbox" data-k="' + c.k + '"> <span>' + c.r + '</span></label>';
    var h;
    if (c.t === 'mes') h = '<div class="mes" data-k="' + c.k + '" data-mes><select id="' + id + '"><option value="">Mês</option>' + MESES.map(function (m, i) { return '<option value="' + ('0' + (i + 1)).slice(-2) + '">' + m + '</option>'; }).join('') + '</select><select data-ano="' + (lista === 'salarios' ? 's' : 'p') + '" aria-label="' + c.r.replace(' *', '') + ', ano"></select></div>';
    else if (c.t === 'ano') h = '<select id="' + id + '" data-k="' + c.k + '" data-ano="p"></select>';
    else if (c.t === 'sel') h = '<select id="' + id + '" data-k="' + c.k + '">' + c.op.map(function (o) { return '<option value="' + o[0] + '">' + o[1] + '</option>'; }).join('') + '</select>';
    else h = '<input id="' + id + '" data-k="' + c.k + '" type="number" inputmode="decimal" min="0" step="any"' + (c.ex ? ' placeholder="ex.: ' + c.ex + '"' : '') + '>';
    return '<div data-campo="' + c.k + '"' + (c.t === 'sel' ? ' class="largo"' : '') + '><label for="' + id + '">' + c.r + dica + '</label>' + h + '</div>';
  }
  function anos() { // os anos a escolher começam no da admissão; os períodos só existem no Código de 2009
    [].forEach.call(form.querySelectorAll('select[data-ano]'), function (s) {
      var min = s.getAttribute('data-ano') === 's' ? anoInicial() : Math.max(2009, anoInicial()), v = s.value;
      if (s.getAttribute('data-min') === String(min)) return;
      s.innerHTML = opcoesAno(v ? Math.min(min, +v) : min); s.setAttribute('data-min', min); s.value = v;
    });
  }
  function numerar(lista) {
    [].forEach.call($('l-' + lista).children, function (l, i, t) {
      l.querySelector('.linha-t').textContent = lista === 'salarios' ? (i ? 'Novo salário' : t.length > 1 ? 'Salário à data da admissão' : 'Salário') : LISTAS[lista].nome + (t.length > 1 ? ' ' + (i + 1) : '');
      l.querySelector('[data-tirar]').hidden = (t.length === 1 && !LISTAS[lista].vazia) || (lista === 'salarios' && i === 0);
      if (lista === 'salarios') l.querySelector('[data-campo="de"]').hidden = i === 0; // o primeiro vale desde a admissão
    });
  }
  function acrescentar(lista, foco) {
    var L = LISTAS[lista], el = document.createElement('div');
    el.className = 'linha'; el.setAttribute('role', 'group'); el.setAttribute('aria-label', L.nome);
    el.innerHTML = '<div class="linha-cab"><span class="linha-t"></span><button type="button" class="linha-x" data-tirar="' + lista + '">Retirar</button></div><div class="grid">' + L.campos.map(function (c) { return campo(lista, c); }).join('') + '</div><p class="linha-info" aria-live="polite" hidden></p>';
    $('l-' + lista).appendChild(el); anos(); numerar(lista);
    if (foco) { var f = el.querySelector('[data-campo]:not([hidden]) :is(select, input)'); if (f) f.focus(); }
    return el;
  }
  function lerLinha(el) {
    var o = {};
    [].forEach.call(el.querySelectorAll('[data-k]'), function (c) {
      var k = c.getAttribute('data-k');
      if (c.hasAttribute('data-mes')) { var s = c.querySelectorAll('select'); o[k] = s[0].value && s[1].value ? s[1].value + '-' + s[0].value : ''; if (!o[k] && (s[0].value || s[1].value)) o[k + 'Incompleto'] = true; }
      else o[k] = c.type === 'checkbox' ? c.checked : c.value;
    });
    return o;
  }
  function ler(lista) { return [].map.call($('l-' + lista).children, lerLinha); }

  Object.keys(LISTAS).forEach(function (lista) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'btn btn-line btn-mini'; b.textContent = '+ ' + LISTAS[lista].mais;
    b.addEventListener('click', function () { acrescentar(lista, true); atualizar(); });
    $('l-' + lista).insertAdjacentElement('afterend', b);
    if (!LISTAS[lista].vazia) acrescentar(lista);
  });
  form.addEventListener('click', function (e) {
    var b = e.target.closest('[data-tirar]'); if (!b) return;
    var lista = b.getAttribute('data-tirar'), botao = $('l-' + lista).nextElementSibling;
    b.closest('.linha').remove(); numerar(lista); atualizar(); limparErro(); botao.focus();
  });

  /* ---------- Entradas ---------- */
  function tem(s) { var c = form.querySelector('[data-situacao="' + s + '"]'); return !!(c && c.checked); }
  function cessou() { return form.querySelector('input[name="cessou"]:checked').value === 'sim'; }
  function entradas() {
    var e = {
      cessou: cessou(), admissao: $('admissao').value, cessacao: cessou() ? $('cessacao').value : '', regiao: $('regiao').value,
      horas: $('horas').value, dias: $('dias').value, parcial: $('parcial').checked, dataRef: hoje,
      salarios: ler('salarios'), mesFerias: $('mesFerias').checked, media: $('media').checked,
      noiteExc: $('noiteExc').checked, diferencas: tem('diferencas'), formacao: tem('formacao')
    };
    if (e.salarios[0]) e.salarios[0].de = '';
    ['extras', 'feriados', 'noite', 'iht', 'atrasos', 'ferias'].forEach(function (s) { if (tem(s)) e[s] = ler(s); });
    if (e.diferencas) e.devidos = ler('devidos');
    if (e.formacao) e.formDada = ler('formDada');
    return e;
  }

  /* ---------- Ajudas no ecrã: valor da hora e contagem de cada período ---------- */
  function num(v) { v = parseFloat(String(v).replace(',', '.')); return isNaN(v) || v < 0 ? 0 : v; }
  function hTxt(v) { return MCG.num(v, 2).replace(/,?0+$/, '') + (v === 1 ? ' hora' : ' horas'); }
  function idx(s) { return s ? +s.slice(0, 4) * 12 + (+s.slice(5, 7)) : null; }
  function info(el, t) { var p = el.querySelector('.linha-info'); p.hidden = !t; p.innerHTML = t || ''; }
  function atualizar() {
    var hs = num($('horas').value);
    [].forEach.call($('l-salarios').children, function (el) {
      var l = lerLinha(el), b = num(l.base);
      if (!b || !hs) return info(el, '');
      var v = MCG.regras.creditosLaborais.valorHora(b + num(l.diut), hs);
      info(el, 'Valor da sua hora: <b>' + MCG.eur(v) + '</b>. Uma hora extra (trabalho suplementar) vale, no mínimo, ' + MCG.eur(v * 1.25) + ' em dia útil e ' + MCG.eur(v * 1.5) + ' em dia de folga.');
    });
    ['extras', 'noite'].forEach(function (s) {
      [].forEach.call($('l-' + s).children, function (el) {
        var l = lerLinha(el), a = idx(l.de), b = idx(l.ate) || a, porMes = s === 'extras' ? num(l.dias) * num(l.hdia) + num(l.hdesc) : num(l.horas);
        info(el, a && b >= a && porMes ? 'São <b>' + hTxt(porMes) + ' por mês</b>, durante ' + (b - a + 1) + (b === a ? ' mês.' : ' meses.') : '');
      });
    });
  }

  /* ---------- Mostrar e esconder ---------- */
  function mostrar() {
    form.querySelector('[data-se-cessou]').hidden = !cessou();
    [].forEach.call(form.querySelectorAll('[data-situacao]'), function (c) { $('s-' + c.getAttribute('data-situacao')).hidden = !c.checked; });
    $('s-medias').hidden = !(tem('extras') || tem('noite'));
  }

  /* ---------- Passos, erros e resultado ---------- */
  function limparErro() { [].forEach.call(form.querySelectorAll('.err-passo'), function (e) { e.style.display = 'none'; }); }
  function erro(texto) {
    var fs = form.querySelector('[data-passo]:not([hidden])'), el = fs.querySelector('.err-passo');
    el.textContent = texto; el.style.display = 'block';
    setTimeout(function () { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 60);
  }
  // Situações assinaladas mas por preencher, ou meses a meio: avisar em vez de fazer a conta sem elas
  var OBR = { extras: ['Horas extra/trabalho suplementar', ['hdia', 'hdesc']], feriados: ['Feriados', ['horas']], noite: ['Trabalho noturno', ['horas']], iht: ['Isenção de horário', ['de']], atrasos: ['Salários ou subsídios por pagar', ['valor']], ferias: ['Férias por gozar', ['dias']] };
  function falta(e) {
    var r = null;
    e.salarios.forEach(function (l, i) {
      if (r) return;
      if (i && !l.de) r = { passo: 1, erro: 'Indique o mês e o ano a partir do qual cada novo salário passou a ser pago.' };
      else if (!num(l.base)) r = { passo: 1, erro: i ? 'Há um salário sem valor. Preencha-o ou retire essa linha.' : 'Indique o salário base mensal.' };
    });
    if (r) return r;
    if (!form.querySelector('[data-situacao]:checked')) return { passo: 2, erro: 'Escolha pelo menos uma situação.' };
    Object.keys(OBR).concat('devidos').forEach(function (s) {
      (e[s] || []).forEach(function (l) {
        if (r) return;
        var nome = OBR[s] ? OBR[s][0] : 'Salário abaixo do devido';
        if (l.deIncompleto || l.ateIncompleto) r = { passo: 2, erro: nome + ': escolha o mês e também o ano.' };
        else if (OBR[s] && !OBR[s][1].some(function (k) { return s === 'iht' ? l.de : num(l[k]) > 0; })) r = { passo: 2, erro: nome + ': preencha os dados desta situação ou deixe de a assinalar.' };
        else if (s === 'devidos' && !num(l.base)) r = { passo: 2, erro: nome + ': indique o salário devido ou retire essa linha.' };
      });
    });
    (e.formDada || []).forEach(function (l) { if (!r && !(l.ano && num(l.horas))) r = { passo: 2, erro: 'Formação: indique o ano e as horas que recebeu, ou retire essa linha.' }; });
    return r;
  }
  var passos = MCG.passos(form, function (i) {
    if (i === 0) return;
    var e = entradas(), res = MCG.regras.creditosLaborais.calcular(e), f = falta(e);
    // primeiro o contrato e a retribuição; o que falta em cada passo é pedido antes de avançar
    var p = res.erro && (!f || res.passo < f.passo) ? res : f;
    if (p && p.passo < i) { ultimo = null; passos.ir(p.passo); erro(p.erro); return; }
    if (i !== 3) return;
    ultimo = res;
    MCG.renderRelatorio($('resultado'), res, { resumo: true });
    MCG.pedido.formulario($('pedido-relatorio'), { f: 'cl', entradas: entradas, resultado: function () { return ultimo; } });
    $('resultado').classList.add('on');
    contacto.atualizar();
  });
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  form.addEventListener('input', function () { limparErro(); mostrar(); atualizar(); });
  $('admissao').addEventListener('change', anos);
  mostrar(); atualizar();

  var contacto = MCG.contacto({
    titulo: 'Pedido de análise: créditos laborais', assunto: 'Créditos laborais — pedido de análise',
    campos: [{ id: 'f-nome', rotulo: 'Nome', obrigatorio: true }, { id: 'f-tel', rotulo: 'Telefone/WhatsApp', obrigatorio: true }, { id: 'f-email', rotulo: 'E-mail' }, { id: 'f-pais', rotulo: 'País de residência', obrigatorio: true }, { id: 'f-situacao', rotulo: 'Situação' }, { id: 'f-obs', rotulo: 'O que pretende' }],
    resumo: function () { return ultimo ? MCG.resumoTexto(ultimo) : null; }
  });
})();
