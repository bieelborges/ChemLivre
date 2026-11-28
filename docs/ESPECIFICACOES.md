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
✅ Banda d–d (única no visível), D. W. Barnum, *J. Inorg. Nucl. Chem.* **1961**, 21, 221–237, Tabela 2, p. 223
(PDF em `referencias/`): etanol 595 nm, log ε 2,10 (ε ≈ 126 L mol⁻¹ cm⁻¹); benzeno 596 nm, 2,15; clorofórmio 592 nm,
2,10; dioxano 597 nm, 2,12. Dados em `src/data/co-acac3.json`.
✅ Confirmação: G. M. Shalhoub, *J. Chem. Educ.* **1980**, 57, 525: um único máximo entre 350 e 750 nm, em 600 nm
(tolueno; sem ε).
⏳ Forma da banda (largura): só na figura do Barnum (Fig. 3); para a cor calculada pela CIE será preciso ler a curva.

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
⏳ Skoog, *Princípios de Análise Instrumental* (PDF em `referencias/`, 422 p., texto pesquisável): arranjo de
espectrofotômetros de feixe simples e duplo; a ler.
⏳ HardwareX 2021, *3D-printable and open-source modular smartphone visible spectrophotometer* (PDF em `referencias/`).

### Atualização de 27/11/2026 (Fase 4.1: espectrofotômetro "por dentro")
Regra do Gabriel (27/11/2026): o protótipo `testes/equipamentos-por-dentro/` é só ponto de partida; **a referência vale
mais que o desenho**: manuais técnicos e livros de instrumentação primeiro, artigos de hardware aberto só como
complemento. Lista de peças com função, página e base (texto/figura/manual): `src/data/equipamentos/espectrofotometro.json`.
✅ **Arranjo de feixe único (Skoog, Fig. 13-17b, p. 294, lido na imagem da página):** lâmpada de tungstênio → lente
condensadora → fenda de entrada → lente objetiva → rede (came do λ) → fenda de saída → controle de luz → cubeta →
bloqueador → filtro → célula fotoelétrica; sem espelho e com uma só lâmpada. Texto: Skoog p. 293 (Spectronic 20: fonte
estabilizada, bloqueador para o 0% T, controle de luz em V para o 100% T, largura de banda 20 nm, medidor de 5½ pol.).
✅ **Fontes e cubeta:** Skoog p. 287–288 (tungstênio 350–2500 nm; deutério ≈160–375 nm com janela de quartzo; cubeta de
quartzo abaixo de 350 nm; 1 cm). **Monocromador:** Skoog p. 152 (rede, 300–2000 ranhuras/mm) e p. 158 (fendas e largura
de banda). **Detector:** Skoog p. 162 (fototubo a vácuo; corrente proporcional à potência radiante).
✅ **Manual do operador (Spectronic 20 series):** lâmpada de 6,0 V e 3,00 A, vida nominal 250 h (Seção 3); dois
fototubos, 340–600 e 600–950 nm, nos modelos 20/20D (Tab. 2-2); o controle 100%T/0A move um oclusor óptico (p. 3).
**O Spectronic 20+ usa detector de estado sólido** (Skoog p. 293): o desenho segue o 20 original e a página diz isso.
⏳ **Diferenças do protótipo (a corrigir na 4.2):** 13 peças (faltam condensadora, objetiva, came, controle de luz,
bloqueador e filtro); "espelho colimador" e **duas lâmpadas** (são de um UV-Vis de feixe duplo, Skoog Fig. 13-19);
"fotodiodo" (sem fonte para este aparelho); KMnO₄ (o ε diverge na literatura; a figura passa a usar o [Co(acac)₃]).
❌ **Sem fonte (não entra no desenho como fato):** densidade de ranhuras da rede do Spectronic 20; distâncias internas;
quantas lentes há no monocromador (o diagrama do Skoog rotula **uma** "lente objetiva"; **decisão de 27/11/2026: seguir o Skoog**.
A bancada 3D já desenha uma só, o que estava errado era o comentário do arquivo, corrigido; a luz de ida e a de volta passam por ela); componentes da placa eletrônica.
⏳ **Hardware aberto (HardwareX, arXiv):** não foi necessário para este arranjo; fica como complemento (links acima).

### Vidraria (béquer, balões, condensador, funil de Büchner, kitassato)
⏳ Normas ISO (texto completo pago; só amostras abertas):
- ISO 3819:2015 Béqueres (diâmetro externo, altura total e espessura mínima por capacidade; tolerância de diâmetro
  ±5%): https://www.iso.org/standard/9363.html (amostra: https://cdn.standards.iteh.ai/samples/63919/a76cbca743d84ca590774035e7c58ef6/ISO-3819-2015.pdf)
❌ Catálogos de fabricantes com tabelas de dimensões (DURAN/DWK, Pyrex): a buscar.
❌ Balão de fundo redondo, condensador de refluxo, funil de Büchner, kitassato, balão volumétrico e pipeta: a buscar
(normas ISO e catálogos).

### Atualização de 27/11/2026 (bancada 3D)
✅ **Espectrofotômetro didático de feixe único (proporções da linha Spectronic 20, sem marca no site):**
- Carcaça 41,3 × 21,6 × 34,3 cm (L × A × P), 8,2 kg; largura de banda 20 nm; 340–950 nm; exatidão ±2,5 nm perto de
  525 nm; ruído ±0,5% T: *SPECTRONIC 20 series Operator's Manual*, Tabela 1-1
  (https://www.employees.csbsju.edu/mross/secure/ch336/InstrumentManuals/Spectronic%2020%20Manual.pdf).
- Controles (compartimento com tampa no tampo, λ com janela de escala, 0% T à esquerda, 100% T à direita, alavanca de
  filtro 340–599/600–950 nm) e adaptador para cubeta quadrada de ½ pol: Thermo Fisher, *SPECTRONIC 20+ and 20D+ User
  Guide*, pp. 1–3 (https://www.engineering.upenn.edu/~belab/equipment/equipment_links/Spec20_Manual.pdf).
- Caminho óptico: Skoog, Fig. 13-17b e 13-18, p. 294 (lâmpada → lente condensadora → fenda de entrada → lente objetiva →
  rede → fenda de saída → controle de luz em V → amostra/bloqueador → filtro → fotocélula). As distâncias **internas**
  não são publicadas: no 3D a ordem e o arranjo são do diagrama, as posições são aproximadas (aviso na tela).
✅ **Balão volumétrico 25 mL classe A:** Ø 40 mm, altura 110 mm, gargalo interno 9 ± 1 mm, NS 10/19, ±0,04 mL
(DWK/DURAN e MBL, catálogo online; ISO 1042).
