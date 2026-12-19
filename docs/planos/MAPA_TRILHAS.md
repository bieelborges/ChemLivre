# Mapa Geral de Trilhas, Pré-requisitos e Módulos-Ponte — Chem Livre

> Revisado em 2026-12-14 (revisor-de-docs): partes da Analítica.
> Revisado em 2026-12-15 (revisor-de-docs): partes do Instrumental (M10–M21).

> **Documento interno de arquitetura pedagógica (13/12/2026).**
> **Regra N4b (`CLAUDE.md` e `docs/regras/REFERENCIAS.md`):** o escopo curricular e o encadeamento abaixo foram calibrados a partir de matrizes públicas de Bacharelado em Química (incluindo o PPC 2021.1 e o Percurso Formativo salvos em `referencias-texto/outros/`). **Nunca citar códigos de disciplina, semestres ou documentos internos de universidade na interface pública do site.** Todo conteúdo publicado apoia-se exclusivamente em fontes N1–N3.

---

## 1. Visão macro: Trilhas dimensionadas pelo conteúdo real (sem número fixo de módulos)

> **Critério de granularidade de módulos no Chem Livre:** não existe número fixo de módulos por trilha (o "16" da Inorgânica veio apenas da contagem original de tópicos daquela área em 13/11/2026 — que na prática virou **18 páginas reais** ao desmembrar `8a/8b` e `14a/14b`).
> **Regra pedagógica:** **1 módulo = 1 recorte conceitual coeso que gira em torno de 1 único Recurso Interativo Âncora + 5 a 7 cenas visuais.** Se um tópico exige duas âncoras distintas, vira dois módulos; trilhas introdutórias ou específicas têm menos módulos e trilhas amplas têm quantos módulos o conteúdo pedir (ou se dividem em duas trilhas).

Com os **24 livros N3** e **11 compilações N1** já extraídos em `referencias-texto/`, o Chem Livre cobre integralmente a formação superior em Química:

| Ordem sugerida | Trilha (`coleção Astro`) | Papel formativo e extensão natural | Acervo N1–N3 já pronto em `referencias-texto/` | Estado atual |
|---|---|---|---|---|
| **Trilha 1** | **Química Inorgânica** (`inorganica`) | Piloto da plataforma (estrutura → simetria/OM → ácidos/redox/sólidos → coordenação → blocos s/p/d/f → bioinorgânica) · **18 páginas construídas** (`8a/8b` e `14a/14b`) | Miessler 5ª ed., Housecroft 2ª ed., Cotton & Wilkinson 3ª ed., IUPAC Brief Guide 2015, CRC 84ª ed., tabelas de caracteres, Bondi/Mantina/Clementi | **Construída** (`em-breve`, em revisão no `ROTEIRO_CONFERENCIA.md`) |
| **Trilha 2** | **Química Analítica** (`analitica`) | Quimiometria/estatística, calibração e validação, atividade e equilíbrios simultâneos, marcha qualitativa de cátions/ânions, gravimetria e as 4 volumetrias · **9 módulos** (`docs/planos/PLANO_ANALITICA.md`) | Skoog *Fundamentos* 8ª ed. (Partes I–III e Caps. 18–20), CRC 84ª ed. (Seção 8) | **9/9 contratos e mapas de fontes** em `docs/contratos/analitica-*.md` + `docs/fontes/analitica-*.md`; infra (coleção, rotas, cor `quimiometria`) pronta sem commit; M1 é o próximo a construir |
| **Trilha 3** | **Análise Instrumental** (`instrumental`) | Eletroanalítica (potenciometria, condutimetria/coulometria, voltametria), sinais/óptica, UV-Vis, luminescência, FTIR/Raman, atômica (AAS, ICP-OES/MS e abertura), preparo (ELL/SPE/SPME), CG, CLAE e eletroforese capilar · **12 módulos** (`docs/planos/PLANO_ANALITICA.md`) | Skoog *Análise Instrumental* 5ª ed. (cópia em português), Skoog *Fundamentos* 8ª ed. (cópia em espanhol; Partes IV–VII), Atkins 8ª ed., CRC 84ª ed. (Seções 5, 9 e 10) | **12/12 contratos e 12/12 mapas de fontes revisados** em `docs/contratos/instrumental-*.md` e `docs/fontes/instrumental-*.md`; nenhum módulo construído (famílias de cor existentes: `redox`, `elementos`, `solidos`) |
| **Trilha 4** | **Química Orgânica e Análise Estrutural** (`organica`) | Ligação/estereoquímica, mecanismos polares, aromáticos, carbonila/enolatos, acoplamentos de Pd/pericíclicas, retrossíntese e elucidação estrutural (UV/IV/RMN/EM) · **20 módulos** (`docs/planos/PLANO_ORGANICA.md`) | Solomons Vol. 1 (pt-BR), Bruice, McMurry 7ª ed., IUPAC Blue Book, CRC Organic Properties, Skoog *Instrumental* (Caps. 16–20) | **Plano completo** em `docs/planos/PLANO_ORGANICA.md` (+3 bancadas e +2 equipamentos) |
| **Trilha 5** | **Físico-Química** (`fisico-quimica`) | Gases/Termodinâmica, Potencial Químico/Fases/Soluções, Química Quântica, Cinética e Catálise, Eletroquímica/Corrosão, Coloides (DLVO) e Polímeros · **17 módulos** (`docs/planos/PLANO_FISICO_QUIMICA.md`) | Atkins & de Paula 8ª ed. (1.093 p.), Moore (OCR completo), Atkins *Mundo Quântico*, Solutions Manual 8e, CRC 84ª ed. | **Plano completo** em `docs/planos/PLANO_FISICO_QUIMICA.md` (+3 bancadas) |
| **Trilha 6** | **Química Geral** (`quimica-geral`) | Porta de entrada para ingressantes: matéria/estequiometria, gases, átomo, forças intermoleculares, soluções, termoquímica, cinética e equilíbrio introdutórios · **11 módulos** (`docs/planos/PLANO_QUIMICA_GERAL.md`) | Atkins *Princípios da Química* (OCR completo), Russell Vol. 1, Brady & Humiston Vol. 1 e Vol. 2 (OCR completo) | **Plano completo** em `docs/planos/PLANO_QUIMICA_GERAL.md` |
| **Trilha 7** | **Bioquímica / Química Biológica** (`bioquimica`) | Estrutura 3D e reatividade de biomoléculas (aminoácidos, proteínas, enzimas, carboidratos, lipídeos, ácidos nucleicos), catálise enzimática e metabolismo central · **12 módulos** (`docs/planos/PLANO_BIOQUIMICA.md`) | Lehninger 7ª ed. (5,58 MB), McMurry (Caps. 25–29), PDB (estruturas CC0) | **Plano completo** em `docs/planos/PLANO_BIOQUIMICA.md` (+1 bancada) |
| **Transversal** | **Laboratório Virtual (`/laboratorio`) & Equipamentos (`/equipamentos`)** | Segurança GHS, tratamento de resíduos, bancadas experimentais 3D/2D com zoom molecular e vistas explodidas de instrumentos | Artigos primários N2 (*JACS*, *J. Inorg. Nucl. Chem.*, *J. Chem. Educ.*), Skoog *Instrumental* 5ª ed., normas ISO e manuais técnicos | Bancadas inorgânicas 1–4 e Espectrofotômetro prontos; bancadas analíticas A-2 a A-6 em briefing (`docs/briefings/bancada-analitica-*.md`) e equipamentos em `docs/planos/PLANO_EQUIPAMENTOS.md` |

