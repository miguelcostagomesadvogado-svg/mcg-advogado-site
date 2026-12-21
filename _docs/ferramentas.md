# MCG Legal Tools — notas técnicas

Ferramentas jurídicas em `/ferramentas/` (HTML estático, sem servidor). Os cálculos correm no navegador e nada é guardado.

## Estrutura
- `ferramentas/js/mcg-engine.js` — motor comum: datas, valores em euros, parâmetros com vigência (IAS, RMMG), registo de regras, relatório (com impressão em PDF), contacto por WhatsApp/e-mail e assistente por passos.
- `ferramentas/js/tabela-remicao.js` — coeficientes da Portaria n.º 11/2000.
- `ferramentas/js/regras-*.js` — regras de cada área. Cada regra tem id, norma, fórmula, vigência e estado de validação (`validacao: null` = pendente; preencher com `{ por: 'Miguel Costa Gomes', data: 'AAAA-MM-DD' }` depois de revista).
- `ferramentas/js/app-*.js` — ligação de cada página ao formulário.
- `ferramentas/ferramentas.css` — estilos próprios e folha de impressão do relatório.

## Manutenção anual (janeiro)
1. Acrescentar o novo IAS e a nova RMMG em `mcg-engine.js` (tabelas `IAS` e `RMMG`).
2. Correr os testes: `node _testes/ferramentas.test.js`.

## Acrescentar uma ferramenta
1. Criar `ferramentas/js/regras-<area>.js` com `MCG.registarRegras([...])` e uma função `calcular(entradas)` que devolve `MCG.novoResultado(...)` preenchido (parcelas com fórmula e base legal, alertas, pressupostos, limitações).
2. Criar a página `ferramentas/<area>.html` a partir de uma das existentes e o respetivo `app-<area>.js`.
3. Acrescentar casos a `_testes/ferramentas.test.js`, o cartão em `ferramentas/index.html`, o `sitemap.xml` e o `llms.txt`.
