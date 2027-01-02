/**
 * MCG Advogado — contador de cliques do site (Google Apps Script, gratuito, sem cookies).
 *
 * Corre na conta Google do escritório. Cada clique contado no site acrescenta uma linha a uma
 * folha de cálculo: dia, hora, tipo de clique, página onde aconteceu e página de destino.
 * Não recebe nem guarda nomes, emails, telefones, endereços IP, texto escrito pela pessoa
 * nem qualquer identificador do visitante. Não é possível saber quem clicou.
 *
 * Instalação (uma vez): ver _docs/contador.md.
 */

var NOME_FOLHA = 'MCG Site — cliques';
var TIPOS = ['percurso', 'whatsapp', 'telefone', 'marcar', 'indice', 'pesquisa', 'orientador', 'menu', 'simulador',
  'preparar-inicio', 'preparar-lista', 'preparar-copiar', 'preparar-imprimir', 'preparar-recomecar'];

function doPost(e) {
  try {
    var p = JSON.parse(e.postData.contents);
    var tipo = String(p.e || '');
    if (TIPOS.indexOf(tipo) === -1) return texto('ignorado');
    var agora = new Date();
    obterFolha().appendRow([
      Utilities.formatDate(agora, 'Europe/Lisbon', 'yyyy-MM-dd'),
      Utilities.formatDate(agora, 'Europe/Lisbon', 'HH'),
      tipo,
      limpar(p.p),
      limpar(p.d),
      limpar(p.n)
    ]);
    return texto('ok');
  } catch (erro) {
    return texto('erro');
  }
}

// Só aceita caminhos de páginas do site: letras, números, hífenes, barras, pontos e #.
function limpar(v) {
  v = String(v || '').slice(0, 120);
  return /^[a-zA-Z0-9\/\-_.#]*$/.test(v) ? v : '';
}

function texto(t) { return ContentService.createTextOutput(t); }

function obterFolha() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('FOLHA');
  var livro;
  if (id) {
    livro = SpreadsheetApp.openById(id);
  } else {
    livro = SpreadsheetApp.create(NOME_FOLHA);
    props.setProperty('FOLHA', livro.getId());
    var f = livro.getSheets()[0];
    f.setName('Cliques');
    f.appendRow(['Dia', 'Hora', 'Tipo', 'Página', 'Destino', 'Passo']);
    f.setFrozenRows(1);
    var r = livro.insertSheet('Resumo');
    r.getRange('A1').setValue('Cliques por tipo');
    r.getRange('A2').setFormula('=QUERY(Cliques!A:F;"select C, count(A) where C is not null group by C order by count(A) desc label count(A) \'Cliques\'";1)');
    r.getRange('D1').setValue('Passos do percurso mais usados');
    r.getRange('D2').setFormula('=QUERY(Cliques!A:F;"select F, E, count(A) where C = \'percurso\' group by F, E order by count(A) desc limit 30 label count(A) \'Cliques\'";1)');
    r.getRange('H1').setValue('Páginas de onde as pessoas contactam');
    r.getRange('H2').setFormula('=QUERY(Cliques!A:F;"select D, C, count(A) where C = \'whatsapp\' or C = \'telefone\' or C = \'marcar\' group by D, C order by count(A) desc limit 30 label count(A) \'Cliques\'";1)');
  }
  return livro.getSheetByName('Cliques');
}

// Correr uma vez, à mão, para criar a folha de cálculo e dar as autorizações.
function instalar() {
  var f = obterFolha();
  Logger.log('Folha criada: ' + f.getParent().getUrl());
}
