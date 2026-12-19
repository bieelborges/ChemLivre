# Contrato do módulo 4 (Orgânica): Substituição Nucleofílica ($S_N1/S_N2$) e Eliminação ($E1/E2$) (`organica-04-sn1-sn2-e1-e2`)

> Planejado em 14/12/2026 (Antigravity) — **sem construção em `src/`** até o fechamento da Inorgânica e das trilhas anteriores. Família **`organica`**. Formato `visual`. Valem `docs/regras/UX_VISUAL.md` e as 12 regras de acessibilidade. Mapa mestre: `docs/fontes/trilha-organica-mapa-mestre.md`. Plano base: `docs/planos/PLANO_ORGANICA.md` (antecipa o módulo 9 para fechar o núcleo mecanístico do Bloco I).

---

## 0. Fontes já localizadas
- **McMurry-7** (*Química Orgânica*, 7ª ed., 2008): Cap. 11 (p. 359–397: descoberta da inversão de Walden p. 359–362; mecanismo $S_N2$ p. 362–364; impedimento estérico Fig. 11.6 p. 365–367; nucleofilicidade Tab. 11.1 p. 368–369; grupo abandonador e solventes próticos × apróticos polares p. 369–372; $S_N1$, racemização e estabilidade de carbocátions p. 372–380; substituição biológica p. 381–382; E2 e regra de Zaitsev p. 383–385; efeito isotópico de deutério e geometria *anti*-periplanar Fig. 11.18 p. 386–388; E2 em ciclo-hexano — cloretos de mentila e neomentila Fig. 11.19–11.20 p. 389–391; $E1$ e $E1cB$ p. 391–393; resumo decisório p. 393–395).
- **Solomons-10** (*Química Orgânica*, Vol. 1, 10ª ed. pt-BR, 2012): Cap. 6 (p. 233–287: nucleófilos e grupos abandonadores p. 237–240, 265–266; cinética e estado de transição $S_N2$ p. 240–248; $S_N1$ e carbocátions p. 249–256; Tab. 6.4 velocidades relativas $S_N2$ p. 258; eliminação E2/E1 e competição p. 271–278; Tab. 6.7 resumo geral p. 279); Cap. 7.6–7.8 (p. 294–309: desidro-halogenação E2, seletividade Zaitsev/Hofmann e ciclo-hexanos).
- **Bruice-3** (*Fundamentos de Química Orgânica*, 3ª ed., 2015): Cap. 8 (p. 263–298: $S_N2$, $S_N1$, E2, E1, efeito de solvente e competição).
- **Componentes já existentes para reaproveitar:** `Cena`, `EntendaMelhor`, `Termo`, `FormulaViva`, `GraficoSVG`, `QuestaoInterativa`.

---

