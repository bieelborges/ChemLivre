# Diário de bordo — Chem Livre

> Um registro do que foi feito e aprendido em cada fase.
> Entradas mais recentes no topo.

---

## 11/12/2026 — Figura na largura toda, equipe enxuta e roteiro de conferência
**O que fizemos:** (1) a cena mudou de layout: título → legenda e "Entenda melhor" na mesma linha → **figura na largura inteira**; a janela abre abaixo do botão, sobre a figura (`Cena.astro`, `visuais-pagina.ts`; regra 1 do `docs/UX_VISUAL.md` revista). Vale para os 10 módulos de uma vez, sem editar nenhum MDX. A auditoria de UX não achou sobreposição, rolagem lateral nem erro de console. (2) A **equipe de agentes caiu de 9 para 4 por módulo** (`bibliografo`, `construtor-de-modulo`, `redator-de-modulo`, `revisor-de-fontes`): cada um lê só o contrato, roda só os próprios testes, entrega uma vez; suíte, build, auditoria e diário ficam com o coordenador; o revisor passou para sonnet, com foco em números e pontos ⚠️ (`docs/AGENTES.md`). (3) **Roteiro único de conferência** em `docs/revisoes/ROTEIRO_CONFERENCIA.md`: cada pendência dos módulos 1–10 com livro, página impressa (e como achar a do PDF) e arquivo do site.
**O que aprendi:** (1) a ordem na tela e a ordem no arquivo podem ser diferentes (`order` no CSS; ver `GLOSSARIO.md`); (2) o custo de um agente está mais no que ele **lê e reconfere** do que no que escreve: cortar leituras e testes repetidos economiza mais do que trocar de modelo; (3) a decisão de 09/12 (legenda à direita) foi boa para encurtar a página, mas custou largura da figura: decisões de layout valem ser revistas depois de ver vários módulos prontos.
**Para o Gabriel revisar:**
- [ ] Abrir um módulo no computador e no celular e ver se a figura na largura toda ficou melhor (ex.: `/inorganica/campo-cristalino-e-campo-ligante/`).
- [ ] Seguir o roteiro `docs/revisoes/ROTEIRO_CONFERENCIA.md`, começando pelas "decisões que valem para vários módulos".
- [ ] As definições novas dos agentes só valem numa **sessão nova** do Claude Code.

## Módulo 6 (sólidos iônicos e bandas) e auditoria de UX dos módulos 1 a 5 (10/12/2026)
**O que fizemos:** módulo 6 no fluxo enxuto (bibliógrafo → roteirista, âncora e questões em paralelo → um revisor): célula unitária explodida (você prevê a fração de cada íon), ciclo de Born–Haber montado em escada, bandas de orbitais por N, defeitos em cristal; 731 testes. Criamos o **auditor** `ferramentas/auditar-ux.mjs`, que mede acessibilidade e layout em navegador de verdade, e corrigimos o que ele achou nos módulos 1 a 5: botões das questões sem nome para leitor de tela, SVG com controles aninhados, laço de efeito do Svelte que travava a página de simetria, `-Infinity` num diagrama, tabela periódica **cortada nos grupos 13 a 18**, estouro lateral no VSEPR, títulos fora de ordem.
**O que aprendi:** (1) medir bate achar: a tabela cortada só apareceu olhando a figura, e o laço de efeito só apareceu medindo o tempo da auditoria; (2) o revisor independente pegou página errada (222 em vez de 223) que quem escreveu não viu; (3) `untrack` no Svelte 5 diz "só reaja a isto", como uma folha de gabarito que só vale para uma pergunta.
**Para o Gabriel revisar:**
- [ ] Abrir `/inorganica/solidos-ionicos/` (celular, escuro, teclado). Na célula do NaCl dois íons se sobrepõem no desenho isométrico; aceitável?
- [ ] Schottky e Frenkel: o CRC só define "átomo ou íon que sai do lugar"; a figura mostra o par cátion–ânion (sem fonte). Trazer West ou Shriver, ou ficar assim?
- [ ] Conferir na imagem as p. 223 e 225 do Miessler e as p. 5-1/5-2 do CRC (páginas da seção 5 são frágeis).
- [ ] Questão 2 (ordem do ciclo): aceita uma só ordem, declarada como convenção da escada. Aceitar qualquer ordem válida?
- [ ] Tabela periódica do módulo 1: agora cabe os 18 grupos no desktop; no celular rola para o lado com aviso. Aprovado?
- [ ] Sobram achados moderados no auditor (landmark duplicado, rolagem da tabela de caracteres no celular) e alvos de toque pequenos (termos do glossário, "Reportar erro"): ver `docs/revisoes/auditoria-ux.md`.

## Módulo 5, ácidos e bases (09/12/2026)
**O que fizemos:** fluxo enxuto (contrato aprovado por você, bibliógrafo, roteirista e construtor em paralelo, questões, um revisor). 8 cenas, âncora do pareamento duro/mole, escala de pKa, setas de Lewis, 10 conceitos novos no glossário, 5 questões, 677 testes.
**O que aprendi:** o revisor pegou uma explicação sem apoio na fonte (13,995 é o pKw da água no CRC, não "convenção de 55,5 mol/L") e uma alternativa de questão defensável (hidrocarboneto). Já corrigi.
**Para o Gabriel revisar:**
- [x] Abrir `/inorganica/acidos-e-bases/` no navegador (âncora, teclado, celular, escuro): ninguém testou no navegador.
- [ ] Conferir na imagem do Miessler: Tab. 6.13, 6.16, 6.17 (E_B do dietilsulfeto 0,399 × 0,339) e a coluna do Cl⁻ na p. 202.
- [ ] Confirmar a edição do CRC (cabeçalho 84ª, páginas "© 2000") e o pKa de HCl, HBr, HI, HNO₃ (sem fonte).
- [ ] Detalhes do revisor: Zn²⁺ p. 200 ou 201; Cr³⁺ como "duro" na Q01.
- [ ] Autorizar o pedido de reuso de figuras da UdQ (rascunho em `docs/FONTES.md`).

## Fase 5, onda A em formato visual primeiro (09/12/2026)

### O que fizemos
- **Infraestrutura visual (uma vez, para todos os módulos):** cada módulo é uma sequência de **cenas** (um conceito = uma figura), com o recurso âncora no topo. O texto longo foi para a janela **"Entenda melhor"** e os termos ficaram clicáveis, com o glossário `conceitos.json` (54 conceitos) e a página `/conceitos`. Termo que não existe no glossário derruba o build.
- **Componentes compartilhados:** `CartaoItem` (cartão colado ao item, aberto pelo atributo nativo `popover`; fecha com Esc e com clique fora, e devolve o foco ao item) e a **legenda em espectro**, em que a escala de cor mostra os valores nas pontas e no meio.
- **Tabela periódica refeita:** a propriedade, o tamanho da casa, a cor e o valor agora se combinam (ligue um, dois ou os três). O tamanho vai de 20% a 100% da casa, e o contraste da cor é total nos dois temas.
- **Equipe de 11 agentes em ação** (`docs/AGENTES.md`):
  - *bibliógrafo*: mapa de fontes e dados de cada módulo;
  - *curador de conceitos*: os termos do glossário, com definição curta e página;
  - *curador de figuras*: um plano por módulo (`docs/figuras/`), dizendo o que redesenhar com código e o que não usar;
  - *redator de módulo*: as cenas, com legendas de até 50 palavras;
  - *construtor de visuais*: as figuras e as cenas (SVG e Svelte, sem imagem pronta);
  - *construtor de âncora*: o modelo testado e o recurso interativo principal;
  - *banco de questões*: questões novas, com dicas e resolução;
  - *revisor de fontes*: relatório independente, sem editar nada;
  - *escriba*: este diário e o glossário;
  - *bancada e equipamentos* e *extrator de textos*: não entraram nesta onda (a bancada tem faixa própria, e o extrator só lê o que o Gabriel nomear).
