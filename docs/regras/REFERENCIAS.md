# Hierarquia de referências do Chem Livre

> Escrita em 11/12/2026, depois da extração do acervo para `referencias-texto/` (≈ 1000 arquivos em texto). O acervo **não é publicado** (fica fora do Git); este documento explica **como** cada tipo de fonte pode ser usado. O catálogo arquivo a arquivo é gerado por `python3 -I ferramentas/catalogar-referencias.py` em `referencias-texto/catalogo.csv` e `referencias-texto/CATALOGO.md` (privados).

## Por que hierarquizar por nível de evidência
Uma fonte pode ser classificada pelo **tipo** (livro, artigo, aula), mas o que importa para o site é **de onde vem a autoridade** da informação e, portanto, **o que podemos fazer com ela**. Analogia: num tribunal, a lei (dado normativo) vale mais que o parecer de um especialista (livro-texto), que vale mais que a anotação de aula de um estudante. Cada fonte recebe três etiquetas:

1. **Nível** (de onde vem a autoridade), de N1 a N5, abaixo.
2. **Área** (inorgânica, físico-química, analítica, orgânica, química geral, bioquímica, ensino, dados gerais, outras).
3. **Uso** permitido no site (consequência do nível).

## Os níveis

| Nível | O que é | Exemplos no acervo | Uso no site |
|---|---|---|---|
| **N1 — Dados e normas** | compilações críticas de dados e recomendações oficiais | CRC Handbook (84ª ed.), IUPAC (Brief Guide 2015, Blue Book), tabelas de caracteres, Clementi–Raimondi (Z efetiva), Bondi e Mantina (raios de van der Waals) | **fonte do número**: todo valor numérico tenta vir daqui; citar edição e página (ou URL) |
| **N2 — Literatura primária** | artigos de pesquisa originais | Bauer & Drinkard (JACS 1960), Barnum (J. Inorg. Nucl. Chem. 1961), Woollins (Indian J. Chem. 2010) | **citar e linkar**; procedimentos e resultados reescritos com palavras próprias |
| **N3 — Livros-texto de referência** | obras secundárias que organizam o conhecimento | **Miessler, Fischer e Tarr, 5ª ed.** (principal), **Housecroft e Sharpe, 2ª ed.** (inglês), **Cotton e Wilkinson, 3ª ed.** (OCR), Skoog (análise instrumental), Atkins, Russel, livro de Inorgânica II (EAD) | **base do texto**: toda afirmação com página impressa |
| **N4a — Literatura de ensino publicada** | artigos e livros didáticos publicados | *J. Chem. Educ.* (IV/Raman por simetria; termos por teoria de grupos; GOL), Chemkeys, artigos de revistas de ensino | **leitura de apoio** e ideias de recurso; não é fonte de dado |
| **N4b — Material de curso não publicado** | aulas, listas, provas, roteiros, relatórios, TCC, planos de ensino | ≈ 600 arquivos da graduação | **só escopo e sequência** (o que ensinar, em que ordem); **nunca citar nem publicar**; questões só como modelo para questões novas |
| **N5 — Fora do escopo** | outras disciplinas e temas fora do site | cálculo, programação, Libras, pedagogia geral, estágio | não usar no conteúdo (pedagogia pode inspirar o "modo professor") |

**Regra de desempate:** quando duas fontes divergem, vale a de nível mais baixo (N1 antes de N3); se forem do mesmo nível, registram-se as duas e a divergência é explicada na tela (como CRC × NIST, Miessler × IUPAC na nomenclatura).

## Ordem de consulta por tipo de afirmação
- **Número** (constante, raio, energia, Δo, pKa): N1 → N3 (tabela do livro) → N2. Sem página: `[PENDENTE_FONTE]`.
- **Conceito e explicação:** N3 (Miessler primeiro; Housecroft ou Cotton para o que o Miessler não cobre ou para desempatar) → N4a para a forma didática.
- **Experimento:** N2 (artigo original) → N3; os roteiros de aula (N4b) só dizem **quais** experimentos fazer.
- **Escopo de um módulo:** planos de ensino e aulas (N4b), sem citar a disciplina.