## 1. Dados (`bibliografo`): `src/data/organica-sn1-sn2-e1-e2.json`
- `reatividade_substrato_sn2` (**Solomons-10**, Tab. 6.4, p. 258): metila ($\text{CH}_3\text{X}: 30$), primário ($\text{CH}_3\text{CH}_2\text{X}: 1$), secundário ($(\text{CH}_3)_2\text{CHX}: 0{,}03$), neopentila ($(\text{CH}_3)_3\text{CCH}_2\text{X}: 0{,}00001$), terciário ($(\text{CH}_3)_3\text{CX}: \sim 0$).
- `reatividade_substrato_sn1` (**McMurry-7**, p. 372, solvólise em $\text{H}_2\text{O}$): metila ($< 1$), primário ($1$), secundário ($12$), terciário ($1\,200\,000$).
- `nucleofilicidade_tab_11_1` (**McMurry-7**, Tab. 11.1, p. 368 — reação com $\text{CH}_3\text{Br}$): $\text{H}_2\text{O}\ (1)$, $\text{CH}_3\text{CO}_2^-\ (500)$, $\text{NH}_3\ (700)$, $\text{Cl}^-\ (1\,000)$, $\text{HO}^-\ (10\,000)$, $\text{CH}_3\text{O}^-\ (25\,000)$, $\text{I}^-\ (100\,000)$, $\text{CN}^-\ (125\,000)$, $\text{HS}^-\ (125\,000)$.
- `solventes_sn2_p371` (**McMurry-7**, p. 371 — $\text{CH}_3\text{CH}_2\text{CH}_2\text{CH}_2\text{Br} + \text{N}_3^-$): $\text{CH}_3\text{OH}\ (1)$, $\text{H}_2\text{O}\ (7)$, $\text{DMSO}\ (1\,300)$, $\text{DMF}\ (2\,800)$, $\text{CH}_3\text{CN}\ (5\,000)$, $\text{HMPA}\ (200\,000)$.
- `casos_cicloexano_e2`: cloreto de neomentila (Cl axial na cadeira estável $\Rightarrow$ reação com $\text{EtO}^-$ $200\times$ mais rápida, dá 3-menteno, Zaitsev) vs cloreto de mentila (Cl equatorial na cadeira estável $\Rightarrow$ precisa inverter o anel para pôr os três grupos axiais, dando 2-menteno anti-Zaitsev; **McMurry-7**, Fig. 11.20, p. 390–391).
- `matriz_decisoria_competicao`: tabela estruturada cruzando substrato (metila, $1^\circ$, $2^\circ$, $3^\circ$, benzílico/alílico), nucleófilo/base (nucleófilo bom não básico, base forte não impedida, base forte impedida $t\text{-BuO}^-$, solvente prótico fraco) e solvente (aprótico polar vs prótico polar) — **McMurry-7** p. 394; **Solomons-10** Tab. 6.7, p. 279.
- Toda entrada leva `fonte` e `"revisao": "ia"`.

---

## 2. Modelo puro (`construtor-de-modulo`): `src/lib/organica-sn1-sn2-e1-e2.ts` + `organica-sn1-sn2-e1-e2.test.ts`
- `preverMecanismoDominante(entrada: { substrato: 'metila'|'1ario'|'2ario'|'3ario'|'neopentila'|'vinilico'|'arilico'|'alilico-benzilico-2ario', reagente: 'nu-forte-base-fraca'|'base-forte-pequena'|'base-forte-impedida'|'nu-fraco-protico', solvente: 'aprotico-polar'|'protico-polar', temperatura: 'baixa-ambiente'|'aquecimento' })` $\to$ `{ principal: 'SN2'|'SN1'|'E2'|'E1'|'sem-reacao', secundario?: 'SN1'|'E1'|'E2', estereoquimicaEsperada, regiosseletividade?: 'Zaitsev'|'Hofmann', perfilEnergia: '1-etapa'|'2-etapas', justificativa }`.
- `calcularPerfilCinético(mecanismo, concSubstrato, concReagente)` $\to$ `{ ordemGlobal, equacaoVelocidade, efeitoDobrarNucleofilo }`.
- `avaliarE2Cicloexano(isomero: 'mentila'|'neomentila'|'cis-4-tBu-Cl'|'trans-4-tBu-Cl')` $\to$ `{ requerInversaoAnel: boolean, hBetaAntiPeriplanarDisponiveis: number, produtoPrincipal, velocidadeRelativa }`.
- **Casos de teste no Vitest:**
  1. Haleto vinílico/arílico ou terciário em condição $S_N2$: retorna `'sem-reacao'` por via $S_N2$ (ataque dorsal bloqueado, **McMurry-7**, p. 366–367).
  2. Substrato $2^\circ$ + $\text{CN}^-$ em $\text{DMSO}$ $\Rightarrow S_N2$ com inversão de configuração (Walden); substrato $2^\circ$ + $t\text{-BuO}^-$ $\Rightarrow E2$ majoritariamente Hofmann; substrato $3^\circ$ em $\text{H}_2\text{O}/\text{EtOH}$ a $65\,^\circ\text{C}$ $\Rightarrow$ competição $S_N1/E1$ ($64:36$ para cloreto de *terc*-butila em etanol aquoso 80%, **McMurry-7**, p. 392).
  3. Cloreto de neomentila vs cloreto de mentila: confirma velocidade relativa $200:1$, inversão de anel obrigatória no mentila e produtos $3$-menteno vs $2$-menteno (**McMurry-7**, p. 390–391).
  4. Dobrar $[\text{Nu}^-]$ dobra a velocidade em $S_N2$ e $E2$, mas mantém inalterada a velocidade inicial em $S_N1$ e $E1$.

