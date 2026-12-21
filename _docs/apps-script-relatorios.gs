/**
 * MCG Legal Tools — envio do relatório por email e arquivo automático (Google Apps Script, gratuito).
 *
 * Corre na conta Google do escritório. Em cada pedido feito numa ferramenta do site:
 *   1. confirma o limite (1 relatório por dia por email, com teto diário global);
 *   2. guarda o relatório completo em PDF numa pasta do Google Drive;
 *   3. regista o pedido numa folha de cálculo (data, email, ferramenta, resumo, consentimentos, PDF);
 *   4. envia à pessoa o email com o link do relatório;
 *   5. uma vez por dia (20h), envia ao escritório um resumo dos pedidos do dia, com os PDF em anexo.
 *      Assim cada pedido gasta só 1 email da quota diária da conta Google.
 * A pasta e a folha de cálculo são criadas sozinhas no primeiro pedido.
 *
 * Instalação (uma vez): ver _docs/ferramentas.md, secção «Ligar o envio».
 */

var EMAIL_ESCRITORIO = 'miguelcostagomes-11209P@adv.oa.pt'; // recebe o aviso de cada pedido e as respostas das pessoas
var NOME_REMETENTE = 'MCG Advogado';
var LIMITE_POR_EMAIL_DIA = 1;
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
    if (deHoje.filter(function (l) { return String(l[1]).toLowerCase() === email; }).length >= LIMITE_POR_EMAIL_DIA)
      return resposta(false, 'Já pediu hoje um relatório para este email. Para outra simulação, peça uma análise sem compromisso ou volte amanhã.');
    if (MailApp.getRemainingDailyQuota() < 1)
      return resposta(false, 'Hoje já não é possível enviar mais relatórios. Tente amanhã ou peça uma análise sem compromisso.');

    var nome = Utilities.formatDate(new Date(), 'Europe/Lisbon', 'yyyy-MM-dd HH.mm') + ' — ' + p.ferramenta + ' — ' + email + '.pdf';
    var pdf = Utilities.newBlob(paginaPdf(p), 'text/html', 'relatorio.html').getAs('application/pdf').setName(nome);
    var ficheiro = obterPasta().createFile(pdf);

    folha.appendRow([new Date(), email, p.ferramenta, p.resumo, p.consentimentoEnvio ? 'Sim' : 'Não', p.usoPessoal ? 'Sim' : 'Não', p.consentimentoComunicacoes ? 'Sim' : 'Não', ficheiro.getUrl(), p.link]);

    MailApp.sendEmail({
      to: email, name: NOME_REMETENTE, replyTo: EMAIL_ESCRITORIO,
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

function emailPessoa(p) {
  return '<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#14223b;max-width:560px">' +
    '<p>Olá,</p><p>Obrigado por usar as ferramentas jurídicas da MCG Advogado. O relatório completo da sua simulação (' + esc(p.ferramenta) + ') está pronto.</p>' +
    '<p style="margin:22px 0"><a href="' + esc(p.link) + '" style="background:#c9a24a;color:#14223b;padding:12px 20px;border-radius:6px;text-decoration:none;font-weight:bold">Ver o relatório completo</a></p>' +
    '<p style="font-size:13px;color:#555">O link é pessoal e válido durante ' + Number(p.validadeDias || 7) + ' dias. Só é possível pedir um relatório por dia.</p>' +
    '<p><b>Resumo</b><br>' + esc(p.resumo).replace(/\n/g, '<br>') + '</p>' +
    '<p style="background:#f3efe6;border-left:4px solid #c9a24a;padding:10px 12px">Este resultado serve apenas para uma primeira avaliação e não deve ser apresentado como o valor final a reclamar. É sempre preferível que o contacto com a outra parte seja feito por advogado.</p>' +
    '<p>Se quiser que analisemos a sua situação, sem compromisso, basta responder a este email ou escrever-nos por WhatsApp para o +351 960 225 890.</p>' +
    '<p>Miguel Costa Gomes<br>Advogado, C.P. 11209P<br><a href="https://mcgadvogado.pt">mcgadvogado.pt</a></p></div>';
}

function paginaPdf(p) {
  var css = 'body{font-family:Arial,sans-serif;font-size:10pt;color:#000}h2{font-size:15pt;margin:4px 0}h3{font-size:12pt;margin:14px 0 4px}' +
    'table{width:100%;border-collapse:collapse}td,th{border-bottom:1px solid #ccc;padding:4px;text-align:left;vertical-align:top}' +
    '.formula,.base{display:block;font-size:8.5pt;color:#444}.kpis{margin:8px 0}.kpi{display:inline-block;border:1px solid #999;padding:6px 10px;margin:0 6px 6px 0}' +
    '.kpi small{display:block;font-size:8pt}.kpi b{font-size:13pt}.marca-agua,.no-print,.actions{display:none}.alert,.aviso-legal,.rel-lim{border-left:3px solid #c9a24a;padding:6px 8px;margin:8px 0}';
  return '<html><head><meta charset="utf-8"><style>' + css + '</style></head><body>' +
    '<p><b>MCG Advogado</b> · Miguel Costa Gomes, advogado, C.P. 11209P · cópia do escritório</p>' +
    '<p>Pedido de ' + esc(p.email) + ' em ' + esc(p.data) + ' · comunicações: ' + (p.consentimentoComunicacoes ? 'Sim' : 'Não') + '</p>' +
    String(p.relatorioHtml || '').replace(/<script[\s\S]*?<\/script>/gi, '') + '</body></html>';
}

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
  sh.appendRow(['Data', 'Email', 'Ferramenta', 'Resumo', 'Autoriza envio', 'Uso pessoal', 'Aceita comunicações', 'Relatório PDF', 'Link enviado']);
  sh.setFrozenRows(1);
  DriveApp.getFileById(ss.getId()).moveTo(obterPasta());
  props.setProperty('FOLHA', ss.getId());
  return sh;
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
    to: EMAIL_ESCRITORIO, name: 'MCG Ferramentas', subject: 'Ferramentas: ' + linhas.length + ' pedido(s) de relatório hoje',
    htmlBody: '<p>Pedidos de relatório de hoje (todos guardados na pasta «' + NOME_PASTA + '» do Google Drive):</p><table border="1" cellpadding="5" style="border-collapse:collapse"><tr><th>Hora</th><th>Email</th><th>Ferramenta</th><th>Aceita comunicações</th><th>Relatório</th></tr>' + corpo + '</table>',
    attachments: anexos
  });
}

/* Executar uma vez no editor: autoriza, cria a pasta, a folha e o acionador do resumo diário. */
function instalar() {
  obterPasta(); obterFolha();
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'resumoDiario') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('resumoDiario').timeBased().everyDays(1).atHour(20).inTimezone('Europe/Lisbon').create();
}

function resposta(ok, motivo) {
  return ContentService.createTextOutput(JSON.stringify({ ok: ok, motivo: motivo || '' })).setMimeType(ContentService.MimeType.JSON);
}
function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
