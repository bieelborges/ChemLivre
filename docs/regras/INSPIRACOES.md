# Inspirações, ferramentas e referências que faltavam (levantamento de 19/12/2026)

> Para planejar antes de construir: abra a seção da tarefa. **Inspiração ≠ fonte de dado** (dados seguem `docs/regras/REFERENCIAS.md`). Nada é copiado; imagem de terceiro só entra no site se for CC0, CC BY, MIT ou ISC (CC BY-SA e NC **não** entram, servem só para olhar). Licença marcada "conferir" ainda não foi lida na página do arquivo.

## 1. Lacunas do acervo (livros que as próximas tarefas vão pedir)
| Falta / conferir | Para quê | Ação |
|---|---|---|
| Skoog, Holler, Crouch — *Princípios de Análise Instrumental* (6ª ed., pt-BR) com páginas impressas | figuras de corte dos 8 equipamentos (as citações atuais "Fig. 9-5, 13-17b" precisam de página) | conferir se `referencias-texto/outros/Analise Instrumental.txt` é esse livro; senão, conseguir |
| Harris — *Análise Química Quantitativa* | bancadas A-2…A-6, cálculo de erro, ISE, voltametria | conseguir |
| Pavia et al. — *Introdução à Espectroscopia*; Silverstein — *Identificação Espectrométrica* | FTIR, RMN, EM por dentro e espectros | conseguir |
| Vogel — *Análise Química Quantitativa* / *Química Orgânica Experimental* | protocolos de bancada (Analítica e Orgânica) | conseguir |
| Livro de Análise Qualitativa (Vogel *Qualitativa* ou Baccan) | destrava o módulo M4 | conseguir |
| Manuais públicos de aparelhos genéricos (Agilent/Shimadzu/Thermo "hardware manual", PDFs públicos) | proporção da carcaça, painel, portas (seção 6 do `MOLDE_EQUIPAMENTO`) | baixar só com o ok do Gabriel; citar sem marca no site |

