# Plano da Trilha 4: Química Orgânica e Análise Estrutural (20 módulos)

> **Status:** Planejada no Antigravity (14/12/2026) — **sem código em `src/`** até o fechamento da Inorgânica e das trilhas anteriores.
> **Granularidade orientada pelo conteúdo:** cobre os quatro eixos da formação em Orgânica (*Fundamentos e Estereoquímica*, *Hidrocarbonetos, Radicais e Aromáticos*, *Grupos Funcionais e Mecanismos Polares*, *Formação C–C/Acoplamentos/Pericíclicas/Retrossíntese* e *Elucidação Estrutural Orgânica por UV/IV/RMN/EM*), resultando naturalmente em **20 módulos** (1 âncora visual/3D por módulo).

---

## 1. Acervo N1–N3 já pronto em `referencias-texto/`

- **McMurry 7ª ed.** (`livros/Quimica Organica 7a Ed - McMurry.txt`, 2.572 KB, Caps. 1–31 completos com paginação impressa preservada).
- **Solomons & Fryhle Vol. 1, 10ª ed. pt-BR** (`livros/Quimica Organica Vol 1 - Solomons (2012).txt`, 1.506 KB, Caps. 1–12 em português).
- **Bruice — Fundamentos de Química Orgânica** (`livros/Fundamentos de Quimica Organica - Bruice.txt`, 1.982 KB).
- **IUPAC Blue Book** (`livros/IUPAC Blue Book.txt`, 2.066 KB, N1) + **IUPAC Artigo Nomenclatura Orgânica** (`artigos/...`, N1).
- **CRC Organic Chemical Properties** (`outros/mica Orgânica CRC organic chemical properties.txt`, 1.533 KB, N1) + **CRC Handbook 84ª ed.** ($pK_a$ orgânicos p. 8-45 a 8-56).
- **Skoog — Análise Instrumental 5ª ed.** (Caps. 16–20, p. 342–475: IV, Raman, RMN $^1\text{H}/^{13}\text{C}$ e EM molecular) + arquivos reais **Bruker** no acervo privado (escopo de FID/processamento).

---

## 2. Os 20 módulos da Trilha (`/organica`)

### Bloco I — Estrutura, Reatividade Polar e Estereoquímica (Módulos 1 a 4)

| # | Slug | Módulo | Recurso interativo âncora (topo) | Fontes N1–N3 principais |
|---|---|---|---|---|
| 1 | `ligacao-polaridade-e-ressonancia` | Estrutura, Polaridade e Ressonância em Moléculas Orgânicas | **Construtor de Híbridos de Ressonância e Mapa Eletrostático:** alternar contribuintes válidos × inválidos, ver distribuição de carga formal e superfície de potencial eletrostático 3D | McMurry Caps. 1–2 (p. 1–48); Solomons Caps. 1–2; IUPAC Blue Book |
| 2 | `acidos-bases-e-setas-curvas` | Acidez Orgânica ($pK_a$) e Mecanismos com Setas Curvas | **Simulador de Setas Curvas (HOMO → LUMO):** arrastar o par de elétrons do sítio nucleofílico/básico ao eletrofílico (reprovando setas invertidas ou carbonos pentavalentes!) e comparar os 4 fatores do $pK_a$ (elemento, ressonância, indutivo, hibridização) | McMurry Cap. 2 (p. 49–65) e Cap. 5 (p. 137–165); Solomons Cap. 3; CRC-84 p. 8-45 |
| 3 | `alcanos-cicloalcanos-e-conformacoes` | Conformações de Alcanos e Ciclo-hexanos Substituídos | **Projeção de Newman Viva + Inversão de Cadeira 3D (`ring-flip`):** girar o diedro $\text{C2–C3}$ do butano medindo $E(\theta)$ em $\text{kJ mol}^{-1}$ e inverter o ciclo-hexano mono/dissubstituído comparando interações $1,3$-diaxiais (valores-$A$) | McMurry Caps. 3–4 (p. 73–133); Solomons Cap. 4 |
| 4 | `estereoquimica-e-quiralidade` | Estereoquímica, Quiralidade e Atividade Óptica | **Inspetor 3D Cahn–Ingold–Prelog ($R/S$ e $E/Z$):** sobrepor molécula e imagem especular em 3D, numerar prioridades CIP passo a passo, distinguir enantiômeros, diastereoisômeros e compostos *meso* com plano de simetria interno | McMurry Cap. 9 (p. 289–323); Solomons Cap. 5 *(ponte com Inorgânica M3 Simetria)* |

