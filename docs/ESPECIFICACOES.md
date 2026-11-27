# Especificações técnicas dos aparelhos e da vidraria (laboratório virtual)

> Regra (26/11/2026): nenhum aparelho 3D é modelado "de cabeça". Dimensões, peças e arranjos vêm de **normas**
> (ISO/ASTM), **catálogos e manuais de fabricantes**, **livros de análise instrumental** ou **artigos de hardware
> aberto**, citados aqui. O aparelho do site é **genérico** (sem marca), mas com proporções e peças reais.
> Legenda do estado: ✅ conferido · ⏳ fonte encontrada, falta ler · ❌ sem fonte ainda.

## Bancada 1: síntese do [Co(acac)₃] + espectrofotometria UV-Vis

### Procedimento (fonte química)
✅ H. F. Bauer, W. C. Drinkard, *J. Am. Chem. Soc.* **1960**, 82, 5031–5032 (PDF em `referencias/`).
- Na₃[Co(CO₃)₃]·3H₂O: Co(NO₃)₂·6H₂O 29,1 g (0,10 mol) e H₂O₂ 30% 10 mL, gotejados sob agitação sobre NaHCO₃
  42,0 g (0,50 mol) em 50 mL de água, a frio; 1 h a 0 °C sob agitação; filtração; lavagem com 3 × 10 mL de água fria,
  etanol absoluto e éter. Rendimento: 33,3 g (92%). Decompõe a 93 °C.
- [Co(acac)₃]: 3,6 g do intermediário (0,01 mol), 3,0 g de acetilacetona (0,03 mol), 2,0 mL de HNO₃ 70%; refluxo
  de 30 min em acetona–água 60%; evaporação até aparecer precipitado verde; resfriar e filtrar; recristalizar em
  acetona e água. Rendimento: 3,4 g (95%). Decompõe a 220 °C.
- **O artigo não traz dados de UV-Vis** (λ, ε) do [Co(acac)₃].

### Dados espectroscópicos do [Co(acac)₃]
❌ **ε e λ de medida: sem fonte aberta.** Candidatos (pagos; o Gabriel pode baixar pela CAPES/UFSC):
- *Co(acac)₃: synthesis, reactions, and spectra: an experiment for general chemistry*, J. Chem. Educ. 1980, 57, 525,
  https://doi.org/10.1021/ed057p525
- R. H. Barnum, *Electronic absorption spectra of acetylacetonato complexes — I*, J. Inorg. Nucl. Chem. 1961,
  https://www.sciencedirect.com/science/article/abs/pii/0022190261802972
⏳ Indício (não usar como dado): um estudo de absorção transiente descreve uma banda larga em torno de 2,1 eV
(≈ 590 nm) e transferência de carga acima de 2,4 eV (Frontiers in Chemistry 2019,
https://www.frontiersin.org/journals/chemistry/articles/10.3389/fchem.2019.00348/full).

### Cubeta
✅ Cubeta padrão de 10 mm: externo 12,5 × 12,5 × 45 mm, caminho óptico 10 mm, tolerância ±0,05 mm (cubetas de vidro
óptico "Standard O"): Mettler-Toledo,
https://www.mt.com/int/ar/home/products/Laboratory_Analytics_Browse/uv-vis-spectrometers/uv-vis-cuvettes/cuvette-standard-o-optical-glass-10-mm.html.
Mesmo padrão nas listas da Fisher Scientific (https://www.fishersci.com/us/en/browse/90094190/square-or-rectangle-cuvets-and-cells.html);
algumas variantes têm 40 mm de altura ou 12 mm de largura.

### Espectrofotômetro UV-Vis (arranjo óptico)
⏳ Hardware aberto, revisado por pares (a ler e escolher): componentes típicos fenda de entrada → rede de difração →
detector. Candidatos:
- HardwareX 2024, espectrômetro de fibra óptica de baixo custo (fenda fixa, rede côncava de reflexão, sensor CMOS):
  https://pmc.ncbi.nlm.nih.gov/articles/PMC9123456/
- HardwareX 2021, espectrofotômetro modular impresso em 3D: https://doaj.org/article/7552a848e7f345b192da7f04174531c3
- Comparação de arquiteturas abertas (arXiv): https://arxiv.org/pdf/2610.09180
❌ Livro de análise instrumental (ex.: Skoog, *Princípios de Análise Instrumental*) para o arranjo de um aparelho
comercial de feixe simples: não está no acervo.

### Vidraria (béquer, balões, condensador, funil de Büchner, kitassato)
⏳ Normas ISO (texto completo pago; só amostras abertas):
- ISO 3819:2015 Béqueres (diâmetro externo, altura total e espessura mínima por capacidade; tolerância de diâmetro
  ±5%): https://www.iso.org/standard/9363.html (amostra: https://cdn.standards.iteh.ai/samples/63919/a76cbca743d84ca590774035e7c58ef6/ISO-3819-2015.pdf)
❌ Catálogos de fabricantes com tabelas de dimensões (DURAN/DWK, Pyrex): a buscar.
❌ Balão de fundo redondo, condensador de refluxo, funil de Büchner, kitassato, balão volumétrico e pipeta: a buscar
(normas ISO e catálogos).
