/* Interface da calculadora de acidentes de viação e da conferência da proposta da seguradora (usa MCG.regras.acidentesViacao) */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var ultimo = null, form = $('form-av');

  function situacao() { var r = form.querySelector('input[name="situacao"]:checked'); return r ? r.value : 'lesoes'; }
  function mostrarSituacao() {
    var s = situacao();
    [].forEach.call(form.querySelectorAll('[data-se]'), function (el) { el.classList.toggle('on', el.getAttribute('data-se') === s); });
    [].forEach.call(form.querySelectorAll('[data-so-lesoes]'), function (el) { el.hidden = s !== 'lesoes'; });
    $('lbl-nasc').firstChild.textContent = s === 'morte' ? 'Data de nascimento da vítima *' : 'Data de nascimento *';
  }
  [].forEach.call(form.querySelectorAll('input[name="situacao"]'), function (r) { r.addEventListener('change', mostrarSituacao); });
  mostrarSituacao();

  function v(id) { return $(id).value; }
  function entradas() {
    return {
      morte: situacao() === 'morte', dataAcidente: v('dataAcidente'), dataNascimento: v('dataNascimento'), sexo: v('sexo'), trabalho: $('trabalho').checked,
      rendimento: v('rendimento'), meses: v('meses'), dataConsolidacao: v('dataConsolidacao'),
      diasITA: v('diasITA'), diasITP: v('diasITP'), pctITP: v('pctITP'), pontosDFP: v('pontosDFP'), anosDependencia: v('anosDependencia'), funeral: v('funeral'),
      despesasMedicas: v('despesasMedicas'), despesasDeslocacoes: v('despesasDeslocacoes'), despesasOutras: v('despesasOutras'), danosMateriais: v('danosMateriais'),
      fisioSessoes: v('fisioSessoes'), fisioPreco: v('fisioPreco'), consultasAno: v('consultasAno'), consultaPreco: v('consultaPreco'), medicacaoAno: v('medicacaoAno'), outrasAno: v('outrasAno'),
      ajudaHorasPassado: v('ajudaHorasPassado'), ajudaHorasFuturo: v('ajudaHorasFuturo'),
      filhos: v('filhos'), progenitores: v('progenitores'), conjuge: $('conjuge').checked, sofrimento: $('sofrimento').checked,
      qd: v('qd'), danoEstetico: v('danoEstetico'), diasInternamento: v('diasInternamento'), cirurgias: v('cirurgias'), lazer: v('lazer'), sexual: $('sexual').checked,
      proposta: { perdas: v('p-perdas'), dfp: v('p-dfp'), naoPatrimoniais: v('p-dnp'), despesas: v('p-despesas'), materiais: v('p-materiais'), futuras: v('p-futuras'), ajuda: v('p-ajuda'), global: v('p-global') }
    };
  }

  var passos = MCG.passos(form, function (i) {
    if (i === 5) {
      var res = MCG.regras.acidentesViacao.calcular(entradas());
      if (res.erro) {
        ultimo = null;
        passos.ir(/consolidação/.test(res.erro) ? 1 : 0);
        alertaPasso(res.erro);
        return;
      }
      ultimo = res;
      MCG.renderRelatorio($('resultado'), res, { resumo: true });
      MCG.pedido.formulario($('pedido-relatorio'), { f: 'av', entradas: entradas, resultado: function () { return ultimo; } });
      $('resultado').classList.add('on');
      contacto.atualizar();
    }
  });
  function alertaPasso(t) {
    var fs = form.querySelector('[data-passo]:not([hidden])'), el = fs.querySelector('.err-passo');
    if (!el) { el = document.createElement('div'); el.className = 'err err-passo'; fs.insertBefore(el, fs.querySelector('.passo-acoes')); }
    el.textContent = t; el.style.display = 'block';
  }
  form.addEventListener('input', function () { [].forEach.call(form.querySelectorAll('.err-passo'), function (e) { e.style.display = 'none'; }); });
  if (/proposta/.test(location.hash)) { var c = $('calculadora'); if (c) c.scrollIntoView(); }

  var contacto = MCG.contacto({
    titulo: 'Pedido de análise: acidente de viação', assunto: 'Acidente de viação — pedido de análise',
    campos: [{ id: 'f-nome', rotulo: 'Nome', obrigatorio: true }, { id: 'f-tel', rotulo: 'Telefone/WhatsApp', obrigatorio: true }, { id: 'f-email', rotulo: 'E-mail' }, { id: 'f-pais', rotulo: 'País de residência', obrigatorio: true }, { id: 'f-situacao', rotulo: 'Situação' }, { id: 'f-obs', rotulo: 'O que pretende' }],
    resumo: function () { return ultimo ? MCG.resumoTexto(ultimo) : null; }
  });
})();
