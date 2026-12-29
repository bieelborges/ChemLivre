# Contrato do módulo 7 (Química Geral): forças intermoleculares e estados físicos (`forcas-intermoleculares-e-estados-fisicos`)

> Escrito em 29/12/2026. Mapa: `docs/fontes/trilha-quimica-geral-mapa-mestre.md`. Regras que valem para todas as cenas: as do contrato do módulo 5 de Química Geral.

**Arquivos:** `src/content/quimica-geral/forcas-intermoleculares-e-estados-fisicos.mdx` (`numero: 7`), `src/data/quimica-geral-07-forcas-intermoleculares.json`, `src/lib/quimica-geral-07-forcas-intermoleculares.ts` e `.test.ts`, `src/components/quimica-geral-07-forcas-intermoleculares/`, questões `forcas-intermoleculares-e-estados-fisicos-01..05.json`.

## O que não repetir
Liquefação e gás real (gases), camada de metal e de sal (ligações químicas), diagrama p–T e Clausius–Clapeyron (fases puras). Só o link.

## Fontes conferidas em 29/12/2026
Russell, vol. 1: sólidos iônicos, moleculares, covalentes e metálicos, p. 458–462; tensão superficial, p. 480; pressão de vapor e ebulição, p. 481–485; curva de aquecimento, p. 498–500; calores da água, p. 161.
CRC Handbook: pontos de ebulição e fusão, p. 4-40 a 4-94; polarizabilidades, p. 10-164 e 10-165; água de 0 a 100 °C, seção 6; tensão superficial, p. 6-135 a 6-138.
Atkins, 8ª ed. em inglês: ligação de hidrogênio, p. 632–633; capilaridade, p. 641–643; capacidades caloríficas, p. 995.

## Cenas e gestos
1. **`EsfriarAteJuntar` (âncora).** Levar uma aposta a um dos seis tubos e baixar a temperatura de 300 K a 2 K. Cada gás desce ao fundo na sua temperatura de ebulição; Ar e HCl, com 18 elétrons, separam dispersão de dipolo.
2. **`AguaForaDaLinha`.** Arrastar o palpite da ebulição da água até onde aponta a linha H₂Te, H₂Se, H₂S; conferir; tocar nas outras três famílias.
3. **`PeleDaAgua`.** Arrastar uma molécula do meio até a superfície; apertar a parede de um tubo e ver a coluna subir; trocar a água por mercúrio.
4. **`FerverSemFogo`.** Puxar o cabo de uma bomba de vácuo e a temperatura da água numa campânula até a pressão de vapor alcançar a de fora; o ponto anda na curva.
5. **`DoGeloAoVapor`.** Fincar uma bandeira no calor em que a última gota some e puxar o calor recebido, do gelo a −20 °C ao vapor a 120 °C; as moléculas se soltam e a curva nasce.
6. **`QuatroSolidos`.** Levar NaCl, I₂, SiC e Cu ao forno com dois fios e uma lâmpada; subir a temperatura; depois levar a cada um a etiqueta do que o segura.

## Decisões
- O HCl entra ao lado dos gases nobres porque tem 18 elétrons, como o Ar: separa a dispersão do dipolo.
- A linha dos hidretos é prolongada pelos dois vizinhos mais próximos; é um palpite gráfico, não uma lei.
- A descida do mercúrio é ilustrativa: o ângulo de contato não está no acervo.
- Capacidades caloríficas constantes no aquecimento.
- No esfriamento, a tela só distingue gás de condensado; não mostra o ponto de fusão.

## Questões (5)
1. `multipla`: Ar × HCl. 2. `slider`: altura capilar com raio dobrado. 3. `multipla`: água que ferve a 90 °C. 4. `slider`: calor para ferver 36 g. 5. `arrastar`: sólido → comportamento.

## Conceitos novos
`dispersao-de-london`, `interacao-dipolo-dipolo`, `ligacao-de-hidrogenio`, `tensao-superficial`, `capilaridade`, `pressao-de-vapor`, `ponto-de-ebulicao`, `curva-de-aquecimento`, `solido-molecular`, `solido-covalente`.

## Pronto quando
Testes reproduzem as contas com um controle errado; cada cena conferida por arrasto (1280 e 390 px, claro e escuro) e pelo teclado; testes, build e `git status` limpos; um commit local.
