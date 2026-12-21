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
- **Limites** (decisão do Dr. Miguel): 1 relatório por dia por navegador e por email, 30 s entre pedidos, campo-armadilha para robôs, link válido 7 dias; depois disso a página do relatório encaminha para o contacto com o escritório. Não pôr no email frases a pedir para guardar o PDF: se a pessoa o perder, deve contactar o escritório (`js/config-envio.js`). São barreiras do lado do navegador: dissuadem, não impedem quem saiba programar. Complementar com os limites do EmailJS (abaixo).
- **Marca de água** no ecrã e em todas as páginas do PDF: «MCG Advogado · estimativa para uso pessoal · email · data do pedido».
- **Condições de utilização**: `ferramentas/condicoes-de-utilizacao.html`. Política de privacidade: parágrafo «Ferramentas jurídicas e relatório por email» em `informacao-legal.html`.

### Ligar o envio (EmailJS)

Enquanto `js/config-envio.js` tiver os campos vazios, funciona em modo de demonstração (não envia; mostra o link).

1. Criar conta em emailjs.com e ligar a caixa de email do escritório (Email Services → Add service). Copiar o *Service ID*.
2. Email Templates → Create. Campos: **To** `{{email}}`; **Bcc** o email do escritório (fica com cópia de cada pedido = registo do contacto); **Reply-To** o email do escritório; **Subject** `O seu relatório: {{ferramenta}}`. Corpo sugerido:

   > Olá,
   > Obrigado por usar as ferramentas da MCG Advogado. O relatório completo da sua simulação está aqui: {{link}} (válido durante 7 dias). Depois disso, ou se perder este email, contacte o escritório.
   > Resumo: {{resumo}}
   > Este resultado serve apenas para uma primeira avaliação e não deve ser apresentado como o valor final a reclamar. É sempre preferível que o contacto com a outra parte seja feito por advogado. Se quiser, responda a este email para pedir uma análise sem compromisso.
   > Miguel Costa Gomes, advogado, C.P. 11209P
   > (Pedido em {{data}} · comunicações informativas: {{consentimento_comunicacoes}})

   Copiar o *Template ID*.
3. Account → *Public Key*. Em Account → Security: restringir aos domínios `mcgadvogado.pt`, ativar o limite de pedidos e, se possível, desativar o histórico de conteúdos.
4. Pôr os três valores em `js/config-envio.js`.
