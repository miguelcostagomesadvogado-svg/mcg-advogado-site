/* Interface de «Ainda vou a tempo?» (usa MCG.regras.prazos) */
(function () {
  'use strict';
  var P = MCG.regras.prazos, D = MCG.data;
  var $ = function (id) { return document.getElementById(id); };
  var TEL = '351960225890', MAIL = 'miguelcostagomes-11209P@adv.oa.pt';
  var MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  var ultimo = null;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function extenso(d) { return d.getUTCDate() + ' de ' + MESES[d.getUTCMonth()] + ' de ' + d.getUTCFullYear(); }
  function ficha() { var id = $('pz-sit').value; for (var i = 0; i < P.LISTA.length; i++) if (P.LISTA[i].id === id) return P.LISTA[i]; return null; }
  function nDias(n) { return n === 1 ? '1 dia' : n + ' dias'; }

  /* 1) áreas */
  var cx = $('pz-areas');
  P.AREAS.forEach(function (a) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'pz-chip'; b.textContent = a.nome; b.setAttribute('data-area', a.id);
    b.addEventListener('click', function () { area(a.id); });
    cx.appendChild(b);
  });
  function area(id) {
    [].forEach.call(cx.children, function (b) { b.classList.toggle('on', b.getAttribute('data-area') === id); b.setAttribute('aria-pressed', b.getAttribute('data-area') === id ? 'true' : 'false'); });
    var s = $('pz-sit'); s.innerHTML = '<option value="">Escolha a situação…</option>';
    P.LISTA.forEach(function (f) { if (f.area === id) { var o = document.createElement('option'); o.value = f.id; o.textContent = f.titulo; s.appendChild(o); } });
    $('pz-passo2').hidden = false; $('pz-passo3').hidden = true; limpar();
    s.focus();
  }
  function limpar() { $('resultado').classList.remove('on'); $('resultado').innerHTML = ''; $('pz-err').style.display = 'none'; ultimo = null; if (contacto) contacto.atualizar(); }

  /* 2) situação */
  $('pz-sit').addEventListener('change', function () {
    var f = ficha(); limpar();
    if (!f) { $('pz-passo3').hidden = true; return; }
    $('pz-rotulo').textContent = f.pergunta;
    $('pz-data').value = '';
    if (f.tipo === 'antes') { $('pz-data').removeAttribute('max'); } else { $('pz-data').setAttribute('max', D.iso(D.hoje())); }
    var op = $('pz-opcao-bloco'); op.hidden = f.tipo !== 'antes';
    if (f.tipo === 'antes') {
      $('pz-opcao').innerHTML = '<option value="">Escolha…</option>' + f.opcoes.map(function (o, i) { return '<option value="' + i + '">' + esc(o.t) + '</option>'; }).join('');
    }
    $('pz-passo3').hidden = false;
  });

  /* 3) resultado */
  function frase(r) {
    var f = r.ficha, d = extenso(r.limite), a = Math.abs(r.dias);
    if (f.tipo === 'antes') {
      if (r.dias < 0) return ['A comunicação devia ter chegado ao destinatário até', d, 'Esse dia passou há ' + nDias(a) + '.'];
      return ['A comunicação tem de chegar ao destinatário até', d, r.dias === 0 ? 'Hoje é o último dia.' : 'Faltam ' + nDias(a) + '.'];
    }
    if (r.sentido === 'apartir') {
      if (r.estado === 'ja') return ['Pela regra geral, desde', d, r.dias === 0 ? 'É hoje.' : 'Há ' + nDias(a) + '.'];
      return ['Pela regra geral, só a partir de', d, 'Faltam ' + nDias(a) + '.'];
    }
    if (r.estado === 'passou') return ['Pela regra geral, o prazo terminou em', d, 'Há ' + nDias(a) + '.'];
    return ['Pela regra geral, pode agir até', d, r.dias === 0 ? 'Hoje é o último dia.' : 'Faltam ' + nDias(a) + '.' + (r.estado === 'urgente' ? ' É urgente.' : '')];
  }
  function render(r) {
    var f = r.ficha, fr = frase(r), lei = r.lei, h = [];
    h.push('<div class="pz-res pz-' + r.estado + '"><p class="pz-kicker">' + esc(f.titulo) + '</p><p class="pz-intro">' + esc(fr[0]) + '</p><p class="pz-data">' + esc(fr[1]) + '</p><p class="pz-dias">' + esc(fr[2]) + '</p></div>');
    if (r.estado === 'passou') h.push('<div class="alert-aviso pz-nota"><p><b>Não desista sem uma análise do seu caso.</b> Há situações que interrompem, suspendem ou alargam os prazos, e só os factos concretos o confirmam.</p></div>');
    h.push('<h3>A regra</h3><p>' + esc(f.regra) + '</p><p class="pz-norma">' + esc(f.norma) + ', ' + esc(lei.de) + (lei.url ? '<a class="lei" href="' + lei.url + '" rel="noopener">' + esc(lei.nome) + '</a>' : esc(lei.nome)) + '.</p>');
    if (f.atencao) h.push('<div class="alert-aviso pz-nota"><p><b>Atenção.</b> ' + esc(f.atencao) + '</p></div>');
    h.push('<h3>Como contámos</h3><p>' + esc(r.como.charAt(0).toUpperCase() + r.como.slice(1)) + '. ' + (r.sentido === 'ate' ? 'A contagem é feita pelo lado seguro: na dúvida, aja mais cedo.' : 'A contagem é feita pelo lado seguro.') + (r.processual ? ' ' + esc(r.processual) : '') + '</p>');
    if (f.reunir && f.reunir.length) h.push('<h3>O que convém reunir</h3><ul>' + f.reunir.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>');
    if (f.guia) h.push('<p><a class="btn btn-line" href="' + f.guia + '">' + esc(f.guiaNome || 'Ler o guia deste tema') + '</a></p>');
    h.push('<p class="aviso-legal">Informação geral, que não dispensa a análise do caso concreto por um advogado. Os prazos dependem dos factos e podem ser diferentes na sua situação.</p>');
    $('resultado').innerHTML = h.join(''); $('resultado').classList.add('on');
  }
  function ver() {
    var f = ficha(); if (!f) return;
    var r = P.calcular(f.id, $('pz-data').value, { opcao: f.tipo === 'antes' ? ($('pz-opcao').value === '' ? null : $('pz-opcao').value) : null, futuro: f.tipo === 'antes' });
    if (r.erro) { limpar(); $('pz-err').textContent = r.erro; $('pz-err').style.display = 'block'; return; }
    $('pz-err').style.display = 'none'; ultimo = r; render(r); contacto.atualizar();
    $('resultado').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  $('pz-ver').addEventListener('click', ver);
  $('form-pz').addEventListener('submit', function (e) { e.preventDefault(); ver(); });

  function resumo() {
    if (!ultimo) return null;
    var fr = frase(ultimo), f = ultimo.ficha;
    return ['Ferramenta «Ainda vou a tempo?»', 'Situação: ' + f.titulo, 'Data indicada: ' + D.pt(ultimo.inicio), fr[0] + ' ' + fr[1] + '. ' + fr[2], 'Base: ' + f.norma + ', ' + ultimo.lei.de + ultimo.lei.nome].join('\n');
  }

  /* 4) sugerir um prazo que falte */
  function sugestao() {
    var t = $('pz-sug').value.trim();
    return 'Sugestão para a ferramenta «Ainda vou a tempo?»\n\nGostava de ver aqui o prazo para: ' + t;
  }
  function ligarSug() {
    var ok = $('pz-sug').value.trim().length > 3, t = sugestao();
    $('pz-sug-wa').href = ok ? 'https://wa.me/' + TEL + '?text=' + encodeURIComponent(t) : '#sugerir';
    $('pz-sug-mail').href = ok ? 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Sugestão de prazo para a ferramenta') + '&body=' + encodeURIComponent(t) : '#sugerir';
    $('pz-sug-wa').style.opacity = $('pz-sug-mail').style.opacity = ok ? '1' : '.55';
  }
  $('pz-sug').addEventListener('input', ligarSug); ligarSug();

  var contacto = MCG.contacto({
    titulo: 'Pedido de análise: prazo legal', assunto: 'Prazo legal — pedido de análise',
    campos: [{ id: 'f-nome', rotulo: 'Nome', obrigatorio: true }, { id: 'f-tel', rotulo: 'Telefone/WhatsApp', obrigatorio: true }, { id: 'f-email', rotulo: 'E-mail' }, { id: 'f-pais', rotulo: 'País de residência', obrigatorio: true }, { id: 'f-obs', rotulo: 'O que pretende resolver' }],
    resumo: resumo
  });
})();
