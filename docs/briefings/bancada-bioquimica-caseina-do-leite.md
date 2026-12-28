# Bancada — Caseína do leite no ponto isoelétrico

**Trilha:** Bioquímica · **Rota:** `/laboratorio/caseina-do-leite` · **Revisão:** `"revisao": "ia"` · Escrito em 28/12/2026.

## Como pedir (sessão nova, sem subagente)
> Construa a bancada "Caseína do leite no ponto isoelétrico", seguindo `docs/briefings/bancada-bioquimica-caseina-do-leite.md`. Copie a da síntese do AAS (`cenaAas.ts`, `sintese-aas.svelte.ts`, `Bancada3DAas.svelte`, `BancadaAas.svelte`) sobre as peças comuns. Reutilize `balanca.ts`, `chapa.ts`, `erlenmeyer.ts` (béquer), `funilBuchner.ts`, `estufa.ts`, `phmetroPia.ts` e `frascoReagente.ts`. Modelo puro: `src/lab/modelos/caseina.ts`. Testes e build só no fim.

Regras de cena, quadros, demonstração e acessibilidade: `docs/moldes/MOLDE_BANCADA.md`, `docs/moldes/CONTRATO_BANCADA_3D.md` e `docs/regras/PADRAO_DIDATICO_BANCADAS.md` (não repetir aqui). Controles na própria cena, arrastáveis e com teclado, sem botões de +/−. Pictogramas GHS só os oficiais (`public/img/ghs/`), com códigos H conferidos no PubChem na construção.

## Decisões
- Gancho: "Pingue ácido no leite e ele talha. Por que logo em pH 4,6, e não antes?"
- Gesto principal: conta-gotas de ácido com o pHmetro mergulhado; o visitante prevê o pH em que o sólido aparece.
- Se passar muito de 4,6, parte da proteína volta a dissolver: mostrar os dois lados.
- Fazer depois da titulação da glicina, que ensina o pI.

## Dados (com fonte)
| Item | Valor | Fonte |
|---|---|---|
| Procedimento | 100 mL de leite desnatado; 40 °C; 5 mL de ácido acético 5 % e depois gotas até pH 4,6; repouso de 5 min; gelo por 10 min; Büchner; lavar com água gelada; secar e pesar | LibreTexts, Triton College, Lab 12 (CC BY): https://chem.libretexts.org/Courses/Triton_College/Elementary_Organic_Chemistry_(Lab_Manual)/12:_LAB_12_-_ISOLATION_OF_MILK_PROTEIN_(CASEIN) |
| pH do leite e pI da caseína | ≈ 6,6 e ≈ 4,6 | mesma fonte; o pH do leite também em McMaster, Exp. 7: https://ecampusontario.pressbooks.pub/maclevel1chemistrylabmanuals/chapter/experiment-7-determination-of-the-isoelectric-point-of-casein/ |
| Parte da proteína do leite que é caseína | ≈ 80 % (variação de 70 a 82 %) | LibreTexts, mesma página; UFRGS, tabela 20 |
| Teor no leite cru | caseína 2,44 g/100 mL (1,64 a 3,12); proteína bruta 3,05 (2,52 a 3,90); pH 6,70 | UFRGS, LacVet, "Fatores que afetam a composição e as características físico-químicas do leite" (seminário, 2001), tabela 20: https://www.ufrgs.br/lacvet/site/wp-content/uploads/2020/11/quimica_leite.pdf |
| Por que precipita | sem carga líquida, as moléculas se repelem menos | McMaster, Exp. 7 |
| Caseína é fosfoproteína | tabela de proteínas conjugadas | Lehninger-7 (espanhol), p. 89 (conferir) |

## Contas de conferência (o modelo tem de reproduzir)
- Curva de solubilidade em forma de U, com mínimo em pH 4,6: a forma é didática e isso fica escrito na tela.
- 100 mL com 2,44 g/100 mL dão no máximo ≈ 2,4 g de caseína seca; pela faixa da tabela, de 1,6 a 3,1 g.
- O teor é de leite cru; o roteiro usa desnatado. Dizer isso na tela e tratar o valor como referência, não como o do pacote.

## Passos (ações nos objetos)
1. Medir o leite e aquecer a 40 °C, sem passar.
2. Mergulhar o eletrodo; juntar o ácido aos poucos, agitando devagar.
3. Parar em 4,6: os flocos se separam do soro.
4. Repouso, gelo e filtração; lavar com água gelada.
5. Secar, pesar e calcular quanto da proteína foi recuperado.
6. Teste de biureto no sólido e no soro; soro na pia, conforme regra local.

Quadros: o que é uma micela de caseína; carga × pH; solubilidade mínima no pI; caseína × proteínas do soro.

## Erros simulados
Leite quente demais (outras proteínas entram) · ácido de uma vez (passa do pI) · leite integral (gordura no sólido, massa alta) · pesar úmido.

## Lupa e "por dentro"
Lupa no béquer: a superfície da micela perde a carga negativa e elas se juntam. Escala bem diferente da molecular, com aviso.

## Discussão (cartões de prever)
1. O soro ainda tem proteína? Como provar?
2. Em pH 2, a caseína tem carga positiva: ela continua sólida?
3. Limão e coalho talham o leite pelo mesmo motivo?

Questões: escrever 3, com `porque` em cada alternativa, a partir dos cartões.

## Pendente de fonte (resolver antes de pôr no JSON)
- Teor do leite desnatado líquido: a TACO (2ª ed., 2006) deixa essa linha em branco; só traz o leite em pó. Opcional: rótulo de um produto.
- Cartão 3 (coalho): livro e página antes de responder.
- Dado de solubilidade × pH para trocar a curva didática por uma real.

## Pronto quando
Demonstração testada, com máximo de sólido em pH 4,6 e massa maior que a real quando úmido ou com leite integral · passos por toque e teclado · `npm run testar:curto` e build sem erro · conferida no navegador (computador e celular) · página `estado: em-breve`.