- **Figuras novas nos módulos 1, 3 e 4:** átomo com carga (modo nuvem e modo blindagem), orbitais em miniatura (SVG), tabela de caracteres e grade das diatômicas, com cores e valores combinados. Nenhuma imagem de terceiros: tudo é desenho por código a partir dos dados com fonte.
- **Testes e páginas:** 593 testes passando e 28 páginas no build.

### O que aprendi (resumo do professor)
1. **Quem escreve não confere (analogia: o revisor cego de um artigo):** o revisor independente achou que a página 35 de um livro não dizia o que o texto atribuía a ela (a página 33 é que diz). Quem escreveu leu a própria frase e não viu o erro.
2. **Teste que nunca reprova não protege nada (analogia: o branco da análise):** o revisor trocou um dígito do O₂ (120,75 → 112,75 pm) no JSON e nenhum teste de `src/lib/` reclamou. Um branco que nunca acusa nada também não serve, porque não sabemos se o aparelho está funcionando. Por isso o projeto planta erros de propósito e exige que o teste os reprove.
3. **Convenção não declarada vira contradição (analogia: dois motoristas que chamam "esquerda" de lados opostos):** o site soma os orbitais p<sub>z</sub> de um jeito e o livro subtrai. Os dois estão certos, mas só se cada um disser qual referencial usa. Sem essa frase, o aluno que abre o livro acha que o site errou.
4. **Peça compartilhada economiza retrabalho (analogia: a tomada padrão do laboratório):** o `CartaoItem` é uma peça só, usada pela galeria, pela tabela de caracteres e pelos orbitais. Corrigir o comportamento uma vez corrige em todos os lugares, como trocar a tomada padrão em vez de cada aparelho.

### Tarefa pequena para o Gabriel
Em 3 a 5 frases, com as suas palavras: explique por que ligar **tamanho, cor e valor** juntos na mesma tabela mostra mais do que um só desses critérios. Depois diga qual erro um aluno poderia cometer olhando **só a cor** de uma casa (pense no que a cor não mostra e no que uma casa "sem dado" pode parecer). Depois comparamos com a legenda da tabela periódica no módulo 1.

### Para o Gabriel revisar
- [ ] 1. **Convenção do sinal do p<sub>z</sub> (módulo 4):** o site diz "soma = ligante"; o Miessler (p. 120, nota III) diz "diferença = ligante". Qual convenção você quer ensinar?
- [ ] 2. **2s impresso (Miessler, Tab. 2.4, p. 20):** o livro traz um fator 2 a mais. Conferir na edição em inglês e, se confirmar, registrar em `/correcoes`.
- [ ] 3. **Átomo (módulo 1):** camadas como nuvem com anel pontilhado, ou anéis nítidos (mais didático, mas lembra Bohr)?
- [ ] 4. **Limite dos orbitais 3D (módulo 4):** fração do máximo, ou 90% de probabilidade, como limite da superfície? Vale escrever na legenda.
- [ ] 5. **Legenda de cor:** 6 degraus (valor em cada limite) ou degradê contínuo? A regra pedia espectro contínuo.
- [ ] 6. **Seletores (`<select>`) contra a regra "nada de formulário":** nas figuras do módulo 3 eles já viraram botões ‹ › com um cartão (`EscolhaMolecula`). Ainda restam no motor de questões `QuestaoInterativa`, que é compartilhado entre todos os módulos (7 só na Q05 do módulo 3). Trocar por botões ou por arrastar?
- [ ] 7. **Magnetismo do NO (módulo 4):** dado como paramagnético pelo estado ²Π do CRC. Confirmar; o estado ²Π₁/₂ isolado tem momento quase nulo.
- [ ] 8. **Leituras qualitativas do CO e do HF (módulo 4, Miessler p. 135–136):** cinco das dez não estão protegidas por teste. Conferir o mapa antes de publicar.
- [ ] 9. **Penetração (módulo 1):** abrir as p. 33 e 35 do Miessler e escolher qual citar para a frase sobre o 2s e o 2p.
- [ ] 10. **Fontes lidas só em tabela secundária (Cordero 2008, Bondi/Mantina, Clementi–Raimondi 1963):** conferir nos artigos pela UFSC.
- [ ] 11. **Polaridade × grupo de ponto (módulo 3):** sem fonte com página. Fica fora até haver uma.
- [ ] 12. **Ferroceno (módulo 3):** o CRC (p. 9-32) dá D₅h; o Miessler dá D₅d para o ferroceno alternado (p. 88), e o osmoceno é o D₅h da Tab. 4.4 (p. 87). Como o site conta isso?
- [ ] 13. **sp³d e sp³d² (módulo 4):** ficam só como rótulo de geometria, sem lóbulos d?

## Fase 5, onda A — módulos 1, 3 e 4 construídos pela equipe de agentes (28/11/2026)

### O que fizemos
- **Os três módulos, com a equipe de agentes:** 3 bibliógrafos (fontes + dados) → 9 agentes em paralelo (3 redatores, 3 construtores de âncora, 3 bancos de questões) → 3 revisores independentes → correções do coordenador. Cada módulo tem texto com página, dados com fonte, modelo puro com testes e 5 questões novas.
- **Âncoras:** M1 Tabela periódica viva + Calculadora de Slater; M3 Operações de simetria animadas ("prever antes de ver") + Fluxograma de grupos de ponto; M4 Diagrama de OM interativo + orbitais (corte SVG ou 3D) + hibridização. O `DiagramaEnergia` é genérico e serve aos módulos 6, 10 e 11.
- **Testes:** de 69 para **289** (modelos reproduzem o livro, com página, e têm controles plantados; o revisor do M4 ainda rodou 9 mutações e os testes reprovaram todas).
- **Revisões** em `docs/revisoes/`: M1, 4 achados importantes (texto contradizia os dados na afinidade eletrônica; 5 passagens coladas ao livro; 2 detalhes de questões), M3, 0 críticos, M4, 0 críticos e 1 problema de rigor. Todos corrigidos pelo coordenador, exceto os listados abaixo.
- **Correção de rigor mais importante (M4):** o texto atribuía ao livro (p. 196) a descrição "3 centros e 4 elétrons" do FHF⁻, que a página não traz; ela está no exercício 8.43 (XeF₂). E a hipervalência do PCl₅ e do SF₆ por esse modelo ficou como **hipótese de trabalho com [PENDENTE_FONTE]**, não como "mecanismo".
- **Layout no celular:** corrigido o vazamento horizontal (tabelas do texto rolam dentro delas; a grade do artigo e as questões de lacunas deixaram de alargar a página). Os quatro módulos passam a 390 px sem rolagem lateral.
- Marcadores de trabalho (`[PENDENTE_FONTE]`, `DERIVADA`) não aparecem mais crus na tela (`paraOAluno`, com teste).

### O que aprendi (resumo do professor)
1. **Quem escreve não confere:** os revisores acharam, em minutos, o que os redatores não viram (uma página citada que não dizia o que o texto dizia).
2. **Contrato antes do paralelo:** nove agentes trabalharam ao mesmo tempo sem pisar nos arquivos uns dos outros, porque os nomes estavam combinados.
3. **Uma causa, vários sintomas:** a página larga no celular vinha de grades CSS que não podiam encolher (`min-width: auto`); a correção foi uma só linha em três lugares, e não um remendo por elemento.
4. **O erro mais perigoso é o que parece certo:** "3 centros e 4 elétrons" é uma ideia correta, mas atribuída à página errada. Fonte com página não é enfeite.

