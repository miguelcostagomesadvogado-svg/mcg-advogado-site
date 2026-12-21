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

## Relatório completo por email (dez. 2026)

Decisão do Dr. Miguel: os cálculos continuam no navegador (sem servidor). Para travar o uso em massa:

- **Resumo livre, relatório completo por email.** Na calculadora aparecem só os totais. O relatório completo (parcelas, fórmulas, artigos, pressupostos, PDF) abre em `ferramentas/relatorio.html#r=…`, por um link que só chega ao email indicado. Os dados vão no fragmento `#`, que o navegador não envia a servidor nenhum; o cálculo é refeito no navegador (`js/app-relatorio.js`).
- **Consentimentos separados** (`js/mcg-relatorio.js`): envio do relatório (obrigatório), uso pessoal + condições de utilização (obrigatório), comunicações informativas (opcional, desmarcado).
- **Limites** (decisão do Dr. Miguel): 1 relatório por dia por navegador e por email, 30 s entre pedidos, campo-armadilha para robôs, link válido 7 dias; depois disso a página do relatório encaminha para o contacto com o escritório. Não pôr no email frases a pedir para guardar o PDF: se a pessoa o perder, deve contactar o escritório (`js/config-envio.js`). No navegador são barreiras que dissuadem; o limite de 1 por dia por email é também verificado no Apps Script (abaixo).
- **Marca de água** no ecrã e em todas as páginas do PDF: «MCG Advogado · estimativa para uso pessoal · email · data do pedido».
- **Condições de utilização**: `ferramentas/condicoes-de-utilizacao.html`. Política de privacidade: parágrafo «Ferramentas jurídicas e relatório por email» em `informacao-legal.html`.

### Ligar o envio (Google Apps Script, gratuito)

O envio é feito pela conta Google do escritório, sem custos nem subscrições. O código está em `_docs/apps-script-relatorios.gs`. Em cada pedido: verifica o limite (1 por dia por email, controlado na folha de cálculo, ou seja, do lado do servidor), guarda o relatório completo em PDF no Google Drive (pasta «MCG Ferramentas — relatórios»), regista o pedido numa folha de cálculo com os consentimentos, envia o email à pessoa (com o link, válido 7 dias; se o perder ou expirar, deve contactar o escritório) e envia ao escritório um aviso com o PDF em anexo. Quota de emails de uma conta Gmail gratuita: cerca de 100 destinatários por dia (2 por pedido); o script tem um teto de 40 pedidos por dia.

1. Em script.google.com, com a conta Google do escritório: Novo projeto, colar o conteúdo de `_docs/apps-script-relatorios.gs`, guardar.
2. Escolher a função `instalar` e carregar em Executar. Autorizar (Gmail, Drive, Folhas de cálculo). Cria a pasta e a folha de cálculo.
3. Implementar → Nova implementação → tipo «Aplicação Web». Executar como: «Eu». Quem tem acesso: «Qualquer pessoa». Implementar e copiar o URL que termina em `/exec`.
4. Colar esse URL em `urlServico`, em `ferramentas/js/config-envio.js`.

Os dados do pedido (email, relatório, consentimentos) ficam no Google Drive do escritório; a Google atua como subcontratante.
