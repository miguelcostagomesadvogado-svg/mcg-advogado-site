/* Menu do topo: fecha os painéis ao clicar fora, com Escape ou ao escolher uma ligação. */
(function () {
  var paineis = document.querySelectorAll('.top details.mm');
  if (!paineis.length) return;
  function fechar(exceto) {
    paineis.forEach(function (d) { if (d !== exceto) d.removeAttribute('open'); });
  }
  paineis.forEach(function (d) {
    d.addEventListener('toggle', function () { if (d.open) fechar(d); });
  });
  document.addEventListener('click', function (ev) {
    if (!ev.target.closest('.top details.mm') || ev.target.closest('.mm-panel a')) fechar(null);
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Escape') return;
    paineis.forEach(function (d) {
      if (d.open) { d.removeAttribute('open'); d.querySelector('summary').focus(); }
    });
  });
})();

/* Listas de documentos: cada linha passa a ter uma caixa para assinalar. Nada é guardado. */
(function () {
  document.querySelectorAll('ul.checklist').forEach(function (ul) {
    var itens = ul.querySelectorAll(':scope > li');
    var conta = document.createElement('p');
    conta.className = 'checklist-conta';
    conta.setAttribute('aria-live', 'polite');
    function atualizar() {
      conta.textContent = ul.querySelectorAll('input:checked').length + ' de ' + itens.length + ' reunidos';
    }
    itens.forEach(function (li) {
      var label = document.createElement('label'), caixa = document.createElement('input'), span = document.createElement('span');
      caixa.type = 'checkbox';
      while (li.firstChild) span.appendChild(li.firstChild);
      label.appendChild(caixa); label.appendChild(span); li.appendChild(label);
      caixa.addEventListener('change', atualizar);
    });
    ul.insertAdjacentElement('afterend', conta);
    atualizar();
    var botao = document.createElement('button');
    botao.type = 'button'; botao.className = 'checklist-imprimir'; botao.textContent = 'Imprimir a lista';
    botao.addEventListener('click', function () {
      var caixa = ul.closest('.card, section') || ul.parentNode;
      caixa.classList.add('lista-a-imprimir'); document.body.classList.add('so-lista');
      function limpar() { caixa.classList.remove('lista-a-imprimir'); document.body.classList.remove('so-lista'); window.removeEventListener('afterprint', limpar); }
      window.addEventListener('afterprint', limpar);
      window.print();
    });
    conta.insertAdjacentElement('afterend', botao);
  });
})();

/* Pesquisa no menu: procura nos títulos e nos temas das páginas, com as palavras do dia a dia.
   O que a pessoa escreve fica no navegador: não vai para o endereço nem para nenhum servidor. */
(function () {
  var campo = document.getElementById('mm-q'), lista = document.getElementById('mm-res');
  if (!campo || !lista) return;
  var dados = null, aPedir = false;
  var IGNORAR = { que: 1, para: 1, com: 1, uma: 1, por: 1, dos: 1, das: 1, nao: 1, meu: 1, minha: 1, tenho: 1, quero: 1, como: 1, mas: 1, foi: 1, the: 1 };
  function norm(s) { return (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function carregar() {
    if (dados || aPedir) return;
    aPedir = true;
    fetch(campo.getAttribute('data-indice')).then(function (r) { return r.json(); }).then(function (j) {
      j.paginas.forEach(function (p) { p._t = norm(p.t); p._d = norm(p.d); p._k = norm(p.k); });
      Object.keys(j.chaves).forEach(function (a) { j.chaves[a] = ' ' + j.chaves[a] + ' '; });
      dados = j; procurar();
    }).catch(function () { aPedir = false; });
  }
  function procurar() {
    var q = norm(campo.value).replace(/[^a-z0-9-]+/g, ' ').trim();
    lista.textContent = '';
    if (!dados || q.length < 3) { lista.hidden = true; return; }
    var palavras = q.split(' ').filter(function (w) { return w.length > 2 && !IGNORAR[w]; });
    var areas = {};
    Object.keys(dados.chaves).forEach(function (a) {
      var n = 0;
      palavras.forEach(function (w) { if (dados.chaves[a].indexOf(' ' + w) !== -1) n++; });
      if (n) areas[a] = n;
    });
    var res = dados.paginas.map(function (p) {
      var s = 0;
      palavras.forEach(function (w) {
        if (p._t.indexOf(w) !== -1) s += 5;
        if (p._k.indexOf(w) !== -1) s += 2;
        if (p._d.indexOf(w) !== -1) s += 1;
      });
      p.a.forEach(function (a) { if (areas[a]) s += 3 * areas[a] + (p.c === 'Situação' || p.c === 'Área' ? 2 : 0); });
      return { p: p, s: s };
    }).filter(function (r) { return r.s > 0; }).sort(function (x, y) { return y.s - x.s; }).slice(0, 7);
    lista.hidden = false;
    var raiz = campo.getAttribute('data-raiz') || '';
    if (!res.length) {
      var li = document.createElement('li'); li.className = 'vazio';
      li.appendChild(document.createTextNode('Não encontrei nada com essas palavras. '));
      var a = document.createElement('a'); a.href = (raiz || './') + '#assistente'; a.textContent = 'Descreva a situação ao advogado';
      li.appendChild(a); lista.appendChild(li); return;
    }
    res.forEach(function (r) {
      var li = document.createElement('li'), a = document.createElement('a'), tipo = document.createElement('small');
      a.href = raiz + r.p.u; tipo.textContent = r.p.c;
      a.appendChild(tipo); a.appendChild(document.createTextNode(r.p.t)); li.appendChild(a); lista.appendChild(li);
    });
  }
  campo.addEventListener('focus', carregar);
  campo.addEventListener('input', function () { carregar(); procurar(); });
  campo.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); var a = lista.querySelector('a'); if (a) a.click(); } });
})();

