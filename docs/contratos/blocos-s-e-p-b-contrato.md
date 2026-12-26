# Contrato do módulo 8b: Blocos s e p, parte B: grupos 14 a 18 (`blocos-s-e-p-b`)

> Escrito em 10/12/2026. Decisão B de `docs/arquivo/planos/inorganica-modulos-5-a-10-plano.md`: o módulo 8 é dividido em 8a (grupos 1, 2 e 13, `blocos-s-e-p.mdx`, já feito) e **8b (grupos 14 a 18)**, no mesmo molde. Página nova `src/content/inorganica/blocos-s-e-p-b.mdx` com `numero: 8` e título "Blocos s e p, parte B: grupos 14 a 18". Família **Elementos (laranja)**. Formato `visual`.
> Valem `docs/regras/UX_VISUAL.md` e as **12 regras de acessibilidade** (ver `docs/contratos/redox-contrato.md`). Modelo a seguir: o módulo 8a inteiro (`docs/contratos/blocos-s-e-p-a-contrato.md`, `src/lib/blocos-s-e-p-a.ts`, `src/components/blocos-s-e-p/`, `docs/revisoes/blocos-s-e-p-a-visual.md`: **ler as lições da revisão do 8a** — equação "balanceada por nós" marcada, sem anomalia atribuída à página errada, escala de eletronegatividade declarada, sem instrução para autores na tela). Rodar `node ferramentas/auditar-ux.mjs blocos-s-e-p-b` no fim.

## 0. Fontes já localizadas
- **Miessler 5ª ed., cap. 8** (página impressa = PDF − 15; texto `referencias-texto/outros/QUIMICA INORGANICA 5ª ed - Gary L. Miessler.txt`): **8.6 Grupo 14 (p. 267–278)**, linha ≈ 20576 (elementos, alótropos do carbono, compostos, par inerte); **8.7 Grupo 15 (p. 279–284)**, linha ≈ 21212; **8.8 Grupo 16 (p. 285–288)**, linha ≈ 21730; **8.9 Grupo 17 (p. 289–294)**, linha ≈ 21968 (inter-halogênios, poli-haletos); **8.10 Grupo 18 (p. 295–298)**, linha ≈ 22443 (Tab. 8.16; fluoretos de xenônio). Tendências gerais em 8.1 (p. 245–253).
- Reaproveitar: `src/data/blocos-s-e-p-a.json` (formato), `src/data/moleculas3d.json` (XeF₂, XeF₄, ClF₃ etc., se existirem: só `Molecula3D` no clique), módulo 2 (VSEPR) por link, módulo 7 (Frost/Latimer) por link para estados de oxidação.
- Shriver, Housecroft e Greenwood **não estão no acervo**: só o que o Miessler (ou o CRC local) traz, com página.

## 1. Dados (`bibliografo`): `src/data/blocos-s-e-p-b.json`
- `elementos`: C, Si, Ge, Sn, Pb, N, P, As, Sb, Bi, O, S, Se, Te, F, Cl, Br, I, He, Ne, Ar, Kr, Xe com o que as tabelas do capítulo trouxerem (EI, eletronegatividade **com a escala declarada**, p.f., p.e., raio) e página; o que faltar fica `null` com `[PENDENTE_FONTE]`.
- `estados_de_oxidacao`: por elemento, os estados que o livro cita e **qual o livro diz ser o mais estável**, com página (base do par inerte: C/Si +4 … Pb +2; N/P +5 … Bi +3; etc. **só o que o livro afirma**).
- `alotropos`: C (grafite, diamante, fulerenos, grafeno/nanotubos se citados), P (branco, vermelho, preto), O (O₂, O₃), S (S₈ e outros citados), com propriedade e página.
- `compostos_destaque`: poucos e com página (ex.: óxidos/hidretos do grupo 14, NH₃/N₂ e óxidos de N, inter-halogênios, fluoretos de Xe com geometria pelo VSEPR), equações **só as do livro**; equação que o agente balancear leva `balanceada_por_nos: true`.

## 2. Modelo puro (`construtor-de-modulo`): `src/lib/blocos-s-e-p-b.ts` + `.test.ts`
`estadoMaisEstavel(elemento)` (do JSON, não deduzido), `parInerte(grupo)` → como o estado mais estável muda descendo o grupo (só com dado), `balanceada(equacao)` (reaproveite a do 8a, sem copiar: importe), `geometriaXe(formula)` pelo VSEPR do módulo 2 (`src/lib/` existente) com teste contra o livro. Testes com constantes do livro escritas no teste (valor e página no nome) e controles plantados que reprovam (trocar o estado mais estável do Pb numa cópia do JSON; equação desbalanceada).

