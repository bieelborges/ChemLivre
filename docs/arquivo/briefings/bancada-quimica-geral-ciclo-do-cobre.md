# Bancada — Ciclo do cobre: estequiometria e rendimento

**Trilha:** Química Geral · **Rota:** `/laboratorio/ciclo-do-cobre` · **Revisão:** `"revisao": "ia"` · Escrito em 28/12/2026.

## Como pedir (sessão nova, sem subagente)
> Construa a bancada "Ciclo do cobre: estequiometria e rendimento", seguindo `docs/briefings/bancada-quimica-geral-ciclo-do-cobre.md`. Copie a da síntese do AAS (`cenaAas.ts`, `sintese-aas.svelte.ts`, `Bancada3DAas.svelte`, `BancadaAas.svelte`) sobre as peças comuns. Reutilize `balanca.ts`, `chapa.ts`, `erlenmeyer.ts` (béquer), `frascoReagente.ts`, `estufa.ts` e `recipienteResiduo.ts`. Peça nova: capela com exaustão. Modelo puro: `src/lab/modelos/ciclo-cobre.ts`. Testes e build só no fim.

Regras de cena, quadros, demonstração e acessibilidade: `docs/moldes/MOLDE_BANCADA.md`, `docs/moldes/CONTRATO_BANCADA_3D.md` e `docs/regras/PADRAO_DIDATICO_BANCADAS.md` (não repetir aqui). Controles na própria cena, arrastáveis e com teclado, sem botões de +/−. Pictogramas GHS só os oficiais (`public/img/ghs/`), com códigos H conferidos no PubChem na construção.

## Decisões
- Gancho: "O cobre some, fica azul, vira pó preto e volta a ser metal. Quanto você recupera?" Prever a cor da próxima etapa antes de cada adição.
- Cinco transformações: Cu → Cu(NO₃)₂ → Cu(OH)₂ → CuO → CuSO₄ → Cu.
- Um contador de mol de cobre acompanha a cena: ele só diminui quando o visitante perde material.
- Liga aos módulos `mol-e-estequiometria` e `reacoes-em-solucao`.

## Dados (com fonte)
| Item | Valor | Fonte |
|---|---|---|
| Quantidades | Cu ≈ 0,25 g; HNO₃ conc. 3 mL; água quente 100–150 mL; NaOH 3,0 mol/L 20 mL; H₂SO₄ 6,0 mol/L 10 mL; Zn 2 g; HCl conc. 10 mL para tirar o Zn | McMaster, Experiment 2: https://ecampusontario.pressbooks.pub/maclevel1chemistrylabmanuals/chapter/experiment-2-cycles-of-copper/ |
| Sinais | solução azul; precipitado azul; sólido preto ao aquecer; líquido incolor ao fim da redução | mesma fonte |
| Reagente limitante | definição e cálculo | Russell vol. 1, p. 98–100 |
| Oxidação do Cu por HNO₃ diluído | forma NO e Cu²⁺ | Atkins, Princípios de Química, autoteste 12.1A (PDF p. 223) |

## Contas de conferência (o modelo tem de reproduzir)
- 0,250 g de Cu = 3,934 mmol, isto é, 0,384 g de Cu(OH)₂ e 0,313 g de CuO.
- 2 g de Zn (≈ 30,6 mmol) ficam em grande excesso sobre o cobre: por isso é preciso o HCl.
- % de recuperação = 100 × m(final)/m(inicial).

## Passos (ações nos objetos)
1. Pesar o cobre.
2. Na capela, juntar HNO₃ e esperar todo o metal reagir (gás castanho); diluir com água quente.
3. Juntar NaOH: precipitado azul; aquecer agitando até ficar preto.
4. Deixar decantar, verter o líquido, lavar com água quente e repetir.
5. Juntar H₂SO₄: volta o azul. Juntar Zn na capela até ficar incolor.
6. Tirar o excesso de Zn com HCl; lavar, secar em banho quente e pesar.
7. Resíduos: aquosos com metais e ácidos em bombona própria; cobre sólido em recipiente de sólidos.

Quadros: mapa das cinco reações; que tipo de reação é cada uma; mol do cobre conservado; rendimento e perdas.

## Erros simulados
Diluir antes de o cobre acabar de reagir (sobra metal) · aquecer sem agitar (projeção, perde CuO) · verter junto com o sólido (recuperação cai) · não tirar o Zn ou pesar úmido (recuperação acima de 100 %).

## Lupa e "por dentro"
Lupa no béquer: Cu²⁺ hidratado, a rede de Cu(OH)₂ perdendo água para virar CuO e os elétrons indo do Zn para o Cu²⁺ na superfície.

## Discussão (cartões de prever)
1. Recuperação de 112 %: o que aconteceu?
2. Qual das cinco reações não é de oxirredução? (há mais de uma)
3. Por que aquecer transforma o azul em preto, se nada foi adicionado?

Questões: escrever 3, com `porque` em cada alternativa, a partir dos cartões.

## Pendente de fonte (resolver antes de pôr no JSON)
- HNO₃ concentrado: confirmar se o gás mostrado é NO₂ e a equação, com livro e página.
- Densidade e concentração dos ácidos comerciais.

## Pronto quando
Demonstração testada, com recuperação entre 90 e 100 % sem erros e valor acima de 100 % quando o cobre é pesado úmido · passos por toque e teclado · `npm run testar:curto` e build sem erro · conferida no navegador (computador e celular) · página `estado: em-breve`.
