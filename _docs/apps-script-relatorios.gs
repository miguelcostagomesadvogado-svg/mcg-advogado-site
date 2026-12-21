/**
 * MCG Legal Tools — envio do relatório por email e arquivo automático (Google Apps Script, gratuito).
 *
 * Corre na conta Google do escritório. Em cada pedido feito numa ferramenta do site:
 *   1. confirma o limite (1 relatório por dia por email);
 *   2. guarda o relatório completo em PDF numa pasta do Google Drive;
 *   3. regista o pedido numa folha de cálculo (data, email, ferramenta, resumo, consentimentos, PDF);
 *   4. envia à pessoa o email com o link do relatório;
 *   5. uma vez por dia (20h), envia ao escritório um resumo dos pedidos do dia, com os PDF em anexo.
 *      Assim cada pedido gasta só 1 email da quota diária da conta Google.
 * A pasta e a folha de cálculo são criadas sozinhas no primeiro pedido.
 *
 * Instalação (uma vez): ver _docs/ferramentas.md, secção «Ligar o envio».
 */

// O email do escritório é o da conta Google onde o script corre (Gmail): envia os relatórios, recebe as respostas e o resumo diário.
function emailEscritorio() { return Session.getEffectiveUser().getEmail(); }
var NOME_REMETENTE = 'Miguel Costa Gomes · MCG Advogado';
var BANNER = 'https://mcgadvogado.pt/img/banner-email.jpg'; // capa da página de Facebook, mostrada no topo do email ('' para não mostrar)
var LIMITE_POR_EMAIL_DIA = 1;
var EXTRA_SEGUIDOR = 1; // relatórios a mais por dia com o código de seguidor
// O código de seguidor fica nas Propriedades do script (Configurações do projeto → Propriedades do script → CODIGO_SEGUIDOR).
// Pode mudá-lo todos os meses sem criar nova versão: basta publicá-lo na publicação fixada do Facebook e do Instagram.
function codigoSeguidor() { return String(PropertiesService.getScriptProperties().getProperty('CODIGO_SEGUIDOR') || 'SIGAMCG').trim().toUpperCase(); }
var NOME_PASTA = 'MCG Ferramentas — relatórios';
var NOME_FOLHA = 'MCG Ferramentas — pedidos de relatório';

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var p = JSON.parse(e.postData.contents);
    var email = String(p.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return resposta(false, 'Indique um email válido.');
    if (!p.consentimentoEnvio || !p.usoPessoal) return resposta(false, 'Faltam as autorizações obrigatórias.');
    if (!/^https:\/\/mcgadvogado\.pt\/ferramentas\/relatorio\.html#r=/.test(String(p.link || ''))) return resposta(false, 'Pedido inválido.');

    var folha = obterFolha();
    var hoje = Utilities.formatDate(new Date(), 'Europe/Lisbon', 'yyyy-MM-dd');
    var linhas = folha.getDataRange().getValues().slice(1);
    var deHoje = linhas.filter(function (l) { return Utilities.formatDate(new Date(l[0]), 'Europe/Lisbon', 'yyyy-MM-dd') === hoje; });
    var feitos = deHoje.filter(function (l) { return String(l[1]).toLowerCase() === email; }).length;
    var codigo = String(p.codigo || '').trim().toUpperCase(), cs = codigoSeguidor();
    var seguidor = !!codigo && !!cs && codigo === cs;
    if (feitos >= LIMITE_POR_EMAIL_DIA + (seguidor ? EXTRA_SEGUIDOR : 0)) {
      if (codigo && !seguidor && feitos < LIMITE_POR_EMAIL_DIA + EXTRA_SEGUIDOR)
        return resposta(false, 'O código de seguidor não está certo. Encontra o código deste mês na publicação fixada do nosso Facebook e Instagram.');
      return resposta(false, feitos >= LIMITE_POR_EMAIL_DIA + EXTRA_SEGUIDOR
        ? 'Já pediu hoje os relatórios possíveis para este email. Para outra simulação, peça uma análise sem compromisso ou volte amanhã.'
        : 'Já pediu hoje um relatório para este email. Se nos segue no Facebook ou no Instagram, indique o código de seguidor da publicação fixada para pedir mais um.');
    }
    if (MailApp.getRemainingDailyQuota() < 1)
      return resposta(false, 'Hoje já não é possível enviar mais relatórios. Tente amanhã ou peça uma análise sem compromisso.');

    var nome = Utilities.formatDate(new Date(), 'Europe/Lisbon', 'yyyy-MM-dd HH.mm') + ' — ' + p.ferramenta + ' — ' + email + '.pdf';
    var pdf = Utilities.newBlob(paginaPdf(p), 'text/html', 'relatorio.html').getAs('application/pdf').setName(nome);
    var ficheiro = obterPasta().createFile(pdf);

    folha.appendRow([new Date(), email, p.ferramenta, p.resumo, p.consentimentoEnvio ? 'Sim' : 'Não', p.usoPessoal ? 'Sim' : 'Não', p.consentimentoComunicacoes ? 'Sim' : 'Não', ficheiro.getUrl(), p.link]);

    MailApp.sendEmail({
      to: email, name: NOME_REMETENTE,
      subject: 'O seu relatório: ' + p.ferramenta,
      htmlBody: emailPessoa(p)
    });
    return resposta(true);
  } catch (x) {
    console.error(x);
    return resposta(false, 'Não foi possível enviar agora. Tente de novo dentro de alguns minutos ou peça uma análise sem compromisso.');
  } finally {
    lock.releaseLock();
  }
}

