# Dossiê de Conferência Bibliográfica e Visual — Módulos 8b e 11 a 16 (Química Inorgânica)

> **Gerado em:** 14/12/2026 (Antigravity)  
> **Objetivo:** Resolver todas as conferências prioritárias e detalhes abertos de `DIARIO.md`, `PONTO_DE_PARADA.md` e `docs/revisoes/*.md` nos módulos **8b, 11, 12, 13, 14a, 14b, 15 e 16**, por inspeção visual direta das páginas impressas dos PDFs e cruzamento entre *Miessler 5ª ed.*, *Housecroft & Sharpe 2ª ed.*, *Cotton & Wilkinson 3ª ed.*, *Atkins & de Paula 8ª ed.* e *Lehninger 7ª ed.*  
> **Escopo:** Documento pronto para aval do Gabriel e aplicação em lote único pelo Claude Code em `src/` antes de virar `estado: disponivel`.

---

## Resumo executivo (vereditos rápidos por módulo)

| Módulo | Item prioritário | Veredito científico | Ação recomendada no código (`src/`) |
|---|---|---|---|
| **M8b** (`blocos-s-e-p-b`) | `"3,7 Å"` do $\text{C}_{60}$ em Miessler p. 274 | **Resolvido na imagem do PDF:** aparece na abertura da seção **Endofulerenos** (*Miessler* p. 274) e refere-se ao **diâmetro livre da cavidade interna** ($\sim 3{,}7\text{ Å}$), enquanto o diâmetro núcleo-a-núcleo da gaiola é $\sim 7{,}1\text{ Å}$ ($710\text{ pm}$). | Explicitar no texto/JSON: *"cavidade interna livre de $3{,}7\text{ Å}$ de diâmetro (gaiola núcleo-a-núcleo de $\sim 7{,}1\text{ Å}$)"* + adicionar `He` em `elementos` no frontmatter. |
| **M11** (`espectroscopia-e-magnetismo`) | Matriz $2\times 2$ Tanabe–Sugano ($d^2/d^8$) e $\nu_2/B = 21{,}5$ vs $22{,}47$ | **Matriz 100% exata!** Reproduz ao décimo **11 dos 12 números** da tabela da Fig. 11.14 (*Miessler* p. 419). O `21,5` impresso em $\Delta_o/B = 10$ é **erro tipográfico do livro** por `22,5` ($\sqrt{505} = 22{,}472$). | **Manter a matriz secular exata** (`[[-6Dq, 4Dq], [4Dq, 15B]]`), documentar na nota/teste a errata `21,5` $\to$ `22,5` ($\sqrt{505} = 22{,}47$) da Fig. 11.14 do Miessler e harmonizar $\varepsilon_{d\text{–}d}$. |
| **M12** (`equilibrio-em-complexos`) | 3 nuances de redação do relatório de revisão | **Aprovado com 3 microajustes textuais:** separar fatores gerais de *Cotton* p. 649 do caso neutro $\text{NH}_3$; tratar $K_5$ anômalo do $\text{Cu}^{2+}$ como correlação com Jahn–Teller (*Miessler* p. 385); lapidar definição de criptando. | Aplicar os 3 ajustes de fraseado em `equilibrio-em-complexos.mdx` e no glossário (`efeito-macrociclico`). |
| **M13** (`mecanismos-de-reacao`) | Cena Eigen–Wilkins, Q5 de Taube e OCR da p. 454 | **Conferido no PDF e em Housecroft:** p. 454 imprime **"orbitais $\pi$ ou $p$"**; patamares do Problema 12.7 (*Miessler* p. 463) caracterizam **$I_d$** (não $D$ limitante puro); Q5 mistura dois experimentos distintos de Taube. | Rotular a conclusão da cena Eigen–Wilkins como **ativação dissociativa ($I_d$)** e separar na Q5/MDX a troca simétrica com $^{51}\text{Cr}$ (*Miessler* p. 455) da redução clássica de $[\text{Co(NH}_3)_5\text{Cl}]^{2+}$ por $\text{Cr}^{2+}$ (*Housecroft* p. 777–778). |
| **M14a / M14b** (`bloco-d-e-organometalica` e `catalise-organometalica`) | Ferroceno (Fig. 13.28), unidade `"nm"` (Tab. 13.3) e contagens calculadas | **Confirmado nas imagens das p. 485, 495 e 496:** Fig. 13.28 mostra $e_{2g}(d_{xy}, d_{x^2-y^2}) < a_{1g}(d_{z^2}) < e_{1g}^*(d_{xz}, d_{yz})$ com nota XVIII sobre a inversão em DFT; Tab. 13.3 imprime `"nm"` por erro editorial no lugar de **Å** (*Organometallics* 2010). | **Manter** a ordem orbital do ferroceno e a unidade corrigida **Å** (com nota da errata), corrigir a aritmética da alternativa 4 na Q5 do 14a e adicionar nota de transparência sobre NC/EO calculados no 14b. |
| **M15** (`lantanideos-e-actinideos`) | Q5 ($\text{Eu}^{3+}$ vs $\text{Ce}^{3+}$), blindagem $4f$ e detalhes abertos | **Q5 requer correção:** *Housecroft* p. 745 atribui bandas largas $4f\text{–}5d$ (como $\text{Ce}^{3+}$), enquanto em complexos de $\text{Eu}^{3+}$ com ligantes orgânicos a absorção UV intensa é do ligante (**efeito antena**) ou **LMCT** (*Cotton* p. 1061). | Reformular Q5 (usar $\text{Ce}^{3+}$ para $4f\text{–}5d$ larga ou efeito antena/LMCT para $\text{Eu}^{3+}$), ajustar título da Cena 4 e corrigir errata `"Lu"` $\to$ `"Yb"` e interseção dos conjuntos de orbitais $f$ (3 orbitais em comum). |
| **M16** (`bioinorganica`) | Estado do $\text{Fe}$ na oxi-Hb e curvas de Hill ilustrativas | **Fontes cruzadas (*Cotton* p. 870–871, *Housecroft* p. 839 e *Lehninger 7e* p. 162–167):** Cotton 3ª ed. descreve apenas $\text{Fe(II)}$ passando a *low-spin* ($e_g$ vazios) sem atribuir superóxido; Housecroft adota $\text{Fe(III)} + \text{O}_2^-$ acoplados antiferromagneticamente ($\nu_{\text{O–O}} = 1107\text{ cm}^{-1}$); Lehninger sintetiza como polarização parcial $\text{Fe}^{\delta+}\text{–O}_2^{\delta-}$ estabilizada pela His distal E7. | Corrigir a citação de Cotton p. 871 e **substituir as curvas de Hill "ilustrativas" pelos parâmetros fisiológicos reais** documentados em *Lehninger 7ª ed.* (Cap. 5, p. 162, 166–167) e *Cotton* (Fig. 25-E-2, p. 870). |

