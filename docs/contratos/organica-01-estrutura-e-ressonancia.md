# Contrato do módulo 1 (Orgânica): Estrutura, Hibridização, Ressonância e Acidez Orgânica (`organica-01-estrutura-e-ressonancia`)

> Planejado em 14/12/2026 (Antigravity) — **sem construção em `src/`** até o fechamento da Inorgânica e das trilhas anteriores. Família **`organica` (ou `destaque`, paleta a definir no fechamento da trilha)**. Formato `visual`. Valem `docs/regras/UX_VISUAL.md` e as 12 regras de acessibilidade. Mapa mestre: `docs/fontes/trilha-organica-mapa-mestre.md`. Plano base: `docs/planos/PLANO_ORGANICA.md` (consolida os temas dos módulos 1 e 2 no contrato inaugural do Bloco I).

---

## 0. Fontes já localizadas
- **McMurry-7** (*Química Orgânica*, 7ª ed., 2008): Cap. 1 (p. 1–26: teoria de ligação de valência, hibridização $sp^3/sp^2/sp$, Tab. 1.2 comprimentos/forças de ligação p. 19, hibridização de N/O/P/S p. 19–20, orbitais moleculares p. 21, fórmulas de bastão p. 22–24); Cap. 2 (p. 35–65: eletronegatividade e momento dipolar p. 35–39, cargas formais p. 40–42, ressonância e suas regras p. 43–48, ácidos e bases de Brønsted–Lowry e Tab. 2.3 p. 49–56, ácidos e bases de Lewis p. 57–60, interações não covalentes p. 61–63); Apêndice B ($pK_a$ de compostos orgânicos, p. A-8 a A-9).
- **Solomons-10** (*Química Orgânica*, Vol. 1, 10ª ed. pt-BR, 2012): Cap. 1 (p. 1–48: estruturas de Lewis e carga formal p. 9–14, teoria da ressonância p. 15–20, hibridização e RPECV p. 25–40); Cap. 2 (p. 53–83: polaridade e forças intermoleculares); Cap. 3 (p. 100–133: setas curvas p. 108–110, Tab. 3.1 p. 113, relação estrutura–acidez p. 117–128).
- **Bruice-3** (*Fundamentos de Química Orgânica*, 3ª ed., 2015): Cap. 1 (p. 1–36); Cap. 2 (p. 40–62); Cap. 7 (p. 218–233: elétrons deslocalizados e efeito sobre $pK_a$).
- **CRC-84** (*CRC Handbook of Chemistry and Physics*, 84ª ed.): Seção 8, constantes de dissociação em água (PDF p. 1245–1249: fenol $9{,}99$, ácido benzoico $4{,}204$, ácido salicílico $2{,}98$, anilina $4{,}87$).
- **Componentes já existentes para reaproveitar:** `Cena`, `EntendaMelhor`, `Termo`, `FormulaViva`, `GraficoSVG`, `QuestaoInterativa` (além da infraestrutura 3D/WebGL modular para superfícies moleculares).

---