/* Email à pessoa, no modelo dos emails do escritório (cabeçalho MCG ADVOGADO, texto em Georgia, assinatura com redes sociais). */
function emailPessoa(p) {
  var CABECALHO = '' +
    '<table width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:collapse;margin:0"><tr><td bgcolor="#14223b" align="center" style="background-color:#14223b;padding:40px 16px 36px;text-align:center">' +
    '<div style="font-family:Didot,\'Bodoni 72\',\'Bodoni MT\',Georgia,\'Times New Roman\',serif;font-size:32px;line-height:38px;letter-spacing:10px;color:#f4f1ea;padding-left:8px">MCG ADVOGADO</div>' +
    '<div style="width:40px;height:1px;line-height:1px;font-size:0;background-color:#b8975a;margin:16px auto 14px">&nbsp;</div>' +
    '<div style="font-family:Helvetica,Arial,sans-serif;font-size:14px;line-height:20px;letter-spacing:5px;text-transform:uppercase;color:#a9b0bf;padding-left:4px">Miguel Costa Gomes</div>' +
    '<div style="font-family:Helvetica,Arial,sans-serif;font-size:12px;line-height:16px;letter-spacing:4px;text-transform:uppercase;color:#7f889b;padding:8px 0 0 4px">C.P. 11209P</div>' +
    '</td></tr></table>';
  var P = 'font-family:Georgia,serif;font-size:16px;color:#1d2433;line-height:1.5;margin:0 0 14px';
  var linhas = String(p.resumo || '').split('\n'), titulo = linhas.shift() || '';
  var tabela = linhas.map(function (l) {
    var i = l.lastIndexOf(': '), k = i > 0 ? l.slice(0, i) : l, v = i > 0 ? l.slice(i + 2) : '';
    var total = /^Total/i.test(k);
    return '<tr><td style="padding:9px 12px;border-bottom:1px solid #e4dccb;font-family:Georgia,serif;font-size:15px;color:#1d2433' + (total ? ';font-weight:bold' : '') + '">' + esc(k) + '</td>' +
      '<td align="right" style="padding:9px 12px;border-bottom:1px solid #e4dccb;font-family:Georgia,serif;font-size:15px;white-space:nowrap;color:' + (total ? '#14223b;font-weight:bold' : '#1d2433') + '">' + esc(v) + '</td></tr>';
  }).join('');
  var botao = function (href, icone, texto) {
    return '<td width="50%" style="padding:0 6px 8px 0"><a href="' + href + '" style="display:block;background-color:#14223b;border-radius:3px;padding:10px;text-decoration:none;color:#ffffff;white-space:nowrap" target="_blank">' +
      '<span style="display:inline-block;width:16px;text-align:center;vertical-align:middle;font-size:14px;font-weight:bold;color:#c9a961">' + icone + '</span>' +
      '<span style="vertical-align:middle;padding-left:9px;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;font-family:Helvetica,Arial,sans-serif">' + texto + '</span></a></td>';
  };
  var remetente = emailEscritorio();
  return '<div style="background:#f4f1ea;padding:0;margin:0"><div style="max-width:620px;margin:0 auto;background:#ffffff">' +
    (BANNER ? '<img src="' + BANNER + '" width="620" alt="MCG Advogado" style="display:block;width:100%;max-width:620px;height:auto;border:0">' : CABECALHO) +
    '<div style="padding:28px 28px 8px">' +
    '<p style="' + P + '">Exmo.(a) Senhor(a),</p>' +
    '<p style="' + P + '">Agradeço a utilização das ferramentas jurídicas da MCG Advogado. O relatório completo da sua simulação de <b>' + esc(p.ferramenta) + '</b> já está disponível, com cada parcela, a fórmula usada e o artigo da lei aplicável.</p>' +
    '<table cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 10px"><tr><td bgcolor="#14223b" style="background-color:#14223b;border-radius:3px">' +
    '<a href="' + esc(p.link) + '" target="_blank" style="display:inline-block;padding:14px 26px;font-family:Helvetica,Arial,sans-serif;font-size:13px;letter-spacing:2px;text-transform:uppercase;font-weight:bold;color:#ffffff;text-decoration:none">Ver o relatório completo</a></td></tr></table>' +
    '<p style="font-family:Helvetica,Arial,sans-serif;font-size:12px;color:#7f889b;margin:0 0 22px">O link é pessoal e válido durante ' + Number(p.validadeDias || 7) + ' dias. Só é possível pedir um relatório por dia (dois com o código de seguidor).</p>' +
    (p.reel ? '<p style="' + P + '">Explicamos como ler este cálculo num vídeo curto no nosso Instagram: <a href="' + esc(p.reel) + '" target="_blank" style="color:#14223b">ver o vídeo</a>.</p>' : '') +
    '<div style="font-family:Helvetica,Arial,sans-serif;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#a8853f;font-weight:bold;margin:0 0 6px">' + esc(titulo) + '</div>' +
    '<table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;border-top:2px solid #a8853f;margin:0 0 22px">' + tabela + '</table>' +
    '<div style="background:#f4f1ea;border-left:4px solid #b8975a;padding:14px 16px;margin:0 0 20px;font-family:Georgia,serif;font-size:15px;line-height:1.5;color:#1d2433">' +
    'Este resultado serve apenas para uma <b>primeira avaliação</b> e não deve ser apresentado como o valor final a reclamar. Por razões de transparência e segurança jurídica, é sempre preferível que o contacto com a seguradora, o empregador ou a outra parte seja feito por advogado.</div>' +
    '<p style="' + P + '">Se pretender que analise a sua situação, sem compromisso, basta responder a este email ou escrever-me por WhatsApp.</p>' +
    '<p style="' + P + '">Para receber os novos simuladores e informação jurídica útil, siga a MCG Advogado no <a href="https://www.facebook.com/advogados.portugal.mcg.miguelcostagomes" target="_blank" style="color:#14223b">Facebook</a> e no <a href="https://www.instagram.com/mcg.advogado/" target="_blank" style="color:#14223b">Instagram</a>, ou junte-se ao <a href="https://whatsapp.com/channel/0029Vb9oE4i42Dcn4D4Gr743" target="_blank" style="color:#14223b">canal no WhatsApp</a>.</p>' +
    '<p style="' + P + '">Com os melhores cumprimentos,</p>' +
    '<div style="border-top:2px solid #a8853f;padding-top:14px;margin-top:22px">' +
    '<div style="font-family:Didot,\'Bodoni 72\',\'Bodoni MT\',Georgia,serif;font-size:19px;font-style:italic;color:#14223b">Miguel Costa Gomes</div>' +
    '<div style="font-family:Helvetica,Arial,sans-serif;font-size:12px;letter-spacing:1px;text-transform:uppercase;color:#a8853f;font-weight:bold;padding:3px 0 12px">Advogado · Cédula profissional 11209P</div>' +
    '<div style="padding:0 0 8px;white-space:nowrap;font-family:Helvetica,Arial,sans-serif"><a href="https://wa.me/351960225890" style="text-decoration:none" target="_blank"><span style="font-size:15px;color:#a8853f">☎︎</span><span style="padding-left:6px;font-size:11px;letter-spacing:1px;text-transform:uppercase;font-weight:bold;color:#a8853f">WhatsApp</span><span style="padding-left:8px;font-size:14px;color:#14223b;text-decoration:underline">+351 960 225 890</span></a></div>' +
    '<div style="padding:0 0 8px;white-space:nowrap;font-family:Helvetica,Arial,sans-serif"><a href="mailto:' + esc(remetente) + '" style="text-decoration:none" target="_blank"><span style="font-size:15px;color:#a8853f">✉︎</span><span style="padding-left:8px;font-size:14px;color:#14223b;text-decoration:underline">' + esc(remetente) + '</span></a></div>' +
    '<table cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:360px;margin-top:8px">' +
    '<tr>' + botao('https://mcgadvogado.pt', '◎', 'Site') + botao('https://mcgadvogado.pt/colaboracoes.html', '∞', 'Parcerias') + '</tr>' +
    '<tr>' + botao('https://www.facebook.com/advogados.portugal.mcg.miguelcostagomes', 'f', 'Facebook') + botao('https://www.instagram.com/mcg.advogado/', '◻', 'Instagram') + '</tr>' +
    '<tr>' + botao('https://www.youtube.com/@mcgadvogado', '▶', 'YouTube') + botao('https://www.tiktok.com/@mcg.advogado', '♪', 'TikTok') + '</tr>' +
    '<tr>' + botao('https://whatsapp.com/channel/0029Vb9oE4i42Dcn4D4Gr743', '☎︎', 'Canal WhatsApp') + botao('https://maps.google.com/?cid=12124822579866526412', '★', 'Avaliações') + '</tr>' +
    '</table></div>' +
    '<p style="font-family:Helvetica,Arial,sans-serif;font-size:11px;line-height:1.5;color:#9aa0ab;margin:24px 0 18px">Recebeu este email porque pediu um relatório em mcgadvogado.pt/ferramentas. Os seus dados são tratados nos termos da <a href="https://mcgadvogado.pt/informacao-legal.html#privacidade" style="color:#9aa0ab">política de privacidade</a>.</p>' +
    '</div></div></div>';
}