---

## 1. Módulo 8b — `blocos-s-e-p-b`

### 1.1. Inspeção visual de *Miessler* p. 274 (PDF p. 289) — O `"3,7 Å"` do $\text{C}_{60}$
Na imagem da página impressa 274, a frase ocorre exatamente na primeira linha da subseção **`Endofulerenos⁴⁸`**:
> *"O diâmetro de $\text{C}_{60}$ é 3,7 A. Os endofulerenos apresentam átomos ou moléculas presos (ou encapsulados) em seu interior, incluindo íons metálicos, gases nobres, átomos de nitrogênio e gás hidrogênio. Uma notável realização sintética foi a síntese de $\text{H}_2\text{O@C}_{60}$..."*

- **Significado físico exato:** os comprimentos de ligação $\text{C–C}$ na mesma página (nota XVI, p. 274: $139{,}1\text{ pm}$ na fusão 6–6 e $145{,}5\text{ pm}$ na fusão 5–6; *Housecroft 2e* Fig. 13.5, p. 349) determinam geometricamente um **diâmetro núcleo-a-núcleo da gaiola icosaédrica ($I_h$) de $\approx 7{,}1\text{ Å}$ ($710\text{ pm}$)**. Subtraindo duas vezes o raio de van der Waals do carbono ($2 \times 1{,}70\text{ Å} = 3{,}4\text{ Å}$), obtém-se exatamente **$7{,}1 - 3{,}4 = 3{,}7\text{ Å}$ para o diâmetro livre da cavidade interna** disponível para encapsular $\text{H}_2\text{O}$, $\text{He}$ ou íons metálicos nos endofulerenos ($\text{M@C}_{60}$). A tradução brasileira omitiu o qualificativo *"interno / da cavidade"*.
- **Correção recomendada (`src/data/alotropia-carbono.json` e `blocos-s-e-p-b.mdx`):** especificar **"cavidade interna livre de $3{,}7\text{ Å}$ de diâmetro (diâmetro núcleo-a-núcleo da gaiola $\approx 7{,}1\text{ Å}$)"**, citando *Miessler 5ª ed.*, Seção 8.4 (Endofulerenos), p. 274 e *Housecroft & Sharpe 2ª ed.*, Seção 13.4, p. 348–349.

### 1.2. Demais ajustes pontuais do relatório de revisão (`docs/revisoes/blocos-s-e-p-b-revisao.md`)
1. **Frontmatter de `blocos-s-e-p-b.mdx`:** incluir `"He"` no array `elementos` (o hélio é abordado na Cena 6 sobre gases nobres).
2. **Glossário (`catenacao` e `inter-halogenio`):**
   - `catenacao`: *Housecroft & Sharpe 2ª ed.*, Seção 13.1 / Cap. 14–16, p. 343 e 465 (comparação $\text{C–C} \gg \text{Si–Si}$ e cadeias/anéis homonucleares de $\text{S}_n$).
   - `inter-halogenio`: *Housecroft & Sharpe 2ª ed.*, Seção 17.8 (*Interhalogen compounds*), p. 500–504 ($XY, XY_3, XY_5, XY_7$, todos diamagnéticos com $n$ ímpar).

---

## 2. Módulo 11 — `espectroscopia-e-magnetismo`

### 2.1. Prova algébrica e inspeção visual da Figura 11.14 (*Miessler* p. 419, PDF p. 434)
A matriz secular $2\times 2$ de interação de configuração entre $^3T_{1g}(F)$ e $^3T_{1g}(P)$ (relativa ao baricentro de $^3F$, com $\Delta_o = 10Dq$) deduzida por Tanabe & Sugano (*J. Phys. Soc. Jpn.* **1954**, *9*, 753):