### Bloco II — Insaturados, Radicais e Sistemas Aromáticos (Módulos 5 a 8)

| # | Slug | Módulo | Recurso interativo âncora (topo) | Fontes N1–N3 principais |
|---|---|---|---|---|
| 5 | `alquenos-e-adicao-eletrofilica` | Alquenos: Carbocátions e Adições Eletrofílicas | **Explorador Régio e Estereosseletivo de Adição:** comparar Markovnikov (com rearranjo de hidreto/metila) × oximercuração × hidroboração-oxidação (*sin* anti-Markovnikov) × íon bromônio cíclico (*anti*) em 3D | McMurry Caps. 6–7 (p. 172–250); Solomons Cap. 8 |
| 6 | `alquinos-e-reacoes-radicalares` | Alquinos, Acetiletos e Reações por Radicais Livres | **Seletor de Redução e Seletividade Radicalar ($\text{Cl}_2 \times \text{Br}_2$):** comparar Lindlar (*cis*) × $\text{Na/NH}_3\text{(l)}$ (*trans*), tautomeria enol → cetona na hidratação e o postulado de Hammond na bromação seletiva × cloração | McMurry Caps. 8 e 10 (p. 259–282, 335–343); Solomons Caps. 7 e 10 |
| 7 | `conjugacao-e-aromaticidade` | Sistemas Conjugados e Aromaticidade (Regra de Hückel) | **Polígono de Frost e Controle Cinético × Termodinâmico:** inscrever anéis de $3\text{ a }8$ vértices para classificar aromático ($4n+2$), antiaromático ($4n$) ou não-aromático (incluindo piridina, pirrol e íons) e variar $T$ na adição $1,2 \times 1,4$ ao butadieno | McMurry Caps. 14–15 (p. 482–538) |
| 8 | `substituicao-aromatica` | Reatividade do Benzeno: $S_E\text{Ar}$, Orientação e $S_N\text{Ar}$ | **Mapa de Orientação *Orto/Para* × *Meta* no Complexo $\sigma$:** escolher o substituinte já presente no anel, inspecionar as 3 estruturas de ressonância do intermediário de Wheland e planejar a ordem correta de síntese de benzenos di/trissubstituídos | McMurry Cap. 16 (p. 547–590) |

### Bloco III — Substituição, Eliminação e Grupos Funcionais Polares (Módulos 9 a 13)

| # | Slug | Módulo | Recurso interativo âncora (topo) | Fontes N1–N3 principais |
|---|---|---|---|---|
| 9 | `substituicao-e-eliminacao-sn1-sn2-e1-e2` | Competição $S_N2$, $S_N1$, $E2$ e $E1$ em Haletos de Alquila | **Matriz Decisória Viva ($S_N2 \times S_N1 \times E2 \times E1$):** combinar substrato ($1^\circ, 2^\circ, 3^\circ$, ciclo-hexano axial/equatorial), nucleófilo/base (forte/fraca, impedida $t\text{-BuO}^-$) e solvente (prótico × aprótico polar) com animação 3D da inversão de Walden e da eliminação *anti*-periplanar | McMurry Cap. 11 (p. 359–399); Solomons Caps. 6–7 |
| 10 | `alcoois-fenois-eteres-e-epoxidos` | Álcoois, Fenóis, Éteres e Abertura de Epóxidos | **Abertura Assimétrica de Epóxidos e Oxidação de Álcoois:** alternar catálise ácida (ataque no C mais substituído) × meio básico (ataque no C menos impedido, ambos com inversão!), ativação por tosilato e reagentes oxidantes brandos (PCC/Dess–Martin) × fortes | McMurry Caps. 17–18 (p. 599–676); Solomons Caps. 11–12 |
| 11 | `aldeidos-e-cetonas-adicao-nucleofilica` | Aldeídos e Cetonas: Adição Nucleofílica à Carbonila | **Trajetória de Bürgi–Dunitz ($107^\circ$) e Transformações da Carbonila:** visualizar o ataque ao orbital $\pi^*$ em 3D, reversibilidade de hidratos/acetais, formação de iminas (pH ótimo $\sim 4{,}5$) × enaminas e reação de Wittig | McMurry Cap. 19 (p. 686–739) |
| 12 | `acidos-carboxilicos-e-derivados-acilicos` | Ácidos Carboxílicos e Substituição Nucleofílica Acílica | **Escada de Reatividade Acílica (Intermediário Tetraédrico):** tentar interconverter cloreto de acila, anidrido, tioéster, éster, amida e carboxilato vendo por que a reação só desce a escada da capacidade do grupo abandonador ($pK_a$ do ácido conjugado!) | McMurry Caps. 20–21 (p. 751–829) |
| 13 | `aminas-diazonio-e-heterociclos` | Aminas, Sais de Diazônio e Heterociclos Aromáticos | **Comparador de Basicidade e Rotas de Aminas:** contrastar disponibilidade do par isolado em alquilamina, anilina, amida, piridina e pirrol, e construir aminas limpas sem polialquilação (Gabriel, azida, aminação redutiva) + versátil química de Sandmeyer | McMurry Cap. 24 (p. 916–961) |

