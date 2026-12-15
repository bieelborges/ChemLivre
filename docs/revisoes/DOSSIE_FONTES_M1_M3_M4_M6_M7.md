# Dossiê de Resolução Bibliográfica e Conferência Visual de PDF — Módulos 1, 3, 4, 6 e 7

> **Gerado em:** 14/12/2026 (Antigravity) · **Escopo:** resolve todas as pendências bibliográficas e conferências em imagem de PDF listadas em `docs/revisoes/ROTEIRO_CONFERENCIA.md` e `docs/PONTO_DE_PARADA.md` para os **Módulos 1, 3, 4, 6 e 7** da Trilha de Química Inorgânica, sem editar arquivos de `src/` para não colidir com a sessão do Claude Code.
> **Como aplicar no Claude Code:** todas as citações abaixo foram verificadas diretamente nas imagens renderizadas dos PDFs (`Miessler 5ª ed.` e `CRC Handbook 84ª ed.`) e nos textos extraídos das edições originais em inglês (`Atkins & de Paula 8e` e `Housecroft & Sharpe 2e`).

---

## 1. Módulo 1 — Estrutura Atômica (`estrutura-atomica`)

### 1.1. Item 🇬🇧 resolvido: Fator `2` espúrio na função radial $R_{2s}$ (Miessler Tab. 2.4, p. 20)
- **Conferência visual da imagem do PDF (`Miessler 5ª ed. pt-BR`, p. 20 = PDF p. 35):** a Tabela 2.4 realmente imprimiu $R_{2s} = 2\left[\frac{Z}{2a_0}\right]^{3/2}(2 - \sigma)e^{-\sigma/2}$, cuja integral radial $\int_0^\infty r^2 [R_{2s}(r)]^2\,\text{d}r$ dá $4$ em vez de $1$.
- **Confirmação em duas obras N3 em inglês do acervo:**
  1. **P. Atkins & J. de Paula, *Atkins' Physical Chemistry*, 8th ed., Oxford University Press, 2006, Table 10.1 ("Hydrogenic radial wavefunctions"), p. 324** (`PAGINA DJVU 350`, com $\rho = \frac{2Z}{n a_0}r = \frac{Zr}{a_0} = \sigma$ para $n = 2$):
     $$R_{2s}(r) = \frac{1}{8^{1/2}}\left(\frac{Z}{a_0}\right)^{3/2}(2 - \rho)e^{-\rho/2} = \left(\frac{Z}{2a_0}\right)^{3/2}(2 - \sigma)e^{-\sigma/2}$$
  2. **C. E. Housecroft & A. G. Sharpe, *Inorganic Chemistry*, 2nd ed., Pearson, 2005, Table 1.2, p. 11** (`PDF p. 48`, em unidades atômicas $Z = 1, a_0 = 1$):
     $$R_{2s}(r) = \frac{1}{2\sqrt{2}}(2 - r)e^{-r/2} = \left(\frac{1}{2}\right)^{3/2}(2 - r)e^{-r/2}$$
- **O que atualizar no site:**
  - Manter a expressão normalizada já usada em `src/data/funcoes-radiais.json`.
  - Atualizar `erro_de_impressao_2s` e `fonte` em `src/data/funcoes-radiais.json` citando **Atkins & de Paula, 8th ed. (2006), Table 10.1, p. 324** e **Housecroft & Sharpe, 2nd ed. (2005), Table 1.2, p. 11**.
  - Registrar oficialmente a errata da Tabela 2.4 (p. 20) da edição brasileira do Miessler em `src/data/correcoes.json` (`/correcoes`).

### 1.2. Citação de penetração $2s \times 2p$
- Citar **Miessler, Fischer & Tarr, 5ª ed., p. 33 e p. 35** (efeito do máximo interno na blindagem/energia orbital), complementado se desejado por **Housecroft & Sharpe, 2nd ed., Seção 1.8, p. 19–20 e Fig. 1.7, p. 12**.

---

## 2. Módulo 3 — Simetria e Grupos de Ponto (`simetria`)