$$H(^3T_{1g},\ d^2) = \begin{pmatrix} -6Dq & 4Dq \\ 4Dq & 15B \end{pmatrix}, \qquad H(^3T_{1g},\ d^8) = \begin{pmatrix} +6Dq & 4Dq \\ 4Dq & 15B \end{pmatrix}$$

(com $E[^3T_{2g}(F)] = +2Dq$ e $E[^3A_{2g}(F)] = +12Dq$ em $d^2$; sinais de $Dq$ invertidos em $d^8$, onde o fundamental é $^3A_{2g}(F) = -12Dq$) foi confrontada contra todos os valores impressos na tabela da **Figura 11.14** (*Miessler* p. 419, verificada na imagem original):

| $\Delta_o / B$ | $\nu_1 / B$ (Matriz exata) | $\nu_1 / B$ (Miessler p. 419) | $\nu_2[^3T_{1g}(P)] / B$ (Matriz exata) | $\nu_2 / B$ (Miessler p. 419) | $\nu_2 / \nu_1$ (Matriz) | $\nu_2 / \nu_1$ (Miessler) |
|---:|---:|---:|---:|---:|---:|---:|
| **0** | `0,00` | `0` | `15,00` | `15` | — | — |
| **10** | **`8,74`** | **`8,74`** | **`22,47`** ($\sqrt{505}$) | **`21,5`** *(errata)* | `2,57` | `2,46` |
| **20** | **`18,19`** | **`18,2`** | **`31,38`** | **`31,4`** | **`1,73`** | **`1,73`** |
| **30** | **`27,90`** | **`27,9`** | **`40,80`** | **`40,8`** | **`1,46`** | **`1,46`** |
| **40** | **`37,72`** | **`37,7`** | **`50,45`** | **`50,4`** | **`1,34`** | **`1,34`** |
| **50** | **`47,60`** | **`47,6`** | **`60,21`** | **`60,2`** | **`1,26`** | **`1,26`** |

- **Conclusão definitiva:** para $\Delta_o/B = 10$ ($Dq/B = 1$), os autovalores de $\begin{psmallmatrix}-6 & 4\\ 4 & 15\end{psmallmatrix}$ são $E = \frac{9 \pm \sqrt{505}}{2}B$, fornecendo $E_0 = -6{,}7361B$, $\nu_1/B = 2 - E_0 = \mathbf{8{,}7361}$ (`8,74` no Miessler!) e $\nu_2/B = E_+ - E_0 = \sqrt{505} = \mathbf{22{,}4722} \approx \mathbf{22{,}5}$. O valor `21,5` na linha $\Delta_o/B = 10$ do Miessler é um **erro tipográfico de um dígito (`22,5` $\to$ `21,5`)** na tabela original do livro (do qual resultou `21,5 / 8,74 = 2,46`). Em todos os demais pontos ($\Delta_o/B = 0, 20, 30, 40, 50$), a matriz secular de `src/lib/quimica/tanabe-sugano.ts` coincide **exatamente** com o livro, além de prever o cruzamento $^3A_{2g}(F) \times {}^3T_{1g}(P)$ em $\Delta_o/B = 13{,}5$.
- **Ação:** **aprovar `src/lib/quimica/tanabe-sugano.ts` sem alterar a álgebra**; apenas registrar a errata de *Miessler* Fig. 11.14 p. 419 (`21,5` impresso vs $\sqrt{505} = 22{,}47$ exato) em comentário de código/nota de fonte.

### 2.2. Detalhes abertos do relatório de revisão (`docs/arquivo/revisoes/espectroscopia-e-magnetismo.md`)
1. **Faixas de $\varepsilon$ para transições $d\text{–}d$ octaédricas permitidas por spin:** harmonizar texto e JSON citando a faixa típica **$1\text{–}50\text{ L mol}^{-1}\text{ cm}^{-1}$** (podendo estender-se até $\sim 100\text{ L mol}^{-1}\text{ cm}^{-1}$ quando há forte acoplamento vibrônico ou ausência de centro de inversão; *Miessler 5ª ed.*, Tab. 11.8, p. 422; *Housecroft & Sharpe 2ª ed.*, Tab. 20.6, p. 585).
2. **Separação $15B$ entre $^3F$ e $^3P$:** citação confirmada em *Cotton & Wilkinson 3ª ed.*, Seção 20-8, **p. 605** (`PAGINA PDF 629`: $(E_P - E_F) = 15B$) e na ordenada $\Delta_o/B = 0$ da Fig. 11.14 de *Miessler* **p. 419** ($\nu_2/B = 15$).

---

## 3. Módulo 12 — `equilibrio-em-complexos`

