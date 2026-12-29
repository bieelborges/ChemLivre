# Bancada — Volume molar de um gás: magnésio e ácido clorídrico

**Trilha:** Química Geral · **Rota:** `/laboratorio/volume-molar-gas` · **Revisão:** `"revisao": "ia"` · Escrito em 28/12/2026.

## Como pedir (sessão nova, sem subagente)
> Construa a bancada "Volume molar de um gás: magnésio e ácido clorídrico", seguindo `docs/briefings/bancada-quimica-geral-volume-molar-do-hidrogenio.md`. Copie a da síntese do AAS (`cenaAas.ts`, `sintese-aas.svelte.ts`, `Bancada3DAas.svelte`, `BancadaAas.svelte`) sobre as peças comuns. Reutilize `balanca.ts`, `bureta.ts` (base para o tubo graduado), `frascoReagente.ts` e `vidraria.ts`. Peças novas: eudiômetro de 50 mL com rolha furada e fio de cobre, proveta alta de nivelamento, termômetro e barômetro. Modelo puro: `src/lab/modelos/volume-molar.ts`. Testes e build só no fim.

Regras de cena, quadros, demonstração e acessibilidade: `docs/moldes/MOLDE_BANCADA.md`, `docs/moldes/CONTRATO_BANCADA_3D.md` e `docs/regras/PADRAO_DIDATICO_BANCADAS.md` (não repetir aqui). Controles na própria cena, arrastáveis e com teclado, sem botões de +/−. Pictogramas GHS só os oficiais (`public/img/ghs/`), com códigos H conferidos no PubChem na construção.

## Decisões
- Gancho: "Quanto espaço ocupa um mol de gás?" Prever o volume antes de inverter o tubo.
- Gesto principal: arrastar o eudiômetro para cima e para baixo até igualar os níveis; só então a pressão interna é a atmosférica.
- Resultado final: volume molar nas condições da sala e R, com comparação ao gás ideal.
- Liga ao módulo `gases-e-tcm`.

## Dados (com fonte)
| Item | Valor | Fonte |
|---|---|---|
| Procedimento | fita de Mg ≤ 0,0400 g no tubo de 50 mL; 10 mL de HCl 6 mol/L; completar com água; nivelar; 3 medidas | LibreTexts, Los Medanos College, 2514: https://chem.libretexts.org/Courses/Los_Medanos_College/General_College_Chemistry_Lab_Manual_(Semester_1)/01%3A_Part_1_Experiments/2514_Calculating_R |
| Massa molar do Mg | 24,3050 g/mol | CRC-84 PDF p. 17 |
| Pressão de vapor da água | 2,3388 kPa a 20 °C; 3,1690 a 25 °C; 4,2455 a 30 °C | CRC-84 PDF p. 984 |
| Gás coletado sobre água e pressões parciais | P(H₂) = P(atm) − P(H₂O) | Russell vol. 1, p. 189–190 |
| R | 8,31447 J K⁻¹ mol⁻¹ | Atkins-FQ8 Tab. 1.2, p. 9 |

## Contas de conferência (o modelo tem de reproduzir)
- 0,0400 g de Mg = 1,646 mmol; a 25 °C e 101,325 kPa, o gás úmido ocupa 41,6 mL: cabe no tubo de 50 mL.
- Volume molar ideal a 25 °C e 101,325 kPa: 24,47 L/mol.
- Sem descontar o vapor de água, o volume molar sai ≈ 3 % alto.

## Passos (ações nos objetos)
1. Lixar, secar e pesar a fita de Mg; prendê-la na gaiola de fio de cobre.
2. Pôr o HCl no tubo inclinado e a água devagar por cima, sem misturar.
3. Fechar, inverter no béquer e acompanhar as bolhas.
4. Bater de leve no tubo para soltar bolhas; esperar igualar a temperatura.
5. Levar à proveta alta, nivelar e ler o volume; ler T e P.
6. Repetir 3 vezes; ver V × n no gráfico e o R obtido.
7. Resíduo: solução ácida diluída para a bombona de aquoso ácido-base.

Quadros: Mg + 2 H⁺ → Mg²⁺ + H₂; pressões parciais; por que nivelar; gás ideal e R.

## Erros simulados
Fita com óxido (massa maior que a de Mg que reage) · níveis diferentes na leitura · não descontar o vapor de água · ler o gás ainda quente (volume alto).

## Lupa e "por dentro"
Lupa no topo do tubo: moléculas de H₂ e de H₂O batendo na parede, com a fração de cada uma mudando com a temperatura. Aviso de escala.

## Discussão (cartões de prever)
1. Nível interno mais alto que o externo: a pressão do gás é maior ou menor que a atmosférica?
2. Trocar o Mg por massa igual de Zn dá mais ou menos gás?
3. Por que o HCl está em excesso?

Questões: escrever 3, com `porque` em cada alternativa, a partir dos cartões.

## Conferido nas fontes (28/12/2026)
- **PubChem, classificação GHS:** H₂ (CID 783): H220, perigo, GHS02 e GHS04. HCl (CID 313): H314 e H331, perigo, GHS04, GHS05 e GHS06; vale para o gás ou o concentrado, a solução é diluída. Mg (CID 5462224): as notificações variam com a forma (H228, 45 %; H250, 37 %; H260, 37 %; H261, 45 %; 18 % não classificam), GHS02.
- **Roteiro LibreTexts 2514, lido por inteiro:** Mg em alça de cobre presa à rolha de um furo; ≈ 10 mL de HCl 6 mol/L pelo funil; água por cima com o tubo a ≈ 45°, até encher; tapar o furo com o dedo e inverter no béquer; bater no tubo; levar tapado à proveta alta, nivelar e ler; T é a da água da proveta; 3 medidas.
- **Se não der para nivelar:** corrigir a pressão pela altura da coluna, h(mm de água)/13,59 = mmHg.
- **Resíduo:** o roteiro manda a solução final (ácido diluído e MgCl₂) para a pia com muita água. A bancada mantém a bombona de aquoso ácido-base; dizer isso no texto. O fio de cobre volta para uso.
- Ainda não reconferidos no CRC: pressões de vapor e massa molar da tabela acima.

## Padrão mais recente para copiar
Bancada de precipitação e condutividade (`cenaCondutividade.ts`, `precipitacao-condutividade.svelte.ts`, `Bancada3DCondutividade.svelte`, `BancadaCondutividade.svelte`), já nas peças comuns.

## Pronto quando
Demonstração testada, com volume molar a menos de 2 % do ideal sem erros e ≈ 3 % alto sem o desconto do vapor · passos por toque e teclado · `npm run testar:curto` e build sem erro · conferida no navegador (computador e celular) · página `estado: em-breve`.