## 1. Dados (`bibliografo`): `src/data/organica-estrutura-e-ressonancia.json`
- `hibridizacoes_referencia`: registros para $\text{CH}_4$ ($sp^3$, C–H $109\text{ pm}$, $436\text{ kJ mol}^{-1}$), $\text{CH}_3\text{CH}_3$ ($sp^3$, C–C $154\text{ pm}$, $376\text{ kJ mol}^{-1}$; C–H $109\text{ pm}$, $423\text{ kJ mol}^{-1}$), $\text{H}_2\text{C=CH}_2$ ($sp^2$, C=C $134\text{ pm}$, $728\text{ kJ mol}^{-1}$; C–H $109\text{ pm}$, $465\text{ kJ mol}^{-1}$), $\text{HC}\equiv\text{CH}$ ($sp$, $\text{C}\equiv\text{C}$ $120\text{ pm}$, $965\text{ kJ mol}^{-1}$; C–H $106\text{ pm}$, $556\text{ kJ mol}^{-1}$) — **McMurry-7**, Tab. 1.2, p. 19; além de $\text{CH}_3\text{NH}_2$ ($\angle\text{H–N–H}=107{,}1^\circ$, $\angle\text{C–N–H}=110{,}3^\circ$) e $\text{CH}_3\text{OH}$ ($\angle\text{C–O–H}=108{,}5^\circ$, p. 19–20).
- `casos_ressonancia`: conjuntos de contribuintes válidos e inválidos desenhados para o módulo (ex.: ânion acetato, cátion alila, cátion propenal protonado, íon fenolato, formamida e ânion nitrometano), cada um com átomos, ligações, pares isolados, cargas formais por átomo e flag `valido`/`motivo_rejeicao`.
- `escala_pka`: tabela curada de $pK_a$ em água (e valores extrapolados para ácidos muito fracos em DMSO/fase gasosa marcados explicitamente com `meio`), cobrindo $\text{HCl}$ ($-7{,}0$), $\text{H}_3\text{PO}_4$ ($2{,}16$), ácido salicílico ($2{,}98$, **CRC-84** PDF p. 1247), $\text{CH}_3\text{CO}_2\text{H}$ ($4{,}76$), $\text{HCN}$ ($9{,}31$), fenol ($9{,}99$, **CRC-84** PDF p. 1245), $\text{H}_2\text{O}$ ($15{,}74$), $\text{CH}_3\text{CH}_2\text{OH}$ ($16{,}00$), $(\text{CH}_3)_3\text{COH}$ ($18{,}0$), $\text{CH}_3\text{COCH}_3$ ($19{,}3$), $\text{HC}\equiv\text{CH}$ ($25$), $\text{NH}_3$ ($36$), $\text{H}_2\text{C=CH}_2$ ($44$) e $\text{CH}_4$ ($\sim 60$) — **McMurry-7**, Tab. 2.3, p. 51 e Ap. B, p. A-8 a A-9.
- Toda entrada leva `fonte` (obra, edição e página impressa) e `"revisao": "ia"`. Valores de mapa eletrostático 3D sem cálculo quântico explícito em fonte aberta devem usar modelo de cargas parciais parametrizado e levar aviso `[PENDENTE_FONTE]` caso sejam expostos como grandezas absolutas em $\text{kJ mol}^{-1}$.

---

## 2. Modelo puro (`construtor-de-modulo`): `src/lib/organica-estrutura-e-ressonancia.ts` + `organica-estrutura-e-ressonancia.test.ts`
- `calcularCargaFormal(eletronsValencia: number, eletronsNaoLigantes: number, eletronsCompartilhados: number): number` — implementa $F = Z - U - S/2$ (Solomons-10, p. 14).
- `inferirHibridizacao(numeroEsterico: number, numeroLigacoesPi: number)` $\to$ `{ hibridizacao: 'sp3' | 'sp2' | 'sp', geometria, anguloIdealGraus, percentualCaraterS }`.
- `avaliarContribuinteRessonancia(especieBase, candidata)` $\to$ `{ valida: boolean, erros: ('violacao-octeto' | 'movimento-de-atomo' | 'carga-liquida-alterada')[], pesoRelativo: 'principal' | 'equivalente' | 'minor' | 'invalida' }`.
- `calcularEquilibrioAcidoBase(pkaAcidoReagente: number, pkaAcidoConjugadoProduto: number, temperaturaK?: number)` $\to$ `{ deltaPka, keq, deltaG0_kJmol, favoreceProdutos: boolean }`, usando $K_{\text{eq}} = 10^{\Delta pK_a}$ e $\Delta G^\circ = -RT\ln K_{\text{eq}}$ ($R = 8{,}31446\times 10^{-3}\text{ kJ mol}^{-1}\text{ K}^{-1}$).
- `validarSetaCurva(origem, destino, estadoDestino)` $\to$ `{ valida: boolean, erro?: 'seta-invertida-eletrofilo-para-nucleofilo' | 'carbono-pentavalente' | 'origem-sem-eletrons' }`.
- **Casos de teste no Vitest:**
  1. Carga formal em $\text{CH}_3\text{NO}_2$ ($+1$ no N, $-1$ em um O) e $\text{BF}_4^-$ ($-1$ no B).
  2. Equilíbrio $\text{CH}_3\text{CO}_2\text{H}$ ($pK_a = 4{,}76$) + $\text{OH}^-$ ($\text{H}_2\text{O}$, $pK_a = 15{,}74$) $\Rightarrow \Delta pK_a = 10{,}98$, $K_{\text{eq}} \approx 9{,}55\times 10^{10}$ (favorece produtos; McMurry-7 p. 51–53).
  3. Equilíbrio desfavorável $\text{CH}_3\text{CH}_2\text{OH}$ ($16{,}00$) + $\text{CH}_3\text{CO}_2^-$ ($\text{CH}_3\text{CO}_2\text{H}$, $4{,}76$) $\Rightarrow \Delta pK_a = -11{,}24$, $K_{\text{eq}} \approx 5{,}75\times 10^{-12}$.
  4. Rejeição imediata de contribuinte de ressonância com carbono pentavalente (10 elétrons de valência) ou deslocamento de átomo de hidrogênio (tautômero confundido com ressonância).

