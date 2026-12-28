# Bancada — Recristalização da acetanilida e ponto de fusão

**Trilha:** Orgânica · **Rota:** `/laboratorio/recristalizacao-acetanilida` · **Revisão:** `"revisao": "ia"` · Escrito em 28/12/2026.

## Como pedir (sessão nova, sem subagente)
> Construa a bancada "Recristalização da acetanilida e ponto de fusão", seguindo `docs/briefings/bancada-organica-recristalizacao-da-acetanilida.md`. Copie a da síntese do AAS (`cenaAas.ts`, `sintese-aas.svelte.ts`, `Bancada3DAas.svelte`, `BancadaAas.svelte`) sobre as peças comuns. Reutilize `balanca.ts`, `chapa.ts`, `erlenmeyer.ts`, `funilBuchner.ts`, `estufa.ts`, `frascoReagente.ts` e o aparelho de ponto de fusão de `pecasAas.ts`. Peça nova: funil de vidro com papel pregueado. Modelo puro: `src/lab/modelos/recristalizacao.ts`. Testes e build só no fim.

Regras de cena, quadros, demonstração e acessibilidade: `docs/moldes/MOLDE_BANCADA.md`, `docs/moldes/CONTRATO_BANCADA_3D.md` e `docs/regras/PADRAO_DIDATICO_BANCADAS.md` (não repetir aqui). Controles na própria cena, arrastáveis e com teclado, sem botões de +/−. Pictogramas GHS só os oficiais (`public/img/ghs/`), com códigos H conferidos no PubChem na construção.

## Decisões
- Gancho: "O sólido está bege e funde cedo demais. Como limpar sem trocar nenhuma ligação?"
- Começa da acetanilida bruta (5,0 g, com impureza colorida e insolúvel); a síntese fica só citada.
- Decisão central do visitante: quanta água quente usar. A curva de solubilidade ao lado mostra o preço de cada mL a mais.
- Resfriar devagar ou rápido muda o tamanho e a pureza dos cristais.

## Dados (com fonte)
| Item | Valor | Fonte |
|---|---|---|
| Acetanilida | M 135,163; PF 114,35 °C; pouco solúvel em água, muito em etanol | CRC-Org #18 |
| Procedimento | menor volume de água quente; carvão ativo ≈ 2 % da massa, nunca na solução fervendo; filtrar a quente em papel pregueado; esfriar devagar; Büchner | Apostila QMC5230 UFSC (2013), Exp. 1, p. 10 |
| Critério de pureza | faixa de fusão estreita (< 2 °C) | Apostila QMC5230 UFSC (2013), Exp. 1, p. 8 |
| Solubilidade em água a 20 °C | 0,52 % em massa (≈ 0,52 g/100 mL) | CRC-84 PDF p. 1299 |
| Solubilidade em água a 100 °C | 5,50 g/100 mL (o roteiro dá também 0,53 a 0 °C) | UC Santa Cruz, CHEM 8L, Exp. 1: https://cpb-us-e1.wpmucdn.com/sites.ucsc.edu/dist/9/291/files/2022/10/Experiment-1-Recrystallization-of-Acetanilide.pdf |

## Contas de conferência (o modelo tem de reproduzir)
- Com 5,5 g/100 mL, 5,0 g pedem ≈ 91 mL de água fervente.
- A 20 °C, 91 mL retêm ≈ 0,47 g: recuperação máxima ≈ 91 %. Com 200 mL, ≈ 79 %.
- Só há dois pontos firmes (20 e 100 °C). O 0,53 a 0 °C da UCSC é quase igual ao 0,52 a 20 °C do CRC, o que não combina com a queda esperada: não usar o de 0 °C nem prometer ganho com o gelo.
- 2 % de 5,0 g = 0,10 g de carvão. O roteiro fala em 0,4 g para o lote dele; não copiar esse número.

## Passos (ações nos objetos)
1. Medir o PF do sólido bruto: faixa larga e baixa.
2. Juntar água quente aos poucos até dissolver tudo.
3. Tirar do fogo, juntar o carvão, ferver de novo e filtrar a quente.
4. Deixar esfriar devagar e depois em gelo; ver os cristais crescerem.
5. Filtrar no Büchner, lavar com pouca água gelada e secar.
6. Pesar, medir o PF outra vez e comparar; resíduos conforme rótulo.

Quadros: curva de solubilidade; para que serve o carvão; por que devagar; PF como teste de pureza.

## Erros simulados
Água demais (recuperação cai) · carvão na solução fervendo (transborda) · funil frio (cristaliza no papel) · medir o PF úmido (faixa larga).

## Lupa e "por dentro"
Lupa no Erlenmeyer: moléculas de acetanilida se encaixando na rede por ligações de hidrogênio, com a impureza ficando na água.

## Discussão (cartões de prever)
1. Nada cristalizou depois de esfriar: o que tentar primeiro?
2. Recuperação de 60 % e PF perfeito: foi um fracasso?
3. Que solvente seria ruim: um que dissolve bem a frio ou um que não dissolve a quente?

Questões: escrever 3, com `porque` em cada alternativa, a partir dos cartões.

## Pendente de fonte (resolver antes de pôr no JSON)
- Pontos entre 20 e 100 °C: sem eles, desenhar a curva tracejada, marcar os dois pontos medidos e dizer que o traço é ilustrativo.
- A apostila é fonte interna: no site, citar só dados de livro ou URL pública e nunca a disciplina.

## Pronto quando
Demonstração testada, com a recuperação caindo conforme o volume de água e o PF final entre 113 e 115 °C · passos por toque e teclado · `npm run testar:curto` e build sem erro · conferida no navegador (computador e celular) · página `estado: em-breve`.
