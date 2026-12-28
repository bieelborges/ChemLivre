# Bancada — Crioscopia: massa molar pelo ponto de congelamento

**Trilha:** Físico-Química · **Rota:** `/laboratorio/crioscopia` · **Revisão:** `"revisao": "ia"` · Escrito em 28/12/2026.

## Como pedir (sessão nova, sem subagente)
> Construa a bancada "Crioscopia: massa molar pelo ponto de congelamento", seguindo `docs/briefings/bancada-fq-crioscopia-massa-molar.md`. Copie a da síntese do AAS (`cenaAas.ts`, `sintese-aas.svelte.ts`, `Bancada3DAas.svelte`, `BancadaAas.svelte`) sobre as peças comuns. Reutilize `balanca.ts`, `erlenmeyer.ts` (banho de gelo), `frascoReagente.ts` e o termômetro com gráfico ao vivo da bancada de calorimetria (construir aquela antes). Peça nova: tubo com camisa de ar e agitador de arame. Modelo puro: `src/lab/modelos/crioscopia.ts` (curva de resfriamento, sobrefusão e molalidade). Testes e build só no fim.

Regras de cena, quadros, demonstração e acessibilidade: `docs/moldes/MOLDE_BANCADA.md`, `docs/moldes/CONTRATO_BANCADA_3D.md` e `docs/regras/PADRAO_DIDATICO_BANCADAS.md` (não repetir aqui). Controles na própria cena, arrastáveis e com teclado, sem botões de +/−. Pictogramas GHS só os oficiais (`public/img/ghs/`), com códigos H conferidos no PubChem na construção.

## Decisões
- Gancho: "Dá para pesar uma molécula com um termômetro?"
- Solvente cicloexano: constante crioscópica grande (20,8), então pouca massa já dá uma queda fácil de ler. Soluto conhecido: naftaleno; depois, um desconhecido.
- Os roteiros abertos usam ácido láurico, mas a constante deles (3,9) não bate com a calculada pelos dados do CRC (≈ 4,6). Por isso a troca de solvente.
- Liga ao módulo `potencial-quimico-e-fases-puras`.

## Dados (com fonte)
| Item | Valor | Fonte |
|---|---|---|
| Constante crioscópica | cicloexano 20,8; água 1,86; naftaleno 7,45 K kg mol⁻¹ | CRC-84 PDF p. 2272 (15-21) |
| Cicloexano | M 84,159; PF 6,7 °C; d 0,7739 (25 °C) | CRC-Org #2565; CRC-84 PDF p. 1022 dá 6,6 °C |
| Naftaleno | M 128,171; PF 80,22 °C | CRC-Org #7928 |
| Lei | ΔT = K_f·b, só para solução diluída | Atkins-FQ8, Eq. 5.37, p. 153 |
| Como ler a curva | solvente puro: patamar; solução: ponto de quebra da inclinação | LibreTexts, Triton College, CHM 140, 12.1: https://chem.libretexts.org/Courses/Triton_College/CHM_140%3A_General_Chemistry_I_Lab_Manual/12%3A_Molar_Mass_Determination_Using_Freezing_Point_Depression/12.01%3A_Molar_Mass_Determination_Using_Freezing_Point_Depression_-_Experiment |

## Contas de conferência (o modelo tem de reproduzir)
- 0,200 g de naftaleno em 20,0 g de cicloexano: b = 0,0780 mol/kg e ΔT = 1,62 K.
- M = K_f·m(soluto)/(ΔT·m(solvente em kg)).
- Erro de 0,1 K em ΔT muda M em ≈ 6 %. As massas são escolha didática nossa.

## Passos (ações nos objetos)
1. Pesar o cicloexano no tubo, dentro da capela e longe de chama.
2. Mergulhar no gelo, agitar e registrar a curva do solvente puro até o patamar.
3. Aquecer com a mão para fundir; juntar o naftaleno pesado.
4. Repetir a curva e achar a quebra com duas retas arrastáveis.
5. Calcular M e comparar com o valor real.
6. Repetir com o desconhecido; resíduo na bombona orgânica não halogenada.

Quadros: por que o soluto baixa o ponto de congelamento; curva com sobrefusão; molalidade × molaridade; K_f do solvente.

## Erros simulados
Sem agitar (sobrefusão funda, leitura errada) · ler o fim da curva em vez da quebra · soluto grudado na parede (M alta) · soluto demais (sai da solução diluída).

## Lupa e "por dentro"
Lupa no tubo: o cristal cresce só com cicloexano e deixa o naftaleno no líquido. Ao lado, μ do sólido e do líquido se cruzando em T menor.

## Discussão (cartões de prever)
1. Mesma massa de um soluto com M dobrada: ΔT dobra ou cai à metade?
2. Um soluto que forma pares na solução parece mais leve ou mais pesado?
3. Por que a água (1,86) seria pior para este experimento?

Questões: escrever 3, com `porque` em cada alternativa, a partir dos cartões.

## Pendente de fonte (resolver antes de pôr no JSON)
- Desconhecido: escolher composto solúvel em cicloexano, com fonte da solubilidade.
- Exemplo real do cartão 2 (dímero) só com fonte.

## Pronto quando
Demonstração testada, com M do naftaleno a menos de 5 % de 128,17 g/mol · passos por toque e teclado · `npm run testar:curto` e build sem erro · conferida no navegador (computador e celular) · página `estado: em-breve`.
