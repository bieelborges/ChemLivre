# Mapa Geral de Fontes N1–N3 — Trilha de Físico-Química (17 módulos)

> **Gerado em:** 14/12/2026 (Antigravity) · Hierarquia conforme `docs/regras/REFERENCIAS.md` · Plano: `docs/planos/PLANO_FISICO_QUIMICA.md`.
> **Regra inegociável:** todo texto do site é escrito 100% em palavras próprias em **pt-BR** (padrão ensino superior, terminologia IUPAC/SBQ) e cita **livro, edição e página impressa conferida**; todo dado numérico em `src/data/*.json` cita N1 (CRC Handbook / IUPAC / NIST) ou tabela impressa N3 verificada. Materiais N4b (`referencias-texto/outros/`, `aulas/`, `relatorios-e-tcc/`) servem **exclusivamente como baliza de escopo** (jamais citados nem copiados). Lacunas não localizadas no acervo ficam explicitamente marcadas como `[PENDENTE_FONTE]`.

---

## 1. Obras-base conferidas em `referencias-texto/`

| Código curto | Obra completa | Nível | Arquivo em `referencias-texto/` | Conferência de paginação e observações |
|---|---|---|---|---|
| **Atkins-FQ8** | P. Atkins, J. de Paula, *Atkins' Physical Chemistry*, 8ª ed., Oxford University Press, 2006 | **N3** | `livros/Atkins & de Paula - Physical Chemistry 8e (ING).txt` (1.093 p. DjVu; Caps. 1–25, Apêndices 1–3 e *Data section*) | **Obra principal da trilha.** Paginação impressa conferida no texto e sumário (DjVu 19–27): Parte 1 p. 1–240 (`p_DjVu = p_imp + 28`); Parte 2 p. 241–744 (`p_DjVu = p_imp + 28`); Parte 3 e *Data section* p. 745–1027 (`p_DjVu = p_imp + 26`). Texto em inglês; redigir tudo em pt-BR autoral. |
| **Atkins-FQ8-SSM** | C. Trapp, C. Giunta, M. Cady, *Student Solutions Manual to Accompany Atkins' Physical Chemistry*, 8ª ed. | **N3** | `livros/Atkins - Physical Chemistry 8e - Student Solutions Manual.txt` | Apoio para conferência numérica de exercícios ímpares e problemas de referência. |
| **Moore-FQ2** | W. J. Moore, *Físico-Química*, Vol. 2 (trad. 4ª ed. americana, H. L. Chun, I. Jordan, M. C. Ferreroni), Edgard Blücher, 1976 | **N3** | `ufsc-graduacao/1_-_Disciplinas_Qui_mica_Fi_sico-qui_mica_Teo_rica_QMC5402_QMC5404_Livro_de_Fisico_Quimica_-_Moore.txt` | **Somente Volume 2 disponível** (Caps. 10–20, p. 385–845; texto em pt-BR com ruídos pontuais de OCR no sumário). **Atenção:** `livros/Livro de Fisico Quimica - Moore.txt` contém apenas 60 marcadores de página vazios (`=== p. 1..60 (PDF) ===`), portanto o **Vol. 1 (Caps. 1–9: Gases e Termodinâmica)** está `[PENDENTE_FONTE]`. |
| **Atkins-MQ** | P. Atkins, L. Jones, *Princípios de Química* — Cap. 1: *Átomos: O Mundo Quântico* | **N3** | `livros/Atkins mundo quantico.txt` (e obra completa em `livros/Atkins principios da quimica.txt`) | Cap. 1 completo em pt-BR: Seções 1.1–1.21, p. 113–160 (`p_imp = p_PDF + 112` a partir da p. 2 PDF = p. 114). Apoio introdutório para o Módulo 8 (dualidade, fótons, Heisenberg). |
| **Silva-FQ1** | R. C. B. da Silva, *Físico-Química*, EdUECE / UAB, Fortaleza, 2019 | **N3** | `livros/Livro Fisico -Quimica I.txt` | Obra introdutória em pt-BR (p. 5–111): Caps. 1–6 (Conservação de energia p. 7–18, Gases p. 19–34, 1ª Lei p. 35–52, Termoquímica p. 53–70, 2ª Lei p. 71–94, Energia livre e espontaneidade p. 95–110). Apoio conceitual para os Módulos 1–3 e 7 (o próprio autor declara foco conceitual com simplificações matemáticas). |
| **McMurry-7** | J. McMurry, *Química Orgânica*, 7ª ed. (trad. espanhol no acervo) | **N3** | `livros/Quimica Organica 7a Ed - McMurry.txt` | Cap. 31 (*Polímeros sintéticos*, p. 1206–1220 + problemas até p. 1224): polimerização em cadeia, em etapas, estereoquímica e transições térmicas ($T_g, T_m$). |
| **CRC-84** | D. R. Lide (ed.), *CRC Handbook of Chemistry and Physics* (84ª ed. no prefácio; páginas com `© 2000`) | **N1** | `outros/crc handbook.txt` | Fonte primária para constantes de van der Waals (PDF p. 1020), constantes críticas (`[PENDENTE_FONTE]` conferir página impressa da Seção 6 vs PDF p. 803), dados termodinâmicos padrão (PDF p. 841+), série eletroquímica (PDF p. 1217–1227) e propriedades orgânicas. *Nota de auditoria:* confirmar edição exata do PDF via imagem antes de publicar JSON final. |
| **IUPAC-Pol** | R. C. Hiorns et al., *A brief guide to polymer nomenclature (IUPAC Technical Report)*, *Pure Appl. Chem.* 84(10), 2167–2169, 2012 | **N1** | `artigos/IUPAC Artigo Nomenclatura Polímeros.txt` | Definições oficiais IUPAC de polímero vs macromolécula, dispersidade $\text{Đ} = \bar{M}_m / \bar{M}_n$, qualificadores de copolímeros e nomenclatura baseada em fonte/estrutura. |
| **NIST / CODATA** | CODATA Fundamental Physical Constants ($R, k_B, h, N_A, F, e$) e NIST Chemistry WebBook | **N1** | Online oficial (`physics.nist.gov`, `webbook.nist.gov`) | Constantes físicas fundamentais exatas do SI revisado e dados termofísicos de referência quando não tabulados na *Data section* de Atkins-FQ8. |

