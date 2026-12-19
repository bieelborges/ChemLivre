# Plano da Trilha 5: Físico-Química (17 módulos)

> **Status:** Planejada no Antigravity (14/12/2026) — **sem código em `src/`**.
> **Granularidade orientada pelo conteúdo:** cobre todos os sete eixos formativos da Físico-Química na graduação (*Termodinâmica*, *Equilíbrio de Fases e Soluções*, *Química Quântica e Espectroscopia Teórica*, *Cinética e Catálise*, *Eletroquímica e Corrosão*, *Superfícies e Coloides* e *Ciência dos Polímeros*) em **17 módulos** (1 âncora gráfica/3D por módulo, sem fundir Coloides com Polímeros).

---

## 1. Acervo N1–N3 já pronto em `referencias-texto/`

- **Atkins & de Paula — Physical Chemistry, 8ª ed.** (`livros/Atkins & de Paula - Physical Chemistry 8e (ING).txt`, 3.753 KB, 1.093 páginas DjVu completas, Caps. 1–25) + *Student Solutions Manual 8e* (753 KB).
- **W. J. Moore — Físico-Química** (`ufsc-graduacao/...Livro_de_Fisico_Quimica_-_Moore.txt`, 1.163 KB, OCR completo em pt-BR).
- **Atkins — Mundo Quântico** (`livros/Atkins mundo quantico.txt`, 199 KB, pt-BR) + **Livro Físico-Química I** (`livros/Livro Fisico -Quimica I.txt`, 190 KB, pt-BR).
- **CRC Handbook 84ª ed.** (`outros/crc handbook.txt`, 6.199 KB, N1: propriedades termodinâmicas padrão $\Delta_f H^\circ, \Delta_f G^\circ, S^\circ$, constantes críticas de van der Waals, condutividades e constantes espectroscópicas diatômicas) + **IUPAC Nomenclatura de Polímeros** (`artigos/IUPAC Artigo Nomenclatura Polímeros.txt`, N1).

---

## 2. Os 17 módulos da Trilha (`/fisico-quimica`)

### Bloco I — Gases, Termodinâmica e Equilíbrio de Fases/Soluções (Módulos 1 a 7)

| # | Slug | Módulo | Recurso interativo âncora (topo) | Fontes N1–N3 principais |
|---|---|---|---|---|
| 1 | `gases-reais-e-estados-correspondentes` | Gases Reais, Isotermas Críticas e Estados Correspondentes | **Superfície $p\text{–}V\text{–}T$ de van der Waals e Fator $Z(p_r, T_r)$:** variar atração ($a$) e volume excluído ($b$), cruzar a temperatura de Boyle e o ponto crítico $(T_c, p_c, V_c)$ e ver todos os gases colapsarem na curva universal de estados correspondentes | Atkins 8e Cap. 1 (p. 3–27); Moore; CRC-84 Seção 6 |
| 2 | `primeira-lei-e-termoquimica` | Primeira Lei: Trabalho, Energia Interna, Entalpia e Kirchhoff | **Pistão Termodinâmico ($p\text{–}V$):** comparar a área de trabalho em expansão livre, irreversível em 1 degrau, multidegraus, isotérmica reversível e adiabática ($\gamma = C_p/C_V$), mais dependência de $\Delta_r H^\circ(T)$ pela Lei de Kirchhoff | Atkins 8e Cap. 2 (p. 28–75); Moore |
| 3 | `segunda-lei-entropia-e-gibbs` | Segunda e Terceira Leis: Ciclo de Carnot, Entropia Estatística e Energia de Gibbs | **Máquina de Carnot ($p\text{–}V$ e $T\text{–}S$) + Microestados de Boltzmann ($S = k_B \ln W$):** executar os 4 tempos do ciclo medindo eficiência $\eta = 1 - T_f/T_q$, contar microestados de partículas/energia e explorar $\Delta G = \Delta H - T\Delta S$ | Atkins 8e Cap. 3 (p. 76–116) e Cap. 16 (p. 560–580) |
| 4 | `potencial-quimico-e-fases-puras` | Potencial Químico e Transformações Físicas de Substâncias Puras | **Cruzamento das Curvas $\mu(T, p) \to$ Diagrama de Fases $p\text{–}T$:** inclinar as retas $\mu_{\text{sól}}, \mu_{\text{líq}}, \mu_{\text{gás}}$ (onde $\partial\mu/\partial T = -S_m$ e $\partial\mu/\partial p = V_m$, destacando a anomalia da água/gelo!) e gerar as fronteiras de Clapeyron e Clausius–Clapeyron | Atkins 8e Cap. 4 (p. 117–135) |
| 5 | `misturas-solucoes-reais-e-coligativas` | Termodinâmica de Misturas, Soluções Não-Ideais e Propriedades Coligativas | **Explorador de Raoult/Henry e Abaixamento de $\mu_{\text{solvente}}$:** ajustar interação $A\text{–}B$ (desvios positivos e negativos de Raoult, atividade $a_i = \gamma_i x_i$) e ver como a entropia de mistura baixa $\mu_A(l)$, provocando simultaneamente elevação ebulioscópica, abaixamento crioscópico e pressão osmótica $\Pi$ | Atkins 8e Cap. 5 (p. 136–173) |
| 6 | `diagramas-de-fases-binarios-e-ternarios` | Diagramas de Fases Binários e Ternários | **Coluna de Destilação com Regra da Alavanca + Triângulo de Gibbs–Roozeboom:** caminhar pelos pratos teóricos em diagramas $T\text{–}x$ (incluindo azeótropos de máximo/mínimo), resfriar ligas eutéticas sólido-líquido e ler linhas de amarração (*tie-lines*) num diagrama ternário líquido-líquido | Atkins 8e Cap. 6 (p. 174–199) |
| 7 | `equilibrio-quimico-termodinamico` | Energia Livre de Reação, Avanço $\xi$ e Equação de van 't Hoff | **Vale de Energia de Gibbs $G(\xi)$:** acompanhar a entropia de mistura dos reagentes/produtos criar o mínimo $\Delta_r G = (\partial G/\partial\xi)_{p,T} = 0$ em $Q = K$, e perturbar $T$ (van 't Hoff $\ln K \times 1/T$) e $p$ vendo o fundo do vale deslizar | Atkins 8e Cap. 7 (p. 200–215) |