---

## 3. Componentes (`construtor-de-modulo`), em `src/components/organica-estrutura-e-ressonancia/`
- **Âncora `HibridoEletrostatico3D.svelte`**: cena interativa onde o estudante alterna entre contribuintes de ressonância válidos e armadilhas (octeto expandido em C/N/O ou tautomerismo), observa as cargas formais atualizadas átomo a átomo, a geometria 3D ($sp^3/sp^2/sp$) e a distribuição qualitativa de potencial eletrostático (região rica em $\delta^-$ vs pobre em $\delta^+$). Modo prever: *"Qual átomo concentra maior densidade negativa no híbrido real da acetamida desprotonada?"*.
- `SimuladorSetasCurvas.svelte`: laboratório de manipulação de setas curvas ($\curvearrowright$) entre HOMO (par isolado / ligação $\pi$) e LUMO (próton ácido / carbono eletrofílico / orbital vazio do boro em $\text{BF}_3$). Reprova automaticamente setas traçadas do eletrófilo para o nucleófilo ou que deixem carbono da segunda linha com 5 ligações, exibindo o porquê em 1 linha.
- `BalancaPkaARIO.svelte`: comparador interativo de pares ácido–base com seletores para os quatro critérios estruturais (**Átomo/eletronegatividade e tamanho**, **Ressonância**, **Efeito Indutivo**, **Orbital/caráter $s$**), calculando $\Delta pK_a$, $K_{\text{eq}}$ e fração ionizada em função do pH.
- **Versão leve / Acessibilidade:** fallback SVG 2D isométrico quando WebGL não estiver disponível; todos os controles operáveis por teclado (`Tab`, setas, `Enter`/`Space` para conectar origem e destino da seta curva), `aria-live` para mensagens de validação, propriedade `descricao` obrigatória e layout empilhado em $390\text{ px}$.

---