---

## 2. Mapeamento módulo a módulo (17 módulos)

### Bloco I — Gases, Termodinâmica e Equilíbrio de Fases/Soluções (Módulos 1 a 7)

| # | Slug | Título do módulo | Fontes N3 principais (capítulos e páginas conferidas) | Fontes N1 de dados | Lacunas / `[PENDENTE_FONTE]` |
|---|---|---|---|---|---|
| **1** | `gases-reais-e-estados-correspondentes` | Gases Reais, Isotermas Críticas e Estados Correspondentes | **Atkins-FQ8** Cap. 1 (p. 3–27: Seções 1.1–1.5; Tab. 1.1 p. 4, Tab. 1.2 p. 9, Virial p. 15–17, vdW p. 17–21, Ex. 1.4 p. 18–19, Estados correspondentes p. 21–22); **Silva-FQ1** Cap. 2 (p. 19–34) | **Atkins-FQ8** *Data section* Tab. 1.4, 1.5, 1.6 (p. 991–992); **CRC-84** vdW (PDF p. 1020) e constantes críticas | **Moore Vol. 1** `[PENDENTE_FONTE]` (ausente no acervo); discrepância menor entre $a(\text{CO}_2)$ do Ex. 1.4 (p. 19: `3,592`) e Tab. 1.6 (p. 992: `3,610`) a padronizar pela Tab. 1.6 no JSON |
| **2** | `primeira-lei-e-termoquimica` | Primeira Lei: Trabalho, Energia Interna, Entalpia e Kirchhoff | **Atkins-FQ8** Cap. 2 (p. 28–75: Seções 2.1–2.12; trabalho de expansão p. 33–37, calorimetria e $\Delta H$ p. 37–46, Tab. 2.2 p. 45, adiabáticas p. 47–49, termoquímica/Hess/Kirchhoff p. 49–57, diferenciais exatas e Joule–Thomson p. 57–67); **Silva-FQ1** Caps. 1, 3 e 4 (p. 7–18, 35–70) | **Atkins-FQ8** *Data section* Tab. 2.2–2.8 (p. 992–1002); **CRC-84** dados termodinâmicos (PDF p. 841+) | **Moore Vol. 1** `[PENDENTE_FONTE]` |
| **3** | `segunda-lei-entropia-e-gibbs` | Segunda e Terceira Leis: Ciclo de Carnot, Entropia Estatística e Energia de Gibbs | **Atkins-FQ8** Cap. 3 (p. 76–116: Seções 3.1–3.9; Carnot p. 82–86, Trouton p. 88–89, Terceira Lei p. 92–94, Helmholtz e Gibbs p. 94–100, $dG = Vdp - SdT$ e Gibbs–Helmholtz p. 105–109, fugacidade p. 111–112) + Cap. 16 Seções 16.1 e 16.4 (p. 561–564, 575–576: $S = k_B \ln W$); **Silva-FQ1** Caps. 5 e 6 (p. 71–110) | **Atkins-FQ8** *Data section* Tab. 2.5, 2.7, 3.2, 3.6 (p. 993–1001, 1003); CODATA ($k_B, R$) | **Moore Vol. 1** `[PENDENTE_FONTE]` |
| **4** | `potencial-quimico-e-fases-puras` | Potencial Químico e Transformações Físicas de Substâncias Puras | **Atkins-FQ8** Cap. 4 (p. 117–135: Seções 4.1–4.7; diagramas de fases $\text{H}_2\text{O}/\text{CO}_2/\text{He}$ p. 117–121, critério $\mu_\alpha = \mu_\beta$ p. 122, variação de $\mu$ com $T$ e $p$ e Ex. 4.1 p. 122–125, Clapeyron e Clausius–Clapeyron p. 126–129, Ehrenfest p. 129–131) | **Atkins-FQ8** *Data section* Tab. 2.3 (p. 993) e Tab. 3.2 (p. 1003); **CRC-84** pontos triplos (PDF p. 25–26) | **Moore Vol. 1** `[PENDENTE_FONTE]`; verificar densidades exatas de fases sólidas/líquidas fora da água no CRC-84 antes de gerar JSON |
| **5** | `misturas-solucoes-reais-e-coligativas` | Termodinâmica de Misturas, Soluções Não-Ideais e Propriedades Coligativas | **Atkins-FQ8** Cap. 5 (p. 136–173: Seções 5.1–5.9; grandezas molares parciais p. 136–141, $\Delta_{\text{mix}}G/\Delta_{\text{mix}}S$ p. 141–143, Raoult e Henry p. 143–151, coligativas p. 151–158, atividade de solvente/soluto/Margules/Debye–Hückel p. 158–168) | **Atkins-FQ8** *Data section* Tab. 5.1 (p. 1003) e Tab. 5.2 ($K_f, K_b$, p. 1004) | **Moore Vol. 1** `[PENDENTE_FONTE]`; ponte explícita com Analítica M3 (`atividade-e-equilibrios`) para não duplicar Debye–Hückel |
| **6** | `diagramas-de-fases-binarios-e-ternarios` | Diagramas de Fases Binários e Ternários | **Atkins-FQ8** Cap. 6 (p. 174–199: Seções 6.1–6.6; regra das fases p. 174–176, diagramas $p\text{–}x$ e $T\text{–}x$ p. 177–184, regra da alavanca Eq. 6.7 p. 182, azeótropos p. 183–184, líquido-líquido UCST/LCST p. 185–189, eutéticos sólido-líquido p. 189–193) | **Atkins-FQ8** Cap. 6 p. 194 cita Stead & Stead, *J. Chem. Educ.* 67, 385 (1990) para sistemas ternários | **Diagramas ternários líquido–líquido (Gibbs–Roozeboom):** escopo confirmado em N4b, porém **ausente no corpo do Atkins-FQ8 e de Moore-FQ2** $\to$ `[PENDENTE_FONTE]` obter artigo N2 (ex.: Stead & Stead 1990 ou dados binodais primários) para curva binodal e linhas de amarração |
| **7** | `equilibrio-quimico-termodinamico` | Energia Livre de Reação, Avanço $\xi$ e Equação de van 't Hoff | **Atkins-FQ8** Cap. 7 Seções 7.1–7.4 (p. 200–215: mínimo de $G(\xi)$, $\Delta_r G^\circ = -RT \ln K$, resposta à pressão e van 't Hoff, Impacto 7.1 diagramas de Ellingham p. 215); **Silva-FQ1** Cap. 6.2–6.3 (p. 100–106) | **Atkins-FQ8** *Data section* Tab. 2.5 e 2.7 (p. 993–1001) | **Moore Vol. 1** `[PENDENTE_FONTE]` |