Verificados os 3 apontamentos de redação de `docs/arquivo/revisoes/equilibrio-em-complexos.md` — módulo **pronto para aprovação** após estes microajustes em `equilibrio-em-complexos.mdx` e `glossario.json`:
1. **Tendência decrescente $K_1 > K_2 > \dots > K_n$:** apresentar primeiro a explicação estatística e estérica aplicável a ligantes neutros como $\text{NH}_3$ na série $[\text{Cu(NH}_3)_n(\text{H}_2\text{O})_{6-n}]^{2+}$, mencionando o fator coulômbico (*Cotton & Wilkinson 3ª ed.*, p. 649) explicitamente como fator adicional **quando o ligante é aniônico**.
2. **Queda acentuada de $K_5$ e $K_6$ no $\text{Cu(II)}$:** ajustar a frase para refletir a cautela de *Miessler 5ª ed.*, p. 385: a dificuldade de adicionar o 5º e o 6º $\text{NH}_3$ axial está **intimamente associada** à distorção de Jahn–Teller em $d^9$ (embora a relação exata de causa e efeito entre enfraquecimento axial e preferência estérica seja sutil).
3. **Glossário (`efeito-macrociclico` / criptandos):** substituir *"pré-organizada sem cavidade aberta"* por **"cavidade tridimensional encapsulante (bicíclica ou policíclica, como nos criptandos), que envolve o cátion em três dimensões e eleva ainda mais a pré-organização frente ao anel macrocíclico"** (*Housecroft & Sharpe 2ª ed.*, Seção 7.9 / 11.7, p. 209 e 304).

---

## 4. Módulo 13 — `mecanismos-de-reacao`

### 4.1. Inspeção visual de *Miessler* p. 454 (PDF p. 469) — Dúvida de OCR `"orbitais p ou p"`
Na imagem da página impressa 454 (Seção 12.8.1, 2º parágrafo, linha 5), lê-se nitidamente:
> *"Os ligantes com **orbitais $\pi$ ou $p$** que podem ser usados na ligação fornecem boas vias para o tunelamento. Ligantes como o $\text{NH}_3$, sem pares extras não ligantes e baixos caracteres orbitais antiligantes, não fornecem vias de tunelamento."*

O OCR havia convertido a letra grega $\pi$ em `p`. Nenhuma dúvida conceitual pendente.

### 4.2. Cena Eigen–Wilkins (`Problema 12.7`, *Miessler* p. 463) — Classificação $I_d$ vs $D$
- Os patamares limitantes de pseudo-primeira ordem para entrada em $[\text{Ni(DMSO)}_6]^{2+}$ ($5{,}0\times 10^3\text{ s}^{-1}$, $12{,}0\times 10^3\text{ s}^{-1}$ e $\approx 1\times 10^3\text{ s}^{-1}$, variarando por um fator $\sim 12$, todos abaixo mas da mesma ordem da troca de solvente DMSO $\sim 30\times 10^3\text{ s}^{-1}$) são o diagnóstico clássico do mecanismo de **intercâmbio dissociativo ($I_d$)** via pré-equilíbrio de par externo (Eigen–Wilkins, $k_{\text{obs}} = \frac{k K_E [\text{X}]}{1 + K_E [\text{X}]}$), onde a saída do solvente domina a barreira, mas a identidade do nucleófilo na esfera externa ainda modula moderadamente $k$ (variação de 1 ordem de grandeza, e não independência estrita de um intermediário $D$ livre de vida longa).
- **Correção recomendada (`mecanismos-de-reacao.mdx` e dados da cena):** manter o gráfico e os dados numéricos do Problema 12.7 (*Miessler* p. 463), mas rotular a conclusão mecanística como **ativação dissociativa / intercâmbio dissociativo ($I_d$)** no pré-equilíbrio de Eigen–Wilkins, reservando $D$ limitante para sistemas com intermediário pentacoordenado comprovadamente seletivo (como $[\text{Co(CN)}_5(\text{H}_2\text{O})]^{2-}$, *Miessler* Seção 12.4, p. 441–443).

### 4.3. Q5 e texto de Esfera Interna de Taube — Separação dos dois experimentos clássicos
O relatório de revisão identificou corretamente que não se deve fundir os dois experimentos:
1. **Experimento clássico de Taube (1953) — redução heterometálica (*Housecroft & Sharpe 2ª ed.*, Seção 25.5, Eq. 25.49–25.51, p. 777–778; *Miessler* p. 455):**
   $$[\text{Co}^{\text{III}}(\text{NH}_3)_5\text{Cl}]^{2+} \text{ (inerte, } d^6\text{ LS)} + [\text{Cr}^{\text{II}}(\text{H}_2\text{O})_6]^{2+} \text{ (lábil, } d^4\text{ HS)} \xrightarrow{\text{H}^+,\ \text{H}_2\text{O}} [\text{Co}^{\text{II}}(\text{H}_2\text{O})_6]^{2+} + [\text{Cr}^{\text{III}}(\text{H}_2\text{O})_5\text{Cl}]^{2+} + 5\,\text{NH}_4^+$$
   **Prova experimental:** adicionando $^{36}\text{Cl}^-$ livre (ou cloreto marcado) à solução durante a reação, **nenhum** $^{36}\text{Cl}^-$ livre é incorporado ao produto inerte $[\text{Cr}^{\text{III}}(\text{H}_2\text{O})_5\text{Cl}]^{2+}$ — todo o $\text{Cl}^-$ vem diretamente do oxidante $[\text{Co(NH}_3)_5\text{Cl}]^{2+}$ através do intermediário em ponte $[(\text{NH}_3)_5\text{Co}(\mu\text{-Cl})\text{Cr}(\text{H}_2\text{O})_5]^{4+}$.