### LibreTexts (fonte de texto on-line, sem download)
- [chem.libretexts.org](https://chem.libretexts.org): textos abertos de nível superior, lidos **página a página** (sem PDF nem OCR). Licença em geral **CC BY-NC-SA 4.0**, então serve para basear e citar, com palavras próprias e sem copiar texto ou figura. Citar autor, livro, capítulo e seção, com URL.
- Livros úteis: *Instrumental Analysis* (Harvey, 2022) para os equipamentos e o M10–M21; *Analytical Chemistry 2.1* (Harvey) para a Analítica e as bancadas A; e as estantes de Orgânica, Físico-Química e Bioquímica para as Trilhas 4–7.

### Manuais de fabricante baixados (19/12/2026, `referencias/manuais/`, fora do Git)
Servem para a proporção da carcaça, o painel, as portas e a posição das peças. No site o aparelho fica genérico, sem marca.
| Aparelho | Arquivos |
|---|---|
| AA | `aa-agilent-240fs-userguide.pdf`, `aa-thermo-s-series-manual.pdf`, `aa-thermo-ice3500-manual.pdf`, `aa-varian-spectraa55-manual.pdf` |
| FTIR | `ftir-thermo-nicolet-is5-userguide.pdf`, `ftir-thermo-nicolet-is50-booklet.pdf` |
| RMN | `rmn-bruker-siteplanning-400-700.pdf` (dimensões do ímã e do console), `rmn-bruker-300-700-userguide.pdf` |
| CG | `cg-shimadzu-2030-manual.pdf` |
| CLAE | `clae-agilent-1260-especificacoes.pdf` |
| **Faltam** | EM (quadrupolo), pHmetro e manual completo do CLAE. O site da Agilent bloqueia download automático: baixar pelo navegador, se preciso. |

## 2. Imagens de referência dos equipamentos (olhar, não copiar)
| Aparelho | Referência | Licença |
|---|---|---|
| CG | [Gas chromatograph-vector.svg](https://commons.wikimedia.org/wiki/File:Gas_chromatograph-vector.svg); [Flame Ionization Detector.svg](https://commons.wikimedia.org/wiki/File:Flame_Ionization_Detector.svg) | CC BY-SA (só olhar) / conferir |
| CLAE | [HPLC apparatus.svg](https://commons.wikimedia.org/wiki/File:HPLC_apparatus.svg); [Categoria Chromatography](https://commons.wikimedia.org/wiki/Category:Chromatography) | conferir |
| EM | [Mass Spectrometer Schematic.svg](https://commons.wikimedia.org/wiki/File:Mass_Spectrometer_Schematic.svg) | conferir |
| RMN | [Cutaway of NMR magnet.jpg](https://commons.wikimedia.org/wiki/File:Cutaway_of_NMR_magnet.jpg) (escudo, vácuo, N₂ e He); [NMR spectrometer.JPG](https://commons.wikimedia.org/wiki/File:NMR_spectrometer.JPG); [Categoria NMR](https://commons.wikimedia.org/wiki/Category:Nuclear_magnetic_resonance_spectroscopy) | conferir |
| AA, FTIR, pHmetro | [Categoria Spectrometers](https://commons.wikimedia.org/wiki/Category:Spectrometers) (não achei esquema de AA em SVG: usar a figura do Skoog) | conferir |
| Todos | **Recriar** na identidade do site (ver seção 2.1) |
| Todos | Fotos de catálogo de fabricante (aparelho fechado e com portas abertas) | só olhar |

### 2.1 Recriar as imagens que não podem entrar (decisão do Gabriel, 19/12/2026)
- Imagem CC BY-SA, NC ou sem licença não é copiada nem traçada por cima. O desenho é **refeito do zero** a partir dos fatos técnicos: peças, ordem e posição, tirados do livro e do manual. Usa-se o estilo do site (`docs/regras/ESTILO_ILUSTRACAO.md`, tokens oficiais, isométrico como o espectrofotômetro).
- A figura recriada cita a fonte dos fatos ("ordem das peças: Skoog, fig. X, p. Y; proporções: manual do fabricante") e entra em `/creditos` como figura própria.
- Fila, uma por sessão e junto com o refazer de cada equipamento: CG, AA, RMN, CLAE, FTIR, EM, pHmetro. Cada uma tem uma versão fechada e uma em corte.

## 3. Laboratórios virtuais e explicadores (interação "como na vida real")
- **[Bartosz Ciechanowski](https://ciechanow.ski)**: mecanismos reais (relógio, motor, câmera) explicados com 3D manipulável. É a melhor referência para "equipamento por dentro".
- **[PhET](https://phet.colorado.edu)** (Beer's Law Lab, pH Scale, Molarity): o controle está no objeto (conta-gotas, torneira, sonda). Código aberto. Ver [Impact Report 2025](https://phet.colorado.edu/publications/PhET_Impact_Report_2025.pdf).
- **[ChemCollective](https://chemcollective.org)**: vidraria e reagentes livres, cenários. Licença NC, só inspiração.
- **Labster e Beyond Labz**: comerciais, 3D de bancada com tarefas. Só inspiração.
- **Explorable explanations** (Bret Victor; [Nicky Case](https://ncase.me)) e [Distill](https://distill.pub): prever, manipular e ver.

## 4. Design de interface (minimalista, "dá vontade de abrir todo dia")
- **Produtos de referência:** [Linear](https://linear.app) (calma, hierarquia, teclado), [Vercel/Geist](https://vercel.com/geist) (tipografia sóbria, grade), [Stripe Docs](https://docs.stripe.com) (texto curto e exemplo ao lado), [Raycast](https://raycast.com) (navegação por comando).
- **Livros e guias:** *Refactoring UI* (Wathan & Schoger), [Laws of UX](https://lawsofux.com), [Apple HIG](https://developer.apple.com/design/human-interface-guidelines), [Material 3 Motion](https://m3.material.io/styles/motion).
- **Tendências 2026 que servem ao projeto** (blogs de agência, então é opinião): movimento só quando explica algo ([saasframe](https://www.saasframe.io/blog/10-saas-landing-page-trends-for-2026-with-real-examples), [Webflow](https://webflow.com/blog/web-design-trends-2026)); UI "quase invisível" e escuro suave em vez de preto puro ([saasui](https://saasui.design/blog/7-saas-ui-design-trends-2026)); densidade quando a tarefa é complexa; feedback tátil sutil.
- **Navegação por linguagem natural:** [Pagefind](https://pagefind.app) (busca estática para Astro, sem servidor) + paleta de comando (⌘K) que leva a módulo, bancada, equipamento ou termo do glossário.
- **Checagem:** skills `ai-design-check` / `ai-design-fix` e `design:accessibility-review` antes de entregar tela.

## 5. Movimento e 3D (ferramentas compatíveis com Astro + Svelte)
- Transições nativas do Svelte e a **View Transitions API** do Astro, para a navegação entre páginas.
- [Motion](https://motion.dev) (JS puro) e [GSAP](https://gsap.com) (grátis desde 2025) para timelines. Respeitar `prefers-reduced-motion`.
- [Rive](https://rive.app) ou Lottie, para ícones animados leves com licença própria.
- Three.js / Threlte (já no projeto). Texturas e iluminação CC0: [Poly Haven](https://polyhaven.com) e [ambientCG](https://ambientcg.com). Modelos do Sketchfab só se CC BY ou CC0, registrados em `/creditos`.
- Skills disponíveis: `anatomy` (figuras isométricas de aparelho; foi a que deu certo), `motion-ui`, `three-quarks` (chama, vapor e bolhas), `jolt-physics` (gotas e sólidos caindo, se preciso).

## 5b. Sites, ferramentas e artigos vistos em 26/11–25/12/2026 (olhar, não copiar)
| Referência | O que aproveitar | Licença / cuidado |
|---|---|---|
| [Provy](https://provyapp.com/) | "O que mais cai", caderno de erros, flashcards de omitir palavra, prévia antes do cadastro | Proprietário |
| [PossieChem](https://possiechem.com/) | Uma ideia por página, pré-requisitos no topo, "Key idea"/"Watch out", IA presa ao próprio conteúdo | Todos os direitos reservados |
| [Materia MSE](https://www.materiamse.com/) | Modelos de projeto, experimentos caseiros, mapa de materiais do carro | Todos os direitos reservados |
| [Otterbein Symmetry](https://symotter.org/gallery) | Galeria de grupos de ponto e fluxograma | Sem licença informada: só linkar |
| [StudyFetch](https://www.studyfetch.com/features/sparke-visuals) | Estilos de tutor (socrático) | Comercial |
| [Jogo de RMN 同定職人](https://nmr-kantei-lab73.plaidgrackle4.chatgpt.site/) | Níveis por formação, zoom no pico, aviso de espectro simulado | Sem licença informada |
| [BondSmith](https://github.com/jameshyojaelee/BondSmith) | Desenho de estruturas (SVG), RMN 1D, servidor MCP | MIT; projeto novo (v0.4.0) |
| [Liquid Glass UI](https://github.com/bilalgursen/liquid-glass) | Física de mola (refazer em Svelte) | MIT; React + WebGL, pesado |
| [pgf-PeriodicTable](https://ctan.org/pkg/pgf-periodictable), [pgf-spectra](https://ctan.org/pkg/pgf-spectra) | Materiais em PDF; ideia de espectros | LPPL 1.3 |
| [NIST ASD](https://physics.nist.gov/asd), [PubChem](https://pubchem.ncbi.nlm.nih.gov) | Dados de linhas espectrais e coordenadas 3D | Dados públicos; citar |
| [DeepChem](https://deepchem.io/tutorials/the-basic-tools-of-the-deep-life-sciences/), [Omni-Mol](https://arxiv.org/abs/2502.01074), [SpecDeck](https://arxiv.org/abs/2612.13505), [Google RMN](https://research.google/blog/transforming-raw-nmr-spectra-into-precise-molecular-structures/) | IA na Química: para a curadoria e "Para além da sala de aula" | Previsões nunca viram dado do site |
| [aula-interativa, ui-humanizer](https://github.com/gabrielgreco1/skills); [marketingskills](https://github.com/coreyhaines31/marketingskills) (seo-audit, schema, ai-seo, content-strategy, social, copywriting) | Skills úteis; ler o `SKILL.md` antes de instalar | webscraping-expert/agentbox: não usar |
| Geradores de imagem por IA (Figpad, GPAI) | Só rascunho de composição; o final é SVG próprio | Conferir termos de uso |

## 6. Como usar nas próximas tarefas
1. **Equipamento:** seções 1 e 2 vão para o briefing, com a figura e a página do livro, antes de codar. Depois, Ciechanowski e PhET para a interação.
2. **Página ou landing:** seção 4. Rodar `ai-design-check` no fim.
3. **Animação:** seção 5. Só anima o que explica algo.
4. Achou referência nova? Acrescente uma linha aqui, com a licença.