### Bloco II — Química Quântica e Espectroscopia Teórica (Módulos 8 a 12)

| # | Slug | Módulo | Recurso interativo âncora (topo) | Fontes N1–N3 principais |
|---|---|---|---|---|
| 8 | `origens-e-postulados-quanticos` | Falha da Física Clássica, Dualidade e Postulados da Mecânica Quântica | **Laboratório Corpo Negro + Fotoelétrico + Pacote de Ondas de Heisenberg:** eliminar a catástrofe do ultravioleta com $E = h\nu$, arrastar frequência/intensidade no efeito fotoelétrico e comprimir $\Delta x$ vendo $\Delta p$ alargar na transformada de Fourier do pacote de ondas | Atkins 8e Cap. 8 (p. 243–276); Atkins *Mundo Quântico* |
| 9 | `particula-na-caixa-e-tunelamento` | Partícula na Caixa (1D a 3D), Degenerescência e Tunelamento Quântico | **Poço Quântico e Barreira de Tunelamento:** variar comprimento $L$ (ligando diretamente à cor de polienos conjugados como o $\beta$-caroteno!), inspecionar nós de $\psi_n$ e $|\psi_n|^2$, quebrar degenerescência na caixa quadrada $\to$ retangular 2D e atravessar uma barreira finita ($T \propto e^{-2\kappa L}$, STM!) | Atkins 8e Cap. 9 Seções 9.1–9.2 (p. 277–293) |
| 10 | `oscilador-harmonico-rotor-e-rovibracional` | Oscilador Harmônico, Rotor Rígido e Espectros Rotovibracionais | **Poço Parabólico × Morse + Ramos P, Q e R:** comparar níveis equidistantes harmônicos (com energia de ponto zero $\frac{1}{2}\hbar\omega$ e penetração clássica proibida!) com a dissociação de Morse, acoplados ao rotor rígido $E_J = B J(J+1)$ formando a estrutura fina rotovibracional do $\text{HCl/CO}$ | Atkins 8e Caps. 9.3–9.4 e 13 (p. 294–315, 430–465); CRC-84 p. 9-80 |
| 11 | `atomos-multieletronicos-spin-e-termos` | Átomos Hidrogenoides, Antissimetria de Pauli e Símbolos de Termo ($^{2S+1}L_J$) | **Acoplador Vetorial Russell–Saunders e Regras de Hund:** visualizar a precessão de $\vec{L}$ e $\vec{S}$ formando $\vec{J}$, deduzir os microestados e termos fundamentais ($d^2 \to {}^3F$, $p^2 \to {}^3P, {}^1D, {}^1S$) e as regras de seleção atômicas ($\Delta L = \pm 1, \Delta S = 0$) | Atkins 8e Cap. 10 (p. 320–361) *(ponte direta com Inorgânica M1 e M11)* |
| 12 | `estrutura-eletronica-molecular-quantica` | Born–Oppenheimer, Método Variacional e Teoria de Hückel | **Superfície de $\text{H}_2^+$ e Matriz Secular de Hückel:** deslizar a distância internuclear $R$ acompanhando a integral de recobrimento $S$, de Coulomb e de ressonância ($\alpha, \beta$) gerarem o poço ligante $\sigma_g$ e antiligante $\sigma_u^*$, e diagonalizar sistemas $\pi$ conjugados | Atkins 8e Cap. 11 (p. 362–403) *(ponte com Inorgânica M4 e Orgânica M7)* |

