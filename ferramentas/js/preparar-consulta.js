/* Preparar a minha consulta: escolha do assunto, contagem, cópia e impressão.
   Nada do que a pessoa assinala é guardado ou enviado. Sem JavaScript, a página mostra todas as listas. */
(function () {
  var raiz = document.getElementById('pc');
  if (!raiz) return;
  var $ = function (id) { return document.getElementById(id); };
  var areas = [].slice.call(raiz.querySelectorAll('.pc-area'));
  var botoes = [].slice.call(raiz.querySelectorAll('.pc-assunto'));
  var barra = $('pc-barra'), res = $('pc-resultado'), folha = $('pc-folha'), aviso = $('pc-aviso');
  var area = null, lista = null, comecou = false;

  /* Só a ação, nunca o assunto nem os documentos. Ver _docs/contador.md. */
  function contar(acao) { document.dispatchEvent(new CustomEvent('mcg:contar', { detail: 'preparar-' + acao })); }
  function el(tag, texto, classe) { var n = document.createElement(tag); if (texto) n.textContent = texto; if (classe) n.className = classe; return n; }
  function caixas() { return lista ? [].slice.call(lista.querySelectorAll('input')) : []; }
  function texto(cx) { return cx.closest('label').querySelector('.pc-t').textContent; }

  function contagem() {
    var c = caixas(), n = c.filter(function (x) { return x.checked; }).length;
    $('pc-conta').textContent = 'Documentos assinalados: ' + n + ' de ' + c.length;
    $('pc-nivel').style.width = (c.length ? 100 * n / c.length : 0) + '%';
  }
  function esconderResultado() { res.hidden = true; aviso.textContent = ''; }

  function mostrarLista(nova) {
    lista = nova;
    area.querySelectorAll('.pc-lista').forEach(function (l) { l.hidden = l !== lista; });
    area.querySelectorAll('.pc-sit').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.lista === (lista && lista.id))); });
    barra.hidden = !lista;
    if (lista) { lista.appendChild(barra); contagem(); }
    esconderResultado();
  }
  function mostrarArea(id, focar) {
    area = areas.filter(function (a) { return a.id === id; })[0] || null;
    areas.forEach(function (a) { a.hidden = a !== area; });
    botoes.forEach(function (b) { b.setAttribute('aria-pressed', String(!!area && b.dataset.area === id)); });
    lista = null; barra.hidden = true; esconderResultado();
    if (!area) return;
    var l = area.querySelectorAll('.pc-lista');
    mostrarLista(l.length === 1 ? l[0] : null);
    if (focar) { area.querySelector('h2').focus({ preventScroll: true }); area.scrollIntoView({ block: 'start' }); }
  }

  function separar() {
    var c = caixas();
    return { nome: lista.dataset.nome, tem: c.filter(function (x) { return x.checked; }).map(texto), falta: c.filter(function (x) { return !x.checked; }).map(texto) };
  }
  function grupo(destino, titulo, linhas, vazio) {
    destino.appendChild(el('h3', titulo + ' (' + linhas.length + ')'));
    if (!linhas.length) return destino.appendChild(el('p', vazio));
    var ul = el('ul'); linhas.forEach(function (x) { ul.appendChild(el('li', x)); }); destino.appendChild(ul);
  }
  function verLista() {
    var s = separar(), d = $('pc-saida'); d.textContent = '';
    grupo(d, 'Já tenho', s.tem, 'Ainda não assinalou nenhum documento.');
    grupo(d, 'Ainda não tenho', s.falta, 'Assinalou todos os documentos da lista.');
    $('pc-res-t').textContent = 'A minha lista: ' + s.nome;
    var contacto = area.dataset.fim === 'contacto';
    $('pc-fim-consulta').hidden = contacto; $('pc-fim-contacto').hidden = !contacto;
    res.hidden = false; aviso.textContent = '';
    $('pc-res-t').focus({ preventScroll: true }); res.scrollIntoView({ block: 'start' });
    contar('lista');
  }
  function emTexto() {
    var s = separar(), l = ['Lista para a consulta: ' + s.nome];
    function junta(t, x) { if (x.length) l.push('', t + ':', x.map(function (y) { return '- ' + y; }).join('\n')); }
    junta('Já tenho', s.tem); junta('Ainda não tenho', s.falta);
    l.push('', 'Esta lista é indicativa. Se recebeu uma carta com prazo, não espere por ter todos os documentos.');
    return l.join('\n');
  }
  function copiar() {
    var t = emTexto();
    function ok() { aviso.textContent = 'Lista copiada. Pode colá-la numa mensagem ou numa nota.'; contar('copiar'); }
    function antigo() {
      var a = el('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;top:0;opacity:0';
      document.body.appendChild(a); a.select(); var feito = false;
      try { feito = document.execCommand('copy'); } catch (e) {}
      a.remove(); $('pc-copiar').focus({ preventScroll: true });
      if (feito) ok(); else aviso.textContent = 'O seu navegador não deixou copiar. Selecione a lista e copie-a à mão.';
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, antigo); else antigo();
  }

  /* Folha impressa: a mesma lista, com linhas para escrever à mão. Nada do que lá se escreve passa pelo site. */
  function prepararFolha() {
    if (!lista) return;
    var s = separar(), d = $('pc-folha-lista'); d.textContent = '';
    $('pc-folha-t').textContent = 'Lista para a consulta: ' + s.nome;
    grupo(d, 'Já tenho', s.tem, 'Nenhum documento assinalado.');
    grupo(d, 'Ainda não tenho', s.falta, 'Nenhum.');
    document.body.classList.add('pc-imprimir');
  }
  window.addEventListener('beforeprint', prepararFolha);
  window.addEventListener('afterprint', function () { document.body.classList.remove('pc-imprimir'); });

  /* arranque */
  document.documentElement.classList.add('pc-js');
  botoes = botoes.map(function (a) {
    var b = el('button', a.textContent, 'pc-assunto'); b.type = 'button'; b.dataset.area = a.getAttribute('href').slice(1);
    b.addEventListener('click', function () { mostrarArea(b.dataset.area, true); if (!comecou) { comecou = true; contar('inicio'); } });
    a.replaceWith(b); return b;
  });
  areas.forEach(function (a) {
    var l = [].slice.call(a.querySelectorAll('.pc-lista'));
    if (l.length < 2) return;
    var g = el('div', '', 'pc-sits'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', 'Qual é a situação?');
    l.forEach(function (x) {
      var b = el('button', x.querySelector('h3').textContent, 'pc-sit'); b.type = 'button'; b.dataset.lista = x.id;
      b.addEventListener('click', function () { mostrarLista(x); }); g.appendChild(b);
    });
    var p = el('p', 'Qual é a situação?', 'sub'); a.insertBefore(p, l[0]); a.insertBefore(g, l[0]);
  });
  raiz.addEventListener('change', function (ev) { if (ev.target.matches('.pc-lista input')) { contagem(); esconderResultado(); } });
  $('pc-ver').addEventListener('click', verLista);
  $('pc-copiar').addEventListener('click', copiar);
  $('pc-imprimir').addEventListener('click', function () { prepararFolha(); contar('imprimir'); window.print(); });
  raiz.querySelectorAll('.pc-recomecar').forEach(function (b) {
    b.addEventListener('click', function () {
      raiz.querySelectorAll('.pc-lista input').forEach(function (c) { c.checked = false; });
      mostrarArea('', false); contar('recomecar');
      $('pc-escolha').scrollIntoView({ block: 'start' }); botoes[0].focus({ preventScroll: true });
    });
  });
  /* Ligações vindas de outras páginas: …#trabalho ou …#divorcio. Lê-se e tira-se do endereço. */
  function doEndereco(focar) {
    var id = location.hash.slice(1), alvo = id && document.getElementById(id);
    if (!alvo || !raiz.contains(alvo)) return false;
    var l = alvo.closest('.pc-lista'), a = alvo.closest('.pc-area');
    if (!a) return false;
    mostrarArea(a.id, focar); if (l) mostrarLista(l);
    try { history.replaceState(null, '', location.pathname); } catch (e) {}
    return true;
  }
  if (!doEndereco(true)) mostrarArea('', false);
  window.addEventListener('hashchange', function () { doEndereco(true); });
})();
