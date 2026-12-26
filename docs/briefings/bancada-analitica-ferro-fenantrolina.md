# Briefing de Bancada A-4: Ferro(II) com 1,10-Fenantrolina — Curva Externa × Adição de Padrão

> Revisado em 2026-12-15 (revisor-de-docs).

> **Contrato obrigatório:** `docs/moldes/CONTRATO_BANCADA_3D.md` (incluindo a Seção 7: cena 3D no topo, 4 quadros nas paredes, fluxograma com *popovers* de cálculo, lista curta de segurança/GHS, modo demonstração lento com legenda narrada e "Discussão do experimento" sem texto digitado).

**Para:** agente `bancada-laboratorio` · **Rota prevista:** `/laboratorio/ferro-fenantrolina` · **Estado:** briefing (sem código) · **Revisão:** `"revisao": "ia"`

> **Revisão didática (19/12/2026):** seguir `docs/regras/PADRAO_DIDATICO_BANCADAS.md`. **Sessão própria, sem subagente** (`CLAUDE.md`). **Molde didático = Bancada 1** (mesmo espectrofotômetro, mesma curva de calibração): esta bancada é a mais próxima dela.

## 0. Arco didático e reaproveitamento (decisões fechadas)

- **Gancho (quadro 1):** "Dois métodos, uma pergunta: quanto ferro há na amostra quando a matriz atrapalha?" Curva externa × adição de padrão.
- **Reaproveitar da Bancada 1:** `cena/espectrofotometro.ts` (aparelho "por dentro", seletor λ, 0% T/100% T, mostrador), `modelos/{espectro,instrumento,cor}.ts` (Beer–Lambert, regressão, ruído, cor), `CurvaCalibracao`/gráfico SVG, caderno + CSV, vidraria `vidraria.ts` (balão, cubeta, estante). **Não** criar outro espectrofotômetro. Regressão e adição de padrão: `src/lib/analitica-calibracao.ts` (verificar nomes; ligar, não reescrever).
- **Novo e essencial: comparar as duas retas no mesmo gráfico.** O visitante vê a curva externa (água pura) e a reta de adição de padrão (matriz), as **inclinações diferentes**, e a extrapolação até o eixo x. É o ponto da bancada; sem ele, é só a Bancada 1 de novo.
- **Previsão antes de agir:** "se a matriz muda a inclinação, a curva externa vai dar mais, menos ou o mesmo teor?" (toque); revelar com os dados do aluno.
- **Cor:** o laranja-avermelhado do [Fe(phen)₃]²⁺ nos balões vem do modelo (`corDaSolucao`); balão com Fe³⁺ sem redutor fica quase incolor (erro visível).
- **Escopo da cena (DECIDIDO 19/12/2026):** 3 zonas (reagentes/vidraria, espectrofotômetro, resíduos). Padrões sem digitar volumes: o aluno escolhe o volume do padrão por botões grandes e usa **"preparo em lote"** (1 toque monta a série de 6 balões da curva externa e a de 5 da adição, mostrando o passo a passo uma vez); os erros (sem redutor, branco errado) se aplicam ao lote. Modo demonstração faz tudo.
- **Resultado × realidade:** teor verdadeiro × curva externa × adição de padrão (erro % de cada um) e R² das duas retas.
- **Erros prioritários (4):** sem hidroxilamina (Fe³⁺ não reage) · branco errado · A > 2 sem diluir · cubeta pelas faces/bolha. Mais "usar só a curva externa na matriz".
- **Tela:** instrução ≤ 1 linha por etapa; contas (`c = (A − b)/m`, `x = −b/m`) em popover; nenhum campo de digitar.

---

## 1. Objetivo didático

Determinar o teor de ferro total em água ou matriz real complexa (por redução de $\text{Fe}^{3+}$ a $\text{Fe}^{2+}$ com cloridrato de hidroxilamina e quelação em pH tamponado com acetato para formar o complexo alaranjado-avermelhado tris(1,10-fenantrolina)ferro(II), $[\text{Fe(phen)}_3]^{2+}$) usando espectrofotometria visível a $\lambda_{\max} \approx 510\text{ nm}$. A prática confronta diretamente dois métodos de calibração: **curva analítica externa** (suscetível a interferência de matriz) e **adição de padrão múltipla** (extrapolação em $A = 0$), demonstrando como o efeito de matriz enviesa a inclinação e como a leitura fora da janela ótima de absorbância degrada a incerteza relativa $\sigma_c/c$.