## 3. Componentes, em `src/components/blocos-s-e-p/` (sufixo para não colidir com o 8a)
- **Âncora `MapaParInerte.svelte`** (`descricao`): grade grupos 14–18 × períodos 2–6; o aluno escolhe um grupo, **prevê** o estado de oxidação mais estável do elemento de baixo antes de ver; cada casa mostra os estados citados (o mais estável em destaque, sem dado = tracejado, nunca "não existe"); cartão colado ao item com página; teclado (setas).
- `TendenciaDoGrupo.svelte` (do 8a): **estender** a prop `grupo` para 14–18 sem quebrar o 8a (só se os dados existirem).
- `Alotropos.svelte`: cartões C / P / O / S com esquema SVG simples e 2–3 propriedades do livro.
- `GasesNobres.svelte`: XeF₂, XeF₄, XeF₆ (se o livro trouxer) com geometria e contagem AXₙEₘ ligando ao módulo 2; `Molecula3D` só no clique e só se o arquivo existir.

## 4. Texto (`redator-de-modulo`): `src/content/inorganica/blocos-s-e-p-b.mdx` (NOVO)
≈ 6 cenas, legenda ≤ 50 palavras com frase de ação: (1) âncora par inerte · (2) grupo 14: carbono e silício (catenação, alótropos) · (3) grupo 15: N₂ e fósforo · (4) grupo 16: O₂/O₃ e enxofre · (5) halogênios e inter-halogênios · (6) gases nobres e fluoretos de xenônio. Processos industriais só em `EntendaMelhor`. Conceitos novos (≈ 8): efeito do par inerte, catenação, alótropo, inter-halogênio, poli-haleto, gás nobre, fulereno… (reaproveitar os existentes). `estado: em-breve`; h2 → h3. Atualizar o `resumo` do 8a (hoje diz "A parte B cobrirá…") só para apontar a página nova.

## 5. Questões (`redator-de-modulo`, 5): `blocos-s-e-p-b-01..05`: (1) par inerte: estado mais estável do Pb ou Bi (múltipla), (2) ordenar uma propriedade de um grupo (arrastar), (3) alótropos (múltipla), (4) geometria de um fluoreto de Xe pelo VSEPR (múltipla), (5) inter-halogênio ou halogênio mais oxidante (múltipla). Números e equações só do JSON; sem digitar.

## Ementa de referência (planos de ensino de graduação do acervo, 2026.2; **só escopo, nunca citar a disciplina no site**)
- Carbono: ligação, híbridos sp³/sp²/sp, **alotropia e propriedades**, compostos com ligação **C–O e C–N**; silício e demais. Nitrogênio: ligações simples e múltiplas, **hidretos e óxidos de N**. Fósforo e demais: **haletos, oxoaletos e oxoácidos**. Oxigênio: alotropia, compostos, peróxidos e superóxidos (já no 8a). Enxofre: **hidretos, haletos e oxoácidos**. Halogênios: propriedades, **ácidos e oxoácidos**, inter-halogênios. Gases nobres e **química do xenônio**. Compostos de **N, P, O e S como ligantes de metais de transição**.
- **Acréscimos a este contrato:** em `compostos_destaque`, incluir óxidos de N e oxoácidos de P, S e dos halogênios (com página; estruturas só do que o livro traz); uma cena "**oxoácidos: a força cresce com o número de O**" que reaproveita as tendências do módulo 5 (link, sem repetir); cartões "**N, P, O e S como ligantes**" ligando ao módulo 9 (NH₃, PR₃, H₂O, R₂S, com a dureza HSAB do módulo 5); organometálicos do grupo principal: um cartão (decidir aqui ou no 14a).

## 6. Limites e riscos
Mesmo risco do 8a (reações e produtos): só o que o livro traz; revisor confere todas as equações e os estados de oxidação. Química de grupo 18 além do Xe: só o que o livro diz.

## 7. Custo planejado
Bibliógrafo (Sonnet) → roteirista (Sonnet) ‖ âncora (modelo grande) ‖ questões (Sonnet) → um revisor → correções numa passada → auditor. Alvo ≈ 0,8 do módulo 5.