function paginaPdf(p) {
  var css = 'body{font-family:Arial,sans-serif;font-size:10pt;color:#000}h2{font-size:15pt;margin:4px 0}h3{font-size:12pt;margin:14px 0 4px}' +
    'table{width:100%;border-collapse:collapse}td,th{border-bottom:1px solid #ccc;padding:4px;text-align:left;vertical-align:top}' +
    '.formula,.base{display:block;font-size:8.5pt;color:#444}.kpis{margin:8px 0}.kpi{display:inline-block;border:1px solid #999;padding:6px 10px;margin:0 6px 6px 0}' +
    '.kpi small{display:block;font-size:8pt}.kpi b{font-size:13pt}.marca-agua,.no-print,.actions{display:none}.alert,.aviso-legal,.rel-lim{border-left:3px solid #c9a24a;padding:6px 8px;margin:8px 0}';
  return '<html><head><meta charset="utf-8"><style>' + css + '</style></head><body>' +
    '<p><b>MCG Advogado</b> · Miguel Costa Gomes, advogado, C.P. 11209P · cópia do escritório</p>' +
    '<p>Pedido de ' + esc(p.email) + ' em ' + esc(p.data) + ' · comunicações: ' + (p.consentimentoComunicacoes ? 'Sim' : 'Não') + '</p>' +
    String(p.relatorioHtml || '').replace(/<script[\s\S]*?<\/script>/gi, '') +
    '<table style="margin-top:14px;border-top:1px solid #999"><tr><td style="width:80px;border:0"><img src="' + QR_INSTAGRAM + '" width="72" height="72" alt="QR Instagram"></td>' +
    '<td style="border:0;font-size:9pt;text-align:left"><b>Acompanhe as atualizações da lei e os novos simuladores</b><br>Instagram: instagram.com/mcg.advogado · Facebook: MCG Advogado · mcgadvogado.pt/ferramentas</td></tr></table>' +
    '</body></html>';
}

