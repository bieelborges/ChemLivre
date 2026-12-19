# Contrato do módulo 2 (Orgânica): Alcanos, Análise Conformacional e Cicloexanos (`organica-02-alcanos-e-conformacao`)

> Planejado em 14/12/2026 (Antigravity) — **sem construção em `src/`** até o fechamento da Inorgânica e das trilhas anteriores. Família **`organica`**. Formato `visual`. Valem `docs/regras/UX_VISUAL.md` e as 12 regras de acessibilidade. Mapa mestre: `docs/fontes/trilha-organica-mapa-mestre.md`. Plano base: `docs/planos/PLANO_ORGANICA.md`, módulo 3.

---

## 0. Fontes já localizadas
- **McMurry-7** (*Química Orgânica*, 7ª ed., 2008): Cap. 3 (p. 73–101: grupos funcionais p. 73–78; isômeros constitucionais p. 79–82; nomenclatura IUPAC p. 86–90; conformações do etano p. 93–94; propano e butano p. 95–98); Cap. 4 (p. 107–131: nomenclatura de cicloalcanos p. 108–109; isomerismo *cis–trans* p. 110–112; tensão de anel Fig. 4.3 p. 113–116; conformação do ciclo-hexano cadeira/barco p. 117–119; posições axiais e equatoriais p. 119–121; ciclo-hexanos monossubstituídos p. 122–123 e Tab. 4.1 tensões 1,3-diaxiais p. 124; dissubstituídos p. 124–127; sistemas bicíclicos/decalinas p. 128–129).
- **Solomons-10** (*Química Orgânica*, Vol. 1, 10ª ed. pt-BR, 2012): Cap. 4 (p. 140–184: nomenclatura IUPAC p. 145–156; propriedades físicas p. 157–159; explicação orbitalar $\sigma \to \sigma^*$ para estabilidade da conformação alternada do etano p. 161–162; butano p. 163–165; tensão de anel e conformações de ciclobutano/ciclopentano p. 165–166; ciclo-hexano cadeira/barco p. 166–170; substituições axiais/equatoriais e *cis–trans* p. 170–177).
- **Bruice-3** (*Fundamentos de Química Orgânica*, 3ª ed., 2015): Cap. 3 (p. 73–111).
- **IUPAC** (*Blue Book* e *Brief Guide to the Nomenclature of Organic Chemistry*, 2020): regras de seleção da cadeia principal, numeração de menor conjunto de localizadores e ordem alfabética de substituintes.
- **Componentes já existentes para reaproveitar:** `Cena`, `EntendaMelhor`, `Termo`, `FormulaViva`, `GraficoSVG`, `QuestaoInterativa`.

---

## 1. Dados (`bibliografo`): `src/data/organica-alcanos-e-conformacao.json`
- `barreiras_aciclicas`:
  - Etano ($\text{C–C}$): alternada ($0\text{ kJ mol}^{-1}$), eclipsada ($12\text{ kJ mol}^{-1}$, isto é, $4{,}0\text{ kJ mol}^{-1}$ por interação $\text{H}\leftrightarrow\text{H}$, **McMurry-7**, p. 94).
  - Propano ($\text{C1–C2}$): alternada ($0\text{ kJ mol}^{-1}$), eclipsada ($14\text{ kJ mol}^{-1}$: $2\times 4{,}0\text{ kJ mol}^{-1}$ $\text{H}\leftrightarrow\text{H}$ + $6{,}0\text{ kJ mol}^{-1}$ $\text{CH}_3\leftrightarrow\text{H}$, **McMurry-7**, p. 95).
  - Butano ($\text{C2–C3}$): *anti* ($180^\circ$, $0\text{ kJ mol}^{-1}$), eclipsada $\text{CH}_3/\text{H}$ ($120^\circ/240^\circ$, $16\text{ kJ mol}^{-1}$), *gauche* ($60^\circ/300^\circ$, $3{,}8\text{ kJ mol}^{-1}$), eclipsada $\text{CH}_3/\text{CH}_3$ ($0^\circ$, $19\text{ kJ mol}^{-1}$, sendo $11\text{ kJ mol}^{-1}$ da repulsão $\text{CH}_3\leftrightarrow\text{CH}_3$ + $2\times 4{,}0\text{ kJ mol}^{-1}$ $\text{H}\leftrightarrow\text{H}$, **McMurry-7**, p. 96).
