# Contrato do módulo 11 (Análise Instrumental): Cromatografia Gasosa — CG (`cromatografia-gasosa`)

> Escrito em 14/12/2026 (Antigravity), **sem construção** até o fechamento da Inorgânica. Trilha 3 (`instrumental`), módulo 11. Família **`solidos` (âmbar)**. Formato `visual`. Plano: `docs/PLANO_ANALITICA.md`. Ponte direta: **Equipamento 6** (`/equipamentos/cromatografo-gasoso`).

## 0. Fontes e páginas impressas por cena
- **Skoog-Inst5** (*Princípios de Análise Instrumental*, 5ª ed., 2002): Cap. 27 (p. 620–640: gás de arraste $\text{He}, \text{N}_2, \text{H}_2$ e van Deemter; injeção *split/splitless* e *on-column* Fig. 27-2 p. 622; colunas capilares de sílica fundida WCOT, FSOT e PLOT × empacotadas Tab. 27-2 p. 629; programação de temperatura resolvendo o problema geral da eluição Fig. 27-4 p. 624; fases estacionárias de polidimetilsiloxano apolar a polietilenoglicol Carbowax polar Tab. 27-3 p. 631 e espessura de filme; detectores FID, TCD, ECD, FPD/NPD Tab. 27-1 p. 625 e acoplamento CG-EM p. 628/469).
- **Skoog-Fund8**: Cap. 31 (p. 959–984).

## 1. Dados: `src/data/instrumental-cg.json`
- `gases_arraste_van_deemter`: curvas $H(u)$ de $\text{N}_2$ ($H_{\min}$ menor, mas $u_{\text{ótimo}}$ lento $\sim 10\text{ cm/s}$), $\text{He}$ e $\text{H}_2$ ($u_{\text{ótimo}}$ rápido $\sim 25\text{–}40\text{ cm/s}$ com curva $C u$ rasa $\Rightarrow$ análises rápidas sem perder eficiência!).
- `fases_estacionarias_tab_27_3`: 100% polidimetilsiloxano (apolar, separa por ponto de ebulição), 5% fenil–95% metilpolisiloxano, 50% cianopropilfenil e polietilenoglicol (fortemente polar) — Skoog-Inst5 Tab. 27-3 p. 631.
- `detectores_cg_tab_27_1`: FID (destrutivo, sensível a fluxo de massa de $\text{C–H}$, cego a $\text{H}_2\text{O}, \text{CO}_2, \text{N}_2$, 7 décadas lineares!), TCD (universal, não-destrutivo, menor sensibilidade) e ECD ($^{63}\text{Ni}$, ultrassensível a halogenados/pesticidas/eletronegativos) — Tab. 27-1 p. 625. Tudo com `fonte` e `"revisao": "ia"`.

## 2. Modelo puro: `src/lib/instrumental-cg.ts` + `.test.ts`
- `simularCromatogramaIsotermicoVsRampa(homologosC6aC15, modo: 'isotermico_baixo' | 'isotermico_alto' | 'rampa', tInicialC, taxaC_min)` → reproduz fielmente a Fig. 27-4 de Skoog-Inst5 (p. 624: isotérmico a $45\ ^\circ\text{C}$ resolve leves mas pesados saem largos após horas; isotérmico a $145\ ^\circ\text{C}$ amontoa leves no início; rampa $30 \to 180\ ^\circ\text{C}$ resolve todos com picos simétricos e espaçados!).
- `razaoSplit(fluxoColunaMlMin, fluxoVentilacaoSplitMlMin)` → fração que entra na coluna capilar $\frac{F_{\text{col}}}{F_{\text{col}} + F_{\text{split}}}$.
- `indiceRetencaoKovats(tRAnalito, tM, tRAlkaneN, tRAlkaneN1, n)` → $I$ (isotérmico logarítmico).
- Testes Vitest validando a reprodução dos 3 regimes do problema geral da eluição (Fig. 27-4), cálculo de razão de *split* $1:50$ e índice de Kovats ($I = 100 n$ exato para o próprio *n*-alcano $C_n$).

