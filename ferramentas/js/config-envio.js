/* Configuração do envio do relatório por email (EmailJS).
   Enquanto os três campos estiverem vazios, as ferramentas funcionam em modo de demonstração:
   nada é enviado e o link do relatório é mostrado no ecrã. Ver _docs/ferramentas.md. */
(function (root) {
  var MCG = root.MCG = root.MCG || {};
  MCG.envio = {
    emailjs: { publicKey: '', serviceId: '', templateId: '' },
    limiteDiario: 1,        // relatórios por dia, por navegador e por email
    intervaloSegundos: 30,  // tempo mínimo entre dois pedidos
    validadeDias: 7         // o link do relatório deixa de abrir ao fim deste prazo
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
