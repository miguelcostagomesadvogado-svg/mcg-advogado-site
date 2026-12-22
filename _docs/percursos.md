# Menu e percursos — notas técnicas (dez. 2026)

Origem: plano de experiência do utilizador aprovado pelo Dr. Miguel a 22/12/2026 («implementar praticamente todas as ideias; só ficam de fora as que chocarem com o que fazemos de forma estrutural»).

## O que existe
- **Menu comum** das páginas em português: «O que precisa?» (situações por área), «Ferramentas e guias», O advogado, Honorários, Avenças, MCG Semanal, Contactos. Os dois primeiros abrem um painel (`<details class="mm">`); `menu.js` fecha-os ao clicar fora ou com Escape.
- **Bloco «Por onde continuar»** no fim das páginas de área, de situação, dos artigos, dos guias e dos simuladores: perceber a situação, fazer as contas, preparar-se, ver o que mudou (MCG Semanal) e falar com o advogado. Substitui o antigo «Leia também»; as ligações que este tinha e o percurso não cobre ficam em «Veja também».
- **Edições do MCG Semanal**: bloco «Nesta edição» com as áreas tratadas.
- Estilos no fim de `style.css` (bloco «v4»).

## Como manter
Tudo é gerado por `_tools/percursos/gerar.py` (correr na raiz; pode repetir-se sem estragar nada).
- Página, guia, artigo ou simulador novo: acrescentar em `AREAS` e correr o script.
- Nova edição do MCG Semanal: acrescentar em `SEMANAL`, em `EDICOES` e na lista `semanal` das áreas tratadas.

## Regras do escritório a respeitar
- Acidentes de trabalho e de viação: o passo final é sempre «Contacto sem compromisso», nunca a consulta de 100 €.
- Não acrescentar junto dos 100 € frases a explicar a exceção dos acidentes (decisão do Dr. Miguel, 22/12/2026).
- As páginas em inglês (`en/`) têm só o painel «What do you need?», construído a partir das situações de `en/index.html`.

## Segunda fase (dez. 2026)
- **Pesquisa no menu**: campo «Procurar no site» no painel «O que precisa?». O índice é `pesquisa.json` (gerado pelo script); as palavras do dia a dia de cada área estão em `CHAVES`. O que a pessoa escreve fica no navegador: não vai para o endereço nem para nenhum servidor.
- **Índice «Nesta página»**: gerado nas páginas com quatro ou mais secções; o script dá um `id` aos `<h2>` que não o têm.
- **Listas de documentos para assinalar**: qualquer `<ul>` logo a seguir a um título «Que documentos…», «Reúna os documentos» ou «Documentos a/para…» recebe a classe `checklist`; `menu.js` acrescenta as caixas e a contagem. Nada é guardado. As listas «O que enviar…» das páginas (`ul.docs`) também são assináveis; o texto aprovado pelo Dr. Miguel a 22/12/2026 está em `_tools/percursos/listas.py` e é ele que manda. Qualquer alteração às listas precisa da validação dele.
- **Orientador da página inicial**: além da área, mostra o simulador e o guia correspondentes (`PERCURSO`, no script da página inicial).

## Terceira fase (dez. 2026)
- **Orientador em dois passos** na página inicial (área, situação, percurso recomendado): gerado a partir de `AREAS`; o comportamento está em `menu.js`.
- **Assinatura de confiança**: a nota do Google é lida da página inicial e repetida no cartão «Quem trata do seu caso». Ao atualizar o número na página inicial, correr o script.
- **Dados estruturados do caminho** (`BreadcrumbList`) acrescentados às páginas que não os tinham (guias, ferramentas e outras).
- Avaliações por área: não foram feitas. Não se sabe a que assunto corresponde cada avaliação e associá-las a uma área pode revelar o assunto do cliente.

## Auditoria do ChatGPT (22 dez. 2026)
Texto integral em `/mnt/project-files/plano-ux/auditoria-chatgpt.md`. Aplicado:
- Página inicial: três ferramentas em destaque por baixo da calculadora da pensão (`.calc-mais`).
- `ferramentas/index.html`: as ferramentas aparecem primeiro e o aviso «Antes de contactar a seguradora» passou para depois delas, sem alterar o texto.
- Aviso «Atenção aos prazos» no início das páginas cuja secção `h-prazos` fala de prazos (`prazos()` no script).
- Perguntas frequentes: as respostas sem ligação ganham um destino para aprofundar (`FAQ_LIG` e `faq_ligacoes()` no script). `avencas.html` fica de fora.
- Listas de documentos: botão «Imprimir a lista» (`menu.js`).
- Pesquisa: mais palavras do dia a dia na área do trabalho (`CHAVES`).
Já existia e a auditoria não viu: menu igual em todas as páginas, índice «Nesta página», «Qual escolher» nas avenças, cálculo da pensão sem dados pessoais.

## Orientador de avenças (22 dez. 2026)
Em `avencas.html`, secção «Encontre o pacote que lhe serve»: duas perguntas (o que pretende, onde reside) e o pacote indicado. O mapa está em `menu.js` (`MAPA`); o nome, a descrição e o preço são lidos do cartão do pacote na própria página.

## Página inicial arrumada (22 dez. 2026, a pedido do Dr. Miguel)
- Ordem das secções: situações, ferramentas, escritório, advogado, consulta, honorários, avaliações, marcar consulta, avenças, MCG Semanal, perguntas.
- «Marcar consulta» com mais peso no topo (`.btn-main`) e repetido no fim de «Como funciona a consulta» e das avaliações.
- Retiradas repetições de «esteja onde estiver», «24 horas úteis», «videochamada, WhatsApp ou telefone», «+20 anos» e das línguas.