---

## 3. Componentes (`construtor-de-modulo`), em `src/components/organica-sn1-sn2-e1-e2/`
- **Âncora `MatrizDecisoriaViva.svelte`**: painel com 4 seletores físicos (substrato $1^\circ/2^\circ/3^\circ/\text{neopentila}$ ou ciclo-hexano substituído; reagente nucleófilo/base; solvente prótico × aprótico polar; temperatura) acoplado a um **palco 3D mecanístico** e ao **diagrama de energia livre ($\Delta G^\ddagger$)**:
  - No modo **$S_N2$**: anima o ataque dorsal a $180^\circ$ pelo carbono $sp^3$, passando pelo estado de transição trigonal bipiramidal pentacoordenado até a **inversão de Walden** completa.
  - No modo **$S_N1$**: anima a saída lenta do grupo abandonador formando o carbocátion $sp^2$ plano e o ataque pelas duas faces (racemização parcial/total + possível rearranjo $1,2$).
  - No modo **$E2$**: anima a abstração síncrona do $\text{H}_\beta$ com alinhamento **anti-periplanar ($180^\circ$)** e rotação/inversão de cadeira do ciclo-hexano para demonstrar por que o grupo abandonador e o $\text{H}_\beta$ precisam estar *trans*-diaxiais.
- `ComparadorNucleofiloSolvente.svelte`: barras logarítmicas interativas reproduzindo os dados da Tab. 11.1 ($\text{H}_2\text{O}$ vs $\text{I}^-/\text{HS}^-/\text{CN}^-$) e o salto de $200\,000\times$ entre metanol (solvatação por ligação H do ânion nucleofílico) e HMPA/DMSO/DMF (ânion "nu" em solvente aprótico polar).
- **Versão leve / Acessibilidade:** controles por listas selecionáveis e botões acessíveis via teclado (`Tab`/`Enter`), passo-a-passo congelável em cada ponto do diagrama de energia ($R \to ET \to I \to P$) respeitando `prefers-reduced-motion`, fallback SVG 2D de coordenadas de reação e Newman *anti*-periplanar, `aria-live`, `descricao` obrigatória e empilhamento em $390\text{ px}$.

---

## 4. Texto (`redator-de-modulo`): `src/content/organica/organica-04-sn1-sn2-e1-e2.mdx`
- **6 cenas previstas** (≤ 50 palavras visíveis por cena + `<EntendaMelhor>` com páginas conferidas):
  1. **Âncora — Visão geral da competição polar:** os quatro mecanismos ($S_N2$, $S_N1$, $E2$, $E1$) nascem da disputa entre ataque ao carbono eletrofílico e abstração de um próton $\beta$.
  2. **$S_N2$ e inversão de Walden:** reação concertada bimolecular ($v = k[\text{RX}][\text{Nu}^-]$), ataque dorsal a $180^\circ$, sensibilidade extrema ao impedimento estérico (metila $> 1^\circ > 2^\circ \gg$ neopentila $\gg 3^\circ$) e inversão de configuração.
  3. **Nucleofilicidade, grupos abandonadores e solventes:** por que basicidade $\neq$ nucleofilicidade (efeito de polarizabilidade $\text{HS}^- > \text{HO}^-$ e $\text{I}^- > \text{Cl}^-$ em solvente prótico) e por que solventes polares apróticos (DMSO, DMF, acetonitrila) disparam a velocidade $S_N2$.
  4. **$S_N1$ e estabilidade de carbocátions:** dissociação unimolecular limitante ($v = k[\text{RX}]$), inversão de reatividade ($3^\circ > 2^\circ \gg 1^\circ$), intermediário plano $sp^2$, racemização e rearranjos de hidreto/alquila.
  5. **$E2$, regra de Zaitsev × Hofmann e geometria *anti*-periplanar:** estado de transição concertado com efeito isotópico de deutério, preferência pela dupla ligação mais substituída (exceto com bases volumosas como $t\text{-BuO}^-$) e exigência *trans*-diaxial em ciclo-hexanos (cloretos de neomentila × mentila).
  6. **$E1$, $E1cB$ e matriz decisória sintética:** competição $S_N1/E1$ em solvólise de $3^\circ$, papel de grupos retiradores em $\beta$ ($E1cB$) e fluxograma prático para prever produtos majoritários.
