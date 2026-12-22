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