---

## 2. Ligações com o site e `/equipamentos`

- **Módulos da Trilha 2 (Química Analítica):** **M2** (`calibracao-e-validacao` — regressão linear por MQO, análise de resíduos, branco de reagentes e método de adição de padrão) e **M9** (`volumetria-redox` — par $[\text{Fe(phen)}_3]^{3+}/[\text{Fe(phen)}_3]^{2+}$).
- **Módulos da Trilha 3 (Análise Instrumental):** **M14** (`espectrofotometria-uv-vis` — Lei de Beer, transições de transferência de carga metal $\to$ ligante, desvios instrumentais e erro fotométrico relativo $\sigma_c/c$).
- **Ligação direta com `/equipamentos`:**
  - [`/equipamentos`](/equipamentos) (hoje a página única; a rota `/equipamentos/espectrofotometro` está prevista em `docs/planos/PLANO_EQUIPAMENTOS.md`): reutiliza o espectrofotômetro genérico de feixe único já construído na Bancada 1 (`src/data/equipamentos/espectrofotometro.json`, baseado em **Skoog-Inst5** Fig. 13-17b/13-18, p. 293–294), com ajustes de $0\%\ T$ (oclusor), $100\%\ T$ (branco de reagentes) e seletor $\lambda = 510\text{ nm}$. Tocar no aparelho exibe o botão *"Abrir vista explodida em /equipamentos"*.
- **Peças 3D genéricas reutilizadas (código em `src/lab/cena/*.ts`; dimensões e normas em `src/data/lab/pecas-*.json`; já construídas nas bancadas 2–4):** `balanca.ts` (preparo de padrão de ferro), `chapa.ts` (sem aquecimento ou aquecimento brando apenas se digestão prévia), `frascoReagente.ts`, `recipienteResiduo.ts`, `vidraria.ts` (balões volumétricos de $25\text{ mL}$ / $50\text{ mL}$ ISO 1042, pipetas graduadas/volumétricas, cubetas de vidro óptico $10\text{ mm}$ de caminho óptico) e o **espectrofotômetro de feixe único** da Bancada 1 (`src/lab/cena/`).

---

## 3. Reações e constantes conferidas no acervo

### 3.1. Química do método

1. **Redução quantitativa de $\text{Fe}^{3+}$ a $\text{Fe}^{2+}$ pelo cloridrato de hidroxilamina (`[PENDENTE_FONTE]` para estequiometria completa/protocolo da Seção 37N-2):**
   - A conversão prévia de todo $\text{Fe(III)}$ solúvel a $\text{Fe(II)}$ garante que o ferro total presente reaja com a 1,10-fenantrolina.

2. **Formação do quelato de transferência de carga tris(1,10-fenantrolina)ferro(II) ($1:3$):**
   $$\text{Fe}^{2+}(\text{aq}) + 3\,\text{phen}(\text{aq}) \rightleftharpoons [\text{Fe(phen)}_3]^{2+}(\text{aq})$$
   - **Skoog-Fund8**, Cap. 19 (p. 562) e Cap. 26 (Seção 26A.5, p. 815): três moléculas bidentadas de 1,10-fenantrolina ($\text{C}_{12}\text{H}_8\text{N}_2$) coordenam-se ao $\text{Fe}^{2+}$ formando o complexo octaédrico de cor vermelho-alaranjada intensa.
   - **Natureza da banda no visível:** absorção por **transferência de carga metal $\to$ ligante** (exceção notável em que o metal doa elétron para um orbital $\pi^*$ do ligante fenantrolina, **Skoog-Fund8**, Cap. 26, p. 798; **Skoog-Inst5**, Cap. 14, p. 308–309).

3. **Equação de calibração por adição de padrão múltipla (Skoog-Fund8, Cap. 26, Eq. 26.2–26.3, p. 804):**
   - Para alíquotas fixas $V_x$ da amostra adicionadas de volumes $V_s$ de padrão de concentração $c_s$ e avolumadas a $V_t$:
     $$A_s = m V_s + b \implies c_x = \frac{b\,c_s}{m\,V_x}$$
   - Incerteza estimada em $c_x$ (Eq. 26.3, p. 804):
     $$s_c = c_x \sqrt{\left(\frac{s_m}{m}\right)^2 + \left(\frac{s_b}{b}\right)^2}$$