- **Convenções a declarar na tela:** inversão de configuração em $S_N2$ não implica obrigatoriamente troca da letra $R$ para $S$ se as prioridades CIP dos grupos mudarem; em solventes próticos, a ordem dos haletos como nucleófilos é $\text{I}^- > \text{Br}^- > \text{Cl}^- > \text{F}^-$ (inversa à basicidade).
- **Conceitos novos (10):** `substituicao-bimolecular-sn2`, `inversao-de-walden`, `nucleofilicidade-vs-basicidade`, `solvente-protico-vs-aprotico-polar`, `substituicao-unimolecular-sn1`, `grupo-abandonador`, `eliminacao-bimolecular-e2`, `regra-de-zaitsev-vs-hofmann`, `geometria-anti-periplanar`, `eliminacao-e1-e-e1cb`.

---

## 5. Questões (`redator-de-modulo`): `src/content/questoes/organica-04-sn1-sn2-e1-e2-01..05.json`
1. **Questão 1 (`multipla` — Competição e estereoquímica em $S_N2$ × $S_N1$):** prever o produto principal, a estereoquímica e o efeito cinético da substituição de um haleto secundário quiral inédito em solvente aprótico polar vs prótico.
2. **Questão 2 (`multipla` — E2 *trans*-diaxial em ciclo-hexanos):** analisar a velocidade e o alceno formado a partir de um par de diastereoisômeros *cis/trans* de um bromociclo-hexano substituído com grupo *terc*-butila bloqueador de anel.
3. **Questão 3 (`arrastar` — Matriz decisória):** associar 4 pares substrato/condição (ex.: haleto $1^\circ$ + $\text{CN}^-$ em DMF; haleto $1^\circ$ + $t\text{-BuOK}$; haleto $3^\circ$ + $\text{MeOH}/\Delta$; haleto $2^\circ$ + $\text{EtO}^-/\text{EtOH}$) ao mecanismo dominante ($S_N2$, $E2$, $S_N1/E1$).
4. **Questão 4 (`slider` — Cinética e ordem de reação):** ajustar o fator de multiplicação da velocidade inicial quando se triplica $[\text{Nu}^-]$ e se duplica $[\text{RX}]$ num mecanismo $S_N2$ vs $S_N1$.
5. **Questão 5 (`diagrama` — Perfil de energia livre):** posicionar intermediário carbocátion, estados de transição ($ET_1 > ET_2$), energia de ativação limitante e produtos no gráfico de coordenada de reação de uma reação $S_N1$.

