# Contrato do módulo 7: Redox, diagramas de Latimer e de Frost (`redox`)

> Escrito em 10/12/2026 pelo Claude principal; decisões já aprovadas no plano das ondas B e C (`docs/arquivo/planos/inorganica-modulos-5-a-10-plano.md`, seção 6: **Ellingham só como menção em "Entenda melhor"**, fonte Miessler + CRC). Formato `visual`, família de cor **Redox (roxo)**.
> Valem as regras de `docs/regras/UX_VISUAL.md` e as **12 regras de acessibilidade** do módulo 6 (todo botão com nome; sem controle dentro de `svg role="img"`; alvos ≥ 24 px no desktop e ≥ 44 px no celular; texto ≥ 12 px; foco visível; sem `aria-hidden` sobre foco; tabela rolável com `tabindex` e `role="region"`; sem laço de `$effect` (use `untrack`/`$derived`); nada de `-Infinity`/NaN em SVG; sem rolagem lateral em 390 px; sem `<select>` nem campo de digitar; cores só por tokens, contraste ≥ 4,5:1). Depois de pronto: `npm run build && node ferramentas/auditar-ux.mjs redox`.

## 0. Fontes já localizadas (não procurar de novo)
- **Miessler 5ª ed., seção "Reações de oxidação-redução" (cap. 8, 8.1), p. 250–253 impressas** (PDF 265–268; página impressa = PDF − 15): diagrama de Latimer, desproporcionamento (H₂O₂ em ácido), **construção do diagrama de Frost** e **Fig. 8.4 (N em ácido)**. Texto: `referencias-texto/outros/QUIMICA INORGANICA 5ª ed - Gary L. Miessler.txt`, linhas ≈ 19325–19560.
- **CRC (texto local, rodapé © 2000)**: "ELECTROCHEMICAL SERIES", linha ≈ 102349 de `referencias-texto/outros/crc handbook.txt` (três tabelas de E° a 298,15 K; Bard, Parsons e Jordan 1985 é a fonte primária citada pelo CRC, **não está no acervo**). Verificar se há E° em meio ácido **e** básico para as espécies escolhidas.
- Aulas do Gabriel (`autorais e UFSC__…`): só ordem de tópicos, nunca texto.

## 1. Dados (`bibliografo`)
- `src/data/redox.json`: para **3 elementos**, o **nitrogênio** (Fig. 8.4, ácido, obrigatório), o **cloro** (ácido e básico), o **manganês** (**só em ácido**; em base o CRC local não fecha) e o **cromo** (ácido e básico; trocou o Mn nas telas de base, decisão de 10/12/2026), uma lista de espécies com `estado_de_oxidacao`, `formula`, `nome`, e os `potenciais` (E° de cada semirreação entre vizinhas, em V), cada um com `fonte` (livro/CRC + página impressa) e `"revisao": "ia"`. Sem página → `[PENDENTE_FONTE]`; valor que o OCR deixar duvidoso, conferir por soma (nE° total deve fechar quando há semirreação direta no CRC).
- `agua`: E° das semirreações da água (O₂/H₂O e H⁺/H₂) em ácido e em básico, com a inclinação de Nernst (0,0592 V por unidade de pH a 298 K) e a fonte. Fórmula de Nernst e constante F: CRC.
- `h2o2`: o exemplo do Miessler (Latimer do oxigênio em ácido; desproporcionamento).
- Ellingham: **nenhum dado**; só uma frase de contexto em "Entenda melhor", com página do Miessler se existir; senão `[PENDENTE_FONTE]`.