### 3.2. Constantes físico-químicas e parâmetros verificados

| Parâmetro | Valor conferido | Fonte conferida no acervo |
|---|---|---|
| Composição do complexo e constante de formação global $K_f$ | $3:1$ ($\text{[Fe(phen)}_3]^{2+}$); $K_f = 2\times 10^{21}$ | **Skoog-Fund8**, Cap. 26, Seção 26A.5, p. 815 |
| Comprimento de onda analítico $\lambda_{\max}$ | $510\text{ nm}$ (em cubeta de $1{,}00\text{ cm}$) | **Skoog-Fund8**, Cap. 26, Fig. 26.4 (p. 799) e Prob. 26.26 (p. 832–833); **Skoog-Inst5**, Prob. 14-1 (p. 319) |
| Absortividade molar $\varepsilon$ a $510\text{ nm}$ | Ordem de $\sim 1{,}1\times 10^4\text{ L mol}^{-1}\text{ cm}^{-1}$ pela escala da Fig. 26.4; valor exato `1,11 × 10^4 L mol^-1 cm^-1` `[PENDENTE_FONTE]` *(constante atribuída à Seção 37N-2 no CD-ROM do Skoog, não incluída no `.txt`)* | **Skoog-Fund8**, Fig. 26.4, p. 799; Seção 37N-2 `[PENDENTE_FONTE]` |
| Potencial formal de transição do par $[\text{Fe(phen)}_3]^{3+}/[\text{Fe(phen)}_3]^{2+}$ | $+1{,}11\text{ V}$ em $\text{H}_2\text{SO}_4\ 1\text{ mol L}^{-1}$ (vermelho reduzido / azul-pálido oxidado) | **Skoog-Fund8**, Cap. 19, Tab. 19.5, p. 562; **CRC-84**, p. 8-20+ |
| Janela ótima de erro fotométrico relativo $\sigma_c/c$ | $A \approx 0{,}1\text{–}1{,}0$ (Caso I, $\sigma_T$ constante, mínimo em $A = 0{,}434$) e até $A \approx 2{,}0$ em PMT (Caso II) | **Skoog-Fund8**, Cap. 26, Eq. 26.7–26.8, p. 808–809; **Skoog-Inst5**, Cap. 13, Tab. 13-1 e Fig. 13-4, p. 282–284 |
| Volumes/massas exatas de hidroxilamina, tampão acetato, solução de 1,10-fenantrolina e tempo de reação | `[PENDENTE_FONTE]` *(conferir PDF da Seção 37N-2 do Skoog 8ª ed. ou norma APHA 3500-Fe B antes de gerar `ferro-fenantrolina-bancada.json`)* | **Skoog-Fund8**, Seção 37N-2 `[PENDENTE_FONTE]` |

- **Motor matemático a reutilizar/ligar:** `regressaoLinearMQO`, `interpolarConcentracao` e `adicaoDePadraoVolumeFixo` (de `docs/contratos/analitica-calibracao-contrato.md`), além do cálculo de espectro $A(\lambda) \to \text{cor CIE 1931}$ já existente da Bancada 1 (`src/lab/modelos/espectro.ts`).

---

## 4. Reagentes, fichas GHS e destino de resíduo

