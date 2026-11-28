# Fontes de consulta do Chem Livre

> Regra (26/11/2026): todo material usado para conferir um dado ou um conteúdo está
> **(a)** salvo em `referencias/` (privado, nunca vai ao GitHub) **ou** **(b)** listado aqui com
> um link para acessar, comprar ou verificar se o Gabriel já tem o material.
> O site **cita** estas fontes; nunca publica cópia delas.

| Fonte | Tipo | Onde está / como acessar | Usada em |
|---|---|---|---|
| D. R. Lide (ed.), *CRC Handbook of Chemistry and Physics*, 84ª ed., CRC Press (2003–2004) | livro de referência | **salvo:** `referencias/autorais e UFSC/crc handbook.pdf`; edição atual: https://hbcp.chemnetbase.com (assinatura; verificar acesso pela biblioteca da UFSC) | `src/data/vsepr.json` (seção 9, p. 9-16 a 9-46) |
| B. Cordero et al., *Covalent radii revisited*, Dalton Trans. 2008, 2832–2838 | artigo | **link:** https://doi.org/10.1039/b801115j (RSC; verificar acesso pela UFSC). Lido via tabela que o reproduz em https://en.wikipedia.org/wiki/Covalent_radius: **conferir no artigo** | `src/data/elementos-desenho.json` (raios dos desenhos) |
| G. L. Miessler, P. J. Fischer, D. A. Tarr, *Química Inorgânica*, 5ª ed., Pearson, 2014 | livro-texto | **salvo:** `referencias/colegas:externo/QUIMICA INORGANICA 5ª ed - Gary L. Miessler.pdf` (página impressa = página do PDF − 15) | texto do módulo 2 (seções 3.2–3.3, p. 51–67) |
| D. W. Barnum, *Electronic absorption spectra of acetylacetonato complexes — I*, J. Inorg. Nucl. Chem. 1961, 21, 221–237 | artigo | **salvo** em `referencias/` (acesso CAPES) | `src/data/co-acac3.json` (Tabela 2, p. 223) |
| G. M. Shalhoub, *Co(acac)₃: synthesis, reactions, and spectra*, J. Chem. Educ. 1980, 57, 525 | artigo | **salvo** em `referencias/` (acesso CAPES) | confirmação do máximo em 600 nm |
| H. F. Bauer, W. C. Drinkard, J. Am. Chem. Soc. 1960, 82, 5031 | artigo | **salvo** em `referencias/` | procedimento da bancada 1 |
| D. A. Skoog, F. J. Holler, T. A. Nieman, *Princípios de Análise Instrumental*, 5ª ed., Bookman, 2002 (PDF de 422 p.; página impressa = 2 × página do PDF − 6, esquerda; +1, direita) | livro | **salvo:** `referencias/colegas:externo/Analise Instrumental.pdf` | arranjo, fontes, cubeta, monocromador e detector do espectrofotômetro (Fase 3 e 4): `src/data/equipamentos/espectrofotometro.json` |
| Anatomy (skill de figuras isométricas), github.com/wheresryan22/anatomy, licença MIT (© 2026 Ryan) | código (kit de desenho) | https://github.com/wheresryan22/anatomy | copiado em `ferramentas/anatomia-kit/` (com o `LICENSE`); gera as figuras "por dentro" (Fase 4). Citar em `/creditos`. |
| Thermo Fisher, *SPECTRONIC 20+ and 20D+ User Guide* (2007), lido por OCR em 27/11/2026 | manual de aparelho | https://www.engineering.upenn.edu/~belab/equipment/equipment_links/Spec20_Manual.pdf | funções dos controles externos (0 % T, λ, 100 % T, filtro, compartimento) e display analógico (20+) × digital (20D+): `espectrofotometro.json`. Numeração impressa reinicia por capítulo: citar seção + página do PDF. |
| GSAP (GreenSock), licença "Standard No Charge" (Webflow) | biblioteca de animação | https://gsap.com/standard-license · npm `gsap` | Fase 4 (rolagem). Conferida em 27/11/2026: uso comercial e não comercial liberado **desde que o usuário final não pague** para acessar o produto; só proíbe ferramentas visuais de animação sem código que concorram com o Webflow. Não é MIT: citar em `/creditos`; fixar a versão. |
| NIST *Computational Chemistry Comparison and Benchmark Database* (CCCBDB), Release 22 | banco de dados | **online e gratuito:** https://cccbdb.nist.gov | `src/data/vsepr.json` (conferência) |

## Inspirações e consultas citadas nas conversas (registro de 26/11/2026)

Não fornecem dados ao site; servem de ideia, comparação ou referência a linkar. Nada delas é copiado.