---

## 2. Grafo de pré-requisitos reais entre Trilhas e Blocos

Este grafo traduz as dependências conceituais reais de um curso superior de Química. No site, ele poderá alimentar um componente leve **"Antes deste módulo, revise..."** no cabeçalho de cada módulo (sem trancar o aluno, apenas orientando a navegação):

```mermaid
flowchart TD
  QG["Trilha 6: Química Geral + Segurança e Resíduos no Lab"]

  subgraph T1["Trilha 1: Inorgânica"]
    I_BAS["M1–M4: Átomo, VSEPR, Simetria e TOM"]
    I_EQ["M5–M8: Ácidos/HSAB, Sólidos, Redox e Blocos s/p"]
    I_COORD["M9–M13: Coordenação, TCC/TCL, Espectros, Equilíbrio e Mecanismos"]
    I_AV["M14–M16: Organometálica, Bloco f e Bioinorgânica"]
  end

  subgraph T2["Trilha 2: Química Analítica (M1–M9)"]
    A_QUIM["M1–M2: Estatística, Calibração e Validação"]
    A_QUAL["M3–M4: Atividade/Equilíbrios Simultâneos e Qualitativa (Cátions/Ânions)"]
    A_CLAS["M5–M9: Gravimetria e Volumetrias (Precipitação, Ácido-Base, EDTA, Redox)"]
  end

  subgraph T3I["Trilha 3: Análise Instrumental (M10–M21)"]
    A_ELET["M10–M12: Eletroanalítica (Potenciometria, Condutimetria/Coulometria, Voltametria)"]
    A_ESP["M13–M18: Sinais/Óptica, UV-Vis, Luminescência, FTIR/Raman e Atômica (AAS, ICP/Abertura)"]
    A_SEP["M19–M21: Preparo e Teoria Cromatográfica, CG e CLAE/Eletroforese/Hifenados (EM)"]
  end

  subgraph T4["Trilha 5: Físico-Química"]
    FQ_TERMO["Termodinâmica Química"]
    FQ_FASES["Potencial Químico, Soluções, Debye–Hückel e Diagramas de Fase"]
    FQ_QUANT["Química Quântica e Espectroscopia Teórica"]
    FQ_CIN["Cinética Química e Catálise"]
    FQ_ESP["Eletroquímica/Corrosão, Coloides (DLVO) e Polímeros"]
  end

  subgraph T3["Trilha 4: Orgânica e Análise Estrutural"]
    O_FUND["Orgânica A: Estrutura, Estereoquímica, Hidrocarbonetos e Aromaticidade"]
    O_MEC["Orgânica B: SN1/SN2/E1/E2, Álcoois, Carbonila e Derivados de Ácidos"]
    O_ELUC["Elucidação Estrutural Orgânica (UV, IV, RMN 1H/13C e EM)"]
    O_SINT["Orgânica C: Enolatos, Acoplamentos Pd, Pericíclicas e Retrossíntese"]
  end

  subgraph T6["Trilha 7: Bioquímica"]
    BIO["Biomoléculas, Cinética Enzimática e Metabolismo"]
  end

  QG --> I_BAS
  QG --> A_QUIM
  QG --> A_QUAL
  QG --> FQ_TERMO
  QG --> O_FUND

  I_BAS --> I_EQ
  FQ_QUANT --> I_COORD
  I_EQ --> I_COORD
  I_COORD --> I_AV

  A_QUIM --> A_CLAS
  A_QUAL --> A_CLAS
  A_CLAS --> A_ELET
  A_CLAS --> A_ESP
  A_CLAS --> A_SEP
  A_ESP --> A_SEP

  FQ_TERMO --> FQ_FASES
  FQ_TERMO --> FQ_CIN
  FQ_FASES --> FQ_ESP
  FQ_FASES -. "base termodinâmica de γ" .-> A_QUAL
  FQ_ESP -. "dupla camada / DLVO e transporte" .-> A_ELET

  O_FUND --> O_MEC
  O_MEC --> O_ELUC
  O_MEC --> O_SINT
  A_ESP -. "instrumentação FTIR" .-> O_ELUC
  O_ELUC -. "interpretação estrutural" .-> A_SEP
  I_AV -. "catálise por Pd / organometálicos" .-> O_SINT

  O_MEC --> BIO
  FQ_CIN --> BIO
  I_AV -. "metaloenzimas" .-> BIO
```