## 4. Texto (`redator-de-modulo`): `src/content/organica/organica-01-estrutura-e-ressonancia.mdx`
- **6 cenas previstas** (máximo de 50 palavras visíveis por cena + bloco `<EntendaMelhor>` com explicação detalhada e páginas conferidas):
  1. **Âncora — Geometria, hibridização e caráter $s$:** por que o metano é tetraédrico ($109{,}5^\circ$), o eteno é plano ($120^\circ$, $\sigma + \pi$) e o etino é linear ($180^\circ$, ligações mais curtas e fortes).
  2. **Polaridade e momento dipolar resultante:** eletronegatividade, simetria vetorial ($\text{CCl}_4$ apolar × $\text{CHCl}_3$ polar) e cargas formais como contabilidade eletrônica (não carga real isolada).
  3. **Ressonância não é equilíbrio:** regras de validade dos contribuintes, deslocalização $\pi$/pares isolados, avaliação de pesos relativos e armadilha do tautomerismo.
  4. **Setas curvas — o idioma dos mecanismos:** fluxo de elétrons HOMO $\to$ LUMO em reações ácido–base de Brønsted–Lowry e de Lewis (sem violação do octeto).
  5. **Escala $pK_a$ e posição de equilíbrio:** leitura quantitativa de $K_{\text{eq}} = 10^{\Delta pK_a}$ para prever se uma base orgânica ou inorgânica desprotona um dado substrato.
  6. **Por que um ácido é mais forte que outro (ARIO):** efeito do átomo portador da carga, estabilização por ressonância da base conjugada, efeito indutivo retirador e caráter $s$ do orbital ($sp > sp^2 > sp^3$).
- **Convenções a declarar na tela:** seta curva de ponta inteira representa movimento de 1 par de elétrons; seta de dupla ponta ($\leftrightarrow$) liga contribuintes de um mesmo híbrido real (nunca equilíbrio $\rightleftharpoons$); valores de $pK_a > 16$ referem-se a escalas não aquosas/DMSO e servem para comparação relativa.
- **Conceitos novos (9):** `hibridizacao-carbono`, `ligacao-sigma-e-pi`, `carga-formal`, `hibrido-de-ressonancia`, `momento-dipolar-molecular`, `seta-curva-mecanistica`, `escala-pka-organica`, `efeito-indutivo-e-ressonancia-acidez`, `acido-base-de-lewis`.

---

## 5. Questões (`redator-de-modulo`): `src/content/questoes/organica-01-estrutura-e-ressonancia-01..05.json`
1. **Questão 1 (`multipla` — Ressonância e regra do octeto):** identificar o conjunto válido de contribuintes e justificar o peso dominante sem mover núcleos nem violar o octeto.
2. **Questão 2 (`arrastar` — Hibridização e comprimentos de ligação):** associar 4 ligações de uma molécula polifuncional inédita (contendo grupos nitrila, carbonila e alquila) aos estados $sp, sp^2, sp^3$ e à ordem crescente de comprimento.
3. **Questão 3 (`multipla` — Acidez orgânica, $pK_a$ e escolha de base):** prever qual base promove desprotonação quantitativa e qual fator estrutural domina a diferença de $pK_a$.
4. **Questão 4 (`slider` — Previsão de equilíbrio por $\Delta pK_a$):** ajustar a escala logarítmica de $\Delta pK_a$ para encontrar a razão $[\text{A}^-]/[\text{HA}]$ em pH definido (Henderson–Hasselbalch).
5. **Questão 5 (`diagrama` — Setas curvas em reação ácido–base de Lewis):** ordenar origem e destino das setas curvas na reação entre éter dimetílico e trifluoreto de boro ($\text{BF}_3$).

