/* Interface da calculadora de acidentes de trabalho (usa MCG.regras.acidentesTrabalho) */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var ultimo = null, form = $('form-at');

  function tipo() { var r = form.querySelector('input[name="tipo"]:checked'); return r ? r.value : 'nenhuma'; }
  function mostrarTipo() {
    var t = tipo();
    [].forEach.call(form.querySelectorAll('[data-se]'), function (el) { el.classList.toggle('on', el.getAttribute('data-se') === t); });
  }
  [].forEach.call(form.querySelectorAll('input[name="tipo"]'), function (r) { r.addEventListener('change', mostrarTipo); });
  mostrarTipo();

  var nItp = 0;
  function maisItp() {
    var i = nItp++, d = document.createElement('div');
    d.className = 'itp-linha';
    d.innerHTML = '<div><label for="itp-d' + i + '">Dias</label><input id="itp-d' + i + '" class="itp-dias" type="number" min="0" step="1"></div>' +
      '<div><label for="itp-c' + i + '">Incapacidade (%)</label><input id="itp-c' + i + '" class="itp-coef" type="number" min="0" max="100" step="0.01"></div>' +
      '<button type="button" class="btn btn-line btn-mini" aria-label="Remover período">Remover</button>';
    d.querySelector('button').addEventListener('click', function () { d.remove(); });
    $('itp-lista').appendChild(d);
  }
  $('itp-mais').addEventListener('click', maisItp);

  function v(id) { return $(id).value; }
  function entradas() {
    return {
      dataAcidente: v('dataAcidente'), dataAlta: v('dataAlta'), dataNascimento: v('dataNascimento'), culpa: $('culpa').checked,
      salarioBase: v('salarioBase'), outrasMensais: v('outrasMensais'), refeicaoMensal: v('refeicaoMensal'), incluirRefeicao: $('incluirRefeicao').checked,
      subsidioFerias: v('subsidioFerias'), subsidioNatal: v('subsidioNatal'), outrasAnuais: v('outrasAnuais'), retribuicaoDeclaradaAnual: v('retribuicaoDeclaradaAnual'),
      diasITA: v('diasITA'), recebidoIT: v('recebidoIT'),
      itp: [].map.call(document.querySelectorAll('.itp-linha'), function (l) { return { dias: l.querySelector('.itp-dias').value, coef: l.querySelector('.itp-coef').value }; }),
      tipo: tipo(), coefIPP: v('coefIPP'), bonificacao: $('bonificacao').checked, coefOutras: v('coefOutras'), pessoasACargo: v('pessoasACargo'),
      morte: { conjuge: v('m-conjuge'), filhos: v('m-filhos'), ascendentes: v('m-ascendentes'), funeral: v('m-funeral'), orfaos: $('m-orfaos').checked, trasladacao: $('m-trasladacao').checked }
    };
  }

  var passos = MCG.passos(form, function (i) {
    if (i === 4) {
      var res = MCG.regras.acidentesTrabalho.calcular(entradas());
      if (res.erro) {
        ultimo = null;
        var e = res.erro;
        passos.ir(/salário/.test(e) ? 1 : /coeficiente|beneficiários/.test(e) ? 3 : 0);
        alertaPasso(e);
        return;
      }
      ultimo = res;
      MCG.renderRelatorio($('resultado'), res, { resumo: true });
      MCG.pedido.formulario($('pedido-relatorio'), { f: 'at', entradas: entradas, resultado: function () { return ultimo; } });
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

  var contacto = MCG.contacto({
    titulo: 'Pedido de análise: acidente de trabalho', assunto: 'Acidente de trabalho — pedido de análise',
    campos: [{ id: 'f-nome', rotulo: 'Nome', obrigatorio: true }, { id: 'f-tel', rotulo: 'Telefone/WhatsApp', obrigatorio: true }, { id: 'f-email', rotulo: 'E-mail' }, { id: 'f-pais', rotulo: 'País de residência', obrigatorio: true }, { id: 'f-empresa', rotulo: 'Situação' }, { id: 'f-obs', rotulo: 'O que pretende' }],
    resumo: function () { return ultimo ? MCG.resumoTexto(ultimo) : null; }
  });
})();
