# Contrato do módulo 8 (Analítica): Volumetria de Complexação — EDTA (`volumetria-complexacao`)

> Revisado em 2026-12-14 (revisor-de-docs).

> Escrito em 14/12/2026 (Antigravity), **sem construção** até o fechamento da Inorgânica. Família **`coordenacao` (rosa)**. Formato `visual`. Mapa de fontes: `docs/fontes/analitica-volumetria-complexacao.md`. Plano: `docs/planos/PLANO_ANALITICA.md`, Trilha 2, módulo 8.

## 0. Fontes já localizadas
- **Skoog-Fund8** (*Fundamentos de Química Analítica*, 8ª ed., 2005): Cap. 17 (p. 457–494: Recuadros 17.3, 17.5, 17.6 e 17.7; Tab. 17.3, p. 470; Fig. 17.1–17.12; o texto não tem "Tab. 17.4": $\alpha_4$ vem do Recuadro 17.3 e da planilha da Fig. 17.4).
- **Miessler-5** (*Química Inorgânica*, 5ª ed.): p. 349–351 (efeito quelato; ponte com Módulo 12 da Inorgânica).

## 1. Dados: `src/data/analitica-volumetria-complexacao.json`
- `edta_pka`: constantes de dissociação do EDTA (Skoog-Fund8 Recuadro 17.3, p. 467) para cálculo contínuo de $\alpha_0 \dots \alpha_4(\text{pH})$.
- `constantes_kmy_tab_17_3`: $\log K_{MY}$ a $20/25\ ^\circ\text{C}$ e $\mu = 0{,}1\text{ M}$ para 16 cátions representativos ($\text{Ag}^+, \text{Mg}^{2+}, \text{Ca}^{2+}, \text{Sr}^{2+}, \text{Ba}^{2+}, \text{Mn}^{2+}, \text{Fe}^{2+}, \text{Co}^{2+}, \text{Ni}^{2+}, \text{Cu}^{2+}, \text{Zn}^{2+}, \text{Cd}^{2+}, \text{Pb}^{2+}, \text{Al}^{3+}, \text{Fe}^{3+}, \text{Bi}^{3+}$, Tab. 17.3 p. 470).
- `indicadores_metalocromicos` (Negro de Eriocromo T, Calmagita, Murexida, Alaranjado de Xilenol) e `agentes_mascarantes` ($\text{CN}^-, \text{F}^-$, trietanolamina, tioglicolato). Tudo com `fonte` e `"revisao": "ia"`.

## 2. Modelo puro: `src/lib/analitica-volumetria-complexacao.ts` + `.test.ts`
- `alfa4Edta(ph)` → fração $\alpha_4 = [\text{Y}^{4-}]/C_T$ (pode reutilizar `fracoes(betas, L)` de `src/lib/equilibrio-complexos.ts` com $L=[\text{H}^+]$ e os $\beta$ de protonação do EDTA; $\alpha_4$ = α₀).
- `alfaMetalComAuxiliar(betasAuxiliar, cLiganteLivre)` → $\alpha_M$ (ex.: $\text{Zn}^{2+}$ ou $\text{Cu}^{2+}$ em tampão $\text{NH}_3$, Recuadro 17.5 p. 481).
- `constanteCondicional(kmy, ph, alfaM = 1)` → $K''_{MY} = \alpha_4 \alpha_M K_{MY}$ e `phMinimoSatisfatorio(kmy, kMin = 1e6)`.
- `curvaTitulacaoEdta(cMetal, vMetal, cEdta, kCondicional)` → `{ v, pM }[]` + conversão de volume em `durezaMgCaCO3PorLitro(vEdtaMl, cEdta, vAmostraMl)`.
- Testes Vitest validando os valores de $\alpha_4$ impressos no Skoog (ex.: $\text{pH } 10 \Rightarrow \alpha_4 \approx 0{,}35$), o achatamento do salto por excesso de $\text{NH}_3$ (Fig. 17.10, p. 480) e a curva de pH mínimo (Fig. 17.9, p. 479–480).

