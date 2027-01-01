/* Estudos e Estatísticas: filtros da entrada, copiar referência e leitura do gráfico. Sem isto, o conteúdo continua completo. */
(function () {
  var f = document.getElementById('est-filtros');
  if (f) {
    var itens = [].slice.call(document.querySelectorAll('#est-lista > li')), conta = document.getElementById('est-conta');
    f.hidden = false;
    f.addEventListener('submit', function (e) { e.preventDefault(); });
    var filtrar = function () {
      var n = 0;
      itens.forEach(function (li) {
        var ok = [].every.call(f.querySelectorAll('select'), function (s) { return !s.value || li.getAttribute('data-' + s.name) === s.value; });
        li.hidden = !ok; if (ok) n++;
      });
      conta.textContent = n === 0 ? 'Nenhuma publicação corresponde a esta escolha.' : n === 1 ? '1 publicação' : n + ' publicações';
    };
    f.addEventListener('change', filtrar);
    f.addEventListener('reset', function () { setTimeout(filtrar, 0); });
    filtrar();
  }
  [].forEach.call(document.querySelectorAll('[data-copiar]'), function (b) {
    b.hidden = false;
    b.addEventListener('click', function () {
      var alvo = document.getElementById(b.getAttribute('data-copiar')), aviso = b.nextElementSibling;
      var falhou = function () { var r = document.createRange(); r.selectNodeContents(alvo); var s = getSelection(); s.removeAllRanges(); s.addRange(r); aviso.textContent = 'Referência selecionada. Copie com Ctrl+C.'; };
      try { navigator.clipboard.writeText(alvo.textContent.replace(/\s+/g, ' ').trim()).then(function () { aviso.textContent = 'Referência copiada.'; }, falhou); } catch (e) { falhou(); }
    });
  });
  [].forEach.call(document.querySelectorAll('.est-fig'), function (g) {
    var l = g.querySelector('.est-leitura'); if (!l) return;
    l.textContent = 'Passe sobre o gráfico, ou toque nele, para ver os valores de cada ano.';
    [].forEach.call(g.querySelectorAll('.z'), function (z) {
      ['pointerenter', 'click'].forEach(function (ev) { z.addEventListener(ev, function () { l.textContent = z.getAttribute('data-l'); }); });
    });
  });
})();