| Fonte | Tipo | Como acessar | Para quê |
|---|---|---|---|
| Brilliant | plataforma de ensino | https://brilliant.org | inspiração: interação passo a passo |
| Duolingo | app de ensino | https://www.duolingo.com | inspiração: trilhas curtas e progresso (Fase 7) |
| Google Classroom | plataforma de ensino | https://classroom.google.com | inspiração: organização em módulos |
| *Quant books* (hft.md) | estante de livros on-line | https://hft.md/quant-books/ | inspiração da estante 3D |
| RELLE – laboratórios remotos (UFSC) | laboratório remoto | https://novo.relle.ufsc.br/labs/7 | comparação com o laboratório virtual |
| Wiki do IFSC – Laboratórios remotos | página de referência | https://wiki.sj.ifsc.edu.br/index.php/Laboratórios_remotos | comparação com o laboratório virtual |
| Otterbein Symmetry (galeria e fluxograma) | site de simetria | https://symotter.org/gallery · https://symotter.org/assets/flowchart.pdf | módulo 3: **linkar** como "para ir além"; licença não informada, não copiar |
| pgf-PeriodicTable (H. Gomes), LPPL 1.3 | pacote LaTeX | https://ctan.org/pkg/pgf-periodictable | materiais em PDF; ideia da tabela do módulo 1 |
| pgf-spectra (H. Gomes), LPPL 1.3 | pacote LaTeX | https://ctan.org/pkg/pgf-spectra | ideia: espectros de emissão (módulos 1 e 11) |
| NIST Atomic Spectra Database | banco de dados | https://physics.nist.gov/asd | fonte proposta para as linhas espectrais |
| PubChem | banco de dados | https://pubchem.ncbi.nlm.nih.gov | fonte proposta de coordenadas 3D (módulo 3) |
| R. M. Hartshorn et al., guia resumido de nomenclatura inorgânica, *Pure Appl. Chem.* 87(9-10), 1039–1049 (2015) | artigo IUPAC | **salvo:** `referencias/colegas:externo/…(UdQ)/IUPAC Artigo Nomenclatura Inorgânica.pdf` | módulo 9 (nomenclatura) |
| G. Bachelard, *A formação do espírito científico* | livro | comprar/verificar: https://www.estantevirtual.com.br/busca/bachelard%20formacao%20espirito%20cientifico | texto "Sobre" (obstáculos epistemológicos) |
| StudyFetch – Sparky Visuals | plataforma comercial de tutor por IA | https://www.studyfetch.com/features/sparke-visuals | ideia: dica socrática; futuro tutor |
| Carrossel "Chemistry Activities for High Schoolers" (adroit) | post do Instagram | https://www.instagram.com/p/Df_mXQfpV-v/ | ideia da página "Para além da sala de aula" |
| Zoho Mail – plano grátis | serviço | https://www.zoho.com/mail/zohomail-pricing.html | e-mail da marca |
| DeepChem – "The Basic Tools of the Deep Life Sciences" | tutorial (Python, Colab) | https://deepchem.io/tutorials/the-basic-tools-of-the-deep-life-sciences/ | "Para além da sala de aula" (Química computacional / ML); licença: conferir no GitHub do DeepChem |
| Crossref · OpenAlex · Unpaywall | APIs bibliográficas | https://www.crossref.org · https://openalex.org · https://unpaywall.org | completar dados da estante |
| Spectronic 20+/20D+ User Guide (Thermo Fisher) e Operator's Manual | manuais de aparelho | https://www.engineering.upenn.edu/~belab/equipment/equipment_links/Spec20_Manual.pdf · https://www.employees.csbsju.edu/mross/secure/ch336/InstrumentManuals/Spectronic%2020%20Manual.pdf | medidas e controles do espectrofotômetro 3D |
| Catálogos Sigma-Aldrich (HNO₃ 70% 438073; H₂O₂ 30% H3410; acetilacetona P7754) | catálogo de fabricante | https://www.sigmaaldrich.com/US/en/product/sigald/438073 · https://sigmaaldrich.com/FI/en/product/sigald/h3410 · https://sigmaaldrich.com/CA/en/product/sigald/p7754 | densidades usadas nas contas de preparo (bancada 1) |
| Pipetas volumétricas BLAUBRAND (DIN EN ISO 648) | catálogo de fabricante | https://sigmaaldrich.com/LU/en/substance/branduspblaubrandvolumetricpipettesonemark1234598765 | volumes de pipeta da bancada 1 |
| PhET *Beer's Law Lab* e *Molarity* · ChemCollective Virtual Lab · Labster (espectrofotometria) | simulações de ensino | https://phet.colorado.edu · https://chemcollective.org/vlab · https://labster.com | inspiração (27/11/2026): feixe e solução juntos; vidraria manipulável |

## Como acrescentar uma fonte
1. Se você tem o arquivo: salve em `referencias/` e registre em `referencias/inventario.csv`.
2. Se não tem: acrescente uma linha nesta tabela com o link para acessar ou comprar.
3. No arquivo de dados, cada número leva a fonte com página (livro) ou URL (base online).

> Skoog (lido por OCR em 27/11/2026, páginas impressas): processadores de sinal e conversão logarítmica p. 170; 0 % T / 100 % T / escala logarítmica p. 291; arranjo de diodos com computador e espectro p. 290; A = −log T = ε·b·c, Eq. 13-1, cap. 13 (p. 276–277, **conferir a página exata**).