### Bloco III — Cinética, Eletroquímica/Corrosão, Coloides e Polímeros (Módulos 13 a 17)

| # | Slug | Módulo | Recurso interativo âncora (topo) | Fontes N1–N3 principais |
|---|---|---|---|---|
| 13 | `cinetica-integrada-e-mecanismos-complexos` | Leis de Velocidade, Estado Estacionário e Reações Complexas | **Simulador de Perfis Temporais ($A \to I \to P$ e $A \rightleftharpoons B$):** alternar ordens $0, 1, 2$ nos gráficos linearizados, testar quando a aproximação do estado estacionário ($\text{d}[I]/\text{d}t \approx 0$) e o pré-equilíbrio valem, e explorar reações em cadeia/Lindemann | Atkins 8e Caps. 22–23 (p. 791–850) |
| 14 | `dinamica-de-reacao-eyring-e-catalise` | Teoria das Colisões, Complexo Ativado (Eyring) e Catálise (Homogênea e Superficial) | **Superfície de Energia Potencial 2D (Sela $\ddagger$) + Isoterma de Langmuir:** percorrer a coordenada de reação extraindo $\Delta^\ddagger H^\circ$ e $\Delta^\ddagger S^\circ$ pelo gráfico de Eyring $\ln(k/T) \times 1/T$, e simular cobertura fracionária $\theta = K p / (1 + K p)$ em catálise heterogênea (Langmuir–Hinshelwood) | Atkins 8e Caps. 22, 24 e 25 (p. 815, 869–935) |
| 15 | `eletroquimica-dinamica-e-corrosao` | Cinética de Eletrodo (Butler–Volmer), Diagramas de Pourbaix e Corrosão | **Curvas de Polarização de Evans/Tafel + Mapa de Pourbaix ($E\text{–pH}$):** cruzar a oxidação anódica do ferro com a redução catódica do $\text{O}_2/\text{H}^+$ para achar $E_{\text{corr}}$ e $i_{\text{corr}}$, ativar um ânodo de sacrifício de $\text{Zn/Mg}$ e navegar pelas zonas de imunidade, corrosão e passivação | Atkins 8e Caps. 7.7–7.9, 21 e 25.8 (p. 216, 756, 938) *(ponte com Instrumental M2/M3)* |
| 16 | `superficies-interfaces-e-coloides` | Química de Superfícies, Fenômenos Eletrocinéticos e Estabilidade Coloidal (DLVO) | **Curva de Energia Potencial DLVO e Potencial Zeta ($\zeta$):** somar repulsão eletrostática da dupla camada (dependente da força iônica e valência Schulze–Hardy!) com atração de van der Waals, vendo a barreira desaparecer e as micelas/coloides coagularem | Atkins 8e Caps. 18–19 e 25 (p. 620, 680, 909) *(ponte com Analítica M5 Gravimetria)* |
| 17 | `ciencia-dos-polimeros` | Ciência dos Polímeros: Massas Molares Médias, Conformação e Transições Térmicas | **Distribuição $\bar{M}_n \times \bar{M}_w$ e Termograma $T_g / T_m$:** comparar polimerização em etapas (Carothers, $p \to 1$) × em cadeia, ver como cadeias longas puxam $\bar{M}_w > \bar{M}_n$ (dispersidade $\text{Đ} = \bar{M}_w/\bar{M}_n$), novelo aleatório ($\langle r^2 \rangle^{1/2} \propto N^{1/2}$) e transição vítrea vs fusão semicristalina | Atkins 8e Cap. 19 (p. 652–696); McMurry Cap. 31 (p. 1206–1220); IUPAC Polímeros N1 |

---

## 3. Bancadas conectadas à Trilha 5 (`/laboratorio`)

1. **Cinética da Inversão da Sacarose ou *Clock Reaction* Iodeto–Persulfato com Variação de Temperatura (Arrhenius/Eyring)** — conecta M13 e M14 (escopo verificado nas práticas experimentais do acervo).
2. **Diagrama Ternário de Solubilidade Líquido-Líquido (Água / Ácido Acético / Acetato de Etila ou Clorofórmio)** — titulação até turvação construindo a curva binodal ao vivo (conecta M6).
3. **Corrosão Galvânica e Proteção Catódica com Indicador Ferroxil** (azul da Prússia no ânodo de $\text{Fe}^{2+}$ vs fenolftaleína rósea no cátodo gerando $\text{OH}^-$ — conecta M15!).