### Bloco II — Química Quântica e Espectroscopia Teórica (Módulos 8 a 12)

| # | Slug | Título do módulo | Fontes N3 principais (capítulos e páginas conferidas) | Fontes N1 de dados | Lacunas / `[PENDENTE_FONTE]` |
|---|---|---|---|---|---|
| **8** | `origens-e-postulados-quanticos` | Falha da Física Clássica, Dualidade e Postulados da Mecânica Quântica | **Atkins-FQ8** Cap. 8 (p. 243–276: corpo negro/fotoelétrico/espectros p. 243–250, dualidade p. 250–254, Schrödinger/Born p. 254–262, princípios/incerteza/postulados p. 262–273); **Moore-FQ2** Cap. 13 (p. 516–549) e Cap. 14.1–14.3 (p. 552–555); **Atkins-MQ** Cap. 1.1–1.6 (p. 113–130) | CODATA ($h, c, m_e, k_B$) | Sem lacunas estruturais; conferir valores de função trabalho $\Phi$ de metais no **CRC-84** `[PENDENTE_FONTE: página exata CRC]` |
| **9** | `particula-na-caixa-e-tunelamento` | Partícula na Caixa (1D a 3D), Degenerescência e Tunelamento Quântico | **Atkins-FQ8** Cap. 9 Seções 9.1–9.3 (p. 277–291: caixa 1D p. 278–283, caixas 2D/3D e degenerescência p. 283–286, tunelamento e STM p. 286–290); **Moore-FQ2** Cap. 13.19–13.21 (p. 543–548) | CODATA ($h, m_e, c$) | Comprimentos de ligação alternados/médios de polienos (modelo FEMO para $\beta$-caroteno) `[PENDENTE_FONTE: dados espectroscópicos específicos]` |
| **10** | `oscilador-harmonico-rotor-e-rovibracional` | Oscilador Harmônico, Rotor Rígido e Espectros Rotovibracionais | **Atkins-FQ8** Cap. 9.4–9.7 (p. 291–307: oscilador harmônico p. 291–297, rotor 2D/3D p. 297–307) + Cap. 13.4–13.13 (p. 441–460: rotação pura, vibração, anarmonicidade/Morse, ramos P/Q/R); **Moore-FQ2** Cap. 14.4–14.8 (p. 556–565) e Cap. 17.5–17.12 (p. 672–687) | **Atkins-FQ8** Tab. 11.2 (comprimentos de ligação, p. 1011); **CRC-84** Seção 9 (frequências vibracionais diatômicas `[PENDENTE_FONTE: página impressa exata]`) | Conferir constantes rotovibracionais ($\tilde{\nu}_e, x_e, B_e$) de $\text{HCl}$ e $\text{CO}$ no **Atkins-FQ8** Cap. 13 / **CRC-84** |
| **11** | `atomos-multieletronicos-spin-e-termos` | Átomos Hidrogenoides, Antissimetria de Pauli e Símbolos de Termo ($^{2S+1}L_J$) | **Atkins-FQ8** Cap. 10 (p. 320–361: hidrogenoides p. 320–336, aproximação orbital e SCF p. 336–345, singletos/tripletos, acoplamento spin-órbita, termos e regras de seleção p. 346–356); **Moore-FQ2** Cap. 14.9–14.26 (p. 565–596); **Atkins-MQ** Cap. 1.7–1.13 (p. 131–147) | **Atkins-FQ8** Tab. 10.3 (energias de ionização, p. 1010); NIST ASD | Ponte direta com Inorgânica M1 (`estrutura-atomica`) e M11 (`espectros-eletronicos`) para não repetir orbitais básicos nem Tanabe–Sugano |
| **12** | `estrutura-eletronica-molecular-quantica` | Born–Oppenheimer, Método Variacional e Teoria de Hückel | **Atkins-FQ8** Cap. 11 (p. 362–403: Born–Oppenheimer p. 362, TLV p. 363–368, $\text{H}_2^+$ e TOM p. 368–385, Hückel e química computacional p. 386–398); **Moore-FQ2** Cap. 15.1–15.15 e 15.24 (p. 599–624, 640–643) | **Atkins-FQ8** Tab. 11.2 (p. 1011) | Ponte com Inorgânica M4 (`tlv-e-tom`) e Orgânica; foco aqui em integrais $S, \alpha, \beta$, equação secular e teorema variacional |

