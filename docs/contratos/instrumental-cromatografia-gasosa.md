# Contrato do módulo M20 (Análise Instrumental, posição 11 no menu): Cromatografia Gasosa — CG (`cromatografia-gasosa`)

> Revisado em 2026-12-15 (revisor-de-docs).

> Escrito em 14/12/2026 (Antigravity), **sem construção ainda** (a Inorgânica e a Analítica M1–M3 e M5–M9 já estão construídas). Trilha 3 (`instrumental`), módulo M20 (`numero: 11` no frontmatter; a numeração global M10–M21 vale para textos e planos). Família **`solidos` (âmbar)**. Formato `visual`. Plano: `docs/planos/PLANO_ANALITICA.md`. Ponte direta: **Equipamento 6** (`/equipamentos/cromatografo-gasoso`, rota prevista em `docs/planos/PLANO_EQUIPAMENTOS.md`).

## 0. Fontes e páginas impressas por cena
- **Skoog-Inst5** (*Princípios de Análise Instrumental*, 5ª ed., 2002; cópia do acervo em português, com OCR): Cap. 27 (p. 620–640: gás de arraste $\text{He}, \text{N}_2, \text{H}_2$ p. 621–622; injetor com divisor de amostra (*split*) **Fig. 27-3** p. 622 e válvula rotatória Fig. 27-4 p. 624 — o livro **não descreve** *splitless* nem *on-column* (`[PENDENTE_FONTE]`); programação de temperatura resolvendo o problema geral da eluição **Fig. 27-5**, p. 624; detectores FID Fig. 27-6, TCD Fig. 27-7, ECD, FPD/NPD, p. 624–628 (limites no Fund8 Tab. 31.1 p. 964); colunas capilares FSOT/WCOT/SCOT/PLOT × empacotadas **Tab. 27-1**, p. 630; fases estacionárias de polidimetilsiloxano apolar a polietilenoglicol Carbowax polar **Tab. 27-2**, p. 632; índice de retenção Fig. 27-12 p. 634; acoplamento CG-EM Fig. 27-13 a 27-17, p. 635–637). Os números de figura/tabela do rascunho (Fig. 27-2/27-4, Tab. 27-1/27-2/27-3) estavam deslocados em uma posição.
- **Skoog-Fund8** (cópia local em ESPANHOL com OCR): Cap. 31 (p. 959–984; Fig. 31.7 p. 963; **Tab. 31.1 detectores p. 964**; Tab. 31.4 colunas p. 972; Tab. 31.5 fases p. 974).

## 1. Dados: `src/data/instrumental-cg.json`
- `gases_arraste_van_deemter`: curvas $H(u)$ de $\text{N}_2$, $\text{He}$ e $\text{H}_2$ — **os valores de $u_{\text{ótimo}}$ ($\sim 10$ e $25\text{–}40\text{ cm/s}$) e de $H_{\min}$ do rascunho não constam do acervo: `[PENDENTE_FONTE]`**; o livro só dá a forma qualitativa (Inst5 Fig. 26-7 p. 606) e pressões de $10\text{–}50\text{ psi}$/vazões de $1\text{–}25\text{ mL min}^{-1}$ (p. 622).
- `fases_estacionarias_tab_27_2`: polidimetilsiloxano (apolar, $T_{\max}$ $350\ ^\circ\text{C}$), poli(fenilmetildimetil)siloxano $5\text{–}10\%$ fenil ($350\ ^\circ\text{C}$), poli(fenilmetil)siloxano $50\%$ fenil ($250\ ^\circ\text{C}$), poli(trifluorpropildimetil)siloxano ($200\ ^\circ\text{C}$), polietilenoglicol Carbowax 20M ($250\ ^\circ\text{C}$, polar) e poli(dicianoalildimetil)siloxano ($240\ ^\circ\text{C}$) — Skoog-Inst5 **Tab. 27-2**, p. 632 e Fund8 Tab. 31.5 p. 974 (o "50% cianopropilfenil" do rascunho não está na tabela).
- `detectores_cg`: FID (destrutivo, responde ao número de carbonos reduzidos, **não responde a $\text{H}_2\text{O}, \text{CO}_2, \text{SO}_2$ e $\text{NO}_x$** — o livro não cita $\text{N}_2$ nem $\text{CS}_2$ —, $\sim 10^7$ de faixa linear, p. 624–625), TCD (universal, não-destrutivo, $\sim 10^5$, menor sensibilidade, p. 625–626) e ECD ($^{63}\text{Ni}$, halogenados/eletronegativos, $\sim 10^2$) — Skoog-Inst5 p. 624–627 e **Fund8 Tab. 31.1, p. 964** (a Tab. 27-1 do Inst5 é de colunas). Tudo com `fonte` e `"revisao": "ia"`.

## 2. Modelo puro: `src/lib/instrumental-cg.ts` + `.test.ts`
- `simularCromatogramaIsotermicoVsRampa(homologosC6aC15, modo: 'isotermico_baixo' | 'isotermico_alto' | 'rampa', tInicialC, taxaC_min)` → reproduz qualitativamente a **Fig. 27-5** de Skoog-Inst5 (p. 624: isotérmico a $45\ ^\circ\text{C}$ resolve leves mas pesados saem largos após horas; isotérmico a $145\ ^\circ\text{C}$ amontoa leves no início; rampa $30 \to 180\ ^\circ\text{C}$ resolve todos com picos simétricos e espaçados!).
- `razaoSplit(fluxoColunaMlMin, fluxoVentilacaoSplitMlMin)` → fração que entra na coluna capilar $\frac{F_{\text{col}}}{F_{\text{col}} + F_{\text{split}}}$.
- `indiceRetencaoKovats(tRAnalito, tM, tRAlkaneN, tRAlkaneN1, n)` → $I$ (isotérmico logarítmico).
- **Reaproveitar, não recriar:** `densidadeNormal`/`aleatorioComSemente` (`src/lib/analitica-estatistica.ts`) para os picos; `fmt`/`cientifico`; `escala`/`marcas`; `GraficoSVG.svelte`; a curva de van Deemter do M19 (`src/lib/instrumental-teoria-cromatografica.ts`).
- Testes Vitest validando a reprodução dos 3 regimes do problema geral da eluição (Fig. 27-5; a figura vem de Harris & Habgood, 1966, citada pelo livro: usar os cromatogramas só como forma qualitativa, tempos NOSSOS), cálculo de razão de *split* $1:50$ e índice de Kovats ($I = 100 n$ exato para o próprio *n*-alcano $C_n$).