### Tarefa pequena para o Gabriel
Abra a **Calculadora de Slater** (módulo 1) e escolha o Fe 3d. Escreva, com as suas palavras, em 3 a 4 frases, por que a Z_ef do 3d do ferro (6,25) é **menor** que a do 4s não é: o que muda no agrupamento dos elétrons quando se estuda um elétron d em vez de um s ou p. Depois comparamos com a explicação do módulo.

### Para o Gabriel revisar
- [ ] **Alternadores "teste" a escolher:** raio covalente × van der Waals; Slater × Clementi–Raimondi; 3D × 2D e painel × uma pergunta por vez (simetria); livre × guiado e SVG × 3D (TLV e TOM).
- [ ] **Valores de Cordero, Clementi–Raimondi, Bondi e Mantina:** foram lidos em tabelas da Wikipédia; conferir nos artigos (acesso UFSC/CAPES).
- [ ] **Decisões de conteúdo:** extensão de B/Be para Mg/Al (M1, questão 3); regra do eixo principal pelo S₂ₙ, "CHFClBr é quiral" e "σd divide o ângulo" (M3, interpretações nossas); TLV × estrutura de Lewis como tese do M4; ordem dos OM de B₂ a N₂ como padrão do site; NH₃ 106,6° (Miessler) × 106,7° (CRC).
- [ ] **Sem fonte de livro ainda:** NO e He₂⁺ (M4); polaridade ↔ grupo de ponto (M3; o Atkins do acervo está em `.djvu`); hipervalência do PCl₅ e do SF₆ por 3c-4e.
- [ ] **Pendências técnicas:** círculo mínimo de H e He no modo "tamanho" e texto técnico no cartão do elemento (M1); folhas Dn e S₂ₙ do fluxograma sem molécula de teste (M3); nota da p. 128 sobre as distâncias do O₂⁻ e a nota XI da p. 135 (M4); testar no celular de verdade.

## Fase 5, onda A — planos e contratos dos módulos 1, 3 e 4 (28/11/2026)

### O que fizemos
- **Ondas aprovadas** pelo Gabriel (A: 1, 3, 4 · B: 5, 6, 7 · C: 8, 9, 10 · D: 11, 12, 13 · E: 14, 15, 16) e a regra dele para dúvidas:
  **"na dúvida, faça os dois tipos e compare"**. Cada módulo da onda A tem **plano** (`docs/planos/<slug>.md`) e **contrato** (`docs/contratos/<slug>.md`).
- **Módulo 1 (estrutura atômica):** raio covalente (Cordero) **e** de van der Waals, e Z_ef de Slater **com** a comparação de Clementi–Raimondi, cada par com alternador "teste".
- **Módulo 3 (simetria):** animação em 3D **e** versão leve 2D; fluxograma em painel **e** uma pergunta por vez.
- **Módulo 4 (TLV e TOM):** formas dos orbitais em SVG **e** em 3D (Threlte); diagrama de OM em modo livre **e** guiado; componente genérico `DiagramaEnergia`.
- **Etapa 1 em andamento:** três bibliógrafos (mapa de fontes + dados), um por módulo, em paralelo. Como as definições de `.claude/agents/` só entram em
  sessão nova, eles foram acionados como agentes gerais seguindo o papel escrito no arquivo.

### O que aprendi (resumo do professor)
1. **Duas variantes lado a lado** resolvem dúvida de conceito melhor que discussão: o aluno e o professor veem qual explica melhor.
2. **Contrato antes do trabalho paralelo**: os três módulos podem andar juntos porque os nomes de dados, funções e componentes já estão combinados.

### Para o Gabriel revisar
- [ ] Os alternadores "teste" (raio, Clementi–Raimondi, 3D × 2D, painel × passo a passo, SVG × 3D, livre × guiado): escolher o padrão de cada um quando ver as versões.

## Antes da Fase 5 — Equipe de agentes e inspirações (28/11/2026)

### O que fizemos
- **Equipe de 7 agentes** (`.claude/agents/`): bibliógrafo (fontes **e dados**, que saem dos livros), redator de módulo, construtor de âncora
  (modelo puro com testes + recurso interativo), banco de questões, bancada e equipamentos, revisor de fontes (independente: só lê e relata) e
  escriba do professor. Ajustes do Gabriel: dados dentro do bibliógrafo; sem agente de pesquisa (a pesquisa foi feita uma vez). Cada um tem
  **dono de arquivos** e regras fixas; o Claude principal coordena e é o único que faz build, commit e push (`docs/AGENTES.md`).
- **Ordem e paralelismo:** por módulo, bibliógrafo → (redator ∥ construtor ∥ questões) → revisor → integração → escriba. Entre módulos,
  ondas de 3 (A: 1, 3, 4 · B: 5, 6, 7 · C: 8, 9, 10 · D: 11, 12, 13 · E: 14, 15, 16), respeitando quem reaproveita componente de quem.
- **Modelo de módulo** (`docs/MODELO_DE_MODULO.md`) e **contrato** (`docs/contratos/_modelo.md`): o que o VSEPR e as Fases 3–4 ensinaram, para replicar.
- **Inspirações das 15 âncoras** (`src/data/inspiracoes.json` → `/creditos`): 37 recursos já existentes, pouco conhecidos na comunidade e
  quase todos em inglês; o papel do Chem Livre é adaptá-los, melhorá-los e oferecê-los **em português**. Licença só quando confirmada e a
  **lacuna** de cada âncora (onde o Chem Livre pode oferecer algo novo: Born–Haber, espectro ↔ cor, distribuição de espécies, efeito trans,
  estrutura ↔ curva de saturação, entre outras). Teste automático impede link ou licença faltando.
- `ferramentas/ocr-pdf.js`: a leitura de livros escaneados, agora no projeto.

### O que aprendi (resumo do professor)
1. **Dividir por tipo de tarefa, não por módulo**: quem escreve não confere; quem confere não corrige. Isso reduz os pontos cegos.
2. **Contrato antes do trabalho paralelo**: sem nomes combinados, dois agentes editam o mesmo arquivo e um desfaz o outro.
3. **Dono de arquivo evita conflito**: cada caminho tem um responsável; o que é compartilhado fica com o coordenador.
4. **Pesquisar antes de construir**: saber o que já existe mostra onde está a lacuna, e é a lacuna que justifica criar.

### Para o Gabriel revisar
- [x] Divisão de papéis aprovada (28/11/2026), com dois ajustes dele: dados dentro do bibliógrafo e sem agente pesquisador.
- [ ] Aprovar as ondas (`docs/AGENTES.md`).
- [ ] Conferir se as licenças "a confirmar" em `/creditos` podem esperar até o recurso ser de fato inspirado por elas.

## Antes da Fase 5 — Revisão em público (28/11/2026)

### O que fizemos
- **Estados de revisão** (`ia` → `comunidade` → `autor`) no lugar do `revisado` verdadeiro/falso, em todos os dados e questões; o build exige o campo.
- **Teste de fontes** (`revisao.test.ts`): reprova dado sem fonte, estado inválido e o campo antigo; com controles plantados que provam que o teste falha quando deve.
- **Rodapé** com o aviso único e o painel **Reportar erro** (issue do GitHub pré-preenchida ou e-mail; sem dado pessoal; `reportar.ts` testado).
- **Aviso discreto** de revisão sob o título das páginas (como na Wikipédia), sem selo por seção; `/correcoes` (registro público) e `/creditos`.
- O `/sobre` ficou como o Gabriel escreveu; só devolvemos a linha `---` do cabeçalho, que o editor tinha apagado e quebrava o build.