## 2. Modelo puro (`construtor-de-ancora`): `src/lib/redox.ts` + `.test.ts`
- `latimerParaFrost(elemento, meio)` → pontos `(estado_de_oxidacao, nE°)` com nE° acumulado a partir do estado de referência (soma de n·E° de cada etapa), como no Miessler p. 251–252.
- `desproporciona(elemento, meio, i)` → verdadeiro se o ponto `i` está **acima** da reta entre os vizinhos, isto é, **E° da direita > E° da esquerda** no Latimer escrito do mais oxidado para o mais reduzido (Miessler p. 251: H₂O₂, 0,695 < 1,763 para a esquerda; veja `docs/fontes/redox.md`; erro do rascunho do contrato corrigido em 10/12/2026), com o produto das duas semirreações e o E° da reação.
- `comproporcionam(elemento, meio, i, j)` → inverso, para dois estados que dão um intermediário.
- `potencialPulando(elemento, meio, i, j)` → E° entre dois estados não vizinhos: (Σ nE°)/(Σ n), com o teste de que um passo direto de uma semirreação do CRC fecha.
- `janelaDaAgua(pH)` → limites de E° (H⁺/H₂ e O₂/H₂O) em função do pH pela equação de Nernst; `estavelEmAgua(E, pH)`.
- Testes: reproduzem a **Fig. 8.4 do Miessler** (N em ácido, valores e página no nome do teste), o desproporcionamento do **H₂O₂** (p. 250), e **dois controles plantados** (trocar o sinal de um E° e trocar vizinhos do Latimer devem reprovar); conferir que o veredito de desproporcionamento muda com o pH para o cloro (ClO⁻ em básico). O ponto ClO⁻ do Cl em base é **calculado** (ClO⁻/Cl₂ não existe no CRC local): a tela diz isso. As páginas do CRC são "Electrochemical Series, PDF 1218–1227" (página impressa pendente).

## 3. Componentes (`construtor-de-ancora` e `construtor-de-visuais`), em `src/components/redox/`
- **Âncora `FrostClicavel.svelte`** (props `elemento?`, `meio?`, `descricao`): gráfico de Frost em SVG (x = estado de oxidação, y = nE°); toque numa espécie → reta entre vizinhas, veredito (desproporciona / estável / comproporciona), cartão colado ao ponto (`CartaoItem`) com a fórmula e o E°; o **Latimer correspondente fica em cima** e se atualiza; alternância ácido/básico por **botões** (não `<select>`); setas ←→ percorrem as espécies. Escala do eixo y sem valores vazios (proteger listas vazias).
- `LatimerParaFrost.svelte`: conversão passo a passo (o aluno acrescenta uma etapa por vez e o ponto do Frost aparece); **não repete** a âncora: é uma escada pequena, estilo cartão, com poucos controles.
- `DominioDaAgua.svelte`: faixa de estabilidade da água em função do pH (botões ‹ › de pH em degraus, sem slider obrigatório), com pontos de espécies do N/Cl/Mn colocados na faixa (acima = oxida a água, abaixo = reduz). Legenda em espectro quando houver cor por valor.
- Cada componente com `descricao`, teclado, versão leve (tudo é SVG; nada de 3D neste módulo).

## 4. Texto (`redator-de-modulo`): `src/content/inorganica/redox.mdx` (já existe como esboço; reescrever)
≈ 6 cenas, legenda ≤ 50 palavras com frase de ação: (1) âncora Frost · (2) potencial padrão e ΔG: por que nE° · (3) Latimer → Frost, construção · (4) desproporcionamento e comproporcionamento (**sem repetir a âncora**: usa o cartão de resultado e a tabela) · (5) o pH muda o diagrama (ácido × básico) · (6) a água como limite. Conceitos novos (≈ 8): potencial padrão de redução, diagrama de Latimer, diagrama de Frost, estado de oxidação, desproporcionamento, comproporcionamento, domínio de estabilidade da água, equação de Nernst. Reaproveitar os existentes. Convenções declaradas: E° a 298 K, 1 mol/L, 1 bar; nE° em V (ou eV por átomo); estado de referência do eixo y; **E° de Frost "pulando" etapas só quando a semirreação direta existe**.
`estado: em-breve`. Ellingham: uma frase em "Entenda melhor" com `[PENDENTE_FONTE]` se não houver página.

## 5. Questões (`banco-de-questoes`, 5): ler o Frost e dizer qual espécie é o oxidante mais forte (2, múltipla ou arrastar), prever desproporcionamento (1), converter um Latimer em Frost (1), efeito do pH (1). Enunciados novos; todo número vem do JSON; sem digitar. Se o esquema não tiver o tipo pedido, usar o mais próximo e avisar.

## 6. Fontes e limites
Miessler + CRC (Bard, Parsons e Jordan só via CRC). Fora do módulo: Pourbaix completo (só menção), Ellingham (menção), eletroquímica de bateria. Não inventar E°.

## 7. Custo planejado
Bibliógrafo (Sonnet) → em paralelo roteirista (Sonnet), âncora (modelo grande) e questões (Sonnet) → **um** revisor → correções numa mensagem → auditor de UX. Alvo ≈ 0,7 do módulo 5.
