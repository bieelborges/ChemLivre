# Plano das ondas B e C (módulos 5 a 10), aprovado em 10/12/2026

>  Regra de custo (memória "custo de tokens"): **um módulo por vez**, agentes de texto em Sonnet, **um** revisor, nada de PDF aberto (tudo em `referencias-texto/`), correções numa mensagem só. Contratos em `docs/contratos/`, um por módulo, escritos **só quando chegar a vez** (o do 6 já existe).

## 1. Visão geral
| Onda | Módulo | Estado | Âncora | Peso | Fonte principal (no acervo) |
|---|---|---|---|---|---|
| B | 5 Ácidos e bases | construído, `em-breve` (falta sua conferência) | Pareamento HSAB | médio | Miessler cap. 6 |
| B | **6 Sólidos e bandas** | **contrato pronto** (`docs/contratos/solidos-ionicos.md`) | Célula explodida + Born–Haber | médio | Miessler cap. 7 (p. 213–244), CRC "Lattice Energies" |
| B | 7 Redox (Latimer e Frost) | a fazer | Frost clicável | **leve** (gráfico SVG) | Miessler cap. 8, seção 8.1 (Latimer/Frost) + CRC (série eletroquímica) |
| C | 8 Blocos s e p | a fazer | Matriz de reatividade | **pesado em texto** | Miessler cap. 8 (p. 245–303), Greenwood **não** está no acervo |
| C | 9 Coordenação e isomeria | a fazer | Isômeros lado a lado (3D) | **pesado em 3D** | Miessler cap. 9 (nomenclatura p. 311, isomeria p. 315), Red Book (IUPAC, no acervo UdQ) |
| C | 10 CCC e campo ligante | a fazer | Slider de Δo | médio | Miessler cap. 10 (campo ligante p. 357, Jahn–Teller p. 384) |

## 2. Ordem recomendada e por quê
**6 → 7 → 8 → 9 → 10**, um por vez, com pausa para você conferir a cada dois.
- **6 primeiro** (contrato pronto) e **7 em seguida**: os dois são leves (SVG e modelos pequenos) e reaproveitam `GraficoSVG`, `DiagramaEnergia` e `CartaoItem`. Servem para validar o fluxo enxuto antes dos módulos pesados.
- **8 depois de 7:** a cena de "obtenção de metais" usa o Frost e a ideia de Ellingham. **Ellingham não está no Miessler** (busca vazia): ou entra só como "Entenda melhor" com o CRC, ou fica fora (decisão A abaixo).
- **9 antes de 10:** o 10 usa os complexos, geometrias e ligantes do 9 e o `DiagramaCampoCristalino.astro` que já existe. O 9 é o mais caro (3D de isômeros): fazê-lo com orçamento folgado.
- **Módulo 11 (Tanabe–Sugano) fica fora desta rodada**; o 10 declara o aviso "a cor só é Δo para d¹".

## 3. Peças compartilhadas (criar uma vez, na ordem em que aparecem)
| Peça | Nasce no | Quem reaproveita |
|---|---|---|
| `GraficoSVG`, `DiagramaEnergia`, `CartaoItem`, `EspectroLegenda` | já existem | 6, 7, 10 |
| Escada de energia com etapas montáveis (Born–Haber) | 6 | 7 (Latimer → Frost em passos), 10 (preenchimento d) |
| Painel "prever antes de ver" (escolhe produto, depois revela) | 8 (matriz) | 5 e 9 depois, na Fase 6 |
| Par de moléculas 3D sincronizadas (3Dmol, carga no clique) | 9 | 10 (octaedro distorcido), 11 |
| Construtor de nomes IUPAC (peças) | 9 | 12, 14 |

## 4. Plano curto de cada módulo
**6. Sólidos e bandas** — ver o contrato. Estimativa: ≈ custo do módulo 5. Questões 1, 3, 4 e 5 podem ser rascunhadas por modelo externo (`docs/briefings/solidos-ionicos-questoes.md`).

**7. Redox (Latimer e Frost).**
- Dados: potenciais padrão em meio ácido e básico para 3 a 4 elementos (N, Mn, Cl, Fe ou Cr), **cada valor com página** (CRC e Miessler); controle de que Latimer ↔ Frost é consistente (nE° = soma dos ΔG/F).
- Modelo puro: `frost.ts` (converte Latimer em Frost, acha as espécies que desproporcionam: ponto acima da reta das vizinhas; comproporcionamento). Teste: reproduz o diagrama do N do Miessler (Fig. 8.4) e **um controle plantado** (trocar um potencial deve mudar a conclusão).
- Âncora: `FrostClicavel.svelte` (toque numa espécie, a reta aparece, veredito; alternância ácido/base; Latimer em cima).
- Cenas ≈ 7: potencial e ΔG · Latimer · Frost · desproporcionamento · comproporcionamento · pH muda o diagrama · água como limite (domínio de estabilidade). Questões: ler o Frost (2), prever desproporcionamento (1), Latimer→Frost (1), pH (1).
- Fora: Pourbaix completo (só menção), Ellingham (ver decisão A).