### Bloco III — Cinética, Eletroquímica/Corrosão, Coloides e Polímeros (Módulos 13 a 17)

| # | Slug | Título do módulo | Fontes N3 principais (capítulos e páginas conferidas) | Fontes N1 de dados | Lacunas / `[PENDENTE_FONTE]` |
|---|---|---|---|---|---|
| **13** | `cinetica-integrada-e-mecanismos-complexos` | Leis de Velocidade, Estado Estacionário e Reações Complexas | **Atkins-FQ8** Cap. 22 (p. 791–829: leis integradas, equilíbrio cinético, Arrhenius p. 807–809, reações consecutivas, estado estacionário, pré-equilíbrio, Lindemann p. 809–822) + Cap. 23 Seções 23.1–23.2 e 23.5–23.6 (p. 830–835, 839–845: cadeia, catálise homogênea, enzimas) | **Atkins-FQ8** exemplos e tabelas de constantes de velocidade em Cap. 22 | **Moore Vol. 1** `[PENDENTE_FONTE]` (cinética em Moore reside no Vol. 1) |
| **14** | `dinamica-de-reacao-eyring-e-catalise` | Teoria das Colisões, Complexo Ativado (Eyring) e Catálise | **Atkins-FQ8** Cap. 24 Seções 24.1–24.7 (p. 869–888: colisões, controle difusional, Eyring $\Delta^\ddagger H^\circ, \Delta^\ddagger S^\circ$, superfícies de energia potencial) + Cap. 25 Seções 25.3–25.7 (p. 916–932: fisissorção/quimissorção, isotermas de Langmuir/BET/Temkin/Freundlich, catálise heterogênea Langmuir–Hinshelwood e Eley–Rideal); **Moore-FQ2** Cap. 11.12–11.16 (p. 450–456) | CODATA ($k_B, h, R$) | Constantes específicas de adsorção (CO/O₂ em Pt/Pd) `[PENDENTE_FONTE: selecionar valores exatos do Atkins Cap. 25 ou artigo N2]` |
| **15** | `eletroquimica-dinamica-e-corrosao` | Cinética de Eletrodo (Butler–Volmer), Diagramas de Pourbaix e Corrosão | **Atkins-FQ8** Cap. 7 Seções 7.5–7.9 (p. 216–232: células e Nernst) + Cap. 21.6–21.8 (p. 761–770: condutividade/Kohlrausch) + Cap. 25 Seções 25.8–25.13 (p. 932–951: interface eletrodo–solução, Butler–Volmer, Tafel, $I_{\text{corr}}$, proteção catódica e passivação p. 948–950); **Moore-FQ2** Cap. 10 (p. 385–429) e Cap. 12.1–12.14, 12.21–12.26 (p. 472–488, 501–511) | **CRC-84** Série Eletroquímica (PDF p. 1217–1227); **Atkins-FQ8** Tab. 7.2 (p. 1005–1006) e Tab. 21.7 | **Diagramas de Pourbaix ($E\text{–pH}$) e diagramas de Evans completos:** ausentes no **Atkins-FQ8** e **Moore-FQ2** (apenas referência bibliográfica a Pourbaix em Cotton & Wilkinson) $\to$ `[PENDENTE_FONTE]` conferir equações de fronteira e $\Delta_f G^\circ$ de óxidos/hidróxidos de Fe no **CRC-84** / **Atkins-FQ8** Tab. 2.7 (p. 998) e buscar fonte N1/N2 para Pourbaix |
| **16** | `superficies-interfaces-e-coloides` | Química de Superfícies, Fenômenos Eletrocinéticos e Estabilidade Coloidal (DLVO) | **Atkins-FQ8** Cap. 18.4–18.7 (p. 629–645: forças intermoleculares e tensão superficial) + Cap. 19.13–19.15 (p. 681–689: coloides, dupla camada, equação DLVO Eqs. 19.44–19.45 p. 684, micelas); **Moore-FQ2** Cap. 11.1–11.11 e 11.18–11.21 (p. 434–449, 461–468: Young–Laplace, Kelvin, adsorção de Gibbs, dupla camada, sóis coloidais, efeitos eletrocinéticos) | **Atkins-FQ8** e **Moore-FQ2** | Constantes de Hamaker ($A_H$) e concentrações críticas de coagulação (regra de Schulze–Hardy) quantitativas `[PENDENTE_FONTE: conferir em artigos N2 ou CRC]` |
| **17** | `ciencia-dos-polimeros` | Ciência dos Polímeros: Massas Molares Médias, Conformação e Transições Térmicas | **Atkins-FQ8** Cap. 19.1–19.9 (p. 652–674: $\bar{M}_n, \bar{M}_w$, osmometria/espalhamento de luz/viscosidade, novelo aleatório, polímeros sintéticos) + Cap. 23.3–23.4 (p. 835–839: cinética de polimerização em etapas/Carothers e em cadeia); **Moore-FQ2** Cap. 20 (p. 820–845); **McMurry-7** Cap. 31 (p. 1206–1220) | **IUPAC-Pol** (2012, p. 2167–2169: nomenclatura e dispersidade $\text{Đ}$); **CRC-84** seção polímeros (PDF p. 81+) | Valores experimentais de $T_g$ e $T_m$ de polímeros comerciais comuns (PE, PP, PS, PVC, PET, PMMA) `[PENDENTE_FONTE: conferir páginas exatas no CRC-84]` |

