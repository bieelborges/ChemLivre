# Contrato do módulo 3 (Analítica): Força Iônica, Atividade e Equilíbrios Simultâneos (`atividade-e-equilibrios`)

> Revisado em 2026-12-14 (revisor-de-docs).

> Escrito em 13/12/2026 (Antigravity), **sem construção** até o fechamento da Inorgânica. Família **`acidos` (verde)**. Formato `visual`. Mapa de fontes: `docs/fontes/analitica-atividade-e-equilibrios.md`. Plano: `docs/planos/PLANO_ANALITICA.md`, módulo 3.

## 0. Fontes já localizadas
- **Skoog-Fund8** (*Fundamentos de Química Analítica*, 8ª ed., 2005): Caps. 9, 10 e 11 (p. 231–314: Tab. 10.1 p. 274 e Tab. 10.2 p. 278; Eq. 10.5 Debye–Hückel; Recuadro 11.1 solubilidade de $\text{CaC}_2\text{O}_4$ com pH p. 298; Seção 11C separação seletiva p. 304).
- **Skoog-Inst5** (*Princípios de Análise Instrumental*, 5ª ed., 2002): Apêndice 2 (p. 769–771).
- **CRC-84** (*CRC Handbook*, 84ª ed.): $pK_a$ inorgânicos e orgânicos (p. 8-44 a 8-56) e $K_{sp}$ (p. 8-117 a 8-119).
- Escopo curricular (só escopo, nunca citar): ementa de disciplina de graduação; sem código nem título interno.
- Reaproveita: `GraficoSVG` e `FormulaViva`. **Atenção:** `src/lib/acidos-e-bases.ts` NÃO tem frações $\alpha_i$ de protonação (é HSAB/nivelamento). Para $\alpha_i(\text{pH})$ use `fracoes(betas, L)` de `src/lib/equilibrio-complexos.ts` com $L=[\text{H}^+]$ e $\beta$ de protonação (α₀ = base totalmente desprotonada), ou escreva uma função nova no modelo do módulo.

## 1. Dados: `src/data/analitica-atividade.json`
- `ions_debye_huckel`: carga $Z_X$, diâmetro hidratado efetivo $\alpha_X$ (nm) e valores tabulados de $\gamma_X$ em $\mu \in \{0{,}001; 0{,}005; 0{,}01; 0{,}05; 0{,}1\text{ M}\}$ (Skoog-Fund8 Tab. 10.2, p. 278).
- `sais_pouco_soluveis`: $\text{AgCl}$, $\text{Ba(IO}_3)_2$, $\text{PbSO}_4$, $\text{CaC}_2\text{O}_4$, $\text{Mg(OH)}_2$ e $\text{Fe(OH)}_3$ com $K_{ps}^0$ de **CRC-84** p. 8-117 e $pK_a$ do ácido conjugado de **CRC-84** p. 8-44/8-45. Tudo com `fonte` e `"revisao": "ia"`.

## 2. Modelo puro: `src/lib/analitica-atividade.ts` + `analitica-atividade.test.ts`
- `forcaIonica(especies: { c: number; z: number }[])` → $\mu = \frac{1}{2}\sum c_i z_i^2$.
- `gammaDebyeHuckel(z, alfaNm, mu)` e `gammaLeiLimite(z, mu)` → $\gamma_X$ a $25\ ^\circ\text{C}$ (com flag `acimaDoLimite: mu > 0.1`).
- `solubilidadeComAtividade(sal, muEletrolitoInerte)` → `{ sIdeal, sReal, razaoAumento, iteracoes }` (laço auto-consistente de $\mu$ quando a própria dissolução contribui para $\mu$).
- `solubilidadeVsPh(salAcidoFraco, ph)` → solubilidade molar $S(\text{pH})$ acoplada às frações $\alpha_n(\text{pH})$ (ex.: $\text{CaC}_2\text{O}_4$).
- `janelaSeparacaoPrecipitacao(ion1, ion2, cInicial, criterioRestante)` → `{ phInicio1, phCompleto1, phInicio2, separacaoViavel }`.
- Testes Vitest validando os coeficientes da Tab. 10.2 (ex.: $\text{H}_3\text{O}^+$ com $\alpha = 0{,}9\text{ nm}$ dando $0{,}967$ em $0{,}001\text{ M}$ e $0{,}83$ em $0{,}1\text{ M}$) e o Exemplo 10.4 do $\text{Ba(IO}_3)_2$.