- `tensao_aneis`:
  - Ciclopropano ($\angle\text{C–C–C} = 60^\circ$, BDE $\text{C–C} = 255\text{ kJ mol}^{-1}$ vs $355\text{ kJ mol}^{-1}$ no propano, **McMurry-7**, p. 115); ciclobutano ($\angle \approx 88^\circ$ dobrado, **Solomons-10**, p. 166); ciclopentano (energia de tensão total $= 26\text{ kJ mol}^{-1}$, **McMurry-7**, p. 116); ciclo-hexano (cadeira livre de tensão, $\angle\text{C–C–C} = 111{,}5^\circ$, **McMurry-7**, p. 117). *(Nota: para valores numéricos exatos de tensão total de ciclopropano, ciclobutano e anéis $C_7\text{–}C_{12}$ da Fig. 4.3 cujo texto OCR truncou, marcar `[PENDENTE_FONTE]` e conferir imagem do gráfico antes da codificação.)*
- `interacoes_1_3_diaxiais_tab_4_1`: valores da Tab. 4.1 (**McMurry-7**, p. 124) — tensão por interação individual $\text{Y}\leftrightarrow\text{H}$ axial (e valor-$A = 2\times$ para a diferença total axial $\rightleftharpoons$ equatorial): $-\text{F } (0{,}5 \Rightarrow 1{,}0)$, $-\text{Cl/Br } (1{,}0 \Rightarrow 2{,}0)$, $-\text{OH } (2{,}1 \Rightarrow 4{,}2)$, $-\text{CH}_3\ (3{,}8 \Rightarrow 7{,}6)$, $-\text{CH}_2\text{CH}_3\ (4{,}0 \Rightarrow 8{,}0)$, $-\text{CH(CH}_3)_2\ (4{,}6 \Rightarrow 9{,}2)$, $-\text{C(CH}_3)_3\ (11{,}4 \Rightarrow 22{,}8)$, $-\text{C}_6\text{H}_5\ (6{,}3 \Rightarrow 12{,}6)$, $-\text{CO}_2\text{H } (2{,}9 \Rightarrow 5{,}8)$, $-\text{CN } (0{,}4 \Rightarrow 0{,}8\text{ kJ mol}^{-1})$.
- Toda entrada leva `fonte` e `"revisao": "ia"`.

---

