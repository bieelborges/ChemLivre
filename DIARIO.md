# Diário de bordo — Chem Livre

> Um registro do que foi feito e aprendido em cada fase.
> Entradas mais recentes no topo.

---

## Fase 1 — Esqueleto do site (18/11 a 26/11/2026, concluída)

### O que fizemos
- **Commit inicial** (`957a593`), conferido antes: sem `referencias/`, sem o esboço (que ficou só no Mac) e com o
  **e-mail privado do GitHub** nos commits, para o Gmail não ficar público.
- Licenças das fontes conferidas nos repositórios oficiais: as três são **SIL OFL 1.1**; o texto da licença foi
  para `chem-livre-marca/fonts/`. A Hubot Sans tem "nome reservado": se recortarmos o arquivo, a versão
  recortada precisa de outro nome.
- Projeto **Astro 7 + Svelte + MDX + KaTeX/mhchem**. O Astro 7 trocou o leitor de Markdown; usamos o
  processador "clássico" para as fórmulas funcionarem. KaTeX numa só versão (0.19.1), sem o alerta de segurança.
- **Tema**: o defeito do `tokens.css` foi corrigido na própria pasta da marca (a escolha manual agora vence o
  sistema nos dois sentidos) e o site importa esse arquivo direto, sem cópia. Família Elementos incluída.
- Páginas: início (com diagrama qualitativo do campo cristalino, sem números), trilha com os 16 módulos,
  modelo de página de módulo, Laboratório, Equipamentos, Questões, Meu progresso e Sobre (esqueletos).
- Celular: menu recolhido que funciona sem JavaScript e barra inferior com 4 itens.
- Robô de publicação (`.github/workflows/publicar.yml`), pronto para o primeiro envio ao GitHub.
- Estilo de ilustração: o prompt v2 virou o guia permanente `docs/ESTILO_ILUSTRACAO.md`, aplicado **por fase**
  (moléculas na Fase 2, vidrarias na 3, equipamentos por dentro na 4). Nova página `/estilo` (fora do menu):
  mostruário das cores, tipografia, botões e etiquetas, nos dois temas.

### Arrumação antes de fechar a fase (24/11/2026)
- `.gitignore`: a regra do esboço ganhou curingas (`Chem Livre*Esbo*o do site.html`), porque o nome exato deixava de
  bater; `testes/` saiu do Git (os protótipos ficam só no Mac).
- Nenhuma citação de disciplina ou professor: corrigidos o prompt do laboratório virtual (v2), os roteiros e o rodapé
  do protótipo do laboratório, a titulação e as notas da estante (que citavam o código de um plano de ensino).
- Dados reais dos experimentos: decidido o **pedido oficial pelo próprio site**, com login, na Fase 7; sem formulário
  externo. Até lá, só dados da literatura.
- Inventário do acervo revisado: 3 arquivos autorais confirmados, 2 que pareciam meus eram de outras pessoas,
  21 cópias separadas em `referencias/_duplicados-para-apagar/` e 18 arquivos novos registrados. Nova coluna
  `metadados` com o nome gravado dentro de cada arquivo (pista de autoria).
- Rascunho do texto "Sobre" em `textos/sobre.md`, com uma parte sobre o projeto e outra sobre mim.

### O que aprendi (resumo do professor)
1. **Conferir antes de registrar**: o que entra num commit público fica no histórico para sempre, inclusive o e-mail.
2. **Versões importam**: duas cópias do KaTeX fariam o `\ce{}` falhar em silêncio; o npm *overrides* padroniza.
3. **Ler a documentação da versão instalada**: o Astro 7 mudou uma peça; em vez de adivinhar, lemos o próprio pacote.
4. **Funciona sem JavaScript primeiro**: o menu do celular usa `<details>`, que o navegador já sabe abrir sozinho.

### Pendências
- [x] Criar o repositório público `ChemLivre` no GitHub e fazer o primeiro envio (`git push`) — feito pelo Gabriel.
- [x] Ativar o GitHub Pages com a fonte "GitHub Actions" — site no ar em `bieelborges.github.io/ChemLivre`.
- [x] Conferir os resumos dos 16 módulos em `src/content/inorganica/` (texto meu, a partir do PLANO).
- [x] Página "Sobre" publicada a partir do rascunho (texto em `src/content/paginas/sobre.md`, ortografia revisada em 26/11/2026).
- [ ] Rodar `git config core.fileMode false` e conferir o `git status` — tarefa do Gabriel.
- [x] Apagar pelo Finder a pasta `referencias/_duplicados-para-apagar/` depois de dar uma olhada.
- [x] Conferir as pistas de autoria da coluna `metadados` do inventário.
- [x] Criar o e-mail contato@chemlivre.com.br, trocar o e-mail provisório do "Sobre".
- [ ] criar o Instagram da marca; 
- [x] Fontes recortadas (26/11/2026): de 286 para 134 KB. A Hubot Sans modificada passou a se chamar **Chem Livre Sans**
  (exigência do nome reservado da OFL); detalhes em `chem-livre-marca/fonts/LEIA-ME.md`.