// Código QR para o Instagram da MCG (instagram.com/mcg.advogado), embutido para o PDF não depender de imagens externas.
var QR_INSTAGRAM = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAQgAAAEICAIAAAAslP2oAAAE9UlEQVR4nO3dwW1sJwBA0Tj6LaSCtJHy00YqSBGTTTaRLgsiEPB9ztqe92bGV0gPA1+fz+cX4L9+PX0DcCNhQBAGBGFAEAYEYUAQBgRhQBAGBGFAEAYEYUAQBgRhQBAGhB+zv/Db73/suI/l/v7rzyWvM/t+V113ZHQ/o+uu+r52v/5us9+LEQOCMCAIA4IwIAgDgjAgCAPC9DzGyO7n9yO7n6PPvq9T8wy3zbe8/vdgxIAgDAjCgCAMCMKAIAwIwoCwbB5jZPd6gFm3zXvMzm+8vs7ktr+HESMGBGFAEAYEYUAQBgRhQBAGhO3zGK84tR/U7tdfNa/y3RgxIAgDgjAgCAOCMCAIA4IwIJjH+Ndt506MzF73lfMrbmPEgCAMCMKAIAwIwoAgDAjCgLB9HuO7/X//7LzHbftc7d7P6pW/ByMGBGFAEAYEYUAQBgRhQBAGhGXzGK//3/+qcype//lVXv97MGJAEAYEYUAQBgRhQBAGBGFAmJ7HeOX/6Vd5/XyJ3fdz2/tdxYgBQRgQhAFBGBCEAUEYEIQB4evz+Uz9wqlzJGater6+aj3Dbesudr+v3XbPnxgxIAgDgjAgCAOCMCAIA4IwIEzPY4ycet4/65V5idnrvu6279eIAUEYEIQBQRgQhAFBGBCEAWHZeoyR285hOLUP0m3neY+sus/X95syYkAQBgRhQBAGBGFAEAYEYUA4th7j1PnTI7etr3jlcxt5ZV+sESMGBGFAEAYEYUAQBgRhQBAGhO3rMU5ZdV7HbfMDI6+/r9vu34gBQRgQhAFBGBCEAUEYEIQBYdl6jFm7n1uvev3dr/Ozno9xah2F8zFgI2FAEAYEYUAQBgRhQBAGhO3zGK88t1513d1u22/qtvmiVYwYEIQBQRgQhAFBGBCEAUEYEH7M/sKp59arXn/3PMBt52msep1V39dtn8OIEQOCMCAIA4IwIAgDgjAgCAPC9nO+R3avx1jltvUMs37WeRLrMeAAYUAQBgRhQBAGBGFAEAaE7ed837YeY/Z1Zp3aR2u3277H3etejBgQhAFBGBCEAUEYEIQBQRgQpveVGjl1Tvap5/rf7dyPU/MJs+wrBRsJA4IwIAgDgjAgCAOCMCAsm8c4Zfc6gd1m73P3vk8jqz7n2fs/NU9ixIAgDAjCgCAMCMKAIAwIwoCwbF+pV86ROHXOw+vX3e3UvlUjRgwIwoAgDAjCgCAMCMKAIAwIy875fsVt53usuu5t50uM3DZPMmLEgCAMCMKAIAwIwoAgDAjCgLD9nO9TXlkf8ord8ySr7mcVIwYEYUAQBgRhQBAGBGFAEAaE7ed877bqfIZTXl8Xsep+bjsf3YgBQRgQhAFBGBCEAUEYEIQBYfs537c9L1913dv2p9p9fvap+Z9V72uWEQOCMCAIA4IwIAgDgjAgCAPC9nmMV5xaV3Dq/O9V9zOy+z53vy8jBgRhQBAGBGFAEAYEYUAQBgTzGP/TqfmHU/tQjdy2r5f1GLCRMCAIA4IwIAgDgjAgCAPC9nmMU/tBjeze32nVdW87N2PV/lS3nRc+YsSAIAwIwoAgDAjCgCAMCMKA8PX5fKZ+4bZzskdue75+27qIkVfmGXZ/nkYMCMKAIAwIwoAgDAjCgCAMCNPzGPAdGDEgCAOCMCAIA4IwIAgDgjAgCAOCMCAIA4IwIAgDgjAgCAOCMCD8AzHeQP/aYnHQAAAAAElFTkSuQmCC';