### O que aprendi (resumo do professor)
1. **Conferência automática vale mais que opinião**: um teste que reprova dado sem fonte protege o leitor mesmo quando ninguém está olhando.
2. **Teste que nunca falha não prova nada**: por isso plantamos casos errados para ver o teste reprovar.
3. **Acessibilidade aparece nos detalhes**: um Enter num botão gera um "clique" com coordenadas 0,0; o painel quase fechava sozinho para quem usa teclado.
4. **Escopo é decisão do autor**: "revisões públicas" era um aviso discreto, não uma página pesada; perguntar cedo evita retrabalho.

## Fim da Fase 4 — Equipamentos por dentro (27/11/2026)

### O que ficou
Página `/equipamentos` com o espectrofotômetro de feixe único em corte: abre sozinho ao aparecer, a carcaça some e a câmera chega perto das
peças de dentro; clicar numa peça amplia e abre uma legenda arrastável (função, fonte, etapa do caminho da luz); o botão de λ gira o botão,
o came e a rede e recorta as cores na fenda de saída. Há texto sobre a escolha da fonte de luz, as três leituras (0 % T, 100 % T, % T) e como o
sinal vira número e gráfico. **Genérico de propósito:** serve a vários experimentos; a curva de calibração e os dados ficam na bancada.

### O que aprendi (resumo do professor)
1. **Separar o equipamento do experimento**: o espectrofotômetro é o mesmo em muitos experimentos; o que muda (amostra, curva) mora na bancada.
2. **Uma figura que lê os dados**: o desenho só marca cada peça com um `id`; o texto vem do JSON com fonte. Corrigir uma frase não mexe no desenho.
3. **Interação que não engana**: quando algo não tem fonte (o ângulo real da rede), a tela diz "ilustrativo" em vez de inventar um número.
4. **Revisar o conceito, não só o código**: a cubeta "erguida" parecia fora do feixe; o desenho estava limpo, mas errado para ensinar.

### Tarefa pequena para o Gabriel (modo professor)
Abra `/equipamentos`, escolha **uma** peça (por exemplo, a fenda de saída) e escreva, com as suas palavras, em 3 a 4 frases, o que ela faz com a luz
e que erro conceitual de aluno ela ajuda a evitar. Depois me mostre para compararmos com a legenda da página.

### Pendências herdadas (revisão no fim das fases)
- Frases de função das peças e dos controles; página exata da Eq. 13-1 do Skoog; transformador da bancada 3D sem fonte; densidade de
  ranhuras da rede (ângulo hoje ilustrativo); citar o kit Anatomy em `/creditos` quando a página existir.

## Fase 4.2 — Figura "por dentro" do espectrofotômetro (27/11/2026)

### O que fizemos
- **Gerador da figura** (`ferramentas/gerar-espectrofotometro.mjs`): desenha em SVG isométrico (kit Anatomy, MIT) o aparelho
  de feixe único em corte, com a **ordem do Skoog (Fig. 13-17b)** e as posições da bancada 3D: lâmpada, condensadora,
  fenda de entrada, objetiva, rede (com came e braço), fenda de saída, controle de luz em V, cubeta com a solução,
  bloqueador, filtro, fotocélula, placa do amplificador, painel com medidor, botões e alavanca, tampo com o botão de λ.
  Saída: `src/components/ilustracoes/espectrofotometro-por-dentro.svg` (+ `iso-kit.css`).
- **Corrigido em relação ao protótipo:** sem espelho colimador, sem duas lâmpadas, sem fotodiodo; cubeta com
  [Co(acac)₃] em vez de KMnO₄ (o ε do KMnO₄ diverge na literatura).
- **Componente da página** (`src/components/equipamentos/EspectrofotometroPorDentro.astro`): cada peça do desenho tem
  `data-id` igual ao `id` do `espectrofotometro.json`; **nome, função e fonte vêm do JSON**, não do desenho. Botão
  "Desmontar" (tampo sobe, painel avança, cubeta se ergue), leitor da peça, lista de peças (teclado e celular), setas,
  `prefers-reduced-motion`, claro/escuro pelos tokens do site. Peças sem texto no livro aparecem como "estrutura genérica".
- A página avisa: posições aproximadas, ranhuras da rede só indicadas, desenho do Spectronic 20 original (fototubo),
  paredes da frente e da direita removidas.

### O que aprendi (resumo do professor)
1. **Um desenho que lê os dados**: o SVG só traz o `id`; o texto mora no JSON com fonte. Se a fonte mudar, o desenho não precisa mudar.
2. **Corte em vez de caixa fechada**: remover as paredes próximas é como abrir um mapa na dobra certa para ver o miolo.
3. **Medir antes de afirmar**: o que o livro não publica (distâncias, ranhuras) ficou marcado como aproximado, não inventado.

### Decisões do Gabriel (27/11/2026) e o que fizemos
- **Objetiva: seguir o Skoog** (uma só). A bancada 3D já desenhava uma; só o comentário do arquivo dizia duas (corrigido).
- **Funções dos controles externos** escritas a partir do guia do Spectronic 20+/20D+ (lido por OCR do PDF), com seção e página;
  o guia diz que o 20+ tem medidor analógico e o 20D+ display digital. O desenho mostra o **display do 20D+**, como a bancada 3D.
- **Kit de desenho copiado para o projeto** (`ferramentas/anatomia-kit/`, MIT, com o `LICENSE`) e a figura refeita com as
  **medidas da bancada 3D**: carcaça com painel inclinado, mostrador e 4 teclas, botões r 1,7 cm, chassi 38 × 18 cm, placa
  22 × 9 cm, lentes, fendas de 1,1 × 2,6 cm, rede, came, controle em V, adaptador e cubeta de ½ pol. Aparelho fechado de verdade;
  ao desmontar saem o tampo, o painel frontal e a parede direita.

### Mudança pedida pelo Gabriel depois de ver a página (27/11/2026)
Em vez de "só desmontar/montar" + lista e leitor embaixo: **desmontado, clicar numa peça amplia (zoom animado) e abre a legenda
dentro do quadro**, que se **arrasta** (ou se move com as setas no cabeçalho dela), tem ‹ › para trocar de peça e "Ver tudo";
fundo/Esc voltam. A legenda fica do lado oposto da peça (embaixo no celular, com o quadro mais alto) e foi conferida para
**não sobrepor** a peça. A lista completa virou um item recolhido ("Lista de peças"), para leitor de tela e escolha por nome.

### Interações pedidas (27/11/2026): λ, rede e fonte de luz
- **Botão de λ** (controle de 5 em 5 nm, 340–950 nm, ou arrastando o botão do tampo): gira o botão, o came e a **rede** (31 posições
  desenhadas) e o **leque de cores** depois da objetiva é recortado pela fenda de saída: passa λ ± 10 nm (banda de 20 nm, Manual
  do operador, Tab. 1-1); as outras cores param nas lâminas. A legenda do filtro diz a posição certa (340–599 ou 600–950 nm).
  **O ângulo da rede é ILUSTRATIVO** (±20°): a densidade de ranhuras do Spectronic 20 não tem fonte, e a legenda avisa isso.
- **Troca de fonte de luz: sem interação** (decisão do Gabriel). A discussão da escolha da fonte virou texto na legenda da
  **lâmpada** (tungstênio 350–2500 nm; deutério ≈160–375 nm com quartzo; tungstênio-halogênio; cubeta de quartzo no UV), com página do Skoog.
