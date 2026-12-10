# Contrato do módulo 5: Ácidos e bases: Brønsted, Lewis e HSAB (`acidos-e-bases`)

> Rascunho do Claude principal (09/12/2026), **para o Gabriel aprovar antes de qualquer agente começar**. Formato "visual primeiro" (`formato: visual`),
> reaproveitando a infraestrutura da onda A (`Cena`, `Legenda`, `EntendaMelhor`, `Termo`, `CartaoItem`, `EspectroLegenda`, `GraficoSVG`, `conceitos.json`).
> Regras de interação do Gabriel valem para tudo: nada de formulário, ficha de item em popover colado (`CartaoItem`), mapas de valor com critérios combináveis, tamanho muito variado, cor em faixa total e legenda em espectro.

## 1. Dados (`bibliografo`)
- Arquivo: `src/data/acidos-e-bases.json`. Cada entrada com `fonte` (livro + página impressa) e `"revisao": "ia"`; sem página → `[PENDENTE_FONTE]`.
- `especies`: ácidos e bases com `id`, `formula`, `nome`, `papel` (`acido`|`base`), `classe_hsab` (`duro`|`intermediario`|`mole`), `fonte`. Só o que o Miessler (cap. 6.6, p. 199–208) e Pearson (JACS 1963; Inorg. Chem. 1988) classificam; o resto não entra.
- `solventes`: autoprotólise (`pKs`, temperatura), faixa de acidez (janela), nome. Fonte: CRC ou Miessler (cap. 6.3.1, p. 170); quem não tiver página fica pendente.
- `acidos_pka`: pKa em água (CRC) para a figura do efeito nivelador. Valor só se houver página.
- Parâmetros de Drago (E e C) e escala de afinidade ao BF₃ (Miessler p. 187–189), **só se** a tabela estiver legível no texto indexado.

## 2. Modelo puro (`construtor-de-ancora`)
- Arquivo: `src/lib/acidos-e-bases.ts` + `.test.ts`.
- `parHsab(acido, base)` → `{ favoravel: boolean, motivo }` pela regra duro–duro / mole–mole, com `intermediario` sinalizado (nunca "errado").
- `nivelamento(solvente, pKa)` → se o ácido é nivelado ao ácido do solvente (H₃O⁺, NH₄⁺…) ou diferenciado.
- `janelaDoSolvente(solvente)` → limites de pKa utilizáveis.
- Testes: classificações reproduzem as tabelas do Miessler p. 199–208 (valor e página no nome do teste) e **um controle plantado** (trocar duro↔mole de uma espécie deve reprovar).

## 3. Componentes (`construtor-de-ancora` e `construtor-de-visuais`)
- **Âncora: `PareamentoHsab.svelte`**, jogo "duro com duro, mole com mole": toque no ácido e depois na base (celular) ou arraste (desktop); setas como alternativa; cada par abre um **cartão** com tamanho, carga e polarizabilidade; intermediários marcados como discussão. Props: `descricao`, `modo`.
- `EscalaPKa.svelte`: eixo de pKa com a janela de cada solvente e o efeito nivelador (ácido forte "vira" H₃O⁺); legenda em espectro.
- `TabelaHsab.svelte`: tabela periódica reduzida de cátions, tamanho = raio iônico, cor = classe (reaproveita `tamanhoDaCasa` e `CartaoItem`).
- `SetasLewis.svelte`: doação do par de elétrons e orbitais de fronteira (HOMO da base, LUMO do ácido), reaproveitando `DiagramaEnergia`.
- Versão leve de tudo em SVG; nada de 3D neste módulo. Cada componente exige `descricao` e teclado.

## 4. Texto (`redator-de-modulo`)
Cenas (≈ 8), cada uma com legenda ≤ 50 palavras: (1) âncora HSAB; (2) Brønsted e base conjugada; (3) força ácida e pKa; (4) efeito nivelador; (5) solventes não aquosos e janela de acidez; (6) Lewis e orbitais de fronteira; (7) forças dos ácidos binários e oxiácidos (tendências); (8) Pearson: duro × mole e as exceções.
- Convenções a declarar na tela: pKa em água a 25 °C; "duro/mole" como **tendência** com casos intermediários; AXₙEₘ não se aplica aqui.

## 5. Questões (`banco-de-questoes`, 5 no total)
Interativas: (1) pareamento duro/mole; (2) ler no gráfico de pKa qual ácido é nivelado no solvente X; (3) ordenar força ácida de binários HX; (4) múltipla escolha sobre Lewis/Brønsted; (5) escolher o solvente em que um ácido se comporta como forte. Enunciados novos, nunca cópia de prova (a EUQ e livros servem só de modelo).

## 6. Fontes (`bibliografo`)
- Miessler 5ª ed., **cap. 6, p. 163–209** (no texto indexado: `grep -n "6.6 Ácidos e bases duros" "referencias-texto/colegas:externo__QUIMICA INORGANICA 5ª ed - Gary L. Miessler.txt"`; página impressa = PDF − 15).
- CRC Handbook 84ª ed. (pKa, autoprotólise). Shriver & Atkins, Housecroft & Sharpe: **não estão no acervo local**; só entram se o Gabriel os fornecer.
- Pearson, JACS 1963, 85, 3533 e Inorg. Chem. 1988, 27, 734 (citados pelo Miessler; abrir o artigo só pela UFSC).

## 7. Decisões (aprovadas em 09/12/2026: "seguir com as sugestões": 1 = intermediários como "depende"; 2 = H₀ só em "Entenda melhor"; 3 = só NH₃ líquida, H₂SO₄ e apróticos; 4 = Miessler como fonte única + CRC + Pearson)
1. O jogo aceita classificar intermediários (Fe²⁺, Cu²⁺, Zn²⁺…) como "depende" ou eles ficam fora do pareamento?
2. A superacidez (Hammett H₀, Miessler p. 171) entra neste módulo ou só como "Entenda melhor"?
3. Solventes: só NH₃ líquida, H₂SO₄ e apróticos citados no plano, ou também HF e SO₂?
4. Sem Shriver/Housecroft no acervo: aceita-se o Miessler como fonte única (+ CRC e artigos de Pearson), ou quer incluir outro livro antes?

## 8. Custo planejado (um módulo por vez)
Ordem e modelos: `bibliografo` (Sonnet, busca no texto indexado) → `redator-de-modulo` (Sonnet) em paralelo com `construtor-de-ancora` (modelo grande, só a âncora; as demais figuras com Sonnet) → `banco-de-questoes` (Sonnet) → **um** `revisor-de-fontes` no fim. Correções numa mensagem só; sem curadores separados (conceitos e plano de figuras saem do redator e deste contrato).