2. **Experimento de autotroca homometálica com $^{51}\text{Cr}$ (*Miessler 5ª ed.*, p. 455):**
   $$[^{51}\text{Cr}^{\text{II}}(\text{H}_2\text{O})_6]^{2+} + [\text{Cr}^{\text{III}}(\text{H}_2\text{O})_5\text{Cl}]^{2+} \longrightarrow [\text{Cr}^{\text{II}}(\text{H}_2\text{O})_6]^{2+} + [^{51}\text{Cr}^{\text{III}}(\text{H}_2\text{O})_5\text{Cl}]^{2+}$$
   Aqui o traçador radioativo é o metal ($^{51}\text{Cr}$), demonstrando transferência simultânea de elétron e cloreto entre centros de cromo.
- **Ação na Q5 (`mecanismos-de-reacao-questoes.json`):** ancorar a Q5 integralmente no **experimento clássico $[\text{Co(NH}_3)_5\text{Cl}]^{2+} + [\text{Cr(H}_2\text{O})_6]^{2+}$ na presença de $^{*}\text{Cl}^-$ livre em solução** (*Housecroft* p. 777–778), perguntando o que a ausência de $^{*}\text{Cl}^-$ no produto inerte $[\text{Cr(H}_2\text{O})_5\text{Cl}]^{2+}$ comprova (formação obrigatória da ponte $\text{Co–Cl–Cr}$ sem passagem por $\text{Cl}^-$ livre).
- **Contraste explícito no MDX:** reforçar em 1 frase a distinção entre **influência *trans*** (efeito termodinâmico no estado fundamental: alongamento da ligação *trans*) e **efeito *trans*** (efeito cinético na velocidade de substituição quadrado-planar, governado conjuntamente pela desestabilização do estado fundamental e estabilização $\pi$ do estado de transição bipiramidal trigonal, *Miessler* Seção 12.7, p. 448–452).

---

## 5. Módulos 14a e 14b — `bloco-d-e-organometalica` e `catalise-organometalica`

### 5.1. Inspeção visual da Figura 13.28 e Nota XVIII (*Miessler* p. 495–496, PDF p. 510–511) — Ferroceno
Na imagem da página 496 (**Figura 13.28** — *Níveis de energia dos orbitais moleculares do ferroceno*), o quadro destacado de fronteira mostra inequivocamente, de baixo para cima:
1. **$d_{xy},\ d_{x^2-y^2}$ ($e_{2g}$):** par degenerado ocupado ($\uparrow\downarrow\ \uparrow\downarrow$, $4\text{ e}^-$), fracamente ligante;
2. **$d_{z^2}$ ($a_{1g}$):** orbital ocupado ($\uparrow\downarrow$, $2\text{ e}^-$, HOMO no diagrama), essencialmente não ligante (o cone nodal aponta para os lóbulos dos anéis $\text{Cp}$);
3. **$d_{yz},\ d_{xz}$ ($e_{1g}^*$, rótulo `2`):** par degenerado vazio (LUMO), antiligante.

Na página 495, a **nota de rodapé XVIII** explicita que a espectroscopia fotoelétrica UV apoia $e_{2g} < a_{1g}$ ($d_{z^2}$ ligeiramente acima de $d_{xy}, d_{x^2-y^2}$), enquanto cálculos teóricos modernos (Xu, Xie, Feng & Schaefer III, *J. Phys. Chem. A* **2003**, *107*, 2716) invertem os dois níveis ocupados ($a_{1g} < e_{2g}$), mantendo em ambos os casos $(e_{2g})^4(a_{1g})^2$ diamagnético ($18\text{ e}^-$) e $e_{1g}^*$ vazio. *(Observação: na penúltima linha do corpo do texto da p. 495 há um typo tipográfico `"d_xy e d_yz, estão vacantes"`, desmentido pela própria Fig. 13.28 da página seguinte, onde consta corretamente `d_yz d_xz`.)*
- **Veredito:** diagrama e texto do M14a **100% corretos e confirmados**.

### 5.2. Inspeção visual da Tabela 13.3 (*Miessler* p. 485, PDF p. 500) — Unidade `"nm"` vs `Å`
Na imagem da p. 485, a **Tabela 13.3** (*Complexos de CO, CS, CSe e CTe*, dados de Y. Mutoh et al., *Organometallics* **2010**, *29*, 519) imprime no cabeçalho `Distância Ru—C, nm` com os valores `1,829`, `1,793`, `1,766` e `1,748`.
- Como comprimentos de ligação $\text{Ru–CO}$ cristalográficos em *Organometallics* são reportados em **Å** ($1{,}829\text{ Å} = 182{,}9\text{ pm} = 0{,}1829\text{ nm}$; $1{,}829\text{ nm}$ equivaleria a absurdos $18{,}29\text{ Å}$), trata-se comprovadamente de **erro editorial da edição impressa** ao substituir `Å` por `nm` sem converter o fator $10$.
- **Veredito:** **manter `Å` (ou `pm`) no Chem Livre**, preservando a nota da errata no comentário/fonte.