---

## 3. Módulos-Ponte (como evitar repetição entre trilhas)

Uma das maiores vantagens do formato visual com `<Termo>` (`src/data/conceitos.json`) é **não explicar duas vezes a mesma teoria em trilhas diferentes**, e sim criar pontes explícitas com ângulos complementares:

1. **Orbitais, Simetria e Quântica:**
   - *Inorgânica M1, M3, M4 e M11* focam na visualização espacial dos orbitais, grupos de ponto e diagramas qualitativos/semiquantitativos de OM e Tanabe–Sugano.
   - *Físico-Química (Quântica)* foca nos postulados, operadores $\hat{H}\psi = E\psi$, partícula na caixa 1D/3D, oscilador harmônico e rotor rígido.
2. **Atividade, Debye–Hückel e Coloides:**
   - *Analítica M3 e M5* aplicam $\mu$, $\gamma_X$ e a dupla camada elétrica ao cálculo prático de solubilidade, precipitação seletiva e coagulação/peptização no filtro.
   - *Físico-Química (Soluções e Coloides)* deduz o potencial químico $\mu_i = \mu_i^\circ + RT \ln a_i$, a lei limite de Debye–Hückel e o potencial $\zeta$ / teoria DLVO.
3. **Equilíbrios Ácido-Base, Complexos e Redox:**
   - *Inorgânica M5, M7 e M12* tratam tendências estruturais (Brønsted/Lewis/HSAB, diagramas de Latimer/Frost, efeito quelato/macrocíclico).
   - *Analítica M7, M8 e M9* tratam **curvas de titulação, derivadas, constantes condicionais ($K'_{MY}$), tampões, indicadores e erro de ponto final**.
4. **FTIR, RMN e Espectrometria de Massas:**
   - *Instrumental M16 e M21* ensinam **como o instrumento gera o sinal e quantifica**: M16 = interferômetro de Michelson e FFT (e Raman); M21 = ionização por *electrospray* e quadrupolo/MS-MS. **Fora do escopo dos contratos do Instrumental:** EI, TOF e RMN (o Skoog tem os capítulos, mas nenhum módulo M10–M21 os cobre: decisão pendente do Gabriel).
   - *Orgânica (Elucidação Estrutural)* ensina **a resolver a estrutura desconhecida** a partir das bandas de grupo funcional no IV, deslocamentos $\delta$, multiplicidade $J$ ($^1\text{H}$ e $^{13}\text{C}$/DEPT) e rearranjos de fragmentação (McLafferty, tropylium).
5. **Catálise Organometálica e Acoplamentos C–C:**
   - *Inorgânica M14b* apresenta adição oxidativa, eliminação redutiva e ciclos de Wilkinson/Wacker/Monsanto.
   - *Orgânica C* aplica acoplamentos cruzados catalisados por Pd (Suzuki, Heck, Sonogashira) em **retrossíntese**.
6. **Segurança no Laboratório e Tratamento de Resíduos (camada obrigatória em `/laboratorio`):**
   - Toda bancada virtual do Chem Livre deve incluir, antes da saída da prática, o **descarte correto em frasco rotulado / desativação química do resíduo gerado** (ex.: precipitação/neutralização de metais pesados como $\text{Ag}^+$, $\text{Cr(VI)} \to \text{Cr(III)}$, solventes clorados vs não clorados) junto aos pictogramas GHS já previstos em `docs/arquivo/LABORATORIO.md`.
