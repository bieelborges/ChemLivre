# Bancada — Reações em solução: precipitação e condutividade

**Trilha:** Química Geral · **Rota:** `/laboratorio/precipitacao-condutividade` · **Revisão:** `"revisao": "ia"` · Escrito em 28/12/2026.

## Como pedir (sessão nova, sem subagente)
> Construa a bancada "Reações em solução: precipitação e condutividade", seguindo `docs/briefings/bancada-quimica-geral-precipitacao-e-condutividade.md`. Copie a da síntese do AAS (`cenaAas.ts`, `sintese-aas.svelte.ts`, `Bancada3DAas.svelte`, `BancadaAas.svelte`) sobre as peças comuns. Reutilize `bureta.ts`, `chapa.ts`, `erlenmeyer.ts` (béquer), `frascoReagente.ts`, `titulacaoLogica.ts` (partículas de precipitado) e a estante de tubos de `pecasAas.ts`. Peça nova: condutivímetro com célula e lâmpada. Modelo puro: `src/lab/modelos/condutividade-precipitacao.ts`. Testes e build só no fim.

Regras de cena, quadros, demonstração e acessibilidade: `docs/moldes/MOLDE_BANCADA.md`, `docs/moldes/CONTRATO_BANCADA_3D.md` e `docs/regras/PADRAO_DIDATICO_BANCADAS.md` (não repetir aqui). Controles na própria cena, arrastáveis e com teclado, sem botões de +/−. Pictogramas GHS só os oficiais (`public/img/ghs/`), com códigos H conferidos no PubChem na construção.

## Decisões
- Gancho: "A lâmpada apaga quando você junta ácido a uma base. Para onde foram os íons?"
- Parte 1: grade de tubos; arrastar uma solução sobre a outra e prever se forma sólido. Pares: Ag⁺/Cl⁻, Ba²⁺/SO₄²⁻, Na⁺/NO₃⁻ (nada). Sem sais de chumbo.
- Parte 2: H₂SO₄ sobre Ba(OH)₂, com a condutividade caindo até o mínimo e subindo depois.
- Usar soluções diluídas (0,010 mol/L) para o modelo de condutividade à diluição infinita ser razoável; dizer isso na tela.

## Dados (com fonte)
| Item | Valor | Fonte |
|---|---|---|
| Condutividade molar iônica a 25 °C (10⁻⁴ m² S mol⁻¹) | H⁺ 349,65; OH⁻ 198; ½ Ba²⁺ 63,6; Na⁺ 50,08; Cl⁻ 76,31; Ag⁺ 61,9 | CRC-84 PDF p. 931–932 |
| ½ SO₄²⁻ e NO₃⁻ | ler na mesma tabela (o texto extraído quebrou a linha) | CRC-84 PDF p. 932, abrir a página |
| Produto de solubilidade | BaSO₄ 1,08×10⁻¹⁰; AgCl 1,77×10⁻¹⁰ | CRC-84 PDF p. 1313 e 1315 |
| Demonstração publicada | Ba(OH)₂ + H₂SO₄ → BaSO₄ + 2 H₂O; a condução some perto da equivalência e volta com excesso de ácido | Univ. of Colorado, E790: https://www.colorado.edu/lab/lecture-demo-manual/e790-prep-notes |
| Eletrólitos | fortes e fracos | Russell vol. 1, seção 11.6, p. 569 |

## Contas de conferência (o modelo tem de reproduzir)
- 100,0 mL de Ba(OH)₂ 0,0100 mol/L com H₂SO₄ 0,100 mol/L: equivalência em 10,00 mL.
- Condutividade inicial ideal: 0,0200 eq/L × 261,6 ≈ 5,2 mS/cm; mínimo próximo de zero em 10,00 mL.
- As concentrações da parte 2 são escolha didática nossa, não da fonte (ela usa 2 g do sal hidratado e ácido 0,25 mol/L).

## Passos (ações nos objetos)
1. Prever e misturar os pares na grade de tubos; ver a equação iônica se montar e os íons espectadores ficarem de fora.
2. Encher o béquer com Ba(OH)₂, mergulhar a célula e ligar o agitador.
3. Abrir a torneira: o sólido branco aparece, a lâmpada enfraquece e a curva cai.
4. Ir gota a gota perto do mínimo e marcar a equivalência no cruzamento das duas retas.
5. Passar do ponto e ver a condutividade subir pelo H⁺.
6. Resíduo: sólido e líquido de bário em bombona de metais, nunca na pia.

Quadros: equação iônica simplificada; Q × Kps; condutividade é soma dos íons; por que H⁺ e OH⁻ conduzem tanto.

## Erros simulados
Célula sem lavar entre medidas (leitura alta) · adicionar rápido demais (passa do mínimo) · pôr a célula fora do líquido · descartar bário na pia.

## Lupa e "por dentro"
Lupa no béquer: cada SO₄²⁻ que entra tira um Ba²⁺, e o H⁺ tira um OH⁻. A contagem de íons ao lado acompanha a curva.

## Discussão (cartões de prever)
1. Se trocar H₂SO₄ por HCl, a lâmpada apaga na equivalência?
2. E se for Na₂SO₄ no lugar do ácido?
3. Misturou NaCl com KNO₃ e nada aconteceu: houve reação?

Questões: escrever 3, com `porque` em cada alternativa, a partir dos cartões.

## Pendente de fonte (resolvido em 28/12/2026: ½ SO₄²⁻ 80,0 e NO₃⁻ 71,42, CRC-84 PDF p. 932; regras de solubilidade, Brady e Humiston vol. 1, p. 194–195)
- Valores de ½ SO₄²⁻ e NO₃⁻ na página do CRC.
- Regras de solubilidade: livro e página (Brady ou Atkins).

## Pronto quando
Demonstração testada, com mínimo em 10,00 mL ± 0,05 e curva coerente com a contagem de íons · passos por toque e teclado · `npm run testar:curto` e build sem erro · conferida no navegador (computador e celular) · página `estado: em-breve`.