---

## 3. Lista de conceitos novos para `src/data/conceitos.json`

> **Conferência de não duplicação (14/12/2026):** os conceitos abaixo foram verificados contra todos os IDs já existentes em `src/data/conceitos.json` (Inorgânica + Analítica M1) para evitar colisão. Conceitos de cinética básica ou redox já existentes (`equacao-de-nernst`, `potencial-padrao-de-reducao`, `raio-de-van-der-waals`, `ciclo-catalitico`, `ziegler-natta`, `microestado`, `degenerescencia`, `paramagnetismo`, `diamagnetismo`) são apenas reutilizados via `tambem_em`.

### Bloco I (Módulos 1–7)
- **M1 (`gases-reais-e-estados-correspondentes`):**
  - `gas-ideal` — Atkins-FQ8 p. 7–11
  - `fator-de-compressibilidade` — Atkins-FQ8 p. 15–16
  - `equacao-virial` — Atkins-FQ8 p. 16–17
  - `temperatura-de-boyle` — Atkins-FQ8 p. 16–17 e Tab. 1.5 p. 991
  - `equacao-de-van-der-waals` — Atkins-FQ8 p. 17–21
  - `volume-excluido` — Atkins-FQ8 p. 18 (Justificativa 1.1)
  - `ponto-critico` — Atkins-FQ8 p. 19–21
  - `principio-dos-estados-correspondentes` — Atkins-FQ8 p. 21–22
