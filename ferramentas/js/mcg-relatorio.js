/* MCG Legal Tools — relatório completo enviado por email.
   O resultado resumido fica livre no ecrã; o relatório completo (parcelas, fórmulas, artigos e PDF)
   só abre pelo link enviado para o email indicado. O link leva os dados do cálculo no fragmento (#),
   que o navegador não envia a nenhum servidor: o cálculo é refeito no navegador de quem abre o link.
   Barreiras ao uso em massa: confirmação do email (o link só chega à caixa de correio), limite diário,
   intervalo mínimo entre pedidos, campo-armadilha para robôs e marca de água pessoal no PDF. */
(function (root) {
  'use strict';
  var MCG = root.MCG = root.MCG || {};
  var CHAVE = 'mcg-pedidos-relatorio';

  function b64enc(s) {
    var b = typeof root.btoa === 'function' ? root.btoa(unescape(encodeURIComponent(s))) : Buffer.from(s, 'utf8').toString('base64');
    return b.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64dec(s) {
    s = String(s).replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    return typeof root.atob === 'function' ? decodeURIComponent(escape(root.atob(s))) : Buffer.from(s, 'base64').toString('utf8');
  }
  function emailValido(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(e || '').trim()); }
  function dia(ms) { return new Date(ms).toISOString().slice(0, 10); }

  var pedido = {
    FERRAMENTAS: {
      at: { nome: 'Acidentes de trabalho', pagina: 'acidentes-de-trabalho.html', regras: 'acidentesTrabalho' },
      desp: { nome: 'Despedimento e contas finais', pagina: 'despedimento.html', regras: 'despedimento' },
      av: { nome: 'Acidentes de viação', pagina: 'acidentes-de-viacao.html', regras: 'acidentesViacao' }
    },
    emailValido: emailValido,

    /* {f: id da ferramenta, e: email, t: data do pedido (ISO), d: dados introduzidos} -> texto para o link */
    codificar: function (o) { return b64enc(JSON.stringify({ v: 1, f: o.f, e: o.e, t: o.t, d: o.d })); },
    descodificar: function (s) {
      try {
        var o = JSON.parse(b64dec(s));
        if (!o || o.v !== 1 || !pedido.FERRAMENTAS[o.f] || !emailValido(o.e) || !o.t || typeof o.d !== 'object') return null;
        return o;
      } catch (x) { return null; }
    },
    expirado: function (o, agoraMs, validadeDias) { return agoraMs - Date.parse(o.t) > validadeDias * 86400000; },

    /* Regra do limite: estado guardado no navegador {dia, n, ultimo, emails:{email:n}} */
    podePedir: function (estado, email, agoraMs, cfg, codigo) {
      var hoje = dia(agoraMs), e = String(email).trim().toLowerCase();
      var s = estado && estado.dia === hoje ? estado : { dia: hoje, n: 0, ultimo: 0, emails: {} };
      var lim = cfg.limiteDiario + (codigo ? (cfg.extraSeguidor || 0) : 0);
      if (s.n >= lim || (s.emails[e] || 0) >= lim) return { ok: false, motivo: (codigo || !cfg.extraSeguidor ? (lim === 1 ? 'Já pediu hoje um relatório.' : 'Atingiu o limite de ' + lim + ' relatórios por dia.') + ' Para outra simulação, peça uma análise sem compromisso ou volte amanhã.' : 'Já pediu hoje um relatório. Se nos segue no Facebook ou no Instagram, indique o código de seguidor, que está na publicação fixada do nosso perfil, para pedir mais um relatório hoje.'), estado: s };
      if (s.ultimo && agoraMs - s.ultimo < cfg.intervaloSegundos * 1000) return { ok: false, motivo: 'Aguarde alguns segundos antes de pedir outro relatório.', estado: s };
      var novo = { dia: hoje, n: s.n + 1, ultimo: agoraMs, emails: Object.assign({}, s.emails) };
      novo.emails[e] = (novo.emails[e] || 0) + 1;
      return { ok: true, estado: novo };
    },

    /* Caixa "Receber o relatório completo por email", mostrada por baixo do resumo */
    formulario: function (el, cfg) {
      // cfg: { f: 'at'|'desp', entradas: function(), resultado: function() }
      var esc = MCG.esc, envio = MCG.envio, demo = !envio.urlServico;
      el.innerHTML =
        '<div class="pedido-rel no-print">' +
        '<h3>Receber o relatório completo por email</h3>' +
        '<p class="small">Gratuito. Inclui cada parcela com a fórmula e o artigo da lei aplicável, os pressupostos usados e o relatório em PDF. Enviamos um link para o seu email: o relatório abre a partir desse link.</p>' +
        '<div><label for="pr-email">O seu email *</label><input id="pr-email" type="email" autocomplete="email" inputmode="email" placeholder="nome@exemplo.pt"></div>' +
        '<div class="pr-armadilha" aria-hidden="true"><label for="pr-site">Não preencher</label><input id="pr-site" tabindex="-1" autocomplete="off"></div>' +
        '<label class="check"><input type="checkbox" id="pr-c1"> <span class="just">Peço o envio do relatório para este email e autorizo Miguel Costa Gomes, Advogado, a guardar o email e o relatório do cálculo para responder a este pedido, nos termos da <a href="../informacao-legal.html#privacidade" target="_blank">política de privacidade</a>. *</span></label>' +
        '<label class="check"><input type="checkbox" id="pr-c2"> <span class="just">Declaro que uso a ferramenta para a minha situação pessoal, e não no exercício de uma profissão, e aceito as <a href="condicoes-de-utilizacao.html" target="_blank">condições de utilização</a>. *</span></label>' +
        '<label class="check"><input type="checkbox" id="pr-c3"> <span class="just">Aceito receber, ocasionalmente, informação jurídica útil da MCG Advogado por email. É opcional e posso retirar este consentimento a qualquer momento.</span></label>' +
        '<p class="pr-limite"><b>Atenção: só é possível pedir um relatório por dia.</b> Confirme os dados da simulação antes de enviar.' + (envio.extraSeguidor ? ' Quem segue a MCG Advogado no <a href="https://www.facebook.com/advogados.portugal.mcg.miguelcostagomes" target="_blank" rel="noopener">Facebook</a> ou no <a href="https://www.instagram.com/mcg.advogado/" target="_blank" rel="noopener">Instagram</a> pode pedir mais um, com o código de seguidor publicado na publicação fixada do perfil.' : '') + '</p>' +
        (envio.extraSeguidor ? '<div><label for="pr-codigo">Código de seguidor (opcional)<span class="hint">Dá direito a mais um relatório hoje</span></label><input id="pr-codigo" autocomplete="off" autocapitalize="characters" spellcheck="false"></div>' : '') +
        '<div class="err" id="pr-err"></div>' +
        '<div class="actions"><button type="button" class="btn btn-gold" id="pr-enviar">Enviar o relatório para o meu email</button></div>' +
        '<div id="pr-ok" class="pr-ok" hidden></div>' +
        '<p class="small">O link do relatório é válido durante ' + envio.validadeDias + ' dias. O relatório é pessoal e leva o seu email e a data em marca de água.</p>' +
        '</div>';
      var $ = function (id) { return el.querySelector('#' + id); };
      function erro(t) { var e = $('pr-err'); e.textContent = t; e.style.display = t ? 'block' : 'none'; }
      // Página de espera: quem já pediu o relatório do dia fica convidado a seguir-nos entretanto
      function esperar() {
        var ok = $('pr-ok'); ok.hidden = false;
        ok.innerHTML = '<p class="siga-t">Enquanto espera, acompanhe-nos</p><p>Amanhã pode pedir um novo relatório. Até lá, os simuladores novos e a informação jurídica útil saem primeiro nas nossas redes.</p>' + botoesRedes();
      }
      function botoesRedes() {
        return '<div class="actions"><a class="btn btn-navy" href="https://www.facebook.com/advogados.portugal.mcg.miguelcostagomes" target="_blank" rel="noopener">Seguir no Facebook</a><a class="btn btn-navy" href="https://www.instagram.com/mcg.advogado/" target="_blank" rel="noopener">Seguir no Instagram</a><a class="btn btn-line" href="https://whatsapp.com/channel/0029Vb9oE4i42Dcn4D4Gr743" target="_blank" rel="noopener">Canal do WhatsApp</a></div>';
      }
      ['pr-email', 'pr-c1', 'pr-c2'].forEach(function (id) { $(id).addEventListener('input', function () { erro(''); }); $(id).addEventListener('change', function () { erro(''); }); });

      $('pr-enviar').addEventListener('click', function () {
        var email = $('pr-email').value.trim();
        if ($('pr-site').value) return; // robô
        if (!emailValido(email)) return erro('Indique um email válido.');
        if (!$('pr-c1').checked) return erro('Para enviarmos o relatório precisamos da sua autorização para o envio.');
        if (!$('pr-c2').checked) return erro('Confirme que a utilização é pessoal e que aceita as condições de utilização.');
        var estado = null; try { estado = JSON.parse(root.localStorage.getItem(CHAVE)); } catch (x) {}
        var codigo = $('pr-codigo') ? $('pr-codigo').value.trim().toUpperCase() : '';
        var lim = pedido.podePedir(estado, email, Date.now(), envio, codigo);
        if (!lim.ok) { erro(lim.motivo); return esperar(); }

        var res = cfg.resultado(), agora = new Date();
        var cod = pedido.codificar({ f: cfg.f, e: email, t: agora.toISOString(), d: cfg.entradas() });
        var link = new URL('relatorio.html#r=' + cod, root.location.href).href;
        var completo = document.createElement('div');
        MCG.renderRelatorio(completo, res, { extra: res.conferencia ? res.conferencia.html : '', marca: { email: email, data: MCG.data.pt(MCG.data.hoje()) }, semRedes: true });
        var params = {
          email: email, f: cfg.f, ferramenta: pedido.FERRAMENTAS[cfg.f].nome, link: link,
          resumo: MCG.resumoTexto(res), data: MCG.data.pt(MCG.data.hoje()), validadeDias: envio.validadeDias,
          consentimentoEnvio: true, usoPessoal: true, consentimentoComunicacoes: $('pr-c3').checked,
          relatorioHtml: completo.innerHTML, codigo: codigo, reel: (envio.reels && envio.reels[cfg.f]) || ''
        };
        var btn = $('pr-enviar'); btn.disabled = true; btn.textContent = 'A enviar…';
        function guardar() { try { root.localStorage.setItem(CHAVE, JSON.stringify(lim.estado)); } catch (x) {} }
        function sucesso() {
          guardar(); btn.textContent = 'Relatório enviado';
          var ok = $('pr-ok'); ok.hidden = false;
          ok.innerHTML = demo
            ? '<b>Modo de demonstração:</b> o envio de emails ainda não está ligado, por isso nada foi enviado. Em funcionamento, ' + esc(email) + ' recebia um email com este link: <a href="' + esc(link) + '" target="_blank">abrir o relatório completo</a>.'
            : '<p class="siga-t">Obrigado. O relatório vai a caminho.</p><p>Enviámos o relatório para <b>' + esc(email) + '</b>. Abra o email e carregue em «Ver o relatório completo». Se não o encontrar, veja a pasta de spam ou de promoções.</p><p>Enquanto espera, siga a MCG Advogado: os simuladores novos e a informação jurídica útil saem primeiro nas nossas redes.</p>' + botoesRedes();
        }
        if (demo) return sucesso();
        // text/plain evita o pedido prévio de CORS; o Apps Script responde em JSON
        fetch(envio.urlServico, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(params) })
          .then(function (r) { return r.json(); })
          .then(function (j) {
            if (j && j.ok) return sucesso();
            btn.disabled = false; btn.textContent = 'Enviar o relatório para o meu email';
            erro((j && j.motivo) || 'Não foi possível enviar agora. Tente de novo mais tarde ou peça uma análise sem compromisso.');
            if (j && /Já pediu hoje/.test(j.motivo || '')) esperar();
          })
          .catch(function () {
            btn.disabled = false; btn.textContent = 'Enviar o relatório para o meu email';
            erro('Não foi possível enviar agora. Tente de novo dentro de alguns minutos ou peça uma análise sem compromisso.');
          });
      });
    }
  };
  MCG.pedido = pedido;
})(typeof globalThis !== 'undefined' ? globalThis : this);
