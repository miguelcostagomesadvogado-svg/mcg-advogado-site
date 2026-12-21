/* Configuração do envio do relatório por email.
   O envio é feito pela conta Google do escritório (Google Apps Script, gratuito): envia o email
   à pessoa, guarda o pedido numa folha de cálculo e o relatório em PDF no Google Drive.
   Enquanto urlServico estiver vazio, as ferramentas funcionam em modo de demonstração:
   nada é enviado e o link do relatório é mostrado no ecrã. Ver _docs/ferramentas.md. */
(function (root) {
  var MCG = root.MCG = root.MCG || {};
  MCG.envio = {
    urlServico: 'https://script.google.com/macros/s/AKfycbxQtjyhtPPMeFjx4-EESdJVD4yt8h717yiimwO3zuogrdlGPybmgjxSlnyJks38T5Ts/exec',         // endereço da aplicação web do Apps Script (…/exec)
    limiteDiario: 1,        // relatórios por dia, por navegador e por email
    intervaloSegundos: 30,  // tempo mínimo entre dois pedidos
    validadeDias: 7,        // o link do relatório deixa de abrir ao fim deste prazo
    extraSeguidor: 1,       // relatórios a mais por dia com o código de seguidor (o código é confirmado no Apps Script)
    // Reel no Instagram que explica cada simulador: o link só aparece no relatório quando estiver preenchido.
    reels: { at: '', desp: '', av: '' }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