### Exemplos completos inéditos (com campo `porque` em todas as alternativas)
```json
[
  {
    "id": "organica-01-q01",
    "tipo": "multipla",
    "modulo": "organica-01-estrutura-e-ressonancia",
    "enunciado": "Considere o ânion enolato derivado da desprotonação da propanona, representado inicialmente como CH₃–C(=O)–CH₂⁻. Ao avaliar possíveis contribuintes de ressonância para descrever sua estrutura eletrônica real, qual afirmação está correta?",
    "alternativas": [
      {
        "texto": "A forma CH₃–C(O⁻)=CH₂ é o contribuinte principal porque acomoda a carga formal negativa no átomo mais eletronegativo (oxigênio), mantendo o octeto completo em todos os átomos da segunda linha.",
        "correta": true,
        "porque": "Correta: ao deslocar o par isolado de CH₂⁻ para formar a ligação π C=C e empurrar um par da ligação π C=O para o oxigênio, todos os carbonos e o oxigênio permanecem com 8 elétrons de valência, e o oxigênio (χ = 3,5) estabiliza a carga negativa melhor que o carbono (χ = 2,5)."
      },
      {
        "texto": "A forma CH₃–C(O⁻)=CH₂ representa um tautômero em equilíbrio rápido com o carbânion inicial, separado por uma barreira energética de interconversão.",
        "correta": false,
        "porque": "Incorreta: tautômeros diferem na posição de um núcleo (geralmente um próton) e são espécies químicas reais em equilíbrio; os dois contribuintes do enolato possuem exatamente as mesmas posições nucleares e compõem um único híbrido de ressonância."
      },
      {
        "texto": "Um terceiro contribuinte válido com ligação dupla C=C e carga −1 no oxigênio mantém uma ligação dupla C=O simultânea no carbono central, formando CH₃–C(=O)(O⁻)=CH₂.",
        "correta": false,
        "porque": "Incorreta: essa proposta atribuiria ao carbono central mais de quatro ligações covalentes (violação severa da regra do octeto para elementos da segunda linha, que só dispõem de quatro orbitais de valência 2s e 2p)."
      },
      {
        "texto": "Os dois contribuintes válidos possuem exatamente a mesma estabilidade, de modo que a carga negativa se divide 50% no oxigênio e 50% no carbono terminal.",
        "correta": false,
        "porque": "Incorreta: embora ambos tenham octetos completos e mesma carga líquida, a eletronegatividade muito maior do oxigênio em relação ao carbono torna o contribuinte oxianiônico mais estável e, portanto, de maior peso no híbrido real."
      }
    ],
    "dicas": [
      "Conte os elétrons ao redor do carbono carbonílico antes e depois do movimento de pares π.",
      "Verifique se algum núcleo atômico mudou de posição entre as duas estruturas.",
      "Compare as eletronegatividades de C e O para decidir qual contribuinte carrega melhor a carga negativa."
    ],
    "resolucao": "A deslocalização envolve apenas elétrons π e não ligantes (CH₃–C(=O)–CH₂⁻ ↔ CH₃–C(O⁻)=CH₂). Ambos os contribuintes respeitam o octeto, mas a carga negativa sobre o oxigênio confere maior estabilidade e peso ao contribuinte oxianiônico (McMurry-7, Seções 2.4–2.6, p. 43–48; Solomons-10, Seção 1.8, p. 15–20).",
    "fonte": {"tipo": "autoral", "referencia": "McMurry-7, p. 43–48; Solomons-10, p. 15–20"},
    "revisao": "ia"
  },
  {
    "id": "organica-01-q03",
    "tipo": "multipla",
    "modulo": "organica-01-estrutura-e-ressonancia",
    "enunciado": "Um químico precisa gerar quantitativamente o ânion acetileto a partir do 1-hexino (pKa ≈ 25) para uma reação subsequente de alquilação. Dispondo dos valores aproximados de pKa dos ácidos conjugados — água (15,74), etanol (16,00), amônia (36) e metano (~60) —, qual base e justificativa estrutural são adequadas?",
    "alternativas": [
      {
        "texto": "Hidróxido de sódio (NaOH) em água, pois o íon hidróxido é uma base forte capaz de converter totalmente qualquer hidrocarboneto insaturado em seu carbânion.",
        "correta": false,
        "porque": "Incorreta: o ácido conjugado de OH⁻ é a água (pKa = 15,74), um ácido cerca de 10⁹ vezes mais forte que o 1-hexino (pKa ≈ 25); o equilíbrio favorece os reagentes (Keq ≈ 10⁻⁹)."
      },
      {
        "texto": "Etóxido de sódio (CH₃CH₂ONa), pois o grupo etila doa elétrons por efeito indutivo e torna o etóxido mais básico que o ânion acetileto.",
        "correta": false,
        "porque": "Incorreta: embora o etanol (pKa = 16,00) seja ligeiramente mais fraco que a água, continua sendo ~10⁹ vezes mais ácido que o alquino terminal (pKa ≈ 25), de modo que o etóxido não desloca o equilíbrio para o acetileto."
      },
      {
        "texto": "Amideto de sódio (NaNH₂), pois o ácido conjugado NH₃ (pKa = 36) é ~10¹¹ vezes mais fraco que o 1-hexino, sendo a acidez atípica do alquino terminal explicada pelo elevado caráter s (50%) do orbital híbrido sp que estabiliza o par isolado.",
        "correta": true,
        "porque": "Correta: ΔpKa = 36 − 25 = +11, resultando em Keq ≈ 10¹¹ a favor do acetileto; além disso, orbitais sp (50% de caráter s) mantêm os elétrons mais próximos do núcleo positivo do carbono do que orbitais sp² (33,3%) ou sp³ (25%), estabilizando a base conjugada."
      },
      {
        "texto": "Amideto de sódio (NaNH₂), pois a ligação tripla C≡C permite que o carbono do acetileto expanda seu octeto e acomode dois pares não ligantes.",
        "correta": false,
        "porque": "Incorreta: o carbono da segunda linha jamais expande o octeto; o ânion acetileto possui apenas um par não ligante no orbital híbrido sp e permanece com 8 elétrons na camada de valência."
      }
    ],
    "dicas": [
      "Calcule ΔpKa = pKa(ácido conjugado da base) − pKa(1-hexino).",
      "Lembre que o equilíbrio ácido-base sempre favorece a formação do ácido mais fraco (maior pKa).",
      "Compare o percentual de caráter s entre sp, sp² e sp³."
    ],
    "resolucao": "Para desprotonar quantitativamente um alquino terminal (pKa ≈ 25), é necessária uma base cujo ácido conjugado tenha pKa bem superior a 25, como NH₂⁻ (ácido conjugado NH₃, pKa = 36; ΔpKa = +11). A maior acidez do C–H sp decorre do caráter s de 50% (McMurry-7, p. 51–53, 270–271, A-9; Solomons-10, p. 113, 120, 132).",
    "fonte": {"tipo": "autoral", "referencia": "McMurry-7, p. 51–53, A-9; Solomons-10, p. 113, 120, 132"},
    "revisao": "ia"
  }
]
```