### 5.3. Ajustes cirúrgicos pendentes em M14a e M14b (`docs/arquivo/revisoes/bloco-d-e-organometalica.md` e `catalise-organometalica.md`)
1. **Q5 do M14a (`bloco-d-e-organometalica-questoes.json`, alternativa 4):** corrigir a soma aritmética do distrator para que a conta interna da alternativa seja matematicamente consistente (evitando falso erro aritmético no texto do distrator).
2. **Contagens eletrônicas calculadas ($\text{Co}_2(\text{CO})_8 = 18\text{ e}^-$/Co, $\text{CpNi(NO)} = 18\text{ e}^-$, $\text{RhCl(PPh}_3)_2 = 14\text{ e}^-$):** valores **quimicamente exatos** tanto pelo método neutro (A) quanto pelo método iônico (B). No **M14b** (ciclos de Wilkinson e Wacker, *Miessler* Figs. 14.7 e 14.12, p. 524 e 530), o livro imprime nas caixas a **contagem total de elétrons de valência** ($16\text{ e}^- \leftrightarrow 14\text{ e}^- \leftrightarrow 16\text{ e}^- \leftrightarrow 18\text{ e}^-$), enquanto número de coordenação ($\text{NC}$) e estado de oxidação formal ($\text{EO}$) em cada etapa são **deduzidos pelas regras de contagem do Cap. 13** (*Miessler* Tab. 13.1, p. 477) — manter os valores no simulador do ciclo (são exatos e altamente didáticos: adição oxidativa $\Delta\text{EO} = +2, \Delta\text{NC} = +2$; eliminação redutiva $\Delta\text{EO} = -2, \Delta\text{NC} = -2$), adicionando apenas 1 linha no mapa de fontes/nota metodológica distinguindo dado impresso na figura vs contagem formal derivada pela Tab. 13.1.

---

## 6. Módulo 15 — `lantanideos-e-actinideos`

### 6.1. Q5 — Espectroscopia de $\text{Ln}^{3+}$: bandas finas $f\text{–}f$ vs bandas largas ($4f\text{–}5d$, LMCT e efeito antena)
Conferido diretamente em *Housecroft & Sharpe 2ª ed.* (**p. 745–746**, `PDF p. 782–783`) e *Cotton & Wilkinson 3ª ed.* (**p. 1060–1061**, `PDF p. 1084–1085`):
- **Transições $4f\text{–}4f$:** proibidas por Laporte ($\Delta l = 0$) e blindadas pelas subcamadas preenchidas $5s^2 5p^6$ $\Rightarrow$ bandas **extremamente estreitas ("line-like", desdobramento de campo ligante $\sim 100\text{ cm}^{-1}$)**, de baixa absortividade molar ($\varepsilon \sim 0{,}1\text{–}10\text{ L mol}^{-1}\text{ cm}^{-1}$) e posições quase invariantes com o ligante.
- **Transições $4f\text{–}5d$ (*Housecroft* p. 745):** permitidas por Laporte ($\Delta l = \pm 1$) e envolvendo o orbital $5d$ não blindado $\Rightarrow$ **bandas largas, intensas e sensíveis ao ambiente ligante**, típicas de íons com configuração $4f^{n-1}5d^1$ acessível no UV próximo, especialmente **$\text{Ce}^{3+}$ ($4f^1 \to 5d^1$)** e íons divalentes como **$\text{Eu}^{2+}$ ($4f^7 \to 4f^6 5d^1$)**.
- **Em complexos de $\text{Eu}^{3+}$ ($4f^6$, fácil redução a $\text{Eu}^{2+}$):** a banda larga intensa no UV observada com ligantes redutores ou cromóforos orgânicos ($\beta$-dicetonatos, bipiridinas) decorre de **transferência de carga ligante $\to$ metal (LMCT, *Cotton* p. 1061)** ou de absorção $\pi \to \pi^*$ centrada no ligante seguida de transferência intramolecular de energia ao nível emissor $^5D_0$ do $\text{Eu}^{3+}$ (**sensibilização / efeito antena**, que contorna a proibição de Laporte na excitação direta das linhas vermelhas finas $4f\text{–}4f$, *Housecroft* p. 746).
- **Correção recomendada para a Q5 (`lantanideos-e-actinideos-questoes.json`):** trocar o íon do enunciado para **$\text{Ce}^{3+}$ (ou $\text{Eu}^{2+}$)** se a alternativa correta cobrar **transição $4f \to 5d$ permitida por Laporte e sensível ao campo ligante** (*Housecroft* p. 745), **OU** manter $\text{Eu}^{3+}$ especificando que a banda larga no UV provém de **LMCT / absorção do ligante cromóforo** enquanto a emissão vermelha estreita provém das transições internas $4f\text{–}4f$ blindadas (*Cotton* p. 1061; *Housecroft* p. 746). *(Recomendação: usar o contraste direto $\text{Ce}^{3+}$ [$4f\text{–}5d$ larga] vs $\text{Eu}^{3+}/\text{Nd}^{3+}$ [$4f\text{–}4f$ estreitas], 100% respaldado por Housecroft Worked Example 24.1, p. 745.)*