### 2.1. Regra Polaridade ↔ Grupo de Ponto (`[PENDENTE_FONTE]` em `simetria.json` l. 3259)
- **Fonte N3 localizada com página exata:** **P. Atkins & J. de Paula, *Atkins' Physical Chemistry*, 8th ed., Oxford University Press, 2006, Section 12.3(a) "Polarity", p. 411–412 (Fig. 12.13)**.
- **O que a fonte demonstra:** qualquer eixo $C_n$ ($n > 1$) anula componentes de dipolo perpendiculares ao eixo, e qualquer operação que relacione as duas extremidades do eixo ($\sigma_h$, eixos $C_2 \perp C_n$, inversão $i$ ou $S_n$) anula também a componente ao longo do eixo; logo, **apenas moléculas dos grupos $C_n$ (incluindo $C_1$), $C_{nv}$ e $C_s$ podem possuir momento de dipolo elétrico permanente** (alinhado ao eixo principal em $C_n$ e $C_{nv}$). Manter também *Miessler 5ª ed., Seção 3.3, p. 66–67* como referência complementar para a soma vetorial dos dipolos de ligação.

### 2.2. Enxofre ciclo-octa $\text{S}_8$ ($D_{4d}$) com geometria real no CRC!
- Ao contrário do anotado anteriormente em `simetria.json` l. 3260, **o CRC Handbook 84ª ed. traz sim o $\text{S}_8$ com grupo de ponto e geometria de difração de elétrons!**
- **Fonte N1 exata:** **D. R. Lide (ed.), *CRC Handbook of Chemistry and Physics*, 84th ed., Seção 9, "Bond Lengths and Angles in Gas-Phase Molecules", p. 9-22 (`PDF p. 1355`)**:
  - `S₈`: `S—S = 2,07 Å`, `∠SSS = 105°`, simetria explícita `(D₄d)` (método `ED`). Esses dois parâmetros determinam univocamente as coordenadas 3D da coroa $D_{4d}$.

### 2.3. Moléculas com fonte para as folhas $D_n$ e $S_{2n}$ do fluxograma
Seguindo o padrão já usado em `src/data/simetria.json` (l. 944, `[B12H12]2-`, `"geometria": "idealizada"` com escala ilustrativa declarada e grupo de ponto referenciado em livro N3):
- **Folha $D_n$ → grupo $D_3$:**
  - **Espécie recomendada:** **$\text{[Fe(C}_2\text{O}_4)_3]^{3-}$ (tris(oxalato)ferrato(III), grupo $D_3$, quiral)**.
  - **Fonte N3 exata:** **C. E. Housecroft & A. G. Sharpe, *Inorganic Chemistry*, 2nd ed., Pearson, 2005, Worked Example 3.9 ("Chiral species"), p. 97 (`PDF p. 134`)** — percorre passo a passo exatamente o fluxograma de simetria até parar na folha **$D_3$** ($C_3$ principal, três $C_2 \perp C_3$, sem $\sigma_h$, sem $\sigma_d$, sem $i$ nem $S_n$). *(Alternativa no próprio Miessler 5ª ed., p. 85–88: $\text{[Co(en)}_3]^{3+}$ ou $\text{[Ru(en)}_3]^{2+}$, $D_3$.)*
  - **Coordenadas idealizadas ($D_3$ exato):** $\text{Fe}$ na origem; 3 quelatos bidentados planares $\text{C}_2\text{O}_4^{2-}$ gerados por rotações de $0^\circ, 120^\circ, 240^\circ$ em torno de $z$ ($C_3$) com ângulo de torção helicoidal $\phi \neq 0^\circ, 60^\circ$ (ex.: octaedro torcido a $\phi = 25^\circ$, garantindo $C_3 + 3C_2$ e ausência de $\sigma_h/\sigma_d$).
- **Folha $S_{2n}$ → grupo $S_4$:**
  - **Espécie recomendada:** **1,3,5,7-tetrafluorociclo-octatetraeno** (conformação em banheira *tub*, grupo $S_4$, aquiral apesar de não ter plano $\sigma$ nem centro de inversão $i$).
  - **Fonte N3 exata:** **Miessler, Fischer & Tarr, *Química Inorgânica*, 5ª ed., Pearson, 2014, Fig. 4.9–4.12, p. 84–86** (corroborado pela discussão de aquiralidade no grupo $S_4$ em **Atkins & de Paula, 8th ed., Section 12.3(b), p. 412**).
  - **Coordenadas idealizadas ($S_4$ exato):** 8 carbonos em anel alternando $z = +z_0, +z_0, -z_0, -z_0, +z_0, +z_0, -z_0, -z_0$ sob a operação $S_4: (x, y, z) \mapsto (-y, x, -z)$, com $\text{F}$ nos carbonos $1, 3, 5, 7$ e $\text{H}$ nos carbonos $2, 4, 6, 8$, declarando `"geometria": "idealizada"` na tela.

---

## 3. Módulo 4 — TLV e Teoria do Orbital Molecular (`tlv-e-tom`)