| Reagente | Fórmula | Papel experimental | Perigos / GHS *(códigos H a conferir no PubChem)* | Destino e tratamento do resíduo |
|---|---|---|---|---|
| Sulfato ferroso amoniacal (sal de Mohr) ou padrão estoque de $\text{Fe}^{2+}/\text{Fe}^{3+}$ | $\text{Fe(NH}_4)_2(\text{SO}_4)_2\cdot 6\text{H}_2\text{O}$ | Solução padrão de ferro para curva externa e adições de padrão | Baixa toxicidade em soluções diluídas; irritante leve `[PENDENTE_FONTE: PubChem]` | **Bombona A (Soluções Metálicas Aquosas — Ferro/Complexos):** recolher todas as cubetas e balões contendo $[\text{Fe(phen)}_3]^{2+}$ após leitura |
| 1,10-Fenantrolina monoidratada | $\text{C}_{12}\text{H}_8\text{N}_2\cdot\text{H}_2\text{O}$ | Ligante quelante bidentado (forma complexo $3:1$ alaranjado-avermelhado) | **Tóxico agudo** se ingerido e **muito tóxico para organismos aquáticos** `[PENDENTE_FONTE: códigos H exatos PubChem]` | **Bombona A (Aquoso com Complexos Orgânicos de Ferro / Fenantrolina):** proibido descartar no ralo devido à toxicidade aquática da fenantrolina |
| Cloridrato de hidroxilamina ($\approx 10\%\text{ m/v}$ `[PENDENTE_FONTE]`) | $\text{NH}_2\text{OH}\cdot\text{HCl}$ | Agente redutor que garante todo o ferro no estado $\text{Fe}^{2+}$ | Corrosivo, sensibilizante cutâneo, suspeito de toxicidade específica e perigoso para vida aquática `[PENDENTE_FONTE: PubChem]` | **Bombona A (Aquoso Redutor/Metais)** ou neutralização/inativação oxidativa específica conforme protocolo institucional; não misturar com oxidantes fortes concentrados |
| Acetato de sódio (tampão ácido acético/acetato, pH $\sim 4{,}5$ `[PENDENTE_FONTE]`) | $\text{CH}_3\text{COONa}$ | Manter o pH adequado para protonação/desprotonação controlada da fenantrolina e formação quantitativa do complexo | Baixa periculosidade em solução aquosa `[PENDENTE_FONTE: PubChem]` | **Bombona A** (junto às soluções medidas) |
| Ácido sulfúrico ou clorídrico diluído | $\text{H}_2\text{SO}_4$ / $\text{HCl}$ | Estabilização ácida do padrão estoque de ferro contra hidrólise | Corrosivo `[PENDENTE_FONTE: PubChem]` | Sobras ácidas puras vão para **Bombona B (Ácidos Aquosos)** |

---

## 5. Passos e arquitetura da Bancada 3D (`CONTRATO_BANCADA_3D.md`)

### 5.1. Organização espacial da cena (zonas sem oclusão de câmera)

1. **Zona 1 — Reagentes e Padrões:** frascos com rótulo GHS de padrão estoque de $\text{Fe}$ (em $\text{mg L}^{-1}$), cloridrato de hidroxilamina, tampão acetato, solução de 1,10-fenantrolina (frasco âmbar), água desionizada e duas amostras (uma amostra aquosa limpa e uma **amostra real com matriz complexa** — ex.: matriz com supressão/intensificação de inclinação).
2. **Zona 2 — Vidraria Volumétrica:** estante com 6 balões volumétricos de $50{,}00\text{ mL}$ (ISO 1042) para a curva externa (branco + 5 padrões), 5 balões de $50{,}00\text{ mL}$ para adições múltiplas de padrão ($V_s = 0,\ 5,\ 10,\ 15,\ 20\text{ mL}$ ou volumes do protocolo), pipetas volumétricas e graduadas com pera de sucção.
3. **Zona 3 — Espectrofotômetro UV-Vis:** espectrofotômetro genérico de feixe único em escala (`41,3 × 21,6 × 34,3 cm`, manual Spectronic 20), suporte de cubeta, jogo de cubetas de vidro óptico $10{,}0\text{ mm}$ (com indicação das faces foscas vs ópticas transparentes).
4. **Zona 4 — Resíduos:** bombona específica para resíduos contendo 1,10-fenantrolina/metais (com pictograma aquático GHS09) e bombona para ácidos aquosos.
5. **4 Quadros na parede (clicáveis):** (I) Estrutura octaédrica do $[\text{Fe(phen)}_3]^{2+}$ e banda de transferência de carga em $510\text{ nm}$; (II) Lei de Beer e incerteza fotométrica $\sigma_c/c$; (III) Equação de adição de padrão múltipla (intercepto $x = -V_{s,0}$); (IV) Comparação visual de inclinações com e sem efeito de matriz.

### 5.2. Fluxograma e ações por objeto