### 6.2. Esquema de blindagem $4f$ e demais itens de `docs/arquivo/revisoes/lantanideos-e-actinideos.md`
1. **Figura esquemática da extensão radial ($4f$ interna a $5s^2 5p^6$) e Título da Cena 4:** manter o diagrama SVG esquemático qualitativo, mas rotular claramente no subtítulo/legenda **"Perfil radial esquemático: máximo de densidade $4f$ interno às subcamadas preenchidas $5s^2$ e $5p^6$"** (evitando sugerir plot numérico Hartree–Fock exato) e alinhar o título da Cena 4 ao conteúdo efetivo da cena.
2. **Interseção entre o conjunto geral e o conjunto cúbico de orbitais $f$ (*Housecroft 2e* Fig. 24.1 / *Miessler* Fig. 2.13, p. 33):** os dois conjuntos de 7 orbitais $f$ compartilham **3 orbitais idênticos** ($f_{z^3}$, $f_{xyz}$ e $f_{z(x^2-y^2)}$; diferem nos outros 4: $f_{xz^2}, f_{yz^2}, f_{x(x^2-3y^2)}, f_{y(3x^2-y^2)}$ no conjunto geral vs $f_{x^3}, f_{y^3}, f_{x(z^2-y^2)}, f_{y(z^2-x^2)}$ no cúbico). Corrigir no texto onde dizia número diferente.
3. **Errata de *Housecroft 2e* p. 749 e configuração do Laurêncio (`Lr`, $Z = 103$):**
   - Em *Housecroft* p. 749, registrar a errata conhecida onde o livro imprime `"Lu"` em vez de `"Yb"` para o íon divalente $4f^{14}$ ($\text{Yb}^{2+}$ é $4f^{14}$; $\text{Lu}$ só exibe $+3$).
   - Para `Lr`, adotar **`[Rn] 5f¹⁴ 7s² 7p¹`** (estado fundamental moderno confirmado experimentalmente por espectroscopia de ionização e listado no *CRC Handbook* / IUPAC, devido à estabilização relativística do orbital $7p_{1/2}$), mencionando em nota que livros-texto mais antigos (*Housecroft 2e* Tab. 24.1, p. 742) listavam `[Rn] 5f¹⁴ 6d¹ 7s²`.
4. **Páginas confirmadas para citações:**
   - *Housecroft & Sharpe 2ª ed.*: nomenclatura lantanoides/terras-raras (**p. 741**), espectros e magnetismo com acoplamento spin-órbita $g_J\sqrt{J(J+1)}$ (**Tab. 24.3 e Worked Example 24.2, p. 745–746**).
   - *Cotton & Wilkinson 3ª ed.*: contração lantanídica, blindagem ($\sim 100\text{ cm}^{-1}$) e anomalias magnéticas de $\text{Sm}^{3+}$ e $\text{Eu}^{3+}$ por estados $J$ excitados termicamente povoados a $300\text{ K}$ (**p. 1058–1061**, `PDF p. 1082–1085`).

---

## 7. Módulo 16 — `bioinorganica`

### 7.1. Estado eletrônico do ferro na oxi-hemoglobina — Cruzamento das 3 fontes do acervo
A conferência textual completa de *Cotton & Wilkinson 3ª ed.* (**p. 870–871**, `PDF p. 894–895`), *Housecroft & Sharpe 2ª ed.* (**p. 838–839**, `PDF p. 876`) e *Lehninger 7ª ed.* (**Cap. 5, p. 159, 162–163**, `SECAO 181 e 184`) esclarece exatamente como cada obra trata o aduto $\text{Fe–O}_2$:

1. ***Cotton & Wilkinson 3ª ed.* (1972, p. 871, citando Perutz 1970):**
   > *"Deoxyhemoglobin contains iron(II) in a high-spin state. With two electrons occupying $e_g$ orbitals, the bonding radius of the iron is so large that it cannot fit into the plane... It therefore lies some $0{,}7\text{–}0{,}8\text{ Å}$ out of that plane... When an oxygen molecule is bound, in the position opposite to this histidine **the iron atom goes into a low-spin state; the $e_g$ orbitals are then empty** and the radius of the iron decreases so much that it now fits into the plane of the porphyrin system."*
   - **Achado crítico:** Cotton & Wilkinson 3ª ed. descreve apenas a transição de *high-spin* para *low-spin* esvaziando os orbitais $e_g$ (e o consequente movimento do $\text{Fe}$ para o plano da porfirina, gatilho mecânico $T \to R$ de Perutz), **sem discutir nem atribuir transferência formal de carga a superóxido**. Logo, o texto do M16 não deve afirmar que Cotton p. 870–871 "defende $\text{Fe(II)–O}_2$ neutro em oposição ao modelo de superóxido", e sim citar Cotton p. 871 para o **gatilho estrutural de Perutz (encolhimento do raio iônico ao esvaziar $e_g$ e entrada no plano do hemo)**.
2. ***Housecroft & Sharpe 2ª ed.* (Seção 28.3, p. 838–839):**
   - Apresenta a evidência vibracional decisiva: $\nu(\text{O–O}) = 1560\text{ cm}^{-1}$ no $\text{O}_2$ livre, $1140\text{ cm}^{-1}$ no superóxido $[\text{O}_2]^-$, $800\text{ cm}^{-1}$ no peróxido $[\text{O}_2]^{2-}$, $1159\text{ cm}^{-1}$ na porfirina *picket-fence* de Collman ($\angle\text{Fe–O–O} = 136^\circ$) e **$1107\text{ cm}^{-1}$ na oxi-Hb ($1103\text{ cm}^{-1}$ na oxi-Mb)**.
   - Formula explicitamente o aduto como **$\text{Fe(III)}$ de baixo spin ($d^5$, $S = 1/2$) coordenado de modo angular (*end-on bent*) ao ânion radical superóxido $[\text{O}_2]^-$ ($S = 1/2$)**, cujo **acoplamento antiferromagnético** explica o diamagnetismo observado ($S_{\text{total}} = 0$).