### Exemplos completos inéditos (com campo `porque` em todas as alternativas)
```json
[
  {
    "id": "organica-04-q01",
    "tipo": "multipla",
    "modulo": "organica-04-sn1-sn2-e1-e2",
    "enunciado": "O (2R)-2-bromopentano é tratado com cianeto de sódio (NaCN) em dimetilsulfóxido (DMSO) anidro a 25 °C. Considerando o caráter do reagente, do substrato secundário e do solvente, qual é a previsão correta para o mecanismo, a velocidade e a estereoquímica do produto?",
    "alternativas": [
      {
        "texto": "Ocorre predominantemente via SN2, com lei cinética v = k[RX][CN⁻] e formação de (2S)-2-metilpentanonitrila por inversão de configuração (Walden).",
        "correta": true,
        "porque": "Correta: o íon cianeto (CN⁻) é um nucleófilo forte e base fraca (ácido conjugado HCN tem pKa = 9,31), o que suprime a eliminação E2 mesmo em substrato secundário; além disso, o DMSO é um solvente polar aprótico que não solvata fortemente o ânion CN⁻ por ligações de hidrogênio, acelerando o ataque dorsal SN2 com inversão completa do estereocentro (2R → 2S)."
      },
      {
        "texto": "Ocorre via SN1 porque o substrato é secundário, produzindo mistura racêmica (2R)- e (2S)-2-metilpentanonitrila cuja velocidade independe de [NaCN].",
        "correta": false,
        "porque": "Incorreta: na presença de um excelente nucleófilo (CN⁻) em solvente aprótico polar, a via bimolecular SN2 supera amplamente a ionização unimolecular SN1, que exige solvente prótico ionizante e nucleófilo fraco para estabilizar o carbocátion secundário pouco estável."
      },
      {
        "texto": "Ocorre predominantemente eliminação E2 gerando 2-penteno, pois o DMSO bloqueia o acesso ao carbono C2.",
        "correta": false,
        "porque": "Incorreta: o DMSO não provoca impedimento estérico no substrato nem aumenta a basicidade termodinâmica de CN⁻ a ponto de torná-lo comparável a alcóxidos (RO⁻); CN⁻ atua essencialmente como nucleófilo em C2."
      },
      {
        "texto": "Ocorre via SN2 com retenção da configuração (2R), porque o DMSO coordena o lado oposto ao bromo e força o cianeto a entrar pela mesma face.",
        "correta": false,
        "porque": "Incorreta: o estado de transição SN2 exige sobreposição no lobo posterior do orbital antiligante σ*(C–Br) a 180° do grupo abandonador, produzindo obrigatoriamente inversão de Walden, independentemente do solvente."
      }
    ],
    "dicas": [
      "Avalie se CN⁻ é uma base forte (como EtO⁻) ou um nucleófilo forte pouco básico (cheque pKa do HCN ≈ 9,3).",
      "Verifique o papel do solvente polar aprótico (DMSO) sobre ânions nucleofílicos."
    ],
    "resolucao": "CN⁻ é excelente nucleófilo e base fraca (pKa do HCN = 9,31); em DMSO (polar aprótico), permanece pouco solvatado e reage com o brometo secundário via SN2, obedecendo a v = k[RX][CN⁻] e invertendo a configuração de (2R) para (2S) (McMurry-7, p. 362–371, 394; Solomons-10, Tab. 6.7, p. 279).",
    "fonte": {"tipo": "autoral", "referencia": "McMurry-7, p. 362–371, 394; Solomons-10, p. 279"},
    "revisao": "ia"
  },
  {
    "id": "organica-04-q02",
    "tipo": "multipla",
    "modulo": "organica-04-sn1-sn2-e1-e2",
    "enunciado": "Ao tratar separadamente os diastereoisômeros cis-1-bromo-4-terc-butilciclo-hexano e trans-1-bromo-4-terc-butilciclo-hexano com etóxido de sódio (EtONa) em etanol sob aquecimento, observa-se uma diferença drástica de velocidade na eliminação E2. Qual isômero reage rapidamente e por quê?",
    "alternativas": [
      {
        "texto": "O isômero trans reage muito mais rápido porque ambos os grupos ficam equatoriais, aproximando o bromo da base.",
        "correta": false,
        "porque": "Incorreta: quando o grupo terc-butila (valor-A ≈ 22,8 kJ mol⁻¹) trava a cadeira em posição equatorial, o isômero trans-1,4 mantém o bromo em posição equatorial, na qual nenhum hidrogênio vizinho C2/C6 está em relação anti-periplanar (180°) com a ligação C–Br."
      },
      {
        "texto": "O isômero cis reage muito mais rápido porque, com o volumoso grupo terc-butila travado em equatorial, o bromo ocupa obrigatoriamente a posição axial, alinhado de forma trans-diaxial (anti-periplanar) com os hidrogênios axiais de C2 e C6.",
        "correta": true,
        "porque": "Correta: no isômero cis-1,4, um substituinte está 'para cima' e o outro está em relação axial/equatorial oposta. Travado o terc-butil em equatorial (custo axial de 22,8 kJ mol⁻¹ impede inversão), o bromo no cis permanece axial, satisfazendo a geometria anti-periplanar (180°) exigida pelo estado de transição E2. No trans-1,4, o bromo é equatorial e a eliminação requereria inversão energética proibitiva."
      },
      {
        "texto": "Ambos reagem com a mesma velocidade porque a eliminação E2 passa por um carbocátion plano intermediário comum.",
        "correta": false,
        "porque": "Incorreta: a eliminação E2 é concertada (sem carbocátion intermediário) e depende estritamente do alinhamento anti-periplanar no reagente; a formação de carbocátion caracteriza os mecanismos unimoleculares SN1 e E1."
      },
      {
        "texto": "O isômero cis não sofre eliminação E2 e sofre apenas SN2 com inversão, pois hidrogênios axiais bloqueiam a aproximação do etóxido.",
        "correta": false,
        "porque": "Incorreta: em um carbono secundário com base forte alcóxido (EtO⁻) sob aquecimento e bromo axial, a eliminação E2 anti-periplanar é a via dominante e cinética favorável."
      }
    ],
    "dicas": [
      "Desenhe o anel com o grupo terc-butila fixo em posição equatorial em C4.",
      "Em C1, determine se a posição axial é cis ou trans em relação ao grupo terc-butila equatorial em C4."
    ],
    "resolucao": "Com o grupo terc-butila travando a conformação de cadeira em posição equatorial em C4, a posição axial em C1 está na mesma face (cis) ou na face oposta? Em C4 equatorial 'para baixo', C1 'para cima' é axial (relação trans? Atenção: C1 e C4 têm numeração par/ímpar: C1-acima axial e C4-abaixo axial são trans; logo, C1-acima axial e C4-acima equatorial são cis!). Portanto, no cis-1,4, com t-Bu equatorial, o Br é axial e possui dois Hβ trans-diaxiais para E2 rápida; no trans-1,4, ambos são equatoriais e o Br não tem H anti-periplanar (McMurry-7, Seção 11.9, p. 389–391; Solomons-10, Seção 7.6, p. 299).",
    "fonte": {"tipo": "autoral", "referencia": "McMurry-7, p. 389–391; Solomons-10, p. 299"},
    "revisao": "ia"
  }
]
```

---

## 6. Pontos que precisam de decisão do Gabriel (⚠️ rigor)
1. **Inclusão de $E1cB$ no Contrato 4:** **McMurry-7** (Seção 11.10, p. 391–393) introduz $E1cB$ junto a $E1$ para explicar eliminações em $\beta$-hidroxicetonas/ambientes biológicos. Mantemos $E1cB$ na Cena 6 como extensão conceitual ligada ao futuro Bloco IV (aldólica). **Recomendo aprovar.**
2. **Atenção ao cálculo geométrico *cis/trans*-1,4 no ciclo-hexano (Questão 2):** verificar na construção do modelo 3D que `C1-acima (axial)` e `C4-acima (equatorial)` definem o isômero *cis*-1,4, garantindo coerência total entre cena 3D e questões. **Recomendo validar em teste Vitest.**

## 7. Custo planejado
≈ 1,2 de um módulo médio (palco 3D com 3 modos mecanísticos — inversão de Walden $S_N2$, carbocátion $S_N1$ e eliminação *trans*-diaxial $E2$ em ciclo-hexano — mais gráfico de $\Delta G^\ddagger$ e barras logarítmicas de nucleofilicidade/solvente).
