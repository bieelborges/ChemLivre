# Contrato do módulo 13: Mecanismos de reação em complexos (`mecanismos-de-reacao`)

> Escrito em 10/12/2026, **sem construção** (aval do Gabriel por módulo). Família **Coordenação (rosa)**. Formato `visual`. Valem `docs/regras/UX_VISUAL.md` e as 12 regras de acessibilidade. Esboço já existe: `src/content/inorganica/mecanismos-de-reacao.mdx`. Plano: `PLANO_MODULOS.md`, módulo 13.

## 0. Fontes já localizadas
- **Miessler 5ª ed., cap. 12** (página impressa = PDF − 15; linhas ≈ 32883–35300): 12.1 fundamentos, **lábil × inerte**; **Tab. 12.1 constantes de troca de água de [M(H₂O)₆]ⁿ⁺** (p. ~431, a conferir na imagem: tabela de OCR); 12.2 substituição; **12.3 vias D, A, I (Iₐ, I_d) e leis de velocidade (p. 433–436)**; 12.4 evidências na substituição octaédrica (p. 437–444, inclui 12.4.5 quelato cinético); 12.5 estereoquímica (**Tab. 12.10**, p. 444–447); **12.6 quadrado-planares (p. 448)**; **12.7 efeito trans (p. 451–453)**; **12.8 oxirredução: esfera interna × externa, Taube (p. 454–458)**; 12.9 reações de ligantes coordenados (p. 459).
- Helm e Merbach (Chem. Rev. 2005): **a obter**; até lá, só a Tab. 12.1.
- Já existem: `src/lib/isomeria.ts` (cis/trans, módulo 9) para conferir o produto da síntese da cisplatina; `IsomerosLadoALado` (modo `compacto`).

## 1. Dados: `src/data/mecanismos.json`
Tab. 12.1 (k de troca de água, log k), a série do efeito trans **como o livro dá** (p. 451–452), a sequência de síntese da cisplatina e da transplatina (com página), o exemplo de Taube (esfera interna, Cr²⁺/Co³⁺ com Cl⁻ em ponte) e as leis de velocidade de cada via.

## 2. Modelo puro: `src/lib/mecanismos.ts` + teste
`sintese(partida, sequencia)` → produto passo a passo pelo efeito trans (cis ou trans, conferido com `isomeria.ts`); `labilidade(k)` (fronteira do livro); `leiDeVelocidade(via)`; `perfilDeEnergia(via)` (pontos qualitativos, declarados como esquema). Testes: cisplatina sai de [PtCl₄]²⁻ + 2 NH₃; transplatina de [Pt(NH₃)₄]²⁺ + 2 Cl⁻ (como no livro); controle plantado (inverter a série trans reprova).

## 3. Componentes, em `src/components/mecanismos/`
- **Âncora `SintetizeACisplatina.svelte`**: partindo de [PtCl₄]²⁻ (ou [Pt(NH₃)₄]²⁺), o aluno escolhe a ordem de adição; a cada passo prevê onde o ligante entra e vê a explicação do efeito trans; resultado cis ou trans no quadrado plano (SVG), link para o módulo 16 (cisplatina).
- `EscalaDeLabilidade.svelte`: log k da troca de água (Tab. 12.1) numa régua logarítmica, cartão colado a cada íon, fronteira lábil/inerte do livro.
- `PerfilAD.svelte`: perfil de energia A × D × I, com o intermediário (NC 7 ou NC 5), declarado como esquema.
- `EsferaInternaExterna.svelte`: Taube passo a passo (ponte de Cl⁻), em botões.

## 4. Texto: ≈ 6 cenas: (1) âncora cisplatina · (2) lábil × inerte (e a ligação com o campo cristalino, módulo 10) · (3) vias A, D e I · (4) substituição em quadrado plano e efeito trans · (5) estereoquímica · (6) transferência de elétrons: esfera interna × externa. Conceitos novos (≈ 8): lábil, inerte, mecanismo associativo, dissociativo, de intercâmbio, efeito trans, influência trans, esfera interna/externa.

## 5. Questões (5): ordem de adição para obter o isômero pedido (arrastar); lábil ou inerte pela configuração dⁿ (múltipla); lei de velocidade de uma via (múltipla); ler log k na escala (ação); esfera interna × externa no experimento de Taube (múltipla).

## Ementa de referência (planos de ensino de graduação do acervo, 2026.2; **só para escopo, nunca citar a disciplina no site**)
- Classificação A, D, I; **leis de velocidade e mecanismo de Eigen–Wilkins**; estado ativado; substituição em octaédricos e quadrado-planares; **efeitos dos grupos de saída, de entrada e espectadores**; efeito estérico; estereoquímica em quelatos; **isomerização e racemização**; transferência de elétrons (esfera interna e externa); **reações fotoquímicas** (bandas d–d e de transferência de carga).
- **Acréscimos a este contrato:** cena "Eigen–Wilkins" (pré-equilíbrio de par iônico + troca, com a lei de velocidade e a curva k_obs × [X⁻], que o Miessler usa num exercício do cap. 12: localizar a página no texto); `EntendaMelhor` com isomerização/racemização (torção de Bailar/Ray–Dutt, se o livro trouxer) e fotoquímica.
- Bibliografia das ementas fora do acervo: Huheey, Housecroft, Cotton e Wilkinson.

## 6. Decisões para o Gabriel antes de construir
1. Efeito trans × influência trans: o livro distingue? Seguir exatamente o livro e declarar.
2. Helm e Merbach: obter (artigo de revisão) ou ficar só com a Tab. 12.1. **Recomendo só a Tab. 12.1.**
3. Teoria de Marcus: fora (só menção em `EntendaMelhor`, se o livro tratar).

## 7. Custo planejado
≈ 1,0 do módulo 5.
