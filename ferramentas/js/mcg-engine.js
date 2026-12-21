/*
 * MCG Legal Engine — núcleo comum das ferramentas jurídicas do mcgadvogado.pt
 *
 * Princípios (plano MCG Legal Tools):
 *  - Cálculos determinísticos, reproduzíveis e auditáveis, feitos no navegador.
 *  - Cada regra tem identificador, norma, vigência, fórmula e estado de validação.
 *  - Nenhum dado introduzido é enviado ou guardado pelo site.
 *  - O resultado mostra sempre a fórmula, a base legal, os pressupostos e as limitações.
 *
 * Funciona no navegador (window.MCG) e em Node (module.exports), para os testes.
 */
(function (root) {
  'use strict';
  var MCG = root.MCG || {};

  MCG.versao = '1.0.0';

  /* ---------- Datas (sempre em UTC, só dia) ---------- */
  var DIA = 86400000;
  var data = {
    parse: function (s) {
      if (s instanceof Date) return new Date(Date.UTC(s.getUTCFullYear(), s.getUTCMonth(), s.getUTCDate()));
      if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
      var p = s.split('-').map(Number);
      var d = new Date(Date.UTC(p[0], p[1] - 1, p[2]));
      return (d.getUTCMonth() === p[1] - 1) ? d : null;
    },
    iso: function (d) { return d.toISOString().slice(0, 10); },
    pt: function (d) {
      if (typeof d === 'string') d = data.parse(d);
      if (!d) return '—';
      return ('0' + d.getUTCDate()).slice(-2) + '/' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '/' + d.getUTCFullYear();
    },
    hoje: function () { var n = new Date(); return new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())); },
    addDias: function (d, n) { return new Date(d.getTime() + n * DIA); },
    addAnos: function (d, n) {
      var y = d.getUTCFullYear() + n, m = d.getUTCMonth(), dd = d.getUTCDate();
      var r = new Date(Date.UTC(y, m, dd));
      if (r.getUTCMonth() !== m) r = new Date(Date.UTC(y, m + 1, 0)); // 29/2 em ano comum
      return r;
    },
    min: function (a, b) { return a < b ? a : b; },
    max: function (a, b) { return a > b ? a : b; },
    /* dias entre duas datas, contando ambas (de 1/1 a 1/1 = 1 dia) */
    diasInclusivos: function (de, ate) { return Math.round((ate - de) / DIA) + 1; },
    /* anos de antiguidade entre 'de' e 'ate' (ambos incluídos): anos completos + fração em dias/365 */
    anosEntre: function (de, ate) {
      if (ate < de) return 0;
      var fim = data.addDias(ate, 1), y = 0;
      while (data.addAnos(de, y + 1) <= fim) y++;
      var resto = Math.round((fim - data.addAnos(de, y)) / DIA);
      return y + resto / 365;
    },
    /* idade no aniversário mais próximo da data de referência (Portaria n.º 11/2000) */
    idadeAniversarioMaisProximo: function (nasc, ref) {
      var y = ref.getUTCFullYear() - nasc.getUTCFullYear();
      var anivEsteAno = data.addAnos(nasc, y);
      if (anivEsteAno > ref) { y--; anivEsteAno = data.addAnos(nasc, y); }
      var proximo = data.addAnos(nasc, y + 1);
      return (ref - anivEsteAno) * 2 >= (proximo - anivEsteAno) ? y + 1 : y;
    },
    idade: function (nasc, ref) {
      var y = ref.getUTCFullYear() - nasc.getUTCFullYear();
      if (data.addAnos(nasc, y) > ref) y--;
      return y;
    }
  };
  MCG.data = data;

  /* ---------- Dinheiro ---------- */
  var fmt = (typeof Intl !== 'undefined') ? new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }) : null;
  MCG.r2 = function (v) { return Math.round((v + Number.EPSILON) * 100) / 100; };
  MCG.eur = function (v) { return fmt ? fmt.format(MCG.r2(v)) : MCG.r2(v).toFixed(2) + ' €'; };
  MCG.pct = function (v, casas) { return (v * 100).toFixed(casas === undefined ? 2 : casas).replace('.', ',').replace(/,?0+$/, '') + '%'; };
  MCG.num = function (v, casas) { return Number(v).toFixed(casas === undefined ? 2 : casas).replace('.', ','); };

  /* ---------- Parâmetros legais com vigência ---------- */
  // Indexante dos apoios sociais (IAS). Fonte: portarias anuais de atualização (2026: Portaria n.º 480-A/2025/1).
  var IAS = [
    ['2010-01-01', 419.22, 'Portaria n.º 1514/2008 (valor mantido)'],
    ['2017-01-01', 421.32, 'Portaria n.º 4/2017'],
    ['2018-01-01', 428.90, 'Portaria n.º 21/2018'],
    ['2019-01-01', 435.76, 'Portaria n.º 24/2019'],
    ['2020-01-01', 438.81, 'Portaria n.º 27/2020'],
    ['2022-01-01', 443.20, 'Portaria n.º 294/2021'],
    ['2023-01-01', 480.43, 'Portaria n.º 298/2022'],
    ['2024-01-01', 509.26, 'Portaria n.º 421/2023'],
    ['2025-01-01', 522.50, 'Portaria n.º 6-B/2025'],
    ['2026-01-01', 537.13, 'Portaria n.º 480-A/2025/1']
  ];
  // Retribuição mínima mensal garantida (RMMG).
  var RMMG = [
    ['2010-01-01', 475, 'Decreto-Lei n.º 5/2010'],
    ['2011-01-01', 485, 'Decreto-Lei n.º 143/2010'],
    ['2014-10-01', 505, 'Decreto-Lei n.º 144/2014'],
    ['2016-01-01', 530, 'Decreto-Lei n.º 254-A/2015'],
    ['2017-01-01', 557, 'Decreto-Lei n.º 86-B/2016'],
    ['2018-01-01', 580, 'Decreto-Lei n.º 156/2017'],
    ['2019-01-01', 600, 'Decreto-Lei n.º 117/2018'],
    ['2020-01-01', 635, 'Decreto-Lei n.º 167/2019'],
    ['2021-01-01', 665, 'Decreto-Lei n.º 109-A/2020'],
    ['2022-01-01', 705, 'Decreto-Lei n.º 109-B/2021'],
    ['2023-01-01', 760, 'Decreto-Lei n.º 85-A/2022'],
    ['2024-01-01', 820, 'Decreto-Lei n.º 107/2023'],
    ['2025-01-01', 870, 'Decreto-Lei n.º 112/2024'],
    ['2026-01-01', 920, 'Decreto-Lei de atualização da RMMG para 2026']
  ];
  function emVigor(tabela, nome) {
    return function (d) {
      var dd = (typeof d === 'string') ? data.parse(d) : d, escolhido = null;
      for (var i = 0; i < tabela.length; i++) if (data.parse(tabela[i][0]) <= dd) escolhido = tabela[i];
      if (!escolhido) return { valor: tabela[0][1], fonte: tabela[0][2], desde: tabela[0][0], aviso: nome + ' anterior a ' + data.pt(tabela[0][0]) + ' não tabelado' };
      var ultimo = tabela[tabela.length - 1];
      var aviso = (escolhido === ultimo && dd.getUTCFullYear() > data.parse(ultimo[0]).getUTCFullYear())
        ? nome + ' de ' + dd.getUTCFullYear() + ' ainda não tabelado: foi usado o último valor conhecido (' + ultimo[1] + ' €)' : null;
      return { valor: escolhido[1], fonte: escolhido[2], desde: escolhido[0], aviso: aviso };
    };
  }
  MCG.parametros = { ias: emVigor(IAS, 'IAS'), rmmg: emVigor(RMMG, 'RMMG'), tabelas: { IAS: IAS, RMMG: RMMG } };

  /* ---------- Registo de regras ---------- */
  // Cada regra: { id, titulo, norma, artigo, formula, vigenciaInicio, vigenciaFim, validacao: {por, data} | null }
  MCG.regras = MCG.regras || {};
  MCG.registo = MCG.registo || {};
  MCG.registarRegras = function (lista) { lista.forEach(function (r) { MCG.registo[r.id] = r; }); };

  /* ---------- Resultado normalizado ---------- */
  // Um resultado tem: ferramenta, entradas [[rótulo, valor]], parcelas [{regra, titulo, valor, formula, base, grupo}],
  // kpis [{titulo, valor, total}], alertas [], pressupostos [], limitacoes [], regrasUsadas [ids]
  MCG.novoResultado = function (ferramenta) {
    return { ferramenta: ferramenta, versaoMotor: MCG.versao, dataSimulacao: data.iso(data.hoje()), entradas: [], parcelas: [], kpis: [], alertas: [], pressupostos: [], limitacoes: [], regrasUsadas: [], fontes: [] };
  };
  MCG.parcela = function (res, p) {
    if (p.regra && res.regrasUsadas.indexOf(p.regra) < 0) res.regrasUsadas.push(p.regra);
    p.valor = MCG.r2(p.valor);
    res.parcelas.push(p);
    return p;
  };
  MCG.usarRegra = function (res, id) { if (res.regrasUsadas.indexOf(id) < 0) res.regrasUsadas.push(id); };

  /* ---------- Apresentação (só no navegador) ---------- */
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  MCG.esc = esc;

  /* Convite a seguir a MCG nas redes, logo a seguir ao resultado (não bloqueia nada) */
  /* Aviso de atualização anual: só aparece de janeiro a março e só se os valores do ano já estiverem carregados
     nas tabelas oficiais acima (RMMG e IAS). Enquanto não forem publicados, nada é anunciado. */
  MCG.valoresDoAno = function (hojeD) {
    var d = hojeD || data.hoje(), ano = d.getUTCFullYear();
    if (d.getUTCMonth() > 2) return null;
    var r = RMMG[RMMG.length - 1], i = IAS[IAS.length - 1];
    if (data.parse(r[0]).getUTCFullYear() !== ano || data.parse(i[0]).getUTCFullYear() !== ano) return null;
    return { ano: ano, rmmg: r[1], ias: i[1] };
  };
  MCG.htmlSigaRedes = function () {
    var v = MCG.valoresDoAno();
    return '<div class="siga-redes no-print">' + (v
      ? '<p class="siga-t">Os valores de ' + v.ano + ' já estão no simulador</p><p>Salário mínimo de ' + MCG.eur(v.rmmg) + ' e indexante dos apoios sociais de ' + MCG.eur(v.ias) + '. Siga a MCG Advogado no Facebook e no Instagram para saber das próximas atualizações da lei e dos simuladores novos.</p>'
      : '<p class="siga-t">Siga a MCG Advogado</p><p>Os simuladores novos e a informação jurídica útil saem primeiro no Facebook e no Instagram. Siga-nos para ser dos primeiros a usar e para acompanhar os seus direitos.</p>') +
      '<div class="actions"><a class="btn btn-navy" href="https://www.facebook.com/advogados.portugal.mcg.miguelcostagomes" target="_blank" rel="noopener">Seguir no Facebook</a><a class="btn btn-navy" href="https://www.instagram.com/mcg.advogado/" target="_blank" rel="noopener">Seguir no Instagram</a></div>' +
      '<p class="small">Não usa redes sociais? Receba os novos simuladores no <a href="https://whatsapp.com/channel/0029Vb9oE4i42Dcn4D4Gr743" target="_blank" rel="noopener">canal da MCG Advogado no WhatsApp</a>.</p></div>';
  };

  /* Enviar o simulador a alguém: só o link da ferramenta, nunca os valores da pessoa */
  MCG.htmlPartilhar = function (nome) {
    if (!root.location) return '';
    var url = root.location.origin + root.location.pathname;
    var txt = 'Experimenta este simulador gratuito' + (nome ? ' de ' + nome.toLowerCase() : '') + ' da MCG Advogado: ' + url;
    return '<div class="partilhar no-print"><p><b>Conhece alguém na mesma situação?</b> Envie-lhe este simulador. Vai só o link da ferramenta, nunca os seus dados nem o seu resultado.</p>' +
      '<div class="actions"><a class="btn btn-line" href="https://wa.me/?text=' + encodeURIComponent(txt) + '" target="_blank" rel="noopener">Enviar por WhatsApp</a><a class="btn btn-line" href="https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url) + '" target="_blank" rel="noopener">Partilhar no Facebook</a></div></div>';
  };

  MCG.renderRelatorio = function (el, res, opcoes) {
    opcoes = opcoes || {};
    var h = [];
    h.push('<div class="rel-cab"><p class="eyebrow">MCG Legal Tools · Relatório de simulação</p>');
    h.push('<h2>' + esc(res.titulo || 'Resultado estimado') + '</h2>');
    h.push('<p class="small">' + esc(res.ferramenta) + ' · simulação de ' + data.pt(res.dataSimulacao) + ' · motor v' + esc(res.versaoMotor) + (res.versaoRegras ? ' · regras v' + esc(res.versaoRegras) : '') + '</p></div>');
    if (opcoes.marca) {
      h.push('<p class="rel-pessoal">Relatório pessoal pedido por <b>' + esc(opcoes.marca.email) + '</b> em ' + esc(opcoes.marca.data) + '. Estimativa para uso pessoal: não pode ser usado no exercício de uma profissão nem entregue a terceiros como trabalho próprio.</p>');
      var m = esc('MCG Advogado · estimativa para uso pessoal · ' + opcoes.marca.email + ' · ' + opcoes.marca.data), linhas = [];
      for (var i = 0; i < 14; i++) linhas.push('<span>' + m + '</span>');
      h.push('<div class="marca-agua" aria-hidden="true"><div>' + linhas.join('') + '</div></div>');
    }
    if (res.kpis.length) {
      h.push('<div class="kpis">');
      res.kpis.forEach(function (k) { h.push('<div class="kpi' + (k.total ? ' total' : '') + '"><small>' + esc(k.titulo) + '</small><b>' + esc(k.texto || MCG.eur(k.valor)) + '</b>' + (k.nota ? '<span class="kpi-nota">' + esc(k.nota) + '</span>' : '') + '</div>'); });
      h.push('</div>');
    }
    if (res.alertas.length) res.alertas.forEach(function (a) { h.push('<div class="alert' + (a.tipo ? ' alert-' + a.tipo : '') + '">' + esc(a.texto || a) + '</div>'); });
    if (!opcoes.semRedes) h.push(MCG.htmlSigaRedes());

    if (opcoes.resumo) {
      h.push('<div class="rel-bloqueado"><b>O relatório completo segue por email</b><ul>' +
        (res.parcelas.length ? '<li>' + res.parcelas.length + ' parcelas, cada uma com a fórmula e o artigo da lei</li>' : '') +
        (res.regrasUsadas.length ? '<li>' + res.regrasUsadas.length + ' regras jurídicas aplicadas, com a data de entrada em vigor</li>' : '') +
        '<li>Pressupostos usados e limitações desta simulação</li><li>Relatório em PDF</li></ul><div id="pedido-relatorio"></div></div>');
      h.push('<div class="aviso-legal"><b>Importante:</b> este resultado serve apenas para uma primeira avaliação e não deve ser apresentado como o valor final a reclamar. Não dispensa a análise do caso concreto por um advogado, e é sempre preferível que o contacto com a seguradora, o empregador ou a outra parte seja feito por advogado.</div>');
      h.push('<div class="actions no-print"><a class="btn btn-line" href="#contacto-calc">Pedir análise sem compromisso</a></div>');
      h.push(MCG.htmlPartilhar(res.nomeCurto || ''));
      el.innerHTML = h.join('');
      return;
    }
    if (res.parcelas.length) {
      h.push('<h3 class="rel-h">Parcelas e como foram calculadas</h3><div class="tablewrap"><table class="rel-tab"><thead><tr><th>Parcela</th><th>Valor</th></tr></thead><tbody>');
      var grupo = null;
      res.parcelas.forEach(function (p) {
        if (p.grupo && p.grupo !== grupo) { grupo = p.grupo; h.push('<tr class="grp"><td colspan="2">' + esc(grupo) + '</td></tr>'); }
        h.push('<tr><td><b>' + esc(p.titulo) + '</b>' + (p.formula ? '<span class="formula">' + esc(p.formula) + '</span>' : '') + (p.base ? '<span class="base">' + esc(p.base) + '</span>' : '') + '</td><td class="' + (p.valor < 0 ? 'neg' : '') + '">' + (p.texto ? esc(p.texto) : MCG.eur(p.valor)) + '</td></tr>');
      });
      h.push('</tbody></table></div>');
    }
    if (opcoes.extra) h.push(opcoes.extra);
    if (res.pressupostos.length) { h.push('<h3 class="rel-h">Pressupostos usados</h3><ul class="rel-lista">'); res.pressupostos.forEach(function (x) { h.push('<li>' + esc(x) + '</li>'); }); h.push('</ul>'); }
    if (res.entradas.length) {
      h.push('<details class="rel-det"><summary>Dados introduzidos</summary><div class="tablewrap"><table class="rel-tab"><tbody>');
      res.entradas.forEach(function (e) { h.push('<tr><td>' + esc(e[0]) + '</td><td>' + esc(e[1]) + '</td></tr>'); });
      h.push('</tbody></table></div></details>');
    }
    if (res.regrasUsadas.length) {
      h.push('<details class="rel-det"><summary>Regras jurídicas aplicadas (' + res.regrasUsadas.length + ')</summary><div class="tablewrap"><table class="rel-tab rel-regras"><thead><tr><th>Regra</th><th>Norma e vigência</th></tr></thead><tbody>');
      res.regrasUsadas.forEach(function (id) {
        var r = MCG.registo[id]; if (!r) return;
        h.push('<tr><td><b>' + esc(r.id) + '</b> ' + esc(r.titulo) + '<span class="formula">' + esc(r.formula) + '</span></td><td>' + esc(r.norma) + '<span class="base">Em vigor desde ' + data.pt(r.vigenciaInicio) + (r.vigenciaFim ? ' até ' + data.pt(r.vigenciaFim) : '') + ' · ' + (r.validacao ? 'validada por ' + esc(r.validacao.por) + ' em ' + data.pt(r.validacao.data) : 'validação jurídica pendente') + '</span></td></tr>');
      });
      h.push('</tbody></table></div></details>');
    }
    if (res.limitacoes.length) { h.push('<div class="rel-lim"><b>Limitações desta simulação</b><ul>'); res.limitacoes.forEach(function (x) { h.push('<li>' + esc(x) + '</li>'); }); h.push('</ul></div>'); }
    h.push('<div class="aviso-legal"><b>Importante:</b> este resultado serve apenas para uma primeira avaliação e não deve ser apresentado como o valor final a reclamar. Não dispensa a análise do caso concreto por um advogado, e é sempre preferível que o contacto com a seguradora, o empregador ou a outra parte seja feito por advogado.</div>');
    h.push('<p class="note just">Simulação indicativa, gerada no seu navegador. Não constitui parecer jurídico nem promessa de resultado. O cálculo é refeito no navegador a partir do link enviado por email. Miguel Costa Gomes, advogado, C.P. 11209P.</p>');
    h.push('<div class="actions no-print"><button type="button" class="btn btn-navy" data-mcg-imprimir>Guardar relatório em PDF</button><a class="btn btn-line" href="' + esc(opcoes.contactoHref || '#contacto-calc') + '">Pedir análise sem compromisso</a></div>');
    el.innerHTML = h.join('');
    var b = el.querySelector('[data-mcg-imprimir]');
    if (b) b.addEventListener('click', function () { root.print(); });
  };

  /* Resumo em texto simples para a mensagem de contacto */
  MCG.resumoTexto = function (res) {
    var L = [res.ferramenta + ' — resultado da simulação (' + data.pt(res.dataSimulacao) + ')'];
    res.kpis.forEach(function (k) { L.push(k.titulo + ': ' + (k.texto || MCG.eur(k.valor))); });
    return L.join('\n');
  };

  /* ---------- Contacto (WhatsApp / e-mail / copiar), sem servidor ---------- */
  MCG.contacto = function (cfg) {
    // cfg: { campos: [{id, rotulo, obrigatorio}], assunto, titulo, resumo: function() -> texto|null }
    var $ = function (id) { return document.getElementById(id); };
    var TEL = '351960225890', MAIL = 'miguelcostagomes-11209P@adv.oa.pt';
    function falta() {
      var f = [];
      cfg.campos.forEach(function (c) { if (c.obrigatorio && !$(c.id).value.trim()) f.push(c.rotulo.toLowerCase()); });
      if (!$('f-rgpd').checked) f.push('autorização de tratamento de dados');
      return f;
    }
    function mensagem() {
      var L = [cfg.titulo, ''];
      cfg.campos.forEach(function (c) { var v = $(c.id).value.trim(); if (v) L.push(c.rotulo + ': ' + v); });
      var r = cfg.resumo && cfg.resumo();
      if (r) { L.push(''); L.push(r); }
      return L.join('\n');
    }
    function atualizar() {
      var ok = falta().length === 0, t = mensagem();
      $('btn-wa').href = ok ? 'https://wa.me/' + TEL + '?text=' + encodeURIComponent(t) : '#contacto-calc';
      $('btn-mail').href = ok ? 'mailto:' + MAIL + '?subject=' + encodeURIComponent(cfg.assunto) + '&body=' + encodeURIComponent(t) : '#contacto-calc';
      $('btn-wa').style.opacity = $('btn-mail').style.opacity = ok ? '1' : '.55';
      if (ok) $('f-err').style.display = 'none';
    }
    function travar(e) {
      var f = falta();
      if (f.length) { e.preventDefault(); $('f-err').textContent = 'Falta preencher: ' + f.join(', ') + '.'; $('f-err').style.display = 'block'; }
    }
    cfg.campos.map(function (c) { return c.id; }).concat(['f-rgpd']).forEach(function (id) { $(id).addEventListener('input', atualizar); $(id).addEventListener('change', atualizar); });
    $('btn-wa').addEventListener('click', travar);
    $('btn-mail').addEventListener('click', travar);
    $('btn-copy').addEventListener('click', function (e) {
      travar(e); if (falta().length) return;
      var t = mensagem(), done = function () { $('toast').style.display = 'block'; setTimeout(function () { $('toast').style.display = 'none'; }, 2500); };
      try { navigator.clipboard.writeText(t).then(done, function () { copiar(t); done(); }); } catch (x) { copiar(t); done(); }
    });
    function copiar(t) { var ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (x) {} document.body.removeChild(ta); }
    atualizar();
    return { atualizar: atualizar };
  };

  /* ---------- Assistente por ecrãs ---------- */
  MCG.passos = function (form, aoMudar) {
    var passos = [].slice.call(form.querySelectorAll('[data-passo]'));
    var pills = [].slice.call(document.querySelectorAll('[data-ir-passo]'));
    var atual = 0;
    function mostrar(i) {
      atual = Math.max(0, Math.min(passos.length - 1, i));
      passos.forEach(function (p, k) { p.hidden = k !== atual; });
      pills.forEach(function (b) { var k = +b.getAttribute('data-ir-passo'); b.setAttribute('aria-current', k === atual ? 'step' : 'false'); });
      if (aoMudar) aoMudar(atual, passos[atual]);
    }
    form.addEventListener('click', function (e) {
      var t = e.target.closest('[data-seguinte],[data-anterior]');
      if (!t) return;
      e.preventDefault();
      mostrar(atual + (t.hasAttribute('data-seguinte') ? 1 : -1));
      var topo = document.getElementById('calculadora'); if (topo && topo.scrollIntoView) topo.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    pills.forEach(function (b) { b.addEventListener('click', function () { mostrar(+b.getAttribute('data-ir-passo')); }); });
    mostrar(0);
    return { ir: mostrar, atual: function () { return atual; } };
  };

  /* No relatório impresso, abrir os detalhes (dados e regras) */
  if (root.addEventListener && root.document) root.addEventListener('beforeprint', function () {
    [].forEach.call(root.document.querySelectorAll('.rel details'), function (d) { d.open = true; });
  });

  root.MCG = MCG;
  if (typeof module !== 'undefined' && module.exports) module.exports = MCG;
})(typeof globalThis !== 'undefined' ? globalThis : this);
