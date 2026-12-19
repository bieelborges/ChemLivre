# Contrato do módulo 2 (Analítica): Amostragem, Padronização, Calibração e Validação (`calibracao-e-validacao`)

> Revisado em 2026-12-14 (revisor-de-docs).

> Escrito em 13/12/2026 (Antigravity), **sem construção** até o fechamento da Inorgânica. Família **`quimiometria` (teal; `destaque` é a cor de ação e não é cor de área)**. Formato `visual`. Mapa de fontes: `docs/fontes/analitica-calibracao.md`. Plano: `docs/planos/PLANO_ANALITICA.md`, módulo 2.

## 0. Fontes já localizadas
- **Skoog-Fund8** (*Fundamentos de Química Analítica*, 8ª ed., 2005): Cap. 8 (p. 179–228: Eq. 8.1–8.3 amostragem; Tab. 8.1–8.2 p. 202–205 regressão linear do isooctano; Seção 8C.3–8C.4 adição de padrão e padrão interno; Seção 8D p. 218–224 LOD/LOQ/sensibilidade).
- **Skoog-Inst5** (*Princípios de Análise Instrumental*, 5ª ed., 2002): Cap. 1 Seções 1D–1E (p. 25–31, Tab. 1-3 e Fig. 1-5 faixa dinâmica).
- Escopo curricular (só escopo, nunca citar): ementa de disciplina de graduação; sem código nem título interno.

## 1. Dados: `src/data/analitica-calibracao.json`
- `isooctano_tab_8_1`: os 5 padrões cromatográficos de isooctano (% mol $x_i$ vs área de pico $y_i$, Skoog-Fund8 Tab. 8.1–8.2, p. 202–205).
- `cenarios_matriz`: 3 sistemas comparativos (água pura sem efeito de matriz; soro/água residual com supressão de sinal de 25% exigindo adição de padrão; injeção em CG com oscilação de volume exigindo padrão interno).
- `figuras_merito`: parâmetros de ruído do branco ($s_{\text{bl}}$), LOD ($3 s_{\text{bl}}/m$), LOQ ($10 s_{\text{bl}}/m$) e saturação de linearidade (LOL). Tudo com `fonte` e `"revisao": "ia"`.

## 2. Modelo puro: `src/lib/analitica-calibracao.ts` + `analitica-calibracao.test.ts`
- `regressaoLinearMQO(xs, ys)` → `{ m, b, r2, ssResid, sy, sm, sb, residuos }`.
- `interpolarConcentracao(modelo, yAmostra, mReplicatas)` → `{ c, sc }` (equação exata de incerteza de calibração de Skoog-Fund8 p. 204, mostrando mínimo em $\bar{y}$).
- `adicaoDePadraoVolumeFixo(csAdicionados, sinais)` → `{ cx, scx, m, b }` (intercepto horizontal $-c_x$).
- `padraoInterno(cPadroes, sAnalito, sPI, cPI)` → curva normalizada pela razão $S_A / S_{PI}$.
- `varianciaAmostragem(ss, sm)` → `{ so, fracaoAmostragem, gargalo }` (Eq. 8.1, p. 185) e `figurasDeMerito(m, sBranco, sSinal)` → `{ lod, loq, sensibilidadeAnalitica }`.
- Testes Vitest reproduzindo $m$, $b$, $s_y$, $s_m$, $s_b$ e $s_c$ da Tabela 8.2 do Skoog (p. 205).

## 3. Componentes, em `src/components/analitica-calibracao/`
- **Âncora `ComparadorDeCalibracao.svelte`**: painel com 3 abas interativas (*Curva Externa*, *Adição de Padrão* e *Padrão Interno*). O aluno liga/desliga um "efeito de matriz" ou "oscilação de injeção" e vê na hora qual estratégia acerta o valor real da amostra e qual enviesa, com gráfico de resíduos acoplado embaixo da reta.
- `BalancaAmostragemMedicao.svelte`: barras de variância $s_o^2 = s_s^2 + s_m^2$ mostrando visualmente por que reduzir $s_m$ abaixo de $s_s/3$ quase não altera $s_o$.
- `ReguaFaixaDinamica.svelte`: escala contínua do ruído do branco até a saturação do detector destacando LOD ($3 s_{\text{bl}}/m$), LOQ ($10 s_{\text{bl}}/m$) e LOL (baseada na Fig. 1-5 de Skoog-Inst5, p. 28).

## 4. Texto (`src/content/analitica/calibracao-e-validacao.mdx`)
- 6 cenas (≤ 50 palavras visíveis por cena): (1) âncora: escolher a calibração certa para o problema real · (2) amostragem × medição ($s_o^2 = s_s^2 + s_m^2$) · (3) mínimos quadrados, resíduos e a cintura hiperbólica de $s_c$ · (4) efeito de matriz e adição de padrão · (5) padrão interno contra flutuações multiplicativas · (6) até onde o método enxerga: LOD, LOQ e faixa linear.
- Conceitos novos (8): `padrao-primario`, `branco-analitico`, `minimos-quadrados`, `efeito-de-matriz`, `adicao-de-padrao`, `padrao-interno`, `sensibilidade-analitica`, `limite-de-deteccao-e-quantificacao`.

## 5. Questões (5, em `src/content/questoes/calibracao-e-validacao-01..05.json`)
1. `arrastar`: associar 4 problemas analíticos reais (matriz complexa viscosa, volume de injeção manual em CG, água potável limpa, reagente com traço do analito) à estratégia correta (adição de padrão, padrão interno, curva externa, branco de reagentes).
2. `multipla`: interpretar um gráfico de resíduos em arco parabólico mesmo com $R^2 = 0{,}996$ (falta de ajuste / perda de linearidade acima do LOL).
3. `slider`: determinar a concentração desconhecida $c_x$ pela extrapolação de uma reta de adição de padrão a volume constante.
4. `multipla`: comparar dois métodos em que o Método A tem maior inclinação $m$, mas o Método B tem maior sensibilidade analítica $\gamma = m/s_s$.
5. `diagrama`: posicionar LOD, LOQ, faixa útil de quantificação e LOL na curva resposta × concentração.

## 6. Decisões recomendadas para o Gabriel antes de construir
1. **Conjunto de dados da reta MQO:** usar os dados reais de isooctano da Tab. 8.1–8.2 de Skoog-Fund8 (p. 202–205), conferindo cada número antes de gerar o JSON. **Recomendo aprovar.**
2. **Definição de LOD/LOQ:** $3 s_{\text{bl}} / m$ e $10 s_{\text{bl}} / m$ declarados explicitamente na tela em `<FormulaViva>`. **Recomendo aprovar.**

## 7. Custo planejado
≈ 0,85 de um módulo médio (SVG reativo + regressão linear pura; prepara terreno direto para a Bancada A-4 (`docs/briefings/bancada-analitica-ferro-fenantrolina.md`)).
