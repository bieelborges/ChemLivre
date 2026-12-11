# Revisão independente: acréscimos das ementas (módulos 3, 4, 6 e 10)

Data: 11/12/2026 · Revisor: IA (não escreveu o conteúdo) · Escopo: só o que mudou desde o commit `adfc897`
(`git diff adfc897 --stat` e arquivos novos). Nada foi editado além deste relatório.
Fonte: Miessler, Fischer e Tarr, *Química Inorgânica*, 5ª ed. (Pearson, 2014), texto indexado em
`referencias-texto/outros/QUIMICA INORGANICA 5ª ed - Gary L. Miessler.txt` (página impressa = PDF − 15, conferido nos
cabeçalhos). Imagens olhadas: p. 359 (Fig. 10.5) e p. 385 (Cr(II), constantes K do Cu²⁺/NH₃).

## Resumo

Todos os números conferidos batem com a fonte. Os quatro modelos reprovam o erro plantado. Nenhum erro conceitual grave.
Há **um ponto para o Gabriel decidir** (Cr(II) "de spin baixo" na p. 385) e alguns detalhes de página e de link.
**Pode publicar?** Sim, como `em-breve`/`ia`, depois de corrigir os detalhes D1–D3 (rápidos) e com o Gabriel olhando G1 e G2.

## Testes

- `npm run testar`: **1052 testes passando** (31 arquivos), antes e depois dos controles.
- Erros plantados (um por item, em cópia de segurança; restaurados e conferidos com `cmp`):

| Item | Erro plantado | Resultado |
|---|---|---|
| 3 (`simetria-reducao.ts`) | esquecer o g da classe (`peso = 1`) | **reprova** 7 testes (C3v, Td, D4h). A água (C2v, g = 1 em tudo) passa, o que é esperado |
| 10 (`campo-cristalino.json`) | Γσ com χ(3σh) = 2 em vez de 4 | **reprova** 2 testes (redução de Γσ; T2g fora de Γσ) |
| 6 (`solidos-ionicos-empacotamento.ts`) | `raioOctaedrica` 0,414 → 0,441 | **reprova** 1 teste (raio calculado ≠ livro) |
| 4 (`tlv-e-tom-multiplas.ts`) | etino com `ordemCC` 2 | **reprova** 1 teste (p que sobram ≠ π) |

- Não testei no navegador nesta rodada (sem build, por regra). O construtor atualizou `docs/revisoes/auditoria-ux.md`; vale
  rodar `ferramentas/auditar-ux.mjs` nos módulos 3, 4, 6 e 10 antes do commit.

## Conferência com a fonte

### (1) Módulo 3: redução de representações (`simetria-reducao.ts`, `ReducaoDeRepresentacao.svelte`, cena `reducao-de-representacao`)

| Afirmação | Página citada | Situação |
|---|---|---|
| Fórmula n = (1/h) Σ g·χΓ·χirr | p. 102–103 | conferido com a fonte |
| Resultado fracionário indica erro (nota VIII) | p. 102 | conferido com a fonte |
| Esquecer o g é o erro comum | p. 106 | conferido com a fonte ("Não se esqueça de incluir o número de operações…") |
| H₂O: Γ = 9, −1, 3, 1 | p. 102 | conferido com a fonte |
| H₂O: 3A1 + A2 + 3B1 + 2B2; transl. A1+B1+B2; rot. A2+B1+B2; vibr. 2A1 + B1 (Tab. 4.11) | p. 103 | conferido com a fonte |
| C2h Γ = 4 0 2 2 → 2Ag + Bg + Bu; C3v Γ = 6 3 −2 → A1 + 3A2 + E | p. 106 (Ex. 4.5) | conferido com a fonte |
| XeF₄: vibrações (Tab. 4.13) | p. 106 | conferido com a fonte |
| IV ativo se a linha tem x, y ou z | p. 107 | conferido com a fonte |
| cis-ML₂(CO)₂: Γ = 2 0 2 0 → A1 + B1, duas bandas | p. 108 (Fig. 4.27) | conferido com a fonte |
| trans: Ag + B3u, uma banda | p. 108–109 | conferido com a fonte |
| fac-Mo(CO)₃L₃: Γ = 3 0 1 → A1 + E | p. 109 (Ex. 4.6) | conferido com a fonte |
| Raman ativo se a linha tem função de 2º grau | p. 110 | conferido com a fonte |
| XeO₄: Γ = 4 1 0 0 2 → A1 + T2, ambas Raman | p. 110 (Ex. 4.7) | conferido com a fonte |
| Raman da água (A1: x², y², z²; B1: xz → os três modos Raman-ativos) | regra p. 110 + C2v do Apêndice C, p. 626 | conferido com a fonte (a tabela C2v está na p. 626; é derivação, o livro não afirma isso da água) |