## 3. Componentes, em `src/components/instrumental-cg/`
- **Âncora `FornoProgramavelCG.svelte`**: mistura homóloga de hidrocarbonetos + compostos polares; o aluno alterna entre *Isotérmico Frio*, *Isotérmico Quente* e *Rampa Programada de Temperatura* (ajustando $T_0$, taxa $^\circ\text{C/min}$ e gás de arraste $\text{N}_2 \times \text{He} \times \text{H}_2$), vendo na hora o compromisso entre resolução dos voláteis iniciais e tempo/altura dos picos tardios!
- `InjetorSplitSplitless.svelte`: corte animado da câmara de vaporização aquecida mostrando por que colunas capilares exigem modo *split* ($1:20\text{ a }1:100$) para amostras concentradas (evitando sobrecarga da película fina) e *splitless* com focalização a frio no topo da coluna para traços.
- `SeletorFaseEDetectorCG.svelte`: matriz visual cruzando polaridade da coluna ("semelhante retém semelhante" × ponto de ebulição) e resposta seletiva de **TCD × FID × ECD** (ex.: injetar ar úmido com clorofórmio, metano e hexano e ver quais picos aparecem em cada detector!).

## 4. Texto (`src/content/instrumental/cromatografia-gasosa.mdx`)
- 6 cenas (≤ 50 palavras): (1) âncora: programação de temperatura no forno resolvendo o problema geral da eluição · (2) gás de arraste ($\text{N}_2 \times \text{He} \times \text{H}_2$): por que a fase móvel na CG não interage quimicamente com o soluto, mas dita a velocidade ótima · (3) injeção *split* × *splitless* e requisito de volatilidade/estabilidade térmica (e derivatização) · (4) colunas capilares de sílica fundida (WCOT/PLOT), espessura de filme e polaridade da fase estacionária · (5) detectores: universalidade do TCD, 7 ordens lineares do FID para carbonos reduzidos e seletividade extrema do ECD para halogenados · (6) identificação além de $t_R$: índice de Kovats e acoplamento CG-EM.
- Conceitos novos (6): `programacao-de-temperatura-cg`, `injecao-split-e-splitless`, `coluna-capilar-wcot`, `detector-de-ionizacao-em-chama-fid`, `detector-de-captura-de-eletrons-ecd`, `indice-de-retencao-de-kovats`.

## 5. Questões (5, em `src/content/questoes/cromatografia-gasosa-01..05.json`)
1. `multipla`: comparar o cromatograma de uma mistura de *n*-alcanos $\text{C}_6\text{ a C}_{16}$ obtido isotermicamente a $150\ ^\circ\text{C}$ vs com rampa de $40\text{ a }180\ ^\circ\text{C}$ (resolução dos leves + estreitamento dos pesados).
2. `arrastar`: escolher o detector ideal (FID, TCD, ECD) para 3 desafios analíticos (resíduos de pesticidas organoclorados em ppt; gases permanentes $\text{N}_2, \text{O}_2, \text{CO}_2$ e $\text{H}_2\text{O}$; perfil quantitativo de hidrocarbonetos/álcoois em ampla faixa de concentração).
3. `multipla`: explicar por que o detector FID praticamente não enxerga $\text{H}_2\text{O}$, $\text{CO}_2$, $\text{CS}_2$ nem $\text{N}_2$ (ausência de radicais $\text{CH}$ oxidáveis a $\text{CHO}^+ + e^-$ na chama $\text{H}_2/\text{ar}$ — o que torna o $\text{CS}_2$ e traços de umidade excelentes solventes/matrizes transparentes no FID!).
4. `slider`: ajustar a vazão da purga de divisão para obter razão de *split* $1:50$ quando o fluxo na coluna capilar é de $1{,}0\text{ mL min}^{-1}$.
5. `multipla`: decidir entre modo *split* ($1:100$) e modo *splitless* para quantificar um contaminante volátil em nível de $\mu\text{g L}^{-1}$ (ppb) e explicar o risco de cauda/sobrecarga se inverter a escolha.

## 6. Decisões recomendadas para o Gabriel
1. **Link cruzado com Equipamento 6:** referenciar a vista explodida prevista de `/equipamentos/cromatografo-gasoso`. **Recomendo aprovar.**

## 7. Custo planejado
≈ 0,85 de um módulo médio.
