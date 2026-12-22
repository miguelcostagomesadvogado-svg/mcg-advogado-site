# MCG Legal Tools — notas técnicas

Ferramentas jurídicas em `/ferramentas/` (HTML estático, sem servidor). Os cálculos correm no navegador e nada é guardado.

## Estrutura
- `ferramentas/js/mcg-engine.js` — motor comum: datas, valores em euros, parâmetros com vigência (IAS, RMMG), registo de regras, relatório (com impressão em PDF), contacto por WhatsApp/e-mail e assistente por passos.
- `ferramentas/js/tabela-remicao.js` — coeficientes da Portaria n.º 11/2000.
- `ferramentas/js/regras-*.js` — regras de cada área. Cada regra tem id, norma, fórmula, vigência e estado de validação (`validacao: null` = pendente). Todas validadas pelo Dr. Miguel a 21/12/2026 (constante `VALIDADA`); uma regra nova ou alterada fica com `null` até ele a rever.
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
- **Limites** (decisão do Dr. Miguel): 1 relatório por dia por navegador e por email, 30 s entre pedidos, campo-armadilha para robôs, link válido 7 dias; o aviso «só é possível pedir um relatório por dia» tem de estar bem visível. Decisão do Dr. Miguel: não pôr frases a pedir para guardar o PDF nem a convidar a pessoa a contactar o escritório para reaver o relatório; o link expirado só sugere a análise sem compromisso (`js/config-envio.js`). No navegador são barreiras que dissuadem; o limite de 1 por dia por email é também verificado no Apps Script (abaixo).
- **Marca de água** no ecrã e em todas as páginas do PDF: «MCG Advogado · estimativa para uso pessoal · email · data do pedido».
- **Condições de utilização**: `ferramentas/condicoes-de-utilizacao.html`. Política de privacidade: parágrafo «Ferramentas jurídicas e relatório por email» em `informacao-legal.html`.

### Ligar o envio (Google Apps Script, gratuito)

O envio é feito pela conta Google do escritório, sem custos nem subscrições. O código está em `_docs/apps-script-relatorios.gs`. Em cada pedido: verifica o limite (1 por dia por email, controlado na folha de cálculo, ou seja, do lado do servidor), guarda o relatório completo em PDF no Google Drive (pasta «MCG Ferramentas — relatórios»), regista o pedido numa folha de cálculo com os consentimentos, envia o email à pessoa (com o link, válido 7 dias) e às 20h envia ao escritório um resumo dos pedidos do dia com os PDF. Cada pedido gasta 1 email: uma conta Gmail gratuita permite cerca de 100 por dia; com Google Workspace (pago) passa para cerca de 1500. Se a quota acabar, o site avisa a pessoa para tentar no dia seguinte.

1. Em script.google.com, com a conta Google do escritório: Novo projeto, colar o conteúdo de `_docs/apps-script-relatorios.gs`, guardar.
2. Pôr a capa da página de Facebook em `img/banner-email.jpg` (620 px de largura ou mais). Escolher a função `instalar` e carregar em Executar. Autorizar (Gmail, Drive, Folhas de cálculo). Cria a pasta, a folha de cálculo e o resumo diário das 20h.
3. Implementar → Nova implementação → tipo «Aplicação Web». Executar como: «Eu». Quem tem acesso: «Qualquer pessoa». Implementar e copiar o URL que termina em `/exec`.
4. Colar esse URL em `urlServico`, em `ferramentas/js/config-envio.js`.

Os dados do pedido (email, relatório, consentimentos) ficam no Google Drive do escritório; a Google atua como subcontratante.

## Etapa 2: acidentes de viação e proposta da seguradora (dez. 2026)

- Página `ferramentas/acidentes-de-viacao.html`, regras em `js/regras-acidentes-viacao.js`, interface em `js/app-acidentes-viacao.js`; código `av` no relatório por email.
- Método do escritório: valores futuros = custo anual × anos de esperança de vida (INE 2023-2025, interpolação entre a esperança à nascença e aos 65 anos) − 20 % (STJ 13.03.2025, proc. 1388/17.0T8OVR.P1.S1); ajuda de terceira pessoa ao valor/hora da RMMG × 14 ÷ 2080 (TRC 21.10.2014).
- Dano biológico patrimonial: rendimento anual (mínimo 14 × RMMG) × pontos ÷ 100 × anos de esperança de vida − 20 %.
- Morte: rendimento × anos de dependência − 20 % + funeral (art. 495.º CC). Sem dedução do 1/3 que a vítima gastaria consigo (decisão do Dr. Miguel, 21/12/2026: essa conta fica para as seguradoras).
- Danos não patrimoniais: valor mais alto encontrado em acórdãos 2021-2026 por escalão, mostrado como referência e NUNCA como teto (decisão dele: «não há tetos máximos»). Regra geral dele: na dúvida, sempre a favor do sinistrado.
- Danos não patrimoniais: não têm valor automático (equidade, art. 496.º CC); o relatório lista os elementos.
- Conferência da proposta: parcela a parcela ou valor global, com perguntas a fazer antes de responder (arts. 37.º a 40.º DL 291/2007).
- Regras AV-* validadas pelo Dr. Miguel a 21/12/2026.

## Regra «na dúvida, a favor do trabalhador / sinistrado» (Dr. Miguel, 21/12/2026)

Aplicada às calculadoras da Etapa 1 (aprovado por ele: «tudo aprovado»):
- Despedimento ilícito e resolução com justa causa: valor principal com 45 dias por ano (intervalo 15 a 45 à vista).
- Caducidade de contrato a termo iniciado antes de 1/5/2023: 24 dias por todo o contrato; a tese dos 24 dias só desde 1/5/2023 fica no alerta.
- Subsídio de férias vencido a 1 de janeiro: presume-se em falta, salvo se a pessoa indicar que o recebeu.
- IPATH: 70% de RA (100% no art. 18.º) e subsídio de elevada incapacidade a 100%.
- Bonificação 1,5 da TNI: aplicada por defeito a partir dos 50 anos (pode ser desligada).

## Créditos laborais (dez. 2026)

- Página `ferramentas/creditos-laborais.html`, regras em `js/regras-creditos-laborais.js`, interface em `js/app-creditos-laborais.js`; código `cl` no relatório por email. O Apps Script não precisa de alterações.
- Cálculo mês a mês: cada mês usa o salário, os acréscimos e o vencimento desse mês; arredonda-se ao cêntimo por mês. O relatório inclui o mapa mensal.
- O link do relatório leva a data da simulação (`dataRef`), para os juros não mudarem quando é aberto dias depois.
- Regras CL-* validadas pelo Dr. Miguel a 22/12/2026.
- Todos os anos, em janeiro: além da RMMG em `mcg-engine.js`, acrescentar o salário mínimo da Madeira na tabela `MADEIRA` das regras (o dos Açores é calculado: +5%).
- **Lançamento em dois tempos** (regra do Dr. Miguel: anunciar primeiro nas redes, uma ou duas semanas depois pôr no site). A página fica em linha só para quem tem o link. Na segunda fase, acrescentar: o cartão em `ferramentas/index.html` (hoje «Em preparação»), `sitemap.xml`, `llms.txt` e, em `_tools/percursos/gerar.py`, o menu «Ferramentas e guias» e `AREAS["trab"]["contas"]`; depois correr o script (atualiza também `pesquisa.json`).
- Designação (Dr. Miguel, 22/12/2026): «horas extra/trabalho suplementar», para o leigo e para o termo da lei.
