/*
 * Portaria n.º 11/2000, de 13 de janeiro — bases técnicas do cálculo do capital de remição
 * (tábua TD 88/90, taxa técnica de 5,25%). Tabela "Pensionistas de ambos os sexos".
 * Idade: a do aniversário mais próximo da data a que se reporta o cálculo.
 * Capital de remição = pensão anual × coeficiente.
 */
(function (root) {
  'use strict';
  var MCG = root.MCG || (root.MCG = {});
  MCG.tabelaRemicao = {
    fonte: 'Portaria n.º 11/2000, de 13 de janeiro (tabela de pensionistas de ambos os sexos)',
    coeficientes: {10:18.426,11:18.369,12:18.309,13:18.246,14:18.181,15:18.113,16:18.044,17:17.974,18:17.905,19:17.838,20:17.770,21:17.701,22:17.629,23:17.555,24:17.476,25:17.393,26:17.305,27:17.213,28:17.116,29:17.013,30:16.906,31:16.794,32:16.677,33:16.555,34:16.428,35:16.296,36:16.158,37:16.015,38:15.866,39:15.711,40:15.550,41:15.383,42:15.211,43:15.032,44:14.851,45:14.664,46:14.470,47:14.270,48:14.063,49:13.851,50:13.636,51:13.416,52:13.192,53:12.964,54:12.732,55:12.496,56:12.259,57:12.016,58:11.769,59:11.518,60:11.264,61:11.006,62:10.745,63:10.478,64:10.207,65:9.929,66:9.645,67:9.352,68:9.055,69:8.754,70:8.450,71:8.141,72:7.834,73:7.527,74:7.218,75:6.908,76:6.601,77:6.294,78:5.992,79:5.697,80:5.407,81:5.123,82:4.853,83:4.592,84:4.339,85:4.097,86:3.863,87:3.636,88:3.423,89:3.228,90:3.043,91:2.864,92:2.697,93:2.547,94:2.401,95:2.256,96:2.096,97:1.940,98:1.760,99:1.636,100:1.526,101:1.421,102:1.307,103:1.195,104:1.039,105:0.813,106:0.542},
    coeficiente: function (idade) {
      var c = this.coeficientes;
      if (idade < 10) return c[10];
      if (idade > 106) return c[106];
      return c[idade];
    }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = MCG.tabelaRemicao;
})(typeof globalThis !== 'undefined' ? globalThis : this);