function obterPasta() {
  var props = PropertiesService.getScriptProperties(), id = props.getProperty('PASTA');
  if (id) try { return DriveApp.getFolderById(id); } catch (x) {}
  var pasta = DriveApp.createFolder(NOME_PASTA);
  props.setProperty('PASTA', pasta.getId());
  return pasta;
}

function obterFolha() {
  var props = PropertiesService.getScriptProperties(), id = props.getProperty('FOLHA');
  if (id) try { return SpreadsheetApp.openById(id).getSheets()[0]; } catch (x) {}
  var ss = SpreadsheetApp.create(NOME_FOLHA), sh = ss.getSheets()[0];
  sh.appendRow(['Data', 'Email', 'Ferramenta', 'Resumo', 'Autoriza envio', 'Uso pessoal', 'Aceita comunicações', 'Relatório PDF', 'Link enviado', 'Seguimento']);
  sh.setFrozenRows(1);
  DriveApp.getFileById(ss.getId()).moveTo(obterPasta());
  props.setProperty('FOLHA', ss.getId());
  return sh;
}

/* Email de seguimento (acionador diário às 10h, criado por instalar()):
   3 dias depois do pedido, só a quem aceitou receber informação (3.ª caixa), um email por endereço.
   Fica registado na coluna «Seguimento» da folha, para nunca ser enviado duas vezes. */