- **Legendas na ordem do caminho da luz:** cada peça diz "etapa n de 11, recebe a luz de X, entrega a Y" (ordem do JSON/Skoog).
  A **fotocélula** traz as três leituras (0 % T, 100 % T, % T) e o **amplificador** traz "do sinal ao gráfico": corrente proporcional
  à potência (p. 162) → processador de sinal, com conversão logarítmica (p. 170) → T = P/P₀ (p. 291) → A = −log T = ε·b·c (Eq. 13-1)
  → com computador, correntes digitalizadas e guardadas, uma por comprimento de onda, e o espectro sai da varredura (p. 290).
- **Só o que importa para a teoria e o experimento tem legenda:** carcaça, tampo, chassi, painel, visor e cabo ficaram só como
  estrutura (não clicáveis). Aberturas das fendas exageradas no desenho para a banda ficar visível (avisado na página).

### Abertura automática e visão geral mais próxima (27/11/2026)
O aparelho nasce fechado e **abre sozinho quando a figura entra na tela** (uma vez; sem GSAP, bastou um `IntersectionObserver`). O botão
do topo saiu; um botão pequeno no canto do quadro vira "Montar de novo" e, com uma peça ampliada, "Ver tudo (Esc)". Ao abrir, a
**carcaça some** (paredes, piso, tampo, painel, visor) e a câmera se aproxima das peças de dentro (enquadramento calculado a partir
delas); os controles (λ, 0 % T, 100 % T, filtro, colar da cubeta) e a cubeta se separam do lugar de origem. A rolagem com GSAP ficou
dispensada na Fase 4 (decisão do Gabriel).

### Para o Gabriel revisar
- [ ] **Ao final das fases** (decidido por ele): as 14 funções das peças e as 5 dos controles em `espectrofotometro.json`.
- [ ] A bancada 3D tem um **transformador** sem fonte (não está na figura); decidir se fica.

## Fase 3 — Refação da bancada, parte 3: perguntas como ações (27/11/2026)

### O que fizemos
As 5 perguntas do fim da bancada (`Perguntas.svelte`) deixaram de ter caixa de texto e alternativas. Agora o aluno
**arrasta marcadores** sobre gráficos (também pelo teclado, com as setas):
1. **Ajusta a reta à mão** sobre os próprios padrões; a inclinação ao vivo é conferida com a regressão (ε·b).
2. **Lê a concentração do produto** levando o marcador até a reta cruzar a absorbância medida.
3. **Arrasta a barra de luz** até 91,5% (8,5% refletidos, Skoog) e vê A = −log T ≈ 0,039: o erro de pular o branco.
4. **Escolhe o λ** sobre a curva ε(λ) da banda d–d (Barnum), vendo quanto ±2,5 nm mudam ε.
5. **Acha o mínimo do erro relativo** na curva da Eq. 13-13 (Skoog); a faixa 0,1–1 aparece ao acertar.
Cada pergunta tem dicas em passos (base do futuro tutor).

### O que aprendi (resumo do professor)
- **Pergunta boa é ação**: em vez de escolher a frase certa, o aluno mostra no gráfico onde está a resposta.

### Para o Gabriel revisar
- [ ] Testar as perguntas 1 e 2 com uma curva sua (rode a bancada até medir o produto).
- [ ] A curva ε(λ) foi lida à mão da figura do Barnum: tem poucos pontos no topo, que fica "pontudo".

## Fase 3 — Refação da bancada, parte 2: mesa de cálculo (27/11/2026)

### O que fizemos
- **Mesa de cálculo** (`src/components/lab/MesaCalculo.svelte`, reutilizável): o aluno põe uma fórmula na mesa, **toca na
  grandeza que quer descobrir** (a fórmula se rearranja), **arrasta** os cartões de grandeza para os espaços e vê a conta,
  as conversões (mL → L, mg → g, % → fração) e as **unidades se cancelando**. Cada resultado vira um cartão novo que entra
  na próxima fórmula: a cadeia. Fórmulas: massa molar (pela fórmula química), n = m/M, c = n/V, ρ = m/V, w (% m/m),
  diluição c₁V₁ = c₂V₂, proporção pela equação e rendimento.
- **Modelo testado** (`src/lab/modelos/grandezas.ts`, 11 testes): toda fórmula escrita como "produto = produto", o que
  permite isolar qualquer grandeza do mesmo jeito; leitor de fórmulas químicas (parênteses, colchetes, hidratos).
- **Síntese**: os campos de digitar saíram; os desafios se cumprem pela cadeia (n do nitrato, massa teórica) e há
  desafios opcionais com densidade e % m/m: HNO₃ 70% (dá ≈ 3 mol por Co, como na equação), H₂O₂ 30% (excesso),
  volume de acetilacetona e rendimento.
- **Padrões**: na bancada 3D, a estante abre a mesa: estoque (M → n → c) e diluição com as pipetas volumétricas; cada
  resultado tem o botão "Preparar o padrão", e o balão aparece na estante.
- Fontes novas: densidades de catálogo (Sigma-Aldrich), pipetas BLAUBRAND (ISO 648), equação balanceada por contagem.

### O que aprendi (resumo do professor)
1. **Uma fórmula, muitas perguntas**: n·M = m responde n, m ou M; o aluno escolhe o que quer e vê a fórmula mudar.
2. **Unidade é conferência**: se o g não se cancela, a montagem está errada antes mesmo de olhar o número.

### Para o Gabriel revisar
- [ ] Densidades e teores em `src/data/lab/co-acac3-bancada.json` (`propriedades_reagentes`).
- [ ] **Solubilidade do [Co(acac)₃] em etanol** (estoque de ≈ 10 mmol/L): não achei no CRC 84ª ed. nem no Barnum.
- [ ] A equação balanceada da 2ª etapa (escrita por mim, conferida por contagem de átomos; o artigo não a traz).
- [ ] Parte 3 (perguntas como ações) por fazer.

## Fase 3 — Refação da bancada, parte 1: bancada 3D (27/11/2026)

### Por que refizemos
Na revisão, o Gabriel apontou: o 3D (o recurso principal) estava simples demais; cálculos e perguntas viraram formulário;
a lupa ficava longe da cubeta. Plano aprovado: (1) bancada 3D, (2) cadeia de fórmulas, (3) perguntas como ações.

### O que fizemos (parte 1)
- **Bancada 3D como centro da página** (`src/lab/cena/`): sala, bancada, vidraria **em escala** (cubeta Mettler-Toledo,
  béquer ISO 3819, balão volumétrico DWK de 25 mL) e um **espectrofotômetro de feixe único** com a carcaça do manual da
  linha Spectronic 20 (41,3 × 21,6 × 34,3 cm), os controles nas posições do manual e o **caminho óptico do Skoog
  (Fig. 13-17b)** por dentro: lâmpada, lente condensadora, fenda de entrada, lente objetiva, rede (girada pelo came do λ),
  fenda de saída, controle de luz em V, cubeta, bloqueador, filtro e fotocélula.
- **O feixe tem a cor do λ** (nova função testada `corDoComprimentoDeOnda`); a rede abre um leque de cores e só a faixa
  de λ ± 10 nm passa pela fenda. Depois da cubeta, o feixe enfraquece conforme T.
- **Ações tocando nos objetos** (ou pela lista, para teclado): encher a cubeta, colocar e retirar do aparelho, girar o λ
  (arrastando o botão), 0% T, 100% T, anotar a leitura. O mostrador lê **ao vivo** (novo `espiar()` no motor, com teste).
- **Lupa presa à cubeta**, dentro da cena, no próprio feixe.
- Os controles antigos ficaram numa "versão leve (sem 3D)".