- **M2 (`primeira-lei-e-termoquimica`):**
  - `funcao-de-estado` — Atkins-FQ8 p. 31, 57–58
  - `energia-interna` — Atkins-FQ8 p. 30–32
  - `trabalho-de-expansao` — Atkins-FQ8 p. 33–37
  - `processo-reversivel` — Atkins-FQ8 p. 35–36
  - `processo-adiabatico` — Atkins-FQ8 p. 47–49
  - `entalpia` — Atkins-FQ8 p. 40–46
  - `capacidade-calorifica` — Atkins-FQ8 p. 38–39, 43–45
  - `lei-de-hess` — Atkins-FQ8 p. 53–54
  - `lei-de-kirchhoff` — Atkins-FQ8 p. 56–57
  - `efeito-joule-thomson` — Atkins-FQ8 p. 64–67
- **M3 (`segunda-lei-entropia-e-gibbs`):**
  - `processo-espontaneo` — Atkins-FQ8 p. 77–78
  - `entropia` — Atkins-FQ8 p. 78–82
  - `ciclo-de-carnot` — Atkins-FQ8 p. 82–86
  - `desigualdade-de-clausius` — Atkins-FQ8 p. 86–87
  - `regra-de-trouton` — Atkins-FQ8 p. 88–89
  - `terceira-lei-da-termodinamica` — Atkins-FQ8 p. 92–94
  - `energia-de-helmholtz` — Atkins-FQ8 p. 95–98
  - `energia-de-gibbs` — Atkins-FQ8 p. 95, 98–101
  - `equacao-de-gibbs-helmholtz` — Atkins-FQ8 p. 107–108
  - `fugacidade` — Atkins-FQ8 p. 111–112