## 3. Componentes, em `src/components/analitica-atividade/`
- **Âncora `ExploradorDebyeHuckel.svelte`**: o aluno adiciona eletrólito inerte ($\text{KNO}_3$ ou $\text{MgSO}_4$, $\mu = 0\text{ a }0{,}1\text{ M}$) e escolhe o sal ($\text{AgCl}$ 1:1 × $\text{Ba(IO}_3)_2$ 2:1 × $\text{La(IO}_3)_3$ 3:1). Ao vivo: visualização esquemática 2D da atmosfera de contra-íons blindando os íons, curvas de $\gamma_X \times \sqrt{\mu}$ por carga $|Z|$ e barras comparando solubilidade ideal ($K_{ps}$ em concentração) × real ($K_{ps}^0$ em atividade).
- `BalancoMassaECarga.svelte`: balança visual de cargas positivas e negativas ($\sum z_+[C^{z+}] = \sum |z_-|[A^{z-}]$) e conservação de átomos para montar o método sistemático sem "chutar" aproximações cegas.
- `SolubilidadePorPh.svelte`: curva $\log S \times \text{pH}$ do oxalato de cálcio e janela verde de separação seletiva entre cátions metálicos, acompanhada de um **fluxograma clicável da marcha sistemática de separação de cátions por grupos** (cloretos insolúveis $\to$ sulfetos em meio ácido $\to$ hidróxidos/sulfetos em meio amoniacal $\to$ carbonatos $\to$ grupo solúvel), mostrando como o controle de $K_{ps}$ e pH governa a análise qualitativa.

## 4. Texto (`src/content/analitica/atividade-e-equilibrios.mdx`)
- 6 cenas (≤ 50 palavras por cena): (1) âncora: por que um sal "inerte" dissolve mais precipitado (efeito salino e $\mu$) · (2) equação de Debye–Hückel: carga $Z^2$ e raio hidratado $\alpha_X$ · (3) $K$ termodinâmico × $K'$ aparente na solubilidade · (4) método sistemático: balanço de massa e de carga · (5) pH puxando a dissolução ($\text{CaC}_2\text{O}_4$) · (6) separação seletiva e marcha analítica qualitativa de cátions e ânions.
- Conceitos novos (6, somando aos do M5/M12 da Inorgânica): `forca-ionica`, `atividade-e-coeficiente-de-atividade`, `equacao-de-debye-huckel`, `efeito-salino`, `balanco-de-massa`, `balanco-de-carga`.

## 5. Questões (5, em `src/content/questoes/atividade-e-equilibrios-01..05.json`)
1. `arrastar`: ordenar 4 soluções equimolares ($0{,}05\text{ M}$ de $\text{KCl}$, $\text{K}_2\text{SO}_4$, $\text{MgSO}_4$ e $\text{AlCl}_3$) em ordem crescente de força iônica $\mu$.
2. `multipla`: comparar o desvio de $\gamma_X$ entre $\text{Ag}^+$, $\text{Ca}^{2+}$ e $\text{Fe}^{3+}$ na mesma força iônica e explicar o papel de $Z_X^2$ e de $\alpha_X$.
3. `slider`: ajustar o pH para entrar na janela de precipitação quantitativa ($99{,}9\%$) de um hidróxido metálico sem precipitar o segundo cátion.
4. `diagrama`: identificar a equação correta do balanço de carga numa solução aquosa contendo $\text{NaHCO}_3$ e $\text{CaCl}_2$.
5. `multipla`: prever o que ocorre com a solubilidade de $\text{Ba(IO}_3)_2$ ao trocar água pura por $\text{KNO}_3\ 0{,}05\text{ M}$ vs $\text{KIO}_3\ 0{,}05\text{ M}$ (efeito salino × efeito do íon comum).

## 6. Decisões recomendadas para o Gabriel antes de construir
1. **Limite de $\mu = 0{,}1\text{ M}$:** limitar o cálculo quantitativo de Debye–Hückel a $\mu \le 0{,}1\text{ M}$ com aviso claro sobre a quebra do modelo em meios concentrados. **Recomendo aprovar.**
2. **Fonte de $K_{ps}$ e $pK_a$:** **CRC-84** como fonte N1 principal, anotando no JSON os valores equivalentes do Skoog quando citados em exemplos do texto. **Recomendo aprovar.**

## 7. Custo planejado
≈ 0,9 de um módulo médio (reaproveita motor de frações $\alpha_i$ já testado na Inorgânica).