/* Orientador em dois passos da página inicial: área, situação e percurso recomendado. */
(function () {
  var dadosEl = document.getElementById('ori-dados'), area = document.getElementById('ori-area'),
      sit = document.getElementById('ori-sit'), out = document.getElementById('ori-out');
  if (!dadosEl || !area || !sit || !out) return;
  var dados = JSON.parse(dadosEl.textContent);
  function linha(href, texto) {
    var li = document.createElement('li'), a = document.createElement('a');
    a.href = href; a.textContent = texto; li.appendChild(a); out.appendChild(li);
  }
  area.addEventListener('change', function () {
    out.hidden = true; out.textContent = '';
    sit.textContent = '';
    var d = dados[area.value];
    var o = document.createElement('option'); o.value = ''; o.textContent = d ? 'Escolha a situação' : 'Escolha primeiro a área';
    sit.appendChild(o);
    sit.disabled = !d;
    if (!d) return;
    d.s.forEach(function (s, i) { var op = document.createElement('option'); op.value = i; op.textContent = s[1]; sit.appendChild(op); });
    if (d.s.length === 1) { sit.value = '0'; mostrar(); }
  });
  function mostrar() {
    var d = dados[area.value];
    out.textContent = ''; out.hidden = true;
    if (!d || sit.value === '') return;
    var s = d.s[sit.value];
    linha(s[0], 'Perceba a sua situação: ' + s[1].charAt(0).toLowerCase() + s[1].slice(1));
    d.p.forEach(function (p) { linha(p[0], p[1]); });
    out.hidden = false;
  }
  sit.addEventListener('change', mostrar);
})();

/* Avenças: duas perguntas e o pacote indicado. O nome, a descrição e o preço são lidos do próprio
   cartão do pacote, na página, para nunca haver dois valores diferentes. */
(function () {
  var o = document.getElementById('av-o'), r = document.getElementById('av-r'), out = document.getElementById('av-out');
  if (!o || !r || !out) return;
  var MAPA = {
    duvidas: { pt: 'essential', fora: 'essential' },
    documentos: { pt: 'essential-plus', fora: 'essential-plus' },
    traducoes: { pt: 'certified-translations', fora: 'certified-translations' },
    pessoal: { pt: 'premium', fora: 'premium-emigrantes' },
    tribunal: { pt: 'super-premium', fora: 'super-premium-emigrantes' },
    outro: { pt: 'tailor-made', fora: 'tailor-made' }
  };
  function texto(el, sel) { var x = el.querySelector(sel); return x ? x.textContent.replace(/\s+/g, ' ').trim() : ''; }
  function p(classe, t) { if (!t) return; var e = document.createElement('p'); e.className = classe; e.textContent = t; out.appendChild(e); }
  function mostrar() {
    out.textContent = ''; out.hidden = true;
    if (!o.value || !r.value) return;
    var id = MAPA[o.value][r.value], alvo = document.getElementById(id);
    if (!alvo) return;
    p('av-nome', texto(alvo, 'h3, h2'));
    p('av-desc', texto(alvo, '.tagline') || texto(alvo, 'p:not(.eyebrow)'));
    var preco = alvo.querySelector('.amount');
    if (preco) {
      var peq = texto(preco, 'small');
      var valor = preco.textContent.replace(/\s+/g, ' ').trim();
      if (peq && valor.slice(-peq.length) === peq) valor = valor.slice(0, -peq.length).trim() + ' ' + peq;
      p('av-preco', valor);
    }
    p('av-per', texto(alvo, '.per'));
    var a = document.createElement('a'); a.className = 'btn'; a.href = '#' + id; a.textContent = 'Ver o que inclui';
    var d = document.createElement('p'); d.className = 'av-ver'; d.appendChild(a); out.appendChild(d);
    out.hidden = false;
  }
  o.addEventListener('change', mostrar); r.addEventListener('change', mostrar);
})();