3. ***Lehninger 7ª ed.* (Seção 5.1, p. 159 e 162–163):**
   - Integra a visão bioquímica: ao ligar-se angularmente ($\text{Fe–O}_2$), ocorre **oxidação parcial do $\text{Fe}$ e acúmulo de carga negativa parcial sobre o $\text{O}_2$ coordenado**, estabilizada por **ligação de hidrogênio com a Histidina distal (His E7 / $\text{His}^{64}$)**. A bolsa proteica hidrofóbica impede que esse caráter $\text{Fe(III)–O}_2^-$ sofra dimerização $\mu$-oxo ou dissociação irreversível de $\text{O}_2^-$ (que geraria metemoglobina $\text{Fe(III)}$ inativa), permitindo que o $\text{O}_2$ seja liberado reversivelmente como $\text{O}_2$ neutro nos tecidos!

- **Recomendação para o MDX e Q de Bioinorgânica:** apresentar essa síntese em 1 parágrafo coeso — **gatilho estrutural de spin/raio no plano da porfirina** (*Cotton & Wilkinson 3ª ed.*, p. 871) + **descrição eletrônica $\text{Fe(III)}$ baixo spin acoplado antiferromagneticamente a $\text{O}_2^-$ apoiada por $\nu(\text{O–O}) = 1107\text{ cm}^{-1}$** (*Housecroft & Sharpe 2ª ed.*, p. 838–839) + **estabilização por ligação de hidrogênio da His distal E7 e proteção hidrofóbica garantindo reversibilidade** (*Lehninger 7ª ed.*, Cap. 5, p. 159, 162–163).

### 7.2. Curvas de Hill e efeito Bohr — Substituir parâmetros "ilustrativos" por dados reais do acervo
Em vez de manter parâmetros fictícios com aviso de "curva ilustrativa", temos no acervo tanto **Cotton & Wilkinson 3ª ed.** (**Fig. 25-E-2, p. 870**: $n \approx 2{,}8$, curvas reais em $\text{pH } 7{,}6$ e $\text{pH } 6{,}8$, eixo $0\text{–}140\text{ mmHg}$) quanto **Lehninger 7ª ed.** (**Seção 5.1, Figs. 5-4b, 5-12, 5-14 e 5-16, p. 162, 166–167 e 171**, eixo em $\text{kPa}$, onde $1\text{ kPa} = 7{,}50\text{ mmHg}$).
- **Recomendação didática:** atualizar `src/data/bioinorganica*.json` (ou constantes do componente da curva de Hill) para os **parâmetros fisiológicos humanos reais** na equação de Hill $\theta = \frac{p\text{O}_2^{\,n_H}}{P_{50}^{\,n_H} + p\text{O}_2^{\,n_H}}$:
  - **Mioglobina ($\text{Mb}$):** $n_H = 1{,}0$, **$P_{50} = 0{,}26\text{ kPa}$ ($2{,}0\text{ mmHg}$)**;
  - **Hemoglobina — pulmões ($\text{pH } 7{,}6$):** $n_H = 2{,}8$, **$P_{50} = 2{,}9\text{ kPa}$ ($22\text{ mmHg}$)**;
  - **Hemoglobina — sangue arterial padrão ($\text{pH } 7{,}4$):** $n_H = 2{,}8$, **$P_{50} = 3{,}5\text{ kPa}$ ($26\text{ mmHg}$)**;
  - **Hemoglobina — tecido ativo / efeito Bohr ($\text{pH } 7{,}2$):** $n_H = 2{,}8$, **$P_{50} = 4{,}9\text{ kPa}$ ($37\text{ mmHg}$)** *(ou $\text{pH } 6{,}8$: $P_{50} \approx 6{,}4\text{ kPa} / 48\text{ mmHg}$, conforme Fig. 25-E-2 de Cotton p. 870)*;
  - **Marcadores verticais fisiológicos no gráfico (*Lehninger 7e* Fig. 5-12, p. 166):** $p\text{O}_2(\text{tecidos}) \approx 4{,}0\text{ kPa}$ ($30\text{ mmHg}$) e $p\text{O}_2(\text{pulmões}) \approx 13{,}3\text{ kPa}$ ($100\text{ mmHg}$).
- Isso remove qualquer necessidade de *disclaimer* "ilustrativo" e ancora o recurso interativo em duas fontes canônicas (*Lehninger 7ª ed.*, Cap. 5, p. 162–171; *Cotton & Wilkinson 3ª ed.*, Fig. 25-E-2, p. 870).

---

## Ordem sugerida para o Claude Code fechar a Trilha 1 numa única leva

1. Aplicar os ajustes de fontes/dados do **Dossiê 1** (`docs/revisoes/fontes-inorganica-modulos-1-3-4-6-7.md`) + os 3 itens visuais/UX gerais do `ROTEIRO_CONFERENCIA.md` (`pz` 2D no M4, anel pontilhado no M1 e decisões transversais).
2. Aplicar os ajustes cirúrgicos deste **Dossiê 2** nos módulos **8b, 11, 12, 13, 14a, 14b, 15 e 16**.
3. Rodar `npm test`, `npm run build` e `auditar-ux.mjs`; com o aval visual do Gabriel em `localhost:4321`, virar `estado: disponivel` nos 16 módulos da Trilha de Química Inorgânica.