### 3.1. Conferência visual nas imagens do PDF das 5 leituras qualitativas de `CO` e `HF`
Conferidas diretamente nas páginas renderizadas do PDF de **Miessler 5ª ed.** (`Fig. 5.13` na **p. 134** = PDF 149; texto de $\text{CO}$ na **p. 135** = PDF 150; `Exemplo 5.3` de $\text{HF}$ na **p. 136** = PDF 151). **Todas as 5 atribuições para travar no teste `tom-figuras.test.ts` estão corretas:**
1. **`CO 2σ` → maior peso no `O`:** texto da p. 135, 2º parágrafo (*"O orbital $2\sigma$ tem maior contribuição (e aproxima-se em energia) do orbital atômico $2s$ do oxigênio de baixa energia"*), texto da p. 136 (*"$2\sigma$ e $1\pi$ em CO apresentam maior densidade de elétrons no oxigênio"*) e superfície $3a_1$ na Fig. 5.13 (p. 134).
2. **`CO 2σ*` → maior peso no `C`:** texto da p. 135, 2º parágrafo (*"o orbital $2\sigma^*$ tem maior contribuição (e aproxima-se em energia) do orbital atômico $2s$ do carbono"*) e superfície $4a_1$ na Fig. 5.13 (p. 134).
3. **`CO 3σ*` → maior peso no `C`:** confirmado visualmente na superfície $6a_1$ no topo da Fig. 5.13 (p. 134: lóbulo maior sobre o átomo de C à esquerda) e pela regra geral da p. 135, 2º parágrafo (*"o orbital antiligante é semelhante em forma e energia ao orbital atômico de maior energia"*; $2p_z$ do C em $-10{,}66\text{ eV}$ acima do $2p_z$ do O em $-15{,}85\text{ eV}$).
4. **`HF σ` (ligante $1s_{\text{H}} + 2p_{z,\text{F}}$) → maior peso no `F`:** texto do Exemplo 5.3 na p. 136 (*"todos estes orbitais são inclinados em direção ao átomo de flúor"*) e superfície de contorno do nível $\sigma$ na figura da p. 136.
5. **`HF σ*` (antiligante $1s_{\text{H}} - 2p_{z,\text{F}}$) → maior peso no `H`:** confirmado visualmente na superfície de contorno superior ($\sigma^*$) da figura do Exemplo 5.3 na p. 136 (grande envoltória esférica centrada sobre o átomo de H à esquerda e pequeno $2p_z$ sobre o F à direita).

*(Nota adicional da revisão `tlv-e-tom-visual.md` achado 12: acrescentar `"estado_fundamental_crc": "1Σg+ (singleto)"` para $\text{H}_2$ a partir de **CRC-84, p. 9-82**, onde já foi verificado.)*

### 3.2. Páginas N3 para $\text{He}_2^+$, $\text{NO}$ e Hipervalência sem orbitais $d$ ($3\text{c–4e}$ / $\text{SF}_6$)
- **$\text{He}_2^+$ (configuração $\sigma_g^2 \sigma_u^{*1}$, ordem de ligação $1/2$, paramagnético):**
  - No **Miessler 5ª ed.**, a espécie aparece nos problemas do Cap. 5 (**Exercício 5.2c / 5.3, p. 163** = PDF p. 178), aplicando a definição de ordem de ligação da **p. 124** ao diagrama de $1s$ do $\text{H}_2/\text{He}_2$ da **p. 126** (corroborado por **Housecroft & Sharpe, 2nd ed., p. 31–32** e **Atkins & de Paula, 8th ed., p. 373–374**).
- **$\text{NO}$ (11 elétrons de valência, 1 elétron desemparelhado em $\pi^*$, ordem de ligação $2{,}5$, paramagnético):**
  - **Miessler 5ª ed., Tabela 5.1, p. 130** (comprimentos $\text{NO } 115{,}1\text{ pm}$, $\text{NO}^+ 106{,}3\text{ pm}$, $\text{NO}^- 126{,}7\text{ pm}$);
  - **Housecroft & Sharpe, *Inorganic Chemistry*, 2nd ed., Pearson, 2005, Cap. 14, Seção 14.8 e Tabela 14.6, p. 412–413** (radical paramagnético, $115\text{ pm}$, momento dipolar $0{,}16\text{ D}$) e **Problema 14.16, p. 430** (aumento da ordem de ligação de $\text{NO} \to \text{NO}^+$);
  - **Atkins & de Paula, *Atkins' Physical Chemistry*, 8th ed., 2006, p. 1030 (`PAGINA DJVU 1056`)**: declara explicitamente ordem de ligação $2{,}5$ para $\text{NO}$ versus $3$ para $\text{N}_2$;
  - **CRC Handbook 84ª ed., p. 9-83**: estado fundamental ${}^2\Pi_{1/2}$ ($r_e = 1{,}15077\text{ Å}$).
