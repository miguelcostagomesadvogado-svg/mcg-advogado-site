/* Página do relatório completo: lê o link enviado por email, refaz o cálculo no navegador e mostra o relatório com marca de água. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var AVISO = {"at": "<p class=\"aviso-t\">Antes de contactar a seguradora ou o empregador</p><p>Esta ferramenta serve apenas para uma <b>primeira avaliação</b> da sua situação. Os valores são indicativos e <b>não devem ser apresentados à seguradora ou ao empregador como o valor final a reclamar</b>.</p><p>Por razões de transparência, segurança jurídica e salvaguarda dos seus direitos, é sempre preferível que o contacto com a seguradora e com o empregador seja feito por advogado. Assim evita aceitar uma alta, uma incapacidade ou uma proposta de pensão ou de capital que o prejudiquem, assegura que nenhuma prestação fica esquecida e a reclamação ganha outra autoridade, com menos incómodo e menos risco para si.</p><p><a href=\"#contacto-calc\">Pedir análise sem compromisso</a></p>", "desp": "<p class=\"aviso-t\">Antes de contactar o empregador</p><p>Esta ferramenta serve apenas para uma <b>primeira avaliação</b> da sua situação. Os valores são indicativos e <b>não devem ser apresentados ao empregador como o valor final a reclamar</b>.</p><p>Por razões de transparência, segurança jurídica e salvaguarda dos seus direitos, é sempre preferível que o contacto com o empregador seja feito por advogado. Assim evita assinar um acordo, um recibo de quitação ou uma carta que o prejudiquem, assegura que nenhum crédito fica esquecido e a reclamação ganha outra autoridade, com menos incómodo e menos risco para si, incluindo na relação com a empresa.</p><p><a href=\"#contacto-calc\">Pedir análise sem compromisso</a></p>", "cl": "<p class=\"aviso-t\">Antes de contactar o empregador</p><p>Esta ferramenta serve apenas para uma <b>primeira avaliação</b> da sua situação. Os valores são indicativos e <b>não devem ser apresentados ao empregador como o valor final a reclamar</b>.</p><p>Por razões de transparência, segurança jurídica e salvaguarda dos seus direitos, é sempre preferível que o contacto com o empregador seja feito por advogado. Assim evita assinar um recibo de quitação ou um acordo de pagamento que o prejudiquem, assegura que nenhum crédito fica esquecido e que o prazo para reclamar não se perde, e a reclamação ganha outra autoridade, com menos incómodo e menos risco para si, sobretudo se ainda trabalha na empresa.</p><p><a href=\"#contacto-calc\">Pedir análise sem compromisso</a></p>", "av": "<p class=\"aviso-t\">Antes de contactar a seguradora ou de aceitar a proposta</p><p>Esta ferramenta serve apenas para uma <b>primeira avaliação</b> da sua situação. Os valores são indicativos e <b>não devem ser apresentados à seguradora como o valor final a reclamar</b>, nem servir de base para aceitar uma proposta.</p><p>Por razões de transparência, segurança jurídica e salvaguarda dos seus direitos, é sempre preferível que o contacto com a seguradora seja feito por advogado. Assim evita prestar declarações, aceitar uma alta, uma avaliação de incapacidade ou uma proposta que o prejudiquem, ou assinar uma quitação que encerre o processo antes do tempo, assegura que nenhum dano fica esquecido (incluindo os tratamentos futuros) e a reclamação ganha outra autoridade, com menos incómodo e menos risco para si.</p><p><a href=\"#contacto-calc\">Pedir análise sem compromisso</a></p>"};
  var TITULO = { at: 'Relatório completo: acidente de trabalho', desp: 'Relatório completo: despedimento e contas finais', av: 'Relatório completo: acidente de viação', cl: 'Relatório completo: créditos laborais' };
  var m = /[#&]r=([A-Za-z0-9_-]+)/.exec(location.hash), p = m && MCG.pedido.descodificar(m[1]);
  function falha(t, contactar) {
    $('rel-aviso').hidden = true;
    $('resultado').innerHTML = '<div class="alert">' + t + '</div>' + (contactar ? '' : '<div class="actions"><a class="btn btn-navy" href="./">Ver as ferramentas</a></div>');
    if (contactar) {
      $('contacto-calc').querySelector('.sub').textContent = 'Se pretender que a sua situação seja analisada, fale connosco por WhatsApp ou por email. Respondemos em 24 horas úteis, sem compromisso.';
      var t2 = 'Olá Dr. Miguel, gostaria de uma análise sem compromisso da minha situação.';
      $('rel-wa').textContent = 'Falar por WhatsApp';
      $('rel-wa').href = 'https://wa.me/351960225890?text=' + encodeURIComponent(t2);
      $('rel-mail').href = 'mailto:miguelcostagomes-11209P@adv.oa.pt?subject=' + encodeURIComponent('Pedido de análise sem compromisso') + '&body=' + encodeURIComponent(t2);
    } else $('contacto-calc').hidden = true;
  }
  if (!p) return falha('Este link de relatório não é válido. Confirme que abriu o link completo enviado por email, ou faça uma nova simulação.');
  if (MCG.pedido.expirado(p, Date.now(), MCG.envio.validadeDias)) return falha('Este link de relatório expirou: os relatórios ficam disponíveis durante ' + MCG.envio.validadeDias + ' dias. Se quiser que a sua situação seja analisada por um advogado, peça uma análise sem compromisso.', true);
  var fer = MCG.pedido.FERRAMENTAS[p.f];
  var res = MCG.regras[fer.regras].calcular(p.d);
  if (res.erro) return falha('Não foi possível refazer o cálculo: ' + MCG.esc(res.erro));
  var dataPedido = MCG.data.pt(new Date(p.t));
  $('rel-titulo').textContent = TITULO[p.f];
  $('rel-aviso').innerHTML = AVISO[p.f];
  $('rel-impressao').textContent = 'Relatório pessoal de ' + p.e + ' · pedido em ' + dataPedido;
  MCG.renderRelatorio($('resultado'), res, { extra: res.conferencia ? res.conferencia.html : '', marca: { email: p.e, data: dataPedido } });
  var texto = 'Olá Dr. Miguel, gostaria de uma análise sem compromisso.\n\n' + MCG.resumoTexto(res);
  $('rel-wa').href = 'https://wa.me/351960225890?text=' + encodeURIComponent(texto);
  $('rel-mail').href = 'mailto:miguelcostagomes-11209P@adv.oa.pt?subject=' + encodeURIComponent(fer.nome + ' — pedido de análise') + '&body=' + encodeURIComponent(texto);
})();
