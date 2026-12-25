# Página HTML de cada edição do MCG Semanal

Cada edição tem, além do PDF, uma página em `semanal/nN.html` (texto integral, para o Google e as IAs lerem).
Esta pasta não é publicada no site (começa por `_`).

## Como gerar a página de uma edição nova

1. O PDF digital tem de estar em `semanal/MCG_Semanal_nN.pdf`, a capa em `semanal/capa-nN.jpg`, e a edição já tem de constar
   do arquivo «Edições anteriores» de `semanal.html` e do JSON-LD (`PublicationIssue` com `issueNumber` e `datePublished`).
2. Ver a estrutura: `python3 -I _tools/semanal/conv.py semanal/MCG_Semanal_nN.pdf /tmp/nN.txt 80`
   (K: rótulo · ## título · ### subtítulo · R: diploma · P: parágrafo · T:/TH: linha de tabela · N: lista numerada · V: veredicto).
3. Os esquemas desenhados (setas, caixas) e algumas tabelas saem baralhados. Corrigir num ficheiro
   `_tools/semanal/correcoes-nN.json` (ver os exemplos n0 a n3): cada operação substitui `n` linhas a partir do índice `at`;
   `start` é o início esperado da linha (segurança); `keep: true` insere antes sem apagar. A linha de cabeçalho de uma tabela leva `TH:`.
4. Gerar: `python3 -I _tools/semanal/gen.py . N _tools/semanal/correcoes-nN.json`
5. No arquivo de `semanal.html`, a edição liga a `semanal/nN.html` e leva no fim ` · <a href="semanal/MCG_Semanal_nN.pdf">PDF</a>`;
   o `url` do `PublicationIssue` e a linha do `llms.txt` apontam para a página; acrescentar `semanal/nN.html` ao `sitemap.xml`.
6. Abrir a página e ler do princípio ao fim: nada baralhado, tabelas certas, comentários dentro da caixa «O meu comentário».
7. Página inicial: em `_tools/factos/factos.json`, atualizar `semanal.numero` e `semanal.periodo` e correr
   `python3 -I _tools/factos/factos.py` (o botão «Ler o n.º N» passa a apontar para a edição nova).
8. Antes de publicar: `python3 -I _tools/datas/datas.py` (datas de publicação e de revisão) e `python3 -I _tools/verificar.py`.
