# Bancada — Medidas, algarismos significativos e densidade

**Trilha:** Química Geral · **Rota:** `/laboratorio/medidas-e-densidade` · **Revisão:** `"revisao": "ia"` · Escrito em 28/12/2026.

## Como pedir (sessão nova, sem subagente)
> Construa a bancada "Medidas, algarismos significativos e densidade", seguindo `docs/briefings/bancada-quimica-geral-medidas-e-densidade.md`. Copie a da síntese do AAS (`cenaAas.ts`, `sintese-aas.svelte.ts`, `Bancada3DAas.svelte`, `BancadaAas.svelte`) sobre as peças comuns. Reutilize `balanca.ts`, `vidraria.ts` e `frascoReagente.ts`. Peças novas: proveta com menisco legível, pipeta volumétrica com pera e cilindros de metal. Modelo puro: `src/lab/modelos/medidas-densidade.ts`. Testes e build só no fim.

Regras de cena, quadros, demonstração e acessibilidade: `docs/moldes/MOLDE_BANCADA.md`, `docs/moldes/CONTRATO_BANCADA_3D.md` e `docs/regras/PADRAO_DIDATICO_BANCADAS.md` (não repetir aqui). Controles na própria cena, arrastáveis e com teclado, sem botões de +/−. Pictogramas GHS só os oficiais (`public/img/ghs/`), com códigos H conferidos no PubChem na construção.

## Decisões
- Gancho: "Três cilindros cinzentos ou avermelhados. Qual é qual, sem riscar nem dissolver?" Prever antes: qual vidraria dá a densidade mais confiável.
- Duas partes: (1) densidade da água com béquer, proveta e pipeta de 10 mL; (2) identificar um metal por massa e deslocamento de água.
- O visitante lê o menisco arrastando a linha dos olhos; o número anotado tem os algarismos que a escala permite. Sem digitar.
- Liga ao módulo `materia-medidas-e-seguranca` e ao de estatística da Analítica.

## Dados (com fonte)
| Item | Valor | Fonte |
|---|---|---|
| Densidade da água | 998,2063 kg/m³ a 20 °C; 997,0480 a 25 °C (usar a tabela por temperatura) | CRC-84 PDF p. 980 (6-5) |
| Densidade dos metais | Al 2,70; Cu 8,96; Fe 7,87 g/cm³ | CRC-84 PDF p. 2137 |
| Tolerância da pipeta volumétrica classe A | 10 mL: ±0,02 mL; 25 mL: ±0,03 mL | Skoog-Fund8 (espanhol), tabela de pipetas de transferência; achar a página impressa |
| Exatidão, precisão e algarismos significativos | definições e regras de arredondamento | Russell vol. 1, p. 36–43 |
| Densidade como propriedade característica | ρ = m/V | Russell vol. 1, p. 52 |
| Roteiro de comparação | água por medida direta; metal por deslocamento | LibreTexts, Skyline College, Chemistry 410, 2.1: https://chem.libretexts.org/Courses/Skyline_College/Chemistry_410%3A_Chemistry_for_Health_Sciences_Laboratory_Manual/02%3A_Density_of_Liquids_and_Solids |

## Contas de conferência (o modelo tem de reproduzir)
- 10,00 mL de água a 20 °C pesam 9,982 g.
- 27,0 g de alumínio deslocam 10,0 mL; 27,0 g de cobre deslocam 3,01 mL: mesma massa, níveis bem diferentes.

## Passos (ações nos objetos)
1. Tarar o béquer na balança (4 casas).
2. Medir 10 mL com béquer, proveta e pipeta; transferir e pesar, 3 vezes cada.
3. Ver os pontos caírem num alvo: exatidão × precisão, com a dispersão de cada vidraria.
4. Pesar o cilindro desconhecido; ler o nível da proveta; mergulhar inclinado, sem respingar; ler de novo.
5. Calcular ρ com os algarismos certos e encaixar o cilindro no metal correspondente.
6. Secar e guardar as peças; água na pia.

Quadros: exatidão × precisão; como ler o menisco; algarismos em soma e em multiplicação; densidade e temperatura.

## Erros simulados
Ler o menisco de cima ou de baixo (paralaxe desloca o volume) · bolha presa no cilindro (densidade menor) · esquecer a tara · soltar o metal e perder água por respingo (volume errado).

## Lupa e "por dentro"
Na proveta, ampliação do menisco com a linha dos olhos. No metal, empacotamento dos átomos de Al e Cu na mesma escala: massa atômica e distância explicam a densidade.

## Discussão (cartões de prever)
1. Qual parcela limita os algarismos de ρ: a massa ou o volume?
2. O que muda se a água estiver a 35 °C e você usar a densidade de 20 °C?
3. Resultado preciso e errado: que erro produz isso?

Questões: escrever 3, com `porque` em cada alternativa, a partir dos cartões.

## Pendente de fonte (resolver antes de pôr no JSON)
- Tolerância de béquer e proveta (não achei no Skoog): usar catálogo do fabricante ou norma ISO.
- Página impressa da tabela de pipetas do Skoog.

## Pronto quando
Demonstração testada, com os três metais identificados e a dispersão béquer > proveta > pipeta visível nos dados · passos por toque e teclado · `npm run testar:curto` e build sem erro · conferida no navegador (computador e celular) · página `estado: em-breve`.