1. **Preparar o branco de reagentes e a curva externa:** pipetar volumes crescentes do padrão de $\text{Fe}$ em 5 balões volumétricos de $50\text{ mL}$ (e $0\text{ mL}$ no balão do branco), adicionar em cada um hidroxilamina, tampão acetato e 1,10-fenantrolina na ordem correta, aguardar o desenvolvimento da cor alaranjada-avermelhada (calculada ao vivo pelo espectro CIE 1931) e avolumar até a marca de $50{,}00\text{ mL}$.
2. **Preparar a série de adição de padrão:** pipetar alíquotas idênticas $V_x$ da amostra com matriz complexa em 5 balões de $50\text{ mL}$, adicionar incrementos crescentes do padrão de ferro ($V_s = 0,\ V_{s1},\ V_{s2},\ V_{s3},\ V_{s4}$), juntar os mesmos reagentes (hidroxilamina, tampão, fenantrolina) e avolumar.
3. **Zerar e calibrar o espectrofotômetro a $510\text{ nm}$:** girar o seletor de comprimento de onda até `510 nm`, ajustar `0% T` com o compartimento vazio (oclusor fechado), inserir a cubeta com o **branco de reagentes** (limpando as faces ópticas e alinhando o traço de referência) e ajustar `100% T` (`0,000 A`).
4. **Medir padrões e série de adições:** inserir cada cubeta em ordem crescente de concentração (enxaguando com a própria solução antes de preencher), fechar a tampa do compartimento e registrar $A_{510}$ no caderno digital. Se alguma leitura ultrapassar $A > 1{,}5$, o sistema sinaliza erro fotométrico alto e orienta diluição.
5. **Comparar Curva Externa × Adição de Padrão:** abrir os *popovers* de regressão (MQO + gráfico de resíduos) e comparar o teor obtido por interpolação na curva externa versus extrapolação na reta de adição de padrão, identificando o viés da matriz.
6. **Segregação de resíduos:** arrastar todas as soluções com fenantrolina para a Bombona GHS09 apropriada (proibido descarte comum).

### 5.3. Erros de bancada simulados (mínimo 4, com consequência e dica)

1. **Esquecer o redutor (cloridrato de hidroxilamina) em amostra contendo $\text{Fe}^{3+}$:** apenas a fração já reduzida forma $[\text{Fe(phen)}_3]^{2+}$, resultando em cor fraca e subestimação severa do ferro total. *Dica:* adicionar redutor antes da fenantrolina e aguardar reação completa.
2. **Usar água pura como branco em vez do branco de reagentes (ou esquecer de ajustar `100% T` em $510\text{ nm}$):** desloca o intercepto da curva (erro constante positivo se houver traço de ferro nos reagentes, Skoog p. 211).
3. **Segurar a cubeta pelas faces ópticas transparentes ou deixar bolhas de ar no caminho do feixe:** impressões digitais e bolhas espalham/absorvem luz, gerando leituras erráticas e elevação do desvio dos resíduos.
4. **Quantificar amostra com matriz complexa usando apenas a curva externa (ou medir em $A > 2{,}0$ sem diluir):** a matriz altera a inclinação efetiva ($m_{\text{matriz}} \neq m_{\text{externa}}$), gerando erro sistemático proporcional, visível ao confrontar com a reta de adição de padrão.

### 5.4. Modo demonstração e camada "Por dentro / Lupa molecular"

- **Modo demonstração:** mínimo de $6\text{ s}$ por etapa, legenda narrada, `R² > 0,995` nas duas retas e erro `< 5%` na recuperação da amostra real por adição de padrão.
- **Lupa molecular (presa à cubeta no feixe do espectrofotômetro):** mostra fótons de $510\text{ nm}$ atravessando a solução e sendo atenuados proporcionalmente à concentração de complexos octaédricos $[\text{Fe(phen)}_3]^{2+}$ (com transição eletrônica esquemática $\text{Fe}^{2+} (t_{2g}) \to \text{phen}(\pi^*)$). Ao ativar "Por dentro" no aparelho, abre o caminho óptico lâmpada W $\to$ rede $\to$ cubeta $\to$ detector e liga para [`/equipamentos/espectrofotometro`](/equipamentos/espectrofotometro).

### 5.5. Discussão do experimento (cartões de previsão por toque — Seção 7 do contrato)