## 3. Componentes, em `src/components/analitica-volumetria-complexacao/`
- **Âncora `TituladorCondicionalEdta.svelte`**: o aluno escolhe o cátion ($\text{Fe}^{3+}, \text{Zn}^{2+}, \text{Ca}^{2+}, \text{Mg}^{2+}$), ajusta o **pH** ($1\text{ a }12$) e a concentração de $\text{NH}_3$ do tampão, vendo ao vivo $\alpha_4$, $K'_{MY}$ e o salto na curva $\text{pM} \times V_{\text{EDTA}}$ crescer ou desaparecer, com alerta quando $K'_{MY} < 10^6$ ou quando o hidróxido precipitaria sem ligante auxiliar.
- `MapaPhMinimoSeletividade.svelte`: reprodução interativa do diagrama de pH mínimo × $\log K_{MY}$ (Fig. 17.9), mostrando como titular $\text{Fe}^{3+}$ ou $\text{Bi}^{3+}$ em meio ácido sem interferência de $\text{Ca}^{2+}/\text{Mg}^{2+}$.
- `TrocaNoEriocromoEMascaramento.svelte`: esquema visual da reação de deslocamento no PE ($\text{MgIn}^-$ vinho $+\ \text{HY}^{3-} \to \text{MgY}^{2-}$ incolor $+\ \text{HIn}^{2-}$ azul em pH 10) e efeito de mascarar $\text{Ni}^{2+}/\text{Zn}^{2+}$ ou $\text{Al}^{3+}$.

## 4. Texto (`src/content/analitica/volumetria-complexacao.mdx`)
- 6 cenas (≤ 50 palavras): (1) âncora: estequiometria $1:1$ do EDTA e a constante condicional $K'_{MY} = \alpha_4 K_{MY}$ · (2) monodentado em escada × hexadentado em salto único · (3) o dilema do ligante auxiliar ($\text{NH}_3$ evita precipitado, mas compete pelo metal: $\alpha_M$) · (4) seletividade pelo pH mínimo ($K'_{MY} \ge 10^6$) · (5) indicadores metalocrômicos (Eriocromo T) e titulações de retorno/deslocamento · (6) mascaramento químico e determinação da dureza da água.
- Conceitos novos (5): `constante-de-formacao-condicional`, `indicador-metalocromico`, `titulacao-de-deslocamento`, `agente-mascarante`, `dureza-da-agua`.

## 5. Questões (5, em `src/content/questoes/volumetria-complexacao-01..05.json`)
1. `slider`: escolher o pH mínimo que torna $K'_{MY} \ge 10^6$ para titular $\text{Ca}^{2+}$ com EDTA sem interferência ácida.
2. `multipla`: explicar por que adicionar uma pequena quantidade de $\text{MgY}^{2-}$ ao EDTA melhora drasticamente a nitidez da viragem do Negro de Eriocromo T na dosagem de $\text{Ca}^{2+}$ puro ($K_{\text{CaIn}} \ll K_{\text{MgIn}}$, deslocamento).
3. `arrastar`: associar cada modalidade de titulação com EDTA (direta, retorno, deslocamento, mascaramento com $\text{F}^-$) ao problema prático que ela resolve ($\text{Al}^{3+}$ que bloqueia o indicador ou reage devagar a frio; $\text{Ag}^+$ com $\text{[Ni(CN)}_4]^{2-}$; $\text{Ca}^{2+}+\text{Mg}^{2+}$ com interferente $\text{Al}^{3+}$).
4. `multipla`: prever o efeito sobre a curva $\text{pZn} \times V_{\text{EDTA}}$ ao aumentar a concentração de $\text{NH}_3$ livre no tampão pH 9 de $0{,}01\text{ M}$ para $0{,}50\text{ M}$.
5. `slider`: converter o volume gasto de EDTA padronizado na dureza total da água expressa em $\text{mg L}^{-1}\text{ de CaCO}_3$.

## 6. Decisões recomendadas para o Gabriel
1. **Valores de $pK_a$ do EDTA:** usar os 4 valores clássicos impressos na Seção 17D do Skoog 8ª ed. (declarando em `<EntendaMelhor>` os dois prótons fortemente ácidos $\text{H}_6\text{Y}^{2+}/\text{H}_5\text{Y}^+$ mencionados no Recuadro 17.3, p. 467). **Recomendo aprovar.**

## 7. Custo planejado
≈ 0,85 de um módulo médio (alimenta diretamente a **Bancada A-3** (`docs/briefings/bancada-analitica-dureza-edta.md`)).