**8. Blocos s e p.**
- É o módulo com **mais texto e mais risco de erro químico** (reações e produtos). Estratégia: dados em `src/data/blocos-sp.json` por elemento × reagente, **só reações com página no Miessler cap. 8**; a matriz só mostra o que tem fonte (células vazias dizem "sem dado no livro", não "não reage").
- Âncora: `MatrizReatividade.svelte` com prever-antes-de-ver (Li óxido, Na peróxido, K superóxido, página citada). Apoio: `Molecula3D` para B₂H₆, P₄, S₈, XeF₄ (carregado no clique; geometrias já existem em `moleculas3d.json` em parte).
- **Divisão sugerida (decisão B):** dividir em **8a (grupos 1, 2, 13)** e **8b (14 a 18, gases nobres)**, com o mesmo contrato, para o Gabriel poder revisar por amostragem sem ver 50 reações de uma vez. Processos industriais (Haber–Bosch, Solvay…) em "Entenda melhor", não animação.
- Candidato forte a rascunho externo: textos de "Entenda melhor" e lista de reações (volta com `[PENDENTE_FONTE]`; o Claude confere no Miessler).

**9. Coordenação e isomeria.**
- Dados: geometrias idealizadas por N.C. 2 a 6 (7 e 8 só citados), ligantes e dentição, regras de nomenclatura do Red Book/Miessler p. 311–315.
- Modelo puro (testado): `isomeria.ts` (dado um complexo, conta isômeros geométricos e ópticos por teoria de grupos simples: [MA₂B₄], [MA₃B₃] fac/mer, [M(AA)₃] Δ/Λ) e `nomenclatura.ts` (regras: ordem alfabética, prefixos, estado de oxidação, ânion com "-ato"). Testes com exemplos do livro e do Red Book.
- Âncora: `IsomerosLadoALado` (3Dmol, **versão leve = SVG de projeção**, 3D só no clique) com "são sobreponíveis?" por gesto (girar). Apoio: `ConstrutorDeNomes` por peças, sem campo de digitar.
- Ligação com o módulo 3 (grupos de ponto): cada isômero mostra seu grupo de ponto.
- Risco: 3D de 6 coordenadas bem feito é o item mais caro de toda a rodada. **Reservar o construtor de visuais em modelo grande só aqui.**

**10. CCC e campo ligante.**
- Reaproveita `DiagramaCampoCristalino.astro`. Dados: Δo de 6 a 8 complexos reais com fonte (Miessler cap. 10 e Lever **só se o Gabriel fornecer**: não está no acervo), série espectroquímica, P do íon livre.
- Modelo puro: `campo-cristalino.ts` (preenchimento spin alto/baixo comparando Δ e P, EECC, momento spin-only, Jahn–Teller por configuração). Testes contra os exemplos do Miessler e controle plantado.
- Âncora: `SliderDelta` com **botões ‹ › em degraus** (sem `<select>`; slider só como alternativa), preenchimento e EECC passo a passo; cor só em modo "d¹" com o aviso. Apoio: botão Jahn–Teller e OM do campo ligante (σ, π-doador, π-receptor) com `DiagramaEnergia`.
- Cenas ≈ 8. Questões: spin alto/baixo (2), EECC (1), série espectroquímica por OM (1), Jahn–Teller (1).

## 5. Divisão do trabalho com outros modelos de IA (economia)
| Tarefa | Quem | Observação |
|---|---|---|
| Rascunho de questões **sem número de tabela** | Gemini/GPT/DeepSeek (briefing em `docs/briefings/`) | volta com `[PENDENTE_FONTE]`; Claude confere |
| Rascunho de "Entenda melhor" e lista de reações (módulo 8) | externo | só texto aberto; Claude confere página |
| SVG simples (gráficos de bandas, escada de Born–Haber) | externo opcional | passa por testes e conferência visual |
| Contrato, modelos puros, testes, 3D, revisão, commit | **Claude Code** | nunca delegar |
Fluxo e privacidade: `docs/regras/COLABORACAO_EXTERNA.md`. Briefings novos saem junto com cada contrato (um por módulo).

## 6. Decisões (aprovadas em 10/12/2026: "seguir com sugestões" = a primeira opção de cada)
> Consequência de D: **o módulo 6 só começa depois da sua conferência dos módulos 1 a 5** (lista no `DIARIO.md`).
- **A. Ellingham / obtenção de metais (módulo 7):** só "Entenda melhor" com dados do CRC *(recomendado)* · ou fora desta rodada.
- **B. Módulo 8 em duas partes (8a: grupos 1, 2, 13; 8b: 14 a 18)** *(recomendado)* · ou um módulo só.
- **C. Fontes que faltam no acervo** (Shriver e Atkins, Greenwood, Housecroft, Lever, Bard/IUPAC 1985): seguir com **Miessler + CRC + Red Book** *(recomendado)* · ou você fornece algum antes do módulo correspondente (Lever é o mais importante para o 10).
- **D. Pausa de conferência:** você confere os módulos 1 a 5 **antes** do 6 começar *(recomendado, para a lista "Para o Gabriel revisar" não crescer sem fim)* · ou o 6 começa já.
- Decisões específicas do módulo 6: seção 6 do contrato.

## 7. Custo estimado (relativo ao módulo 5 = 1)
6 ≈ 1 · 7 ≈ 0,7 · 8 ≈ 1,5 (ou 0,8 + 0,8 em duas partes) · 9 ≈ 2 · 10 ≈ 1,2. **Total ≈ 6,5 módulos-5**, sem contar as correções pós-conferência.

## 8. Pronto para começar
Com a decisão D e as do módulo 6 (contrato, seção 6), o próximo passo é **entregar ao `bibliografo` as linhas de busca já indicadas** e disparar a ordem de `docs/regras/AGENTES.md` para o módulo 6.