1. **Cartão 1 (Metodologia — Por que a adição de padrão corrige a matriz?):** *Quando você compara a inclinação da curva externa em água pura com a inclinação da reta de adição de padrão na amostra real, percebe que elas diferem. Por que a extrapolação da adição de padrão ainda acerta a concentração $c_x$?*
   - **Previsão por toque (3 cenários):** (A) Porque todos os pontos da adição de padrão estão imersos na mesma matriz da amostra, logo o analito original e os incrementos sofrem exatamente o mesmo fator de matriz na inclinação $m$; (B) Porque a matriz não afeta o padrão adicionado, apenas o analito original; (C) Porque o método dispensa medir o branco de reagentes.
   - **Revelação:** confirma (A) e reforça que o branco de reagentes continua obrigatório (Skoog Cap. 8, p. 216–217).
2. **Cartão 2 (Teoria — Origem da cor intensa):** *Por que $[\text{Fe(phen)}_3]^{2+}$ absorve mais de cem vezes mais forte no visível do que $[\text{Fe(H}_2\text{O)}_6]^{2+}$?*
   - **Previsão por toque (2 cenários):** (A) Porque a banda em $510\text{ nm}$ resulta de transferência de carga metal $\to$ ligante (permitida por regra de seleção), enquanto $[\text{Fe(H}_2\text{O)}_6]^{2+}$ apresenta apenas bandas $d\text{–}d$ proibidas por Laporte; (B) Porque a 1,10-fenantrolina tem cor laranja intensa mesmo sem ferro.
   - **Revelação:** confirma (A) citando Skoog-Fund8 p. 798 e Skoog-Inst5 p. 308–309.
3. **Cartão 3 (Metodologia — Janela fotométrica):** *Uma solução de amostra na bancada leu $A_{510} = 2{,}35$. O que você deve fazer antes de quantificá-la?*
   - **Previsão por toque (2 cenários):** (A) Diluir quantitativamente uma alíquota em balão volumétrico para trazer $A_{510}$ à faixa de menor incerteza relativa ($0{,}2\text{–}1{,}0$) e evitar desvios instrumentais como luz espúria; (B) Aumentar a abertura da fenda ou trocar para $\lambda = 650\text{ nm}$ onde $A$ é menor.
   - **Revelação:** confirma (A) (observando que sair de $\lambda_{\max}$ introduz desvio policromático).

---

## 6. Questões inéditas de verificação (com campo `porque`)

