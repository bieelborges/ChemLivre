# Contrato do módulo 6 (Analítica): Volumetria de Precipitação — Argentometria (`volumetria-precipitacao`)

> Revisado em 2026-12-14 (revisor-de-docs).

> Escrito em 14/12/2026 (Antigravity), **sem construção** até o fechamento da Inorgânica. Família **`solidos` (âmbar)**. Formato `visual`. Mapa de fontes: `docs/fontes/analitica-volumetria-precipitacao.md`. Plano: `docs/planos/PLANO_ANALITICA.md`, Trilha 2, módulo 6.

## 0. Fontes já localizadas
- **Skoog-Fund8** (*Fundamentos de Química Analítica*, 8ª ed., 2005): Cap. 13 (p. 341–372: Tab. 13.1–13.2, Fig. 13.3–13.6, Recuadro 13.3).
- **CRC-84** (*CRC Handbook*, 84ª ed.): $K_{sp}$ de $\text{AgCl}$, $\text{AgBr}$, $\text{AgI}$, $\text{AgSCN}$, $\text{Ag}_2\text{CrO}_4$ e $\text{Ag}_2\text{O}$ (p. 8-117 a 8-119).

## 1. Dados: `src/data/analitica-volumetria-precipitacao.json`
- `haletos_e_sais_prata`: $K_{sp}$ e cor + descrição textual dos precipitados ($\text{AgCl}$ branco, $\text{AgBr}$ amarelo-pálido, $\text{AgI}$ amarelo, $\text{Ag}_2\text{CrO}_4$ vermelho-tijolo, $\text{AgSCN}$ branco).
- `metodos_ponto_final`: Mohr ($\text{CrO}_4^{2-}$, $\text{pH } 7\text{–}10$), Fajans (fluoresceína, diclorofluoresceína, eosina e suas faixas de pH) e Volhard ($\text{SCN}^-/\text{Fe}^{3+}$, meio $\text{HNO}_3$). Tudo com `fonte` e `"revisao": "ia"`.

## 2. Modelo puro: `src/lib/analitica-volumetria-precipitacao.ts` + `.test.ts`
- `curvaArgentometrica(cHaleto, vHaleto, cAg, ksp)` → `{ pontos: { v, pAg }[], vEq, pAgEq, derivada1, derivada2 }`.
- `curvaMisturaDoisHaletos(c1, ksp1, c2, ksp2, vInicial, cAg)` → dois saltos sequenciais ($\text{I}^-$ seguido de $\text{Cl}^-$).
- `erroMetodoMohr(cCrO4, kspAgCl, kspAg2CrO4, volumeTotal)` → volume de excesso de $\text{Ag}^+$ necessário para iniciar $\text{Ag}_2\text{CrO}_4$ (validando o Recuadro 13.3, p. 365).
- Testes Vitest reproduzindo a Tabela 13.2 ($50{,}00\text{ mL}$ de $\text{NaCl } 0{,}0500\text{ M}$ com $\text{AgNO}_3\ 0{,}1000\text{ M}$, p. 358).

## 3. Componentes, em `src/components/analitica-volumetria-precipitacao/`
- **Âncora `TituladorArgentometrico.svelte`**: o aluno escolhe o analito ($\text{Cl}^-$, $\text{Br}^-$, $\text{I}^-$ ou mistura $\text{I}^- + \text{Cl}^-$), a concentração e o método de detecção (*Mohr*, *Fajans* ou *Volhard*), acompanha a curva $\text{pAg}$ (ou derivadas) e vê no zoom microscópico o mecanismo real da viragem (segundo precipitado $\text{Ag}_2\text{CrO}_4$ × inversão de carga na superfície $\text{AgCl}\cdot\text{Ag}^+\text{Fl}^-$ × complexo solúvel $\text{FeSCN}^{2+}$).
- `JanelaPhArgentometria.svelte`: barra de pH mostrando o que dá errado fora da janela no método de Mohr ($\text{pH} < 7$: $\text{CrO}_4^{2-} \to \text{HCrO}_4^-/\text{Cr}_2\text{O}_7^{2-}$; $\text{pH} > 10$: precipita $\text{Ag}_2\text{O}$ marrom).

## 4. Texto (`src/content/analitica/volumetria-precipitacao.mdx`)
- 6 cenas (≤ 50 palavras): (1) âncora: curva $\text{pAg}$, concentração e $K_{ps}$ · (2) misturas de haletos e o limite da coprecipitação · (3) Mohr: precipitação fracionada do $\text{Ag}_2\text{CrO}_4$ e o branco · (4) Fajans: inversão da dupla camada e adsorção do corante · (5) Volhard em meio ácido e por que filtrar o $\text{AgCl}$ · (6) qual método escolher + recuperação dos resíduos de prata.
- Conceitos novos (5): `argentometria`, `erro-de-titulacao`, `metodo-de-mohr`, `indicador-de-adsorcao-fajans`, `metodo-de-volhard`.

## 5. Questões (5, em `src/content/questoes/volumetria-precipitacao-01..05.json`)
1. `arrastar`: associar cada método (Mohr, Fajans, Volhard) à condição obrigatória de meio e mecanismo físico-químico do ponto final.
2. `multipla`: explicar por que na dosagem de $\text{Cl}^-$ por Volhard deixar o $\text{AgCl(s)}$ no erlenmeyer causa resultado subestimado de cloreto ($K_{ps}(\text{AgSCN}) < K_{ps}(\text{AgCl})$).
3. `slider`: ler o volume do 1º e do 2º ponto de equivalência na titulação potenciométrica de uma mistura $\text{I}^- + \text{Cl}^-$.
4. `multipla`: prever a consequência de tentar o método de Mohr em $\text{pH } 3$ ou em $\text{pH } 12$.
5. `diagrama`: identificar a carga primária da partícula de $\text{AgCl}$ e o estado do ânion fluoresceinato antes e imediatamente após o PE no método de Fajans.

## 6. Decisões recomendadas para o Gabriel
1. **Valores de $K_{sp}$:** usar **CRC-84** p. 8-117 como padrão, conferindo consistência com o exemplo numérico da Tab. 13.2 do Skoog. **Recomendo aprovar.**

## 7. Custo planejado
≈ 0,8 de um módulo médio.
