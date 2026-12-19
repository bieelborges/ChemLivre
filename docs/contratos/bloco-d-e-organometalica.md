# Contrato do módulo 14: Química do bloco d e organometálica (`bloco-d-e-organometalica`)

> Escrito em 10/12/2026, **sem construção** (aval do Gabriel por módulo). Família **Elementos (laranja)**. Formato `visual`. Valem `docs/regras/UX_VISUAL.md` e as 12 regras de acessibilidade. Esboço já existe: `src/content/inorganica/bloco-d-e-organometalica.mdx`. Plano: `PLANO_MODULOS.md`, módulo 14 ("se ficar longo, dividir em 14a e 14b").

## Proposta de divisão (como o 8): **14a organometálica: 18 elétrons e ligantes** · **14b catálise**
O Miessler não tem um capítulo de "química descritiva do bloco d" comparável ao cap. 8; o que ele traz em profundidade é organometálica (cap. 13–15). Proponho:
- **14a** (`bloco-d-e-organometalica`): regra dos 18 elétrons, ligantes (CO e retrodoação, fosfinas, hidretos, alquenos, Cp), métodos de contagem, ν(CO) e espectros (13.8), tendências de estados de oxidação da série 3d **só com o que o livro trouxer**.
- **14b** (`catalise-organometalica`, página nova com `numero: 14`): reações (adição oxidativa, eliminação redutiva, inserção, cap. 14.1–14.2) e ciclos catalíticos (Monsanto, Wilkinson, hidroformilação, Wacker, metátese; 14.3, p. 545–558).

## 0. Fontes já localizadas
- **Miessler 5ª ed.** (página impressa = PDF − 15): **cap. 13** (p. 468–520): 13.2 ligantes e nomenclatura (p. 470), **13.3 regra dos 18 elétrons (p. 472–477)**, 13.4 ligantes (CO, retrodoação; p. 478–490), 13.5 sistemas π (p. 491), 13.6 carbenos e carbinos (p. 502), 13.7 método de classificação de ligações covalentes (p. 510), **13.8 espectros e caracterização (ν(CO))**; **cap. 14** (p. 525–565): 14.1 ganho/perda de ligantes, 14.2 modificação de ligantes (p. 540), **14.3 catálise: 14.3.3 Monsanto, 14.3.4 Wacker, 14.3.5 Wilkinson, 14.3.6 metátese (p. 545–558)**; cap. 15.2 analogia isolobal (p. 569, só `EntendaMelhor`).
- Crabtree e Greenwood & Earnshaw **não estão no acervo**.

## 1. Dados: `src/data/organometalica.json`
Contagens de elétrons de 10–15 complexos do livro (com os dois métodos, neutro e iônico, se o livro trouxer os dois), ν(CO) com página, ciclos catalíticos como listas de etapas (espécie, NC, estado de oxidação, contagem de elétrons, tipo de etapa) **exatamente como os esquemas do livro**.

## 2. Modelo puro: `src/lib/organometalica.ts` + teste
`contarEletrons(complexo, metodo)` (neutro e iônico dão o mesmo total: teste), `estadoDeOxidacao`, `nc`; `etapa(anterior, tipo)` → confere que adição oxidativa soma 2 ao estado de oxidação e ao NC, eliminação redutiva subtrai, inserção migratória não muda o estado de oxidação; ciclos do livro fecham (volta ao catalisador). Controles plantados.

## 3. Componentes, em `src/components/organometalica/`
- **Âncora 14a `ContadorDe18.svelte`**: o aluno monta um complexo com botões de ligantes e vê a contagem nos dois métodos; prevê se chega a 18 antes de ver.
- `Retrodoacao.svelte`: σ-doação e π-retrodoação M→CO e o efeito em ν(CO) (dados do livro).
- **Âncora 14b `CicloCatalitico.svelte`**: avança cada etapa do ciclo (Wilkinson, Monsanto) e mostra contagem, NC e estado de oxidação a cada passo.

## 4. Texto
14a ≈ 6 cenas (âncora 18 e⁻; ligantes; CO e retrodoação; ν(CO); hapticidade e Cp; exceções a 18, como quadrado plano d⁸ com 16). 14b ≈ 5 cenas (tipos de etapa; Wilkinson; Monsanto; hidroformilação/Wacker em `EntendaMelhor`; metátese). Conceitos novos (≈ 10): regra dos 18 elétrons, retrodoação, hapticidade, ligante L/X, adição oxidativa, eliminação redutiva, inserção migratória, eliminação β, ciclo catalítico, isolobal.

## 5. Questões: 5 por parte (contar elétrons; prever ν(CO) relativo; identificar o tipo de etapa; completar o ciclo arrastando etapas; estado de oxidação ao longo do ciclo).

## Ementa de referência (planos de ensino de graduação do acervo, 2026.2; **só para escopo, nunca citar a disciplina no site**)
- Organometálicos: nomenclatura, ligação, **regra do número atômico efetivo (NAE) = 18 elétrons**, números de oxidação; **carbonilas (estrutura, síntese, reações, espectroscopia)**; fosfinas, hidretos, **nitrosilos**; ligantes orgânicos: alquil, olefinas, arilas, dienos, **alil, butadieno, ciclobutadieno, areno, Cp, cicloeptatrieno, COT, carbenos**; **metalocenos e diagrama de OM do ferroceno e do dibenzenocromo**; **clusters**; substituição, adição oxidativa e eliminação redutiva, inserção e migração, eliminação de hidreto; **organometálicos do grupo principal (ligação σ M–C)**; de lantanoides e actinoides (vai para o módulo 15).
- Catálise: hidrogenação, oxidação, carbonilação, **polimerização de olefinas**, metátese; processos industriais (**Haber–Bosch, metanol, Fischer–Tropsch**, hidrocraqueamento, isomerização, biodiesel); **catálise heterogênea**.
- **Acréscimos a este contrato:** 14a ganha a cena **"ferroceno: o diagrama de OM"** (Miessler 13.5, a localizar a página) e um cartão de **NO linear × angular** (contagem 3e/1e, se o livro trouxer); clusters e analogia isolobal (cap. 15) em `EntendaMelhor`; 14b ganha **Ziegler–Natta** e uma cena curta de **catálise heterogênea** (Miessler 14.4, p. 559) com os processos industriais só como cartões (sem animação, decisão do plano das ondas B e C). Organometálicos do grupo principal: um cartão no 14a ou no 8b.
- Isso reforça a **divisão em 14a e 14b** (decisão 1).

## 6. Decisões para o Gabriel antes de construir
1. **Dividir em 14a e 14b?** (recomendo: sim, como o 8).
2. Método de contagem principal: neutro (covalente, "método de classificação" 13.7) ou iônico? **Recomendo mostrar os dois, com o neutro em destaque se o livro o privilegiar.**
3. Química descritiva do bloco d (estados de oxidação ao longo da série 3d): só um gráfico com o que o livro traz, ou adiar.

## 7. Custo planejado
14a ≈ 1,0 e 14b ≈ 1,0 do módulo 5.
