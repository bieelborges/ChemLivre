# Contrato do módulo 11: Espectroscopia eletrônica e magnetismo (`espectroscopia-e-magnetismo`)

> Escrito em 10/12/2026, **sem construção** (o Gabriel pediu só os contratos; cada módulo começa com o aval dele). Família **Coordenação (rosa)**. Formato `visual`. Valem `docs/regras/UX_VISUAL.md` e as 12 regras de acessibilidade (`docs/contratos/redox-contrato.md`). Esboço já existe: `src/content/inorganica/espectroscopia-e-magnetismo.mdx`. Plano original: `PLANO_MODULOS.md`, seção 4, módulo 11.

## 0. Fontes já localizadas
- **Miessler 5ª ed., cap. 11** (página impressa = PDF − 15; texto indexado, linhas ≈ 30449–32700): 11.1 absorção da luz (**Tab. 11.1, cores complementares, p. 395**); 11.2 números quânticos de átomos multieletrônicos, microestados e termos (**Tab. 11.2–11.4, p. 397–403**); 11.3.1 regras de seleção (p. 405); **Tab. 11.5 termos dⁿ**, **Tab. 11.6 divisão dos termos em Oh**; **11.3.3 Tanabe–Sugano (p. 408)**, 11.3.4 Jahn–Teller nos espectros (p. 413), 11.3.5 aplicações (Δo e B a partir do espectro), 11.3.6 tetraédricos (p. 420), **11.3.7 transferência de carga (p. 421)**. Magnetismo: **10.1.2 (p. 351) e Tab. 10.3** (já no `campo-cristalino.json`).
- Acervo do Gabriel (só ordem de tópicos, não citar): `Espectroscopia Eletrônica 1 a 5`, `Diagramas de Tanabe Sugano`, artigo 2007 sobre termos espectroscópicos por teoria de grupos (citável se for publicado: conferir).
- Já existem: `src/lab/modelos/` (espectro e **cor CIE 1931**, testados na bancada [Co(acac)₃]), `src/data/campo-cristalino.json` (Δo, μ), `EspectroLegenda`, `GraficoSVG`.
- **Lever não está no acervo**; Tanabe e Sugano (J. Phys. Soc. Jpn. 1954) a obter.

## 1. Dados (`bibliografo`): `src/data/espectroscopia.json`
Termos de íon livre por dⁿ (Tab. 11.5) e divisão em Oh (Tab. 11.6); regras de seleção (Laporte, spin) com ε típicos **só se o livro der**; 2–4 exemplos de espectros com bandas (ν, atribuição) que o cap. 11 traz, com página; razão C/B usada nos diagramas (valor do livro); exemplos de transferência de carga (LMCT/MLCT) com página.

## 2. Modelo puro: `src/lib/espectroscopia.ts` + teste
`microestados(l, n)` e `termos(configuração)` (reproduzem Tab. 11.2–11.5); `termoFundamental(dⁿ)` (regras de Hund); **`tanabeSugano(dⁿ, Dq/B, C/B)`**: energias calculadas pela diagonalização das matrizes de campo forte (**calcular, nunca copiar a figura**; decisão do PLANO), com teste nos limites (Dq = 0 dá os termos do íon livre; inclinações assintóticas; cruzamento spin alto/baixo de d⁴–d⁷ perto do valor do livro); `ajustarEspectro(ν₁, ν₂, dⁿ)` → Δo e B (exemplo trabalhado do livro, 11.3.5); cor por CIE reaproveitando `src/lab/modelos/`. Controles plantados: trocar C/B; trocar um termo.

## 3. Componentes, em `src/components/espectroscopia/`
- **Âncora `TanabeSuganoInterativo.svelte`**: d² a d⁸; o aluno arrasta (ou move com setas/botões) uma linha vertical até a razão entre as bandas bater com um espectro do livro e lê Δo e B; prever antes de ver.
- `EspectroECor.svelte`: banda de absorção movível no visível → cor observada (CIE, não só "complementar"), com o aviso de que a cor depende da forma da banda.
- `ContadorDeMicroestados.svelte`: tabela de microestados de p² e d² montada caixa a caixa (sem digitar).
- `TransferenciaDeCarga.svelte`: LMCT × MLCT num diagrama de OM simples (reaproveita o do módulo 10).
- Magnetismo: reaproveitar o `GraficoSVG` com μ (módulo 10), mais a contribuição orbital só com o que o livro trouxer.

## 4. Texto: ≈ 7 cenas: (1) âncora Tanabe–Sugano · (2) cor e absorção · (3) microestados e termos · (4) regras de seleção e intensidade · (5) do termo ao desdobramento em Oh · (6) transferência de carga · (7) magnetismo além do spin-only. Conceitos novos (≈ 10): termo espectroscópico, microestado, regras de Hund, regra de Laporte, regra de spin, parâmetro de Racah B, efeito nefelauxético, Tanabe–Sugano, LMCT, MLCT.

## 5. Questões (5): termo fundamental de um dⁿ; banda proibida por spin ou Laporte; ler Δo/B no diagrama (ação no gráfico); LMCT × MLCT; cor a partir da banda (escolher λ no espectro).

## Ementa de referência (planos de ensino de graduação do acervo, 2026.2; **só para escopo, nunca citar a disciplina no site**)
- Microestados e termo do estado fundamental; **diagrama de Orgel**; transições em complexos octaédricos; regras de seleção; Tanabe–Sugano (com simetria); **atribuição das bandas e determinação de Δo e B′**; distorção tetragonal; espectros de complexos dos blocos d **e f** (o f fica no módulo 15).
- **Acréscimos a este contrato:** cena ou `EntendaMelhor` com o **diagrama de Orgel** (d¹/d⁹, d²/d⁸; Miessler 11.3, a localizar a página); o exemplo trabalhado de Δo e B′ vira a questão-ação principal; reações fotoquímicas por bandas d–d e de transferência de carga (ementa de mecanismos) só em `EntendaMelhor`.
- Bibliografia básica citada nas ementas que **não está no acervo**: Lever (*Inorganic Electronic Spectroscopy*, 1984), Nakamoto (IR/Raman), Housecroft 4ª ed., Huheey 4ª ed., Cotton (*Chemical Applications of Group Theory*). Obter **Lever** resolveria a decisão 1 e os espectros reais.

## 6. Decisões para o Gabriel antes de construir
1. **Tanabe–Sugano calculado** (diagonalização das matrizes de campo forte) exige as matrizes de uma fonte publicada: o Miessler não as traz. Opções: (a) obter Tanabe e Sugano 1954 ou um artigo didático aberto com as matrizes; (b) calcular só d² e d⁸ (2×2, deduzíveis) e mostrar os outros como "a fazer". **Recomendo (a), com (b) como versão inicial.**
2. Espectros reais: sem Lever, só as bandas que o Miessler cita (com página).
3. Contribuição orbital e ferro/antiferromagnetismo: só o que o livro tiver; senão, `EntendaMelhor` curto ou fora.

## 7. Risco e custo
O módulo de maior risco matemático da trilha (Tanabe–Sugano). Custo planejado ≈ 1,3 do módulo 5 (âncora em modelo grande; demais em Sonnet; um revisor).