```json
[
  {
    "tipo": "multipla",
    "modulo": "calibracao-e-validacao",
    "enunciado": "Na determinação espectrofotométrica de ferro em um efluente industrial rico em sais dissolvidos (510 nm, complexo [Fe(phen)₃]²⁺), alíquotas fixas de 10,00 mL da amostra receberam 0,00; 2,00; 4,00; 6,00 e 8,00 mL de solução padrão de Fe(II) 25,0 mg L⁻¹, sendo cada balão tratado com hidroxilamina, tampão acetato e 1,10-fenantrolina e avolumado a 50,00 mL. A regressão linear de absorbância (corrigida pelo branco) em função do volume de padrão adicionado V_s (em mL) forneceu A = 0,0480 V_s + 0,2160. Qual é a concentração de ferro na amostra original?",
    "alternativas": [
      {
        "texto": "11,25 mg L⁻¹ de Fe",
        "correta": true,
        "porque": "Correta: pela Equação 26.2 de Skoog, c_x = (b · c_s) / (m · V_x) = (0,2160 × 25,0 mg L⁻¹) / (0,0480 mL⁻¹ × 10,00 mL) = 5,400 / 0,480 = 11,25 mg L⁻¹."
      },
      {
        "texto": "2,25 mg L⁻¹ de Fe",
        "correta": false,
        "porque": "Incorreta: 2,25 mg L⁻¹ é a concentração diluída no balão de 50,00 mL (11,25 × 10,00 / 50,00), faltando multiplicar pelo fator de diluição V_t / V_x = 5,00."
      },
      {
        "texto": "4,50 mg L⁻¹ de Fe",
        "correta": false,
        "porque": "Incorreta: esse número resulta de ler apenas o intercepto horizontal |V_s,0| = b/m = 4,50 mL, sem convertê-lo em concentração multiplicando por c_s / V_x."
      },
      {
        "texto": "56,25 mg L⁻¹ de Fe",
        "correta": false,
        "porque": "Incorreta: corresponde a multiplicar indevidamente o resultado real (11,25 mg L⁻¹) pelo volume total V_t / V_x = 5 mais uma vez; na Eq. 26.2, V_t já se cancela entre o termo da amostra e o do padrão."
      }
    ],
    "dicas": [
      "Aplique a Equação 26.2 do Skoog: c_x = (b · c_s) / (m · V_x).",
      "Note que V_t (50,00 mL) afeta tanto o coeficiente angular m quanto o intercepto b na mesma proporção, cancelando-se no quociente b/m.",
      "Verifique as unidades: (adimensional × mg L⁻¹) / (mL⁻¹ × mL) resulta diretamente em mg L⁻¹ na alíquota original V_x."
    ],
    "resolucao": "Como todas as soluções são levadas ao mesmo volume final V_t = 50,00 mL, tem-se A = k(c_x V_x / V_t) + k(c_s / V_t) V_s = b + m V_s. Logo, b/m = (c_x V_x)/c_s = 0,2160 / 0,0480 = 4,500 mL, donde c_x = (4,500 mL × 25,0 mg L⁻¹) / 10,00 mL = 11,25 mg L⁻¹ (Skoog-Fund8, Cap. 26, p. 804).",
    "fonte": {"tipo": "autoral", "referencia": "Skoog-Fund8, Cap. 26, Eq. 26.2 e Exemplo 26.1, p. 804"},
    "revisao": "ia"
  },
  {
    "tipo": "multipla",
    "modulo": "espectrofotometria-uv-vis",
    "enunciado": "Na dosagem de ferro com 1,10-fenantrolina, um analista mede uma amostra sem diluição prévia e obtém absorbância de 2,42 a 510 nm em espectrofotômetro de feixe único que possui 1,0% de luz espúria nessa região espectral. Sobre essa medição, qual diagnóstico e conduta técnica estão corretos?",
    "alternativas": [
      {
        "texto": "Mesmo com 1,0% de luz espúria, o erro fotométrico relativo é mínimo porque absorbâncias acima de 2,0 garantem sinal muito acima do ruído do detector.",
        "correta": false,
        "porque": "Incorreta: com 1,0% de luz espúria (P_s / P_0 = 0,01), a absorbância aparente satura assintoticamente em −log(0,01) = 2,00, e próximo a A > 1,5 o erro relativo σ_c/c cresce acentuadamente por falta de fótons transmitidos."
      },
      {
        "texto": "A leitura está na região de forte desvio instrumental negativo da Lei de Beer e de elevada incerteza relativa σ_c/c; deve-se diluir quantitativamente a solução antes da reação ou após desenvolvimento estável para trabalhar próximo a A ≈ 0,4–1,0.",
        "correta": true,
        "porque": "Correta: segundo Skoog (Cap. 26, p. 808–809; Skoog-Inst5, Cap. 13, Tab. 13-1 e p. 280–284), tanto a luz espúria quanto a propagação do ruído na transmitância (σ_c/c = −0,434 σ_T / (T log T)) tornam concentrações com A > 1,5–2,0 imprecisas e não lineares, sendo a janela ótima em torno de A ≈ 0,434 (Caso I) ou 0,4–1,5."
      },
      {
        "texto": "Basta refazer a leitura a 420 nm (ombro da banda), onde a absortividade molar é menor e a absorbância cai para 0,50 sem precisar diluir.",
        "correta": false,
        "porque": "Incorreta: medir na encosta íngreme da banda em vez do topo plano (λ_max = 510 nm) introduz severo desvio policromático à Lei de Beer devido à largura de banda finita do monocromador (20 nm no aparelho didático)."
      },
      {
        "texto": "Deve-se apenas substituir o branco de reagentes por água pura para reduzir a absorbância medida para dentro da faixa linear.",
        "correta": false,
        "porque": "Incorreta: trocar o branco de reagentes por água pura introduz erro sistemático positivo (deixa de compensar ferro residual nos reagentes) e não corrige a saturação óptica em concentrações altas."
      }
    ],
    "dicas": [
      "Calcule qual é a absorbância máxima teórica quando 1% da luz incidente escapa sem passar pela amostra (A_max = −log 0,01).",
      "Considere o comportamento da função σ_c/c na Eq. 26.8 de Skoog-Fund8 e Fig. 13-4 de Skoog-Inst5.",
      "Avalie por que medir no máximo plano da banda (510 nm) é essencial em aparelhos com largura de banda de 20 nm."
    ],
    "resolucao": "Em altas absorbâncias (A > 1,5–2,0), pequenas frações de radiação espúria acham-se comparáveis à luz transmitida real e achatam a curva de calibração; além disso, a incerteza relativa em concentração dispara quando T → 0. A conduta rigorosa é diluir a amostra quantitativamente e medir novamente no topo plano em λ_max = 510 nm (Skoog-Fund8, p. 808–809; Skoog-Inst5, p. 280–284).",
    "fonte": {"tipo": "autoral", "referencia": "Skoog-Fund8, Cap. 26, p. 808–809; Skoog-Inst5, Cap. 13, p. 280–284"},
    "revisao": "ia"
  },
  {
    "tipo": "multipla",
    "modulo": "espectrofotometria-uv-vis",
    "enunciado": "Um lote de amostras de água natural foi analisado pelo método da 1,10-fenantrolina omitindo-se acidentalmente a etapa de adição de cloridrato de hidroxilamina (NH₂OH·HCl). Sabendo que a amostra continha 60% do ferro como Fe³⁺ hidratado e 40% como Fe²⁺, qual efeito será observado na bancada e no espectro a 510 nm?",
    "alternativas": [
      {
        "texto": "A absorbância a 510 nm refletirá apenas a fração originalmente presente como Fe²⁺ (cerca de 40% do ferro total), subestimando o teor de ferro total porque a 1,10-fenantrolina não forma o complexo vermelho-alaranjado de transferência de carga com Fe³⁺ nessas condições.",
        "correta": true,
        "porque": "Correta: o complexo cromogênico intenso a 510 nm (K_f = 2 × 10²¹, banda de transferência de carga MLCT) é específico para Fe(II), [Fe(phen)₃]²⁺; sem o agente redutor NH₂OH·HCl, o Fe³⁺ não se converte a Fe²⁺ e escapa à quantificação a 510 nm."
      },
      {
        "texto": "O Fe³⁺ oxidará a 1,10-fenantrolina gerando o complexo azul-pálido [Fe(phen)₃]³⁺ em excesso, aumentando a absorbância a 510 nm acima do valor real.",
        "correta": false,
        "porque": "Incorreta: a forma oxidada [Fe(phen)₃]³⁺ é azul-pálido e possui potencial formal de redução muito elevado (+1,11 V em H₂SO₄ 1 M), além de não ser formada pela simples mistura direta de Fe³⁺ aquoso com phen em tampão acetato com a absortividade característica de 510 nm."
      },
      {
        "texto": "Não haverá alteração na leitura a 510 nm, pois o tampão acetato reduz espontaneamente Fe³⁺ a Fe²⁺ à temperatura ambiente.",
        "correta": false,
        "porque": "Incorreta: íons acetato coordenam fracamente Fe³⁺ e não têm poder redutor para convertê-lo a Fe²⁺."
      },
      {
        "texto": "O comprimento de onda máximo desloca-se de 510 nm para 680 nm devido à troca do redutor.",
        "correta": false,
        "porque": "Incorreta: a hidroxilamina apenas fornece elétrons para reduzir Fe³⁺ a Fe²⁺ antes da quelação; ela não atua como ligante na esfera de coordenação do complexo final [Fe(phen)₃]²⁺."
      }
    ],
    "dicas": [
      "Identifique qual estado de oxidação do ferro forma o complexo colorido [Fe(phen)₃]²⁺ medido a 510 nm.",
      "Verifique a função química do cloridrato de hidroxilamina na etapa preparativa anterior à adição de 1,10-fenantrolina.",
      "Lembre o papel do acetato apenas como sistema-tampão de pH."
    ],
    "resolucao": "A 1,10-fenantrolina forma o quelato alaranjado-avermelhado de transferência de carga (λ_max = 510 nm) especificamente com Fe(II). Sem redução prévia por NH₂OH·HCl, a fração em Fe(III) não gera o complexo cromogênico, causando erro sistemático negativo proporcional à fração não reduzida (Skoog-Fund8, Cap. 19 p. 562 e Cap. 26 p. 798–799, 815).",
    "fonte": {"tipo": "autoral", "referencia": "Skoog-Fund8, Cap. 19, p. 562 e Cap. 26, p. 798–799, 815"},
    "revisao": "ia"
  }
]
```