/* Contador de cliques, sem cookies. Envia só o tipo de clique, a página e o destino:
   nunca o que a pessoa escreve nem nada que a identifique. Ver _docs/contador.md.
   Enquanto CONTADOR estiver vazio, nada é enviado. */
(function () {
  var CONTADOR = '';
  if (!CONTADOR || !navigator.sendBeacon) return;
  function caminho(u) {
    try {
      var a = new URL(u, document.baseURI);
      if (a.hostname !== location.hostname) return '';
      /* Na ferramenta de preparar a consulta, o #assunto fica de fora: diria a área do problema. */
      var cardinal = a.pathname.indexOf('preparar-consulta-juridica') !== -1 ? '' : a.hash;
      return (a.pathname + cardinal).replace(/[^a-zA-Z0-9\/\-_.#]/g, '').slice(0, 120);
    } catch (e) { return ''; }
  }
  function contar(tipo, destino, passo) {
    var dados = { e: tipo, p: caminho(location.pathname), d: destino || '', n: passo || '' };
    try { navigator.sendBeacon(CONTADOR, JSON.stringify(dados)); } catch (e) {}
  }
  /* Ações da ferramenta de preparar a consulta: só o nome da ação, sem assunto nem documentos. */
  document.addEventListener('mcg:contar', function (ev) {
    if (/^preparar-(inicio|lista|copiar|imprimir|recomecar)$/.test(ev.detail)) contar(ev.detail);
  });
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href]');
    if (!a) return;
    var h = a.getAttribute('href') || '';
    if (h.indexOf('wa.me') !== -1) return contar('whatsapp');
    if (h.indexOf('tel:') === 0) return contar('telefone');
    var passo = a.closest('.trilho > li');
    if (passo) {
      var n = Array.prototype.indexOf.call(passo.parentNode.children, passo) + 1;
      return contar('percurso', caminho(a.href), String(n));
    }
    if (a.closest('#ori-out, #ask-path')) return contar('orientador', caminho(a.href));
    if (a.closest('.mm-results')) return contar('pesquisa', caminho(a.href));
    if (a.closest('.nesta')) return contar('indice', caminho(a.href));
    if (a.closest('.mm-panel')) return contar('menu', caminho(a.href));
    if (/#marcar$/.test(h)) return contar('marcar');
    if (/ferramentas\/[a-z-]+\.html|calculadora-pensao/.test(h)) return contar('simulador', caminho(a.href));
  }, true);
})();

/* Tempo relativo na linha de datas: «Revisto: há 2 dias (23 de dezembro de 2026)».
   A data completa fica sempre no HTML (<time datetime>), para quem lê sem JavaScript. */
(function () {
  var en = (document.documentElement.lang || 'pt').toLowerCase().indexOf('en') === 0;
  function rel(n) {
    if (n === 0) return en ? 'today' : 'hoje';
    if (n === 1) return en ? 'yesterday' : 'ontem';
    if (n < 31) return en ? n + ' days ago' : 'há ' + n + ' dias';
    var m = Math.floor(n / 30.44);
    if (m < 12) return en ? (m === 1 ? '1 month ago' : m + ' months ago') : (m === 1 ? 'há 1 mês' : 'há ' + m + ' meses');
    var a = Math.floor(n / 365.25);
    return en ? (a === 1 ? '1 year ago' : a + ' years ago') : (a === 1 ? 'há 1 ano' : 'há ' + a + ' anos');
  }
  var ts = document.querySelectorAll('time.rev[datetime]');
  for (var i = 0; i < ts.length; i++) {
    var d = new Date(ts[i].getAttribute('datetime') + 'T12:00:00');
    var n = Math.floor((Date.now() - d.getTime()) / 864e5);
    if (isNaN(n) || n < 0) continue;
    ts[i].textContent = rel(n) + ' (' + ts[i].textContent + ')';
  }
})();
