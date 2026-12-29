# Bancada — Teste de chama e espectros de linhas

**Trilha:** Química Geral · **Rota:** `/laboratorio/teste-de-chama` · **Revisão:** `"revisao": "ia"` · Escrito em 28/12/2026.

## Como pedir (sessão nova, sem subagente)
> Construa a bancada "Teste de chama e espectros de linhas", seguindo `docs/arquivo/briefings/bancada-quimica-geral-teste-de-chama.md`. Copie a da síntese do AAS (`cenaAas.ts`, `sintese-aas.svelte.ts`, `Bancada3DAas.svelte`, `BancadaAas.svelte`) sobre as peças comuns. Reutilize `frascoReagente.ts`, a estante de tubos de `pecasAas.ts`, `src/lab/modelos/cor.ts` (cor pelo comprimento de onda) e a peça da chama do módulo de análise qualitativa, se servir. Peças novas: bico de Bunsen com anel de ar, alça de níquel-cromo e espectroscópio de mão. Modelo puro: `src/lab/modelos/espectro-chama.ts`. Testes e build só no fim.

Regras de cena, quadros, demonstração e acessibilidade: `docs/moldes/MOLDE_BANCADA.md`, `docs/moldes/CONTRATO_BANCADA_3D.md` e `docs/regras/PADRAO_DIDATICO_BANCADAS.md` (não repetir aqui). Controles na própria cena, arrastáveis e com teclado, sem botões de +/−. Pictogramas GHS só os oficiais (`public/img/ghs/`), com códigos H conferidos no PubChem na construção.

## Decisões
- Gancho: "Duas chamas vermelhas. É o mesmo metal?" A cor engana; as linhas não.
- Gesto principal: levar a alça à chama e arrastar o espectroscópio até a fenda apontar para ela.
- Li, Na e K mostram linhas finas de átomos. Ca, Sr, Ba e Cu mostram também faixas largas de moléculas formadas na chama (MOH e MCl), que mandam na cor: é a segunda descoberta da bancada.
- Desafio final: amostra com Na e K; o vidro azul de cobalto ou o espectroscópio revela o K.

## Dados (com fonte)
| Item | Valor | Fonte |
|---|---|---|
| Lítio | 670,78 e 610,36 nm | CRC-84 PDF p. 1472 (NIST) |
| Sódio | 589,59 nm (par com 589,00) | CRC-84 PDF p. 1492; 589,00 na mesma página |
| Potássio | 766,49 e 769,90 nm | CRC-84 PDF p. 1488 |
| Cálcio | 422,67 nm | CRC-84 PDF p. 1454 |
| Estrôncio | 460,73 nm | CRC-84 PDF p. 1493 |
| Bário | 553,55 nm | CRC-84 PDF p. 1452 |
| Cobre | 510,55; 515,32; 521,82 nm | CRC-84 PDF p. 1461 |
| Cor da chama, grupo 1 | Li carmim; Na amarela; K lilás | Housecroft, p. 261 (PDF p. 298) |
| Cor da chama, grupo 2 | Ca vermelho-alaranjada; Sr carmim; Ba verde-maçã; no vidro azul, Ca verde-clara e Sr violeta | Housecroft, p. 279 (PDF p. 316) |
| Faixas do cálcio | CaOH 555 e 625 nm; CaCl 593, 619 e 621 nm | Meyerriecks e Kosanke, J. Pyrotechnics 18 (2003), p. 12, tabela 2: https://www.jpyro.co.uk/wp-content/uploads/j18_1_fglk1.pdf |
| Faixas do estrôncio | SrOH 606, 671 e 682 nm; SrCl 636, 661 e 674 nm | mesma tabela |
| Faixas do bário | BaOH 488, 513 e 524 nm; BaCl 514 e 524 nm | mesma tabela |
| Faixas do cobre | CuOH 524, 533 e 546 nm (verde); CuCl 436 e 446 nm (azul) | mesma tabela |
| Espectro de linhas | cada elemento tem o seu; base do modelo de Bohr | Russell vol. 1, p. 251 |
| Técnica | alça limpa com HCl até não dar cor; chama azul-clara | RSC: https://edu.rsc.org/resources/flame-tests-using-metal-salts/1875.article (abrir no navegador) |

## Contas de conferência (o modelo tem de reproduzir)
- E = hc/λ: 589,59 nm → 3,369×10⁻¹⁹ J (2,103 eV); 670,78 nm → 2,961×10⁻¹⁹ J (1,848 eV).
- A cor desenhada sai do modelo pelas linhas e faixas, com as intensidades relativas da tabela 2 do artigo (máximo = 100), e é conferida com as cores do Housecroft.
- As intensidades são de chama de propano com solução aspirada; o espectro do BaOH é aproximado, segundo os autores.

## Passos (ações nos objetos)
1. Acender o bico e abrir a entrada de ar até a chama ficar azul.
2. Limpar a alça no HCl e na chama até não dar cor.
3. Molhar na amostra e levar à borda da chama; prever o metal.
4. Apontar o espectroscópio e encaixar as linhas nos padrões.
5. Resolver as duas chamas vermelhas (Li × Sr) e a mistura Na + K.
6. Fechar o gás; soluções na bombona de metais.

Quadros: do salto do elétron à cor; por que linhas e não faixa contínua; E = hc/λ; por que o sódio atrapalha.

## Erros simulados
Alça suja de sódio (tudo amarelo) · chama amarela por falta de ar (esconde a cor) · confiar só na cor entre Li e Sr · aproximar o frasco da chama.

## Lupa e "por dentro"
Lupa na chama: o átomo de Na é excitado e devolve um fóton. Ao lado, o diagrama 3s–3p com a seta na cor certa.

## Discussão (cartões de prever)
1. O K emite em 766 nm, quase fora do visível: por que a chama parece lilás?
2. Trocar o cloreto pelo nitrato do mesmo metal muda a linha?
3. Por que o espectro de uma lâmpada incandescente não serve para identificar o filamento?

Questões: escrever 3, com `porque` em cada alternativa, a partir dos cartões.

## Pendente de fonte (resolver antes de pôr no JSON)
- Proporção entre MOH e MCl em cada chama: depende do sal e do ácido. Usar como parâmetro didático declarado.
- Cor da chama do cobre em livro (o Housecroft só traz os grupos 1 e 2 nesses trechos); a tabela 3 do artigo dá as coordenadas de cor.

## Pronto quando
Demonstração testada, com Li e Sr distinguidos pelas linhas e o K achado na mistura com Na · passos por toque e teclado · `npm run testar:curto` e build sem erro · conferida no navegador (computador e celular) · página `estado: em-breve`.