## O que a extração mudou para os próximos módulos
- **Housecroft e Sharpe (2ª ed., 2005, inglês)**, já em texto: tem capítulos de bloco f, organometálica, espectroscopia, cinética e bioinorgânica. Resolve boa parte das pendências de fonte dos módulos **11, 13, 14, 15 e 16** (ver "Decisões para o Gabriel" de cada contrato em `docs/contratos/`). Também permite **conferir erros de tradução** do Miessler em português (ex.: Cr(II) "de spin baixo", p. 385).
- **Cotton e Wilkinson, 3ª ed. (1972, inglês)**: o PDF é imagem; o OCR local (`ferramentas/ocr-pdf.js`) foi concluído em 11/12/2026 (1171 páginas). Edição antiga: bom para química descritiva e para desempatar, mas dados numéricos e nomenclatura devem vir de fonte mais recente (N1 ou Housecroft). O OCR erra números e fórmulas: conferir sempre na imagem da página.
- **Ainda precisam de OCR** (texto quase vazio): Atkins *Princípios de Química*, Brady e Humiston (vol. 1 e 2), um capítulo de físico-química. O Moore já tem uma cópia completa em texto.
- **Duplicatas**: 13 pares com o mesmo conteúdo (sufixos "(1)", "(2)"); o catálogo marca qual é a cópia.

## Para os agentes
O `bibliografo` e o `revisor-de-fontes` consultam este documento e o `referencias-texto/CATALOGO.md` antes de procurar uma fonte: primeiro N1 e N3 da área do módulo; N4b nunca entra em `fonte` de dado nem de texto.

---

# Lista de fontes de consulta (antigo docs/regras/REFERENCIAS.md, fundido em 19/12/2026)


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
| CRC Handbook, 84ª ed., "Electron Configuration" (p. 1-19/1-20), "Standard Atomic Weights" (p. 1-12 a 1-14), "Electronegativity" (p. 9-74), "Electron Affinities" (p. 10-147/148), "Ionization Potentials" (p. 10-178/179) | livro de referência | salvo: `referencias/autorais e UFSC/crc handbook.pdf` | `src/data/estrutura-atomica.json` |
| Miessler, 5ª ed., cap. 2 (p. 26–40) e 3.2.3 (p. 57–59) | livro-texto | salvo (PDF − 15) | `slater.json`, texto do módulo 1 |
| J. C. Slater, *Atomic shielding constants*, Phys. Rev. 1930, 36, 57 | artigo | https://doi.org/10.1103/PhysRev.36.57 (citado no Miessler, p. 34 e ref. 17; não consultado diretamente) | regras de Slater |
| E. Clementi, D. L. Raimondi, *Atomic Screening Constants from SCF Functions*, J. Chem. Phys. 1963, 38, 2686 | artigo | https://doi.org/10.1063/1.1733573 (lido pela tabela de https://en.wikipedia.org/wiki/Effective_nuclear_charge; **conferir no artigo, acesso pela UFSC**) | `slater.json` (Z 1–36) |
| E. Clementi, D. L. Raimondi, W. P. Reinhardt, J. Chem. Phys. 1967, 47, 1300 | artigo | https://doi.org/10.1063/1.1712084 | **pendente** (Z 37–86) |
| A. Bondi, J. Phys. Chem. 1964, 68, 441 · M. Mantina *et al.*, J. Phys. Chem. A 2009, 113, 5806 | artigos | lidos pela tabela de https://en.wikipedia.org/wiki/Atomic_radii_of_the_elements_(data_page); **conferir nos artigos** | `raio_vdw_pm` |
| S. Alvarez, *A cartography of the van der Waals territories*, Dalton Trans. 2013, 42, 8617 | artigo | https://doi.org/10.1039/c3dt50599e (RSC bloqueou o acesso automático; **não usado**) | candidato a substituir os vdW acima, se o Gabriel acessar pela UFSC |
| B. Cordero *et al.*, Dalton Trans. 2008, 2832 | artigo | já listada em `docs/regras/REFERENCIAS.md`; agora também em `estrutura-atomica.json` (Z 1–86) | `raio_covalente_pm` |
| G. L. Miessler, P. J. Fischer, D. A. Tarr, *Química Inorgânica*, 5ª ed., Pearson, 2014, cap. 4 (p. 75–102) e Apêndice C (p. 625–634) | livro-texto | **salvo:** `referencias/colegas:externo/QUIMICA INORGANICA 5ª ed - Gary L. Miessler.pdf` (página impressa = PDF − 15) | módulo 3: texto, fluxograma (Fig. 4.7, p. 81), tabelas de caracteres: `src/data/simetria.json` |
| D. R. Lide (ed.), *CRC Handbook*, 84ª ed., seção 9, p. 9-16 a 9-34 ("Bond Lengths and Angles in Gas-Phase Molecules") | livro de referência | **salvo:** `referencias/autorais e UFSC/crc handbook.pdf` (PDF 1349 = 9-16; 1352 = 9-19; 1364 = 9-31; 1366 = 9-33) | `src/data/simetria.json` (geometrias das moléculas) |
| G. L. Miessler, P. J. Fischer, D. A. Tarr, *Química Inorgânica*, 5ª ed., Pearson, 2014, caps. 3 e 5 (p. 46, 52, 69; 118–141; 159–162; 196; 305; 311) | livro-texto | salvo em `referencias/colegas:externo/QUIMICA INORGANICA 5ª ed - Gary L. Miessler.pdf` (página impressa = PDF − 15) | `src/data/tlv-e-tom.json`; texto do módulo 4 |
| D. R. Lide (ed.), *CRC Handbook of Chemistry and Physics*, 84ª ed., "Spectroscopic Constants of Diatomic Molecules", p. 9-80 a 9-83 (r_e de B₂, C₂, CO, F₂, H₂, HF, Li₂, N₂, NO, O₂ e estados fundamentais) | livro de referência | salvo em `referencias/autorais e UFSC/crc handbook.pdf` | `src/data/tlv-e-tom.json` |
| J. B. Mann, T. L. Meek, L. C. Allen, *J. Am. Chem. Soc.* 2000, 122, 2780 (energias potenciais dos orbitais atômicos) | artigo (origem da Tabela 5.2 do Miessler) | link ainda não localizado [PENDENTE_FONTE]; o projeto usa os valores como impressos na Tabela 5.2 do Miessler | `src/data/tlv-e-tom.json` |
| I. M. Baibich, *Química Nova* 35(7), 1474–1476 (2012) e A. R. Johnson, *J. Chem. Educ.* 2013, 90, 56–62, doi:10.1021/ed300115t (orbitais de grupo; só resumo e método lidos) | artigos | no acervo (`Teoria do orbital molecular de moléculas poliatômicas - Baibich (Química Nova, 2012).pdf`; `johnson-2012-...pdf`); citar com link | seção sobre poliatômicas (não lidos a fundo) |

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
| Geradores de imagem científica por IA (Figpad, GPAI e similares) | ferramentas de IA | sites dos serviços (conferir termos de uso e licença das imagens antes de usar) | só **referência visual/rascunho** para ilustrações; o desenho final é SVG próprio (`docs/regras/ESTILO_ILUSTRACAO.md`), revisado pelo Gabriel |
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