- **Hipervalência em $\text{SF}_6$, $\text{PF}_5/\text{PCl}_5$ e $\text{XeF}_2$ sem hibridização $sp^3d / sp^3d^2$:**
  - **C. E. Housecroft & A. G. Sharpe, *Inorganic Chemistry*, 2nd ed., Pearson, 2005, Chapter 4, Section 4.8 ("Molecular orbital theory: $\text{SF}_6$"), p. 120–123 (Fig. 4.26–4.28)**: deriva o diagrama de OM de $\text{SF}_6$ ($O_h$) usando **apenas os orbitais de valência $3s$ ($a_{1g}$) e $3p$ ($t_{1u}$) do enxofre** combinados aos orbitais de grupo dos 6 flúores (o par $e_g$ permanece não-ligante nos flúores, resultando em **4 pares ligantes deslocalizados para 6 ligações S–F**, ordem de ligação $2/3$, sem necessidade de orbitais $3d$!), listando explicitamente $\text{PF}_5$, $\text{AsF}_5$ e $\text{[SeCl}_6]^{2-}$ na p. 120.
  - **Miessler, Fischer & Tarr, 5ª ed., Seção 3.1.3, p. 46 (`PDF p. 61`)** (conceito de espécie hipervalente) e **Cap. 8, Exercício 8.27, p. 305 (`PDF p. 320`)** (modelo de **ligação de três centros e quatro elétrons, $3\text{c–4e}$**, com orbitais $p_z$ em $\text{XeF}_2$).

---

## 4. Módulo 6 — Sólidos Iônicos e Teoria de Bandas (`solidos-ionicos`)

### 4.1. Conferência visual nas imagens do PDF (Miessler p. 223 e p. 225)
- **Tabela 7.2 — Constantes de Madelung (`Miessler 5ª ed., p. 225` = PDF p. 240):**
  - Resolvido o `[PENDENTE_FONTE]` da linha 1298 de `src/data/solidos-ionicos.json` (truncado no OCR): **`TiO₂ (rutila)` tem $M = 2{,}3850$**!
  - Demais valores conferidos na imagem sem erro de OCR: `NaCl = 1,74756`; `CsCl = 1,76267`; `ZnS (blenda de zinco) = 1,63805`; `ZnS (wurtzita) = 1,64132`; `CaF₂ = 2,51939`; `Al₂O₃ (alumina) = 4,040`.
- **Ciclo de Born–Haber do $\text{LiF}$ (`p. 223` = PDF p. 238):** `161` (sublimação), `79` (dissociação $\frac{1}{2}\text{F}_2$), `520` (ionização), `−328` (afinidade eletrônica), `−1050` (entalpia de rede) e `−618 kJ mol⁻¹` (formação) — 100% idênticos.
- **Ciclo de dissolução do $\text{RbCl}$ (`p. 225` = PDF p. 240):** `689` ($-\Delta H_{\text{rede}}$), `−358` (solvatação $\text{Rb}^+$), `−316` (solvatação $\text{Cl}^-$) e `15 kJ mol⁻¹` (dissolução; nota V cita $16{,}7\text{ kJ mol}^{-1}$ experimental em diluição infinita) — 100% idênticos.