- [ ] Medir o Lighthouse no celular (meta ≥ 90) em pagespeed.web.dev — tarefa do Gabriel depois do próximo envio.
- [x] `biblioteca-imagens/` e `.zip` fora do Git, exceto `biblioteca-imagens/selecionadas/` (81 imagens de uso livre,
  licenças conferidas, créditos completos e textos das licenças junto) — 18/11/2026.
- [ ] Teste "Equipamentos por dentro": escolher a fonte do ε do KMnO₄ em 525 nm (a literatura diverge:
  ≈ 2,4 × 10³ em roteiros didáticos e 3340 L mol⁻¹ cm⁻¹ num artigo de 2020) e marcar as condições do CG como
  "exemplo de método" com fonte. Nernst (59,16 mV por unidade de pH a 25 °C) está correto.

---

## Fase 0 — Ajustes finais (17/11/2026)

### O que fizemos
- Recebemos a pasta **`chem-livre-marca/`** (guia, `tokens.css`, `tokens.json`, logos e fontes), o **esboço do site**
  (6 telas: início, trilha, lição, celular e tablet) e o **`PROMPT_IDENTIDADE_INTERFACE.md`**.
- Ajustamos o prompt da interface ao plano aprovado: trilha com 16 módulos; progresso, XP e revisão espaçada
  só com o login (Fase 7), com espaço reservado no layout; tema guardado em `src/lib/preferencias.ts`.
- Os roteiros da disciplina passam a ser só referência de quais experimentos fazer; o site cita os procedimentos originais.
- Proposta nova: estudantes compartilham os dados medidos nos seus experimentos para alimentar o laboratório virtual.
- Trocamos o código da disciplina por "roteiros de aula prática de referência" em todos os documentos do repositório.
- Avaliamos a censura automática do relatório inteiro: descartada (nomes não têm padrão; LGPD). Alternativa: o navegador
  lê o arquivo no computador do aluno e só a tabela de dados é enviada.
- Criamos a família "Elementos": **laranja do dicromato** (aprovada); módulo 16 fica em Coordenação.

### O que aprendi (resumo do professor)
1. **Fonte única da verdade**: as cores moram num só lugar (`tokens.css`); se mudar lá, muda no site inteiro.
2. **Separar responsabilidades**: a preferência de tema e o progresso do aluno vivem em arquivos diferentes,
   porque mudam por motivos diferentes (um é gosto pessoal, o outro depende de login).
3. **Privacidade por desenho**: o jeito mais seguro de proteger um dado é nunca recebê-lo. Processar no navegador
   do aluno evita o problema, em vez de tentar consertá-lo depois.
4. **Contraste se mede**: a razão de contraste (WCAG) é um número calculado a partir das cores; 4,5:1 é o mínimo para texto.

### Pendências
- [x] Proposta de compartilhamento de dados pelos estudantes: aprovada com mudança em 24/11/2026 — pedido oficial pelo
  próprio site, com login, na Fase 7; sem formulário externo (`PLANO_MODULOS.md`, seção 8).
- [x] Aprovar o plano da Fase 1 e o commit inicial.
- [x] Família "Elementos" = laranja dicromato; módulo 16 em Coordenação (aprovado em 17/11/2026).

---

## Fase 0 — Revisão do planejamento (13/11/2026)

### O que fizemos
- Recebemos a **identidade visual** (claro e escuro): cores, fontes, símbolo e famílias de cor dos módulos.
  Os valores foram registrados no `CLAUDE.md` e no `PLANO_MODULOS.md` para virarem *tokens de design* na Fase 1.
- Aplicamos o feedback sobre a trilha: de 12 para **16 módulos**, com química descritiva (blocos s, p, d),
  mecanismos de reação, organometálica e bioinorgânica; Redox passou para antes da coordenação.