### O que aprendi (resumo do professor)
1. **Especificação antes do desenho**: as medidas externas vêm do manual; as internas não existem publicadas, então a
   ordem segue o diagrama do livro e a tela avisa que as posições são aproximadas.
2. **Cena separada do motor**: a química não mudou (os mesmos testes passam); só mudou a forma de interagir.

### Para o Gabriel revisar
- [ ] Conferir as novas entradas de `docs/ESPECIFICACOES.md` (manual do Spectronic 20 e catálogo DWK).
- [ ] Partes 2 (cadeia de fórmulas) e 3 (perguntas como ações) ainda por fazer.

## Fase 3 — Laboratório virtual, bancada 1 (27/11/2026, pronta para revisão)

### O que fizemos
- **Motor da bancada** (`src/lab/motor/bancada.svelte.ts`): 9 etapas (segurança → amostra), modos tutorial, sozinho
  (com estrelas), bancada livre e demonstração; 4 testes, incluindo a demonstração completa (R² > 0,99, erro < 5%).
- **Tela** (`src/components/lab/bancada/`): cálculos da síntese, padrões com a cor calculada pelo espectro,
  espectrofotômetro de feixe único (0% T, 100% T, ruído do Skoog), caderno com CSV, curva, lupa molecular,
  5 perguntas (3 conferidas com os dados do próprio aluno) e cena 3D (cubeta e béquer em escala; aparelho em esquema).
- **Página** `/laboratorio/co-acac3` com 4 lousas citadas; `/laboratorio` ganhou o link para a bancada.
- No navegador, a demonstração deu inclinação 123,8 L/mol (ε da fonte: 126), R² 0,9998 e erro de 1,6% no produto.

### O que aprendi (resumo do professor)
1. **Simulação honesta = modelo + fonte + teste**: cada número da bancada vem de um arquivo com `fonte`, e um teste
   confere que o modelo reproduz o livro (ex.: Tabela 13-4 do Skoog, rendimento de 95% do artigo).
2. **O erro também se ensina**: pular o branco soma ≈ 0,039 à absorbância, porque a cubeta reflete ≈ 8,5% da luz.
3. **O pesado só carrega quando pedido**: a cena 3D só é baixada no clique; o experimento funciona inteiro sem ela.

### Para o Gabriel revisar
- [ ] Dados em `src/data/co-acac3.json` e `src/data/lab/co-acac3-bancada.json` (marcar `revisado: true`).
- [ ] Textos das 4 lousas e das 5 perguntas; a amostra de 25,0 mg em 25,0 mL é escolha didática.
- [ ] Pictogramas GHS: hoje só há os links do PubChem.
- [ ] Nada foi enviado ao GitHub (commit local); depois da revisão, decidir o *push*.

### Tarefa do Gabriel
Abra a bancada no modo **Sozinho**, pule o branco (100% T) de propósito e meça os padrões. Compare o intercepto da
reta com o da demonstração e explique, com suas palavras, de onde vem a diferença.

## Fase 3 — Laboratório virtual (preparação, 26/11/2026)

### O que fizemos
- `docs/LABORATORIO.md` (guia permanente, a partir do prompt v2). Decisões do Gabriel: **primeira bancada =
  [Co(acac)₃] + UV-Vis** (vinagre depois); 3D em **Threlte**; **aparelhos sem invenção**, a partir de normas,
  catálogos e livros de instrumentação.
- Procedimento original lido (Bauer & Drinkard, JACS 1960): quantidades, tempos e rendimentos registrados.
- `docs/ESPECIFICACOES.md`: o que está conferido (procedimento, cubeta padrão 12,5 × 12,5 × 45 mm) e o que falta
  (ε do [Co(acac)₃], arranjo do espectrofotômetro, dimensões da vidraria).

- Dados do [Co(acac)₃]: Barnum 1961 (Tabela 2, p. 223), etanol 595 nm, ε ≈ 126 L mol⁻¹ cm⁻¹; **solvente da bancada:
  etanol** (decisão do Gabriel). Confirmação: Shalhoub, J. Chem. Educ. 1980 (600 nm, tolueno).
- **Subfase 3.1 (início):** Vitest 5.1.0; `src/lab/modelos/espectro.ts` (Beer–Lambert, transmitância, regressão
  com R², concentração pela curva) com **12 testes automáticos** (`npm run testar`), usando os dados do Barnum.
  Prévia interativa da curva de calibração na página `/laboratorio` (valores ideais, sem ruído).

### Pendências
- [x] Artigos de UV-Vis baixados pela CAPES (Barnum 1961, Shalhoub 1980) — 26/11/2026.
- [ ] Ler a forma da banda (Fig. 3 do Barnum) para a cor calculada pela CIE.
- [ ] Ruído e precisão do espectrofotômetro com fonte (Skoog).
- [ ] (antigo) Gabriel: baixar pela CAPES/UFSC o J. Chem. Educ. 1980, 57, 525 e o Barnum (J. Inorg. Nucl. Chem. 1961), para
  termos o ε e o λ do [Co(acac)₃]; se tiver, o Skoog (*Princípios de Análise Instrumental*).

---

## Fase 2 — Módulo VSEPR (26/11/2026, concluída e publicada)

### O que aprendi (resumo do professor)
1. **Fonte antes de texto**: nenhum número ou frase técnica entra sem livro, página ou link à frente. Quando duas
   fontes diferem (CRC × NIST), as duas ficam registradas e se explica o porquê (rₑ × r₀).
2. **Interativo é fazer, não preencher**: o formulário virou montagem; o aluno liga elétrons e vê a forma surgir.
3. **Prever antes de ver**: o aluno responde "polar ou apolar?" antes das setas: o erro vira aprendizado.
4. **Peso sob demanda**: o 3D (~800 KB) só desce quando o aluno precisa; a página continua leve.
5. **Um lugar para cada regra**: a química da montagem mora num arquivo só, e os desenhos (3D e 2D) só leem dele.

### Pendências que ficam
- [ ] Revisar dados (`src/data/*.json`) e as 5 questões, marcando `revisado: true` (hoje aparecem "em revisão").

### O que fizemos (subfase 2.1)
- `src/data/vsepr.json`: 13 geometrias ideais (AX₂ a AX₄E₂) e 12 moléculas com dados experimentais de **duas fontes**:
  CRC Handbook, 84ª ed. (principal, com página) e NIST CCCBDB (conferência, com URL). Tudo com `revisado: false`.
- O CRC confirmou a correção do ClF₃ (par axial com ligações longas) e preencheu o IF₅ (∠Fax–I–Feq 82,1°; 2,18 D).
  O SF₄ não está na tabela de estruturas da 84ª edição: a geometria dele fica só com o NIST.
- Nova regra: toda fonte de consulta fica salva em `referencias/` ou listada em `docs/FONTES.md` com link.

- **Registro C (moléculas):** componente `src/components/ilustracoes/Estrutura2D.astro` (átomos, ligações simples,
  dupla e tripla, cunha cheia e tracejada, pares isolados e arcos de ângulo), em SVG gerado na construção (zero
  JavaScript). Raios de Cordero (2008) e cores por tokens em `src/data/elementos-desenho.json`. Exemplos na página
  `/estilo`: H₂O (ângulo lido do CRC), CH₄ em perspectiva e CO₂.

### O que fizemos (subfase 2.2)
- **3Dmol.js 2.5.5** (BSD-3), fixado nessa versão: a 3.0.0 tinha só 4 dias e é uma versão "maior".
- `src/data/moleculas3d.json`: coordenadas experimentais de 8 moléculas (NIST CCCBDB). Distâncias e ângulos
  recalculados das coordenadas batem com o CRC 84 (ex.: SF₄ 87,8° / 101,6° / 173,1°).
