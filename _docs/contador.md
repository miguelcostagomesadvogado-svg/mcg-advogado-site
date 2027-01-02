# Contador de cliques — notas técnicas (dez. 2026)

Decisão do Dr. Miguel (22/12/2026): medir os cliques com um contador próprio, sem cookies, em vez do Google Analytics.

## O que conta
Tipo de clique, página onde aconteceu, página de destino e, no bloco «Por onde continuar», o número do passo. Tipos: `percurso`, `whatsapp`, `telefone`, `marcar`, `indice`, `pesquisa`, `orientador`, `menu`, `simulador`. Na ferramenta «Preparar a minha consulta»: `preparar-inicio`, `preparar-lista`, `preparar-copiar`, `preparar-imprimir` e `preparar-recomecar`, sem o assunto escolhido nem os documentos assinalados.

Nunca envia o que a pessoa escreve (pesquisa, orientador, formulário), nem nomes, emails ou telefones. Não usa cookies nem identificadores. O Apps Script não recebe o endereço IP.

## Como funciona
- `menu.js`: bloco «Contador de cliques». Enquanto `CONTADOR` estiver vazio, nada é enviado.
- `_docs/apps-script-contador.gs`: acrescenta uma linha por clique à folha «MCG Site — cliques», na conta Google do escritório, com uma folha «Resumo».

## Ligar (uma vez)
1. Em script.google.com, com a conta Google do escritório: Novo projeto, colar o conteúdo de `_docs/apps-script-contador.gs`, guardar.
2. Escolher a função `instalar`, carregar em Executar e autorizar (Folhas de cálculo).
3. Implementar → Nova implementação → «Aplicação Web». Executar como: «Eu». Quem tem acesso: «Qualquer pessoa». Copiar o URL que termina em `/exec`.
4. Colar esse URL em `CONTADOR`, no bloco «Contador de cliques» de `menu.js`, e acrescentar à política de privacidade (`informacao-legal.html`, parágrafo «O que o site recolhe») a frase abaixo.

## Frase para a política de privacidade (só quando o contador for ligado)
«O site conta também, de forma anónima, os cliques em algumas ligações (por exemplo, nos contactos e nos simuladores), para se perceber que páginas são úteis. Essa contagem não usa cookies, não regista o que a pessoa escreve e não permite identificar quem clicou; fica guardada numa folha de cálculo na conta Google do escritório.»
