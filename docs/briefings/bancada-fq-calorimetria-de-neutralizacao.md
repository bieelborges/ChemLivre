# Bancada — Calorimetria: constante do calorímetro e entalpia de neutralização

**Trilha:** Físico-Química · **Rota:** `/laboratorio/calorimetria-neutralizacao` · **Revisão:** `"revisao": "ia"` · Escrito em 28/12/2026.

## Como pedir (sessão nova, sem subagente)
> Construa a bancada "Calorimetria: constante do calorímetro e entalpia de neutralização", seguindo `docs/briefings/bancada-fq-calorimetria-de-neutralizacao.md`. Copie a da síntese do AAS (`cenaAas.ts`, `sintese-aas.svelte.ts`, `Bancada3DAas.svelte`, `BancadaAas.svelte`) sobre as peças comuns. Reutilize `chapa.ts`, `erlenmeyer.ts` (béquer), `vidraria.ts` e `frascoReagente.ts`. Peças novas: calorímetro de copos com tampa e agitador, e termômetro digital com gráfico ao vivo. Modelo puro: `src/lab/modelos/calorimetria.ts` (balanço de energia, perda de calor de Newton e extrapolação). Testes e build só no fim.

Regras de cena, quadros, demonstração e acessibilidade: `docs/moldes/MOLDE_BANCADA.md`, `docs/moldes/CONTRATO_BANCADA_3D.md` e `docs/regras/PADRAO_DIDATICO_BANCADAS.md` (não repetir aqui). Controles na própria cena, arrastáveis e com teclado, sem botões de +/−. Pictogramas GHS só os oficiais (`public/img/ghs/`), com códigos H conferidos no PubChem na construção.

## Decisões
- Gancho: "Ácido forte com base forte: trocar o ácido muda o calor por mol?"
- Primeiro descobrir quanto calor o próprio copo absorve; só depois medir a reação.
- Gesto principal: arrastar a reta de resfriamento até o instante da mistura para corrigir a perda de calor.
- Liga ao módulo `primeira-lei-e-termoquimica`.

## Dados (com fonte)
| Item | Valor | Fonte |
|---|---|---|
| ΔfH° da H₂O(l) e do OH⁻(aq) | −285,830 e −230,015 kJ/mol | CRC-84 PDF p. 839–840 |
| Capacidade calorífica da água | 75,3 J mol⁻¹ K⁻¹ | CRC-84 PDF p. 855 |
| Constante do calorímetro | q = C·ΔT | Atkins-FQ8, seção 2.4, p. 38 |
| Calorímetro e capacidade calorífica | definições | Russell vol. 1, p. 142–143 |
| Volumes | 50 mL de NaOH 1,0 mol/L + 50 mL de HCl 1,1 mol/L; densidade tomada como 1,00 g/mL | UCCS, Chem 103, Exp. 6: https://chemistry.uccs.edu/sites/g/files/kjihxj2366/files/inline-files/Calorimetry.pdf |
| Etapa da constante | água fria no copo + água 15–20 °C mais quente; temperaturas iniciais das soluções iguais em até 0,5 °C | LibreTexts, Triton College, CHM 140, 10.1: https://chem.libretexts.org/Courses/Triton_College/CHM_140%3A_General_Chemistry_I_Lab_Manual/10%3A_Enthalpy_of_Neutralization/10.01%3A_Enthalpy_of_Neutralization_-_Experiment |

## Contas de conferência (o modelo tem de reproduzir)
- H⁺ + OH⁻ → H₂O: ΔH° = −285,830 + 230,015 = −55,8 kJ/mol.
- 0,0500 mol liberam 2,79 kJ; em 100 g de solução e sem o copo, ΔT = 6,67 K.
- Com o copo absorvendo, ΔT é menor: ignorar C dá |ΔH| baixo.

## Passos (ações nos objetos)
1. Pôr 50 mL de água fria no copo; aquecer outros 50 mL; misturar e ler T.
2. Obter C pelo balanço: calor perdido = calor ganho pela água + pelo copo.
3. Pôr o NaOH no copo e esperar o HCl chegar à mesma temperatura.
4. Misturar de uma vez, tampar e agitar; acompanhar T × t.
5. Extrapolar a reta até a mistura e ler ΔT.
6. Calcular ΔH por mol do limitante; repetir com outro ácido forte; solução neutra na pia.

Quadros: balanço de energia; por que extrapolar; ΔH° pelas tabelas; íons que reagem de verdade.

## Erros simulados
Sem tampa (perde calor) · soluções em temperaturas diferentes · ignorar a constante do copo · dividir pelo mol do reagente em excesso.

## Lupa e "por dentro"
Lupa no copo: H⁺ e OH⁻ formando água enquanto Na⁺ e Cl⁻ só assistem. A energia sai como agitação das moléculas em volta.

## Discussão (cartões de prever)
1. Dobrar os dois volumes dobra o ΔT?
2. Com ácido acético, o calor por mol é igual? Por quê?
3. Por que o valor de tabela vale para diluição infinita e o seu não é idêntico?

Questões: escrever 3, com `porque` em cada alternativa, a partir dos cartões.

## Pendente de fonte (resolver antes de pôr no JSON)
- Constante típica de um copo de isopor: usar valor sorteado pelo modelo e dizer que é simulado.
- Coeficiente de perda de calor: parâmetro didático, também declarado.
- Entalpia de ionização do ácido acético, se o cartão 2 mostrar número.

## Pronto quando
Demonstração testada, com ΔH a menos de 3 % de −55,8 kJ/mol com as correções e claramente menor em módulo sem elas · passos por toque e teclado · `npm run testar:curto` e build sem erro · conferida no navegador (computador e celular) · página `estado: em-breve`.