- `Molecula3D.astro`: imagem estática gerada das coordenadas (vista de três quartos, `src/lib/projecao.ts`) +
  ilha `Visualizador3D.svelte` com `client:visible`. O 3Dmol (574 KB) **só é baixado ao tocar em "Ativar 3D"**;
  a ilha pesa 7 KB. Botões de girar (teclado), "Reiniciar" e "Voltar à imagem"; cores pelos tokens, repintadas
  quando o tema muda.

### O que fizemos (subfase 2.3a: Montador, etapas 1 e 2)
- Motor 3D do Montador: **3Dmol.js** (animação por quadros); Threlte fica para orbitais e arraste 3D.
- Rigor aprovado: sem orbitais d na "expansão do octeto"; etapa 2 divide a camada de valência do átomo central em
  elétrons que **participam** e que **não participam** das ligações e conta o total **ao redor do átomo central**.
- `src/data/atomos-valencia.json`: configuração (CRC p. 1-19/1-20) e eletronegatividade de Pauling (CRC p. 9-74).
- `src/data/montador.json`: 11 exercícios; a regra da etapa 2 reproduz o AXₙEₘ do `vsepr.json` nos 11.
- Tokens novos `--erro` e `--aviso` (contraste 5,7–9,1:1 nos dois temas).
- `Montador.svelte` (no `/estilo`): diagrama 3s/3p clicável, Pauli (erro), Aufbau e Hund (avisos) ao vivo,
  "Pedir uma dica", configuração final; etapa 2 com o porquê de cada erro e a fórmula AXₙEₘ montada aos poucos.

### O que fizemos (subfase 2.3b: Montador, etapa 3)
- Botões "+ par ligante", "+ par isolado" e "Desfazer último par"; contadores ao vivo (ex.: 2/4) e fila de fichas
  (ligante em azul-suave, isolado com contorno tracejado: a forma também diferencia).
- Erro com o porquê ao passar do total, ao pôr ligante a mais ou par isolado onde não há (ex.: CH₄).
- Fechamento: "4 pares ligantes + 1 par isolado = 5 pares → arranjo bipirâmide trigonal (AX₄E)", com o nome do
  arranjo lido do `vsepr.json`. Testado com SF₄ e CH₄.

### Mudança de rumo (26/11/2026): etapas 2 e 3 viram montagem visual
- O Gabriel apontou que as etapas 2 e 3 tinham virado **formulário**. Nova proposta: o aluno **monta** a molécula
  (coloca os elétrons do átomo central, traz os ligantes, liga elétron a elétron e forma os pares isolados) e um
  **quadro ao lado** faz a contagem sozinho. A 2.3b (formulário de pares) não foi commitada.
- Dois protótipos com a **mesma regra química** (`src/lib/montagem.svelte.ts`) em `/prototipos/montagem`:
  **A** (SVG plano, estilo registro C) e **B** (3D com Threlte, lóbulo translúcido no par isolado, lista
  "Montar pelo teclado"). Nos dois, o elétron ligado se volta para o seu ligante e o par isolado vai para o maior
  espaço livre (prévia da repulsão). Testados com SF₄; decisão do Gabriel pendente.
- **Botão "Organizar pela repulsão"** (pedido do Gabriel): com a montagem completa, os pares vão para o arranjo de menor
  repulsão (direções ideais em `montagem.svelte.ts`). Regras: na bipirâmide, pares isolados **equatoriais**; no octaedro,
  dois isolados **trans**. O quadro mostra geometria, arranjo, ângulos ideais e reais (CRC/NIST) e explica o desvio
  (ou o equilíbrio, no XeF₂/XeF₄). Conferido: SF₄ gangorra, ClF₃ forma de T, XeF₄ quadrada plana, H₂O angular.

### Decisão: montagem em 3D (26/11/2026)
- O Gabriel escolheu o **3D com Threlte** ("maior riqueza teórica e visual"). No Montador, depois da etapa 1, o aluno
  monta a molécula em 3D (`Montagem3D.svelte`); o Three.js (~800 KB) só é baixado nesse momento. A versão em SVG
  ficou como **"Versão leve (2D)"** (`Montagem2D.svelte`), com a mesma montagem (trocar não perde o que foi feito).
- Saíram o formulário das etapas 2 e 3 e a página de protótipos.

### Etapa 4: polaridade (26/11/2026)
- Depois de organizar, o aluno **prevê** "polar" ou "apolar"; só então aparecem as setas e a explicação.
- **Convenção IUPAC** (decisão do Gabriel): o vetor momento de dipolo aponta do δ− para o δ+, com legenda avisando
  que muitos livros usam o contrário. Uma seta por ligação, no 3D (haste + cone) e no 2D.
- Explicação: ΔEN de Pauling (CRC p. 9-74), quem fica δ−/δ+, se os dipolos se cancelam pela simetria e o valor medido
  (CRC/NIST). Não desenhamos seta resultante: os pares isolados também contribuem (ex.: NF₃).
- Regra conferida nas 11 moléculas: as 5 polares têm dipolo medido ≠ 0; as 6 apolares têm 0 ou não aparecem na tabela.

### Subfase 2.4a: motor de questões (26/11/2026)
- Regras novas: texto dos módulos com base nos livros e artigos, **com página citada**; provas e exercícios servem de
  **modelo** e o site publica questões **novas**. Arquivos de prova ficam só em `referencias/`.
- Livros novos no acervo: Russell vol. 1 (texto pesquisável; VSEPR nas p. 410–419 do PDF), Brady vol. 1 (escaneado),
  Atkins *Princípios* (o PDF só tem a 2ª parte do livro: **sem** o capítulo de VSEPR).
- Questões em `src/content/questoes/*.json` (o site não constrói se faltar fonte, dicas, resolução ou `revisado`).
  `Questao.astro` desenha as fórmulas na construção; `QuestaoInterativa.svelte` faz os 4 tipos: múltipla escolha
  (com o porquê de cada alternativa), arrastar (com alternativa por clique/teclado), slider (com tolerância) e
  preencher diagrama. "Pedir uma dica" (via `tutor.ts`) e "Ver resolução". 4 questões de **exemplo** no `/estilo`.

### Subfase 2.4b: texto do módulo VSEPR (26/11/2026, rascunho)
- Miessler, 5ª ed., no acervo (texto pesquisável; página impressa = PDF − 15). Texto do módulo escrito com palavras
  próprias a partir das seções 3.2–3.3 (p. 51–67), com **28 citações de página** e números do CRC/NIST.
- Notação: o Miessler usa AXₘEₙ (letras trocadas); o site mantém AXₙEₘ e avisa no texto.
- Imagens de páginas escaneadas: só em pasta temporária, apagadas; os livros são lidos pelo texto.

### Subfase 2.4c: 5 questões comentadas (26/11/2026)
- Questões **novas**, com o EUQ 2026/1 e os exercícios do Miessler como modelo: XeF₂ (múltipla), polaridade de 6
  substâncias (arrastar), ângulo axial do SF₄ (slider), análise do IF₅ (diagrama) e série PF₃/PCl₃/PBr₃ (múltipla).
- Cada número com fonte (CRC, NIST ou Tabela 3.6 do Miessler); legenda "Questão nova · modelo… · Dados… · em revisão".
- As questões de exemplo saíram; o `/estilo` mostra as do módulo.