- **M4 (`potencial-quimico-e-fases-puras`):**
  - `potencial-quimico` — Atkins-FQ8 p. 122–125
  - `diagrama-de-fases` — Atkins-FQ8 p. 117–121
  - `ponto-triplo` — Atkins-FQ8 p. 119–120
  - `fluido-supercritico` — Atkins-FQ8 p. 119
  - `equacao-de-clapeyron` — Atkins-FQ8 p. 126–127
  - `equacao-de-clausius-clapeyron` — Atkins-FQ8 p. 128–129
  - `classificacao-de-ehrenfest` — Atkins-FQ8 p. 129–131
- **M5 (`misturas-solucoes-reais-e-coligativas`):**
  - `grandeza-molar-parcial` — Atkins-FQ8 p. 136–141
  - `equacao-de-gibbs-duhem` — Atkins-FQ8 p. 140–141
  - `lei-de-raoult` — Atkins-FQ8 p. 143–145
  - `lei-de-henry` — Atkins-FQ8 p. 145–147
  - `solucao-regular` — Atkins-FQ8 p. 150–151, 162–163
  - `propriedades-coligativas` — Atkins-FQ8 p. 151–158
  - `pressao-osmotica` — Atkins-FQ8 p. 155–158
- **M6 (`diagramas-de-fases-binarios-e-ternarios`):**
  - `regra-das-fases-de-gibbs` — Atkins-FQ8 p. 174–176
  - `regra-da-alavanca` — Atkins-FQ8 p. 182
  - `linha-de-amarracao` — Atkins-FQ8 p. 181
  - `azeotropo` — Atkins-FQ8 p. 183–184
  - `temperatura-critica-de-solucao` — Atkins-FQ8 p. 185–188
  - `mistura-eutetica` — Atkins-FQ8 p. 189–191
  - `diagrama-ternario` — `[PENDENTE_FONTE: artigo N2 Stead & Stead 1990]`
- **M7 (`equilibrio-quimico-termodinamico`):**
  - `avanco-de-reacao` — Atkins-FQ8 p. 200–202
  - `energia-de-gibbs-de-reacao` — Atkins-FQ8 p. 200–204
  - `constante-de-equilibrio-termodinamica` — Atkins-FQ8 p. 203–206
  - `equacao-de-van-t-hoff` — Atkins-FQ8 p. 211–215

### Bloco II (Módulos 8–12)
- **M8 (`origens-e-postulados-quanticos`):** `radiacao-de-corpo-negro` (Atkins-FQ8 p. 244–246), `efeito-fotoeletrico` (p. 247–249), `dualidade-onda-particula` (p. 250–254), `equacao-de-schrodinger` (p. 254–257), `interpretacao-de-born` (p. 257–258), `principio-da-incerteza-de-heisenberg` (p. 266–268), `operador-hermitiano` (p. 262–265, 272).
- **M9 (`particula-na-caixa-e-tunelamento`):** `particula-na-caixa` (Atkins-FQ8 p. 278–286), `energia-de-ponto-zero` (p. 280), `tunelamento-quantico` (p. 286–290).
- **M10 (`oscilador-harmonico-rotor-e-rovibracional`):** `oscilador-harmonico-quantico` (Atkins-FQ8 p. 291–297), `rotor-rigido` (p. 297–307), `potencial-de-morse` (p. 455–457), `ramos-p-q-r` (p. 457–459).
- **M11 (`atomos-multieletronicos-spin-e-termos`):** `acoplamento-spin-orbita` (Atkins-FQ8 p. 348–352), `determinante-de-slater` (p. 340–341), `regra-de-selecao-atomica` (p. 335, 355–356).
- **M12 (`estrutura-eletronica-molecular-quantica`):** `aproximacao-de-born-oppenheimer` (Atkins-FQ8 p. 362), `metodo-variacional` (p. 371–372; Moore-FQ2 p. 587), `integral-de-recobrimento` (Atkins-FQ8 p. 369–370), `aproximacao-de-huckel` (p. 386–391).