Convenção B1 = (x, Ry, xz) e B2 = (y, Rx, yz) é a do livro (p. 102 e 626). Contagem de bandas (par E = uma banda; "se não
se sobrepuserem", p. 108) está correta.

### (2) Módulo 10: correções da revisão e campo ligante por simetria

| Afirmação | Página citada | Situação |
|---|---|---|
| Γσ = 6 0 0 2 2 0 0 0 4 2 → A1g + Eg + T1u | p. 357 (Tab. 10.4, Ex. 10.4) | conferido com a fonte |
| s ↔ A1g, p ↔ T1u, d ↔ Eg + T2g; T2g sem GOL σ, não ligante | p. 358 | conferido com a fonte |
| Ordem da Fig. 10.5: a1g < eg < t1u < t2g < eg* < a1g* < t1u*; σ dos ligantes abaixo dos d; metal d < s < p | p. 359 (olhei a imagem) | conferido com a fonte. As energias de partida do desenho (s abaixo de eg*, p abaixo de a1g*) também batem com a figura |
| [Ni(H₂O)₆]²⁺: 6 e⁻ em t2g, 2 em eg* paralelos | p. 359 | conferido com a fonte |
| Γπ = 12 0 0 0 −4 0 0 0 0 0 → T1g + T2g + T1u + T2u; T1g e T2u não ligantes | p. 360 | conferido com a fonte |
| π-receptor: t2g desce, t2g* vazio acima de eg*, Δo cresce | p. 360–362 (Fig. 10.7, 10.10a) | conferido com a fonte |
| π-doador: t2g ligante com caráter do ligante, t2g* sobe, Δo diminui | p. 362–363 (Fig. 10.10b) | conferido com a fonte |
| Tab. 10.6 (todas as linhas), Co³⁺ único aqua de spin baixo, Δo × P "aproximado", medidas magnéticas decidem | p. 365 | conferido com a fonte |
| Erro do livro na p. 365 ("Δo < P … spin baixo") | p. 365 | conferido com a fonte (o erro está no texto impresso) |
| Tab. 10.3: Co²⁺ (4,1–5,2) e Ni²⁺ (2,8–4,0) se afastam mais do só-spin | p. 353 | conferido com a fonte |
| K₁ = 20 000 … K₄ = 200, K₅ = 0,3, K₆ muito pequeno | p. 385 (imagem) | conferido com a fonte |
| Cr(II) com distorção tetragonal mostra duas bandas | p. 385 (imagem) | **diverge em parte**: o livro diz "Complexos Cr(II) **de spin baixo**"; ver G1 |
| Quadrado plano: 3eσ e 1eσ como soma nossa; Ex. 10.11 | p. 375, 379 | não reconferido (veio da revisão anterior) |

`comentarPalpite` (exceção do Co³⁺) só vale com o Δo do livro: boa decisão, coerente com a p. 365.
GOL desenhados: sinais do Eg (+x, −x positivos; +y, −y negativos) casam com dx²−y²; T1u (+z, −z) com pz: coerentes.

### (3) Módulo 6: empacotamento compacto

| Afirmação | Página citada | Situação |
|---|---|---|
| Camada: 6 vizinhas, o arranjo mais eficiente de uma camada | p. 216 | conferido com a fonte |
| ABA = ech; ABC = ecc ou cfc | p. 216 | conferido com a fonte |
| NC = 12 (6 + 3 + 3) | p. 216 | conferido com a fonte |
| 2 tetraédricas + 1 octaédrica por átomo | p. 216 e 217 | conferido com a fonte |
| Octaédricas alinhadas no ech; deslocadas no ecc | p. 216 (legenda da Fig. 7.2) | conferido com a fonte |
| 74% do volume | p. 217 | conferido com a fonte (e o modelo calcula 0,7405) |
| 0,225 r e 0,414 r | p. 217 | conferido com a fonte (o modelo calcula 0,2247 e 0,4142) |
| Ânions maiores em empacotamento compacto, cátions nas cavidades | p. 217 e 219 | conferido com a fonte |
| NaCl: Cl⁻ em ecc, Na⁺ nas octaédricas, razão 0,695 | p. 218 | conferido com a fonte |
| Fluorita: Ca²⁺ em ecc, F⁻ em todas as tetraédricas | p. 220 | conferido com a fonte |
| NiAs: As em ech, Ni em todas as octaédricas | p. 221 | conferido com a fonte |
| Metais: esferas duras são só ponto de partida | p. 218 | conferido com a fonte |
| "Fig. 7.2 e 7.5", citadas como p. 216–217 | — | **página errada** para a Fig. 7.5 (está na p. 218); ver D2 |

Os números da tela saem da geometria e os testes comparam com o livro: bom desenho de modelo. O site não repete o erro do
livro na p. 217 ("átomos adicionais… criam cavidades octaédricas, circundados por um átomo em uma camada e três na outra",
que é a tetraédrica).

### (4) Módulo 4: eteno e etino na TLV

| Afirmação | Página citada | Situação |
|---|---|---|
| Dupla = σ + π, não tem o dobro da força | p. 159 | conferido com a fonte |
| Só σ decide o híbrido; p que sobram ficam para π; nº de orbitais = número estérico | p. 160 | conferido com a fonte |
| σ primeiro, depois π com os orbitais não hibridizados | p. 162 | conferido com a fonte |
| π tem plano nodal contendo o eixo | p. 121 | conferido com a fonte |
| Eteno H₂C=CH₂ | p. 246 (Tab. 8.1) | conferido com a fonte (é uma tabela de produção industrial; serve só para a fórmula) |
| Eteno plano | p. 71 (Exercício 3.16a) | conferido com a fonte (o livro pede para explicar; afirma que é planar) |
| Etino linear | p. 77; D∞h na p. 88 | conferido com a fonte |
| Etino com ligação C–C tripla | p. 127 | **a fonte não diz isso diretamente**: diz que o C₂²⁻ tem ordem 3 e que a distância C–C é semelhante à do acetileno; ver D3 |

## Achados por gravidade

### Corrigir antes de publicar
Nenhum crítico.

### Conferir pelo Gabriel
| # | Onde | O que a fonte diz | Sugestão |
|---|---|---|---|
| G1 | `campo-cristalino-e-campo-ligante.mdx`, Entenda melhor do Jahn–Teller, último parágrafo | p. 385 (imagem): "Complexos Cr(II) **de spin baixo** apresentam distorção tetragonal… duas bandas". O site tirou "de spin baixo" | Decidir: o d⁴ de spin baixo (t2g⁴) teria J–T fraco pela tabela da p. 384, então a frase do livro pode ser erro de tradução (o forte é o spin alto). Se for, registrar como o erro da p. 365; se não, devolver "de spin baixo". Hoje o site fica neutro sem avisar |
| G2 | `CampoLiganteOM.svelte`, modo π | Fig. 10.7 (p. 360) mostra também t1g e t2u não ligantes (GOL π sem par no metal) | O texto do Entenda melhor diz isso, mas o diagrama não desenha esses níveis. Aceitável como simplificação (a Fig. 10.10 também omite); decidir se vale uma linha na nota "qualitativo" |

### Detalhe
| # | Onde | Problema | Sugestão |
|---|---|---|---|
| D1 | `campo-cristalino-e-campo-ligante.mdx`, "A redução passo a passo está no módulo 3" | link para `/inorganica/simetria#tabela-de-caracteres`; a cena nova da redução é `#reducao-de-representacao` | trocar a âncora do link |
| D2 | `solidos-ionicos.mdx`, Entenda melhor "Cavidades" | "(p. 216–217, Fig. 7.2 e 7.5)": a Fig. 7.5 está na p. 218 | "(p. 216–218, Fig. 7.2 e 7.5)" |
| D3 | `tlv-e-tom-multiplas.ts` (fonte do C₂H₂) e `tlv-e-tom.mdx` | "ligação C–C tripla (p. 127)": a p. 127 fala do C₂²⁻ e só compara distâncias | escrever "como o acetileto C₂²⁻, de ordem 3, com distância C–C semelhante (p. 127)" ou citar outra página que afirme a tripla |
| D4 | `campo-cristalino.ts`, antes de `ENERGIAS_DE_PARTIDA` | dois comentários `/** */` seguidos: o de `deltaNoDiagrama` ficou solto acima da constante errada | mover o comentário para cima de `deltaNoDiagrama` |
| D5 | `conceitos.json` (mudança não comitada, fora do meu escopo) | `representacao-redutivel`, `empacotamento-compacto` e `cavidade-intersticial` foram criados, mas as cenas novas ainda não usam `<Termo>` com eles | usar nas legendas ou Entenda melhor das cenas novas |
| D6 | Test da redução | o erro "esquecer o g" passa despercebido na água (C2v tem g = 1); só C3v/Td/D4h pegam | nada a fazer; é a razão de a tela usar o C3v para ensinar o erro |

Legendas das cenas novas: 28 a 38 palavras (≤ 50). Nenhuma imagem de `referencias/` foi copiada para o site (figuras
desenhadas por código). Ortografia e termos em pt-BR sem problemas encontrados.

## O que o Gabriel deve ver primeiro
1. **G1** (Cr(II) "de spin baixo" na p. 385): é o único ponto em que o site e o livro dizem coisas diferentes.
2. A **Fig. 10.5 redesenhada** contra a p. 359: conferi a ordem e as posições relativas na imagem, mas é o recurso
   mais complexo da rodada e uma IA conferindo outra tende a deixar passar as mesmas coisas.
3. O **Raman da água**: é derivação nossa (regra da p. 110 + tabela da p. 626), não está escrito no livro.

## Decisões tomadas (11/12/2026, a pedido do Gabriel: "faça as 5 sugestões e registre a explicação")
1. **G1, Cr(II) na p. 385.** A tradução diz "complexos de Cr(II) de spin baixo… duas bandas". Mantivemos o texto sem "de spin baixo" e pusemos uma **nota de leitura na tela**: a mesma seção do livro (p. 384–385) só prevê distorção **forte** para o d⁴ de **spin alto** (eg¹); o d⁴ de spin baixo (t₂g⁴) teria efeito fraco. Tratamos como provável erro de tradução, **a confirmar no original em inglês** (agora há livros em inglês no acervo para conferir).
2. **Eteno e etino.** Mantidos, com um parágrafo "Como estas duas figuras foram feitas": o Miessler não as desenha na seção de híbridos; aplicamos as regras dele (p. 159–162) aos dados das moléculas citados em outras páginas. É construção nossa, declarada. Também corrigido um asterisco solto no texto do etino.
3. **Raman da água.** Mantido, com a frase "dedução nossa" na janela da cena: o livro dá as vibrações (p. 102–103) e a regra do Raman (p. 110), mas não escreve o Raman da água; aplicamos a regra à tabela C₂v (p. 626).
4. **G2, níveis t₁g e t₂u.** Agora desenhados nos modos π do `CampoLiganteOM` como **não ligantes** (sem parceiro de simetria no metal; Fig. 10.7, p. 360–361): cheios no π-doador, vazios no π-receptor, ligados só à coluna dos ligantes. O GOL π de simetria T₁u, que se mistura com o t₁u σ, segue sem nível próprio (dito no código e no teste). Teste: 24 OM nos modos π.
5. **Acessibilidade.** (a) Foco dos lóbulos em `Hibridizacao` agora tem contorno visível. (b) `landmark-unique` no módulo 3: as duas tabelas C₂v ganharam nomes acessíveis distintos (prop `contexto` em `TabelaDeCaracteres`). (c) `scrollable-region-focusable` no `EspelhoQuiral`: **não era falso positivo** — a regra global da página (`.texto table { display: block; overflow-x: auto }`) fazia a tabela rolar sozinha dentro da região; o componente agora devolve `display: table` à sua tabela, e quem rola é a região com teclado. Auditoria do módulo 3 limpa. O "foco invisível" nos pontos do `GraficoSVG` segue como falso positivo do auditor (o destaque é desenhado num filho do ponto).
Testes 1052/1052, build 28 páginas.