> Onda A, dados novos (09/12/2026): energias de ionização sucessivas H–Ar em `src/data/ionizacao-sucessiva.json` (CRC Handbook, 84ª ed., "Ionization Potentials of Atoms and Atomic Ions", p. 10-178 e 10-180; PDF = 1358 + p. impressa); funções radiais hidrogenoides em `src/data/funcoes-radiais.json` (Miessler, 5ª ed., Tabela 2.4, p. 20; Fig. 2.7, p. 22; o 2s impresso parece ter fator 2 a mais, registrado em `erro_de_impressao_2s`, a conferir na edição em inglês); ferroceno (D₅h) do CRC p. 9-32 e tabela de caracteres D₅h do Miessler, Apêndice C, p. 630.

**Texto pesquisável (privado, fora do Git):** `referencias-texto/` guarda o texto extraído de `referencias/` (índice em `referencias-texto/indice.csv`, com status `ok`/`precisa_ocr`/`nao_suportado`). Buscar: `grep -rn "termo" referencias-texto/ | head`; achar a página com `grep -n "=== p\." arquivo.txt` (a marca é a página do **PDF**, não a impressa: confirmar olhando a imagem). Regerar: `python3 -I ferramentas/extrair-texto.py`.

## Materiais do curso Universidade da Química (UdQ) — como citar (09/12/2026)
- Pasta `referencias/colegas:externo/arquivos universidade da quimica (UdQ)`. Material **compartilhado num drive de grupo, sem licença nem autorização do autor** (decisão de 14/12/2026). Uso: **referência privada de escopo**; não citar em página pública, não copiar texto nem figuras. Só entra no site depois de autorização escrita do autor. Material público dentro da pasta (ex.: o artigo IUPAC, *Pure Appl. Chem.* 2015) cita-se pela fonte original.
- **Imagens** de terceiros (UdQ ou outras) só entram com licença aberta (CC0, CC BY, MIT, ISC) ou **autorização escrita** do autor, e sempre com crédito em `/creditos`. Sem isso, redesenhar em código. Para reaproveitar imagens da UdQ que combinem com o estilo, o caminho é pedir autorização por e-mail (rascunho abaixo).
- **Decisão (14/12/2026):** o Gabriel autorizou o pedido de reuso das figuras, desde que o Chem Livre não seja comercializado. O e-mail ainda NÃO foi enviado; quem envia é o Gabriel.
- Rascunho de pedido: "Olá, sou o Gabriel Borges, autor do Chem Livre (chemlivre.com.br), plataforma gratuita e aberta de Química. Posso reutilizar as figuras X e Y do material Z da UdQ, com crédito ao autor e link ao curso? Se preferir, indico a atribuição que desejar."