## 2. Modelo puro (`construtor-de-modulo`): `src/lib/organica-alcanos-e-conformacao.ts` + `organica-alcanos-e-conformacao.test.ts`
- `energiaPotencialButano(anguloDiedroGraus: number): number` — interpolação periódica harmônica ajustada exatamente aos quatro pontos críticos verificados ($0^\circ \to 19{,}0$, $60^\circ \to 3{,}8$, $120^\circ \to 16{,}0$, $180^\circ \to 0\text{ kJ mol}^{-1}$).
- `equilibrioConformacional(deltaE_kJmol: number, temperaturaK?: number)` $\to$ `{ kEq, fracaoMaisEstavelPct, fracaoMenosEstavelPct }` usando $\Delta E = -RT\ln K$ com $R = 8{,}31446\times 10^{-3}\text{ kJ mol}^{-1}\text{ K}^{-1}$ (**McMurry-7**, p. 122–123).
- `avaliarCadeirasCicloexano(substituintes: Array<{ carbono: 1|2|3|4|5|6, face: 'acima'|'abaixo', grupo: string }>)` $\to$ `{ cadeiraA: { posicoes, energia_kJmol }, cadeiraB: { posicoes, energia_kJmol }, deltaE_kJmol, conformeroDominante, percentualDominante }` (calcula a inversão de anel `axial ↔ equatorial` preservando a orientação *acima/abaixo* e somando os valores-$A$ e interações *gauche* $1,2$ de $3{,}8\text{ kJ mol}^{-1}$ quando aplicável, como no *trans*-$1,2$-dimetilciclo-hexano da Fig. 4.16, **McMurry-7**, p. 126).
- `contarIsomerosConstitucionaisAlcano(nCarbonos: number)` (para $n = 1\text{ a }7$: $1, 1, 1, 2, 3, 5, 9$) — validado contra contagem canônica.
- **Casos de teste no Vitest:**
  1. Metilciclo-hexano a $298{,}15\text{ K}$ ($\Delta E = 7{,}6\text{ kJ mol}^{-1}$) $\Rightarrow K_{\text{eq}} \approx 21{,}5$ ($\approx 95{,}5\%$ equatorial / $4{,}5\%$ axial; **McMurry-7**, p. 122–123).
  2. *trans*-$1,2$-dimetilciclo-hexano: comparação diequatorial (1 interação *gauche* $= 3{,}8\text{ kJ mol}^{-1}$) vs diaxial ($4$ interações $\text{CH}_3\leftrightarrow\text{H}$ $= 15{,}2\text{ kJ mol}^{-1}$), diferença líquida $\Delta E = 11{,}4\text{ kJ mol}^{-1}$ (**McMurry-7**, Fig. 4.16, p. 126).
  3. *cis*-$1,3$-di-*terc*-butilciclo-hexano: predomínio diequatorial por $45{,}6\text{ kJ mol}^{-1}$ vs *trans*-$1,3$ (sempre 1 axial + 1 equatorial).

---

## 3. Componentes (`construtor-de-modulo`), em `src/components/organica-alcanos-e-conformacao/`
- **Âncora `NewmanECadeira3D.svelte`**: módulo duplo sincronizado em 3D + gráfico $E(\theta)$ ao vivo:
  - *Aba 1 — Projeção de Newman Viva (Etano, Propano, Butano):* o usuário gira o diedro $\text{C2–C3}$ ($0^\circ\text{ a }360^\circ$) e vê simultaneamente a molécula em perspectiva cavalete, a projeção de Newman frontal e o cursor deslizando na curva de energia potencial $E(\theta)$ em $\text{kJ mol}^{-1}$, destacando tensão torsional vs estérica.
  - *Aba 2 — Inversão de Cadeira 3D (`ring-flip`):* o usuário escolhe 1 ou 2 substituintes (por grupo e posição *cis/trans* em C1–C4), clica em **"Inverter Cadeira"** e acompanha a transição suave em 3D (cadeira A $\to$ meia-cadeira $\to$ barco torcido $\to$ cadeira B), vendo todas as ligações axiais virarem equatoriais sem mudar de face (*acima/abaixo*), junto com a soma das interações 1,3-diaxiais e a distribuição percentual a $298\text{ K}$. Modo prever: *"Ao inverter a cadeira do cis-1,2-dimetilciclo-hexano, qual conformação vence?"*.
- `ConstrutorNomenclaturaIUPAC.svelte`: desafio visual em que o aluno seleciona a cadeia principal mais longa, escolhe a direção de numeração com menores localizadores e monta o nome sistemático ordenado alfabeticamente (ex.: isômeros do hexano e cicloalcanos trissubstituídos).
- **Versão leve / Acessibilidade:** controles por slider acessível + atalhos de teclado (`←`/`→` a cada $15^\circ$ no diedro; `Space` para inverter cadeira), modo `prefers-reduced-motion` que salta diretamente entre os mínimos/máximos conformacionais sem animação contínua, `aria-live` com leitura de energia e ângulo, fallback SVG 2D de Newman e cadeira a $390\text{ px}$.

---