### Bloco III (Módulos 13–17)
- **M13 (`cinetica-integrada-e-mecanismos-complexos`):** `lei-de-velocidade` (Atkins-FQ8 p. 794–797), `ordem-de-reacao` (p. 795–796), `tempo-de-meia-vida` (p. 800–801), `equacao-de-arrhenius` (p. 807–809), `aproximacao-do-estado-estacionario` (p. 812–814), `mecanismo-de-lindemann` (p. 820–822).
- **M14 (`dinamica-de-reacao-eyring-e-catalise`):** `teoria-das-colisoes` (Atkins-FQ8 p. 870–876), `complexo-ativado` (p. 809, 880–883), `equacao-de-eyring` (p. 882–885), `superficie-de-energia-potencial` (p. 887–888), `isoterma-de-langmuir` (p. 918–921), `mecanismo-de-langmuir-hinshelwood` (p. 926–927).
- **M15 (`eletroquimica-dinamica-e-corrosao`):** `sobrepotencial` (Atkins-FQ8 p. 937–938), `equacao-de-butler-volmer` (p. 935–939), `grafico-de-tafel` (p. 939), `corrosao-galvanica` (p. 948–950), `protecao-catodica` (p. 950), `passivacao` (p. 950), `diagrama-de-pourbaix` (`[PENDENTE_FONTE]`).
- **M16 (`superficies-interfaces-e-coloides`):** `tensao-superficial` (Atkins-FQ8 p. 641–643; Moore-FQ2 p. 434–435), `dupla-camada-eletrica` (Atkins-FQ8 p. 684; Moore-FQ2 p. 462–465), `potencial-zeta` (Atkins-FQ8 p. 684), `teoria-dlvo` (Atkins-FQ8 p. 684), `regra-de-schulze-hardy` (Atkins-FQ8 p. 684–685 `[PENDENTE_FONTE: formulação quantitativa]`), `concentracao-micelar-critica` (Atkins-FQ8 p. 685–686).
- **M17 (`ciencia-dos-polimeros`):** `massa-molar-numerica-media` (Atkins-FQ8 p. 652–653; IUPAC-Pol p. 2167), `massa-molar-ponderal-media` (Atkins-FQ8 p. 653; IUPAC-Pol p. 2167), `dispersidade` (IUPAC-Pol p. 2167), `equacao-de-carothers` (Atkins-FQ8 p. 835–836), `novelo-aleatorio` (Atkins-FQ8 p. 668–671), `temperatura-de-transicao-vitrea` (Atkins-FQ8 p. 673; McMurry-7 p. 1215).

---

## 4. Cuidados específicos de rigor para a Trilha 5

1. **Convenção de sinais na Termodinâmica (IUPAC / Atkins-FQ8):** adotar estritamente a convenção aquisitiva $\Delta U = q + w$ e $dw = -p_{\text{ext}} dV$ (Atkins-FQ8 p. 31–35), declarando-a visivelmente na abertura dos Módulos 2 e 3 para evitar confusão com textos clássicos de engenharia que usam $\Delta U = Q - W$.
2. **Estado padrão de pressão:** $p^\circ = 1\text{ bar} = 10^5\text{ Pa}$ (IUPAC/Atkins-FQ8 p. 4, 49), diferenciando claramente ponto de ebulição/fusão *normal* ($1\text{ atm} = 101{,}325\text{ kPa}$) de *padrão* ($1\text{ bar}$, p. 119).
3. **Unidades de van der Waals no JSON:** converter $a$ para $\text{Pa m}^6\text{ mol}^{-2}$ (ou $\text{bar dm}^6\text{ mol}^{-2}$ com fator explícito) e $b$ para $\text{m}^3\text{ mol}^{-1}$ no núcleo SI de cálculo, expondo conversão limpa quando tabelas clássicas usarem $\text{atm dm}^6\text{ mol}^{-2}$ (Atkins-FQ8 Tab. 1.6, p. 992: $1\text{ atm dm}^6\text{ mol}^{-2} = 0{,}101325\text{ Pa m}^6\text{ mol}^{-2}$).
4. **Reuso entre trilhas (sem duplicação):**
   - Debye–Hückel aplicado $\to$ Analítica M3 (`atividade-e-equilibrios`); Físico-Química M5 foca em $\mu_i$, mistura e propriedades coligativas.
   - Simetria e grupos de ponto $\to$ Inorgânica M3 (`simetria`); Físico-Química M10/M12 apenas referenciam regras de seleção e integrais nulas.
   - Potenciometria / Voltametria instrumental $\to$ Instrumental M1 e M3; Físico-Química M15 foca em Butler–Volmer, Tafel, $I_{\text{corr}}$ e corrosão/passivação.