### Bloco IV — Formação de Ligação C–C, Pericíclicas e Retrossíntese (Módulos 14 a 17)

| # | Slug | Módulo | Recurso interativo âncora (topo) | Fontes N1–N3 principais |
|---|---|---|---|---|
| 14 | `enoles-enolatos-e-alquilacao-alfa` | Química no Carbono $\alpha$: Enóis e Enolatos Cinético × Termodinâmico | **Seletor de Enolato em Cetonas Assimétricas:** escolher base/temperatura ($\text{LDA/THF}$ a $-78\ ^\circ\text{C}$ × $\text{EtONa/EtOH}$ a $25\ ^\circ\text{C}$) para gerar seletivamente o enolato menos ou mais substituído, mais síntese malônica e acetoacética | McMurry Cap. 22 (p. 841–868) |
| 15 | `condensacoes-carbonilicas-e-michael` | Condensações Aldólica e de Claisen, Adição de Michael e Robinson | **Construtor de Ligações C–C Carbonílicas:** alinhar doador (enolato/enamina/cuprato de Gilman) e aceptor (aldeído, éster ou enona $\alpha,\beta$-insaturada $1,2 \times 1,4$) até fechar o anel ciclo-hexenônico de Robinson | McMurry Cap. 23 (p. 877–905) |
| 16 | `acoplamentos-de-paladio-e-periciclicas` | Acoplamentos Catalisados por Paládio e Reações Pericíclicas | **Simetria de Orbitais de Fronteira (Woodward–Hoffmann) + Acoplamentos Cruzados:** girar fases de HOMO/LUMO sob calor ($\Delta$) × luz ($h\nu$) em eletrocíclicas (conrotatório × disrotatório), Diels–Alder *endo* e Cope/Claisen, mais Suzuki, Heck e Sonogashira | McMurry Caps. 10.8, 14.4 e 30 (p. 346, 492, 1178–1199) *(ponte direta com Inorgânica M14b)* |
| 17 | `grupos-protetores-e-retrossintese` | Grupos Protetores, Quimiosseletividade e Retrossíntese | **Árvore de Retrossíntese Interativa ($\Rightarrow$):** desconectar ligações-alvo ($1,3$-diO, $1,5$-diCO, álcoois, biarilas) em síntons com polaridade natural ou invertida (*umpolung*) e proteger grupos incompatíveis (acetal/silil éter) para executar a rota direta sem subprodutos | McMurry Caps. 8.9, 17.8, 19.10 e 23; Bruice |

### Bloco V — Elucidação Estrutural de Moléculas Orgânicas (Módulos 18 a 20)