var DIAS_SEGUIMENTO = 3;
function seguimento() {
  var folha = obterFolha(), dados = folha.getDataRange().getValues();
  if (dados[0].length < 10 || dados[0][9] !== 'Seguimento') folha.getRange(1, 10).setValue('Seguimento');
  var alvo = Utilities.formatDate(new Date(Date.now() - DIAS_SEGUIMENTO * 86400000), 'Europe/Lisbon', 'yyyy-MM-dd');
  var feitos = {};
  dados.forEach(function (l) { if (l[9]) feitos[String(l[1]).toLowerCase()] = true; });
  for (var i = 1; i < dados.length; i++) {
    var l = dados[i], email = String(l[1]).toLowerCase();
    if (Utilities.formatDate(new Date(l[0]), 'Europe/Lisbon', 'yyyy-MM-dd') !== alvo || l[6] !== 'Sim' || l[9] || feitos[email]) continue;
    if (MailApp.getRemainingDailyQuota() < 5) break; // guarda quota para os relatórios
    MailApp.sendEmail({ to: email, name: NOME_REMETENTE, subject: 'Conseguiu ver o seu relatório?', htmlBody: emailSeguimento(l[2], l[8]) });
    folha.getRange(i + 1, 10).setValue('Enviado em ' + Utilities.formatDate(new Date(), 'Europe/Lisbon', 'dd/MM/yyyy'));
    feitos[email] = true;
  }
}
function emailSeguimento(ferramenta, link) {
  var P = 'font-family:Georgia,serif;font-size:16px;line-height:1.6;color:#1d2433;margin:0 0 14px';
  var btn = function (href, t) { return '<td style="padding:0 8px 8px 0"><a href="' + href + '" target="_blank" style="display:inline-block;background:#14223b;color:#ffffff;padding:11px 18px;border-radius:3px;font-family:Helvetica,Arial,sans-serif;font-size:12px;letter-spacing:1px;text-transform:uppercase;font-weight:bold;text-decoration:none">' + t + '</a></td>'; };
  return '<div style="background:#f4f1ea;padding:0;margin:0"><div style="max-width:620px;margin:0 auto;background:#ffffff">' +
    (BANNER ? '<img src="' + BANNER + '" width="620" alt="MCG Advogado" style="display:block;width:100%;max-width:620px;height:auto;border:0">' : '') +
    '<div style="padding:28px 28px 8px">' +
    '<p style="' + P + '">Exmo.(a) Senhor(a),</p>' +
    '<p style="' + P + '">Há três dias pediu o relatório da simulação de <b>' + esc(ferramenta) + '</b> nas ferramentas da MCG Advogado. Escrevo apenas para confirmar que o conseguiu abrir: o link continua válido mais alguns dias (<a href="' + esc(link) + '" target="_blank" style="color:#14223b">ver o relatório</a>).</p>' +
    '<p style="' + P + '">Se tiver dúvidas sobre o resultado, posso analisar a sua situação, sem compromisso. Basta responder a este email ou escrever-me por WhatsApp para o +351 960 225 890.</p>' +
    '<p style="' + P + '">Os simuladores novos e a informação jurídica útil saem primeiro nas nossas redes:</p>' +
    '<table cellpadding="0" cellspacing="0" border="0" style="margin:0 0 14px"><tr>' + btn('https://www.facebook.com/advogados.portugal.mcg.miguelcostagomes', 'Facebook') + btn('https://www.instagram.com/mcg.advogado/', 'Instagram') + btn('https://whatsapp.com/channel/0029Vb9oE4i42Dcn4D4Gr743', 'Canal WhatsApp') + '</tr></table>' +
    '<p style="' + P + '">Com os melhores cumprimentos,</p><p style="' + P + '"><b>Miguel Costa Gomes</b><br>Advogado · Cédula profissional 11209P</p>' +
    '<p style="font-family:Helvetica,Arial,sans-serif;font-size:11px;line-height:1.5;color:#9aa0ab;margin:24px 0 18px">Recebeu este email porque, ao pedir o relatório em mcgadvogado.pt/ferramentas, aceitou receber informação da MCG Advogado. Se não quiser receber mais emails, responda com a palavra REMOVER.</p>' +
    '</div></div></div>';
}