### Pendências
- [ ] Gabriel: conferir os valores no PDF do CRC e marcar `revisado: true`.
- [ ] Gabriel: revisar as 5 questões (`src/content/questoes/vsepr-0*.json`) e marcar `revisado: true`.
- [ ] Gabriel: revisar o texto do módulo VSEPR (`src/content/inorganica/vsepr.mdx`) e, se aprovado, mudar `estado` para `disponivel`.
- [x] Registro C e as 4 cores fora do guia (B e P em laranja, I em roxo, Xe em azul-suave) aprovados em 26/11/2026.
- [ ] Conferir os raios de Cordero no artigo (lidos por uma tabela que o reproduz).
- [ ] Escolher qual fonte o site mostra quando as duas diferem (ex.: H₂O 1,8546 D no CRC e 1,857 D no NIST).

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
- [x] Lighthouse (PageSpeed Insights, 26/11/2026): **100 / 100 / 100 / 100** (desempenho, acessibilidade, práticas
  recomendadas, SEO) no celular e no computador. Meta era ≥ 90.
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

## 11/12/2026 — Ementas: itens A e as 5 sugestões da revisão

**O que fizemos.** Comparamos os módulos 1–10 com os planos de ensino de graduação do acervo (`docs/revisoes/cobertura-ementas-1-10.md`) e aplicamos os reforços B (texto nas janelas) e os itens A: redução de representações (módulo 3), grupos de orbitais dos ligantes pela simetria no campo ligante (módulo 10, com as correções da revisão), empacotamento compacto (módulo 6), eteno e etino (módulo 4). Um revisor conferiu tudo (`docs/revisoes/itens-a-ementas.md`); depois aplicamos as 5 sugestões, com a explicação registrada no fim desse relatório.

**O que aprendi (conceito novo: especificidade do CSS).** Quando duas regras de estilo disputam o mesmo elemento, vence a mais **específica**, não a mais recente: como numa hierarquia de instruções, "toda tabela do texto rola" (regra da página) valia mais que "esta tabela não rola" (regra do componente), até o componente escrever uma regra mais precisa. Por isso a auditoria acusava a tabela do espelho quiral.

**Para o Gabriel revisar.**
- Cr(II) "de spin baixo" na p. 385: conferir no original em inglês (provável erro de tradução).
- Eteno/etino montados pelas regras do livro; Raman da água deduzido (p. 110 + 626).
- Novos níveis t₁g + t₂u no diagrama do campo ligante (modos π).


## 13/12/2026 — Módulos 8b, 11, 12, 13, 14 (14a e 14b), 15 e 16 construídos (estado `em-breve`)

**O que fizemos.** Você saiu do computador e me deixou decidir; construí, em ordem, 12 → 13 → 14a/14b → 15 → 16 → 11 → 8b, com a equipe enxuta (bibliógrafo → construtor ║ redator → um revisor), a suíte, o build e a auditoria de UX antes de cada commit (f57fd11, d893810, 2abd811). Nenhum módulo virou `disponivel`; nada foi publicado (sem push). Ao fim: 1370 testes, 30 páginas, auditoria sem achados nesses módulos. Os revisores conferiram os números com as páginas citadas e acharam sobretudo frases sem fonte (corrigidas): ver `docs/revisoes/*.md`.

**Exceção ao combinado.** Você pediu que o Antigravity escrevesse os textos. Os textos dele não estavam no formato do contrato (cenas, legendas ≤ 50 palavras, `Entenda melhor` com página, 5 questões com `porque`), então usei um redator reserva (Sonnet) para o MDX, o glossário e as questões. Os rascunhos dele do 8b e do 11 (que ele começou sem autorização) foram avaliados e refeitos: no 11 o cálculo de d² estava errado; no 8b havia estados "mais estáveis", uma equação e afirmações sem fonte. Os arquivos inválidos dele estão em `docs/entregas-externas/`.

**Decidi por você** (cada contrato tem as "Decisões", ver "Recomendo"):
- **12:** só Miessler + extras de Housecroft/Cotton, tudo em concentração. **13:** série de Chernyaev nas sínteses; só a Tab. 12.1; Marcus e fotoquímica fora; V²⁺ lábil pelo critério de 1 min × "lento" na grade d³, declarado.
- **14:** dividido em 14a (18 elétrons, ligantes, ligação) e 14b (catálise, página nova `catalise-organometalica`); os dois métodos de contagem lado a lado, método iônico nos ciclos; números do Wilkinson e do Wacker marcados "calculado"; Wacker só até a etapa 3; metátese e Ziegler–Natta qualitativos; descritiva do bloco d adiada.
- **15:** raios de Ln³⁺ em NC 8 único (Housecroft); funções radiais só qualitativas (esquema "sem escala"); efeito antena `[PENDENTE_FONTE]`; actinídeos só no `Entenda melhor`. **16:** versão enxuta, sem PDB, curva de Hill **ilustrativa** (P₅₀ de desenho).
- **11:** Tanabe–Sugano só d² e d⁸ (matriz deduzida, "a conferir"; o acervo não traz as de d³–d⁷). **8b:** "estado máximo" nos grupos 16–18 (as fontes não dizem o mais estável).

**O que aprendi (conceito novo: `display: block` global em tabelas).** Uma regra de estilo da página (`.texto table { display: block; overflow-x: auto }`) servia às tabelas do texto, mas também fazia a tabela de um componente rolar sozinha, e a auditoria acusou "região rolável sem acesso por teclado". Lição: regra global de elemento vaza para dentro dos componentes; o componente que precisa de outro comportamento sobrescreve com seletor mais específico e dá a quem rola o `tabindex` e o foco visível.

**Para o Gabriel revisar** (por módulo, o que o revisor pediu para você olhar primeiro):
- **11:** a matriz do Tanabe–Sugano d²/d⁸ (fechar com Lever ou Tanabe e Sugano 1954); o ν₂/B = 21,5 impresso × 22,5 calculado em Δo/B = 10; ε d–d (Housecroft 1–10 × Miessler 5–50, 1–20, ≤ 20); contribuição orbital; MnO₄⁻ tetraédrico no esquema octaédrico.
- **13:** cena Eigen–Wilkins (Problema 12.7, "pergunta aberta"); Q5 e Taube (⁵¹Cr do Miessler × traçador de cloreto do Housecroft); contraste "efeito trans cinético × influência trans termodinâmica" (nosso).
- **14a/14b:** ferroceno (Fig. 13.28, p. 496); unidade "nm" da Tab. 13.3 (provável erro da tradução); Co₂(CO)₈, CpNi(NO), Ir-NO e RhCl(PPh₃)₂ = 14 e⁻ (cálculo nosso); "EO não muda" nas etapas (derivação nossa); Ni(CO)₃ na Q3 (transitório).
- **15:** Q5 (banda larga em complexo de Ln³⁺); esquema da blindagem do 4f com cargas de desenho; Landé × livro (Sm, Dy, Ho, até 0,02 μB, causa não explicada); Lr (CRC 7s²7p¹ × Housecroft 6d¹); erro de impressão "Lu" por "Yb" (p. 749).
- **16:** Fe da oxi-Hb (Housecroft Fe(III)+O₂⁻; o Cotton 1972 não atribui estado de oxidação); 40 pm × 0,7–0,8 Å; t½ com enzima ≈ 1,9 µs é estimativa nossa; P₅₀ de desenho.
- **8b:** C₆₀ "3,7 Å" (parece a cavidade); catenação (definição do Housecroft p. 343); He ausente da tabela; Pb e Bi "mais estáveis" pelo Housecroft p. 297.
- Pendente de fonte: Cr(II) spin baixo (Miessler em inglês); efeito antena (Bünzli e Piguet 2005, Weissman 1942); página impressa do CRC (série eletroquímica).
- Itens abertos dos revisores (detalhes) estão nas tabelas de `docs/revisoes/`.
