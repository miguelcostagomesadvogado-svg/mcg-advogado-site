/* Interface da calculadora de despedimento e contas finais (usa MCG.regras.despedimento) */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var ultimo = null, form = $('form-desp');

  function modalidade() { var r = form.querySelector('input[name="modalidade"]:checked'); return r ? r.value : ''; }
  function mostrarMod() {
    var m = modalidade();
    var el = form.querySelector('[data-se-termo]');
    el.classList.toggle('on', m === 'ilicito' || m === 'resolucao' || m === 'denuncia');
  }
  [].forEach.call(form.querySelectorAll('input[name="modalidade"]'), function (r) { r.addEventListener('change', mostrarMod); });
  mostrarMod();

  function v(id) { return $(id).value; }
  function entradas() {
    var m = modalidade();
    return {
      modalidade: m, admissao: v('admissao'), cessacao: v('cessacao'), avisoDias: v('avisoDias'),
      termoPrevisto: v('termoPrevisto'), contratoTermo: $('contratoTermo').checked && (m === 'ilicito' || m === 'resolucao' || m === 'denuncia'),
      rb: v('rb'), diuturnidades: v('diuturnidades'), outras: v('outras'), horasSemanais: v('horasSemanais'),
      diasFeriasNaoGozados: v('diasFeriasNaoGozados'), natalRecebido: v('natalRecebido'), horasFormacao: v('horasFormacao'), outrosCreditos: v('outrosCreditos'), subFeriasEmFalta: $('subFeriasEmFalta').checked,
      recibo: { compensacao: v('r-compensacao'), ferias: v('r-ferias'), subFerias: v('r-subFerias'), propFerias: v('r-propFerias'), propSubFerias: v('r-propSubFerias'), natal: v('r-natal'), formacao: v('r-formacao'), aviso: v('r-aviso') }
    };
  }

  var passos = MCG.passos(form, function (i) {
    if (i === 4) {
      var res = MCG.regras.despedimento.calcular(entradas());
      if (res.erro) {
        ultimo = null;
        passos.ir(res.erro.indexOf('retribuição') >= 0 ? 1 : 0);
        var fs = form.querySelector('[data-passo]:not([hidden])'), el = fs.querySelector('.err-passo');
        if (!el) { el = document.createElement('div'); el.className = 'err err-passo'; fs.insertBefore(el, fs.querySelector('.passo-acoes')); }
        el.textContent = res.erro; el.style.display = 'block';
        return;
      }
      ultimo = res;
      MCG.renderRelatorio($('resultado'), res, { resumo: true });
      MCG.pedido.formulario($('pedido-relatorio'), { f: 'desp', entradas: entradas, resultado: function () { return ultimo; } });
      $('resultado').classList.add('on');
      contacto.atualizar();
    }
  });
  form.addEventListener('input', function () { [].forEach.call(form.querySelectorAll('.err-passo'), function (e) { e.style.display = 'none'; }); });

  var contacto = MCG.contacto({
    titulo: 'Pedido de análise: cessação do contrato de trabalho', assunto: 'Despedimento / contas finais — pedido de análise',
    campos: [{ id: 'f-nome', rotulo: 'Nome', obrigatorio: true }, { id: 'f-tel', rotulo: 'Telefone/WhatsApp', obrigatorio: true }, { id: 'f-email', rotulo: 'E-mail' }, { id: 'f-pais', rotulo: 'País de residência', obrigatorio: true }, { id: 'f-situacao', rotulo: 'Situação' }, { id: 'f-obs', rotulo: 'O que pretende' }],
    resumo: function () { return ultimo ? MCG.resumoTexto(ultimo) : null; }
  });
})();