### 4.2. Fontes N3 com página impressa para Defeitos de Schottky, Frenkel, Não-estequiometria e Centros F
Substituem os `[PENDENTE_FONTE]` das linhas 1603–1625 de `src/data/solidos-ionicos.json`:
- **Defeito de Schottky:** **C. E. Housecroft & A. G. Sharpe, *Inorganic Chemistry*, 2nd ed., Pearson, 2005, Section 5.10, p. 158–159, Fig. 5.26** — par estequiométrico de vacâncias de cátion e ânion num cristal MX (ex.: $\text{NaCl}$, ou 1 cátion + 2 ânions em $\text{MX}_2$), mantendo neutralidade elétrica e **reduzindo a densidade medida** do cristal.
- **Defeito de Frenkel:** **Housecroft & Sharpe, 2nd ed., Section 5.10, p. 158–159, Fig. 5.27** — deslocamento de um íon menor (ex.: $\text{Ag}^+$ em $\text{AgBr}$) do seu sítio normal da rede para uma cavidade intersticial (tetraédrica), criando um par vacância + intersticial **sem alterar a densidade** do cristal.
- **Não-estequiometria e Centros de Cor (Centros F, do alemão *Farbe*):** **Housecroft & Sharpe, 2nd ed., Chapter 27, Section 27.2, p. 813–815, Eq. 27.1–27.2** — inclui óxidos não-estequiométricos deficientes em metal como $\text{Fe}_{1-x}\text{O}$ ($0{,}04 < x < 0{,}11$, compensado por $\text{Fe}^{3+}$) e $\text{TiO}_{1,993}$, zircônia estabilizada com cálcio ($\text{Ca}_x\text{Zr}_{1-x}\text{O}_{2-x}$, vacâncias de $\text{O}^{2-}$) e **centros F** gerados ao aquecer $\text{NaCl}$ em vapor de $\text{Na}$ (um elétron fica aprisionado numa vacância de $\text{Cl}^-$, absorvendo/emitindo luz visível, mesmo fenômeno da fluorita azul-violeta *Blue John*).

---

## 5. Módulo 7 — Redox, Latimer e Frost (`redox` e `conceitos.json`)

### 5.1. Por que as páginas da "Electrochemical Series" do CRC não tinham número impresso (49 `[PENDENTE_FONTE]` em `redox.json`)
- **Descoberta verificada na imagem `PDF p. 1217` e no prefácio do arquivo:** o PDF salvo em `referencias/autorais e UFSC/crc handbook.pdf` é oficialmente a **Internet Version of the 84th Edition (2003–2004) do *CRC Handbook of Chemistry and Physics* (ed. D. R. Lide)**.
- Nessa edição eletrônica oficial da CRC Press, subseções não repaginadas desde o banco de dados de 2000 (rodapé `© 2000 by CRC PRESS LLC`, como **"Electrochemical Series", de Petr Vanýsek, PDF p. 1217–1227, Tabelas 1, 2 e 3**, e **"Standard Thermodynamic Properties of Chemical Substances", Seção 5, PDF p. 841+**) **foram publicadas originalmente sem número de página impresso no cabeçalho/rodapé** (diferentemente das subseções novas de 2003, como `8-15` e `8-43`).
- **Solução bibliográfica limpa (elimina os 49 `[PENDENTE_FONTE]` de `redox.json` e os de `conceitos.json` sem depender de livro físico):** citar exatamente a obra eletrônica consultada, indicando tabela e folha da subseção:
  > `"D. R. Lide (ed.), CRC Handbook of Chemistry and Physics, 84th ed. (Internet Version, 2003–2004), Section 8, 'Electrochemical Series' (P. Vanýsek), Table 1 / Table 2 / Table 3 (edição eletrônica sem paginação impressa; p. 1–11 da subseção)"`

### 5.2. Fontes N1/N3 com página impressa para os conceitos pendentes de Redox em `src/data/conceitos.json`
1. **`equacao-de-nernst` (Equação de Nernst):**
   - **C. E. Housecroft & A. G. Sharpe, *Inorganic Chemistry*, 2nd ed., Pearson, 2005, Chapter 7, Section 7.2, Eq. 7.21, p. 197 (e resumo na p. 211)**;
   - **P. Atkins & J. de Paula, *Atkins' Physical Chemistry*, 8th ed., Oxford University Press, 2006, Section 7.8(a), Eq. 7.29, p. 221–223**;
   - **D. A. Skoog et al., *Fundamentos de Química Analítica*, 8ª ed., Thomson, 2005, Cap. 18, p. 512**.
2. **`estado-de-oxidacao` (Estado de oxidação — definição formal):**
   - **Housecroft & Sharpe, *Inorganic Chemistry*, 2nd ed., 2005, Section 7.1 ("Oxidation states"), p. 192–193** (e **IUPAC *Compendium of Chemical Terminology* — Gold Book**, https://doi.org/10.1351/goldbook.O04365).
3. **`comproporcionamento` (Comproporcionamento):**
   - **IUPAC *Compendium of Chemical Terminology* (Gold Book), verbete "comproportionation"**, https://doi.org/10.1351/goldbook.C01217 (*URL oficial N1 permitida por `CLAUDE.md`*), complementando a regra geométrica côncava/convexa do diagrama de Frost em **Miessler 5ª ed., p. 251–252** e **Housecroft & Sharpe, 2nd ed., Seção 7.5, p. 205–207**.