/* Resumo diário para o escritório (acionador às 20h, criado por instalar()). */
function resumoDiario() {
  var hoje = Utilities.formatDate(new Date(), 'Europe/Lisbon', 'yyyy-MM-dd');
  var linhas = obterFolha().getDataRange().getValues().slice(1).filter(function (l) { return Utilities.formatDate(new Date(l[0]), 'Europe/Lisbon', 'yyyy-MM-dd') === hoje; });
  if (!linhas.length) return;
  var anexos = [], corpo = linhas.map(function (l) {
    var id = (String(l[7]).match(/[-\w]{25,}/) || [])[0];
    if (id && anexos.length < 20) try { anexos.push(DriveApp.getFileById(id).getBlob()); } catch (x) {}
    return '<tr><td>' + esc(Utilities.formatDate(new Date(l[0]), 'Europe/Lisbon', 'HH:mm')) + '</td><td>' + esc(l[1]) + '</td><td>' + esc(l[2]) + '</td><td>' + esc(l[6]) + '</td><td><a href="' + esc(l[7]) + '">PDF</a></td></tr>';
  }).join('');
  MailApp.sendEmail({
    to: emailEscritorio(), name: 'MCG Ferramentas', subject: 'Ferramentas: ' + linhas.length + ' pedido(s) de relatório hoje',
    htmlBody: '<p>Pedidos de relatório de hoje (todos guardados na pasta «' + NOME_PASTA + '» do Google Drive):</p><table border="1" cellpadding="5" style="border-collapse:collapse"><tr><th>Hora</th><th>Email</th><th>Ferramenta</th><th>Aceita comunicações</th><th>Relatório</th></tr>' + corpo + '</table>',
    attachments: anexos
  });
}

/* Executar uma vez no editor: autoriza, cria a pasta, a folha e o acionador do resumo diário. */
function instalar() {
  obterPasta(); obterFolha();
  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty('CODIGO_SEGUIDOR')) props.setProperty('CODIGO_SEGUIDOR', 'SIGAMCG');
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'resumoDiario') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('resumoDiario').timeBased().everyDays(1).atHour(20).inTimezone('Europe/Lisbon').create();
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'seguimento') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('seguimento').timeBased().everyDays(1).atHour(10).inTimezone('Europe/Lisbon').create();
}

function resposta(ok, motivo) {
  return ContentService.createTextOutput(JSON.stringify({ ok: ok, motivo: motivo || '' })).setMimeType(ContentService.MimeType.JSON);
}
function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