## 3. Componentes, em `src/components/instrumental-cg/`
- **Âncora `FornoProgramavelCG.svelte`**: mistura homóloga de hidrocarbonetos + compostos polares; o aluno alterna entre *Isotérmico Frio*, *Isotérmico Quente* e *Rampa Programada de Temperatura* (ajustando $T_0$, taxa $^\circ\text{C/min}$ e gás de arraste $\text{N}_2 \times \text{He} \times \text{H}_2$), vendo na hora o compromisso entre resolução dos voláteis iniciais e tempo/altura dos picos tardios!
- `InjetorSplitSplitless.svelte`: corte animado da câmara de vaporização aquecida mostrando por que colunas capilares exigem divisor de amostra (*split*, Inst5 p. 622: volumes da ordem de $10^{-3}\ \mu\text{L}$) para amostras concentradas; a razão típica $1:20$ a $1:100$, o modo *splitless* com focalização a frio e a injeção *on-column* ficam `[PENDENTE_FONTE]` (conferir Harris ou Grob antes de codificar).
- `SeletorFaseEDetectorCG.svelte`: matriz visual (Tab. 27-2 p. 632 e Fund8 Tab. 31.1 p. 964) cruzando polaridade da coluna ("semelhante retém semelhante" × ponto de ebulição) e resposta seletiva de **TCD × FID × ECD** (ex.: injetar ar úmido com clorofórmio, metano e hexano e ver quais picos aparecem em cada detector!).

## 4. Texto (`src/content/instrumental/cromatografia-gasosa.mdx`)
- Frontmatter: `numero: 11`, `area: solidos`, `estado: em-breve`, `formato: visual`. Legendas ≤ 50 palavras; texto longo e páginas em `<EntendaMelhor>`.
- 6 cenas (≤ 50 palavras): (1) âncora: programação de temperatura no forno resolvendo o problema geral da eluição · (2) gás de arraste ($\text{N}_2 \times \text{He} \times \text{H}_2$): por que a fase móvel na CG não interage quimicamente com o soluto, mas dita a velocidade ótima · (3) injeção *split* × *splitless* e requisito de volatilidade/estabilidade térmica (e derivatização) · (4) colunas capilares de sílica fundida (WCOT/PLOT), espessura de filme e polaridade da fase estacionária · (5) detectores: universalidade do TCD, 7 ordens lineares do FID para carbonos reduzidos e seletividade extrema do ECD para halogenados · (6) identificação além de $t_R$: índice de Kovats e acoplamento CG-EM.
- Conceitos novos (6; cada um em `src/data/conceitos.json` com `"trilha": "instrumental"`, definição ≤ 40 palavras, fonte com página impressa e `"revisao": "ia"`): `programacao-de-temperatura-cg`, `injecao-split-e-splitless`, `coluna-capilar-wcot`, `detector-de-ionizacao-em-chama-fid`, `detector-de-captura-de-eletrons-ecd`, `indice-de-retencao-de-kovats`.

## 5. Questões (5, em `src/content/questoes/cromatografia-gasosa-01..05.json`)
1. `multipla`: comparar o cromatograma de uma mistura de *n*-alcanos $\text{C}_6\text{ a C}_{16}$ obtido isotermicamente a $150\ ^\circ\text{C}$ vs com rampa de $40\text{ a }180\ ^\circ\text{C}$ (resolução dos leves + estreitamento dos pesados).
2. `arrastar`: escolher o detector ideal (FID, TCD, ECD) para 3 desafios analíticos (resíduos de pesticidas organoclorados em ppt; gases permanentes $\text{N}_2, \text{O}_2, \text{CO}_2$ e $\text{H}_2\text{O}$; perfil quantitativo de hidrocarbonetos/álcoois em ampla faixa de concentração).
3. `multipla`: explicar por que o detector FID praticamente não responde a $\text{H}_2\text{O}$, $\text{CO}_2$, $\text{SO}_2$ e $\text{NO}_x$ (Skoog-Inst5 p. 624–625: resposta proporcional aos carbonos reduzidos na chama; o mecanismo $\text{CHO}^+$ é `[PENDENTE_FONTE]`, rotular como explicação de apoio) — o que o torna útil para poluentes em águas naturais.
4. `slider`: ajustar a vazão da purga de divisão para obter razão de *split* $1:50$ quando o fluxo na coluna capilar é de $1{,}0\text{ mL min}^{-1}$.
5. `multipla`: explicar por que uma coluna capilar exige divisor de amostra para uma amostra concentrada e o que acontece se o volume injetado exceder a capacidade da coluna (Inst5 p. 622). *(A versão com modo splitless para traços espera fonte: `[PENDENTE_FONTE]`.)*

## 6. Decisões recomendadas para o Gabriel
1. **Link cruzado com Equipamento 6:** referenciar a vista explodida prevista de `/equipamentos/cromatografo-gasoso`. **Recomendo aprovar.**

## 7. Custo planejado
≈ 0,85 de um módulo médio.