## 4. Texto (`redator-de-modulo`): `src/content/organica/organica-02-alcanos-e-conformacao.mdx`
- **6 cenas previstas** (≤ 50 palavras visíveis por cena + `<EntendaMelhor>` com páginas conferidas):
  1. **Âncora — Projeção de Newman e rotação em alcanos:** por que ligações simples giram, mas não sem custo energético (barreira torsional do etano de $12\text{ kJ mol}^{-1}$ e estabilização $\sigma\to\sigma^*$ na forma alternada).
  2. **Análise conformacional do butano:** *anti* vs *gauche* ($3{,}8\text{ kJ mol}^{-1}$) e o pico eclipsado $\text{CH}_3/\text{CH}_3$ ($19\text{ kJ mol}^{-1}$) somando tensão torsional e estérica.
  3. **Isomeria constitucional e nomenclatura IUPAC:** como cadeias distintas com mesma fórmula molecular diferem em propriedades físicas e como nomeá-las sem ambiguidade.
  4. **Tensão de anel em cicloalcanos:** por que a hipótese planar de Baeyer falhou — ligações dobradas no ciclopropano, dobramento do ciclobutano/ciclopentano e perfeição livre de tensão da cadeira do ciclo-hexano.
  5. **Axial, equatorial e inversão de cadeira (`ring-flip`):** por que o *ring-flip* troca todas as posições axiais por equatoriais mantendo *para cima*/*para baixo*, e como as interações 1,3-diaxiais definem a população no equilíbrio.
  6. **Ciclo-hexanos dissubstituídos e sistemas policíclicos:** isomeria *cis/trans*, competição entre valores-$A$ (incluindo âncora *terc*-butila) e introdução às decalinas *cis* vs *trans*.
- **Convenções a declarar na tela:** energia de referência $= 0\text{ kJ mol}^{-1}$ no confôrmero mais estável (*anti* ou cadeira com menos interações axiais); na Tab. 4.1 (**McMurry-7** p. 124), a energia por interação 1,3-diaxial $\text{Y}\leftrightarrow\text{H}$ deve ser multiplicada por 2 para obter o custo axial total (valor-$A$).
- **Conceitos novos (9):** `isomeria-constitucional`, `projecao-de-newman`, `tensao-torsional-e-esterica`, `conformero-anti-e-gauche`, `tensao-angular-de-anel`, `conformacao-cadeira-e-barco`, `ligacao-axial-e-equatorial`, `interacao-1-3-diaxial`, `inversao-de-anel`.

---

## 5. Questões (`redator-de-modulo`): `src/content/questoes/organica-02-alcanos-e-conformacao-01..05.json`
1. **Questão 1 (`slider` — Curva $E(\theta)$ do butano):** posicionar o ângulo diedro correspondente à conformação *gauche* e identificar a diferença energética em relação à conformação *anti*.
2. **Questão 2 (`multipla` — Inversão de cadeira e população em ciclo-hexanos dissubstituídos):** determinar o confôrmero mais estável e calcular a diferença líquida de energia entre as duas cadeiras de um ciclo-hexano dissubstituído inédito.
3. **Questão 3 (`arrastar` — Origem da tensão de anel):** classificar ciclopropano, ciclobutano, ciclopentano e ciclo-hexano segundo os tipos de tensão predominantes (angular, torsional, ambas ou praticamente nula).
4. **Questão 4 (`multipla` — Efeito da troca axial/equatorial vs *cis/trans*):** distinguir o que muda numa inversão de anel (axial $\leftrightarrow$ equatorial) do que permanece invariante (*cis/trans* e configuração absoluta).
5. **Questão 5 (`diagrama` — Nomenclatura IUPAC):** ordenar as etapas de numeração e montagem do nome sistemático de um biciclo/alcano ramificado inédito.

### Exemplos completos inéditos (com campo `porque` em todas as alternativas)
```json
[
  {
    "id": "organica-02-q02",
    "tipo": "multipla",
    "modulo": "organica-02-alcanos-e-conformacao",
    "enunciado": "Considere o estereoisômero trans-1-isopropil-3-metilciclo-hexano a 298 K. Sabendo que a tensão 1,3-diaxial individual com um hidrogênio é de 4,6 kJ mol⁻¹ para o grupo isopropila e de 3,8 kJ mol⁻¹ para o grupo metila, qual é a diferença de energia entre as duas conformações de cadeira e qual delas predomina no equilíbrio?",
    "alternativas": [
      {
        "texto": "Predomina a cadeira com o grupo isopropila equatorial e o grupo metila axial, sendo 1,6 kJ mol⁻¹ mais estável que a outra cadeira.",
        "correta": true,
        "porque": "Correta: no isômero trans-1,3, uma cadeira coloca isopropila equatorial e metila axial (custo = 2 × 3,8 = 7,6 kJ mol⁻¹), enquanto a cadeira invertida coloca isopropila axial e metila equatorial (custo = 2 × 4,6 = 9,2 kJ mol⁻¹). A diferença líquida é 9,2 − 7,6 = 1,6 kJ mol⁻¹ a favor da isopropila equatorial."
      },
      {
        "texto": "Predomina a cadeira com ambos os substituintes em posição equatorial, com diferença de 16,8 kJ mol⁻¹.",
        "correta": false,
        "porque": "Incorreta: na relação 1,3-trans no anel de ciclo-hexano, um substituinte aponta para cima e o outro para baixo, obrigando que em qualquer conformação de cadeira um grupo seja axial e o outro equatorial; apenas o isômero cis-1,3 permite conformação diequatorial."
      },
      {
        "texto": "Predomina a cadeira com o grupo isopropila equatorial e o grupo metila axial, sendo 0,8 kJ mol⁻¹ mais estável que a alternativa.",
        "correta": false,
        "porque": "Incorreta: 0,8 kJ mol⁻¹ (4,6 − 3,8) considera apenas uma interação 1,3-diaxial por substituinte; cada grupo axial sofre duas interações 1,3-diaxiais simultâneas com os hidrogênios axiais do mesmo lado do anel."
      },
      {
        "texto": "As duas conformações de cadeira possuem exatamente a mesma energia, pois ambos os grupos são alquila saturados.",
        "correta": false,
        "porque": "Incorreta: o grupo isopropila (ramificado no carbono ligado ao anel) impõe maior impedimento estérico 1,3-diaxial (9,2 kJ mol⁻¹ no total) do que o grupo metila (7,6 kJ mol⁻¹ no total)."
      }
    ],
    "dicas": [
      "Em um ciclo-hexano 1,3-dissubstituído, lembre que posições 1 e 3 axiais apontam para a mesma face (relação cis), enquanto trans exige uma axial e uma equatorial.",
      "Multiplique cada valor individual da Tab. 4.1 por 2 para obter a tensão 1,3-diaxial total do substituinte."
    ],
    "resolucao": "Para trans-1,3, cada cadeira tem um grupo axial e um equatorial. Comparando os custos axiais totais (valor-A): isopropila axial = 2 × 4,6 = 9,2 kJ mol⁻¹; metila axial = 2 × 3,8 = 7,6 kJ mol⁻¹. Logo, a conformação com isopropila equatorial e metila axial é mais estável por 9,2 − 7,6 = 1,6 kJ mol⁻¹ (McMurry-7, Tab. 4.1 e Seção 4.8, p. 124–127; Solomons-10, Seção 4.13, p. 174–177).",
    "fonte": {"tipo": "autoral", "referencia": "McMurry-7, p. 124–127; Solomons-10, p. 174–177"},
    "revisao": "ia"
  },
  {
    "id": "organica-02-q04",
    "tipo": "multipla",
    "modulo": "organica-02-alcanos-e-conformacao",
    "enunciado": "Ao sofrer uma inversão rápida de cadeira (ring-flip) à temperatura ambiente, o cis-1-bromo-4-etilciclo-hexano passa de um confôrmero de cadeira para outro. Qual propriedade se altera nessa transformação conformacional?",
    "alternativas": [
      {
        "texto": "A relação cis entre o bromo e o grupo etila transforma-se em relação trans após a inversão do anel.",
        "correta": false,
        "porque": "Incorreta: a inversão de cadeira envolve apenas rotações em torno de ligações C–C simples, sem romper ligações; um grupo que aponta para a face superior ('para cima') continua apontando para a face superior, mantendo a relação cis."
      },
      {
        "texto": "Ambos os substituintes trocam simultaneamente de axial para equatorial (ou vice-versa), mas o estereoisômero cis permanece cis.",
        "correta": true,
        "porque": "Correta: no isômero cis-1,4, um substituinte é axial e o outro é equatorial em qualquer cadeira; o ring-flip converte o bromo axial em equatorial e o etil equatorial em axial (e reciprocamente), preservando as faces relativas."
      },
      {
        "texto": "A barreira energética de interconversão entre as cadeiras supera 200 kJ mol⁻¹, impedindo o equilíbrio a 25 °C.",
        "correta": false,
        "porque": "Incorreta: barreiras acima de 200 kJ mol⁻¹ corresponderiam à quebra de ligações covalentes; a inversão de cadeira do ciclo-hexano ocorre milhões de vezes por segundo à temperatura ambiente (barreira ~45 kJ mol⁻¹, [PENDENTE_FONTE: conferir valor exato da barreira cinética da meia-cadeira no texto])."
      },
      {
        "texto": "Os ângulos de ligação C–C–C na nova cadeira comprimem-se para 90°, introduzindo forte tensão angular.",
        "correta": false,
        "porque": "Incorreta: ambas as conformações de cadeira são equivalentes em geometria do esqueleto anelar (~111,5°, praticamente livre de tensão angular e torsional)."
      }
    ],
    "dicas": [
      "Desenhe o ciclo-hexano com posições 1 e 4 apontando ambas para cima.",
      "Observe o que acontece com 'para cima axial' em C1 e 'para cima equatorial' em C4 após o ring-flip."
    ],
    "resolucao": "A inversão de cadeira permuta todas as posições axiais e equatoriais sem alterar a face (acima/abaixo) em relação ao plano médio do anel. Assim, no cis-1,4-dissubstituído, um grupo é sempre axial e o outro equatorial, trocando de papéis no ring-flip (McMurry-7, p. 119–127; Solomons-10, p. 170–177).",
    "fonte": {"tipo": "autoral", "referencia": "McMurry-7, p. 119–127; Solomons-10, p. 170–177"},
    "revisao": "ia"
  }
]
```

---

## 6. Pontos que precisam de decisão do Gabriel (⚠️ rigor)
1. **Valores de tensão de anel da Fig. 4.3 (McMurry-7 p. 114) e barreira cinética da meia-cadeira:** como os rótulos gráficos de Fig. 4.3 estão truncados no `.txt` extraído do EPUB, só incluir as energias totais de tensão de ciclopropano, ciclobutano e anéis médios ($C_7\text{–}C_{12}$) após conferência visual no PDF/imagem original ou mantê-los fora da tabela quantitativa principal (`[PENDENTE_FONTE]`). **Recomendo conferir ou restringir a tabela aos valores confirmados no corpo do texto.**
2. **Explicação de hiperconjugação $\sigma_{\text{C–H}} \to \sigma^*_{\text{C–H}}$:** incluir essa visão moderna de **Solomons-10** (p. 161–162) no `<EntendaMelhor>` da cena 1 para enriquecer a origem da barreira do etano além da repulsão eletrostática clássica. **Recomendo aprovar.**

## 7. Custo planejado
≈ 1,1 de um módulo médio (visualizador 3D de Newman + animação de `ring-flip` sincronizada com gráfico de energia e distribuição de Boltzmann).