| # | Slug | Módulo | Recurso interativo âncora (topo) | Fontes N1–N3 principais |
|---|---|---|---|---|
| 18 | `elucidacao-uv-iv-e-espectrometria-de-massas` | Determinação Estrutural I: IDH, UV-Vis, IV Funcional e Fragmentação em Massas | **Decodificador de Fórmula, IV e Fragmentos $m/z$:** calcular o índice de deficiência de hidrogênio (IDH), reconhecer envelopes diagnósticos no IV ($\text{O–H, N–H, C}\equiv\text{N, C=O}$) e identificar $M^{+\bullet}$, regra do $\text{N}$, isótopos $M+2$ ($\text{Cl/Br}$), clivagem $\alpha$ e rearranjo de McLafferty | McMurry Caps. 12 e 14.7 (p. 408–434, 500–504); Skoog-Inst5 Caps. 17 e 20 *(ponte com Instrumental M7 e M12)* |
| 19 | `elucidacao-rmn-1h-e-13c` | Determinação Estrutural II: RMN de $^1\text{H}$, $^{13}\text{C}$ e DEPT | **Simulador de Equivalência, Deslocamento $\delta$ e Árvore de Multiplicidade ($J$):** tocar num grupo de prótons ou carbonos da molécula 3D para iluminar o sinal correspondente, construir dubletos de dubletos ($J_{ab} \neq J_{ac}$) e cruzar $^{13}\text{C}$ com DEPT-90/135 ($\text{CH}_3, \text{CH}_2, \text{CH}, \text{C}_q$) | McMurry Cap. 13 (p. 440–470); Solomons Cap. 9; Skoog-Inst5 Cap. 19 |
| 20 | `laboratorio-de-elucidacao-integrada` | Desafio Integrado de Elucidação Estrutural (1D e noções de 2D) | **Mesa do Espectroscopista Orgânico:** resolver moléculas desconhecidas cruzando simultaneamente EM + IV + $^1\text{H}$-RMN (com troca por $\text{D}_2\text{O}$) + $^{13}\text{C}$/DEPT e mapa de correlação 2D (COSY/HSQC), validando cada fragmento até fechar a estrutura completa | McMurry Caps. 12–13; Skoog-Inst5 Caps. 19–20 |

---

## 3. Bancadas e Equipamentos conectados à Trilha 4

- **Bancadas Virtuais previstas (`/laboratorio`):**
  1. **Extração Líquido-Líquido Ácido-Base e Recristalização/Ponto de Fusão** (separar mistura de ácido carboxílico, amina e neutro aromático usando $\text{NaHCO}_3, \text{NaOH}, \text{HCl}$ + CCD de acompanhamento — conecta M2, M10, M13 e Instrumental M10).
  2. **Síntese do Ácido Acetilsalicílico ou Acetato de Isoamila + Acompanhamento por CCD e FTIR-ATR** (esterificação/acilação, purificação, teste com $\text{FeCl}_3$ para fenol residual e confirmação do desaparecimento da banda fenólica no IV — conecta M12 e M18).
  3. **Reação Aldólica Cruzada (Dibenzalacetona) ou Redução Estereosseletiva com $\text{NaBH}_4$** (conecta M11, M15 e M19).
- **Equipamentos "Por Dentro" previstos (`/equipamentos`):**
  1. **Espectrômetro de RMN Supercondutor com Transformada de Fourier (`rmn-supercondutor`)**: criostato de $\text{He}$ líquido ($4{,}2\text{ K}$) + camisa de $\text{N}_2$ líquido ($77\text{ K}$), solenoide supercondutor ($\text{NbTi/Nb}_3\text{Sn}$), bobinas de homogeneização (*shims*), sonda RF de pulso/recepção do FID, *spinner* pneumático com tubo de $5\text{ mm}$ e canal de trava de deutério (*lock* $^2\text{H}$) — fonte: **Skoog-Inst5** Cap. 19 Seção 19C (p. 419–424, Fig. 19-16).
  2. **Espectrômetro de Massas Quadrupolar / Tempo de Voo (`espectrometro-de-massas`)**: fonte de impacto eletrônico (EI $70\text{ eV}$) × *electrospray* (ESI), hastes hiperbólicas RF/DC do quadrupolo, tubo livre de campo com refletor do TOF e multiplicador de elétrons — fonte: **Skoog-Inst5** Cap. 20 Seções 20B–20C (p. 446–465).