- Escrevemos o `PLANO_MODULOS.md`: recurso âncora de cada módulo, catálogo de componentes reutilizáveis,
  avaliação de bibliotecas, fontes de dados e pontos de rigor químico para conferir.
- Analisamos os **roteiros de aula prática de referência** (6 experimentos) e atualizamos as opções
  do laboratório virtual. Recomendação: Exp. 4, [Co(acac)₃] + UV-Vis.
- Atualizamos o `referencias/inventario.csv` (roteiros de referência e um artigo que faltava).
- O progresso estilo Duolingo foi para a última fase, junto com o login.

### O que aprendi (resumo do professor)
1. **Componente** é uma peça de site reutilizável com "parâmetros", como uma função em Python:
   `<Molecula3D arquivo="SF4" />` é como chamar `molecula_3d(arquivo="SF4")`.
2. **Ilhas** só carregam o JavaScript de uma parte da página quando ela aparece na tela: o resto da página continua leve.
3. **Proveniência de dados**: cada número do site vai morar num arquivo com a sua fonte, como uma amostra com etiqueta.
4. **Desempenho também é acessibilidade**: um aluno com internet fraca ou celular simples precisa de versão simplificada.

### Pendências
- [x] **Aprovar o `PLANO_MODULOS.md`** — aprovado em 13/11/2026.
- [x] Família de cor "Elementos" (módulos 8, 14, 15): laranja dicromato, aprovada em 17/11/2026.
- [x] Licenças das fontes: Geist Serif e Geist Mono = SIL OFL 1.1 (conferido nos metadados). Hubot Sans: conferir no repositório oficial na Fase 1.
- [x] Autorização do professor: não virá a tempo → roteiros só como referência; citar os procedimentos originais (17/11/2026).
- [x] Dados reais para o laboratório: estudantes enviam só os dados medidos, por pedido oficial no site, na Fase 7 (decidido em 24/11/2026).

### Com minhas palavras (tarefa do Gabriel)
<!-- Escolha UM recurso âncora do PLANO_MODULOS.md e descreva, em 3 a 5 frases, o que o aluno faz nele
     e qual erro conceitual comum ele ajuda a combater. Depois me peça para revisar. -->

--- No módulo de simetria e grupos de ponto: o recurso ancora para facilitar a identificação de 
Operações de simetria (eixos de rotação, planos especulares, ...) seria a molécula representada em 3D podendo rotacionar, fixar a câmera, 

## Fase 0 — Planejamento (11/11/2026)

### O que fizemos
- Lemos o acervo de `referencias/` (122 arquivos de Inorgânica) e criamos `referencias/inventario.csv`
  com autor, origem, bloco temático e status de cada arquivo.
- Definimos a área piloto (**Química Inorgânica**) e a ordem dos 12 módulos da trilha.
- Escolhemos as tecnologias: Astro, KaTeX + mhchem, 3Dmol.js, Plotly, GitHub Pages.
- Criamos o `.gitignore` **antes** de tudo, para que `referencias/` nunca vá ao GitHub.
- Transformamos a pasta em repositório Git (`git init`).
- Criamos `CLAUDE.md`, `README.md`, `GLOSSARIO.md`, `DIARIO.md` e as licenças.

### O que aprendi (resumo do professor)
1. **Git é um caderno de laboratório para arquivos**: cada commit é uma entrada datada que pode ser recuperada.
2. **A ordem importa**: o `.gitignore` precisa existir *antes* do primeiro commit. Se um arquivo entra no histórico,
   ele continua lá mesmo depois de apagado, como uma página arrancada que deixou marca no caderno.
3. **Conteúdo separado do código**: textos e questões ficarão em Markdown/JSON, que você edita sem mexer na lógica do site.
4. **Direitos autorais também são requisito técnico**: o repositório é público, então o acervo serve só de apoio
   e todo texto do site é escrito com palavras próprias.

### Pendências
- [x] Remover da pasta os 3 PDFs "Notas dos testes de Química de Coordenação…" (dados de alunos) — conferido em 17/11/2026.
- [x] Revisar `referencias/inventario.csv`, principalmente as linhas "autoral – confirmar" — feito em 24/11/2026
  (as pistas de autoria dos outros arquivos seguem na Fase 1).
- [ ] Responder antes da Fase 1: domínio registrado? cores/fonte/logo preferidos?

### Com minhas palavras (tarefa do Gabriel)
<!-- Escreva aqui, em 3 a 5 frases, o que é um commit e por que o .gitignore teve de vir primeiro.
     Depois me peça para revisar. -->