---

## 6. Pontos que precisam de decisão do Gabriel (⚠️ rigor)
1. **Unificação de Estrutura + Acidez no Contrato 1:** seguindo o escopo do Bloco I, `organica-01` reúne hibridização, ressonância, setas curvas e acidez orgânica (que estavam divididos em M1 e M2 em `docs/planos/PLANO_ORGANICA.md`). **Recomendo aprovar** mantendo o número ideal de 6 cenas enxutas com 3 interativos complementares.
2. **Nomenclatura em pt-BR (`alqueno/alquino` vs `alceno/alcino`):** adotar **alcenos/alcinos** (ou **alquenos/alquinos** em consonância com `Solomons-10` e `PLANO_ORGANICA.md`) de modo uniforme em toda a Trilha 4, explicando na primeira menção que ambas as grafias são usuais em português. **Recomendo padronizar `alqueno/alquino` por coerência com `PLANO_ORGANICA.md` e `Solomons-10`.**
3. **Valores de $pK_a$ em meio não aquoso:** explicitar no `<EntendaMelhor>` quais valores do `escala_pka` acima de $16$ são medidos em DMSO/extrapolados e não em água pura. **Recomendo aprovar.**

## 7. Custo planejado
≈ 1,1 de um módulo médio (visualizador 3D leve de híbridos/orbitais + simulador SVG de setas curvas + modelo puro de $pK_a$ e carga formal).
